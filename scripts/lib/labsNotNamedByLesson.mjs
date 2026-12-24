// LESSONS AND THEIR MODELING LABS: DO THE TWO RECORDS AGREE? Counting only.
//
// A publish writes a lab's id in two places: on the lesson's lab question and
// on the lab's private criteria (modelingLabDefinitions/{labId}, which name
// the lesson in `assignmentId`). submitModelingLab grades a lab only when the
// two agree (functions/shared/lessonNamesLab.mjs). This reads both sides and
// counts where they do not. It reads; it has no write anywhere.
//
// READS. `modelingLabDefinitions` (the field `assignmentId` only: never the
// criteria themselves) and `assignments` (the fields in LESSON_FIELDS).
// RETURNS numbers, and the ids behind each number for a private file.

import { labIdOf, lessonQuestions } from '../../functions/shared/lessonNamesLab.mjs';

export const LAB_FIELDS = Object.freeze(['assignmentId']);
export const LESSON_FIELDS = Object.freeze(['schemaVersion', 'archived', 'sections', 'questions']);
export const PAGE_SIZE = 200;

async function* pagedDocuments(query, pageSize) {
  let last = null;
  for (;;) {
    let page = query.limit(pageSize);
    if (last) page = page.startAfter(last);
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await page.get();
    for (const doc of snapshot.docs) yield doc;
    if (snapshot.docs.length < pageSize) return;
    last = snapshot.docs[snapshot.docs.length - 1];
  }
}

const text = (value) => (typeof value === 'string' ? value.trim() : '');

export const countLabsAndLessons = async ({ db, pageSize = PAGE_SIZE, documentIdField = '__name__' } = {}) => {
  // Which lesson each lab's criteria name.
  const lessonOfLab = new Map();
  for await (const doc of pagedDocuments(db.collection('modelingLabDefinitions').orderBy(documentIdField).select(...LAB_FIELDS), pageSize)) {
    lessonOfLab.set(doc.id, text(doc.data()?.assignmentId));
  }

  const totals = {
    criteriaRead: lessonOfLab.size,
    lessonsRead: 0,
    lessonsWithALabQuestion: 0,
    labQuestions: 0,
    // A lab question, by what its lab's criteria say.
    labQuestionsGradedAsBefore: 0,
    labQuestionsWithNoCriteria: 0,
    labQuestionsWhoseCriteriaNameAnotherLesson: 0,
    lessonsWithALabThatCannotBeGraded: 0,
    // Criteria, by what their lesson says.
    criteriaNamedByTheirLesson: 0,
    criteriaNotNamedByTheirLesson: 0,
    criteriaWhoseLessonIsMissing: 0,
    criteriaNamingNoLesson: 0,
  };
  const ids = { lessonsWithALabThatCannotBeGraded: [], labQuestionsWithNoCriteria: [], labQuestionsWhoseCriteriaNameAnotherLesson: [], criteriaNotNamedByTheirLesson: [], criteriaWhoseLessonIsMissing: [], criteriaNamingNoLesson: [] };

  const lessonsSeen = new Set();
  const namedBy = new Map(); // labId -> the lessons a question of which names it
  for await (const doc of pagedDocuments(db.collection('assignments').orderBy(documentIdField).select(...LESSON_FIELDS), pageSize)) {
    totals.lessonsRead += 1;
    lessonsSeen.add(doc.id);
    const labIds = lessonQuestions(doc.data() || {}).map(labIdOf).filter(Boolean);
    if (!labIds.length) continue;
    totals.lessonsWithALabQuestion += 1;
    let broken = false;
    labIds.forEach((labId) => {
      totals.labQuestions += 1;
      if (!namedBy.has(labId)) namedBy.set(labId, new Set());
      namedBy.get(labId).add(doc.id);
      if (!lessonOfLab.has(labId)) {
        totals.labQuestionsWithNoCriteria += 1; ids.labQuestionsWithNoCriteria.push({ lessonId: doc.id, labId }); broken = true;
      } else if (lessonOfLab.get(labId) !== doc.id) {
        totals.labQuestionsWhoseCriteriaNameAnotherLesson += 1; ids.labQuestionsWhoseCriteriaNameAnotherLesson.push({ lessonId: doc.id, labId, criteriaName: lessonOfLab.get(labId) }); broken = true;
      } else totals.labQuestionsGradedAsBefore += 1;
    });
    if (broken) { totals.lessonsWithALabThatCannotBeGraded += 1; ids.lessonsWithALabThatCannotBeGraded.push(doc.id); }
  }

  [...lessonOfLab].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).forEach(([labId, lessonId]) => {
    if (!lessonId) { totals.criteriaNamingNoLesson += 1; ids.criteriaNamingNoLesson.push(labId); return; }
    if (!lessonsSeen.has(lessonId)) { totals.criteriaWhoseLessonIsMissing += 1; ids.criteriaWhoseLessonIsMissing.push({ labId, lessonId }); return; }
    if (namedBy.get(labId)?.has(lessonId)) { totals.criteriaNamedByTheirLesson += 1; return; }
    totals.criteriaNotNamedByTheirLesson += 1; ids.criteriaNotNamedByTheirLesson.push({ labId, lessonId });
  });
  return { tool: 'count-labs-not-named-by-lesson', readOnly: true, totals, ids };
};

/** The lines printed: numbers only, never an id. */
export const countLines = ({ totals }) => [
  `${totals.lessonsRead} lesson(s) read; ${totals.lessonsWithALabQuestion} have a modeling lab question (${totals.labQuestions} lab question(s) in all).`,
  `${totals.labQuestionsGradedAsBefore} lab question(s) agree with their criteria: graded as before.`,
  `${totals.labQuestionsWithNoCriteria} lab question(s) name a lab with no criteria on record, and ${totals.labQuestionsWhoseCriteriaNameAnotherLesson} name a lab whose criteria name another lesson: these are refused today already (${totals.lessonsWithALabThatCannotBeGraded} lesson(s)).`,
  `${totals.criteriaRead} criteria record(s) read; ${totals.criteriaNamedByTheirLesson} are named by a question of their lesson.`,
  `${totals.criteriaNotNamedByTheirLesson} criteria record(s) name a lesson none of whose questions names them: the only records the new refusal applies to. No lesson of its own sends a student to one.`,
  `${totals.criteriaWhoseLessonIsMissing} criteria record(s) name a lesson that is not there, and ${totals.criteriaNamingNoLesson} name none: refused today already.`,
];
