/*
 * THE CLASS'S TEAMS OUTLOOK, AS THE TEACHER'S SCREEN DRAWS IT.
 *
 * getClassTeamsOutlook answers one row per student on the class's TEAMS
 * lists (functions/shared/classTeamsOutlook.mjs). Every number in a row was
 * read off the answer that student's own "My TEAMS grade" gets, so this list
 * and the student's card cannot disagree.
 *
 * THIS MODULE COMPUTES NO GRADE AND REORDERS NOTHING. It drops anything
 * malformed, keeps the server's order, and puts each row in words.
 *
 * Pure: no React, no Firestore, no clock of its own.
 */
// The long game's three cells (plan 2026-12-05): read as the student's own "My year" is.
import { outlookLongGame } from '../student/longGameModel.js';
import { relativeTime } from './teamsSyncPanelModel.js';

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? '').trim();
const finite = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null);
const count = (value) => Math.max(0, Math.floor(finite(value) ?? 0));

/** Where a student stands (the server's `group`). */
export const OUTLOOK_GROUP = Object.freeze({ NEAR: 'near', REACHABLE: 'reachable', WITH_PASSES: 'withPasses', OUT_OF_REACH: 'outOfReach', NO_ESTIMATE: 'noEstimate', PASSING: 'passing' });
const GROUPS = new Set(Object.values(OUTLOOK_GROUP));

export const OUTLOOK_FILTER = Object.freeze({ REACH: 'reach', ALL: 'all' });

