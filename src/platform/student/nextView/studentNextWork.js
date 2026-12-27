/*
 * WHAT THE NEW STUDENT VIEW'S ASSIGNMENTS LIST AND ASSIGNMENT PAGE SAY
 * (docs/plans/2026-12-14-student-view-design.md, screens 02 and 03, p02 and
 * p03; the build's slice 3).
 *
 * Read only by the new view's later files, so with the build's switch off
 * nothing imports this.
 *
 * IT DECIDES NO GRADE, NO DEADLINE AND NO LATE PASS. Every row is today's row
 * (studentAssignmentsCenterModel.js), every section state is the one "Today"
 * rule's (lessonSections.js), every number is the Grade Center's
 * (studentGradeCenterModel.js), and what a Late Pass could reopen is
 * latePassCandidates.js. This only files them under the design's four tabs
 * and picks the one chip and the one button a row has room for.
 *
 * Pure: no React, no Firestore, no clock of its own.
 */
import { BUCKET } from '../../../studentDashboardModel.js';
import {
  ALL_PERIODS_ID,
  buildStudentAssignmentsCenter,
} from '../studentAssignmentsCenterModel.js';
import { STANDING } from '../assignmentStanding.js';
import { SECTION_STATE, describeSectionWait } from '../lessonSections.js';
import { GRADE_STATUS } from '../studentGradeCenterModel.js';
import { CLOSED_WORK, DUE_WORDS, SEE_RESULTS } from '../studentWords.js';
import { formatWhenDate, formatWhenDateTime, formatWhenTime, toWhenDate } from '../studentWhen.js';
import { WAITING_FOR_TEACHER, lateAnswerWords } from '../lateAnswerWords.js';
import { LATE_PASS_OFFER } from '../../rewards/latePassCandidates.js';

const list = (value) => (Array.isArray(value) ? value : []);

/* ------------------------------------------------------------------ Tabs */

export const NEXT_TAB = Object.freeze({ TO_DO: 'todo', UPCOMING: 'upcoming', CAN_REOPEN: 'reopen', DONE: 'done' });
export const NEXT_TAB_ORDER = Object.freeze([NEXT_TAB.TO_DO, NEXT_TAB.UPCOMING, NEXT_TAB.CAN_REOPEN, NEXT_TAB.DONE]);
export const NEXT_TAB_LABEL = Object.freeze({
  [NEXT_TAB.TO_DO]: 'To do',
  [NEXT_TAB.UPCOMING]: 'Upcoming',
  [NEXT_TAB.CAN_REOPEN]: 'Can reopen',
  [NEXT_TAB.DONE]: 'Done',
});
export const NEXT_TAB_EMPTY = Object.freeze({
  [NEXT_TAB.TO_DO]: 'Nothing to do right now.',
  [NEXT_TAB.UPCOMING]: 'Nothing is waiting to open.',
  [NEXT_TAB.CAN_REOPEN]: globalThis.__LATE_PASS_CHOICES__ ? 'You have no work a Late Pass can help with right now.' : 'You have no closed work a Late Pass can reopen right now.',
  [NEXT_TAB.DONE]: 'Nothing is finished yet.',
});

const isClosed = (row) => row.lifecycle?.isPracticeOnly === true && !row.isTestCycle;

/**
 * The tabs one assignment is in.
 *
 *   To do       unfinished work the student can do now, or that is late or due
 *               today; and any work with a second chance open
 *   Upcoming    unfinished, and nothing in it can be done yet
 *   Can reopen  exactly what latePassCandidates lists
 *   Done        finished, excused, or closed with no Late Pass possible
 *
 * One tab each, with one exception: closed work the student finished stays in
 * Done as well when a Late Pass could also reopen it, so finished work never
 * leaves Done.
 */
export const nextTabsFor = (row, { reopenable = new Set() } = {}) => {
  const secondChance = list(row.recovery).length > 0 || list(row.reopened).length > 0;
  const over = row.excused || row.finished || isClosed(row);
  if (!row.excused && secondChance) return [NEXT_TAB.TO_DO];
  if (reopenable.has(row.assignmentId)) {
    return row.bucket === BUCKET.COMPLETED ? [NEXT_TAB.CAN_REOPEN, NEXT_TAB.DONE] : [NEXT_TAB.CAN_REOPEN];
  }
  if (over) return [NEXT_TAB.DONE];
  const pressing = row.standing?.standing === STANDING.LATE_OR_MISSING || row.standing?.standing === STANDING.DUE_TODAY;
  return [row.entry?.actionable === true || pressing ? NEXT_TAB.TO_DO : NEXT_TAB.UPCOMING];
};

