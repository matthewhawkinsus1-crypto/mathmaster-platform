/*
 * THE STUDENT'S OWN TEAMS GRADES, AS THE SERVER SENDS THEM.
 *
 * TEAMS, the district gradebook, holds the grade that counts. One callable,
 * getMyTeamsGrades, answers with the student's own class: TEAMS's average,
 * every grade, what is missing, what each item is costing, the make-up for a
 * low grade, and where each "lock it in" request stands
 * (functions/shared/myTeamsGrades.mjs;
 * docs/plans/2026-12-02-teams-gradebook-and-student-average.md, "Steps 3 to 5
 * as built").
 *
 * THIS MODULE COMPUTES NO GRADE. It reads that answer and hands the screens
 * exactly what was sent:
 *
 *   normalizeMyTeamsGrades   the answer with anything malformed left out, so a
 *                            screen never draws "undefined" or a number the
 *                            server did not send. A value that is missing
 *                            stays missing: nothing is filled in or worked out.
 *   nothingToShowReason      the server's own sentence when it has no class
 *                            to show, kept word for word
 *   reopenedOfferFor         what a reopened item can still earn, or null
 *   describeReopenedWork     that offer in the owner's words:
 *                            "Reopened: earn up to 50 until Fri, Dec 18"
 *   reopenedWorkByAssignment the open offers by MathMaster assignment, for the
 *                            assignment list and the assignment's own header
 *
 * THE REOPEN WINDOW (owner, 2026-12-02; plan step 6, NOT BUILT: the server
 * sends `reopened: null` on every item today, and then no screen says a word
 * of it). Near the end of a marking period its assignments reopen, tests
 * included. A reopened attempt is recorded at most at the cap, and the higher
 * of the original and the reopened grade counts. The server decides all of
 * that and sends `reopened` only where it applies. Nothing here decides it
 * again: an item is shown a reopen exactly when the server sent one.
 *
 * Pure: no React, no Firestore, no clock of its own.
 */

import { dayFromDateKey, formatWhenDate, formatWhenDateTime, toWhenDate } from './studentWhen.js';

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? '').trim();
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const finite = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null);

export const TEAMS_ITEM_STATUS = Object.freeze({
  GRADED: 'graded',
  MISSING: 'missing',
  TURNED_IN_NOT_IN_TEAMS: 'turnedInNotInTeams',
  NOT_COUNTED_YET: 'notCountedYet',
  EXCUSED: 'excused',
  NOT_DUE_YET: 'notDueYet',
  // A code the teacher typed in TEAMS that is not EX. The code is the score.
  TEACHER_CODE: 'teacherCode',
  // Extra credit with no grade in TEAMS: never missing, never a 0.
  EXTRA_CREDIT: 'extraCredit',
});
const STATUSES = new Set(Object.values(TEAMS_ITEM_STATUS));

export const TEAMS_CATEGORY = Object.freeze({ DAILY: 'Daily', TEST: 'Test' });
export const TEAMS_MAKEUP_KIND = Object.freeze({ RECOVERY: 'recovery', RETEST: 'retest', ASSIGNMENT: 'assignment' });
const MAKEUP_KINDS = new Set(Object.values(TEAMS_MAKEUP_KIND));

// The MathMaster work an item names: an assignment, and the section of it.
const workTarget = (value) => {
  const assignmentId = clean(value?.assignmentId);
  return assignmentId ? { assignmentId, section: clean(value?.section) || null } : null;
};

// A MAKE-UP THAT HAS CLOSED FOR THIS STUDENT (owner, 2026-12-09): the server
// says so (`closed`), and whether the teacher allows a Late Pass on it
// (`latePass`). Only ever true or absent, so a server from before the fields
// reads exactly as it did.
const closedOf = (value) => (value?.closed === true ? { closed: true, latePass: value.latePass === true } : {});

// SEVERAL OPTIONS (make-up rules phase 3): the server names each option and
// says how many more this student must finish and the most it can give.
// Absent for a make-up with one option, which reads exactly as before.
const choiceOf = (value) => {
  const target = workTarget(value);
  return target ? { ...target, label: clean(value?.label) || 'Make-up assignment', done: value?.done === true, open: value?.open === true, ...closedOf(value) } : null;
};
const makeupOf = (value) => {
  const target = workTarget(value);
  const kind = clean(value?.kind);
  if (!target || !MAKEUP_KINDS.has(kind)) return null;
  const made = { ...target, kind, label: clean(value?.label) || null, ...(kind === TEAMS_MAKEUP_KIND.ASSIGNMENT ? closedOf(value) : {}) };
  const choices = Array.isArray(value?.choices) ? value.choices.map(choiceOf).filter(Boolean) : [];
  if (kind !== TEAMS_MAKEUP_KIND.ASSIGNMENT || choices.length < 2) return made;
  const more = finite(value.more);
  const cap = finite(value.cap);
  return {
    ...made,
    choices,
    more: Number.isInteger(more) && more > 0 && cap !== null ? more : null,
    cap: more !== null && more > 0 ? cap : null,
  };
};

