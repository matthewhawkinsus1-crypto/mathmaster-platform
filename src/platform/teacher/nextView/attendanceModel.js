/*
 * CLASS → ATTENDANCE, IN ONE VOCABULARY
 * (docs/plans/2026-12-07-teacher-view-redesign.md, sections 2 and 3.3, and
 * question 5: "Yes, in the new view only; stored marks do not change").
 *
 * A teacher says Present, Late or Absent. Whether an absence is excused is a
 * detail of Absent, and it can be not said yet. What is stored is what the
 * classic screens store, mark for mark:
 *
 *   Present                    present
 *   Late                       late
 *   Absent, not said           absent   (what Live Class's own Absent stores;
 *                                       it never costs points: absencePolicy.js)
 *   Absent, excused            excused
 *   Absent, not excused        unexcused
 */
import { ATTENDANCE_HISTORY_MARK } from '../../attendance/attendanceHistory.js';

export const DAY_MARK = Object.freeze({ PRESENT: 'present', LATE: 'late', ABSENT: 'absent' });
export const DAY_MARKS = Object.freeze([[DAY_MARK.PRESENT, 'Present'], [DAY_MARK.LATE, 'Late'], [DAY_MARK.ABSENT, 'Absent']]);

const ABSENCES = [ATTENDANCE_HISTORY_MARK.EXCUSED, ATTENDANCE_HISTORY_MARK.UNEXCUSED, ATTENDANCE_HISTORY_MARK.ABSENT_UNCLASSIFIED];
const list = (value) => (Array.isArray(value) ? value : []);

/** The mark in a teacher's words: { mark, excused, words }. `excused` is true, false, or null (not said, or not absent). */
export const dayMarkOf = (storedMark) => {
  if (ABSENCES.includes(storedMark)) {
    const excused = storedMark === ATTENDANCE_HISTORY_MARK.EXCUSED ? true : storedMark === ATTENDANCE_HISTORY_MARK.UNEXCUSED ? false : null;
    return { mark: DAY_MARK.ABSENT, excused, words: excused === true ? 'Absent, excused' : excused === false ? 'Absent, not excused' : 'Absent' };
  }
  if (storedMark === ATTENDANCE_HISTORY_MARK.LATE) return { mark: DAY_MARK.LATE, excused: null, words: 'Late' };
  if (storedMark === ATTENDANCE_HISTORY_MARK.PRESENT) return { mark: DAY_MARK.PRESENT, excused: null, words: 'Present' };
  return { mark: null, excused: null, words: 'Not marked' };
};

/** What is stored for a mark a teacher chose. */
export const storedMarkFor = (mark, excused = null) => {
  if (mark === DAY_MARK.ABSENT) {
    if (excused === true) return ATTENDANCE_HISTORY_MARK.EXCUSED;
    return excused === false ? ATTENDANCE_HISTORY_MARK.UNEXCUSED : ATTENDANCE_HISTORY_MARK.ABSENT_UNCLASSIFIED;
  }
  if (mark === DAY_MARK.LATE) return ATTENDANCE_HISTORY_MARK.LATE;
  if (mark === DAY_MARK.PRESENT) return ATTENDANCE_HISTORY_MARK.PRESENT;
  throw new Error(`No such attendance mark: ${mark}`);
};

/** How many of the roster are present, late, absent and not marked. */
export const dayCounts = (studentIds = [], effectiveByStudentId = {}) => {
  const counts = { present: 0, late: 0, absent: 0, unmarked: 0 };
  list(studentIds).forEach((id) => { counts[dayMarkOf(effectiveByStudentId[id]?.mark).mark || 'unmarked'] += 1; });
  return counts;
};
