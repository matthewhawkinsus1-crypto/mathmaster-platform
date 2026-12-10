/*
 * "MY TEAMS GRADE", AS A STUDENT READS IT.
 *
 * TEAMS, the district gradebook, holds the grade that counts. A student could
 * see a MathMaster percentage on Grades and nothing of TEAMS: not the average
 * on their report card, not which grade was pulling it down, and no way from a
 * low grade to the work that fixes it.
 *
 * This turns one class of the server's answer (myTeamsGrades.js, from
 * getMyTeamsGrades) into what the screen draws:
 *
 *   the average TEAMS shows, and when TEAMS was last read
 *   the projected average, only when the server says to show one, always with
 *     its disclaimer
 *   WHAT IS LOWERING THE GRADE: the items that cost the average anything, the
 *     costliest first, each with the one thing that fixes it
 *   every grade, by category, with what its status means
 *   the items a what-if may ask about, each with the range still possible
 *
 * IT COMPUTES NO GRADE AND DECIDES NOTHING. Every number is the server's:
 * the average, the projection, each item's `impact`, each what-if range. The
 * order of "what is lowering the grade" is the server's `impact`, largest
 * first. The only arithmetic here rounds an impact for display ("about 6
 * points"). Missing, low, capped, reopened, whether a make-up is offered and
 * whether a grade can be "locked in" are all decided on the server
 * (functions/shared/myTeamsGrades.mjs) and arrive as `status`, `makeup`,
 * `whatIf`, `reopened` and `sendRequest`. When the server withholds the
 * projected average or the what-if (TEAMS shows no average yet, or its own
 * numbers no longer add up the way MathMaster expects), this draws neither.
 *
 * TWO WAYS TO RAISE A GRADE: its make-up (a Recovery, a retest or a make-up
 * assignment) and, once the server sends one (plan step 6, not built), a
 * reopened assignment. Each item says which it has.
 *
 * EVERY WORD A STUDENT READS IS HERE OR THE SERVER'S: plain, short, and
 * nothing about how grades travel between MathMaster and TEAMS.
 *
 * Pure: no React, no Firestore, no clock of its own.
 */

import {
  TEAMS_CATEGORY,
  TEAMS_ITEM_STATUS,
  TEAMS_MAKEUP_KIND,
  TEAMS_SEND_STATUS,
  describeReopenedWork,
  reopenedOfferFor,
} from './myTeamsGrades.js';
import { dayFromDateKey, formatWhenDate, formatWhenDateTime, formatWhenTime, toWhenDate } from './studentWhen.js';
import { RECOVERY_NAME } from './studentWords.js';

const list = (value) => (Array.isArray(value) ? value : []);

export const TEAMS_ACTION = Object.freeze({
  // The make-up for a low grade: a Recovery, a retest, a make-up assignment.
  MAKEUP: 'makeup',
  // The work itself, reopened: it can still earn up to the cap.
  REOPENED: 'reopened',
  // The MathMaster work behind the grade.
  OPEN: 'open',
  // A closed make-up the teacher allows a Late Pass on: opens the confirm step.
  MAKEUP_LATE_PASS: 'makeupLatePass',
});
// The target kind StudentGradeCenter opens the Late Pass confirm step for
// (teamsNextStepsModel.js TEAMS_LATE_PASS_KIND; asserted equal in the tests).
export const TEAMS_LATE_PASS_TARGET = 'latePass';

export const TEAMS_FILTER = Object.freeze({
  LOWERING: 'lowering',
  MISSING: 'missing',
  NOT_COUNTED: 'notCounted',
  // Grades the server says can be "locked in" now (sendRequest.canRequest).
  LOCK_IN: 'lockIn',
  ALL: 'all',
});