const plural = (number, word) => `${number} ${word}${number === 1 ? '' : 's'}`;
// "1 Late Pass and 2 Practice Passes"; "passes" when the server named none.
const passesWords = (passes) => {
  const parts = [
    passes?.latePasses ? `${passes.latePasses} Late ${passes.latePasses === 1 ? 'Pass' : 'Passes'}` : null,
    passes?.practicePasses ? `${passes.practicePasses} Practice ${passes.practicePasses === 1 ? 'Pass' : 'Passes'}` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(' and ') : 'passes';
};

// "Steps to 70", in a few words. The tone colours the pill.
const stepsWords = (row, passing) => {
  if (row.group === OUTLOOK_GROUP.PASSING) return { text: `At ${passing} or above`, tone: 'neutral' };
  if (row.group === OUTLOOK_GROUP.NO_ESTIMATE) return { text: 'No estimate', tone: 'neutral' };
  if (row.group === OUTLOOK_GROUP.OUT_OF_REACH) return { text: 'Out of reach', tone: 'danger' };
  // Out of reach with the open work, within reach with the student's passes.
  if (row.group === OUTLOOK_GROUP.WITH_PASSES) return { text: `Only with ${passesWords(row.passesTo70)}`, tone: 'warning' };
  // Reachable only with the teacher's own coming assignments at full marks too.
  if (row.comingWork) return { text: row.stepsTo70 ? `${plural(row.stepsTo70, 'step')} and your coming assignments` : 'Your coming assignments', tone: 'warning' };
  return { text: plural(row.stepsTo70, 'step'), tone: row.group === OUTLOOK_GROUP.NEAR ? 'success' : 'warning' };
};

const rowOf = (raw, passing) => {
  const studentId = clean(raw?.studentId);
  const group = clean(raw?.group);
  if (!studentId || !GROUPS.has(group)) return null;
  const stepsTo70 = finite(raw.stepsTo70);
  const reachable = group === OUTLOOK_GROUP.NEAR || group === OUTLOOK_GROUP.REACHABLE;
  // A row that says "reachable" with nothing to count is not drawn as one.
  if (reachable && stepsTo70 === null) return null;
  const row = {
    studentId,
    // The account id stands in where the roster has no name.
    name: clean(raw.name) || studentId,
    group,
    average: finite(raw.average),
    projected: finite(raw.projected),
    best: finite(raw.best),
    // "With passes": null when the student's own card shows no second number.
    bestWithPasses: finite(raw.bestWithPasses),
    passesTo70: group === OUTLOOK_GROUP.WITH_PASSES ? { latePasses: count(raw.passesTo70?.latePasses), practicePasses: count(raw.passesTo70?.practicePasses) } : null,
    stepsTo70: reachable ? count(stepsTo70) : null,
    comingWork: reachable ? count(raw.comingWork) : 0,
    missing: count(raw.missing),
    steps: count(raw.steps),
    topStep: clean(raw.topStep?.label) || null,
    topStepGain: finite(raw.topStep?.gain),
  };
  const words = stepsWords(row, passing);
  return {
    ...row,
    // Passing only with passes still counts as "can reach" (with passes, said in the pill).
    canReach: reachable || group === OUTLOOK_GROUP.WITH_PASSES,
    averageText: row.average === null ? 'None yet' : String(row.average),
    // Withheld by the server: the student's own card shows none either.
    projectedText: row.projected === null ? 'Not shown' : String(row.projected),
    bestText: row.best === null ? '—' : String(row.best),
    // The second number exactly as the student's card has it: shown only when higher.
    bestWithPassesText: row.bestWithPasses === null || (row.best !== null && row.bestWithPasses <= row.best) ? '—' : String(row.bestWithPasses),
    stepsToText: words.text,
    stepsToTone: words.tone,
    missingText: String(row.missing),
    stepsText: String(row.steps),
    topStepText: row.topStep
      ? `${row.topStep}${row.topStepGain ? ` (up to ${row.topStepGain} ${row.topStepGain === 1 ? 'point' : 'points'})` : ''}`
      : '—',
    // S1, the semester exam needed for 70, and the year (the long game).
    longGame: outlookLongGame(raw.longGame),
  };
};

/**
 * The class's outlook, ready to draw; null when there is no answer.
 *
 *   reason        the server's sentence when the class has no list
 *   readLine      "TEAMS was last read 20 hours ago."
 *   rows          in the server's order
 *   filters       [{ id, label, count }]; `defaultFilter` is "Can reach 70"
 *                 when anyone can, else "All"
 *   notShownLine  TEAMS rows left out, and why
 */
export const buildTeamsOutlookView = (answer, { now = Date.now() } = {}) => {
  if (!answer || typeof answer !== 'object') return null;
  const passing = finite(answer.passing) ?? 70;
  const rows = list(answer.rows).map((raw) => rowOf(raw, passing)).filter(Boolean);
  const reach = rows.filter((row) => row.canReach).length;
  const ago = relativeTime(answer.asOf, now);
  const shared = count(answer.notShown?.sharedDistrictId);
  const outside = count(answer.notShown?.notInClass);
  const notShown = [
    shared ? `${plural(shared, 'student')} whose district ID another student also has (fix it in Student Access)` : null,
    outside ? `${plural(outside, 'student')} who ${outside === 1 ? 'is' : 'are'} in TEAMS but not in this MathMaster class` : null,
  ].filter(Boolean);
  return {
    classId: clean(answer.classId),
    reason: typeof answer.reason === 'string' && clean(answer.reason) ? answer.reason : null,
    passing,
    readLine: ago ? `TEAMS was last read ${ago}.` : null,
    rows,
    filters: [
      { id: OUTLOOK_FILTER.REACH, label: `Can reach ${passing}`, count: reach },
      { id: OUTLOOK_FILTER.ALL, label: 'All', count: rows.length },
    ],
    defaultFilter: reach ? OUTLOOK_FILTER.REACH : OUTLOOK_FILTER.ALL,
    notShownLine: notShown.length ? `Not listed: ${notShown.join('; ')}.` : null,
    // The long game: whether TEAMS's report card has been read, and the
    // teacher's switch for the "year is still winnable" notice.
    reportCardRead: answer.reportCardRead === true,
    longGameNotices: answer.longGameNotices !== false,
  };
};

/** The rows a filter shows, in the server's order. */
export const outlookRowsFor = (view, filter) => (
  filter === OUTLOOK_FILTER.REACH ? list(view?.rows).filter((row) => row.canReach) : list(view?.rows)
);

/** The what-if request "View as student" sends, as the student's own app would. */
export const studentWhatIfRequest = ({ classId, scores, moves, sandbox } = {}) => ({
  classId,
  scores: scores || {},
  ...(moves && Object.keys(moves).length ? { moves } : null),
  ...(sandbox === true ? { sandbox: true } : null),
});