const reopenedOf = (value) => {
  const capPercent = finite(value?.capPercent);
  const until = clean(value?.until);
  // Both, or nothing: a reopen with no cap or no end date cannot be said.
  if (capPercent === null || capPercent <= 0 || !until || !toWhenDate(dayFromDateKey(until) || until)) return null;
  return { capPercent, until };
};

/*
 * "LOCK IT IN" (`sendRequest`): a student asks for one grade to go first in
 * the teacher's next TEAMS sync. The server decides everything about it:
 * whether there is anything to ask for (`canRequest`), where a request stands
 * (`status`, with its times) and, when it cannot be asked for, why (`reason`,
 * a sentence a student can read). Nothing here works any of that out, and
 * the reason is kept as the server wrote it.
 */
export const TEAMS_SEND_STATUS = Object.freeze({ NONE: 'none', REQUESTED: 'requested', SENT: 'sent' });
const SEND_STATUSES = new Set(Object.values(TEAMS_SEND_STATUS));

// Null when the server sent none (a server older than the field): nothing is drawn.
const sendRequestOf = (value) => {
  if (!isObject(value)) return null;
  const status = clean(value.status);
  return {
    canRequest: value.canRequest === true,
    status: SEND_STATUSES.has(status) ? status : TEAMS_SEND_STATUS.NONE,
    requestedAt: clean(value.requestedAt) || null,
    sentAt: clean(value.sentAt) || null,
    // As given: never trimmed into other words, never built here.
    reason: typeof value.reason === 'string' && clean(value.reason) ? value.reason : null,
  };
};

const whatIfOf = (value) => {
  const min = finite(value?.min);
  const max = finite(value?.max);
  return min === null || max === null || max < min ? null : { min, max };
};

// A number, a code the teacher typed ('EX'), or nothing.
const scoreOf = (value) => (finite(value) !== null ? value : clean(typeof value === 'string' ? value : '') || null);

const itemOf = (raw) => {
  const key = clean(raw?.key);
  const name = clean(raw?.name);
  if (!isObject(raw) || !key || !name) return null;
  const status = clean(raw.status);
  return {
    key,
    name,
    category: clean(raw.category) || null,
    dueDate: clean(raw.dueDate) || null,
    max: finite(raw.max),
    score: scoreOf(raw.score),
    status: STATUSES.has(status) ? status : null,
    counts: raw.counts === true,
    source: raw.source === 'teams' ? 'teams' : 'mathmaster',
    open: workTarget(raw.open),
    makeup: makeupOf(raw.makeup),
    reopened: reopenedOf(raw.reopened),
    sendRequest: sendRequestOf(raw.sendRequest),
    whatIf: whatIfOf(raw.whatIf),
    // "Try any score": the range the sandbox takes for this grade, or null.
    sandbox: whatIfOf(raw.sandbox),
    // Never negative, never NaN: an item with no impact costs nothing.
    impact: Math.max(0, finite(raw.impact) ?? 0),
    // Extra credit (TEAMS's "Extra Credit Only", or the teacher's route):
    // said on the grade, whatever its status. Only ever true or absent.
    ...(raw.extraCredit === true ? { extraCredit: true } : {}),
  };
};

const classOf = (raw) => {
  const classId = clean(raw?.classId);
  if (!isObject(raw) || !classId) return null;
  const projected = isObject(raw.projected) ? raw.projected : {};
  const whatIf = isObject(raw.whatIf) ? raw.whatIf : null;
  return {
    classId,
    className: clean(raw.className) || null,
    markingPeriod: clean(raw.markingPeriod) || null,
    asOf: clean(raw.asOf) || null,
    average: finite(raw.average),
    projected: {
      value: finite(projected.value),
      // A number is shown only when the server says so AND sent one.
      shown: projected.shown === true && finite(projected.value) !== null,
      disclaimer: clean(projected.disclaimer) || null,
    },
    // Present only on the answer to a what-if (services/myTeamsGradesService.js).
    whatIf: whatIf ? {
      average: finite(whatIf.average),
      disclaimer: clean(whatIf.disclaimer) || null,
      // "Try any score" answers pretend, with the realistic average beside it.
      ...(whatIf.sandbox === true ? { sandbox: true, realistic: finite(whatIf.realistic) } : null),
    } : null,
    // The next steps, as the server sent them. They are read where they are
    // drawn (teamsNextStepsModel.js), which loads with Grades, not with Home.
    next: { possible: raw.possible, moves: raw.moves, paths: raw.paths, goals: raw.goals, sandboxWarning: raw.sandboxWarning },
    items: list(raw.items).map(itemOf).filter(Boolean),
    // The long game (plan 2026-12-05), as the server sent it. It is read where
    // it is drawn (longGameModel.js), which loads with Grades, not with Home.
    longGame: isObject(raw.longGame) ? raw.longGame : null,
  };
};

