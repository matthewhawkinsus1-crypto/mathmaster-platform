// The server side of MathMaster -> Frontline TEAMS sync (route E, #612/#613).
//
// MathMaster's backend holds what to send (targets), what it has sent
// (the ledger) and the plan. The teacher's Chrome extension, signed in to
// TEAMS as the teacher, is the only thing that touches TEAMS: it reads the
// gradebook, applies a batch of operations through TEAMS's own pages (the
// Import dialog for grades), and comes back with the read-back and the
// results. No district password ever reaches MathMaster.
//
// One round trip, `teamsSyncStep`:
//
//   extension → { runnerId, readbacks: {sectionRef: gradebook}, outcomes }
//   server    → reconcile the ledger with the read-backs and outcomes, plan,
//               record each new operation's intent (write-ahead), lease the
//               batch to this runner, and return it.
//
// The lease keeps two open TEAMS tabs from both creating the same column:
// while one runner holds an unanswered batch, another runner is told to wait.
//
// This module is pure (no Firestore): the callable in gradingFunctions.js
// loads and stores what it reads and returns. Every input from a browser is
// validated and bounded here, because a read-back is whatever the page said.

import { resolveDistrictProfile } from './districtProfile.mjs';
import {
  TEAMS_CATEGORIES,
  applyTeamsCategories,
  PROVISIONAL_MODE,
  TEAMS_ASSIGNMENT_NAME_MAX,
  TEAMS_CELL_STATUS,
  planTeamsSync,
  reconcileTeamsLedger,
  recordTeamsIntent,
  recordTeamsOutcome,
  summarizeTeamsPlans,
  teamsAssignmentName,
  teamsLedgerKey,
  teamsOpFile,
} from './teamsSyncEngine.mjs';
import { buildTeamsMirror } from './teamsSyncMirror.mjs';
import { buildTeamsGradebookCopies } from './teamsGradebookCopy.mjs';
export { TEAMS_CATEGORIES, applyTeamsCategories, teamsCategoryOf } from './teamsSyncEngine.mjs';
export { parseTeamsMirror, serializeTeamsMirror } from './teamsSyncMirror.mjs';
export { parseTeamsGradebookCopy, serializeTeamsGradebookCopy } from './teamsGradebookCopy.mjs';
export { INTEGRITY_REVIEW_EVENT_KINDS, applyIntegrityReviewHolds, openIntegrityReviews } from './integrityReviewHolds.mjs';
// Make-up rules (teamsMakeupRules.mjs): what the callables reach through this module.
export {
  TEAMS_MAKEUP_DEFAULT_CAP, TEAMS_MAKEUP_EFFECTS, TEAMS_MAKEUP_RULE_LIMITS, TeamsMakeupRuleError,
  applyTeamsMakeupRuleRequest, applyTeamsMakeupRules, effectiveTeamsMakeupRules, isTeamsMakeupRaiseKey,
  normalizeTeamsMakeupRuleRequest, teamsMakeupCopySections, teamsMakeupLinkState, teamsMakeupRaisedState, teamsMakeupRuleState,
} from './teamsMakeupRules.mjs';
// The Practice Pass in TEAMS (teamsPracticePass.mjs): what the callables reach through this module.
export {
  PRACTICE_PASS_DEFAULT_LIMIT, TEAMS_PRACTICE_PASS_GRADES, TeamsPracticePassError,
  applyTeamsPracticePassGrades, normalizeTeamsPracticePassRequest, practicePassLimit, practicePassTeamsEffect,
  teamsPracticePassActiveUses, teamsPracticePassCopySections, teamsPracticePassGrade, teamsPracticePassRaisedState, teamsPracticePassState,
} from './teamsPracticePass.mjs';
import {
  canonicalDistrictStudentId, districtIdHoldingRecords, effectiveDistrictStudentId, isValidDistrictStudentId,
} from './studentDistrictId.mjs';

export const TEAMS_SYNC_LIMITS = Object.freeze({
  sectionsPerClass: 3,
  // targets × linked sections: every one is a ledger document a step may
  // rewrite inside one Firestore transaction (at most 500 writes).
  targetSectionPairs: 400,
  rowsPerTarget: 250,
  columnsPerSection: 1000,
  rosterPerSection: 400,
  opsPerStep: 40,
  outcomesPerStep: 80,
  leaseMs: 3 * 60 * 1000,
  // The TEAMS assignments kept per section for Grade Export's matching (the
  // marking period TEAMS showed): names and dates only, on the class document.
  columnsKeptPerSection: 200,
});

export class TeamsSyncInputError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TeamsSyncInputError';
  }
}

const fail = (message) => { throw new TeamsSyncInputError(message); };
const text = (value) => String(value ?? '').trim();
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const day = (value, what) => {
  const raw = text(value);
  if (!raw) return '';
  if (!DAY.test(raw) || !Number.isFinite(Date.parse(`${raw}T00:00:00Z`))) fail(`${what} must be a date (YYYY-MM-DD).`);
  return raw;
};
const array = (value, max, what) => {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) fail(`${what} must be a list.`);
  if (value.length > max) fail(`Too many ${what} (at most ${max}).`);
  return value;
};

// "15001/05": TEAMS's course/section. Letters, digits, space, / _ . - only.
const SECTION_REF = /^[A-Za-z0-9][A-Za-z0-9 /_.-]{0,39}$/;
export const normalizeTeamsSectionRef = (value) => {
  const ref = text(value).replace(/\s+/g, ' ');
  if (!SECTION_REF.test(ref)) fail('A TEAMS section is 1–40 letters, digits, spaces or / _ . - (for example 15001/05).');
  return ref;
};

/**
 * The TEAMS sections one MathMaster class is linked to. An inclusion class
 * is more than one (DeSoto: two 5th and two 8th periods in TEAMS).
 */
export const normalizeTeamsSections = (input) => {
  const seen = new Set();
  return array(input, TEAMS_SYNC_LIMITS.sectionsPerClass, 'TEAMS sections').map((entry) => {
    const sectionRef = normalizeTeamsSectionRef(entry?.sectionRef ?? entry);
    if (seen.has(sectionRef)) fail(`TEAMS section ${sectionRef} is listed twice.`);
    seen.add(sectionRef);
    return { sectionRef, label: text(entry?.label).slice(0, 80) };
  });
};

/** The gradebook connector this module is: Frontline TEAMS. */
export const TEAMS_GRADEBOOK_ADAPTER = 'frontline-teams';

/**
 * What the district's TEAMS accepts when a class has stored nothing of its
 * own: `capabilities` on the gradebook section of the district profile
 * (districtProfile.mjs). Null when the district's gradebook is not TEAMS
 * (adapter 'none', or another connector): there is then nothing to default to.
 *
 * `gradebook` is the profile's section; a test gives one.
 */
export const districtTeamsCapabilities = (gradebook = resolveDistrictProfile().gradebook) => (
  gradebook?.adapter === TEAMS_GRADEBOOK_ADAPTER && gradebook.capabilities && typeof gradebook.capabilities === 'object'
    ? gradebook.capabilities
    : null
);

export const normalizeTeamsCapabilities = (input = null, { gradebook = undefined } = {}) => {
  const defaults = districtTeamsCapabilities(gradebook);
  // A district whose gradebook is not TEAMS has no TEAMS capabilities, stored
  // or defaulted: nothing is linked or sent for it.
  if (!defaults) fail("TEAMS sync is not part of this district's setup.");
  if (!input) return { ...defaults };
  const provisional = text(input.provisional) || defaults.provisional;
  if (!Object.values(PROVISIONAL_MODE).includes(provisional)) fail('Unknown provisional mode.');
  // Extra credit writes are on unless the class's stored capabilities say false (live check of 2026-12-06).
  // Category writes are off unless they say true (not yet seen on the real TEAMS, 2026-12-07).
  return {
    provisional, canClearCells: input.canClearCells !== false, extraCreditWrites: teamsExtraCreditWritesOn(input, { gradebook }),
    categoryWrites: teamsCategoryWritesOn(input, { gradebook }),
  };
};

/**
 * Whether a class's category writes are on, from its STORED capabilities
 * (teamsSyncClasses/{classId}.capabilities, never a request's). Off unless
 * they say `categoryWrites: true`; an absent document, field or capabilities
 * object takes the district's (districtTeamsCapabilities: off for the current
 * district). Nobody has watched a Sync change a Category on the real TEAMS
 * yet, so it is turned on for one class at a time after a live check. Off for
 * a district whose gradebook is not TEAMS, whatever is stored.
 */
export const teamsCategoryWritesOn = (capabilities = null, { gradebook = undefined } = {}) => {
  const defaults = districtTeamsCapabilities(gradebook);
  if (!defaults) return false;
  if (!capabilities || typeof capabilities !== 'object' || !('categoryWrites' in capabilities)) return defaults.categoryWrites === true;
  return capabilities.categoryWrites === true;
};

/**
 * Whether a class's extra credit writes are on, from its STORED capabilities
 * (teamsSyncClasses/{classId}.capabilities, never a request's). On unless
 * they say `extraCreditWrites: false`; an absent document, field or
 * capabilities object takes the district's (districtTeamsCapabilities). Off
 * for a district whose gradebook is not TEAMS, whatever is stored.
 */
export const teamsExtraCreditWritesOn = (capabilities = null, { gradebook = undefined } = {}) => {
  const defaults = districtTeamsCapabilities(gradebook);
  if (!defaults) return false;
  if (!capabilities || typeof capabilities !== 'object' || !('extraCreditWrites' in capabilities)) return defaults.extraCreditWrites === true;
  return capabilities.extraCreditWrites !== false;
};

