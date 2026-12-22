/*
 * WHAT report-tool-data-gaps COUNTS (scripts/report-tool-data-gaps.mjs).
 *
 * Four counts, each of its own kind (never added together):
 *   gaps       the tool does not get the question's numbers, and shows and
 *              marks its own example, or a drawing with nothing on it
 *              (functions/shared/toolQuestionData.mjs)
 *   drawnOver  a number line drawn over the author's numbers
 *   agreed     one number left out, and the tool uses the agreed value: right
 *              or wrong only the author can say (toolDataAgreedValues.mjs)
 *   filled     a line stored with the slope 1 or intercept 0 the import writes
 *              for one left out: an upper bound
 *
 * Every version of a question a student can be given is judged. A family
 * slot is built first, and each authored variant is judged, as Pre-Flight
 * judges them (studentQuestionVersions.js).
 *
 * Counts only: no title, no id, no prompt, no person. READS two collections,
 * by a field mask. Pure but for the reads of the database it is handed.
 */
import { deliveredQuestionForGrading } from '../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { toolDataGaps } from '../../functions/shared/toolQuestionData.mjs';
import { unreadSpecFields } from '../../functions/shared/toolQuestionDataAuthoring.mjs';
import { agreedValuesUsed, drawnOverNumberLine, lineStoredAsAgreed } from './toolDataAgreedValues.mjs';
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

const withoutPlace = (field) => field.replace(/\[\d+\]/g, '[]');

/**
 * One stored question, over every version of it a student can be given: the
 * tool and fields left to the tool's own example, those left to an agreed
 * value, whether a number line is drawn over, whether a data field goes
 * unread, or that it could not be built.
 */
export const questionToolData = (question) => {
  const found = { gaps: [], agreed: [], filled: [], drawnOver: false, unread: false, unbuilt: false };
  let versions;
  try {
    const built = studentQuestionVersions(question);
    if (built.error) return { ...found, unbuilt: true };
    versions = built.versions;
  } catch {
    return { ...found, unbuilt: true };
  }
  const gaps = new Set();
  const agreed = new Set();
  const filled = new Set();
  versions.forEach(({ question: version }) => {
    const delivered = deliveredQuestionForGrading(version);
    const tool = String(delivered?.toolId || delivered?.type || '');
    const wrong = toolDataGaps(delivered);
    wrong.forEach((gap) => gaps.add(`${tool}: ${withoutPlace(gap.field)} ${gap.problem}`));
    if (unreadSpecFields(delivered).length) found.unread = true;
    // Known to be wrong: there is nothing left to look at.
    if (wrong.length) return;
    agreedValuesUsed(delivered).forEach((field) => agreed.add(`${tool}: ${withoutPlace(field)} left out`));
    lineStoredAsAgreed(delivered).forEach((field) => filled.add(`${tool}: ${field}`));
    if (drawnOverNumberLine(delivered)) found.drawnOver = true;
  });
  return { ...found, gaps: [...gaps], agreed: [...agreed], filled: [...filled] };
};

/** The four things counted, by lesson and by question, and again for what is assigned. */
const COUNTED = Object.freeze({
  gaps: ({ gaps }) => gaps.length > 0,
  drawnOver: ({ drawnOver }) => drawnOver,
  agreed: ({ agreed }) => agreed.length > 0,
  filled: ({ filled }) => filled.length > 0,
});
const emptyTally = () => ({
  lessons: 0, unreadable: 0, questions: 0, questionsWithUnreadFields: 0, questionsNotBuilt: 0,
  ...Object.fromEntries(Object.keys(COUNTED).map((name) => [name, { lessons: 0, questions: 0, assignedLessons: 0, assignedQuestions: 0 }])),
});

