// What Grade Export's "Automatic TEAMS sync" panel shows and accepts (#612).
// Pure, so node tests cover every message the panel can show; the panel
// (components/teacher/TeamsSyncPanel.jsx) only renders these.

import { TeamsSyncInputError, normalizeTeamsSections } from '../../../functions/shared/teamsSyncServer.mjs';
import { TEAMS_EXCEPTION } from '../../../functions/shared/teamsSyncEngine.mjs';
import { teacherErrorSentence } from '../teacher/teacherErrorWords.js';

const text = (value) => String(value ?? '').trim();

/**
 * A teacher types a class's TEAMS section(s): "15001/05" or, for a class
 * whose inclusion students TEAMS keeps in their own section,
 * "15001/05, 15001/55". Commas, semicolons or new lines separate them. The
 * server applies the same check (normalizeTeamsSections); this one only
 * answers sooner.
 */
export const parseTeamsSectionsDraft = (draft) => {
  const parts = text(draft).split(/[,;\n]+/).map(text).filter(Boolean);
  try {
    return { ok: true, sections: normalizeTeamsSections(parts) };
  } catch (error) {
    if (error instanceof TeamsSyncInputError) return { ok: false, error: error.message };
    throw error;
  }
};

export const formatTeamsSections = (sections = []) => (sections || []).map((entry) => entry.sectionRef).join(', ');

const listed = (items) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

// The scheduled publish (gradingFunctions.js publishTeamsSyncTargetsOnSchedule).
const AUTOMATIC = 'MathMaster sends current grades automatically every 30 minutes from 6 am to 10 pm';

