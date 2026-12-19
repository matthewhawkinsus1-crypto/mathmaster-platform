// SECURE TEST ITEM ANALYSIS: the facts of a released Test, by item and by TEKS.
//
// docs/plans/2026-12-17-recommendations-from-student-data.md (on the spine),
// section 8.1 item 7 and section 10: the first slice of recommendations.
// No suggestion, no AI and no new capture: the answers a secure Test already
// stores, counted. getTestItemAnalysis (functions/testCycleFunctions.js) reads
// the sessions of the caller's own classes and hands them here.
//
// WHAT IS COUNTED. Only a session of this Test's stage (test or retest) that
// is finished AND whose results the teacher has released: an unreleased
// session counts nowhere, it is only said how many there are. A question the
// student left blank is unanswered, not wrong; one with no grade yet (a mark
// still to come) is ungraded, neither right nor wrong.
//
// THE MINIMUMS (the page, section 6). A share correct is shown only when at
// least MIN_ANSWERED students answered (fewer: the counts, and no share). The
// most common wrong answer is not part of this slice (the page names "the
// most common mistake per TEKS where tagged" for a later one, and no Test
// stores a tag yet), so no answer a student typed is returned, and nothing
// here names a student: no id, no name, no row per student.
//
// Pure, like the rest of functions/shared.

export const MIN_ANSWERED = 8;
// How the sessions are read (getTestItemAnalysis): a class at a time, in pages
// of SESSION_PAGE. A class with more than MAX_SESSIONS_PER_CLASS sessions of
// this Test is "too many to count": named, and none of its sessions counted,
// never a number cut short.
export const SESSION_PAGE = 500;
export const MAX_SESSIONS_PER_CLASS = 2000;
export const ANALYSIS_STAGES = Object.freeze(['test', 'retest']);

const clean = (value) => String(value ?? '').trim();
const share = (correct, answered) => (answered >= MIN_ANSWERED ? Math.round((100 * correct) / answered) : null);

/** Is this session one the analysis counts: this Test, this stage, finished and released? */
export const countedSession = (session, { assignmentId, stage, terminalStates }) => Boolean(session)
  && clean(session.courseTest?.assignmentId) === clean(assignmentId)
  && clean(session.courseTest?.cycleStage) === stage
  && terminalStates.has(session.status)
  && session.feedbackReleased === true;

/**
 * sessions: examSessions of the caller's own classes (already scoped by the
 * caller). questions: testCycleQuestionList(blueprint), for each item's number
 * and label. terminalStates: secureExam.TERMINAL_STATES. classNames: the
 * caller's own classes' names by id, as their class records hold them.
 * tooManyToCount: the ids of classes past MAX_SESSIONS_PER_CLASS, whose
 * sessions are not in `sessions`; the answer names them.
 */
export function analyseReleasedTest({ sessions = [], assignmentId, stage, questions = [], terminalStates, classNames = {}, tooManyToCount = [] }) {
  if (!ANALYSIS_STAGES.includes(stage)) throw new Error(`Unknown stage "${stage}".`);
  const ofThisStage = sessions.filter((session) => clean(session?.courseTest?.assignmentId) === clean(assignmentId)
    && clean(session?.courseTest?.cycleStage) === stage);
  const counted = ofThisStage.filter((session) => countedSession(session, { assignmentId, stage, terminalStates }));
  const notYetReleased = ofThisStage.length - counted.length;
  const notCounted = [...new Set(tooManyToCount.map(clean))].filter(Boolean).sort()
    .map((classId) => ({ classId, name: clean(classNames[classId]) || null }));
  const tooMany = notCounted.length ? { tooManyToCount: notCounted } : {};
  if (!counted.length) return { released: false, stage, students: 0, notYetReleased, ...tooMany };

  const listed = new Map(questions.map((question) => [clean(question.slotId), question]));
  const items = new Map();
  const teks = new Map();
  const classes = new Map();
  const teksStudents = new Map();
  counted.forEach((session) => {
    const classId = clean(session.classId);
    const entry = classes.get(classId) || { classId, name: clean(classNames[classId]) || null, students: 0 };
    entry.students += 1;
    classes.set(classId, entry);
    const teksAnswered = new Set();
    Object.values(session.responses || {}).forEach((response) => {
      if (!response) return;
      // By its place on the Test (slot), never by its bank question: a secure
      // item's bank id is not the teacher's to see.
      const key = clean(response.slotId);
      if (!key) return;
      const listedQuestion = listed.get(clean(response.slotId));
      const item = items.get(key) || {
        item: key,
        number: listedQuestion?.number ?? null,
        label: clean(listedQuestion?.label) || null,
        teks: new Set(listedQuestion?.alignmentKey ? [clean(listedQuestion.alignmentKey)] : []),
        answered: 0,
        correct: 0,
        unanswered: 0,
        ungraded: 0,
      };
      const responseTeks = [...new Set([clean(listedQuestion?.alignmentKey), ...(response.alignmentKeys || []).map(clean)].filter(Boolean))];
      responseTeks.forEach((teksKey) => item.teks.add(teksKey));
      const blank = response.unanswered === true;
      const graded = typeof response.grading?.isCorrect === 'boolean';
      if (blank) item.unanswered += 1;
      else if (!graded) item.ungraded += 1;
      else {
        item.answered += 1;
        if (response.grading.isCorrect === true) item.correct += 1;
        responseTeks.forEach((teksKey) => teksAnswered.add(teksKey));
      }
      items.set(key, item);
    });
    teksAnswered.forEach((teksKey) => teksStudents.set(teksKey, (teksStudents.get(teksKey) || 0) + 1));
  });
  // By TEKS: every response to an item aligned to it. Its share needs as many
  // STUDENTS as an item's does, not as many responses (two items answered by
  // four students are eight responses from four students).
  items.forEach((item) => item.teks.forEach((teksKey) => {
    const entry = teks.get(teksKey) || { teks: teksKey, items: 0, answered: 0, correct: 0, unanswered: 0, ungraded: 0 };
    entry.items += 1;
    entry.answered += item.answered;
    entry.correct += item.correct;
    entry.unanswered += item.unanswered;
    entry.ungraded += item.ungraded;
    teks.set(teksKey, entry);
  }));
  const byNumber = (left, right) => (left.number ?? Infinity) - (right.number ?? Infinity) || left.item.localeCompare(right.item);
  return {
    released: true,
    stage,
    students: counted.length,
    notYetReleased,
    minimumAnswered: MIN_ANSWERED,
    ...tooMany,
    classes: [...classes.values()].sort((left, right) => left.classId.localeCompare(right.classId)),
    items: [...items.values()].sort(byNumber).map((item) => ({
      item: item.item,
      number: item.number,
      label: item.label,
      teks: [...item.teks].sort(),
      answered: item.answered,
      correct: item.correct,
      unanswered: item.unanswered,
      ungraded: item.ungraded,
      percentCorrect: share(item.correct, item.answered),
    })),
    teks: [...teks.values()].sort((left, right) => left.teks.localeCompare(right.teks)).map((entry) => ({
      ...entry,
      studentsAnswered: teksStudents.get(entry.teks) || 0,
      percentCorrect: (teksStudents.get(entry.teks) || 0) >= MIN_ANSWERED ? Math.round((100 * entry.correct) / entry.answered) : null,
    })),
  };
}
