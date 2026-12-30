// A STUDENT'S OWN TEAMS GRADES (owner 2026-12-02, plan steps 3, 4 and 5).
//
// TEAMS holds the grade that counts. The whole-gradebook copy
// (teamsGradebookCopy.mjs) is server-only, so a callable reads it and answers
// with ONE row of it: the signed-in student's own. This module turns that row,
// the class's published sync targets (what MathMaster would send) and the
// class's sync state into the answer the student app draws:
//
//   the average          TEAMS's own Avg, as read. Never worked out here.
//   every grade          each TEAMS assignment, with the MathMaster lesson
//                        behind it and the make-up for a grade below 70
//   what is not counted  missing, turned in but not in TEAMS, not due yet
//   the projected average  missing work as 0, plus MathMaster grades not in
//                        TEAMS yet. Shown only when this module's recompute of
//                        the current average equals TEAMS's own.
//   what-if              the student's typed scores, each held to what can
//                        still be earned, on the same basis as the projection
//   "lock it in"         whether a grade can be asked to go first in the
//                        teacher's next sync, and where a request stands
//
// TEAMS's formula (checked against TEAMS for 161 of 161 students):
//   category mean = Σ(score × #Count) / Σ(max × #Count) × 100, blanks left out
//   Avg = 0.6 Daily + 0.4 Test, renormalized when a category is empty, rounded
// EXTRA CREDIT (measured on the live TEAMS, 2026-12-06): an assignment marked
// "Assignment for Extra Credit Only?" Y adds score × #Count to its category's
// EARNED points and nothing to its points possible. #Count 0: no effect. A
// blank is left out like any blank. A category with no points possible but
// some extra credit was not measured: no average is worked out for it.
//
// It computes no MathMaster grade: a lesson's grade is the one the published
// target carries, which is the one the sync sends.
//
// Pure: no Firestore, no clock of its own. The caller hands in only the
// signed-in student's id and district ID; nothing here reads another row.

import { teamsDay } from './teamsSyncEngine.mjs';
import { applyTeamsCategories, chosenTeamsTargets, findTeamsSendRequest, teamsMakeupKey, teamsRouteOf, teamsRoutesInForce, TEAMS_ROUTE_POSTS } from './teamsSyncServer.mjs';
import {
  effectiveTeamsMakeupRules, isTeamsMakeupRaiseKey, raisedTeamsGrade, teamsHandMadeRaiseRule, teamsLessonRaiseRule, teamsMakeupOptionScore,
  TEAMS_NO_GRADE_REASON, teamsMakeupOptionKeyIn, teamsMakeupNeedCount, TEAMS_MAKEUP_NEED_ALL,
} from './teamsMakeupRules.mjs';
import { DEFAULT_PASSING_SCORE } from './testCyclePolicy.mjs';
import { planTeamsMoves, planTeamsPassUses, TEAMS_MOVE_KINDS } from './myTeamsMoves.mjs';
import { TEAMS_COPY_SOURCE } from './teamsGradebookCopy.mjs';
import { LATE_PASS_STEP_SECTIONS, rankLatePassProspects } from './myTeamsLatePass.mjs';

const text = (value) => String(value ?? '').trim();
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

export const TEAMS_CATEGORY_WEIGHTS = Object.freeze({ Daily: 0.6, Test: 0.4 });

/** "Low" (owner 2026-12-02): below 70, Daily or Test. */
export const LOW_GRADE_BELOW = DEFAULT_PASSING_SCORE;

export const MY_TEAMS_STATUS = Object.freeze({
  GRADED: 'graded',
  MISSING: 'missing',
  TURNED_IN_NOT_IN_TEAMS: 'turnedInNotInTeams',
  NOT_COUNTED_YET: 'notCountedYet',
  EXCUSED: 'excused',
  NOT_DUE_YET: 'notDueYet',
  // A code the teacher typed in TEAMS that is not EX: shown as the code
  // itself (`score`), never called excused (owner 2026-12-03).
  TEACHER_CODE: 'teacherCode',
  // EXTRA CREDIT (plan section 8) with no grade in TEAMS: never missing,
  // never a 0. A graded extra credit item keeps its own status and says
  // `extraCredit`.
  EXTRA_CREDIT: 'extraCredit',
});

/** The one TEAMS code that means excused, in any letter case. */
const isExcusedCode = (value) => text(value).toUpperCase() === 'EX';

export const PROJECTED_DISCLAIMER = 'This is an estimate, not your grade. It counts missing work as 0 and adds MathMaster grades that are not in TEAMS yet. Changes your teacher makes in TEAMS can make it different.';
// (DECISION 15, "no estimate in a class with extra credit", was lifted after
// the live check of 2026-12-06: extra credit is in the sums below, and the
// projection shows whenever they give TEAMS's own average.)
export const WHAT_IF_DISCLAIMER = 'This is an estimate, not your grade. It uses the scores you typed, counts other missing work as 0, and adds MathMaster grades that are not in TEAMS yet.';

// THE SANDBOX (owner 2026-12-04): after a warning the student may type any
// score on any grade, to see "what if I had scored 90 on that test". Its
// answer always says it is not something they can still earn.
export const SANDBOX_WARNING = 'In "Try any score" you can type scores you can no longer earn. Some work is closed, and some make-ups stop at 70 or 50. What you see there is not a grade you can get. It only shows how each grade moves your average.';
export const SANDBOX_DISCLAIMER = 'This is pretend. Some of these scores cannot be earned any more, so this is not a grade you can get.';

/** Why there is nothing to show. Sentences a student can read. */
export const NOTHING_TO_SHOW = Object.freeze({
  NO_RECORD: 'Your TEAMS grades are not available for this account.',
  NO_DISTRICT_ID: 'Your account has no district ID yet, so your TEAMS grades cannot be shown. Ask your teacher to add it.',
  SHARED_DISTRICT_ID: 'Your district ID needs to be checked before your TEAMS grades can be shown. Ask your teacher.',
  NO_CLASS: 'You are not in a class yet, so there are no TEAMS grades to show.',
  NOT_LINKED: 'Your class is not connected to TEAMS yet.',
  NOT_READ: 'Your teacher has not read your class\'s TEAMS grades into MathMaster yet.',
  NO_ROW: 'Your name was not on the TEAMS list for this class the last time it was read.',
  SEVERAL_ROWS: 'You are on more than one TEAMS list for this class. Ask your teacher.',
});

export const SEND_REASONS = Object.freeze({
  NOTHING_TO_SEND: 'There is nothing to send to TEAMS for this grade right now.',
  // One neutral sentence for a grade the teacher has decided, or is still
  // reviewing. It gives no reason: the reason is the teacher's to tell.
  NEEDS_REVIEW: 'Your teacher needs to review this grade.',
  NOT_FOUND: 'That grade is not in your TEAMS grades.',
});

/** What a published target says of a student with nothing turned in (gradeTransferModel.js buildTransferUnit). */
export const NO_GRADE_REASON = TEAMS_NO_GRADE_REASON;
/** What it says of a part never done by a student with only a Recovery on the lesson (gradeTransferProjection.js): blank in TEAMS, no zero sent. */
export const RECOVERY_ONLY_REASON = 'Only a Recovery is on record: left blank, no zero sent';

// 'review': a Unit Test's Review, its own Daily TEAMS assignment beside the
// Test (owner 2026-12-07; teamsSync.js buildTeamsSyncTargets).
const SECTION_KEYS = ['warmup', 'classwork', 'practice', 'dol', 'review'];
const RECOVERY_LABELS = Object.freeze({ warmup: 'Warm-Up Recovery', dol: 'DOL Recovery' });