/* ------------------------------------------------------------------ Words */

const sameDay = (a, b) => a.toDateString() === b.toDateString();

/** The Due column: "Today 3:00 PM", "Was Tue, Dec 8", "Thu, Dec 17", or "No due date". */
export const nextDueText = (dueAt, { nowValue = Date.now() } = {}) => {
  const due = toWhenDate(dueAt);
  if (!due) return DUE_WORDS.noDue;
  const now = toWhenDate(nowValue) || new Date();
  if (sameDay(due, now)) return `Today ${formatWhenTime(due)}`;
  return due.getTime() < now.getTime() ? `Was ${formatWhenDate(due, { now })}` : formatWhenDate(due, { now });
};

/** "18 h left", or, for a student who sees no countdowns, "until Thu, Dec 17, 10:00 AM". */
export const latePassLeftText = (window, { hideCountdowns = false, nowValue = Date.now() } = {}) => {
  if (!window) return '';
  if (hideCountdowns) return `until ${formatWhenDateTime(new Date(window.endsAtMs), { now: toWhenDate(nowValue) || new Date() })}`;
  return window.hoursLeft <= 1 ? 'less than 1 h left' : `${window.hoursLeft} h left`;
};

// The Recovery phase as a list says it (studentRecoveryNotices.js RECOVERY_PHASE).
const recoveryWords = (phase) => (phase === 'inProgress' ? 'Recovery started' : phase === 'available' ? 'Recovery · practice first' : 'Recovery ready');

/** A chip: `icon` is for the eye only, `text` says the same thing. */
const chip = (kind, icon, text) => ({ kind, icon, text });

/**
 * The one chip that matters most on a row. `dueInChip`: a phone row has no Due
 * column, so its plain "To do" says when it is due instead. `waiting`: how
 * many late answers wait for the teacher.
 */
export const nextChipFor = (row, { window = null, hideCountdowns = false, nowValue = Date.now(), dueInChip = false, waiting = 0 } = {}) => {
  const now = toWhenDate(nowValue) || new Date();
  if (row.excused) return chip('neutral', '—', 'Excused');
  if (window) return chip('pass', '⏰', `Late Pass · ${latePassLeftText(window, { hideCountdowns, nowValue })}`);
  const offer = list(row.reopened)[0];
  if (offer) return chip('recovery', '↻', offer.line || offer.chip);
  if (row.isTestCycle) return chip(row.finished ? 'done' : 'progress', row.finished ? '✓' : '◆', row.statusLabel || 'Test');
  const recovery = list(row.recovery)[0];
  if ((recovery || row.canRecover) && !row.canContinue) return chip('recovery', '↻', recoveryWords(recovery?.phase));
  if (isClosed(row)) {
    if (lateAnswerWords(row.gradeEntry, waiting)?.headline) return chip('progress', '◷', WAITING_FOR_TEACHER);
    if (row.bucket === BUCKET.COMPLETED) return chip('done', '✓', 'Done');
    return Number(row.questionsAttempted) > 0 ? chip('neutral', '—', CLOSED_WORK.label) : chip('late', '✕', 'Missing');
  }
  if (row.finished) return chip('done', '✓', 'Done');
  if (row.standing?.standing === STANDING.LATE_OR_MISSING) {
    const last = toWhenDate(row.lateDueAt);
    return chip('late', '!', last ? `Late · open until ${sameDay(last, now) ? formatWhenTime(last) : formatWhenDate(last, { now })}` : 'Late · still open');
  }
  if (row.waitText) return chip('todo', '🔒', row.waitText);
  if (row.entry?.actionable !== true) return chip('todo', '🔒', opensText(row, now));
  if (row.standing?.standing === STANDING.DUE_TODAY) {
    const due = toWhenDate(row.dueAt);
    return chip('soon', '◷', due ? `Due today ${formatWhenTime(due)}` : 'Due today');
  }
  if (Number(row.questionsAttempted) > 0) return chip('progress', '▸', 'In progress');
  const due = toWhenDate(row.dueAt);
  return chip('todo', '○', dueInChip && due ? `Due ${formatWhenDate(due, { now })}` : 'To do');
};
const opensText = (row, now) => {
  const opens = row.lifecycle?.isScheduled ? toWhenDate(row.lifecycle?.releaseAt) : null;
  if (!opens) return 'Not open yet';
  return `Opens ${sameDay(opens, now) ? formatWhenTime(opens) : formatWhenDateTime(opens, { now })}`;
};

