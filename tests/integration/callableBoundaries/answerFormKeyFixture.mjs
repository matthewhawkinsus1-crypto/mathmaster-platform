/*
 * The stored lesson, the callers and the calls the answer-form key tests share
 * (answerFormKeyServer.test.mjs, answerFormKeyServerUnchanged.test.mjs).
 *
 * The stored assignment is a real lesson, compiled and stored as the app
 * stores it: Algebra II Honors Radicals L1 (nth roots), kept here as
 * answerFormKeyLesson.json (canonicalV5PersistencePatch of the compiled
 * lesson), so this emulator suite reads no lesson file (ciPlan.test.mjs). Its Question 7
 * (a2r1-p-7) has two boxes that ask for a complex number in standard form;
 * Question 14 (a2r1-p-14) has none. A Library copy (no class), so any teacher
 * may repair it, and the administrator may audit it.
 */
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const requireHere = createRequire(import.meta.url);
export { ROOT_ADMIN_EMAIL };

const LESSON = readFileSync(new URL('./answerFormKeyLesson.json', import.meta.url), 'utf8');
export const FORM_QUESTION = 'a2r1-p-7';
export const PLAIN_QUESTION = 'a2r1-p-14';

/** The lesson as stored, with `edit(questions)` applied first (to store a key that predates the rule). */
export const storedLesson = (edit = () => {}) => {
  const stored = JSON.parse(LESSON);
  edit(questionsOf(stored));
  return { ...stored, assignedClassIds: [], assignedClassPeriods: [], assignmentRevision: 1 };
};
export const questionsOf = (assignment) => assignment.sections.flatMap((section) => section.questions);
export const questionOf = (assignment, questionId) => structuredClone(questionsOf(assignment).find((question) => question.questionId === questionId));

/** The same question with its prompt reworded: no key changed. */
export const reworded = (question) => ({ ...question, prompt: `${question.prompt} (Reworded.)` });
/** Question 7 with its first form box's key set to `key`. */
export const withFormKey = (question, key) => ({
  ...question,
  answerFields: question.answerFields.map((field, index) => (index === 1 ? { ...field, answer: key } : field)),
});

/** A Full Assignment Audit's reviewed response for `assignment`, replacing `replacements`. */
export const fullAudit = (assignmentId, assignment, replacements) => ({
  repairPacketVersion: 2,
  repairScope: 'fullAssignmentAudit',
  assignmentId,
  baseRevision: Number(assignment.assignmentRevision || 1),
  auditResults: questionsOf(assignment).map((question) => ({
    questionId: question.questionId,
    classification: replacements.some((entry) => entry.questionId === question.questionId) ? 'assignmentIssue' : 'passed',
  })),
  selectedQuestionIds: replacements.map((entry) => entry.questionId),
  replacements,
});

const grade6 = () => {
  const parsed = requireHere('../../../functions/seeds/pathQuestionBank/grade6_pathQuestionBank_seed.json');
  return Array.isArray(parsed) ? parsed : parsed.documents;
};
/**
 * A Path bank question with a box asking for a fraction, its key a template
 * drawn on the issue plan's seats: the bank's own division-to-fraction
 * question, its key `{{v}}` drawn from `values`.
 */
export const formSeedItem = (id, values) => {
  const base = grade6().find((item) => item.id === 'mm_gen_6_6_2E_division-to-fraction');
  const item = JSON.parse(JSON.stringify(base).split('{{a}}').join('{{v}}').split('{{b}}').join('{{w}}'));
  return {
    ...item,
    id,
    generator: { parameters: { v: { type: 'choice', values }, w: { type: 'int', min: 2, max: 3 } } },
    responseFields: [{ ...item.responseFields[0], expected: '{{v}}' }],
  };
};
/** Two of the Grade 6 bank's own questions with no form setting. */
export const plainSeedItems = () => {
  const items = grade6();
  return items.filter((item) => !JSON.stringify(item).includes('"answerForm"')).slice(0, 2).map((item) => structuredClone(item));
};

/**
 * A value with what differs run to run replaced: the callers' uids (`names`,
 * { teacher: uid, ... }), Firestore's own ids, UUIDs, times and dates. So two runs of the same call on two trees compare byte
 * for byte.
 */
export const normalized = (value, names = {}) => JSON.parse(JSON.stringify(value, (key, entry) => {
  if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
    const keys = Object.keys(entry);
    if (keys.length === 2 && keys.includes('_seconds') && keys.includes('_nanoseconds')) return '{time}';
    if (keys.length === 2 && keys.includes('seconds') && keys.includes('nanoseconds')) return '{time}';
  }
  if (typeof entry !== 'string') return entry;
  // The callers' Auth uids, by who they are.
  const named = Object.entries(names).reduce((text, [name, uid]) => (uid ? text.split(uid).join(`{${name}}`) : text), entry);
  return named
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, '{uuid}')
    .replace(/\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z\b/g, '{iso}')
    .replace(/(^|\/)[A-Za-z0-9]{20}(?=$|\/)/g, '$1{id}');
}));
