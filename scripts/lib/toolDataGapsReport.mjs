/*
 * WHAT report-tool-data-gaps COUNTS (scripts/report-tool-data-gaps.mjs).
 *
 * A question counts when a version of it a student can be given leaves the
 * tool to use its own example (functions/shared/toolQuestionData.mjs, the list
 * the authoring checks, the student's screen and the server share). A family
 * slot is built first, and each authored variant is judged, as Pre-Flight
 * judges them (studentQuestionVersions.js).
 *
 * Counts only: no title, no id, no prompt, no person. READS two collections,
 * by a field mask. Pure but for the reads of the database it is handed.
 */
import { deliveredQuestionForGrading } from '../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { toolDataGaps } from '../../functions/shared/toolQuestionData.mjs';
import { unreadSpecFields } from '../../functions/shared/toolQuestionDataAuthoring.mjs';
import { studentQuestionVersions } from '../../src/platform/question/studentQuestionVersions.js';

export const FIELDS = Object.freeze({
  assignments: Object.freeze(['district', 'assignedClassIds', 'archived', 'sections', 'questions']),
  // A draft keeps its lesson as JSON text (incompleteAssignmentDraft.js).
  drafts: Object.freeze(['district', 'authoringDraft.canonicalJson']),
});
export const COLLECTIONS = Object.freeze({ assignments: 'assignments', drafts: 'assignmentAuthoringDrafts' });
export const DEFAULT_PAGE_SIZE = 100;
export const NO_DISTRICT = '(no district on the record)';

const list = (value) => (Array.isArray(value) ? value : []);
const storedQuestions = (lesson) => {
  const inSections = list(lesson?.sections).flatMap((section) => list(section?.questions));
  // A record that holds both keeps its flat list as a copy of its sections.
  return inSections.length ? inSections : list(lesson?.questions);
};

/** The lesson a stored record holds, or null for a draft whose saved text cannot be read. */
const lessonOf = (kind, record) => {
  if (kind !== 'drafts') return record;
  try {
    const lesson = JSON.parse(record.authoringDraft.canonicalJson);
    return lesson && typeof lesson === 'object' ? lesson : null;
  } catch {
    return null;
  }
};

/** One stored question: the tool and fields left to the example, whether a data field goes unread, or that it could not be built. */
export const questionToolData = (question) => {
  const gaps = new Set();
  let unread = false;
  let versions;
  try {
    const built = studentQuestionVersions(question);
    if (built.error) return { gaps: [], unread: false, unbuilt: true };
    versions = built.versions;
  } catch {
    return { gaps: [], unread: false, unbuilt: true };
  }
  versions.forEach(({ question: version }) => {
    const delivered = deliveredQuestionForGrading(version);
    const tool = String(delivered?.toolId || delivered?.type || '');
    toolDataGaps(delivered).forEach((gap) => gaps.add(`${tool}: ${gap.field.replace(/\[\d+\]/g, '[]')} ${gap.problem}`));
    if (unreadSpecFields(delivered).length) unread = true;
  });
  return { gaps: [...gaps], unread, unbuilt: false };
};

const emptyTally = () => ({ lessons: 0, unreadable: 0, questions: 0, lessonsWithGaps: 0, questionsWithGaps: 0, assignedLessonsWithGaps: 0, assignedQuestionsWithGaps: 0, questionsWithUnreadFields: 0, questionsNotBuilt: 0 });

const tallyLesson = (tally, lesson, byField) => {
  tally.lessons += 1;
  if (!lesson) {
    tally.unreadable += 1;
    return;
  }
  let withGaps = 0;
  storedQuestions(lesson).forEach((question) => {
    // Kept for history and never delivered.
    if (!question || question.teacherExcluded === true) return;
    tally.questions += 1;
    const { gaps, unread, unbuilt } = questionToolData(question);
    if (unbuilt) tally.questionsNotBuilt += 1;
    if (unread) tally.questionsWithUnreadFields += 1;
    if (!gaps.length) return;
    withGaps += 1;
    gaps.forEach((gap) => byField.set(gap, (byField.get(gap) || 0) + 1));
  });
  if (!withGaps) return;
  tally.lessonsWithGaps += 1;
  tally.questionsWithGaps += withGaps;
  if (list(lesson.assignedClassIds).length && lesson.archived !== true) {
    tally.assignedLessonsWithGaps += 1;
    tally.assignedQuestionsWithGaps += withGaps;
  }
};

async function* pagedDocuments(query, pageSize) {
  let last = null;
  for (;;) {
    let page = query.limit(pageSize);
    if (last) page = page.startAfter(last);
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await page.get();
    yield* snapshot.docs;
    if (snapshot.docs.length < pageSize) return;
    last = snapshot.docs[snapshot.docs.length - 1];
  }
}

/** Reads the two collections. `{ districts: { [district]: { assignments, drafts } }, byField }` */
export const gatherToolDataGaps = async ({ db, documentIdField = '__name__', pageSize = DEFAULT_PAGE_SIZE }) => {
  const districts = {};
  const byField = new Map();
  for (const [kind, name] of Object.entries(COLLECTIONS)) {
    const query = db.collection(name).orderBy(documentIdField).select(...FIELDS[kind]);
    // eslint-disable-next-line no-await-in-loop
    for await (const doc of pagedDocuments(query, pageSize)) {
      const record = doc.data() || {};
      const district = typeof record.district === 'string' && record.district ? record.district : NO_DISTRICT;
      districts[district] ??= { assignments: emptyTally(), drafts: emptyTally() };
      tallyLesson(districts[district][kind], lessonOf(kind, record), byField);
    }
  }
  return { districts, byField: Object.fromEntries([...byField].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1))) };
};

const line = (label, value) => `  ${label.padEnd(66)} ${value}`;
const kindLines = (kind, tally) => [
  line(`${kind} read`, tally.lessons),
  line('  questions read', tally.questions),
  line(`  ${kind} with a question that would show the tool's example`, tally.lessonsWithGaps),
  line('  such questions', tally.questionsWithGaps),
  ...(kind === 'lessons' ? [
    line('  of those lessons, assigned to a class and not archived', tally.assignedLessonsWithGaps),
    line('  such questions in them', tally.assignedQuestionsWithGaps),
  ] : [line('  drafts whose saved lesson could not be read, so not judged', tally.unreadable)]),
  line('  questions with a data field no tool reads', tally.questionsWithUnreadFields),
  line('  questions that could not be built, so not judged', tally.questionsNotBuilt),
];

export const countLines = ({ districts, byField }) => [
  ...Object.keys(districts).sort().flatMap((district) => [
    `District: ${district}`,
    ...kindLines('lessons', districts[district].assignments),
    ...kindLines('authoring drafts', districts[district].drafts),
    '',
  ]),
  ...(Object.keys(districts).length ? [] : ['No stored lesson was found.', '']),
  'What is missing, over every district (tool: field, and how many questions):',
  ...(Object.keys(byField).length ? Object.entries(byField).map(([field, count]) => line(field, count)) : ['  nothing']),
];
