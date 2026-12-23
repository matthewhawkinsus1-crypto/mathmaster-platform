/*
 * WHAT report-literal-questions-without-a-key COUNTS (SOLVELITERAL-KEEPS-ITS-KEY).
 *
 * A stored `literal` question is marked against `acceptedAnswers` alone. The
 * V5 import wrote the author's answer in `answer`, so every answer a student
 * gave was marked wrong. Counted, in every stored lesson and variant:
 *
 *   everyAnswerWrong   an answer box with no `acceptedAnswers`
 *     answerWritten      of them, those that still hold the author's `answer`
 *   formulaNotShown    an answer box with neither `formula` nor `formulaLatex`
 *
 * Not affected, and counted by themselves: a question solved on the balance
 * (marked by its algebra, not a key) and one drawn for each student (a
 * generator or a Question Family writes its own key).
 *
 * Counts only: no title, no id, no question text, no person. READS
 * `assignments`, by a field mask.
 */
import { usesLiteralWorkspace } from '../../functions/shared/runtime/literalWorkspaceRoute.mjs';
import { literalWorkspaceLooksBuildable } from '../../functions/shared/serverGrading/stepAlgebraRouting.mjs';

export const FIELDS = Object.freeze(['district', 'assignedClassIds', 'archived', 'sections', 'questions']);
export const NO_DISTRICT = '(no district on the record)';
export const DEFAULT_PAGE_SIZE = 100;

const list = (value) => (Array.isArray(value) ? value : []);
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const written = (value) => list(value).length > 0 || (!Array.isArray(value) && String(value ?? '').trim() !== '');
const storedQuestions = (lesson) => {
  const inSections = list(lesson?.sections).flatMap((section) => list(section?.questions));
  // A record that holds both keeps its flat list as a copy of its sections.
  return inSections.length ? inSections : list(lesson?.questions);
};

/** What is true of one stored question, over the question itself or every variant a student may be given in its place. */
export const literalKeyState = (question) => {
  const variants = list(question?.variants).filter(isObject);
  const versions = (variants.length ? variants.map((variant) => ({ ...question, ...variant })) : [question])
    .filter((version) => String(version?.type || '').trim() === 'literal');
  if (!versions.length) return null;
  const typed = versions.filter((version) => !(usesLiteralWorkspace(version) && literalWorkspaceLooksBuildable(version)));
  const stored = typed.filter((version) => !isObject(version.generator) && !isObject(version.questionFamily));
  const noKey = stored.filter((version) => !list(version.acceptedAnswers).length);
  return {
    onBalance: !typed.length,
    drawn: typed.length > 0 && !stored.length,
    everyAnswerWrong: noKey.length > 0,
    answerWritten: noKey.some((version) => written(version.answer)),
    formulaNotShown: stored.some((version) => !written(version.formula) && !written(version.formulaLatex)),
  };
};

const KINDS = Object.freeze(['onBalance', 'drawn', 'everyAnswerWrong', 'answerWritten', 'formulaNotShown']);
const emptyTally = () => ({ lessons: 0, literal: 0, lessonsWithNoKey: 0, assignedLessonsWithNoKey: 0, assignedWithNoKey: 0, ...Object.fromEntries(KINDS.map((kind) => [kind, 0])) });

export const tallyLesson = (tally, lesson) => {
  tally.lessons += 1;
  let noKey = 0;
  storedQuestions(lesson).forEach((question) => {
    // Kept for history and never delivered.
    const state = isObject(question) && question.teacherExcluded !== true ? literalKeyState(question) : null;
    if (!state) return;
    tally.literal += 1;
    KINDS.forEach((kind) => { if (state[kind]) tally[kind] += 1; });
    if (state.everyAnswerWrong) noKey += 1;
  });
  if (!noKey) return;
  tally.lessonsWithNoKey += 1;
  if (list(lesson.assignedClassIds).length && lesson.archived !== true) {
    tally.assignedLessonsWithNoKey += 1;
    tally.assignedWithNoKey += noKey;
  }
};

/** Reads every stored lesson, a page at a time. `{ [district]: tally }` */
export const gatherLiteralKeys = async ({ db, documentIdField = '__name__', pageSize = DEFAULT_PAGE_SIZE }) => {
  const districts = {};
  const query = db.collection('assignments').orderBy(documentIdField).select(...FIELDS);
  for (let last = null; ;) {
    // eslint-disable-next-line no-await-in-loop
    const { docs } = await (last ? query.limit(pageSize).startAfter(last) : query.limit(pageSize)).get();
    docs.forEach((doc) => {
      const lesson = doc.data() || {};
      const district = typeof lesson.district === 'string' && lesson.district ? lesson.district : NO_DISTRICT;
      tallyLesson(districts[district] ??= emptyTally(), lesson);
    });
    if (docs.length < pageSize) return districts;
    last = docs[docs.length - 1];
  }
};

const line = (label, value) => `  ${label.padEnd(66)} ${value}`;
export const countLines = (districts) => (Object.keys(districts).length ? Object.keys(districts).sort().flatMap((name) => {
  const tally = districts[name];
  return [
    `District: ${name}`,
    line('lessons read', tally.lessons),
    line('"solve for a letter" questions in them', tally.literal),
    line('WRONG: no accepted answer, so every answer is marked wrong', tally.everyAnswerWrong),
    line("  of them, the author's answer is still stored beside it", tally.answerWritten),
    line('  lessons that hold one', tally.lessonsWithNoKey),
    line('  such lessons assigned to a class and not archived', tally.assignedLessonsWithNoKey),
    line('  such questions in those', tally.assignedWithNoKey),
    line('WRONG: the formula is not shown', tally.formulaNotShown),
    line('not affected: solved on the balance', tally.onBalance),
    line('not affected: drawn for each student', tally.drawn),
    '',
  ];
}) : ['No stored lesson was found.']);