/**
 * The class's students as the server knows them: studentId -> district ID.
 * `students` are grades/{id} records ({ id, sisStudentId }).
 *
 * `sharedWith` is every student the teacher holds (grades where
 * assignedTeacherEmail, the roster Grade Export checks). A district ID that
 * two different students carry there or in the class (leading zeros ignored)
 * is left out of the index, so no grade is stored under it: two children
 * under one district ID collide in TEAMS whichever class each is in, and
 * Grade Export holds both back (gradeTransferModel.js sharedSisStudentIds).
 *
 * A record combined into another account (mergedInto, studentDistrictId.mjs
 * isMergedStudentRecord) holds no number: it neither blocks another student's
 * district ID nor gets a TEAMS grade of its own. The callers read `mergedInto`
 * with `sisStudentId`.
 */
export const teamsRosterIndex = (students = [], { sharedWith = [] } = {}) => {
  const idOf = (student) => text(student?.id ?? student?.studentId);
  const holding = districtIdHoldingRecords(students || []);
  const holders = new Map();
  [...holding, ...districtIdHoldingRecords(sharedWith || [])].forEach((student) => {
    const canonical = canonicalDistrictStudentId(effectiveDistrictStudentId(student || {}));
    const id = idOf(student);
    if (!canonical || !id) return;
    if (!holders.has(canonical)) holders.set(canonical, new Set());
    holders.get(canonical).add(id);
  });
  return new Map(holding
    .map((student) => [idOf(student), effectiveDistrictStudentId(student || {})])
    .filter(([id, sis]) => id && isValidDistrictStudentId(sis))
    .filter(([, sis]) => (holders.get(canonicalDistrictStudentId(sis))?.size || 0) <= 1));
};

/**
 * Validate what Grade Transfer published for one class. A row is kept only
 * when its student is on this class's MathMaster roster under that same
 * district ID: a browser cannot put a grade under another class's student or
 * a mistyped number. Dropped rows are counted, not silently lost.
 */
export const normalizeTeamsTargets = ({ targets, classId, roster, sectionCount = 1, categories = null }) => {
  const cleanClassId = text(classId);
  const list = array(targets, Math.max(1, Math.floor(TEAMS_SYNC_LIMITS.targetSectionPairs / Math.max(1, sectionCount))), 'targets');
  const seen = new Set();
  let droppedRows = 0;
  const people = (rows, { graded }) => array(rows, TEAMS_SYNC_LIMITS.rowsPerTarget, 'rows').flatMap((row) => {
    const studentId = text(row?.studentId).slice(0, 320);
    const sisStudentId = roster.get(studentId);
    if (!sisStudentId || text(row?.sisStudentId) !== sisStudentId) { droppedRows += 1; return []; }
    // `pass`: the builder says this student is excused by a Practice Pass
    // (teamsPracticePass.mjs turns it into a 100 when the class's switch
    // says so, and removes the mark either way).
    // `verdict` on an excused student: a Practice the teacher zeroed while a
    // pass was in use. The engine takes back only a grade the sync itself
    // wrote there (teamsSyncEngine.mjs); a pass mark never travels with it.
    // `teacherGrade` on an excused student: the teacher graded this Practice
    // while a pass was in use; their grade is sent in place of the pass's
    // (teamsPracticePass.mjs, only for a use the server reads as active).
    const teacherGrade = Number(row?.teacherGrade);
    const teacherMark = row?.teacherGrade !== undefined && Number.isInteger(teacherGrade) && teacherGrade >= 0 && teacherGrade <= 100 ? { teacherGrade } : {};
    if (!graded) return [{ studentId, sisStudentId, reason: text(row?.reason).slice(0, 120), ...(row?.verdict === true ? { verdict: true } : { ...(row?.pass === true ? { pass: true } : {}), ...teacherMark }) }];
    const grade = Number(row?.grade);
    if (!Number.isInteger(grade) || grade < 0 || grade > 100) fail('Every TEAMS grade must be a whole number from 0 to 100.');
    // `verdict`: this 0 is a teacher-confirmed integrity verdict, written
    // over any TEAMS value (teamsSyncEngine.mjs). Only a 0 can be one.
    // `holdRaise`: a hand-typed TEAMS grade is not raised for this student
    // while their work waits on the teacher's review. The server sets it when
    // it stores the targets, from the teacher's own review log, and replaces
    // whatever was sent (integrityReviewHolds.mjs). Yes or no only: no
    // reason, note or name travels with either.
    // `passGrade`: on a lesson sent as one grade, what the grade is with a
    // Practice Pass's Practice counted as 100 (teamsPracticePass.mjs takes it
    // only when it is higher, and never on a verdict). `pass`, `passFrom` and
    // `passWaiting` are that module's own and are never taken from a browser.
    const passGrade = Number(row?.passGrade);
    return [{
      studentId, sisStudentId, grade,
      ...(row?.verdict === true && grade === 0 ? { verdict: true } : {}),
      ...(row?.holdRaise === true ? { holdRaise: true } : {}),
      ...(row?.passGrade !== undefined && Number.isInteger(passGrade) && passGrade > grade && passGrade <= 100 && !(row?.verdict === true && grade === 0) ? { passGrade } : {}),
      // `passVerdict`: on a lesson sent as one grade, the teacher zeroed its
      // Practice while a pass was in use; a grade the pass raised goes back.
      // `teacherGrade`: the teacher graded this work while a pass was in use.
      ...(row?.passVerdict === true ? { passVerdict: true } : {}),
      ...teacherMark,
    }];
  });
  const normalized = list.map((input) => {
    const key = text(input?.key);
    if (!/^[A-Za-z0-9_.:-]{1,200}$/.test(key) || !key.startsWith(`${cleanClassId}__`)) fail('A target key must belong to this class.');
    if (seen.has(key)) fail('A target is listed twice.');
    seen.add(key);
    const category = text(input?.category);
    if (!['Daily', 'Test'].includes(category)) fail('A TEAMS category is Daily or Test.');
    const dueDate = day(input?.dueDate, 'The due date');
    if (!dueDate) fail('A target needs a due date.');
    // The last day work counts, when a late window runs past the due date
    // (the student's card only; the sync never reads it). Kept only when later.
    const closesOn = input?.closesOn === undefined ? '' : day(input.closesOn, 'The closing date');
    const countedWeight = input?.countedWeight === undefined ? 1 : Number(input.countedWeight);
    if (!Number.isInteger(countedWeight) || countedWeight < 1 || countedWeight > 10) fail('#Count must be a whole number from 1 to 10.');
    const rows = people(input?.rows, { graded: true });
    const finalIds = new Set(rows.map((row) => row.sisStudentId));
    const unique = (list) => list.filter((row) => !finalIds.has(row.sisStudentId));
    return {
      key,
      classId: cleanClassId,
      name: teamsAssignmentName(text(input?.name).slice(0, 240)) || fail('A target needs a name.'),
      category,
      assignedDate: day(input?.assignedDate, 'The assigned date'),
      dueDate,
      ...(closesOn && closesOn > dueDate ? { closesOn } : {}),
      closed: input?.closed === true,
      countedWeight,
      rows,
      withheld: unique(people(input?.withheld, { graded: false })),
      excused: unique(people(input?.excused, { graded: false })),
      unresolved: unique(people(input?.unresolved, { graded: false })),
    };
  });
  // DAILY OR TEST: the teacher's stored choice outranks the category sent
  // (applyTeamsCategories); a lesson with none keeps the one checked above.
  return { targets: applyTeamsCategories(normalized, categories), droppedRows };
};

/*
 * REMOVE FROM TEAMS (the owner, 2026-11-27): a lesson section the teacher
 * takes out of TEAMS while it stays in MathMaster. Kept on the class's sync
 * state, beside the targets, so the next publish (every 30 minutes) cannot
 * send it back: `removals[targetKey] = { requestedAt, requestedBy,
 * confirmedGradeCount? }`. `confirmedGradeCount` is how many TEAMS grades the
 * teacher agreed to remove with it; the engine removes an assignment that
 * holds more only after asking again.
 */
export const TEAMS_REMOVAL_ACTIONS = Object.freeze(['remove', 'confirm', 'restore']);
const TARGET_KEY = /^[A-Za-z0-9_.:-]{1,200}$/;

export const normalizeTeamsRemovalRequest = (input = {}, classId = '') => {
  const action = text(input?.action);
  if (!TEAMS_REMOVAL_ACTIONS.includes(action)) fail('Choose remove, confirm or restore.');
  const targetKey = text(input?.targetKey);
  if (!TARGET_KEY.test(targetKey) || !targetKey.startsWith(`${text(classId)}__`)) fail('That lesson does not belong to this class.');
  if (action !== 'confirm') return { action, targetKey };
  const confirmGradeCount = Number(input?.confirmGradeCount);
  if (!Number.isInteger(confirmGradeCount) || confirmGradeCount < 1 || confirmGradeCount > TEAMS_SYNC_LIMITS.rosterPerSection * TEAMS_SYNC_LIMITS.sectionsPerClass) {
    fail('Confirm the number of TEAMS grades that will be removed.');
  }
  return { action, targetKey, confirmGradeCount };
};

