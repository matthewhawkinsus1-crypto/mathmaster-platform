/*
 * A STUDENT WHO WORKED, THEN LEFT THE LESSON.
 *
 * A student's live record is deleted when they leave a lesson, so on Home and
 * in the live room one who had finished read "Not started", in red, with the
 * advice to check their device. The server keeps a short summary of each visit
 * (studentSessionSummaries), and Home already reads them. This puts the work of
 * this class beside a student with nothing open, as
 *
 *   leftRow: what classifyLiveStudent (livePresence.js) says of them instead
 *   of "Not started", with leftLesson: { assignmentTitle, answered }
 *
 * only when they answered something since the class began. Opening a lesson and
 * closing it is still "Not started", and so is work from another time of day.
 * A student with a lesson open is untouched.
 */
import { LIVE_SEVERITY } from '../../livePresence.js';

// The Warm-Up opens a few minutes before class (minutesBeforeClass), so work
// done then belongs to this class.
const BEFORE_CLASS_MS = 10 * 60 * 1000;

export const withLeftLessons = (students, sessionSummaries, classStartMs) => {
  if (!classStartMs || !sessionSummaries?.length) return students;
  const since = classStartMs - BEFORE_CLASS_MS;
  const byStudent = new Map();
  sessionSummaries.forEach((visit) => {
    if (!(Number(visit?.endedAt) >= since) || !(Number(visit.answered) > 0)) return;
    if (!byStudent.has(visit.studentId)) byStudent.set(visit.studentId, []);
    byStudent.get(visit.studentId).push(visit);
  });
  if (!byStudent.size) return students;
  return students.map((student) => {
    const visits = byStudent.get(student.id);
    if (!visits || student.liveStatus?.assignmentId) return student;
    const last = visits.reduce((latest, visit) => (Number(visit.endedAt) > Number(latest.endedAt) ? visit : latest));
    // A visit counts what was answered in it, so visits to one lesson add up.
    const answered = visits.filter((visit) => visit.assignmentId === last.assignmentId)
      .reduce((total, visit) => total + Number(visit.answered), 0);
    return {
      ...student,
      leftRow: { flags: [], severity: LIVE_SEVERITY.WATCH, headline: 'No assignment open', leftLesson: { assignmentTitle: last.assignmentTitle || '', answered } },
    };
  });
};