const STATUS_WORDS = Object.freeze({
  [TEAMS_ITEM_STATUS.MISSING]: { label: 'Missing', tone: 'error' },
  [TEAMS_ITEM_STATUS.TURNED_IN_NOT_IN_TEAMS]: { label: 'Turned in, not in TEAMS yet', tone: 'info' },
  [TEAMS_ITEM_STATUS.NOT_COUNTED_YET]: { label: 'Not counted yet', tone: 'info' },
  [TEAMS_ITEM_STATUS.EXCUSED]: { label: 'Excused', tone: 'neutral' },
  [TEAMS_ITEM_STATUS.NOT_DUE_YET]: { label: 'Not due yet', tone: 'neutral' },
  [TEAMS_ITEM_STATUS.EXTRA_CREDIT]: { label: 'Extra credit', tone: 'info' },
  // No chip: the code the teacher typed is shown where the score goes.
});
// "Not counted yet" with no grade at all: a teacher's own TEAMS assignment
// nobody has a grade in yet. Never "Missing" (the server decides which).
const NOT_GRADED_YET = Object.freeze({ label: 'Not graded yet', tone: 'neutral' });

// What a status means for the average, in one short sentence.
const statusMeaning = (item, { projected }) => {
  const graded = item.score !== null;
  switch (item.status) {
    case TEAMS_ITEM_STATUS.MISSING:
      // "0 in your projected average" only while the server shows one.
      return projected ? 'Past due, with no grade in TEAMS. It counts as 0 in your projected average.' : 'Past due, with no grade in TEAMS.';
    case TEAMS_ITEM_STATUS.TURNED_IN_NOT_IN_TEAMS:
      return 'You turned this in. The grade is not in TEAMS yet, so it is not in your average.';
    case TEAMS_ITEM_STATUS.NOT_COUNTED_YET:
      return graded ? 'This grade is in TEAMS, but it is not in your average yet.' : 'No grade yet. It does not count for or against you.';
    case TEAMS_ITEM_STATUS.EXCUSED:
      return 'Excused. It does not count for or against you.';
    case TEAMS_ITEM_STATUS.NOT_DUE_YET:
      return 'Not due yet, so it is not in your average.';
    case TEAMS_ITEM_STATUS.TEACHER_CODE:
      return 'Your teacher put a code here, not a number. Ask your teacher what it means.';
    case TEAMS_ITEM_STATUS.EXTRA_CREDIT:
      return 'Extra credit. It can only help your grade. Skipping it does not count against you.';
    default:
      return null;
  }
};

const CATEGORY_WORDS = Object.freeze({
  [TEAMS_CATEGORY.DAILY]: { label: 'Daily', heading: 'Daily work' },
  [TEAMS_CATEGORY.TEST]: { label: 'Test', heading: 'Tests' },
});
const CATEGORY_ORDER = [TEAMS_CATEGORY.DAILY, TEAMS_CATEGORY.TEST];

const MAKEUP_FALLBACK_LABEL = Object.freeze({
  [TEAMS_MAKEUP_KIND.RECOVERY]: 'Recovery',
  [TEAMS_MAKEUP_KIND.RETEST]: 'Retest',
  [TEAMS_MAKEUP_KIND.ASSIGNMENT]: 'Make-up assignment',
});
// A make-up's name. A Recovery is called what every other student screen
// calls it ("Exit ticket Recovery", studentWords.js), not the teacher's
// "DOL"; a make-up assignment keeps the title the server sent.
const makeupLabel = (makeup) => (
  (makeup.kind === TEAMS_MAKEUP_KIND.RECOVERY && RECOVERY_NAME[makeup.section])
  || makeup.label
  || MAKEUP_FALLBACK_LABEL[makeup.kind]
);

/** "about 6 points" / "less than 1 point": an impact, rounded for reading. */
export const impactWords = (impact) => {
  const value = Number(impact);
  if (!Number.isFinite(value) || value <= 0) return null;
  const points = Math.round(value);
  return points < 1 ? 'less than 1 point' : `about ${points} ${points === 1 ? 'point' : 'points'}`;
};

// A due date as TEAMS stores it (a calendar day) or an instant.
const whenLabel = (value, now) => {
  const day = dayFromDateKey(value);
  if (day) return formatWhenDate(day, { now });
  const at = toWhenDate(value);
  return at ? formatWhenDate(at, { now }) : null;
};

const scoreWords = (item) => {
  if (typeof item.score === 'number') return String(item.score);
  return item.score || null;
};