/** The class's removals after one request. Pure. */
export const applyTeamsRemovalRequest = (removals = {}, request, { by = '', at = '' } = {}) => {
  const next = { ...(removals && typeof removals === 'object' ? removals : {}) };
  if (request.action === 'restore') { delete next[request.targetKey]; return next; }
  if (request.action === 'remove') {
    if (!next[request.targetKey] && Object.keys(next).length >= TEAMS_SYNC_LIMITS.targetSectionPairs) fail('Too many lessons are removed from TEAMS for this class.');
    next[request.targetKey] = { ...next[request.targetKey], requestedAt: next[request.targetKey]?.requestedAt || at, requestedBy: next[request.targetKey]?.requestedBy || text(by).slice(0, 320) };
    return next;
  }
  if (!next[request.targetKey]) fail('Choose Remove from TEAMS for this lesson first.');
  next[request.targetKey] = { ...next[request.targetKey], confirmedGradeCount: request.confirmGradeCount, confirmedAt: at, confirmedBy: text(by).slice(0, 320) };
  return next;
};

/*
 * SEVERAL LESSONS AT ONCE (the owner, 2026-12-02: tick several, then remove
 * them in one action). `targetKeys` in place of `targetKey`, for 'remove' or
 * 'restore'. A confirmation stays one lesson at a time: each has its own
 * count of TEAMS grades to type.
 *
 * Each lesson is checked and applied on its own, in the order given, by the
 * same two functions as a single request, so one that cannot be taken (not of
 * this class, or over the class's limit) does not stop the others. The answer
 * says which were taken and why each of the others was not.
 */
export const TEAMS_REMOVAL_BATCH_MAX = 200;
export const TEAMS_REMOVAL_BATCH_ACTIONS = Object.freeze(['remove', 'restore']);

export const isTeamsRemovalBatch = (input = {}) => Array.isArray(input?.targetKeys);

export const normalizeTeamsRemovalBatchRequest = (input = {}) => {
  const action = text(input?.action);
  if (!TEAMS_REMOVAL_ACTIONS.includes(action)) fail('Choose remove, confirm or restore.');
  if (!TEAMS_REMOVAL_BATCH_ACTIONS.includes(action)) fail('Confirm one lesson at a time: each has its own number of TEAMS grades.');
  if (!Array.isArray(input?.targetKeys) || !input.targetKeys.length) fail('Choose at least one lesson.');
  if (input.targetKeys.length > TEAMS_REMOVAL_BATCH_MAX) fail(`Choose at most ${TEAMS_REMOVAL_BATCH_MAX} lessons at a time.`);
  // A lesson named twice is one lesson.
  return { action, targetKeys: [...new Set(input.targetKeys.map((key) => text(key).slice(0, 240)))] };
};

/**
 * The class's removals after a request for several lessons, and what became
 * of each: `{ removals, results: [{ targetKey, ok, error? }] }`. Pure.
 */
export const applyTeamsRemovalBatch = (removals = {}, batch, classId = '', { by = '', at = '' } = {}) => {
  let next = { ...(removals && typeof removals === 'object' ? removals : {}) };
  const results = batch.targetKeys.map((targetKey) => {
    try {
      next = applyTeamsRemovalRequest(next, normalizeTeamsRemovalRequest({ action: batch.action, targetKey }, classId), { by, at });
      return { targetKey, ok: true };
    } catch (error) {
      if (!(error instanceof TeamsSyncInputError)) throw error;
      return { targetKey, ok: false, error: error.message };
    }
  });
  return { removals: next, results };
};

/** A stored removal as the engine reads it, or null. */
const removalFor = (removals, key) => {
  const value = removals && typeof removals === 'object' ? removals[key] : null;
  if (!value || typeof value !== 'object') return null;
  return {
    requestedAt: text(value.requestedAt),
    ...(Number.isInteger(value.confirmedGradeCount) ? { confirmedGradeCount: value.confirmedGradeCount } : {}),
  };
};

/*
 * CHOOSING WHAT TO SYNC (owner 2026-11-30). A teacher sends every lesson, or
 * only the lesson sections they checked in Grade Export's gradebook mirror:
 * one, several, or all but a few. It is kept on the class and applied here,
 * on the server, so a sync from any extension (by hand or on a timer) sends
 * only what was chosen. A lesson not chosen is still read and mirrored; no
 * change is made to it. A removal is its own explicit choice (Remove from
 * TEAMS), so it goes whatever is checked here.
 */
export const TEAMS_SELECTION_MODES = Object.freeze({ ALL: 'all', CHOSEN: 'chosen' });

/** What "Sync everything" / "Sync only what I check" sends, checked. */
export const normalizeTeamsSelectionRequest = (input = {}, classId = '') => {
  const mode = text(input?.mode);
  if (!Object.values(TEAMS_SELECTION_MODES).includes(mode)) fail('Choose to sync every lesson or only the ones you check.');
  if (mode === TEAMS_SELECTION_MODES.ALL) return { mode, targetKeys: [] };
  const seen = new Set();
  const keys = array(input?.targetKeys, TEAMS_SYNC_LIMITS.targetSectionPairs, 'lessons to sync').map((entry) => {
    const targetKey = text(entry);
    if (!TARGET_KEY.test(targetKey) || !targetKey.startsWith(`${text(classId)}__`)) fail('That lesson does not belong to this class.');
    if (seen.has(targetKey)) fail('A lesson is listed twice.');
    seen.add(targetKey);
    return targetKey;
  });
  return { mode, targetKeys: keys };
};

/** The stored choice as Grade Export reads it. */
export const teamsSelectionState = (selection = null) => ({
  mode: selection?.mode === TEAMS_SELECTION_MODES.CHOSEN ? TEAMS_SELECTION_MODES.CHOSEN : TEAMS_SELECTION_MODES.ALL,
  targetKeys: selection?.mode === TEAMS_SELECTION_MODES.CHOSEN && Array.isArray(selection.targetKeys) ? selection.targetKeys.map(text) : [],
  at: text(selection?.at) || null,
});

/** The chosen lesson sections, or null when every lesson is synced. */
export const chosenTeamsTargets = (selection = null) => (
  selection && typeof selection === 'object' && selection.mode === TEAMS_SELECTION_MODES.CHOSEN
    ? new Set((Array.isArray(selection.targetKeys) ? selection.targetKeys : []).map(text))
    : null
);

/*
 * SEND ONE LESSON NOW (owner 2026-12-02: send grades from MathMaster one
 * assignment at a time). "Sync only this" changes the class's saved choice, so
 * every later sync, the timer's too, sends only that lesson until the teacher
 * switches back. This is the one-time version: the next sync sends only this
 * lesson section, and once it has nothing left to send, the class's own choice
 * applies again. It lapses after a day, so a send never made does not hold
 * back every later sync. A removal still goes, as with any choice.
 *
 * Stored on the class: `sendOnce = { targetKey, at, until, by }`.
 */
export const TEAMS_SEND_ONCE_MS = 24 * 60 * 60 * 1000;

/** { targetKey } to send once, or null to cancel one (`sendOnce: null`). */
export const normalizeTeamsSendOnceRequest = (input = {}, classId = '') => {
  if (input?.sendOnce === null) return null;
  const targetKey = text(input?.sendOnce);
  if (!TARGET_KEY.test(targetKey) || !targetKey.startsWith(`${text(classId)}__`)) fail('That lesson does not belong to this class.');
  return { targetKey };
};

/** The one-time send still waiting, or null (none, unreadable, or lapsed). */
export const activeTeamsSendOnce = (sendOnce = null, now = Date.now()) => {
  if (!sendOnce || typeof sendOnce !== 'object') return null;
  const targetKey = text(sendOnce.targetKey);
  const until = Date.parse(text(sendOnce.until));
  if (!TARGET_KEY.test(targetKey) || !Number.isFinite(until) || now >= until) return null;
  return { targetKey, at: text(sendOnce.at) || null, until: text(sendOnce.until) };
};

/*
 * HOW A LESSON GOES TO TEAMS (owner 2026-12-03). Each lesson section has a
 * route, chosen in Grade Export:
 *
 *   counted (no route kept)  as before: #Count 0 while open, 1 on closure.
 *   zero   a make-up that shows in TEAMS and never counts: made with
 *          #Count 0 and a name starting "MU: ", and never switched to 1.
 *   none   not sent: teamsSyncStep leaves the lesson out altogether. Nothing
 *          is made, written, dated or counted for it, and it is in no mirror.
 *   extra  extra credit (owner 2026-12-03, decisions 14-16): its own TEAMS
 *          assignment with TEAMS's "Extra Credit Only" set to Y, #Count 1
 *          once it closes (0 while open, as a counted lesson). The sync sets
 *          Y on an assignment it made, and N again on one it set Y when the
 *          route changes back; it never changes the setting on the teacher's
 *          own assignment. Every grade already in TEAMS stays (decision 16),
 *          and no 0 is sent for extra credit (applyTeamsRoutes).
 *
 * Stored on the class: `routes["<targetKey>"] = { post, at, by }`. The routes
 * are applied here on every step (applyTeamsRoutes), so a change holds from
 * the next sync, by hand or on the timer, without the lessons being published
 * again. A removal (Remove from TEAMS) is its own choice and still goes for
 * a lesson that is not sent.
 */
export const TEAMS_ROUTE_POSTS = Object.freeze({ ZERO: 'zero', NONE: 'none', EXTRA: 'extra' });
const ROUTE_POSTS = Object.values(TEAMS_ROUTE_POSTS);

/** { targetKey, post }: post is 'zero', 'none', 'extra', or null for counted. */
export const normalizeTeamsRouteRequest = (input = {}, classId = '') => {
  const targetKey = text(input?.targetKey);
  if (!TARGET_KEY.test(targetKey) || !text(classId) || !targetKey.startsWith(`${text(classId)}__`)) fail('That lesson does not belong to this class.');
  const asked = input?.post === null || input?.post === undefined ? '' : text(input.post);
  if (asked === '' || asked === 'counted') return { targetKey, post: null };
  if (!ROUTE_POSTS.includes(asked)) fail('Choose Counted, #Count 0, Extra credit or Not sent for this lesson.');
  return { targetKey, post: asked };
};