const tallyLesson = (tally, lesson, fields) => {
  tally.lessons += 1;
  if (!lesson) {
    tally.unreadable += 1;
    return;
  }
  const inLesson = Object.fromEntries(Object.keys(COUNTED).map((name) => [name, 0]));
  storedQuestions(lesson).forEach((question) => {
    // Kept for history and never delivered.
    if (!question || question.teacherExcluded === true) return;
    tally.questions += 1;
    const read = questionToolData(question);
    if (read.unbuilt) tally.questionsNotBuilt += 1;
    if (read.unread) tally.questionsWithUnreadFields += 1;
    Object.entries(COUNTED).forEach(([name, counts]) => { if (counts(read)) inLesson[name] += 1; });
    ['gaps', 'agreed', 'filled'].forEach((name) => read[name].forEach((field) => fields[name].set(field, (fields[name].get(field) || 0) + 1)));
  });
  const assigned = list(lesson.assignedClassIds).length > 0 && lesson.archived !== true;
  Object.entries(inLesson).forEach(([name, questions]) => {
    if (!questions) return;
    const counts = tally[name];
    counts.lessons += 1;
    counts.questions += questions;
    if (!assigned) return;
    counts.assignedLessons += 1;
    counts.assignedQuestions += questions;
  });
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

const mostFirst = (counts) => Object.fromEntries([...counts].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1)));

/** Reads the two collections. `{ districts: { [district]: { assignments, drafts } }, fields: { gaps, agreed, filled } }` */
export const gatherToolDataGaps = async ({ db, documentIdField = '__name__', pageSize = DEFAULT_PAGE_SIZE }) => {
  const districts = {};
  const fields = { gaps: new Map(), agreed: new Map(), filled: new Map() };
  for (const [kind, name] of Object.entries(COLLECTIONS)) {
    const query = db.collection(name).orderBy(documentIdField).select(...FIELDS[kind]);
    // eslint-disable-next-line no-await-in-loop
    for await (const doc of pagedDocuments(query, pageSize)) {
      const record = doc.data() || {};
      const district = typeof record.district === 'string' && record.district ? record.district : NO_DISTRICT;
      districts[district] ??= { assignments: emptyTally(), drafts: emptyTally() };
      tallyLesson(districts[district][kind], lessonOf(kind, record), fields);
    }
  }
  return { districts, fields: { gaps: mostFirst(fields.gaps), agreed: mostFirst(fields.agreed), filled: mostFirst(fields.filled) } };
};

const line = (label, value) => `  ${label.padEnd(66)} ${value}`;
const HEADINGS = Object.freeze({
  gaps: "WRONG: the tool does not get the question's numbers",
  drawnOver: "WRONG: a number line drawn over the author's numbers",
  agreed: 'LOOK AT: one number left out, and the tool uses its agreed value',
  filled: 'CANNOT TELL: a line with slope 1 or intercept 0, maybe filled in',
});
const kindLines = (kind, tally) => [
  line(`${kind} read`, tally.lessons),
  line('  questions read', tally.questions),
  ...Object.entries(HEADINGS).flatMap(([name, heading]) => [
    `    ${heading}`,
    line(`    ${kind}`, tally[name].lessons),
    line('    questions', tally[name].questions),
    ...(kind === 'lessons' ? [
      line('    lessons assigned to a class and not archived', tally[name].assignedLessons),
      line('    questions in them', tally[name].assignedQuestions),
    ] : []),
  ]),
  ...(kind === 'lessons' ? [] : [line('  drafts whose saved lesson could not be read, so not judged', tally.unreadable)]),
  line('  questions with a data field no tool reads', tally.questionsWithUnreadFields),
  line('  questions that could not be built, so not judged', tally.questionsNotBuilt),
];
const fieldLines = (counts) => (Object.keys(counts).length ? Object.entries(counts).map(([field, count]) => line(field, count)) : ['  nothing']);

export const countLines = ({ districts, fields }) => [
  ...Object.keys(districts).sort().flatMap((district) => [
    `District: ${district}`,
    ...kindLines('lessons', districts[district].assignments),
    ...kindLines('authoring drafts', districts[district].drafts),
    '',
  ]),
  ...(Object.keys(districts).length ? [] : ['No stored lesson was found.', '']),
  "Numbers the tool does not get, over every district (tool: field, and how many questions):",
  ...fieldLines(fields.gaps),
  '',
  'Left to an agreed value, over every district (tool: field, and how many questions):',
  ...fieldLines(fields.agreed),
  '',
  'Lines stored with slope 1 or intercept 0, over every district (tool: field, and how many questions):',
  ...fieldLines(fields.filled),
];