/** What a student can press about one item, the thing that fixes it first. */
export const actionsFor = (item, { now = new Date() } = {}) => {
  const actions = [];
  const reopened = describeReopenedWork(reopenedOfferFor(item), { now });
  // A CLOSED MAKE-UP IS NOT A BUTTON TO THE WORK (owner, 2026-12-09): it
  // opened a screen that said "practice here earns no credit". Where the
  // teacher allows a Late Pass on it, the button opens the Late Pass confirm
  // step (the server checks there, and nothing is spent before "Use my Late
  // Pass"); otherwise there is no button and the line says it is closed.
  const latePassAction = (work, id) => ({
    id,
    label: `Use a Late Pass on ${work.label || 'the make-up'}`,
    target: { assignmentId: work.assignmentId, section: null, kind: TEAMS_LATE_PASS_TARGET, title: work.label || 'the make-up' },
  });
  if (item.makeup?.closed) {
    if (item.makeup.latePass) actions.push(latePassAction({ ...item.makeup, label: makeupLabel(item.makeup) }, TEAMS_ACTION.MAKEUP_LATE_PASS));
  } else if (item.makeup) {
    // Several options: the make-up's own button is the first one still open;
    // when that one has closed too, it is no button.
    const firstClosed = (item.makeup.choices || [])
      .some((choice) => choice.closed && choice.assignmentId === item.makeup.assignmentId && choice.section === item.makeup.section);
    if (!firstClosed) actions.push({
      id: TEAMS_ACTION.MAKEUP,
      label: makeupLabel(item.makeup),
      target: { assignmentId: item.makeup.assignmentId, section: item.makeup.section, kind: item.makeup.kind },
    });
    // SEVERAL OPTIONS: a button for each other one still open, so the
    // student chooses which to do. (The first is the one closing soonest.)
    (item.makeup.choices || [])
      .filter((choice) => choice.open && !(choice.assignmentId === item.makeup.assignmentId && choice.section === item.makeup.section))
      .forEach((choice, index) => actions.push({
        id: `${TEAMS_ACTION.MAKEUP}-${index + 2}`,
        label: choice.label,
        target: { assignmentId: choice.assignmentId, section: choice.section, kind: item.makeup.kind },
      }));
    // An option that closed, where the teacher allows a Late Pass on it.
    (item.makeup.choices || [])
      .filter((choice) => choice.closed && choice.latePass)
      .forEach((choice, index) => actions.push(latePassAction(choice, `${TEAMS_ACTION.MAKEUP_LATE_PASS}-${index + 1}`)));
  }
  if (item.open) {
    const target = { assignmentId: item.open.assignmentId, section: item.open.section, kind: null };
    if (reopened) actions.push({ id: TEAMS_ACTION.REOPENED, label: 'Open the reopened work', target });
    // Never "Do this work": the server does not say the work can still earn
    // credit, and the assignment itself says what it can.
    else actions.push({ id: TEAMS_ACTION.OPEN, label: 'Open this work', target });
  }
  return actions.map((action, index) => ({ ...action, primary: index === 0 }));
};

/*
 * Which way of raising this grade applies, said on the item itself: the
 * reopen (below the cap, or missing), the make-up (a low grade), both, or
 * neither.
 */
const raiseWords = ({ item, reopened }) => {
  const closed = closedMakeupWords(item.makeup);
  if (closed) return reopened ? `${reopened.line}. ${closed}` : closed;
  const several = item.makeup?.choices ? makeupChoiceWords(item) : null;
  if (reopened && item.makeup) return `${reopened.line}. Or use the make-up: ${several || `${makeupLabel(item.makeup)}.`}`;
  if (reopened) return `${reopened.line}.`;
  if (several) return several;
  if (item.makeup) return `You can raise this grade: ${makeupLabel(item.makeup)}.`;
  return null;
};

/*
 * A CLOSED MAKE-UP, IN PLAIN WORDS (owner, 2026-12-09). Never "You can raise
 * this grade": the make-up can no longer be done. Where the teacher allows a
 * Late Pass on it, the line says a Late Pass can reopen it; the confirm step
 * then asks the server whether this student can use one now.
 */
export const closedMakeupWords = (makeup) => {
  if (!makeup?.closed) return null;
  const name = makeupLabel(makeup);
  return makeup.latePass
    ? `The make-up for this grade, ${name}, is closed. You can reopen it with a Late Pass.`
    : `The make-up for this grade, ${name}, is closed.`;
};

const listWords = (names) => (names.length <= 2 ? names.join(' or ') : `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`);