/** The words for an extra credit route asked for while the class's writes are off. */
export const TEAMS_EXTRA_CREDIT_OFF_REFUSAL = 'Extra credit is turned off for this class. Choose Counted, #Count 0 or Not sent for this lesson.';

/**
 * The class's routes with one set or cleared. `extraCreditWrites`: the
 * class's stored capability. While it is not true an extra credit route is
 * refused (review round 2 of #728): nothing could be made or sent for it, so
 * the lesson would be held whole while the teacher and the student were told
 * it was extra credit in TEAMS.
 */
export const applyTeamsRouteRequest = (routes = {}, request, { by = '', at = '', extraCreditWrites = teamsExtraCreditWritesOn(null) } = {}) => {
  const next = { ...(routes && typeof routes === 'object' ? routes : {}) };
  if (!request.post) { delete next[request.targetKey]; return next; }
  if (request.post === TEAMS_ROUTE_POSTS.EXTRA && extraCreditWrites !== true) fail(TEAMS_EXTRA_CREDIT_OFF_REFUSAL);
  if (!next[request.targetKey] && Object.keys(next).length >= TEAMS_SYNC_LIMITS.targetSectionPairs) fail('Too many lessons have their own way of going to TEAMS for this class.');
  next[request.targetKey] = { post: request.post, at: text(at), by: text(by).slice(0, 200) };
  return next;
};

/** The stored routes as Grade Export reads them: { [targetKey]: { post, at } }. */
export const teamsRouteState = (routes = null) => Object.fromEntries(
  Object.entries(routes && typeof routes === 'object' ? routes : {})
    .filter(([key, value]) => TARGET_KEY.test(key) && ROUTE_POSTS.includes(value?.post))
    .map(([key, value]) => [key, { post: value.post, at: text(value.at) || null }]),
);

/**
 * THE ROUTES IN FORCE for a class (review round 2 of #728). While the class's
 * extra credit writes are not on, a lesson routed Extra credit (one saved
 * before the server refused that) goes as Counted, the route every lesson has
 * unless the teacher chose another: for Sync, for the student's card, and in
 * what Grade Export is told. Which route it had before is not stored
 * (ASSUMED 2026-12-06: Counted). The stored choice is left as it is.
 */
export const teamsRoutesInForce = (classState = null) => {
  const routes = classState && typeof classState === 'object' ? classState.routes : null;
  if (!routes || typeof routes !== 'object') return routes ?? null;
  if (teamsExtraCreditWritesOn(classState.capabilities)) return routes;
  return Object.fromEntries(Object.entries(routes).filter(([, value]) => value?.post !== TEAMS_ROUTE_POSTS.EXTRA));
};

/** How one lesson section goes: 'zero', 'none', 'extra', or '' for counted. */
export const teamsRouteOf = (routes = null, targetKey = '') => {
  const post = routes && typeof routes === 'object' ? routes[text(targetKey)]?.post : '';
  return ROUTE_POSTS.includes(post) ? post : '';
};

/**
 * The targets a step plans, with the class's routes applied: a lesson that is
 * not sent is left out (unless it is being removed from TEAMS), and a #Count 0
 * lesson is marked for the engine (`route`). This is the only place a
 * target's `countedWeight` becomes 0.
 */
export const applyTeamsRoutes = (targets = [], routes = null) => (targets || []).flatMap((target) => {
  const post = teamsRouteOf(routes, target.key);
  if (post === TEAMS_ROUTE_POSTS.NONE) return target.removal ? [target] : [];
  if (post === TEAMS_ROUTE_POSTS.ZERO) return [{ ...target, route: TEAMS_ROUTE_POSTS.ZERO, countedWeight: 0 }];
  if (post === TEAMS_ROUTE_POSTS.EXTRA) return [extraCreditTarget(target)];
  return [target];
});

/*
 * DAILY OR TEST (owner 2026-12-07). Each lesson section's TEAMS category,
 * chosen in Grade Export beside its route. Without a choice a target keeps
 * the builder's default (teamsSync.js teamsDefaultCategory: a Unit Test is
 * Test, everything else Daily, a Unit Test's Review too).
 *
 * Stored on the class beside the routes: `categories["<targetKey>"] =
 * { category, at, by }`. Applied by the server wherever targets are stored
 * (writeTeamsSyncTargets, for "Send now" and the scheduled publish alike) and
 * on every step (teamsSyncStep), so the category a browser sends never
 * outranks the teacher's choice, and a change holds from the next sync.
 */

/** { targetKey, category }: category is 'Daily', 'Test', or null for the default. */
export const normalizeTeamsCategoryRequest = (input = {}, classId = '') => {
  const targetKey = text(input?.targetKey);
  if (!TARGET_KEY.test(targetKey) || !text(classId) || !targetKey.startsWith(`${text(classId)}__`)) fail('That lesson does not belong to this class.');
  const asked = input?.category === null || input?.category === undefined ? '' : text(input.category);
  if (asked === '') return { targetKey, category: null };
  if (!TEAMS_CATEGORIES.includes(asked)) fail('Choose Daily or Test for this lesson.');
  return { targetKey, category: asked };
};

/** The class's categories with one set or cleared. */
export const applyTeamsCategoryRequest = (categories = {}, request, { by = '', at = '' } = {}) => {
  const next = { ...(categories && typeof categories === 'object' ? categories : {}) };
  if (!request.category) { delete next[request.targetKey]; return next; }
  if (!next[request.targetKey] && Object.keys(next).length >= TEAMS_SYNC_LIMITS.targetSectionPairs) fail('Too many lessons have their own TEAMS category for this class.');
  next[request.targetKey] = { category: request.category, at: text(at), by: text(by).slice(0, 200) };
  return next;
};

/*
 * A WAIVED REVIEW IS EXCUSED, FROM THE TEST CYCLE RECORD ITSELF (review of
 * #739). A Unit Test's Review is its own TEAMS target
 * (`${classId}__${assignmentId}__review`). The teacher's "Waive review" is
 * kept on the student's server-only record
 * (`testCycleRecords/{assignmentId}__{studentId}`, `teacherControls.reviewWaived`);
 * the grade projection the builder reads carries it only once the record is
 * written again, so a waiver given before that has no flag there. Where
 * targets are stored (writeTeamsSyncTargets, Send now and the schedule
 * alike) the server reads the record of every student on a Review target and
 * moves a waived one to `excused`, 'Review waived', before anything else
 * sees the row. A waiver always wins, a verdict included, exactly as the
 * builder orders them (testCycleReviewGrade.js). A target without a waived
 * student is returned as it is (the same object).
 */
const REVIEW_SUFFIX = '__review';
export const TEAMS_REVIEW_WAIVED_REASON = 'Review waived';

/** The assignment id of a Unit Test's Review target of this class, or ''. */
export const teamsReviewAssignmentOf = (classId, targetKey) => {
  const prefix = `${text(classId)}__`;
  const key = text(targetKey);
  if (!text(classId) || !key.startsWith(prefix) || !key.endsWith(REVIEW_SUFFIX)) return '';
  const assignmentId = key.slice(prefix.length, -REVIEW_SUFFIX.length);
  return assignmentId && !assignmentId.includes('__') ? assignmentId : '';
};

const reviewPeople = (target) => ['rows', 'withheld', 'unresolved', 'excused']
  .flatMap((list) => (Array.isArray(target?.[list]) ? target[list] : []))
  .map((row) => text(row?.studentId))
  .filter(Boolean);

/** The Test Cycle record ids to read: one per student on each Review target. */
export const teamsReviewWaiverRecordIds = ({ classId, targets = [] } = {}) => [...new Set((targets || []).flatMap((target) => {
  const assignmentId = teamsReviewAssignmentOf(classId, target?.key);
  return assignmentId ? reviewPeople(target).map((studentId) => `${assignmentId}__${studentId}`) : [];
}))];

/** The record ids (as above) whose record says the Review is waived. */
export const teamsReviewWaivedRecordIds = (records = []) => new Set((records || [])
  .filter((record) => record && record.teacherControls?.reviewWaived === true)
  .map((record) => text(record.recordId) || `${text(record.assignmentId)}__${text(record.studentId)}`));

/** The targets with every waived student of a Review target excused. */
export const applyTeamsReviewWaivers = ({ classId, targets = [], waived = new Set() } = {}) => (targets || []).map((target) => {
  const assignmentId = teamsReviewAssignmentOf(classId, target?.key);
  if (!assignmentId || !waived?.size) return target;
  const isWaived = (row) => waived.has(`${assignmentId}__${text(row?.studentId)}`);
  const lists = ['rows', 'withheld', 'unresolved'];
  const moved = lists.flatMap((list) => (Array.isArray(target[list]) ? target[list].filter(isWaived) : []));
  const excusedWrong = (target.excused || []).filter((row) => isWaived(row) && row.reason !== TEAMS_REVIEW_WAIVED_REASON);
  if (!moved.length && !excusedWrong.length) return target;
  const next = { ...target };
  lists.forEach((list) => { if (Array.isArray(target[list])) next[list] = target[list].filter((row) => !isWaived(row)); });
  const excused = (target.excused || []).filter((row) => !isWaived(row));
  const seen = new Set(excused.map((row) => text(row.sisStudentId)));
  [...moved, ...(target.excused || []).filter(isWaived)].forEach((row) => {
    if (seen.has(text(row.sisStudentId))) return;
    seen.add(text(row.sisStudentId));
    excused.push({ studentId: text(row.studentId), sisStudentId: text(row.sisStudentId), reason: TEAMS_REVIEW_WAIVED_REASON });
  });
  next.excused = excused;
  return next;
});