export const relativeTime = (iso, now = Date.now()) => {
  const at = Date.parse(iso || '');
  if (!Number.isFinite(at)) return '';
  const minutes = Math.round((now - at) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
};

/**
 * One class's sync status in words: a headline, a tone, and detail lines.
 * `state` is what getTeamsSyncState returned. `matchPlace`: where the
 * matching tool is, when it is not under the status (the new teacher view's
 * Sync tab: "on the Routes & make-ups tab").
 *
 * `newerGrades` (the new teacher view passes it; the classic card does not,
 * and reads exactly as before): a last sync that ended cleanly is said as
 * "TEAMS matches MathMaster" only when MathMaster has published no grades
 * since (`targetsPublishedAt` later than the last sync's `lastStep.at` means
 * those grades are not in TEAMS yet). Home's card and the Sync tab both read
 * the class through teamsSyncStanding below, so they cannot disagree
 * (re-review, finding 8: Home said "needs Sync" beside a green "TEAMS
 * matches MathMaster").
 */
const publishedSinceLastSync = (state) => {
  const published = Date.parse(state?.targetsPublishedAt || '');
  const synced = Date.parse(state?.lastStep?.at || '');
  return Number.isFinite(published) && Number.isFinite(synced) && published > synced;
};

export const describeTeamsSyncState = (state = null, { now = Date.now(), matchPlace = 'below', newerGrades = false } = {}) => {
  if (!state) return { tone: 'neutral', headline: 'Checking…', details: [] };
  const sections = (state.sections || []).map((entry) => entry.sectionRef);
  if (!sections.length) {
    return { tone: 'neutral', headline: 'Not linked to TEAMS', details: ['Enter this class\'s TEAMS section to start.'] };
  }
  const details = [`TEAMS section${sections.length === 1 ? '' : 's'} ${listed(sections)}${sections.length > 1 ? ': each student\'s grade goes to the section TEAMS lists them in' : ''}.`];
  if (!state.targetCount) {
    details.push(`No grades sent to the sync yet. ${AUTOMATIC}, or press Send now.`);
    return { tone: 'neutral', headline: 'Linked, nothing sent yet', details };
  }
  details.push(`${state.targetCount} lesson section${state.targetCount === 1 ? '' : 's'} in the sync${state.targetsPublishedAt ? `, last changed ${relativeTime(state.targetsPublishedAt, now)}` : ''}.`);
  details.push(state.targetsCheckedBy === 'schedule' && state.targetsCheckedAt
    ? `${AUTOMATIC}; last checked ${relativeTime(state.targetsCheckedAt, now)}.`
    : `${AUTOMATIC}.`);
  const leased = Date.parse(state.batchLeasedUntil || '');
  if (Number.isFinite(leased) && leased > now) {
    return { tone: 'primary', headline: 'Syncing in a TEAMS tab now', details };
  }
  const step = state.lastStep;
  if (!step) {
    details.push('Waiting for the MathMaster extension in your TEAMS tab.');
    return { tone: 'neutral', headline: 'Waiting for TEAMS', details };
  }
  const ago = relativeTime(step.at, now);
  if ((step.unreadSections || []).length) {
    details.push(`TEAMS section${step.unreadSections.length === 1 ? '' : 's'} ${listed(step.unreadSections)} could not be read in the last sync, so nothing in this class was written.`);
    return { tone: 'warning', headline: `Last sync ${ago}: a section was not read`, details };
  }
  if (step.status === 'needsMatching') {
    details.push(`TEAMS already has ${step.unknownColumns || 'some'} assignment${step.unknownColumns === 1 ? '' : 's'} the sync did not make. Open "Match lessons to assignments already in TEAMS" ${matchPlace} and save it once; until then the sync makes no new TEAMS assignment for this class, so none of your lessons is entered twice.`);
    return { tone: 'warning', headline: 'Match lessons to your TEAMS assignments first', details };
  }
  if (step.status === 'work') {
    details.push('The last sync stopped part way. The next one continues from what TEAMS shows.');
    return { tone: 'warning', headline: `Last sync ${ago}: not finished`, details };
  }
  // The teacher chose lessons (TeamsGradebookMirror): never called a full match.
  const onlyChosen = step.chosen !== undefined && step.chosen !== null;
  if (onlyChosen && Number(step.notChosen) > 0) details.push(`${step.notChosen} change${Number(step.notChosen) === 1 ? '' : 's'} for lessons you did not choose ${Number(step.notChosen) === 1 ? 'was' : 'were'} not sent.`);
  if (step.exceptionCount) {
    return { tone: 'warning', headline: `Last sync ${ago}: ${step.exceptionCount} need${step.exceptionCount === 1 ? 's' : ''} your decision`, details };
  }
  if (newerGrades && publishedSinceLastSync(state) && !(onlyChosen && Number(step.chosen) === 0)) {
    details.push('Grades changed in MathMaster after the last sync. They go to TEAMS at the next sync.');
    return { tone: 'warning', headline: `Last sync ${ago}: newer grades have not reached TEAMS yet`, details, needsSync: true };
  }
  if (onlyChosen) {
    return Number(step.chosen) === 0
      ? { tone: 'neutral', headline: `Last sync ${ago}: no lessons were chosen, so nothing was sent`, details }
      : { tone: 'success', headline: `Last sync ${ago}: the lessons you chose are in TEAMS`, details };
  }
  return { tone: 'success', headline: `Last sync ${ago}: TEAMS matches MathMaster`, details };
};

/**
 * ONE CLASS'S STANDING, FOR THE NEW TEACHER VIEW: the Sync tab's row and
 * Home's card both say what this returns, so they never disagree.
 * `{ standing, tone, headline, details }`, with `standing` one of 'notLinked'
 * | 'inSync' | 'needsSync' | 'needsYou' | 'waiting'.
 */
export const teamsSyncStanding = (state = null, options = {}) => {
  const status = describeTeamsSyncState(state, { ...options, newerGrades: true });
  const standing = !state || !(state.sections || []).length ? 'notLinked'
    : status.needsSync ? 'needsSync'
      : status.tone === 'success' ? 'inSync'
        : status.tone === 'warning' || status.tone === 'danger' ? 'needsYou' : 'waiting';
  return { ...status, standing };
};

// Grouped for a teacher: what happened, in the order to look at them.
const GROUPS = [
  // A lower grade in TEAMS is raised to MathMaster's (owner 2026-12-03), so
  // these two hold only the higher ones, which are kept.
  { title: 'Grades changed in TEAMS after MathMaster sent them', codes: [TEAMS_EXCEPTION.TEACHER_OVERRIDE] },
  { title: 'Grades already in TEAMS that differ from MathMaster', codes: [TEAMS_EXCEPTION.MANUAL_GRADE_DIFFERS] },
  { title: 'Raises waiting for your integrity review', codes: [TEAMS_EXCEPTION.RAISE_HELD_FOR_REVIEW] },
  { title: 'Grades cleared in TEAMS', codes: [TEAMS_EXCEPTION.TEACHER_CLEARED] },
  { title: 'Students not on exactly one of this class\'s TEAMS sections', codes: [TEAMS_EXCEPTION.NOT_ENROLLED, TEAMS_EXCEPTION.ENROLLED_IN_SEVERAL] },
  // DeSoto's TEAMS cannot clear a cell, so a closed lesson keeps #Count 0
  // while a student's provisional score is still there (owner, 2026-11-27).
  { title: '#Count waiting for a final grade', codes: [TEAMS_EXCEPTION.COUNT_HELD_FOR_FINAL_GRADE] },
  { title: 'Provisional scores that would count', codes: [TEAMS_EXCEPTION.PROVISIONAL_WEIGHT_NOT_ZERO, TEAMS_EXCEPTION.REOPENED_AFTER_COUNTED] },
  { title: 'TEAMS did not keep a grade', codes: [TEAMS_EXCEPTION.SAVE_NOT_PERSISTING, TEAMS_EXCEPTION.OVERWRITE_NOT_PERSISTING] },
  // A due date changed in MathMaster (the owner, 2026-11-27).
  { title: 'Due dates TEAMS did not take', codes: [TEAMS_EXCEPTION.DUE_DATE_OTHER_PERIOD, TEAMS_EXCEPTION.DATES_NOT_PERSISTING] },
  // Extra credit (owner 2026-12-03, decisions 14-16): TEAMS's Extra Credit Only.
  { title: 'Extra credit not set in TEAMS', codes: [TEAMS_EXCEPTION.EXTRA_CREDIT_OFF, TEAMS_EXCEPTION.EXTRA_CREDIT_NOT_READ, TEAMS_EXCEPTION.EXTRA_CREDIT_NOT_PERSISTING] },
  // Remove from TEAMS (the owner, 2026-11-27): confirmed below, under "Removed from TEAMS".
  // Daily or Test (owner 2026-12-07): an assignment MathMaster made, in the
  // other category than the one chosen, while category writes are off.
  { title: 'Categories to change in TEAMS', codes: [TEAMS_EXCEPTION.CATEGORY_CHANGE_BY_HAND, TEAMS_EXCEPTION.CATEGORY_NOT_PERSISTING] },
  { title: 'Removals from TEAMS', codes: [TEAMS_EXCEPTION.REMOVAL_NEEDS_CONFIRMATION, TEAMS_EXCEPTION.REMOVAL_NOT_PERSISTING, TEAMS_EXCEPTION.REMOVAL_LEFT_TEACHER_COLUMN] },
  {
    title: 'TEAMS assignments to check',
    codes: [TEAMS_EXCEPTION.CREATED_COLUMN_RENAMED, TEAMS_EXCEPTION.AMBIGUOUS_COLUMN, TEAMS_EXCEPTION.MAPPED_COLUMN_MISSING, TEAMS_EXCEPTION.MATCHED_COLUMN_MISSING, TEAMS_EXCEPTION.MARKING_PERIOD_LOCKED, TEAMS_EXCEPTION.NO_MARKING_PERIOD, TEAMS_EXCEPTION.CLASS_NOT_MAPPED],
  },
  // A NOTE, NOT A DECISION (TEAMS_INFO_EXCEPTIONS): your own TEAMS assignment
  // in another category than MathMaster's choice stays where you put it.
  { title: 'For your information (nothing to do)', codes: [TEAMS_EXCEPTION.CATEGORY_MISMATCH], info: true },
];

// Said in words, not as TEAMS/MathMaster values.
const CATEGORY_CODES = new Set([TEAMS_EXCEPTION.CATEGORY_MISMATCH, TEAMS_EXCEPTION.CATEGORY_CHANGE_BY_HAND, TEAMS_EXCEPTION.CATEGORY_NOT_PERSISTING]);

/**
 * The last sync's exceptions, grouped. `labelFor({ studentId, sisStudentId })`
 * names a student from the roster the screen already holds.
 */
export const groupTeamsExceptions = (exceptions = [], labelFor = (row) => row.sisStudentId || '') => {
  const known = new Set(GROUPS.flatMap((group) => group.codes));
  const groups = [...GROUPS, { title: 'Other', codes: null }].map((group) => ({
    title: group.title,
    ...(group.info ? { info: true } : {}),
    items: (exceptions || [])
      .filter((item) => (group.codes ? group.codes.includes(item.code) : !known.has(item.code)))
      .map((item) => {
        const who = item.studentId || item.sisStudentId ? labelFor(item) : '';
        const values = CATEGORY_CODES.has(item.code) ? item.message || ''
          : item.teams !== undefined && item.mathmaster !== undefined ? `TEAMS ${item.teams} · MathMaster ${item.mathmaster}`
          : item.teamsDueDate && item.dueDate ? `TEAMS due ${item.teamsDueDate} · MathMaster due ${item.dueDate}`
            : item.gradeCount !== undefined ? `${item.gradeCount} grade${item.gradeCount === 1 ? '' : 's'} in TEAMS`
              : '';
        const where = [item.lesson, item.sectionRef ? `TEAMS ${item.sectionRef}` : ''].filter(Boolean).join(' · ');
        return { code: item.code, who, where, values, message: item.message || '' };
      }),
  }));
  return groups.filter((group) => group.items.length);
};

/**
 * What "Send now" reports back. `practicePasses.recordFull` (review of #690):
 * passes whose 100 was not given because the class's record of pass grades
 * is full. The teacher is told, since nothing else would show it.
 */
export const publishResultMessage = ({ published = 0, droppedRows = 0, practicePasses = null } = {}, className = 'this class') => {
  const sent = `Sent ${published} lesson section${published === 1 ? '' : 's'} for ${className} to the sync.`;
  const next = ' The MathMaster extension in your TEAMS tab applies them on its next run.';
  const full = Math.max(0, Math.floor(Number(practicePasses?.recordFull) || 0));
  const warnings = [
    droppedRows ? `${droppedRows} grade${droppedRows === 1 ? ' was' : 's were'} left out because the student is not in this class under that district ID. Check the district IDs above.` : '',
    full ? `${full} Practice Pass${full === 1 ? ' was' : 'es were'} not given 100 in TEAMS: this class's record of Practice Pass grades is full. Those students stay excused in TEAMS for now. Room is made as lessons stop being sent (for example, an earlier marking period's).` : '',
  ].filter(Boolean);
  if (!warnings.length) return { tone: 'success', text: `${sent}${next}` };
  return { tone: 'warning', text: `${sent} ${warnings.join(' ')}${next}` };
};

/*
 * REMOVE FROM TEAMS (the owner, 2026-11-27). A lesson section taken out of
 * TEAMS stays in MathMaster. The MathMaster extension carries it out on its
 * next sync; an assignment holding grades waits for the teacher to confirm
 * how many go with it.
 */
const REMOVAL_STATES = Object.freeze({
  waiting: { tone: 'neutral', text: 'Waiting for the next sync in your TEAMS tab.' },
  removing: { tone: 'primary', text: 'Being removed: the extension marks it in TEAMS for you to delete with TEAMS\'s own Delete.' },
  awaitingTeacher: { tone: 'warning', text: 'Waiting for you: the automatic sync does not remove assignments. With TEAMS open, press Run now in the MathMaster extension; it marks the assignment for you to delete with TEAMS\'s own Delete.' },
  confirm: { tone: 'warning', text: 'Has grades in TEAMS. Confirm below before it is removed.' },
  stuck: { tone: 'danger', text: 'Still in TEAMS after several tries. Delete it in TEAMS, or send it to TEAMS again.' },
  removed: { tone: 'success', text: 'Removed from TEAMS.' },
  otherPeriod: { tone: 'warning', text: 'Your TEAMS tab shows another marking period. Open this assignment\'s marking period in TEAMS, then sync again.' },
  left: { tone: 'neutral', text: 'Made in TEAMS, not by MathMaster, so it was left there. MathMaster no longer sends grades to it.' },
});
// Shown from the click until the server answers (applyPendingTeamsOps).
const REMOVAL_SAVING = { tone: 'neutral', text: 'Saving…' };

/**
 * The class's removed lessons, each with where it stands in each TEAMS
 * section, from getTeamsSyncState (`removals`, `lastStep.removals`).
 * `targets` are the class's sync targets (for lesson names).
 */
export const describeTeamsRemovals = (state = null, targets = []) => {
  const removals = state?.removals && typeof state.removals === 'object' ? state.removals : {};
  const reported = Array.isArray(state?.lastStep?.removals) ? state.lastStep.removals : [];
  const nameOf = new Map((targets || []).map((target) => [target.key, target.name]));
  return Object.entries(removals).map(([targetKey, request]) => {
    const sections = reported.filter((item) => item.targetKey === targetKey);
    // A request made after the last sync has not been seen by it yet.
    const seen = sections.length && !(Date.parse(request?.requestedAt || '') > Date.parse(state?.lastStep?.at || ''));
    const lines = request?.pending
      ? [{ sectionRef: null, ...REMOVAL_SAVING, state: 'saving', gradeCount: 0 }]
      : seen
      ? sections.map((item) => ({ sectionRef: item.sectionRef, ...(REMOVAL_STATES[item.state] || REMOVAL_STATES.waiting), state: item.state, gradeCount: item.gradeCount ?? 0 }))
      : [{ sectionRef: null, ...REMOVAL_STATES.waiting, state: 'waiting', gradeCount: 0 }];
    const needs = lines.filter((line) => line.state === 'confirm');
    // The engine compares each TEAMS section's count with the one confirmed,
    // so the confirmation covers the largest.
    const confirmCount = needs.length ? Math.max(...needs.map((line) => line.gradeCount)) : 0;
    const totalGrades = needs.reduce((sum, line) => sum + line.gradeCount, 0);
    return {
      targetKey,
      lesson: nameOf.get(targetKey) || sections[0]?.lesson || targetKey,
      lines,
      confirmCount,
      totalGrades,
      confirmedGradeCount: Number.isInteger(request?.confirmedGradeCount) ? request.confirmedGradeCount : null,
      done: Boolean(seen) && !request?.pending && lines.every((line) => line.state === 'removed' || line.state === 'left'),
      pending: request?.pending === true,
    };
  }).sort((left, right) => left.lesson.localeCompare(right.lesson));
};

/** The lessons a teacher can still remove: the class's targets not already removed. */
export const removableTeamsTargets = (state = null, targets = []) => {
  const removals = state?.removals && typeof state.removals === 'object' ? state.removals : {};
  return (targets || []).filter((target) => target?.key && !removals[target.key])
    .map((target) => ({ key: target.key, name: target.name || target.key }))
    .sort((left, right) => left.name.localeCompare(right.name));
};

/** Is what the teacher typed the number of grades they are confirming? */
export const removalConfirmationMatches = (typed, count) => Number.isInteger(count) && count > 0 && text(typed) === String(count);

/*
 * A CHANGE SHOWN BEFORE THE SERVER ANSWERS (the owner, 2026-12-02: "This
 * interface needs to be super responsive").
 *
 * The class card keeps two things: `state`, the last thing the server said
 * (getTeamsSyncState, or a save's own answer), and the changes the teacher has
 * made that the server has not answered yet, oldest first. What the screen
 * shows is the first with the second laid over it. When the server answers,
 * its answer replaces `state` and the change is dropped, so the screen is the
 * server's word again; when a save fails the change is dropped the same way,
 * and what it tried to do is gone from the screen and named in a notice.
 *
 *   { kind: 'remove', targetKeys, at }             waiting to be removed
 *   { kind: 'restore', targetKeys }                sent to TEAMS again
 *   { kind: 'confirm', targetKey, confirmGradeCount }
 *
 * A lesson laid over this way is marked `pending`, and reads "Saving…".
 */
export const applyPendingTeamsOps = (state = null, ops = []) => {
  if (!state || !(ops || []).length) return state;
  const removals = { ...(state.removals && typeof state.removals === 'object' ? state.removals : {}) };
  (ops || []).forEach((op) => {
    if (op.kind === 'remove') {
      (op.targetKeys || []).forEach((key) => { if (!removals[key]) removals[key] = { requestedAt: op.at || '', pending: true }; });
    } else if (op.kind === 'restore') {
      (op.targetKeys || []).forEach((key) => { delete removals[key]; });
    } else if (op.kind === 'confirm' && removals[op.targetKey]) {
      removals[op.targetKey] = { ...removals[op.targetKey], confirmedGradeCount: op.confirmGradeCount, pending: true };
    }
  });
  return { ...state, removals };
};

const lessons = (count) => `${count} lesson${count === 1 ? '' : 's'}`;

/**
 * What the teacher is asked before several lessons are removed: one question
 * that names every one. `chosen` = [{ key, name }].
 */
export const removalBatchConfirmation = (chosen = [], className = 'this class') => ({
  title: `Remove ${lessons(chosen.length)} from TEAMS for ${className}?`,
  names: chosen.map((item) => item.name),
  detail: 'Each lesson, its grades and Grade Export stay in MathMaster. On its next sync, the MathMaster extension marks each TEAMS assignment for you to delete with TEAMS\'s own Delete. One that has grades in TEAMS asks you to confirm how many first.',
  confirmLabel: `Yes, remove ${chosen.length} from TEAMS`,
});

/**
 * What the server did with a request for several lessons
 * (setTeamsSyncRemoval's `results`), in words, with each one it refused
 * named beside the reason. `requested` = [{ key, name }].
 *
 * `{ tone, text, failed: [{ key, name, error }], doneKeys }`. The lessons in
 * `failed` are ticked again by the screen, so nothing the teacher chose is
 * dropped without a word.
 */
export const describeRemovalBatchResult = ({ action = 'remove', requested = [], results = null } = {}) => {
  const answered = new Map((Array.isArray(results) ? results : []).map((result) => [result.targetKey, result]));
  // A lesson the answer does not mention was not taken: say so, never assume.
  const outcome = requested.map((item) => ({ ...item, result: answered.get(item.key) || { ok: false, error: 'The server did not answer for this lesson.' } }));
  const done = outcome.filter((item) => item.result.ok);
  const failed = outcome.filter((item) => !item.result.ok).map((item) => ({ key: item.key, name: item.name, error: item.result.error || 'Not saved.' }));
  const doneText = !done.length ? ''
    : action === 'restore'
      ? `${lessons(done.length)} sent to TEAMS again. The extension creates ${done.length === 1 ? 'its TEAMS assignment' : 'their TEAMS assignments'} on its next sync.`
      : `${lessons(done.length)} marked to remove from TEAMS. ${done.length === 1 ? 'It stays' : 'They stay'} in MathMaster. On its next sync, the extension marks ${done.length === 1 ? 'the assignment' : 'each assignment'} in your TEAMS tab for you to delete with TEAMS's own Delete.`;
  const failedText = failed.length
    ? `${failed.length === 1 ? 'One was' : `${failed.length} were`} not ${action === 'restore' ? 'sent again' : 'removed'}: ${failed.map((item) => `${item.name} (${item.error})`).join('; ')}.${action === 'restore' ? '' : ' Still ticked below.'}`
    : '';
  return {
    tone: failed.length ? (done.length ? 'warning' : 'danger') : 'success',
    text: [doneText, failedText].filter(Boolean).join(' '),
    failed,
    doneKeys: done.map((item) => item.key),
  };
};

/** A save the server never answered (offline, a server error): nothing is assumed saved. */
export const describeRemovalBatchFailure = ({ action = 'remove', requested = [], error = null } = {}) => ({
  tone: 'danger',
  text: `Not saved: ${teacherErrorSentence(error, 'the server could not be reached').replace(/\.+$/, '')}. ${requested.length === 1 ? requested[0].name : lessons(requested.length)} ${requested.length === 1 ? 'was' : 'were'} not ${action === 'restore' ? 'sent to TEAMS again' : action === 'confirm' ? 'confirmed' : 'removed'}.${action === 'remove' ? ' Still ticked below: press Remove to try again.' : ' Try again.'}`,
  failed: requested.map((item) => ({ key: item.key, name: item.name, error: error?.message || '' })),
  doneKeys: [],
});

/** The lessons whose name holds every word typed in the checklist's search. */
export const filterRemovalChoices = (choices = [], search = '') => {
  const words = text(search).toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return choices;
  return choices.filter((choice) => { const name = choice.name.toLowerCase(); return words.every((word) => name.includes(word)); });
};

/*
 * WHICH PARTS OF A CLASS'S SYNC CARD ARE DRAWN (the new teacher view's TEAMS
 * tabs, plan 2026-12-07 phase 3).
 *
 * `focus` null is Grade Export as it has always been: the whole card, every
 * tool folded. A focus draws one part: 'sync' the status, sections and Send
 * now, with no tools; 'differences', 'routes', 'outlook' and 'gradebook' one
 * tool under the class's name and status. Match and Remove are actions on
 * the routes, so they sit folded on that tab. `focusOpen`: the tab's tool
 * starts open (one class is shown; with several, each opens on a press, so
 * seven audit grids are not built at once).
 */
export const TEAMS_CARD_TOOLS = Object.freeze(['outlook', 'audit', 'routing', 'mirror', 'matches', 'removals']);
const TOOL_FOCUS = Object.freeze({ outlook: 'outlook', audit: 'differences', routing: 'routes', mirror: 'gradebook', matches: 'routes', removals: 'routes' });
export const TEAMS_FOCUSES = Object.freeze(['sync', 'differences', 'routes', 'outlook', 'gradebook']);

export const teamsCardParts = (focus = null, focusOpen = false) => {
  const known = TEAMS_FOCUSES.includes(focus) ? focus : null;
  return {
    focus: known,
    showsSetup: !known || known === 'sync',
    compact: known === 'sync',
    showsTool: (which) => !known || TOOL_FOCUS[which] === known,
    startsOpen: (which) => Boolean(known) && focusOpen === true && TOOL_FOCUS[which] === known && which !== 'matches' && which !== 'removals',
  };
};

/*
 * WHERE THE SYNC CARDS ARE DRAWN, VIEW BY VIEW (re-review, finding 12).
 *
 * The new view's Files (CSV) tab drew no sync cards, so pressing Send now and
 * then opening Files unmounted the card that was sending: its message was
 * lost, and back on Sync the button was enabled again while the first send
 * was still on its way. The cards now stay mounted on Files, hidden, on the
 * tab they were last shown on (`lastFocus`), so nothing in them is asked for
 * again and a send in flight keeps its button and its message.
 *
 *   view null     the classic screen: the panel as always, no wrapper
 *   a TEAMS tab   the panel on that tab
 *   'files'       the panel kept, hidden; not drawn at all when no TEAMS tab
 *                 was opened before it (nothing to keep)
 */
export const teamsPanelMount = ({ view = null, lastFocus = null } = {}) => {
  if (!view) return { mounted: true, wrapped: false, hidden: false, focus: null };
  if (view !== 'files') return { mounted: true, wrapped: true, hidden: false, focus: view };
  return lastFocus ? { mounted: true, wrapped: true, hidden: true, focus: lastFocus } : { mounted: false, wrapped: true, hidden: true, focus: null };
};

/**
 * Which of a kept card's tools are open after a change of TEAMS tab: exactly
 * the ones whose fold starts open there. A tool the teacher opened on another
 * tab is closed again, so coming back to that tab does not mount it, and have
 * it read the server, inside a fold that is drawn closed.
 */
export const teamsToolsOpen = (focus = null, focusOpen = false) => {
  const { startsOpen } = teamsCardParts(focus, focusOpen);
  return Object.fromEntries(TEAMS_CARD_TOOLS.map((which) => [which, startsOpen(which)]));
};