/**
 * The server's answer, or null when there is nothing to show: the class is
 * not linked to TEAMS, the student is not on its list, or the answer names no
 * class (nothingToShowReason then holds the server's sentence, if it sent one).
 */
export const normalizeMyTeamsGrades = (payload) => {
  const classes = list(payload?.classes).map(classOf).filter(Boolean);
  return classes.length ? { classes } : null;
};

/**
 * Why there is no class to show (`{ classes: [], reason }`): the server's own
 * sentence, as it wrote it, or null when it sent none.
 */
export const nothingToShowReason = (payload) => (
  typeof payload?.reason === 'string' && clean(payload.reason) ? payload.reason : null
);

/** One item as a screen is handed it (the answer to a "lock it in" request), or null. */
export const normalizeMyTeamsItem = (raw) => itemOf(raw);

/**
 * The same grades with one class's item replaced by the server's newer copy
 * of it, in place: same class, same position, nothing else touched. Grades
 * that do not hold that item are returned as they were.
 */
export const replaceMyTeamsItem = (grades, classId, item) => {
  const id = clean(classId);
  if (!grades || !id || !item?.key) return grades;
  const holds = list(grades.classes).some((entry) => entry.classId === id && entry.items.some((held) => held.key === item.key));
  if (!holds) return grades;
  return {
    ...grades,
    classes: grades.classes.map((entry) => (entry.classId !== id
      ? entry
      : { ...entry, items: entry.items.map((held) => (held.key === item.key ? item : held)) })),
  };
};

/**
 * What this item can still earn in the reopen window: { capPercent, until },
 * exactly as the server sent it, or null while it sent none.
 */
export const reopenedOfferFor = (item) => item?.reopened || null;

/**
 * A reopen offer in the owner's words. `until` is an instant ("…T23:59:00Z":
 * the day and the time are said) or a calendar day ("2026-12-18": the day).
 * Never a percent sign and never "half credit": the cap is a score.
 *
 * Null once `until` has passed. The server stops sending `reopened` then; a
 * page that was read before and left open (a Chromebook closed overnight)
 * must not go on promising a window that is over.
 */
export const describeReopenedWork = (reopened, { now = new Date() } = {}) => {
  if (!reopened) return null;
  const day = dayFromDateKey(reopened.until);
  const at = day || toWhenDate(reopened.until);
  if (!at) return null;
  // A calendar day lasts until its last minute, where the student is.
  const ends = day ? new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59, 59, 999) : at;
  const moment = toWhenDate(now);
  if (moment && moment.getTime() > ends.getTime()) return null;
  const untilLabel = day ? formatWhenDate(day, { now }) : formatWhenDateTime(at, { now });
  const cap = Math.round(reopened.capPercent);
  return {
    capPercent: cap,
    untilLabel,
    chip: 'Reopened',
    line: `Reopened: earn up to ${cap} until ${untilLabel}`,
    // What the cap means, for the one place on a screen that explains it.
    explanation: `You can earn up to ${cap} on reopened work. Your higher grade counts, so trying again cannot lower it.`,
  };
};

/**
 * The reopen offers by MathMaster assignment, in words ready to draw:
 * { [assignmentId]: [{ section, itemKey, itemName, capPercent, until,
 * untilLabel, chip, line, explanation }] }. The assignment list and an open
 * assignment's header print `line` and need nothing else from this module.
 * An item with no MathMaster work to open is not listed: there is nothing for
 * the list or the assignment to say about it.
 */
export const reopenedWorkByAssignment = (grades, { now = new Date() } = {}) => {
  const byAssignment = {};
  list(grades?.classes).forEach((entry) => list(entry?.items).forEach((item) => {
    const offer = reopenedOfferFor(item);
    const words = describeReopenedWork(offer, { now });
    if (!words || !item.open) return;
    (byAssignment[item.open.assignmentId] ||= []).push({
      section: item.open.section,
      itemKey: item.key,
      itemName: item.name,
      until: offer.until,
      ...words,
    });
  }));
  return byAssignment;
};
