/*
 * The teacher's list of answers that arrived after the close, one row per
 * student and assignment (functions/gradingFunctions.js reviewLateAnswers).
 */
export const LATE_ANSWERS_PER_REQUEST = 100;

export const groupLateAnswers = (answers = []) => {
  const rows = new Map();
  (Array.isArray(answers) ? answers : []).forEach((answer) => {
    const key = `${answer.classId}::${answer.studentId}::${answer.assignmentId}`;
    if (!rows.has(key)) {
      rows.set(key, { key, classId: answer.classId, studentId: answer.studentId, assignmentId: answer.assignmentId, receiptIds: [], questions: [], arrivedAt: null, deviceSaysAt: null, closedAt: null });
    }
    const row = rows.get(key);
    row.receiptIds.push(answer.receiptId);
    if (!row.questions.includes(answer.questionNumber)) row.questions.push(answer.questionNumber);
    // The latest of each: the least favorable reading, and the one to ask about.
    ['arrivedAt', 'deviceSaysAt', 'closedAt'].forEach((field) => { row[field] = Math.max(row[field] || 0, Number(answer[field]) || 0) || null; });
  });
  return [...rows.values()]
    .map((row) => ({ ...row, questions: row.questions.sort((left, right) => left - right) }))
    .sort((left, right) => (left.arrivedAt || 0) - (right.arrivedAt || 0));
};

export const questionsText = (questions = []) => `${questions.length === 1 ? 'Question' : 'Questions'} ${questions.join(', ')}`;

/** What happened to one row's answers, in a sentence. */
export const decisionText = ({ count, results = [] }) => {
  const total = results.length;
  const did = results.filter((result) => result.disposition === (count ? 'accepted' : 'permanently-invalid')).length;
  const settled = results.filter((result) => ['duplicate', 'superseded'].includes(result.disposition)).length;
  // Their request for that version was not counted, so the record is still on the one before.
  const otherVersion = results.filter((result) => result.reason === 'variant-superseded').length;
  const left = total - did - settled - otherVersion;
  const answers = (n) => `${n} ${n === 1 ? 'answer' : 'answers'}`;
  return [
    did ? `${answers(did)} ${count ? 'counted' : 'not counted'}.` : '',
    settled ? `${answers(settled)} changed nothing: already decided, or the student has a newer answer.` : '',
    otherVersion ? `${answers(otherVersion)} cannot be counted: for a new version of the question that is not on the student's record.` : '',
    left ? `${answers(left)} could not be decided. Try again.` : '',
  ].filter(Boolean).join(' ');
};
