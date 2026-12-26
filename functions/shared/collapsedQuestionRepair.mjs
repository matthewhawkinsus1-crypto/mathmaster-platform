/*
 * A QUESTION SAVED COLLAPSED, AND WHAT PUTS IT RIGHT — ONE DEFINITION.
 *
 * A composed function-graph question (a workflow of two or more steps) could
 * be saved back as the plain free-plot form: no workflow, the student choosing
 * x, the line y = x. The repair puts the intact question back from a source
 * that still has it, and empties each student's record on that question,
 * because an attempt made against the collapsed form, carried into the
 * restored one, would leave it impossible to answer.
 *
 * The server does the repair (repairCollapsedQuestions) and decides for itself
 * which questions are collapsed; the browser's preflight
 * (src/platform/assignments/libraryAssignmentReuse.js) reads the same test
 * from here, so the two cannot come to differ.
 *
 * Pure: no Firestore. Shared by Cloud Functions and the browser.
 */
import { emptyQuestionRecord } from './attemptPolicy.mjs';

const clean = (value) => String(value ?? '').trim();
const isObject = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const sameJson = (left, right) => JSON.stringify(left ?? null) === JSON.stringify(right ?? null);

/**
 * Is `targetQuestion` the collapsed form of `sourceQuestion`? Kept narrow, so a
 * teacher's deliberate rewrite is never "repaired" merely because another
 * lesson's question shares its id.
 */
export const isCollapsedWorkflowCopy = (targetQuestion = {}, sourceQuestion = {}) => {
  if (!isObject(targetQuestion) || !isObject(sourceQuestion)) return false;
  const targetId = clean(targetQuestion.questionId);
  const sourceId = clean(sourceQuestion.questionId);
  if (!targetId || targetId !== sourceId) return false;
  if (!Array.isArray(sourceQuestion.workflow) || sourceQuestion.workflow.length < 2) return false;
  if (Array.isArray(targetQuestion.workflow) && targetQuestion.workflow.length > 0) return false;
  if (!sameJson(targetQuestion.studentActions || [], sourceQuestion.studentActions || [])) return false;
  if (clean(targetQuestion.prompt) !== clean(sourceQuestion.prompt)) return false;

  // This is the exact V5 self-round-trip failure that used to collapse a
  // composed function workflow into the legacy free-plot renderer.
  return targetQuestion.type === 'functionGraph'
    && sourceQuestion.type === 'functionGraph'
    && targetQuestion.studentChoosesX === true
    && isObject(targetQuestion.functionSpec)
    && clean(targetQuestion.functionSpec.type).toLowerCase() === 'linear'
    && Number(targetQuestion.functionSpec.m) === 1
    && Number(targetQuestion.functionSpec.b) === 0;
};

/**
 * A stored version 5 lesson's questions in the order a student's records are
 * numbered, each with where it is stored and the role and section it reads
 * with (as src/platform/contract/assignmentSchemaV5.js flattenV5Sections).
 */
export const storedLessonQuestions = (lesson) => {
  if (!isObject(lesson) || Number(lesson.schemaVersion) !== 5 || !Array.isArray(lesson.sections)) return [];
  const out = [];
  lesson.sections.forEach((section, sectionIndex) => {
    (Array.isArray(section?.questions) ? section.questions : []).forEach((question, questionIndex) => {
      out.push({
        index: out.length,
        sectionIndex,
        questionIndex,
        question: {
          ...question,
          activityRole: question?.activityRole || section.role || 'classwork',
          sectionId: section.id,
          sectionTitle: section.title,
        },
      });
    });
  });
  return out;
};

/**
 * Every collapsed question of `lesson` that `source` still has intact, with the
 * question that goes in its place: the source's, keeping the five things that
 * belong to the lesson already given to students (its id, role, section and
 * whether the teacher excluded it).
 */
export const collapsedQuestionRepairs = (lesson, source) => {
  const sourceById = new Map(storedLessonQuestions(source).map((entry) => [clean(entry.question?.questionId), entry.question]));
  return storedLessonQuestions(lesson).flatMap((entry) => {
    const target = entry.question;
    const sourceQuestion = sourceById.get(clean(target?.questionId));
    if (!isCollapsedWorkflowCopy(target, sourceQuestion)) return [];
    return [{
      index: entry.index,
      sectionIndex: entry.sectionIndex,
      questionIndex: entry.questionIndex,
      questionId: clean(target.questionId),
      // No key is left undefined (a section with no title): the question is stored as it is here.
      question: Object.fromEntries(Object.entries({
        ...sourceQuestion,
        questionId: target.questionId,
        activityRole: target.activityRole,
        sectionId: target.sectionId,
        sectionTitle: target.sectionTitle,
        teacherExcluded: target.teacherExcluded === true,
      }).filter(([, value]) => value !== undefined)),
    }];
  });
};

/** The lesson's sections with each repair in its place; every other question and field as stored. */
export const lessonWithRepairs = (lesson, repairs = []) => {
  const at = new Map(repairs.map((repair) => [`${repair.sectionIndex}:${repair.questionIndex}`, repair.question]));
  return (Array.isArray(lesson?.sections) ? lesson.sections : []).map((section, sectionIndex) => (
    Array.isArray(section?.questions)
      ? {
        ...section,
        questions: section.questions.map((question, questionIndex) => (
          at.has(`${sectionIndex}:${questionIndex}`) ? at.get(`${sectionIndex}:${questionIndex}`) : question
        )),
      }
      : section
  ));
};

/**
 * One student's records on the lesson with the repaired questions emptied.
 * `emptied` is what was stored on those questions, by number: the copy kept
 * before anything is cleared. A question with no record has none to keep.
 */
export const emptiedRecordsOf = (tracker, indices = []) => {
  if (!tracker || typeof tracker !== 'object') return { tracker, emptied: {}, changed: false };
  // A list becomes a map by the same numbers: the storage writer (gradeEntryStorage.mjs, trackerForStorage) keeps
  // only a map, and a list handed to it would be written back as nothing at all.
  const next = Array.isArray(tracker)
    ? Object.fromEntries(tracker.map((record, index) => [index, record]).filter(([, record]) => record !== undefined && record !== null))
    : { ...tracker };
  const emptied = {};
  indices.forEach((index) => {
    if (tracker[index] !== undefined && tracker[index] !== null) emptied[index] = tracker[index];
    next[index] = emptyQuestionRecord();
  });
  return { tracker: next, emptied, changed: indices.length > 0 };
};