/*
 * THE ONE NUMBER, OR THE WORDS IN ITS PLACE.
 *
 *   held     work is in and the teacher has not released its grade: "Held by
 *            your teacher", never a number, hidden or not
 *   none     nothing recorded: a dash, never 0%
 *   number   the Grade Center's own number (`hidden` masks it)
 */
export const HELD_BY_TEACHER = 'Held by your teacher';
export const gradeIsHeld = (entry) => Boolean(entry) && (entry.status === GRADE_STATUS.PENDING_GRADE
  || (entry.feedbackHeld === true && Number(entry.overall?.attempted) > 0));
export const nextGradeCell = (entry, value = entry?.displayGrade) => {
  if (gradeIsHeld(entry)) return { kind: 'held', text: HELD_BY_TEACHER };
  if (value === null || value === undefined || entry?.feedbackHeld === true) return { kind: 'none', text: '—' };
  return { kind: 'number', text: `${value}%` };
};

/** The one button on a row, or null: `kind` says which of today's handlers it presses. */
export const nextActionFor = (row, tab, { passesHeld = 0, windowOpen = false } = {}) => {
  if (tab === NEXT_TAB.CAN_REOPEN && passesHeld > 0 && !windowOpen) return { kind: 'latePass', label: LATE_PASS_OFFER.useLabel };
  if (tab === NEXT_TAB.CAN_REOPEN) return { kind: 'results', label: SEE_RESULTS };
  if (tab === NEXT_TAB.DONE) {
    if (row.canPractice) return { kind: 'tryAgain', label: 'Try again (no credit)' };
    return row.canViewResults ? { kind: 'results', label: SEE_RESULTS } : null;
  }
  if (row.canContinue && row.entry?.actionable === true) return { kind: 'continue', label: row.continueLabel };
  if (list(row.recovery).length > 0 || row.canRecover) return { kind: 'recovery', label: 'Open Recovery' };
  return null;
};

/* ------------------------------------------------------------------ The list */

// To do: due today first, then an open Late Pass, late work, a second chance,
// then the rest by due date (screen 02's order).
const rank = (row) => {
  if (row.window) return 1;
  if (row.standing?.standing === STANDING.DUE_TODAY && row.entry?.actionable === true) return 0;
  if (row.standing?.standing === STANDING.LATE_OR_MISSING) return 2;
  if (list(row.recovery).length > 0 || list(row.reopened).length > 0) return 3;
  return 4;
};
const dueMs = (row) => toWhenDate(row.dueAt)?.getTime() ?? null;
const byDue = (direction) => (a, b) => {
  const [left, right] = [dueMs(a), dueMs(b)];
  if (left === null || right === null) return Number(left === null) - Number(right === null);
  return direction * (left - right);
};
export const sortNextRows = (tab, rows) => [...rows].sort((a, b) => {
  if (tab === NEXT_TAB.TO_DO) return (rank(a) - rank(b)) || byDue(1)(a, b);
  return byDue(tab === NEXT_TAB.UPCOMING ? 1 : -1)(a, b);
});

/** The Weekly Math Path as a To do row, or null: unknown, asked nothing, or complete. */
export const weeklyPathRow = (progress) => {
  if (!progress || !(Number(progress.required) > 0) || progress.complete === true) return null;
  const words = `${Number(progress.completed) || 0} of ${progress.required} sessions`;
  return { weeklyPath: true, assignmentId: 'weekly-math-path', title: 'Weekly Math Path', dueText: 'This week', chip: chip('progress', '▸', words), doneText: `${Number(progress.completed) || 0} of ${progress.required}` };
};

/**
 * Everything the list draws. `reopenable`: latePassCandidates' answer;
 * `windows`: openLatePassWindows' answer; the rest is what today's Assignments
 * hands buildStudentAssignmentsCenter.
 */