/** The stored categories as Grade Export reads them: { [targetKey]: { category, at } }. */
export const teamsCategoryState = (categories = null) => Object.fromEntries(
  Object.entries(categories && typeof categories === 'object' ? categories : {})
    .filter(([key, value]) => TARGET_KEY.test(key) && TEAMS_CATEGORIES.includes(value?.category))
    .map(([key, value]) => [key, { category: value.category, at: text(value.at) || null }]),
);

/*
 * EXTRA CREDIT NEVER SENDS A 0 (plan section 8). A 0 on extra credit is work
 * not done, or done with nothing right: either way it adds nothing, and TEAMS
 * might count it against the student. So a 0 is not sent; the student is
 * listed as excused from it instead ("Extra credit: no 0 is sent"). A
 * confirmed integrity decision's 0 still goes: it takes back extra credit
 * the work should not have earned.
 */
export const TEAMS_EXTRA_CREDIT_NO_ZERO = 'Extra credit: no 0 is sent';
const extraCreditTarget = (target) => {
  const rows = Array.isArray(target.rows) ? target.rows : [];
  const kept = rows.filter((row) => !(Number(row?.grade) === 0 && row?.verdict !== true));
  const dropped = rows.filter((row) => !kept.includes(row)).map((row) => ({ studentId: row.studentId, sisStudentId: row.sisStudentId, reason: TEAMS_EXTRA_CREDIT_NO_ZERO }));
  return {
    ...target,
    route: TEAMS_ROUTE_POSTS.EXTRA,
    rows: kept,
    ...(dropped.length ? { excused: [...(Array.isArray(target.excused) ? target.excused : []), ...dropped] } : {}),
  };
};

/*
 * "LOCK IT IN" (owner 2026-12-03). A student asks for one of their own grades
 * to go first in the teacher's next TEAMS sync. It never changes a grade, and
 * it never sends anything the sync would not send anyway: the lesson's
 * operations are only moved to the front of the batch. The teacher's choice
 * of lessons, a one-time send, removals and matching all apply as before.
 *
 * Stored on the class: `sendRequests = [{ studentId, targetKey, at, until,
 * sentAt? }]`. One per student and lesson section. A request lapses after a
 * week, so one that can never be met does not stay first for ever. The step
 * that reads the student's grade back from TEAMS stamps `sentAt`.
 *
 * The limits are checked from the stored list itself, so a request costs one
 * write and nothing else.
 */
export const TEAMS_SEND_REQUEST_MS = 7 * 24 * 60 * 60 * 1000;
export const TEAMS_SEND_REQUEST_LIMITS = Object.freeze({
  perClass: 300,
  // New requests one student may make in an hour, and the wait between two.
  perStudentPerHour: 12,
  minGapMs: 3000,
});
export const TEAMS_SEND_REQUEST_REFUSALS = Object.freeze({
  TOO_SOON: 'Wait a few seconds, then try again.',
  TOO_MANY: 'You have asked for a lot of grades to be sent. Try again in an hour.',
  CLASS_FULL: 'Your class has many requests waiting already. Try again after your teacher\'s next TEAMS sync.',
});

/** The requests still standing (well-formed and not lapsed), oldest first. */
export const activeTeamsSendRequests = (sendRequests = null, now = Date.now()) => (Array.isArray(sendRequests) ? sendRequests : [])
  .filter((entry) => entry && typeof entry === 'object')
  .map((entry) => ({
    studentId: text(entry.studentId),
    targetKey: text(entry.targetKey),
    at: text(entry.at),
    until: text(entry.until),
    ...(text(entry.sentAt) ? { sentAt: text(entry.sentAt) } : {}),
  }))
  .filter((entry) => entry.studentId && TARGET_KEY.test(entry.targetKey)
    && Number.isFinite(Date.parse(entry.at)) && Number.isFinite(Date.parse(entry.until)) && now < Date.parse(entry.until))
  .sort((left, right) => Date.parse(left.at) - Date.parse(right.at));

/** One student's request for one lesson section, or null. */
export const findTeamsSendRequest = (sendRequests, studentId, targetKey, now = Date.now()) => (
  activeTeamsSendRequests(sendRequests, now).find((entry) => entry.studentId === text(studentId) && entry.targetKey === text(targetKey)) || null
);

/**
 * The class's requests after one student asks for one lesson section. Pure.
 * Answers `{ sendRequests, entry, added }`, or `{ refused }` with a sentence
 * the student can read. Asking again for a request that stands adds nothing.
 */
export const applyTeamsSendRequest = (sendRequests = null, { studentId = '', targetKey = '' } = {}, classId = '', now = Date.now()) => {
  const student = text(studentId).slice(0, 320);
  const key = text(targetKey);
  if (!student) fail('A request needs its student.');
  if (!TARGET_KEY.test(key) || !key.startsWith(`${text(classId)}__`)) fail('That lesson does not belong to this class.');
  const active = activeTeamsSendRequests(sendRequests, now);
  const standing = active.find((entry) => entry.studentId === student && entry.targetKey === key && !entry.sentAt);
  if (standing) return { sendRequests: active, entry: standing, added: false };
  const mine = active.filter((entry) => entry.studentId === student);
  if (mine.some((entry) => now - Date.parse(entry.at) < TEAMS_SEND_REQUEST_LIMITS.minGapMs)) return { refused: TEAMS_SEND_REQUEST_REFUSALS.TOO_SOON };
  if (mine.filter((entry) => now - Date.parse(entry.at) < 60 * 60 * 1000).length >= TEAMS_SEND_REQUEST_LIMITS.perStudentPerHour) return { refused: TEAMS_SEND_REQUEST_REFUSALS.TOO_MANY };
  // A request already met gives way to the new one for the same grade.
  const kept = active.filter((entry) => !(entry.studentId === student && entry.targetKey === key));
  if (kept.length >= TEAMS_SEND_REQUEST_LIMITS.perClass) return { refused: TEAMS_SEND_REQUEST_REFUSALS.CLASS_FULL };
  const entry = { studentId: student, targetKey: key, at: new Date(now).toISOString(), until: new Date(now + TEAMS_SEND_REQUEST_MS).toISOString() };
  return { sendRequests: [...kept, entry], entry, added: true };
};

/**
 * The requests after a step: one whose student's grade TEAMS now shows
 * (the plan's cell is verified) is stamped `sentAt`; lapsed ones are dropped,
 * and so is one for a cell where TEAMS keeps the teacher's own grade.
 */
export const settleTeamsSendRequests = (sendRequests = null, plans = [], { now = Date.now(), at = '' } = {}) => {
  const verified = new Set();
  const kept = new Set();
  (plans || []).forEach((plan) => (plan.cells || []).forEach((cell) => {
    if (cell.status === TEAMS_CELL_STATUS.VERIFIED && text(cell.studentId)) verified.add(`${text(cell.studentId)}\n${plan.targetKey || plan.key}`);
    if (cell.status === TEAMS_CELL_STATUS.PRESERVED && text(cell.studentId)) kept.add(`${text(cell.studentId)}\n${plan.targetKey || plan.key}`);
  }));
  return activeTeamsSendRequests(sendRequests, now)
    // TEAMS holds the teacher's own grade or code there, which the sync never
    // overwrites: the request cannot be met, so it does not stay waiting.
    .filter((entry) => entry.sentAt || !kept.has(`${entry.studentId}\n${entry.targetKey}`))
    .map((entry) => (!entry.sentAt && verified.has(`${entry.studentId}\n${entry.targetKey}`) ? { ...entry, sentAt: text(at) } : entry));
};

/*
 * A MAKE-UP FOR A TEAMS GRADE (owner 2026-12-02). A student with a grade
 * below 70 on a TEAMS assignment, Daily or Test, is linked to the work that
 * makes it up; MathMaster usually provides it, even for a grade entered in
 * TEAMS by hand. The teacher chooses it per TEAMS assignment: one save can
 * cover the same assignment in each of the class's linked sections.
 *
 * Stored on the class: `makeups["<sectionRef>|<columnId>"] = { assignmentId,
 * title, at, by }`. The callable checks the assignment is this class's.
 */
export const TEAMS_MAKEUP_LIMIT = 400;
const TEAMS_COLUMN_ID = /^[A-Za-z0-9_.:/-]{1,80}$/;
const ASSIGNMENT_ID = /^[A-Za-z0-9_-]{1,128}$/;

export const teamsMakeupKey = (sectionRef, columnId) => `${text(sectionRef)}|${text(columnId)}`;

/** { columns: [{ sectionRef, columnId }], assignmentId } (null clears), checked. */
export const normalizeTeamsMakeupRequest = (input = {}, { sections = [] } = {}) => {
  const linked = new Set((sections || []).map((entry) => text(entry?.sectionRef)));
  const seen = new Set();
  const columns = array(input?.columns, TEAMS_SYNC_LIMITS.sectionsPerClass, 'TEAMS assignments').map((entry) => {
    const sectionRef = text(entry?.sectionRef);
    const columnId = text(entry?.columnId);
    if (!linked.has(sectionRef)) fail('That TEAMS section is not linked to this class.');
    if (!TEAMS_COLUMN_ID.test(columnId)) fail('That is not a TEAMS assignment.');
    const key = teamsMakeupKey(sectionRef, columnId);
    if (seen.has(key)) fail('A TEAMS assignment is listed twice.');
    seen.add(key);
    return { sectionRef, columnId };
  });
  if (!columns.length) fail('Choose the TEAMS assignment to set a make-up for.');
  if (input?.assignmentId === null) return { columns, assignmentId: null };
  const assignmentId = text(input?.assignmentId);
  if (!ASSIGNMENT_ID.test(assignmentId)) fail('That is not a MathMaster assignment.');
  return { columns, assignmentId };
};

