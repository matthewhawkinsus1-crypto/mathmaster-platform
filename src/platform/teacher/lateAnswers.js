/*
 * The teacher's list of answers that arrived after the close, one row per
 * student and assignment (functions/gradingFunctions.js reviewLateAnswers).
 */
export const LATE_ANSWERS_PER_REQUEST = 100;

/**
 * Whose answers a page asks for: its students in these classes now, because an
 * answer may have arrived while its student was in another. `noClass` adds
 * the students in no teacher's class (the administrator's page). The server checks both.
 */
export const lateAnswerStudentIds = ({ students = [], classes = [], classIds = [], noClass = false } = {}) => {
  const wanted = new Set(classIds);
  const known = new Set(classes.filter((entry) => entry?.teacherOfRecord).map((entry) => entry.classId));
  return students
    .filter((student) => (student?.classId && known.has(student.classId) ? wanted.has(student.classId) : noClass || wanted.has(student?.classId)))
    .map((student) => student.id)
    .filter(Boolean)
    .sort();
};

export const groupLateAnswers = (answers = []) => {
  const rows = new Map();
  (Array.isArray(answers) ? answers : []).forEach((answer) => {
    const key = `${answer.classId}::${answer.studentId}::${answer.assignmentId}`;
    if (!rows.has(key)) {
      rows.set(key, { key, classId: answer.classId, studentId: answer.studentId, assignmentId: answer.assignmentId, receiptIds: [], questions: [], arrivedAt: null, deviceSaysAt: null, closedAt: null, assignmentTitle: '', fromAnotherClass: false });
    }
    const row = rows.get(key);
    row.receiptIds.push(answer.receiptId);
    if (!row.questions.includes(answer.questionNumber)) row.questions.push(answer.questionNumber);
    row.assignmentTitle = row.assignmentTitle || answer.assignmentTitle || '';
    row.fromAnotherClass = row.fromAnotherClass || answer.fromAnotherClass === true;
    // The latest of each: the least favorable reading, and the one to ask about.
    ['arrivedAt', 'deviceSaysAt', 'closedAt'].forEach((field) => { row[field] = Math.max(row[field] || 0, Number(answer[field]) || 0) || null; });
  });
  return [...rows.values()]
    .map((row) => ({ ...row, questions: row.questions.sort((left, right) => left - right) }))
    .sort((left, right) => (left.arrivedAt || 0) - (right.arrivedAt || 0));
};

/** The late work that waits, counted as To review lists it: one for each student and assignment. */
export const lateWorkWaiting = ({ answers = [], truncated = false } = {}) => ({ count: groupLateAnswers(answers).length, more: truncated === true });

export const questionsText = (questions = []) => `${questions.length === 1 ? 'Question' : 'Questions'} ${questions.join(', ')}`;

/** Where a student is now, when their answer did not arrive in the class they are in. */
export const movedText = (row) => (!row.classId ? "not in a teacher's class now" : row.fromAnotherClass ? 'from the class they were in before' : '');

/** What happened to one row's answers, in a sentence. */
export const decisionText = ({ count, results = [] }) => {
  const total = results.length;
  const did = results.filter((result) => result.disposition === (count ? 'accepted' : 'permanently-invalid')).length;
  const settled = results.filter((result) => ['duplicate', 'superseded'].includes(result.disposition)).length;
  // Their request for that version was not counted, so the record is still on the one before.
  const otherVersion = results.filter((result) => result.reason === 'variant-superseded').length;
  const moved = results.filter((result) => result.reason === 'student-changed-class').length;
  const left = total - did - settled - otherVersion - moved;
  const answers = (n) => `${n} ${n === 1 ? 'answer' : 'answers'}`;
  return [
    did ? `${answers(did)} ${count ? 'counted' : 'not counted'}.` : '',
    settled ? `${answers(settled)} changed nothing: already decided, or the student has a newer answer.` : '',
    otherVersion ? `${answers(otherVersion)} cannot be counted: for a new version of the question that is not on the student's record.` : '',
    moved ? `${answers(moved)} not decided: the student has changed class.` : '',
    left ? `${answers(left)} could not be decided. Try again.` : '',
  ].filter(Boolean).join(' ');
};