/** The MathMaster work a lesson key names: `${classId}__${assignmentId}[__${sectionKey}]`. */
export const lessonOfTargetKey = (classId, targetKey) => {
  const prefix = `${text(classId)}__`;
  const key = text(targetKey);
  if (!text(classId) || !key.startsWith(prefix)) return null;
  const rest = key.slice(prefix.length);
  const section = SECTION_KEYS.find((name) => rest.endsWith(`__${name}`)) || null;
  const assignmentId = section ? rest.slice(0, -(section.length + 2)) : rest;
  return assignmentId ? { assignmentId, section } : null;
};

/**
 * TEAMS's average for a set of entries `{ category, count, max, score,
 * extraCredit }`, unrounded, or null when nothing counts or an entry cannot
 * be weighed.
 *
 * `extraCredit: true` (measured on the live TEAMS, 2026-12-06): score ×
 * #Count is added to the category's earned points, nothing to its points
 * possible. A category with extra credit but no points possible was not
 * measured, so the whole average is null (the card then shows no estimate
 * for this student, as for any average that does not match TEAMS).
 */
export const teamsAverageOf = (entries = []) => {
  const sums = {};
  for (const entry of entries) {
    const count = Number(entry.count);
    if (!(count > 0)) continue;
    if (!(entry.category in TEAMS_CATEGORY_WEIGHTS) || !isNumber(entry.max) || entry.max <= 0 || !isNumber(entry.score)) return null;
    const sum = (sums[entry.category] ||= [0, 0, false]);
    sum[0] += entry.score * count;
    if (entry.extraCredit === true) sum[2] = true;
    else sum[1] += entry.max * count;
  }
  // Extra credit in a category with nothing possible: not measured, not guessed.
  if (Object.values(sums).some(([, possible, extra]) => extra && !(possible > 0))) return null;
  const parts = Object.entries(sums).filter(([, [, possible]]) => possible > 0);
  if (!parts.length) return null;
  // One category alone carries the whole weight: its own mean, exactly.
  if (parts.length === 1) return (parts[0][1][0] / parts[0][1][1]) * 100;
  const weight = parts.reduce((total, [category]) => total + TEAMS_CATEGORY_WEIGHTS[category], 0);
  return parts.reduce((total, [category, [earned, possible]]) => total + TEAMS_CATEGORY_WEIGHTS[category] * (earned / possible) * 100, 0) / weight;
};

// Rounded as TEAMS shows it. The sixth decimal is dropped first, so binary
// arithmetic's 64.49999999 for a true 64.5 does not round the wrong way.
const rounded = (value) => (value === null ? null : Math.round(Number(value.toFixed(6))));

// Where a student stands in one published target.
// PAST_DUE: published as open, but its due date has passed. REOPENED: the
// teacher reopened it for this student, which holds the grade and opens
// nothing (studentAssignmentOverrides.mjs, resolveStudentDeadlines).
// LEFT_BLANK: never done, as NOTHING is, but the sync raises it from no
// make-up (teamsMakeupRules.mjs), so the card offers none as a raise.
const LESSON = Object.freeze({
  FINAL: 'final', OPEN: 'open', EXTENDED: 'extended', EXCUSED: 'excused', HELD: 'held', NOTHING: 'nothing', UNKNOWN: 'unknown', PAST_DUE: 'pastDue', REOPENED: 'reopened', LEFT_BLANK: 'leftBlank',
});
/** Why a student is withheld from a closed lesson (gradeTransferModel.js buildTransferUnit). Only an extension opens it again. */
export const WITHHELD_REASONS = Object.freeze({ EXTENSION: 'Active individual extension', REOPENED: 'Student explicitly reopened' });
/*
 * WORK THAT IS STILL OPEN, as the student's card may offer it. Never promise
 * what the sync will not send (review of #686, 2026-12-04):
 *   - the publish's `closed` can be hours old (it runs every 30 minutes from
 *     06:00 to 22:00), so a lesson whose due date is before today is not
 *     open, whatever the stored flag says;
 *   - a per-student reopen holds the grade and opens nothing; only an
 *     extension opens a closed lesson again.
 * `today` is the class's day (teamsDay), worked out on the server.
 */
const lessonStateOf = (target, studentId, today = '') => {
  const state = publishedStateOf(target, studentId);
  // The last day work counts: the late window's end when there is one
  // (owner 2026-12-04), else the due date.
  const due = text(target?.closesOn) || text(target?.dueDate);
  if (state.kind === LESSON.OPEN && target?.closed !== true && today && due && due < today) return { kind: LESSON.PAST_DUE, grade: state.grade };
  return state;
};
const publishedStateOf = (target, studentId) => {
  const mine = (list) => (Array.isArray(target?.[list]) ? target[list] : []).find((row) => text(row?.studentId) === studentId) || null;
  const row = mine('rows');
  // `verdict`: the teacher's decision stands and nothing raises it.
  // `holdRaise`: a lower grade typed in TEAMS is not raised while the teacher
  // reviews. (The sync's own flags, teamsSyncEngine.mjs; yes or no only.)
  if (row && isNumber(Number(row.grade))) {
    // `pass`: a Practice Pass's 100 (teamsPracticePass.mjs). It is the
    // student's grade for this Practice whether or not the lesson has closed:
    // no more work raises it, so no what-if and no step is offered on it.
    const passed = row.pass === true && Number(row.grade) === 100;
    return { kind: target.closed === true || passed ? LESSON.FINAL : LESSON.OPEN, grade: Number(row.grade), verdict: row.verdict === true && Number(row.grade) === 0, holdRaise: row.holdRaise === true };
  }
  if (mine('excused')) return { kind: LESSON.EXCUSED };
  // An extension: their own date has not passed. A reopen opens nothing.
  const withheld = mine('withheld');
  if (withheld) return { kind: text(withheld.reason) === WITHHELD_REASONS.EXTENSION ? LESSON.EXTENDED : LESSON.REOPENED };
  const unresolved = mine('unresolved');
  if (unresolved && text(unresolved.reason) === RECOVERY_ONLY_REASON) return { kind: LESSON.LEFT_BLANK };
  if (unresolved) return { kind: text(unresolved.reason) === NO_GRADE_REASON ? LESSON.NOTHING : LESSON.HELD };
  return { kind: target.closed === true ? LESSON.UNKNOWN : LESSON.OPEN };
};

const dayOf = (value, timeZone) => {
  if (value === null || value === undefined || value === '') return '';
  const millis = typeof value?.toMillis === 'function' ? value.toMillis() : (value instanceof Date ? value.getTime() : (isNumber(value) ? value : Date.parse(value)));
  return Number.isFinite(millis) ? teamsDay(millis, timeZone) : '';
};

const NO_REQUEST = Object.freeze({ canRequest: false, status: 'none', requestedAt: null, sentAt: null, reason: null });

/**
 * The first half: the student's row found, every item drafted. Answers
 * `{ nothing }` (a sentence) or `{ capAssignmentIds, finish }`.
 *
 * `capAssignmentIds`: the assignments whose own Recovery or retest rules
 * decide a make-up; the caller reads them and hands `finish` their caps:
 * `{ [assignmentId]: { retest: number|null, recovery: { warmup, dol } } }`
 * (capsOfAssignment in the callable's loader). `finish(caps, { whatIfScores })`
 * answers `{ classes: [one] }`.
 *
 * `student`: { studentId, sisStudentId, createdAt } — the signed-in student
 * only. `copies`: [{ sectionRef, copy }] for the class's linked sections.
 */
