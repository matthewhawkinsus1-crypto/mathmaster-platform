/*
 * WHAT THE NEW STUDENT VIEW'S ASSIGNMENT PAGE SAYS (design screens 03 and
 * p03). The rules are studentNextWork.js's: it decides no grade and no
 * deadline of its own. Its own file because Home reads studentNextWork.js
 * before it draws, and shows no page.
 *
 * Pure: no React, no Firestore, no clock of its own.
 */
import { BUCKET } from '../../../studentDashboardModel.js';
import { SECTION_STATE, describeSectionWait } from '../lessonSections.js';
import { GRADE_STATUS } from '../studentGradeCenterModel.js';
import { CLOSED_WORK } from '../studentWords.js';
import { formatWhenDateTime, formatWhenTime, toWhenDate } from '../studentWhen.js';
import { chip, list, nextGradeCell, recoveryWords, sameDay } from './studentNextWork.js';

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