export const buildNextAssignments = ({
  tab = NEXT_TAB.TO_DO, reopenable = [], windows = [], passesHeld = 0, weeklyPath = null, hideCountdowns = false, waitingAnswers = {}, ...input
} = {}) => {
  const center = buildStudentAssignmentsCenter(input);
  const nowValue = input.nowValue ?? Date.now();
  const canReopen = new Set(list(reopenable).map((entry) => entry.assignmentId));
  const windowOf = new Map(list(windows).map((entry) => [entry.assignmentId, entry]));
  const withTabs = (row) => {
    const window = windowOf.get(row.assignmentId) || null;
    return { ...row, window, tabs: nextTabsFor(row, { reopenable: canReopen }) };
  };
  const chipOf = (row, extra) => nextChipFor(row, { window: row.window, hideCountdowns, nowValue, waiting: waitingAnswers[row.assignmentId], ...extra });
  const drawn = (row, inTab) => ({
    ...row,
    chip: chipOf(row),
    phoneChip: chipOf(row, { dueInChip: true }),
    dueText: nextDueText(row.dueAt, { nowValue }),
    doneText: !row.isTestCycle && Number(row.questionsTotal) > 0 ? `${row.questionsDone} of ${row.questionsTotal}` : '—',
    grade: nextGradeCell(row.gradeEntry),
    action: nextActionFor(row, inTab, { passesHeld, windowOpen: windowOf.size > 0 }),
  });
  const rows = center.rows.map(withTabs);
  const inPeriod = rows.filter((row) => center.activePeriodId === ALL_PERIODS_ID || row.gradingPeriod?.id === center.activePeriodId);
  const weekly = center.activePeriodId === ALL_PERIODS_ID || center.activePeriodId === center.currentPeriodId ? weeklyPathRow(weeklyPath) : null;
  const tabs = NEXT_TAB_ORDER.map((id) => {
    const own = sortNextRows(id, inPeriod.filter((row) => row.tabs.includes(id))).map((row) => drawn(row, id));
    const entries = id === NEXT_TAB.TO_DO && weekly ? [...own, weekly] : own;
    return { id, label: NEXT_TAB_LABEL[id], entries, count: entries.length };
  });
  const activeTab = NEXT_TAB_ORDER.includes(tab) ? tab : NEXT_TAB.TO_DO;
  // A search, or a count pressed on Home, reaches past the tabs and the
  // marking period, as today; each row then keeps its own first tab's button.
  const across = center.isSearching || center.activeAttention ? center.visibleEntries.map(withTabs).map((row) => drawn(row, row.tabs[0])) : null;
  return {
    tabs,
    activeTab,
    periodOptions: center.periodOptions,
    activePeriodId: center.activePeriodId,
    totalCount: center.totalCount,
    isSearching: center.isSearching,
    attention: center.activeAttention ? center.attentionOptions.find((option) => option.id === center.activeAttention) : null,
    visibleEntries: across || tabs.find((entry) => entry.id === activeTab).entries,
  };
};

/* ------------------------------------------------------------------ One assignment */

/**
 * "Continue Classwork Q3": where the big button lands, by the number the
 * workspace shows. `address`: questionAddressFor's { section, number }.
 */
export const nextContinueLabel = (step, { address = null, sectionLabel = null } = {}) => {
  const label = step?.continueLabel || 'Continue';
  if (!address || !sectionLabel || !['Start', 'Continue'].includes(label)) return label;
  return `${label} ${sectionLabel} Q${address.number}`;
};

/** The items this student is not asked for, from the "Today" rule: they renumber a section. */
export const omittedIndicesOf = (todayEntry) => list(todayEntry?.lesson?.sections).flatMap((section) => (
  list(section.includedIndices).filter((index) => !list(section.requiredIndices).includes(index))
));

/** The header's dates: `due` ("today 3:00 PM"), `last` ("Fri, Dec 18, 11:59 PM") and `closed`. */
export const nextHeaderDates = (entry, { nowValue = Date.now() } = {}) => {
  const now = toWhenDate(nowValue) || new Date();
  const words = (value) => {
    const at = toWhenDate(value);
    if (!at) return null;
    return sameDay(at, now) ? `today ${formatWhenTime(at)}` : formatWhenDateTime(at, { now });
  };
  const due = words(entry?.dueAt);
  const last = words(entry?.lateDueAt);
  return { due, last: last && last !== due ? last : null, closed: entry?.frozen === true };
};