/** The class's make-ups after one request: set (or cleared) for each column named. */
export const applyTeamsMakeupRequest = (makeups = {}, request = {}, { title = '', by = '', at = '' } = {}) => {
  const next = { ...(makeups && typeof makeups === 'object' ? makeups : {}) };
  (request.columns || []).forEach(({ sectionRef, columnId }) => {
    const key = teamsMakeupKey(sectionRef, columnId);
    if (request.assignmentId) next[key] = { assignmentId: request.assignmentId, title: text(title).slice(0, 200), at: text(at), by: text(by) };
    else delete next[key];
  });
  if (Object.keys(next).length > TEAMS_MAKEUP_LIMIT) fail(`A class can have at most ${TEAMS_MAKEUP_LIMIT} make-ups.`);
  return next;
};

/** The make-ups as Grade Export reads them: { key: { assignmentId, title } }. */
export const teamsMakeupState = (makeups = {}) => Object.fromEntries(
  Object.entries(makeups && typeof makeups === 'object' ? makeups : {})
    .filter(([, value]) => value && ASSIGNMENT_ID.test(text(value.assignmentId)))
    .map(([key, value]) => [key, { assignmentId: text(value.assignmentId), title: text(value.title) }]),
);

/*
 * MATCHING LESSONS TO THE TEACHER'S OWN TEAMS ASSIGNMENTS (Grade Export).
 *
 * A teacher who entered grades in TEAMS by hand before the sync has their own
 * assignment for those lessons, under their own names ("1. Warm-up: Nth
 * Roots"). The sync matches a column by its exact name only, so without this
 * it would create a second assignment for each and count those grades twice.
 * The teacher confirms, per lesson section and TEAMS section, which of their
 * assignments it is (or none). The engine then writes into that column as a
 * teacher's column: their #Count and dates stay, a grade they entered is never
 * overwritten, and only final grades go in.
 *
 * Stored on the class: `matches[ledgerKey] = { columnId, columnName }`, and
 * `matchesReviewedAt`: once a teacher has saved this list for a class, the
 * sync may create assignments there (teamsSyncStep's needsMatching).
 */
export const normalizeTeamsMatchRequest = (input = {}, classId = '', { sections = [], teamsColumns = {}, columnMap = {} } = {}) => {
  const linked = new Set((sections || []).map((entry) => text(entry?.sectionRef)));
  const entries = array(input?.matches, TEAMS_SYNC_LIMITS.targetSectionPairs, 'lesson matches');
  const matches = {};
  const used = new Map();
  const mapped = new Map(Object.entries(columnMap || {}).map(([key, columnId]) => [text(columnId), key]));
  for (const entry of entries) {
    const targetKey = text(entry?.targetKey);
    if (!TARGET_KEY.test(targetKey) || !targetKey.startsWith(`${text(classId)}__`)) fail('That lesson does not belong to this class.');
    const sectionRef = text(entry?.sectionRef);
    if (!linked.has(sectionRef)) fail(`${sectionRef || 'That section'} is not one of this class's TEAMS sections.`);
    const key = teamsLedgerKey(targetKey, sectionRef);
    if (Object.prototype.hasOwnProperty.call(matches, key) || used.has(`lesson:${key}`)) fail('A lesson is listed twice.');
    used.set(`lesson:${key}`, true);
    const columnId = entry?.columnId === null || entry?.columnId === undefined ? '' : text(entry.columnId);
    const synced = text(columnMap?.[key]);
    if (synced && columnId !== synced) fail('A lesson the sync already writes to TEAMS cannot be matched again.');
    if (!columnId || synced) continue;
    const column = (teamsColumns?.[sectionRef]?.columns || []).find((item) => item.id === columnId);
    if (!column) fail(`That TEAMS assignment is not one MathMaster has read in ${sectionRef}. Run Preview in the extension, then match again.`);
    if (used.has(`column:${columnId}`)) fail(`"${column.name}" is matched to two lessons. Choose one.`);
    if (mapped.has(columnId)) fail(`"${column.name}" already receives another lesson's grades.`);
    used.set(`column:${columnId}`, true);
    matches[key] = { columnId, columnName: text(column.name).slice(0, TEAMS_ASSIGNMENT_NAME_MAX) };
  }
  return { matches };
};

/** One TEAMS section as the extension read it. Bounded and typed. */
export const normalizeTeamsReadback = (input, sectionRef) => {
  if (!input || typeof input !== 'object') fail(`The read-back for ${sectionRef} is missing.`);
  const id = (value, what) => {
    const raw = text(value);
    if (!/^[A-Za-z0-9_.:/-]{1,80}$/.test(raw)) fail(`${what} is not a TEAMS id.`);
    return raw;
  };
  const markingPeriods = array(input.markingPeriods, 12, 'marking periods').map((period) => ({
    id: id(period?.id, 'A marking period'),
    start: day(period?.start, 'A marking period start'),
    end: day(period?.end, 'A marking period end'),
    locked: period?.locked === true,
  }));
  const roster = array(input.roster, TEAMS_SYNC_LIMITS.rosterPerSection, 'roster entries').map((entry) => {
    const sisStudentId = text(entry?.sisStudentId);
    if (!isValidDistrictStudentId(sisStudentId)) fail('A TEAMS roster entry needs a district ID.');
    return { sisStudentId, enteredOn: day(entry?.enteredOn, 'An entry date'), leftOn: day(entry?.leftOn, 'A withdrawal date') };
  });
  const columns = array(input.columns, TEAMS_SYNC_LIMITS.columnsPerSection, 'TEAMS assignments').map((column) => {
    const weight = Number(column?.weight);
    if (!Number.isFinite(weight) || weight < 0 || weight > 100) fail('A TEAMS #Count must be a number from 0 to 100.');
    // The Maximum Value ("100x1"), from extension 0.5.2 on. Without it an
    // average built from this column cannot be checked, never guessed.
    const hasMax = column?.max !== undefined && column?.max !== null;
    const max = Number(column?.max);
    if (hasMax && (!Number.isFinite(max) || max <= 0 || max > 1000)) fail('A TEAMS Maximum Value must be a number above 0, up to 1000.');
    return {
      id: id(column?.id, 'A TEAMS assignment'),
      name: text(column?.name).slice(0, TEAMS_ASSIGNMENT_NAME_MAX),
      category: text(column?.category).slice(0, 40),
      markingPeriod: text(column?.markingPeriod).slice(0, 80),
      assignedDate: day(column?.assignedDate, 'An assign date'),
      dueDate: day(column?.dueDate, 'A due date'),
      weight,
      ...(hasMax ? { max } : {}),
      // TEAMS's "Extra Credit Only" (Y/N on the Assignments page), from
      // extension 0.7.0 on: true or false when it was read, absent when not.
      ...(typeof column?.extraCredit === 'boolean' ? { extraCredit: column.extraCredit } : {}),
    };
  });
  const columnIds = new Set(columns.map((column) => column.id));
  const cells = {};
  const rawCells = input.cells && typeof input.cells === 'object' ? input.cells : {};
  for (const [columnId, values] of Object.entries(rawCells)) {
    if (!columnIds.has(columnId) || !values || typeof values !== 'object') continue;
    cells[columnId] = {};
    for (const [sis, value] of Object.entries(values)) {
      if (!isValidDistrictStudentId(sis)) continue;
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1000) cells[columnId][sis] = value;
      else if (typeof value === 'string' && value.trim().length <= 8) cells[columnId][sis] = value.trim();
    }
  }
  // TEAMS's own average per student (its Avg column), from extension 0.5.2
  // on: a number, or TEAMS's word for none ("NG"). Absent means TEAMS's Avg
  // was not read, which is not the same as no average.
  let averages = null;
  if (input.averages !== undefined && input.averages !== null) {
    if (typeof input.averages !== 'object' || Array.isArray(input.averages)) fail('TEAMS averages must be a map of district IDs.');
    const entries = Object.entries(input.averages);
    if (entries.length > TEAMS_SYNC_LIMITS.rosterPerSection) fail('Too many TEAMS averages.');
    averages = {};
    for (const [sis, value] of entries) {
      if (!isValidDistrictStudentId(sis)) continue;
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1000) averages[sis] = value;
      else if (typeof value === 'string' && value.trim() && value.trim().length <= 8) averages[sis] = value.trim();
    }
  }
  // `extraCreditRead`: the extension found TEAMS's Extra Credit Only on the
  // Assignments page, so a column without `extraCredit` is one it could not
  // match to a row, not one TEAMS has no setting for.
  return { sectionRef, markingPeriods, roster, columns, cells, ...(averages ? { averages } : {}), ...(input.extraCreditRead === true ? { extraCreditRead: true } : {}) };
};

/**
 * The TEAMS assignments each read section showed, kept for Grade Export's
 * matching: names, category, dates, #Count. No grades, no students. Sections
 * not read this time keep what was read before.
 */
export const teamsColumnsFromGradebooks = (gradebooks, previous = {}, at = '') => {
  const next = { ...(previous && typeof previous === 'object' ? previous : {}) };
  for (const [sectionRef, gradebook] of gradebooks) {
    next[sectionRef] = {
      readAt: at,
      markingPeriods: (gradebook.markingPeriods || []).map(({ id, start, end }) => ({ id, start, end })),
      columns: (gradebook.columns || []).slice(0, TEAMS_SYNC_LIMITS.columnsKeptPerSection)
        .map(({ id, name, category, markingPeriod, assignedDate, dueDate, weight, extraCredit }) => ({
          id, name, category, markingPeriod, assignedDate, dueDate, weight, ...(typeof extraCredit === 'boolean' ? { extraCredit } : {}),
        })),
    };
  }
  return next;
};