/*
 * A MAKE-UP WITH SEVERAL OPTIONS (phase 3), in plain words. Only what the
 * server's own rules still allow is promised: "Finish 1 more of these to
 * raise Quiz 3 (up to 70)" while enough options are open, else the options
 * are only named.
 */
export const makeupChoiceWords = (item) => {
  const { choices = [], more = null, cap = null } = item.makeup || {};
  if (!choices.length) return null;
  const open = choices.filter((choice) => choice.open).map((choice) => choice.label);
  const done = choices.filter((choice) => choice.done).map((choice) => choice.label);
  const doneWords = done.length ? ` Done: ${done.join(', ')}.` : '';
  if (more !== null && cap !== null && open.length) {
    return `Finish ${more} more of these to raise ${item.name} (up to ${whatIfNumber(cap)}): ${more === 1 ? listWords(open) : open.join(', ')}.${doneWords}`;
  }
  // Every option left has closed: said as closed, never as a list to do.
  const closed = choices.filter((choice) => choice.closed);
  if (!open.length && closed.length) {
    const passable = closed.filter((choice) => choice.latePass).map((choice) => choice.label);
    const passWords = passable.length ? ` You can reopen ${listWords(passable)} with a Late Pass.` : '';
    return `${closed.length === 1 ? 'The make-up for this grade is closed' : 'The make-ups for this grade are closed'}: ${closed.map((choice) => choice.label).join(', ')}.${passWords}${doneWords}`;
  }
  return `Make-up for this grade: ${choices.map((choice) => choice.label).join(', ')}.${doneWords}`;
};

/*
 * TAP A GRADE TO OPEN IT. A grade with something to open is one button over
 * its name and score that does its first action, the one that fixes it
 * first. Its name says what the press does and which grade: "Open Practice:
 * Two-step equations, 45 out of 100". `hiddenLabel` is the same with the
 * score left out, for "Hide grade". null when there is nothing to open.
 */
const rowOpen = ({ item, actions, scoreText, maxText, statusLabel }) => {
  const action = actions[0];
  if (!action) return null;
  const what = action.id === TEAMS_ACTION.OPEN ? `Open ${item.name}` : `${action.label}: ${item.name}`;
  const score = typeof item.score === 'number' ? `${scoreText} ${maxText || 'out of 100'}` : scoreText;
  const status = statusLabel ? `, ${statusLabel}` : '';
  return {
    action,
    label: `${what}${score ? `, ${score}` : ''}${status}`,
    hiddenLabel: `${what}${score ? ', grade hidden' : ''}${status}`,
  };
};

/*
 * "LOCK IT IN": what a grade says about being sent to TEAMS, and whether its
 * button can be pressed. All of it is the server's `sendRequest`, read and
 * never worked out: this screen does not know what there is to send.
 *
 *   something to ask for      the button
 *   asked for                 "Asked 2:14 PM", and the button, which can no
 *                             longer be pressed
 *   sent                      "Sent to TEAMS 2:41 PM"
 *   the teacher must review   no button, and the server's one sentence
 *                             exactly as it wrote it (it never says why)
 *
 * Pressing never changes a grade: it asks for that grade to go first the next
 * time the teacher sends grades to TEAMS. null when the server sent no
 * `sendRequest`, or one with nothing to show.
 */
export const TEAMS_SEND_LABEL = 'Lock it in';
export const TEAMS_SEND_EXPLAINED = 'Asks your teacher to send this grade to TEAMS next. It does not change your grade.';
export const TEAMS_SEND_FAILED = 'That did not work. Try again in a moment.';

// Today: the time. Another day: the day and the time.
const sendTime = (value, now) => {
  const at = toWhenDate(value);
  if (!at) return null;
  return at.toDateString() === now.toDateString() ? formatWhenTime(at) : formatWhenDateTime(at, { now });
};