export const planMyTeamsGrades = ({
  student = {}, classId = '', className = '', classState = {}, copies = [], targets = [], now = Date.now(), timeZone = 'America/Chicago',
} = {}) => {
  const studentId = text(student.studentId);
  const sis = text(student.sisStudentId);
  if (!studentId) return { nothing: NOTHING_TO_SHOW.NO_RECORD };
  if (!sis) return { nothing: NOTHING_TO_SHOW.NO_DISTRICT_ID };
  const linked = new Set((classState?.sections || []).map((entry) => text(entry?.sectionRef)));
  if (!linked.size) return { nothing: NOTHING_TO_SHOW.NOT_LINKED };
  const read = (copies || []).filter((entry) => entry?.copy && linked.has(text(entry.sectionRef)));
  if (!read.length) return { nothing: NOTHING_TO_SHOW.NOT_READ };
  // The row is found by the whole district ID, exactly as TEAMS wrote it.
  const homes = read.filter(({ copy }) => (copy.students || []).some((row) => text(row?.sis) === sis));
  if (!homes.length) return { nothing: NOTHING_TO_SHOW.NO_ROW };
  if (homes.length > 1) return { nothing: NOTHING_TO_SHOW.SEVERAL_ROWS };
  const { sectionRef, copy } = homes[0];
  const row = copy.students.find((entry) => text(entry?.sis) === sis);
  const grades = row.grades && typeof row.grades === 'object' ? row.grades : {};
  const today = teamsDay(now, timeZone);

  // A lesson the teacher does not send to TEAMS (its route is "Not sent") is
  // not a MathMaster lesson here: it is never "turned in, not in TEAMS", never
  // asked for, and an assignment it had in TEAMS is shown as TEAMS has it.
  // (A make-up rule's raises for a hand-made TEAMS assignment are stored as a
  // target too, teamsMakeupRules.mjs: that is no lesson either.)
  // An extra credit route counts only while the class's extra credit writes are on (teamsRoutesInForce).
  const routesInForce = teamsRoutesInForce(classState);
  // DAILY OR TEST: each lesson's category as the teacher chose it now (the
  // stored targets carry the choice from their last publish). A TEAMS
  // assignment already in TEAMS keeps TEAMS's own category below.
  const published = applyTeamsCategories((targets || []).filter((target) => text(target?.key).startsWith(`${classId}__`) && !isTeamsMakeupRaiseKey(classId, target.key)), classState?.categories);
  const targetOf = new Map(published
    .filter((target) => teamsRouteOf(routesInForce, target.key) !== TEAMS_ROUTE_POSTS.NONE)
    .map((target) => [text(target.key), target]));
  // MAKE-UP RULES (teamsMakeupRules.mjs, the module the sync's publish uses).
  // A make-up's score is read from every published lesson, sent to TEAMS or not.
  const makeupRules = effectiveTeamsMakeupRules(classState);
  const everyTarget = new Map(published.map((target) => [text(target.key), target]));
  const makeupScoreFor = (rule) => teamsMakeupOptionScore({ classId, rule, targetOf: everyTarget, studentId });
  // Which lesson a TEAMS assignment belongs to: as the copy recorded it, else
  // what the class's sync state says of this section since.
  const lessonOfColumn = new Map();
  const suffix = `@${sectionRef}`;
  Object.entries(classState?.matches || {}).forEach(([ledgerKey, match]) => {
    if (ledgerKey.endsWith(suffix) && text(match?.columnId)) lessonOfColumn.set(text(match.columnId), ledgerKey.slice(0, -suffix.length));
  });
  Object.entries(classState?.columnMap || {}).forEach(([ledgerKey, columnId]) => {
    if (ledgerKey.endsWith(suffix) && text(columnId)) lessonOfColumn.set(text(columnId), ledgerKey.slice(0, -suffix.length));
  });
  (copy.columns || []).forEach((column) => { if (text(column.lessonKey)) lessonOfColumn.set(column.id, text(column.lessonKey)); });

  // "In the class when it was due": TEAMS's entry date is not read, so the
  // earliest sign of the student stands in for it: their MathMaster account,
  // or their first TEAMS grade in this section.
  const firstGraded = (copy.columns || []).filter((column) => grades[column.id] !== undefined && text(column.dueDate)).map((column) => text(column.dueDate)).sort()[0] || '';
  const since = [dayOf(student.createdAt, timeZone), firstGraded].filter(Boolean).sort()[0] || '';
  const enrolledBy = (dueDate) => Boolean(since) && Boolean(text(dueDate)) && since <= text(dueDate);
  // A teacher's own assignment nobody has a grade for is not graded yet.
  const gradedForSomeone = (columnId) => (copy.students || []).some((entry) => isNumber(entry?.grades?.[columnId]));

  const removed = classState?.removals && typeof classState.removals === 'object' ? classState.removals : {};
  const chosen = chosenTeamsTargets(classState?.selection);
  const reviewed = Boolean(classState?.matchesReviewedAt);
  const capAssignmentIds = new Set();

  // A Unit Test (it has a Retest): its category by default is Test, whatever
  // the teacher chose (applyTeamsCategories keeps that default beside a
  // choice). A quiz the teacher put in Test has no Retest to offer.
  const isUnitTest = (target) => text(target?.categoryDefault || target?.category) === 'Test';
  const draft = ({ key, column = null, targetKey = '' }) => {
    const target = targetKey ? targetOf.get(targetKey) || null : null;
    const lesson = targetKey ? lessonOfTargetKey(classId, targetKey) : null;
    const state = target ? lessonStateOf(target, studentId, today) : null;
    const value = column ? grades[column.id] : undefined;
    const max = column ? (isNumber(column.max) ? column.max : null) : 100;
    const category = text(column ? column.category : target?.category) || null;
    const dueDate = text(column?.dueDate) || text(target?.dueDate) || null;
    const columnCount = column ? Number(column.count) || 0 : 0;
    // What it would count for: the TEAMS #Count, or the lesson's own while
    // TEAMS has none (no assignment yet, or one posted at #Count 0).
    // A #Count 0 make-up never counts: only a teacher's own assignment it is
    // matched to, at the #Count TEAMS shows.
    const zeroRoute = Boolean(target) && teamsRouteOf(routesInForce, target.key) === TEAMS_ROUTE_POSTS.ZERO;
    // EXTRA CREDIT (review of #728, 2026-12-05). Where TEAMS's own "Extra
    // Credit Only" was read (true or false), it is trusted: the sync never
    // changes a teacher's own assignment, so a lesson routed Extra credit but
    // matched to one TEAMS shows as N is an ordinary grade, and the card must
    // not tell the student skipping it does not count. The lesson's route is
    // used only where the setting is unknown AND the sync makes the
    // assignment: no TEAMS assignment yet (the sync will make it with Y), or
    // one the sync created. A matched assignment with the setting unread is
    // not called extra credit.
    const extraRoute = Boolean(target) && teamsRouteOf(routesInForce, target.key) === TEAMS_ROUTE_POSTS.EXTRA;
    const teamsSays = typeof column?.extraCredit === 'boolean' ? column.extraCredit : null;
    const syncMakes = !column || text(column.source) === TEAMS_COPY_SOURCE.CREATED;
    const extraCredit = teamsSays !== null ? teamsSays : (extraRoute && syncMakes);
    // EXTRA CREDIT ON A TEACHER'S OWN ASSIGNMENT (review of #738): the sync
    // never changes its #Count (teamsSyncEngine.mjs), so a #Count 0 there
    // stays 0 and extra credit at #Count 0 has no effect (measured
    // 2026-12-06). Only an assignment the sync makes moves off #Count 0.
    const ownExtraAtZero = extraCredit && Boolean(column) && !syncMakes;
    const count = columnCount > 0 ? columnCount : (target && !zeroRoute && !ownExtraAtZero ? Number(target.countedWeight) || 1 : 0);
    const weighable = Boolean(category && category in TEAMS_CATEGORY_WEIGHTS) && isNumber(max) && max > 0 && count > 0;
    // A 0 on extra credit is never sent (teamsSyncServer.mjs applyTeamsRoutes),
    // so it is no grade to wait for or to lock in. A teacher's integrity
    // decision is: its 0 is sent.
    const extraZero = extraCredit && state?.kind === LESSON.FINAL && state.grade === 0 && state.verdict !== true;
    const finalGrade = state?.kind === LESSON.FINAL && !extraZero ? state.grade : null;
    // A MathMaster grade is out of 100; a TEAMS assignment may not be.
    const pending = finalGrade !== null && isNumber(max) ? (finalGrade / 100) * max : null;

    let status;
    let score = null;
    let counts = false;
    let inBasis = null;
    if (typeof value === 'string') {
      // A code the teacher typed is never missing. Only EX is "excused".
      status = isExcusedCode(value) ? MY_TEAMS_STATUS.EXCUSED : MY_TEAMS_STATUS.TEACHER_CODE;
      score = value;
    } else if (isNumber(value)) {
      score = value;
      counts = columnCount > 0 && weighable;
      status = columnCount > 0 ? MY_TEAMS_STATUS.GRADED : MY_TEAMS_STATUS.NOT_COUNTED_YET;
      if (counts) inBasis = value;
    } else if (state?.kind === LESSON.EXCUSED) {
      status = MY_TEAMS_STATUS.EXCUSED;
    } else if (extraZero) {
      status = MY_TEAMS_STATUS.EXTRA_CREDIT;
    } else if (state?.kind === LESSON.FINAL) {
      status = MY_TEAMS_STATUS.TURNED_IN_NOT_IN_TEAMS;
      score = pending;
      if (weighable && pending !== null) inBasis = pending;
    } else if (state?.kind === LESSON.HELD) {
      // Turned in; the grade waits on the teacher, so there is none to add.
      status = MY_TEAMS_STATUS.TURNED_IN_NOT_IN_TEAMS;
    } else if (state?.kind === LESSON.OPEN || state?.kind === LESSON.EXTENDED) {
      status = MY_TEAMS_STATUS.NOT_DUE_YET;
    } else if (state?.kind === LESSON.PAST_DUE || state?.kind === LESSON.REOPENED) {
      // Past due but not yet closed by the publish, or reopened by the
      // teacher: no work the student does now is promised to count.
      status = MY_TEAMS_STATUS.NOT_COUNTED_YET;
    } else if (state?.kind === LESSON.NOTHING || state?.kind === LESSON.LEFT_BLANK) {
      status = enrolledBy(dueDate) ? MY_TEAMS_STATUS.MISSING : MY_TEAMS_STATUS.NOT_COUNTED_YET;
    } else if (state) {
      // The lesson is closed and says nothing of this student.
      status = MY_TEAMS_STATUS.NOT_COUNTED_YET;
    } else if (dueDate && dueDate >= today) {
      status = MY_TEAMS_STATUS.NOT_DUE_YET;
    } else {
      status = dueDate && column && gradedForSomeone(column.id) && enrolledBy(dueDate) ? MY_TEAMS_STATUS.MISSING : MY_TEAMS_STATUS.NOT_COUNTED_YET;
    }
    // Extra credit is never missing and never a 0: with no grade in TEAMS it
    // is just extra credit, and adds nothing. A grade it has (or a final
    // MathMaster grade the sync will send) is in the estimate by TEAMS's
    // measured rule: earned points only (teamsAverageOf, `extraCredit`).
    if (extraCredit && (status === MY_TEAMS_STATUS.MISSING || (status === MY_TEAMS_STATUS.NOT_COUNTED_YET && !isNumber(value)))) {
      status = MY_TEAMS_STATUS.EXTRA_CREDIT;
      inBasis = null;
    }
    if (status === MY_TEAMS_STATUS.MISSING && weighable) inBasis = 0;

    // A RAISE RULE on this TEAMS assignment. On a lesson's assignment the
    // published grade already holds the raise once the make-up is final. On
    // an assignment the teacher made by hand the sync raises TEAMS's own
    // number, so the estimate does the same sum here.
    const picked = column ? makeupRules[teamsMakeupKey(sectionRef, column.id)] || null : null;
    const decided = state?.kind === LESSON.FINAL && state.verdict === true;
    let raiseRule = null;
    let raisable = false;
    if (column && target) {
      raiseRule = teamsLessonRaiseRule({ classId, classState, targetKey, rules: makeupRules })?.rule || null;
      // The rule raises the lesson's own final grade. Nothing turned in on a
      // closed lesson counts as 0, so the make-up can still earn up to the cap.
      raisable = Boolean(raiseRule) && ((state?.kind === LESSON.FINAL && !decided) || (state?.kind === LESSON.NOTHING && target.closed === true));
    } else if (column && !targetKey) {
      raiseRule = teamsHandMadeRaiseRule({ classState, sectionRef, column, rules: makeupRules })?.rule || null;
      raisable = Boolean(raiseRule) && isNumber(value);
    }
    // Extra credit offers no make-up: it can only help.
    if (extraCredit) raisable = false;
    const makeupScore = raisable ? makeupScoreFor(raiseRule) : null;
    if (raisable && !target && makeupScore.final && inBasis !== null) {
      inBasis = raisedTeamsGrade({ original: value, score: makeupScore.score, cap: raiseRule.cap });
    }
    // What the make-up can still earn: up to the cap, until its score is final.
    // A make-up that has closed for this student earns nothing more (its
    // score is final, or it was never done and can no longer be): the
    // realistic what-if and the next steps never offer it.
    //
    // SEVERAL OPTIONS (phase 3). Each option is open for the student, done
    // (final), or shut. The rule can still raise the grade only while the
    // options still open are at least the ones still needed; then the
    // student is told "Finish N more of these" and nothing else is promised.
    // A rule with one option is worked out exactly as before.
    // Each option of a rule, for this student: open (can still be done),
    // done (final), or shut. Worked out for a "Link only" rule too, so its
    // open options can be offered as links (review of #727).
    const statesOf = (rule) => (rule ? rule.options.map((option, index) => {
      const target = everyTarget.get(teamsMakeupOptionKeyIn(classId, option, everyTarget)) || null;
      const optionState = target ? lessonStateOf(target, studentId, today) : null;
      // Shut: anything but open or extended. A closed make-up under integrity
      // review is shut too: there is no more work to do on it, and only the
      // teacher's decision moves it (review of #686, 2026-12-04). An option
      // not published yet is not shut: as with one option, it may still open.
      const shut = Boolean(optionState) && optionState.kind !== LESSON.OPEN && optionState.kind !== LESSON.EXTENDED;
      const own = rule === raiseRule && makeupScore ? makeupScore.options?.[index] : teamsMakeupOptionScore({ classId, rule: { ...rule, options: [option], need: 1 }, targetOf: everyTarget, studentId });
      const done = own?.final === true;
      return { option, target, shut, done, score: done ? own.score : null, open: !shut && !done, closes: text(target?.closesOn) || text(target?.dueDate) || null, due: text(target?.dueDate) || null };
    }) : []);
    const optionStates = raisable ? statesOf(raiseRule) : [];
    const several = raisable && raiseRule.options.length > 1;
    const stillOpen = optionStates.filter((entry) => entry.open);
    // SEVERAL OPTIONS: what the student can still reach, by the rule's own
    // arithmetic (review of #727). The best N of the final scores and the
    // open options taken at 100, averaged and held to the cap, is the most
    // Sync could send; `makeupMore` is the fewest open options that reach it.
    // An "any" rule whose final options already give a score can still be
    // improved by an open option; one whose best is no higher than what the
    // student has is not offered at all.
    //
    // ABOVE THE STUDENT'S CURRENT GRADE (review of #727, 2026-12-05). The
    // sync sends a raised grade only where it is higher than what the student
    // already has: the lesson's published grade (which holds any raise given
    // so before) and the number TEAMS holds, compared as the sync compares
    // them (teamsSyncEngine.mjs: `desired > score`; on a hand-made assignment
    // raisedTeamsGrade over TEAMS's own number). Both sides are whole numbers
    // the rule's arithmetic made (rounded, .5 up, then held to the cap), so a
    // make-up that cannot beat the current grade is never promised.
    const syncNow = Math.max(
      isNumber(finalGrade) ? finalGrade : (state?.kind === LESSON.NOTHING ? 0 : -Infinity),
      isNumber(value) ? value : -Infinity,
    );
    const beatsNow = (reach) => reach !== null && reach > syncNow;
    let makeupMore = null;
    let reachable = null;
    let makeupSet = null;
    if (several) {
      const need = makeupScore.need;
      const finals = optionStates.filter((entry) => entry.done).map((entry) => entry.score);
      // The rule's own arithmetic (teamsMakeupOptionScore, then the cap) with
      // `opened` open options finished at `each`.
      const scoreWith = (opened, each = 100) => {
        const pool = [...finals, ...Array(opened).fill(each)].sort((left, right) => right - left);
        return pool.length < need ? null : Math.min(raiseRule.cap, Math.round(pool.slice(0, need).reduce((total, value) => total + value, 0) / need));
      };
      // The set's what-if (review of #727): the number typed is the score on
      // EACH open option, put with the ones done exactly as the rule does.
      makeupSet = { scoreFor: (each) => scoreWith(stillOpen.length, each) };
      const now = makeupScore.final ? Math.min(makeupScore.score, raiseRule.cap) : null;
      const best = scoreWith(stillOpen.length);
      if (best !== null && (now === null || best > now) && beatsNow(best)) {
        reachable = best;
        for (let opened = 1; opened <= stillOpen.length; opened += 1) {
          if (scoreWith(opened) === best) { makeupMore = opened; break; }
        }
      }
    }
    const makeupShut = several ? reachable === null : Boolean(optionStates[0]?.shut);
    const makeupCap = several ? reachable : (raisable && !makeupScore.final && !makeupShut && beatsNow(raiseRule.cap) ? raiseRule.cap : null);
    const firstOpen = several ? [...stillOpen].sort((left, right) => text(left.closes || '9999').localeCompare(text(right.closes || '9999')))[0] || null : null;
    const makeupCloses = makeupCap !== null ? (several ? firstOpen?.closes : optionStates[0]?.closes) || null : null;
    // The make-up's own due date (`makeupCloses` is its late window's end when it has one).
    const makeupDue = makeupCap !== null ? (several ? firstOpen?.due : optionStates[0]?.due) || null : null;

    const percent = isNumber(score) && isNumber(max) && max > 0 ? (score / max) * 100 : null;
    // Extra credit is never low: it never lowers a grade, so it never offers a make-up.
    const low = !extraCredit && (status === MY_TEAMS_STATUS.MISSING || (percent !== null && percent < LOW_GRADE_BELOW && status !== MY_TEAMS_STATUS.NOT_COUNTED_YET));

    // The make-up: the teacher's choice for this TEAMS assignment, else the
    // lesson's own (a Warm-Up or DOL Recovery, a Test's retest).
    // A grade the teacher decided is not one a make-up can raise.
    let makeup = null;
    if (low && !decided) {
      const option = picked ? picked.options[0] : null;
      if (option && picked.options.length > 1) {
        // SEVERAL OPTIONS: every one is named, each saying whether it is done
        // or still open. The make-up's own button opens the one that closes
        // first among those still open.
        // (The raise rule is the same rule in every linked section, option
        // for option; a "Link only" rule is read on its own.)
        const linkStates = optionStates.length === picked.options.length ? optionStates : statesOf(picked);
        const stateAt = (index) => linkStates[index] || null;
        const choices = picked.options.map((entry, index) => ({
          assignmentId: entry.assignmentId, section: entry.section || null, label: entry.title || 'Make-up assignment',
          done: stateAt(index)?.done === true, open: stateAt(index) ? stateAt(index).open : null,
          // Closed for this student with nothing final on it: said as closed,
          // never as something still to do (owner, 2026-12-09).
          ...(stateAt(index)?.shut && !stateAt(index).done ? { closed: true } : {}),
        }));
        choices.filter((choice) => choice.closed).forEach((choice) => capAssignmentIds.add(choice.assignmentId));
        const first = firstOpen?.option || linkStates.find((entry) => entry.open)?.option || option;
        makeup = {
          assignmentId: first.assignmentId, section: first.section || null, kind: 'assignment', label: first.title || 'Make-up assignment',
          choices,
          // How many are needed, how many of them, and how many more this student must finish.
          need: picked.need === TEAMS_MAKEUP_NEED_ALL ? 'all' : teamsMakeupNeedCount(picked),
          more: makeupCap !== null ? makeupMore : null,
          cap: makeupCap,
        };
      } else if (option) {
        // A MAKE-UP THAT HAS CLOSED FOR THIS STUDENT IS SAID AS CLOSED (owner,
        // 2026-12-09: students were told "You can raise this grade" about a
        // make-up they could no longer do). `closed` is the same `shut` the
        // what-if and the next steps already go by. Whether a Late Pass may
        // reopen it is the teacher's switch on the make-up itself, read with
        // the caps (functions/lib/myTeamsGrades.js capsOfAssignment) and
        // added in finish() as `latePass`.
        const optionState = (optionStates.length === 1 ? optionStates : statesOf(picked))[0] || null;
        const closed = optionState?.shut === true;
        makeup = {
          assignmentId: option.assignmentId, section: option.section || null, kind: 'assignment', label: option.title || 'Make-up assignment',
          ...(closed ? { closed: true } : {}),
        };
        if (closed) capAssignmentIds.add(option.assignmentId);
      } else if (lesson && target && RECOVERY_LABELS[lesson.section]) {
        makeup = { assignmentId: lesson.assignmentId, section: lesson.section, kind: 'recovery', label: RECOVERY_LABELS[lesson.section] };
        capAssignmentIds.add(lesson.assignmentId);
      } else if (lesson && target && !lesson.section && isUnitTest(target)) {
        makeup = { assignmentId: lesson.assignmentId, section: null, kind: 'retest', label: 'Retest' };
        capAssignmentIds.add(lesson.assignmentId);
      }
    }

    return {
      key, column, targetKey: target ? targetKey : '', lesson: target ? lesson : null, state, status, score, counts, max, category, dueDate, count, weighable, inBasis, finalGrade, low, makeup, makeupCap, makeupCloses, makeupDue, decided, extraCredit,
      makeupSet: makeupCap !== null ? makeupSet : null,
      // The grade so far on a lesson that is still open (0 with nothing done).
      soFar: state?.kind === LESSON.OPEN && isNumber(state.grade) && isNumber(max) ? (state.grade / 100) * max : 0, holdRaise: state?.kind === LESSON.FINAL && state.holdRaise === true,
      name: text(column?.name) || text(target?.name) || 'Assignment',
      // When MathMaster's own lesson closes: its due date, not a matched TEAMS
      // assignment's, which may be another day.
      workCloses: text(target?.closesOn) || text(target?.dueDate) || dueDate,
      // The lesson's own due date. `workCloses` is later than it only when
      // late work is accepted (the target's `closesOn`).
      workDue: text(target?.dueDate) || dueDate,
      // MathMaster's when a lesson stands behind it; else the teacher's own.
      source: target ? 'mathmaster' : 'teams',
    };
  };

  const drafts = (copy.columns || []).map((column) => draft({
    key: `teams|${sectionRef}|${column.id}`, column, targetKey: lessonOfColumn.get(column.id) || '',
  }));
  // Lessons with no TEAMS assignment in this section yet. Listed only when
  // the sync would make one: the teacher has reviewed the class's matches (an
  // unmatched lesson may otherwise be one of the teacher's own assignments
  // under another name, and would be counted twice), has not removed the
  // lesson from TEAMS, and has not left it out of what they sync.
  const inTeams = new Set(drafts.map((item) => item.targetKey).filter(Boolean));
  if (reviewed) {
    [...targetOf.values()]
      .filter((target) => !inTeams.has(text(target.key)) && !removed[text(target.key)] && (!chosen || chosen.has(text(target.key))))
      .sort((left, right) => text(left.dueDate).localeCompare(text(right.dueDate)) || text(left.key).localeCompare(text(right.key)))
      .forEach((target) => {
        const item = draft({ key: `lesson|${text(target.key)}`, targetKey: text(target.key) });
        if (item.state.kind !== LESSON.UNKNOWN) drafts.push(item);
      });
  }

  const finish = (caps = {}, { whatIfScores = null, whatIfMoves = null, sandbox = false, latePass = false, passes = false } = {}) => {
    const average = isNumber(row.average) ? row.average : null;
    const teamsNow = drafts.filter((item) => isNumber(grades[item.column?.id]) && Number(item.column.count) > 0)
      .map((item) => ({ category: item.category, count: Number(item.column.count), max: item.max, score: grades[item.column.id], extraCredit: item.extraCredit }));
    const recomputed = rounded(teamsAverageOf(teamsNow));
    // Shown only when this module's arithmetic gives TEAMS's own number. Otherwise the weights or a setting have changed
    // in TEAMS, and no estimate built on them is offered.
    // A student TEAMS shows no average for ("NG": no grades yet) gets no
    // estimate either, rather than a projected 0 (owner 2026-12-03).
    // Extra credit is in the recompute (teamsAverageOf, measured 2026-12-06),
    // so a class with extra credit is treated as any class: the estimate
    // shows when the sums give TEAMS's own number. A student whose category
    // has extra credit and nothing possible gets null here, so no estimate.
    const agrees = copy.averagesRead === true && average !== null && recomputed === average;

    const entryOf = (item, score) => ({ category: item.category, count: item.count, max: item.max, score, extraCredit: item.extraCredit });
    const basis = (overrides = new Map()) => drafts.flatMap((item) => {
      if (overrides.has(item.key)) return item.weighable ? [entryOf(item, overrides.get(item.key))] : [];
      return item.inBasis === null ? [] : [entryOf(item, item.inBasis)];
    });
    const projectedRaw = agrees ? teamsAverageOf(basis()) : null;

    const capOf = (item) => {
      if (!item.makeup) return null;
      // The teacher's chosen make-up: what its rule can still raise the grade
      // to. A link only, or a make-up already final, raises nothing more.
      if (item.makeup.kind === 'assignment') return item.makeupCap;
      const assignment = caps?.[item.makeup.assignmentId] || null;
      const cap = item.makeup.kind === 'retest' ? assignment?.retest : assignment?.recovery?.[item.makeup.section];
      return isNumber(cap) ? cap : null;
    };

    const items = drafts.map((item) => {
      // A Recovery or retest the assignment's own rules do not offer is not named.
      const cap = capOf(item);
      // (The teacher's chosen make-up is always named: it is at least a link.)
      const named = item.makeup && (cap !== null || item.makeup.kind === 'assignment') ? item.makeup : null;
      // A closed make-up says whether the teacher allows a Late Pass on it
      // (`rewardPolicy.latePassEligible: true`: a make-up takes none by default).
      const latePassOn = (assignmentId) => caps?.[assignmentId]?.latePassOnMakeup === true;
      const makeup = !named ? null : {
        ...named,
        ...(named.closed ? { latePass: latePassOn(named.assignmentId) } : {}),
        ...(named.choices ? { choices: named.choices.map((choice) => (choice.closed ? { ...choice, latePass: latePassOn(choice.assignmentId) } : choice)) } : {}),
      };

      // WHAT-IF: what can still be earned, by MathMaster's own rules.
      let whatIf = null;
      if (agrees && item.weighable) {
        const ceiling = makeup && cap !== null ? (cap / 100) * item.max : null;
        if (item.status === MY_TEAMS_STATUS.NOT_DUE_YET) whatIf = { min: 0, max: item.max };
        else if (item.status === MY_TEAMS_STATUS.MISSING) {
          // A closed MathMaster lesson earns nothing more except through its
          // make-up. A teacher's own assignment is the teacher's to grade.
          if (ceiling !== null) whatIf = { min: 0, max: ceiling };
          else if (!item.lesson) whatIf = { min: 0, max: item.max };
        } else if (ceiling !== null && isNumber(item.score) && item.inBasis !== null && item.score < ceiling) {
          // A make-up only ever raises a grade, and only as far as its cap.
          whatIf = { min: item.score, max: ceiling };
        }
      }

      // What a low or missing grade is costing: how far the estimate would
      // rise with full marks on it.
      let impact = 0;
      // (Nothing for a grade the teacher decided: no work raises it.)
      if (projectedRaw !== null && item.low && item.inBasis !== null && item.weighable && !item.decided) {
        const withFull = teamsAverageOf(basis(new Map([[item.key, item.max]])));
        if (withFull !== null) impact = Math.max(0, withFull - projectedRaw);
      }

      // "LOCK IT IN": a final MathMaster grade TEAMS does not hold yet, or
      // holds lower (whoever entered it: the sync raises a lower grade typed
      // by hand, owner 2026-12-03), on a lesson the sync has somewhere to
      // put. Not when TEAMS already holds at least MathMaster's grade, when
      // the grade is the teacher's decision, or when the teacher's review
      // holds a raise: the last two say one neutral sentence. Elsewhere
      // `reason` stays null: where there is nothing to ask for, nothing is said.
      let sendRequest = { ...NO_REQUEST };
      if (item.targetKey) {
        const teamsScore = isNumber(grades[item.column?.id]) ? grades[item.column.id] : null;
        const mathmaster = item.finalGrade !== null && isNumber(item.max) ? (item.finalGrade / 100) * item.max : null;
        const toSend = mathmaster !== null && typeof grades[item.column?.id] !== 'string' && (teamsScore === null || mathmaster > teamsScore);
        const waitsOnTeacher = toSend && (item.decided || (item.holdRaise && teamsScore !== null));
        const request = findTeamsSendRequest(classState?.sendRequests, studentId, item.targetKey, now);
        if (waitsOnTeacher) {
          sendRequest = { ...NO_REQUEST, reason: SEND_REASONS.NEEDS_REVIEW };
        } else if (request && !toSend) {
          // TEAMS holds the grade now: the request has been met.
          sendRequest = { canRequest: false, status: 'sent', requestedAt: request.at, sentAt: request.sentAt || text(copy.readAt) || null, reason: null };
        } else if (request && !request.sentAt) {
          sendRequest = { canRequest: false, status: 'requested', requestedAt: request.at, sentAt: null, reason: null };
        } else if (toSend) {
          // (A request already met does not stop a newer, higher grade.)
          // The lesson is matched: an item names a lesson only when TEAMS has
          // its assignment, or the teacher's reviewed matches let the sync make it.
          sendRequest = { ...NO_REQUEST, canRequest: true };
        }
      }

      // THE SANDBOX: any score from 0 to the most the assignment is out of,
      // on any grade that counts. Never for a code the teacher typed.
      const sandboxRange = agrees && item.weighable && item.status !== MY_TEAMS_STATUS.EXCUSED && item.status !== MY_TEAMS_STATUS.TEACHER_CODE
        ? { min: 0, max: item.max }
        : null;

      return {
        key: item.key,
        name: item.name,
        category: item.category,
        dueDate: item.dueDate,
        max: item.max,
        score: item.score,
        status: item.status,
        counts: item.counts,
        source: item.source,
        // A Unit Test's Review opens the Unit Test: its card starts at the Review.
        open: item.lesson ? { assignmentId: item.lesson.assignmentId, section: item.lesson.section === 'review' ? null : item.lesson.section } : null,
        makeup,
        // Reopening the marking period (plan step 6) is not built.
        reopened: null,
        whatIf,
        sandbox: sandboxRange,
        impact,
        sendRequest,
        // Extra credit (TEAMS's Extra Credit Only, or the lesson's route).
        ...(item.extraCredit ? { extraCredit: true } : {}),
      };
    });

    // NEXT STEPS (myTeamsMoves.mjs): the work the student can still do, and
    // what each piece can add. One piece of work may move several grades (a
    // make-up the teacher put on two TEAMS assignments), so the reach of a
    // grade is gathered by the work that moves it.
    const draftOf = new Map(drafts.map((item) => [item.key, item]));
    const reaches = items.flatMap((item) => {
      const from = draftOf.get(item.key);
      if (!item.whatIf || !(item.whatIf.max > item.whatIf.min)) return [];
      const floor = from.inBasis !== null ? from.inBasis : Math.min(from.soFar, item.whatIf.max);
      // Extra credit still open: its gain is TEAMS's measured rule (earned
      // points only), so it can only help; the step says so.
      const common = { itemKey: item.key, name: item.name, floor, ceiling: item.whatIf.max, max: item.max, ...(from.extraCredit ? { extraCredit: true } : {}) };
      if (item.status === MY_TEAMS_STATUS.NOT_DUE_YET) {
        // Work that is still open. A teacher's own coming assignment is not
        // MathMaster work: it can still be earned, and is no step here.
        return [{ ...common, kind: from.lesson ? TEAMS_MOVE_KINDS.WORK : null, work: from.lesson, label: item.name, closes: from.workCloses, due: from.workDue || null, cap: null, category: item.category }];
      }
      // NO STEP WHERE THE MAKE-UP CANNOT RAISE THE GRADE (review of #686,
      // 2026-12-04). The teacher's make-up is a step only while its rule, by
      // the module the sync uses (teamsMakeupRules.mjs), can still raise this
      // grade: `makeupCap` is null for a "Link only" rule, a blank on a TEAMS
      // assignment the teacher made by hand (the sync never fills one), a
      // lesson that is "Not sent", and a make-up that is final or shut. Such a
      // grade is the teacher's to accept, like one with no make-up at all.
      if (!item.makeup || (item.makeup.kind === 'assignment' && from.makeupCap === null)) return [{ ...common, kind: null, askTeacher: true }];
      const kind = item.makeup.kind === 'assignment' ? TEAMS_MOVE_KINDS.WORK : item.makeup.kind;
      // SEVERAL OPTIONS: no one piece of work raises the grade by itself
      // unless it is the last one needed, so the step is the SET: "Finish 1
      // more of these to raise Quiz 3 (up to 70)". Grades with the same set
      // of options and the same number still to finish are one step.
      const set = item.makeup.choices ? {
        group: `makeupSet|${item.makeup.need}|${item.makeup.more}|${item.makeup.choices.map((choice) => `${choice.assignmentId}:${choice.section || ''}`).join(',')}`,
        needs: { more: item.makeup.more, of: item.makeup.choices.filter((choice) => choice.open).map((choice) => choice.label) },
        label: `Make-up for ${item.name}`,
      } : null;
      return [{
        ...common, kind, work: { assignmentId: item.makeup.assignmentId, section: item.makeup.section }, label: item.makeup.label,
        closes: item.makeup.kind === 'assignment' ? from.makeupCloses : null, due: item.makeup.kind === 'assignment' ? from.makeupDue : null, cap: capOf(from), category: item.category, raisesOther: true,
        ...set,
      }];
    });
    const averageWith = (scores) => teamsAverageOf(basis(scores));
    const planned = agrees ? planTeamsMoves({ reaches, averageWith, projected: projectedRaw }) : null;

    const answer = {
      classId,
      className: text(className) || null,
      markingPeriod: text(copy.markingPeriod) || null,
      asOf: text(copy.readAt) || null,
      average,
      projected: { value: rounded(projectedRaw), shown: projectedRaw !== null, disclaimer: PROJECTED_DISCLAIMER },
      // The most the student can still reach, and where they land if they do
      // nothing more. Both by the same sums as the projection.
      possible: planned ? { shown: true, best: rounded(planned.best), ifNothing: rounded(planned.ifNothing), askTeacher: planned.askTeacher } : { shown: false, best: null, ifNothing: null, askTeacher: 0 },
      moves: planned ? planned.moves : [],
      paths: planned ? planned.paths : { impact: [], fast: [], soon: [] },
      goals: planned ? planned.goals.map((goal) => ({ ...goal, reaches: rounded(goal.reaches) })) : [],
      sandboxWarning: SANDBOX_WARNING,
      items,
    };
    if ((whatIfScores && typeof whatIfScores === 'object') || (whatIfMoves && typeof whatIfMoves === 'object')) {
      // A score for a piece of WORK (0 to 100) is given to every grade that
      // work moves, each held to its own range: a make-up capped at 70 gives
      // 70 at most to each grade it raises, and never less than the grade has.
      // For a SET of make-up options the score is the one expected on each
      // option still open; the grade gets what the rule makes of it with the
      // options already done (never more than the sync would send).
      const fromMoves = new Map();
      (planned ? planned.moves : []).forEach((move) => {
        const percent = whatIfMoves?.[move.key];
        if (!isNumber(percent)) return;
        const each = Math.min(100, Math.max(0, percent));
        move.raises.forEach((raise) => {
          const set = draftOf.get(raise.key)?.makeupSet;
          const score = set ? set.scoreFor(each) : each;
          if (isNumber(score)) fromMoves.set(raise.key, (score / 100) * raise.max);
        });
      });
      // Each typed score is held to its item's range; anything else is ignored.
      const held = (range) => {
        const typed = new Map();
        items.forEach((item) => {
          const own = whatIfScores?.[item.key];
          const value = isNumber(own) ? own : fromMoves.get(item.key);
          const limits = range(item);
          if (limits && isNumber(value)) typed.set(item.key, Math.min(limits.max, Math.max(limits.min, value)));
        });
        return typed;
      };
      const realistic = held((item) => item.whatIf);
      const realisticAverage = agrees && realistic.size ? rounded(teamsAverageOf(basis(realistic))) : null;
      if (sandbox === true) {
        const pretend = held((item) => item.sandbox);
        answer.whatIf = {
          sandbox: true,
          average: agrees && pretend.size ? rounded(teamsAverageOf(basis(pretend))) : null,
          // The same typed scores, held to what can still be earned.
          realistic: realisticAverage,
          disclaimer: SANDBOX_DISCLAIMER,
        };
      } else {
        // (Exactly what it answered before the sandbox: an app that has
        // not been reloaded reads it as it always did.)
        answer.whatIf = { average: realisticAverage, disclaimer: WHAT_IF_DISCLAIMER };
      }
    }
    // THE GRADES A PASS COULD RAISE: a closed lesson's Classwork or Practice,
    // sent to TEAMS on its own (a whole-lesson grade is left out: its cap
    // needs the canonical grade), in TEAMS's average, below full marks, with
    // no decision of the teacher's on it (an integrity 0, a review hold, a
    // code typed in TEAMS, EX). Each is already in the average, so a pass only
    // changes its own points. Used by the Late Pass step and by "With your
    // passes"; whether a pass can really be used is decided by the caller,
    // through each pass's own rules.
    const passCandidates = planned && (latePass === true || passes === true) ? drafts.filter((item) => {
      const state = item.state;
      if (!item.lesson || !LATE_PASS_STEP_SECTIONS.includes(text(item.lesson.section))) return false;
      if (!item.weighable || item.decided || item.inBasis === null || !isNumber(item.max) || item.inBasis >= item.max) return false;
      if (state?.kind === LESSON.FINAL) return state.verdict !== true && state.holdRaise !== true;
      return (state?.kind === LESSON.NOTHING || state?.kind === LESSON.LEFT_BLANK) && item.status === MY_TEAMS_STATUS.MISSING;
    }).map((item) => ({
      itemKey: item.key, name: item.name, floor: item.inBasis, ceiling: item.max, max: item.max,
      assignmentId: item.lesson.assignmentId, section: item.lesson.section,
    })) : [];
    // "WITH YOUR PASSES" (owner 2026-12-05): the lessons, best first, and the
    // plan for the passes the caller found usable. Every gain is this card's
    // own sum (`averageWith`) on top of "best" (planned.bestScores), so it is
    // never counted twice with a free step and never below "best".
    const passPlan = passCandidates.length ? (() => {
      const byLesson = new Map();
      passCandidates.forEach((entry) => {
        const list = byLesson.get(entry.assignmentId) || byLesson.set(entry.assignmentId, []).get(entry.assignmentId);
        list.push(entry);
      });
      const bestRaw = planned.best;
      const gainWith = (list) => {
        const reached = averageWith(new Map([...planned.bestScores, ...list.map((entry) => [entry.itemKey, entry.ceiling])]));
        return isNumber(reached) && isNumber(bestRaw) ? Math.max(0, reached - bestRaw) : 0;
      };
      const lessons = [...byLesson.entries()].map(([assignmentId, list]) => ({
        assignmentId,
        sections: [...new Set(list.map((entry) => entry.section))].sort(),
        // The most any pass could add here: both sections at full marks.
        potential: gainWith(list),
      })).filter((lesson) => lesson.potential > 0)
        .sort((left, right) => right.potential - left.potential || left.assignmentId.localeCompare(right.assignmentId));
      /*
       * `allowed`: Map<assignmentId, { label, late: [sections a Late Pass
       * reopens] | null, practice: true when a Practice Pass puts 100 here }>,
       * from the passes' own rules. Answers `{ best, gain, uses, goals }`.
       */
      const plan = ({ allowed = new Map(), latePasses = 0, practicePasses = 0 } = {}) => {
        const options = lessons.flatMap((lesson) => {
          const rule = allowed.get(lesson.assignmentId);
          if (!rule) return [];
          const list = byLesson.get(lesson.assignmentId);
          const lateList = Array.isArray(rule.late) ? list.filter((entry) => rule.late.includes(entry.section)) : [];
          const practiceList = rule.practice === true ? list.filter((entry) => entry.section === 'practice') : [];
          const bothList = lateList.length && practiceList.length ? [...new Map([...lateList, ...practiceList].map((entry) => [entry.itemKey, entry])).values()] : [];
          return [{
            assignmentId: lesson.assignmentId,
            label: text(rule.label) || 'Assignment',
            late: lateList.length ? gainWith(lateList) : null,
            practice: practiceList.length ? gainWith(practiceList) : null,
            both: bothList.length ? gainWith(bothList) : null,
          }];
        });
        const chosen = planTeamsPassUses({ options, latePasses, practicePasses });
        // The average with every chosen pass, worked out once more by the sum
        // itself (not by adding gains).
        const raised = chosen.uses.flatMap((use) => {
          const rule = allowed.get(use.assignmentId);
          return byLesson.get(use.assignmentId).filter((entry) => (use.latePass && rule.late.includes(entry.section))
            || (use.practicePass && entry.section === 'practice'));
        });
        const reached = raised.length ? averageWith(new Map([...planned.bestScores, ...raised.map((entry) => [entry.itemKey, entry.ceiling])])) : bestRaw;
        const best = isNumber(reached) && isNumber(bestRaw) ? Math.max(bestRaw, reached) : bestRaw;
        // A goal "the open work" cannot reach, reached with the fewest of the
        // chosen passes (biggest first): "Reach 70 with 1 Late Pass".
        const goals = (answer.goals || []).filter((goal) => !goal.reachable).flatMap((goal) => {
          let at = bestRaw;
          const taken = [];
          for (const use of chosen.uses) {
            if (isNumber(at) && rounded(at) >= goal.target) break;
            taken.push(use);
            at += use.gain;
          }
          if (!isNumber(at) || rounded(at) < goal.target || !taken.length) return [];
          return [{ target: goal.target, latePasses: taken.filter((use) => use.latePass).length, practicePasses: taken.filter((use) => use.practicePass).length }];
        });
        return { best, gain: isNumber(best) && isNumber(bestRaw) ? best - bestRaw : 0, uses: chosen.uses, goals };
      };
      return { lessons, plan };
    })() : null;

    if (latePass === true && planned) {
      // THE LATE PASS STEP (myTeamsLatePass.mjs; plan phase 5). The grades a
      // pass could raise: a closed lesson's Classwork or Practice, in TEAMS's
      // average, below full marks, with no decision of the teacher's on it (an
      // integrity 0, a review hold, a code typed in TEAMS, EX). Ranked by the
      // same sums as every step. Whether the pass can be used is decided by the
      // caller, through the use's own rules (functions/lib/latePassSteps.js):
      // `rank` takes the sections the server says would reopen.
      const candidates = passCandidates;
      const rank = (keep = () => true) => rankLatePassProspects({
        candidates: candidates.filter((entry) => keep(entry)),
        floors: planned.floors,
        averageWith,
        ifNothing: planned.ifNothing,
        moves: planned.moves,
      });
      // Not part of the answer: the caller takes it off before replying.
      return { classes: [answer], latePass: { rank, lessons: candidates.length ? rank().prospects : [] }, passes: passPlan };
    }
    // Not part of the answer: the caller takes it off before replying.
    if (passes === true && planned) return { classes: [answer], passes: passPlan };
    return { classes: [answer] };
  };

  return {
    capAssignmentIds: [...capAssignmentIds],
    // The lesson behind one of the student's own items ('' when none).
    targetKeyOf: (key) => drafts.find((item) => item.key === text(key))?.targetKey || '',
    finish,
  };
};