// MM-DD-YYYY: how TEAMS's own screens show and take dates.
const teamsScreenDate = (value) => (DAY.test(text(value)) ? `${value.slice(5, 7)}-${value.slice(8, 10)}-${value.slice(0, 4)}` : '');

/** What the extension is told to do: one self-contained instruction per op. */
const wireOp = (op, opId, plan) => {
  const base = { opId, type: op.type, sectionRef: op.sectionRef || plan?.sectionRef || '' };
  if (op.type === 'createColumn') {
    return {
      ...base,
      spec: {
        ...op.spec,
        // TEAMS's field names, so the extension fills the row it sees.
        teamsFields: {
          'Assignment Name': op.spec.name,
          Category: op.spec.category,
          'Assign Date': teamsScreenDate(op.spec.assignedDate),
          'Due Date': teamsScreenDate(op.spec.dueDate),
          '#Count': op.spec.weight,
          'Maximum Value': op.spec.maxScore,
          // Only for extra credit: every other assignment keeps TEAMS's default N.
          ...(op.spec.extraCredit === true ? { 'Extra Credit Only': 'Y' } : {}),
        },
      },
    };
  }
  if (op.type === 'setWeight') return { ...base, columnId: op.columnId, weight: op.weight, teamsField: '#Count' };
  // TEAMS's Category on an assignment the sync made, then its #Count again
  // (TEAMS resets #Count when a Category is chosen). One operation, in that order.
  if (op.type === 'setCategory') {
    return {
      ...base, columnId: op.columnId, category: op.category, weight: op.weight, name: op.name || '', dueDate: op.dueDate || '',
      teamsFields: { Category: op.category, '#Count': op.weight },
    };
  }
  // TEAMS's "Extra Credit Only", Y or N, on an assignment the sync made.
  if (op.type === 'setExtraCredit') return { ...base, columnId: op.columnId, value: op.extraCredit === true ? 'Y' : 'N', teamsField: 'Extra Credit Only' };
  if (op.type === 'setColumnDates') {
    return {
      ...base,
      columnId: op.columnId,
      assignedDate: op.assignedDate,
      dueDate: op.dueDate,
      // TEAMS's field names and screen dates, as createColumn sends them.
      teamsFields: { 'Assign Date': teamsScreenDate(op.assignedDate), 'Due Date': teamsScreenDate(op.dueDate) },
    };
  }
  if (op.type === 'deleteColumn') {
    return { ...base, columnId: op.columnId, name: op.name, dueDate: op.dueDate, gradeCount: op.gradeCount };
  }
  const file = teamsOpFile(op);
  return {
    ...base,
    columnId: op.columnId,
    // The Import dialog: Delimiter Comma, Text Qualifier None, Student ID
    // Column 1, Grade Column 2, Header Row No, and Overwrite as given.
    importFile: { body: file.body, overwrite: file.overwrite, rows: (op.rows || op.sisStudentIds || []).length },
  };
};

const compactPlans = (plans) => plans.map((plan) => ({
  key: plan.key,
  targetKey: plan.targetKey || plan.key,
  sectionRef: plan.sectionRef || null,
  columnId: plan.columnId || null,
  weight: plan.weight ?? null,
  ...(plan.removal ? { removal: plan.removal } : {}),
  cells: plan.cells,
  exceptions: plan.exceptions,
}));

/**
 * One round trip with the teacher's extension. Pure: returns the next class
 * state and ledger; the caller persists them in one transaction.
 *
 * `classState`: { sections, capabilities, stepCounter, issued }
 * `ledger`: { [ledgerKey]: entry } for these targets' keys
 * `readbacks`: { [sectionRef]: gradebook } as the extension read them
 * `outcomes`: [{ opId, ok, columnId?, errors?, error? }] for the last batch
 * `dryRun`: plan only. Nothing is recorded or leased (Grade Transfer's preview),
 *   except what each section showed: `teamsColumns` (names and dates only), which
 *   Grade Export's matching needs before any sync, `mirror` (the gradebook
 *   as it stands and as a sync would leave it, teamsSyncMirror.mjs), and
 *   `copies` (every read section's whole gradebook, teamsGradebookCopy.mjs).
 * `unattended`: nobody is watching this run (the MathMaster extension's
 *   30-minute timer). A removal from TEAMS, which the teacher carries out
 *   with TEAMS's own Delete, waits for a run the teacher starts. It applies
 *   to this step's plan only and is never kept with the class; `mirror` is
 *   still what the teacher's own Sync would do.
 *
 * `classState.selection` (normalizeTeamsSelectionRequest): when the teacher
 *   chose lessons, only theirs are written; `response.notChosen` counts the
 *   changes the other lessons would have had. `classState.sendOnce`
 *   (normalizeTeamsSendOnceRequest) outranks it: only that lesson is written,
 *   and the step that finds it done spends it.
 *
 * `classState.sendRequests` (applyTeamsSendRequest): the lessons students
 *   asked for ("lock it in") are put first in the batch. Nothing else about
 *   the step changes: the same operations are sent, in the same steps' total.
 *
 * A class whose matches the teacher has not reviewed yet (no
 * `matchesReviewedAt`) gets `needsMatching` instead of a batch that would
 * create TEAMS assignments while TEAMS holds assignments the sync knows
 * nothing about: those may be the teacher's own for the same lessons.
 */