export const sendRequestView = (item, { now = new Date() } = {}) => {
  const request = item?.sendRequest;
  if (!request) return null;
  const requested = request.status === TEAMS_SEND_STATUS.REQUESTED;
  const sent = request.status === TEAMS_SEND_STATUS.SENT;
  const statusLine = requested
    ? ['Asked', sendTime(request.requestedAt, now)].filter(Boolean).join(' ')
    : sent ? ['Sent to TEAMS', sendTime(request.sentAt, now)].filter(Boolean).join(' ') : null;
  // Once asked for it stays on screen and cannot be pressed again.
  const button = request.canRequest || requested ? { label: TEAMS_SEND_LABEL, disabled: requested } : null;
  // Nothing to press: the server's reason, as it wrote it.
  const reason = request.canRequest ? null : request.reason;
  if (!statusLine && !button && !reason) return null;
  return { status: request.status, statusLine, button, reason, explained: button ? TEAMS_SEND_EXPLAINED : null };
};

const itemView = (item, { now, projected = false }) => {
  const plain = item.status === TEAMS_ITEM_STATUS.NOT_COUNTED_YET && item.score === null ? NOT_GRADED_YET : STATUS_WORDS[item.status] || null;
  // A graded extra credit grade keeps its score and says "Extra credit" too.
  const status = item.extraCredit === true && !plain && item.status !== TEAMS_ITEM_STATUS.TEACHER_CODE ? STATUS_WORDS[TEAMS_ITEM_STATUS.EXTRA_CREDIT] : plain;
  const category = CATEGORY_WORDS[item.category] || (item.category ? { label: item.category, heading: item.category } : null);
  const reopened = describeReopenedWork(reopenedOfferFor(item), { now });
  const actions = actionsFor(item, { now });
  const lowering = item.impact > 0;
  const notes = [
    statusMeaning(item, { projected }),
    // A graded item TEAMS leaves out, which no status above has explained.
    item.status === TEAMS_ITEM_STATUS.GRADED && !item.counts && item.extraCredit !== true ? 'This is not in your average.' : null,
    // A graded extra credit grade (no status above said so).
    item.extraCredit === true && item.status !== TEAMS_ITEM_STATUS.EXTRA_CREDIT ? 'Extra credit. It can only help your grade.' : null,
    // A number typed into TEAMS by the teacher (never said of a blank or a code).
    item.source === 'teams' && typeof item.score === 'number' ? 'Your teacher put this grade in TEAMS.' : null,
    // Lowering the grade with nothing to open: say so, and who can help.
    lowering && !actions.length ? 'There is nothing to open for this one. Ask your teacher how to make it up.' : null,
  ].filter(Boolean);
  const scoreText = scoreWords(item);
  const maxText = item.max !== null && item.max !== 100 ? `out of ${item.max}` : null;
  return {
    key: item.key,
    name: item.name,
    category: item.category,
    categoryLabel: category?.label || null,
    dueLabel: whenLabel(item.dueDate, now),
    scoreText,
    // "out of 50" only when it is not out of 100.
    maxText,
    status: item.status,
    extraCredit: item.extraCredit === true,
    statusLabel: status?.label || null,
    statusTone: status?.tone || null,
    counts: item.counts,
    lowering,
    impact: item.impact,
    impactLabel: impactWords(item.impact),
    reopened,
    raiseLine: raiseWords({ item, reopened }),
    notes,
    actions,
    // The row itself as a button: its first action (rowOpen above).
    open: rowOpen({ item, actions, scoreText, maxText, statusLabel: status?.label || null }),
    send: sendRequestView(item, { now }),
    // The server says this grade can be asked for now ("Lock it in").
    canLockIn: item.sendRequest?.canRequest === true,
    whatIf: item.whatIf,
  };
};

const FILTER_WORDS = Object.freeze({
  [TEAMS_FILTER.LOWERING]: 'Lowering my grade',
  [TEAMS_FILTER.MISSING]: 'Missing',
  [TEAMS_FILTER.NOT_COUNTED]: 'Not counted yet',
  [TEAMS_FILTER.LOCK_IN]: 'Ready to lock in',
  [TEAMS_FILTER.ALL]: 'All grades',
});
const NOT_COUNTED = new Set([TEAMS_ITEM_STATUS.TURNED_IN_NOT_IN_TEAMS, TEAMS_ITEM_STATUS.NOT_COUNTED_YET]);
const FILTER_TEST = Object.freeze({
  [TEAMS_FILTER.LOWERING]: (item) => item.lowering,
  [TEAMS_FILTER.MISSING]: (item) => item.status === TEAMS_ITEM_STATUS.MISSING,
  [TEAMS_FILTER.NOT_COUNTED]: (item) => NOT_COUNTED.has(item.status),
  [TEAMS_FILTER.LOCK_IN]: (item) => item.canLockIn,
  [TEAMS_FILTER.ALL]: () => true,
});