/*
 * "WITH YOUR PASSES" ON THE ANSWER (owner 2026-12-05). `decided` is
 * myTeamsPassFacts.mjs decideTeamsPasses. Shown only when it is higher than
 * "best" as the student sees it (both rounded): never below it, and hidden
 * when equal. The goals "the open work" cannot reach but the passes can say
 * how many passes: "Reach 70 with 1 Late Pass".
 *
 *   possible.withPasses = {
 *     best,                 the second number
 *     latePasses,           Late Passes it uses
 *     practicePasses,       Practice Passes it uses
 *     buy,                  of those, how many to buy with Class Points
 *     uses: [{ assignmentId, label, latePass, practicePass }]  biggest first
 *   }
 * Nothing about unused Late Passes turning into Class Points: it is never
 * counted, and never said.
 */
export const withPassesAnswer = (answer, decided) => {
  if (!answer || answer.possible?.shown !== true || !isNumber(answer.possible.best)) return answer;
  if (!decided || !isNumber(decided.best)) return answer;
  const best = rounded(decided.best);
  if (!(best > answer.possible.best)) return answer;
  const uses = (decided.uses || []).map((use) => ({ assignmentId: text(use.assignmentId), label: text(use.label) || 'Assignment', latePass: use.latePass === true, practicePass: use.practicePass === true }));
  const byTarget = new Map((decided.goals || []).map((goal) => [goal.target, goal]));
  return {
    ...answer,
    possible: {
      ...answer.possible,
      withPasses: {
        best,
        latePasses: uses.filter((use) => use.latePass).length,
        practicePasses: uses.filter((use) => use.practicePass).length,
        buy: Math.max(0, Math.floor(Number(decided.practiceToBuy) || 0)),
        uses,
      },
    },
    goals: (answer.goals || []).map((goal) => {
      const reached = !goal.reachable ? byTarget.get(goal.target) : null;
      return reached ? { ...goal, withPasses: { latePasses: reached.latePasses, practicePasses: reached.practicePasses } } : goal;
    }),
  };
};