export const teamsSyncStep = ({
  classState = {}, targets = [], ledger = {}, readbacks = {}, outcomes = [], runnerId = '', now = Date.now(), dryRun = false, unattended = false,
}) => {
  const sections = classState.sections || [];
  if (!sections.length) fail('Link this class to its TEAMS section first.');
  const runner = text(runnerId).slice(0, 80);
  if (!dryRun && !/^[A-Za-z0-9_-]{8,80}$/.test(runner)) fail('A sync runner id is required.');
  const capabilities = normalizeTeamsCapabilities(classState.capabilities);
  const planCapabilities = unattended === true ? { ...capabilities, unattended: true } : capabilities;
  const issued = classState.issued || null;
  const atIso = new Date(now).toISOString();
  const matches = classState.matches && typeof classState.matches === 'object' ? classState.matches : {};

  if (!dryRun && issued && issued.runnerId !== runner && now < Number(issued.leaseUntil || 0)) {
    return {
      classState, ledger, changed: false,
      response: { status: 'busy', retryAfterMs: Number(issued.leaseUntil) - now, ops: [] },
    };
  }

  let state = structuredClone(ledger || {});
  // Outcomes count only for the batch this runner holds.
  if (!dryRun && issued && issued.runnerId === runner) {
    const byId = new Map((issued.ops || []).map((entry) => [entry.opId, entry.op]));
    for (const outcome of array(outcomes, TEAMS_SYNC_LIMITS.outcomesPerStep, 'outcomes')) {
      const op = byId.get(text(outcome?.opId));
      if (!op) continue;
      recordTeamsOutcome(state, op, {
        ok: outcome?.ok === true,
        columnId: text(outcome?.columnId).slice(0, 80),
        errors: array(outcome?.errors, TEAMS_SYNC_LIMITS.rowsPerTarget, 'import errors').map((item) => ({
          sisStudentId: text(item?.sisStudentId), reason: text(item?.reason).slice(0, 160),
        })),
      }, atIso);
    }
  }

  const linked = sections.map((entry) => entry.sectionRef);
  const gradebooks = new Map();
  for (const ref of linked) {
    if (readbacks && Object.prototype.hasOwnProperty.call(readbacks, ref)) gradebooks.set(ref, normalizeTeamsReadback(readbacks[ref], ref));
  }
  // A lesson the teacher removed from TEAMS carries its removal (see above).
  // How each lesson goes (applyTeamsRoutes): one that is not sent is planned
  // nowhere below, so it has no ops, no mirror entry and no count.
  // A make-up rule's raises on a hand-made TEAMS assignment (`raiseOnly`,
  // teamsMakeupRules.mjs) belong to that assignment's own section and to no
  // lesson: no route, no removal, and nothing if the section is not linked.
  // The teacher's Daily or Test (applyTeamsCategories), then how each goes.
  const routed = applyTeamsRoutes(applyTeamsCategories(targets, classState.categories).flatMap((target) => {
    if (target.raiseOnly) return linked.includes(text(target.raiseOnly.sectionRef)) ? [{ ...target, teamsSectionRefs: [text(target.raiseOnly.sectionRef)] }] : [];
    const removal = removalFor(classState.removals, target.key);
    return [{ ...target, teamsSectionRefs: linked, ...(removal ? { removal } : {}) }];
  }), teamsRoutesInForce(classState));
  const first = planTeamsSync({ targets: routed, ledger: state, gradebooks, capabilities: planCapabilities, matches });
  if (!dryRun) state = reconcileTeamsLedger({ units: first.units, plans: first.plans, ledger: state, gradebooks, at: atIso });
  const { units, plans } = planTeamsSync({ targets: routed, ledger: state, gradebooks, capabilities: planCapabilities, matches });
  // Grade Export's mirror, once every linked section has been read: with one
  // missing, a student's section is not known and the mirror would be partial.
  // What the teacher's own Sync would do, whoever runs this one.
  const own = planCapabilities === capabilities ? { units, plans } : planTeamsSync({ targets: routed, ledger: state, gradebooks, capabilities, matches });
  const mirror = linked.every((ref) => gradebooks.has(ref)) ? buildTeamsMirror({ plans: own.plans, units: own.units, gradebooks, sectionRefs: linked, at: atIso }) : null;
  // The whole TEAMS gradebook of every section read (teamsGradebookCopy.mjs):
  // each section on its own, so one read section is never held for another.
  // (A hand-made assignment a make-up rule raises stays the teacher's own there.)
  const copies = buildTeamsGradebookCopies({ gradebooks, plans: own.plans.filter((plan) => !plan.raiseOnly), at: atIso });
  // A one-time send (Grade Export's "Send this one now") outranks the saved
  // choice until that lesson has nothing left to send.
  const once = activeTeamsSendOnce(classState.sendOnce, now);
  const chosen = once ? new Set([once.targetKey]) : chosenTeamsTargets(classState.selection);
  // A make-up rule's raises are the teacher's own explicit rule, not a lesson
  // to check: they go with "only the lessons I check" too. A one-time send
  // still sends only its lesson.
  const isChosen = (plan) => !chosen || chosen.has(plan.targetKey || plan.key) || (!once && plan.raiseOnly === true);
  const teamsColumns = gradebooks.size ? teamsColumnsFromGradebooks(gradebooks, classState.teamsColumns, atIso) : (classState.teamsColumns || null);

  const everything = plans.flatMap((plan) => plan.ops.map((op) => ({ op, plan })));
  // Only the lessons the teacher chose are written (selection). A removal was
  // asked for on its own, so it is never left out.
  const sendable = everything.filter(({ op, plan }) => op.type === 'deleteColumn' || isChosen(plan));
  // "Lock it in": the lessons students asked for go first, in the order they
  // were otherwise in. Nothing is added to what this sync sends.
  const requests = activeTeamsSendRequests(classState.sendRequests, now);
  const askedFor = new Set(requests.filter((entry) => !entry.sentAt).map((entry) => entry.targetKey));
  const isAskedFor = ({ plan }) => askedFor.has(plan.targetKey || plan.key);
  const planned = askedFor.size ? [...sendable.filter(isAskedFor), ...sendable.filter((item) => !isAskedFor(item))] : sendable;
  const notChosen = everything.length - planned.length;
  const shown = plans.filter(isChosen);
  if (!dryRun && !classState.matchesReviewedAt && planned.some(({ op }) => op.type === 'createColumn')) {
    const known = new Set([
      // Including a teacher's assignment a removal left in TEAMS.
      ...Object.values(state).flatMap((entry) => [text(entry?.columnId), text(entry?.leftColumnId)]),
      ...Object.values(matches).map((match) => text(match?.columnId)),
    ].filter(Boolean));
    const unknown = [...gradebooks.values()].flatMap((gradebook) => gradebook.columns || []).filter((column) => !known.has(column.id));
    if (unknown.length) {
      const response = {
        status: 'needsMatching',
        stepId: null,
        dryRun: false,
        ops: [],
        remainingOps: 0,
        unknownColumns: unknown.length,
        unreadSections: linked.filter((ref) => !gradebooks.has(ref)),
        ...(chosen ? { chosen: chosen.size, notChosen } : {}),
        ...(once ? { sendOnce: once.targetKey } : {}),
        summary: summarizeTeamsPlans(shown),
        exceptions: [],
        plans: [],
      };
      return {
        ledger: state,
        changed: true,
        mirror,
        copies,
        response,
        classState: {
          ...classState,
          capabilities,
          teamsColumns,
          issued: null,
          lastStep: { at: atIso, runnerId: runner, status: 'needsMatching', unknownColumns: unknown.length, summary: response.summary, exceptionCount: 0, exceptions: [], removals: [], unreadSections: response.unreadSections },
        },
      };
    }
  }

  const batch = planned.slice(0, TEAMS_SYNC_LIMITS.opsPerStep);
  const stepId = Number(classState.stepCounter || 0) + 1;
  const ops = batch.map(({ op, plan }, index) => {
    const opId = `${stepId}-${index}`;
    if (!dryRun) recordTeamsIntent(state, op, atIso);
    return { opId, op, wire: wireOp(op, opId, plan) };
  });

  // Every exception names its lesson and TEAMS section, so a teacher reading
  // "needs your decision" knows where to look in TEAMS.
  const lessonOf = new Map(routed.map((target) => [target.key, target.name]));
  const sectionOfPlan = new Map(plans.map((plan) => [plan.key, { targetKey: plan.targetKey || plan.key, sectionRef: plan.sectionRef || null }]));
  // What a removal asks of the teacher is reported whatever is chosen: the
  // removal goes either way, and it waits on their answer.
  const exceptions = plans.filter((plan) => isChosen(plan) || plan.removal).flatMap((plan) => plan.exceptions).map((item) => {
    const where = sectionOfPlan.get(item.key) || { targetKey: item.key, sectionRef: null };
    return { ...item, targetKey: where.targetKey, sectionRef: where.sectionRef, lesson: lessonOf.get(where.targetKey) || '' };
  });
  const response = {
    status: ops.length ? 'work' : 'done',
    stepId: dryRun ? null : stepId,
    dryRun,
    ops: ops.map((entry) => entry.wire),
    remainingOps: Math.max(0, planned.length - batch.length),
    unreadSections: linked.filter((ref) => !gradebooks.has(ref)),
    ...(chosen ? { chosen: chosen.size, notChosen } : {}),
    ...(once ? { sendOnce: once.targetKey } : {}),
    summary: summarizeTeamsPlans(shown),
    exceptions,
    plans: compactPlans(plans),
  };
  if (dryRun) return { classState, ledger, changed: false, teamsColumns, mirror, copies, response };

  const nextClassState = {
    ...classState,
    capabilities,
    teamsColumns,
    // A one-time send is spent once its lesson has nothing left to send (and
    // a lapsed one is dropped); until then it stays for the next step.
    sendOnce: once && ops.length ? classState.sendOnce : null,
    // Students' requests: met ones are stamped, lapsed ones dropped. A class
    // that has none keeps none.
    ...(Array.isArray(classState.sendRequests) ? { sendRequests: settleTeamsSendRequests(classState.sendRequests, plans, { now, at: atIso }) } : {}),
    // Which TEAMS assignment each lesson section writes to, for Grade Export.
    columnMap: Object.fromEntries(Object.entries(state).filter(([, entry]) => text(entry?.columnId)).map(([key, entry]) => [key, text(entry.columnId)])),
    stepCounter: stepId,
    issued: ops.length
      ? { stepId, runnerId: runner, leaseUntil: now + TEAMS_SYNC_LIMITS.leaseMs, ops: ops.map(({ opId, op }) => ({ opId, op })) }
      : null,
    lastStep: {
      at: atIso,
      runnerId: runner,
      status: response.status,
      ...(chosen ? { chosen: chosen.size, notChosen } : {}),
      ...(once ? { sendOnce: once.targetKey } : {}),
      summary: response.summary,
      // A note (TEAMS_INFO_EXCEPTIONS) needs no decision: counted apart.
      exceptionCount: response.exceptions.filter((item) => item.info !== true).length,
      noteCount: response.exceptions.filter((item) => item.info === true).length,
      // What Grade Transfer shows as "needs your decision": the first 60,
      // with only what a teacher needs to find each one in TEAMS.
      exceptions: response.exceptions.slice(0, 60).map((item) => ({
        code: item.code,
        message: item.message,
        lesson: item.lesson,
        sectionRef: item.sectionRef,
        studentId: item.studentId || '',
        sisStudentId: item.sisStudentId || '',
        ...(item.teams !== undefined ? { teams: item.teams } : {}),
        ...(item.mathmaster !== undefined ? { mathmaster: item.mathmaster } : {}),
        ...(item.gradeCount !== undefined ? { gradeCount: item.gradeCount } : {}),
        ...(item.dueDate !== undefined ? { dueDate: item.dueDate } : {}),
        ...(item.teamsDueDate !== undefined ? { teamsDueDate: item.teamsDueDate } : {}),
        // A note, not a problem (TEAMS_INFO_EXCEPTIONS), and the categories it names.
        ...(item.info === true ? { info: true } : {}),
        ...(item.teamsCategory !== undefined ? { teamsCategory: text(item.teamsCategory).slice(0, 40) } : {}),
        ...(item.intended !== undefined ? { intended: item.intended } : {}),
      })),
      // Where each removal stands, per lesson and TEAMS section, for Grade
      // Export's "Removed from TEAMS" list.
      removals: plans.filter((plan) => plan.removal).slice(0, TEAMS_SYNC_LIMITS.targetSectionPairs).map((plan) => ({
        targetKey: plan.targetKey || plan.key,
        sectionRef: plan.sectionRef || null,
        lesson: lessonOf.get(plan.targetKey || plan.key) || '',
        state: plan.removal.state,
        ...(plan.removal.gradeCount !== undefined ? { gradeCount: plan.removal.gradeCount } : {}),
      })),
      unreadSections: response.unreadSections,
    },
  };
  return { classState: nextClassState, ledger: state, changed: true, mirror, copies, response };
};

/** Which ledger entries a step changed, so only those are written. */
export const changedTeamsLedgerKeys = (before = {}, after = {}) => Object.keys(after)
  .filter((key) => JSON.stringify(before[key] ?? null) !== JSON.stringify(after[key] ?? null));

/** The ledger keys a set of targets can touch: one per target and section. */
export const teamsLedgerKeysFor = (targets = [], sections = []) => targets
  .flatMap((target) => sections.map((entry) => `${target.key}@${entry.sectionRef}`));