/*
 * THE LOCK-IN LINE near the top of the card: how many grades the server says
 * can be locked in now, and the button that shows them. The count is of the
 * server's `canRequest`, nothing more.
 */
export const lockInSummary = (count) => {
  if (!count) return null;
  const one = count === 1;
  return {
    count,
    line: one ? '1 grade can be locked in.' : `${count} grades can be locked in.`,
    explained: `Locking in asks your teacher to send ${one ? 'it' : 'them'} to TEAMS next. It does not change your grade.`,
    button: one ? 'Show it' : 'Show them',
  };
};

/** The items a filter shows, grouped Daily then Test (then anything else). */
export const teamsItemsFor = (gradebook, filter = TEAMS_FILTER.ALL, { lockInKeys = null } = {}) => {
  // "Ready to lock in" can be held to the grades it showed when the student
  // opened it (`lockInKeys`): a grade they lock in there stays, reading
  // "Asked …", instead of leaving the list under their keyboard.
  const keep = filter === TEAMS_FILTER.LOCK_IN && Array.isArray(lockInKeys)
    ? (item) => lockInKeys.includes(item.key)
    : FILTER_TEST[filter] || FILTER_TEST[TEAMS_FILTER.ALL];
  const shown = list(gradebook?.items).filter(keep);
  // "Lowering my grade" is one list, costliest first; the rest read by category.
  if (filter === TEAMS_FILTER.LOWERING) return [{ id: 'lowering', heading: null, items: list(gradebook?.lowering) }].filter((group) => group.items.length);
  const categories = [...CATEGORY_ORDER, ...[...new Set(shown.map((item) => item.category))].filter((category) => !CATEGORY_ORDER.includes(category))];
  return categories
    .map((category) => ({
      id: category || 'other',
      heading: CATEGORY_WORDS[category]?.heading || category || 'Other',
      items: shown.filter((item) => item.category === category),
    }))
    .filter((group) => group.items.length);
};

/**
 * One class of the server's answer, as the screen draws it.
 *
 * @param {object} classGrades  one entry of normalizeMyTeamsGrades(...).classes
 * @param {{ now?: Date }} [options]
 */
export const buildTeamsGradebook = (classGrades, { now = new Date() } = {}) => {
  if (!classGrades) return null;
  const items = list(classGrades.items).map((item) => itemView(item, { now, projected: classGrades.projected.shown }));
  // The server's own measure, largest first; items it costs nothing are left
  // out. (sort is stable: equal impacts keep the server's order.)
  const lowering = items.filter((item) => item.lowering).sort((a, b) => b.impact - a.impact);
  const asOf = toWhenDate(classGrades.asOf);
  const firstReopened = items.find((item) => item.reopened)?.reopened || null;
  const anyMakeup = list(classGrades.items).some((item) => item.makeup);
  const filters = Object.values(TEAMS_FILTER)
    .map((id) => ({ id, label: FILTER_WORDS[id], count: items.filter(FILTER_TEST[id]).length }))
    // An empty filter is not offered; "All grades" always is.
    .filter((filter) => filter.count > 0 || filter.id === TEAMS_FILTER.ALL);
  return {
    classId: classGrades.classId,
    className: classGrades.className,
    markingPeriodLabel: classGrades.markingPeriod ? `Marking period ${classGrades.markingPeriod}` : null,
    asOfLabel: asOf ? formatWhenDateTime(asOf, { now }) : null,
    // TEAMS's own number, or the fact that there is none yet. Never a 0.
    average: classGrades.average === null ? null : String(classGrades.average),
    projected: classGrades.projected.shown
      ? { text: String(classGrades.projected.value), disclaimer: classGrades.projected.disclaimer }
      : null,
    items,
    lowering,
    filters,
    // Where the screen opens: what is lowering the grade, when anything is.
    defaultFilter: lowering.length ? TEAMS_FILTER.LOWERING : TEAMS_FILTER.ALL,
    whatIfItems: items.filter((item) => item.whatIf),
    // "2 grades can be locked in", near the top; null when none can.
    lockIn: lockInSummary(items.filter((item) => item.canLockIn).length),
    // The rule, said once on the screen, in the words each item uses.
    // (Only while something is reopened: a make-up says so on its own grade.)
    raiseRule: firstReopened
      ? [
        `Reopened work: ${firstReopened.explanation}`,
        anyMakeup ? 'Make-up: use the button next to the grade.' : null,
      ].filter(Boolean)
      : [],
    reopenedUntilLabel: firstReopened?.untilLabel || null,
  };
};