/** The header's chips: its due state, then how far the student is. */
export const nextHeaderChips = (entry, todayEntry = null, { nowValue = Date.now() } = {}) => {
  if (entry?.status === GRADE_STATUS.EXCUSED || todayEntry?.excused) return [chip('neutral', '—', 'Excused')];
  if (entry?.isTestCycle) return [chip('progress', '◆', todayEntry?.testCycle?.label || entry.statusLabel || 'Test')];
  const attempted = Number(entry?.overall?.attempted) || 0;
  if (entry?.frozen && todayEntry?.bucket === BUCKET.COMPLETED) return [chip('done', '✓', 'Done')];
  if (entry?.frozen) return [attempted > 0 ? chip('neutral', '—', CLOSED_WORK.label) : chip('late', '✕', 'Missing')];
  const now = toWhenDate(nowValue) || new Date();
  const due = toWhenDate(entry?.dueAt);
  const chips = [];
  if (!todayEntry?.finished && due) {
    if (due.getTime() < now.getTime()) chips.push(chip('late', '!', 'Late · still open'));
    else if (sameDay(due, now)) chips.push(chip('soon', '◷', `Due today ${formatWhenTime(due)}`));
  }
  if (todayEntry?.finished) chips.push(chip('done', '✓', 'Done'));
  else if (attempted > 0) chips.push(chip('progress', '▸', 'In progress'));
  else chips.push(todayEntry && todayEntry.actionable !== true ? chip('todo', '🔒', 'Not open yet') : chip('todo', '○', 'To do'));
  return chips;
};

const sectionChip = (section, nowValue) => {
  switch (section.state) {
    case SECTION_STATE.DONE: return { chip: chip('done', '✓', 'Done') };
    case SECTION_STATE.EXCUSED: return { chip: chip('neutral', '—', 'Excused') };
    case SECTION_STATE.RECOVERY: return { chip: chip('recovery', '↻', recoveryWords(section.recoveryState === 'locked' ? 'available' : section.recoveryState)) };
    case SECTION_STATE.CLOSED: return { chip: chip('neutral', '—', CLOSED_WORK.label) };
    case SECTION_STATE.LOCKED:
      return { chip: chip('todo', '🔒', 'Not open yet'), why: section.reason === 'prerequisite' ? 'Finish the earlier classwork first' : 'Your teacher opens it in class' };
    case SECTION_STATE.OPENS_LATER: {
      const wait = describeSectionWait(section, { nowValue }) || '';
      const words = wait.startsWith(section.label) ? wait.slice(section.label.length).trim() : wait;
      return { chip: chip('todo', '🔒', words ? words.charAt(0).toUpperCase() + words.slice(1) : 'Opens later'), why: section.role === 'dol' || section.role === 'warmup' ? 'It opens in class' : null };
    }
    default: return { chip: Number(section.attemptedCount) > 0 ? chip('progress', '▸', 'In progress') : chip('todo', '○', 'To do') };
  }
};

/**
 * The Sections table. Each row: its name, its one chip, how much is answered,
 * its score, what share of the grade it is, and what can be done.
 */
export const nextSectionRows = ({ entry, todayEntry = null, nowValue = Date.now() } = {}) => list(todayEntry?.lesson?.sections).map((section) => {
  const split = entry?.sections?.[section.role] || null;
  const share = entry?.sectionShares?.[section.role];
  const excused = section.state === SECTION_STATE.EXCUSED || split?.excused === true;
  const attempted = Number(split?.attempted ?? section.attemptedCount) || 0;
  const total = Number(split?.total ?? section.total) || 0;
  const canWork = section.state === SECTION_STATE.OPEN && section.workable === true && !entry?.closedByTeacher;
  return {
    role: section.role,
    label: section.label,
    ...sectionChip(section, nowValue),
    answeredText: excused || !total ? '—' : `${attempted} of ${total}`,
    grade: excused || !split ? { kind: 'none', text: '—' } : nextGradeCell(entry, attempted > 0 ? split.score : null),
    countsText: !excused && Number(share?.possibleWeight) > 0 && Number.isFinite(Number(share?.sharePercent)) ? `${share.sharePercent}%` : '—',
    action: canWork
      ? { kind: 'continue', label: Number(section.attemptedCount) > 0 ? 'Continue' : 'Start', questionIndex: section.firstUnfinishedIndex }
      : section.state === SECTION_STATE.RECOVERY ? { kind: 'recovery', label: 'Open Recovery' }
        : entry?.frozen && attempted > 0 ? { kind: 'answers', label: 'Review' } : null,
  };
});