/*
 * A WHAT-IF ASKS THE SERVER.
 *
 * The student types scores they could still earn; the server answers the
 * average those would give. Here the typed text is only read and held to the
 * range the server sent for that item — a score outside it is not sent, and
 * the student is told the range — so a what-if stays inside what is possible.
 */
// A range end as a student reads it: the server's number, at most one decimal.
export const whatIfNumber = (value) => String(Math.round(value * 10) / 10);
/** "You can type 42 to 70." under a what-if box: the range the server sent. */
export const whatIfRangeWords = ({ min, max }) => (min === max ? `This can only be ${whatIfNumber(min)}.` : `You can type ${whatIfNumber(min)} to ${whatIfNumber(max)}.`);

export const readWhatIfEntry = (item, text) => {
  const typed = String(text ?? '').trim();
  if (!typed) return { empty: true, value: null, error: null };
  const value = Number(typed);
  const { min, max } = item.whatIf;
  if (!Number.isFinite(value)) return { empty: false, value: null, error: 'Type a number.' };
  if (value < min || value > max) {
    return { empty: false, value: null, error: min === max ? `This can only be ${whatIfNumber(min)}.` : `Type a number from ${whatIfNumber(min)} to ${whatIfNumber(max)}.` };
  }
  return { empty: false, value, error: null };
};

/**
 * What to send for a what-if: { scores, errors, ready }. `entries` is
 * { [item key]: typed text }. Ready when at least one score is typed and none
 * is out of range.
 */
export const buildWhatIfRequest = (gradebook, entries = {}) => {
  const scores = {};
  const errors = {};
  list(gradebook?.whatIfItems).forEach((item) => {
    const read = readWhatIfEntry(item, entries?.[item.key]);
    if (read.error) errors[item.key] = read.error;
    else if (!read.empty) scores[item.key] = read.value;
  });
  return { scores, errors, ready: Object.keys(scores).length > 0 && Object.keys(errors).length === 0 };
};

/** The server's answer to a what-if for this class, in words; null when it sent none. */
export const describeWhatIfAnswer = (answer, classId) => {
  const result = list(answer?.classes).find((entry) => entry.classId === classId)?.whatIf || null;
  if (!result) return null;
  return {
    average: result.average === null ? null : String(result.average),
    line: result.average === null
      ? 'There is no estimate for those scores right now.'
      : `With those scores, your average would be ${result.average}.`,
    disclaimer: result.disclaimer,
  };
};

/*
 * WHERE A BUTTON GOES.
 *
 * `target` is an action's ({ assignmentId, section, kind }); `recoveries` the
 * open Recoveries App already holds for that assignment
 * (buildStudentRecoveryDiscovery). A Recovery make-up opens that Recovery
 * when the student can act on it now (the server decides a start); otherwise
 * the assignment's result page, where its panel says what stands. A retest
 * opens the Test Cycle's card, which asks the server which stage is open.
 * Everything else opens the assignment where the student can work now.
 */
export const TEAMS_DESTINATION = Object.freeze({ RECOVERY: 'recovery', RESULT: 'result', ASSIGNMENT: 'assignment' });

export const resolveTeamsTarget = (target, { recoveries = [] } = {}) => {
  if (!target?.assignmentId) return null;
  if (target.kind === TEAMS_MAKEUP_KIND.RECOVERY) {
    const opportunity = list(recoveries).find((entry) => entry?.assignmentId === target.assignmentId && entry.section === target.section) || null;
    return opportunity
      ? { destination: TEAMS_DESTINATION.RECOVERY, assignmentId: target.assignmentId, opportunity }
      : { destination: TEAMS_DESTINATION.RESULT, assignmentId: target.assignmentId };
  }
  return { destination: TEAMS_DESTINATION.ASSIGNMENT, assignmentId: target.assignmentId, section: target.section || null };
};
