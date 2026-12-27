/*
 * EVERY WRITE OF ANSWER KEYS READS THEM AGAINST THEIR BOX'S FORM (answerForm,
 * the owner's Q51 and Q52; the lanes lead's audit of the combined cut).
 *
 * Pre-Flight reads a key against its box's form only once the rule is in
 * (src/platform/grading/gradingContract.js), and the rule is on no first-load
 * path. So every path that saves teacher keys without the Pre-Flight screen's
 * gate loads it first, through ensurePreflightAnswerForms: the Question
 * Editor's Save, Create, the setup update, a Teacher Question Review repair
 * and a Full Assignment Audit repair. A rule that will not load refuses the
 * write with PREFLIGHT_ANSWER_FORMS_SAVE_FAILED; an assignment with no box
 * that asks for a form loads nothing and saves as before.
 *
 * The Question Editor's Save runs as written, loaded through Vite as the
 * bundler loads it, with Firebase replaced by a recorder and the real
 * authoring kit; each Vite server is a fresh module state, so the rule starts
 * out not loaded. The second server's rule never loads.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalV5PersistencePatch, getStoredAssignmentQuestions } from '../../src/platform/contract/storedAssignmentV5.js';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const recorder = path.join(here, 'helpers/recordingWritesFirebase.mjs');
const lessonText = (name) => readFileSync(new URL(`../../teacher-import-jsons/algebra2-honors-radicals/${name}.json`, import.meta.url), 'utf8');
const FORMED = lessonText('L1_nth_Roots');
// One key outside its box's form: `5+1-9i` where `2i` was (complexStandardForm).
const OUT_OF_FORM = FORMED.replace('"answer": "2i",', '"answer": "5+1-9i",');
const UNFORMED = lessonText('L2_Operations_with_Radical_Expressions');

const startServer = async (extraAliases = []) => {
  const { createServer } = await import('vite');
  const server = await createServer({
    configFile: false,
    root: repo,
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, include: [] },
    resolve: {
      alias: [
        ...extraAliases,
        { find: /^firebase\/.*$/, replacement: recorder },
        { find: /^.*\/firebase(?:App)?(?:\.js)?$/, replacement: recorder },
      ],
    },
  });
  return {
    server,
    recording: await server.ssrLoadModule(recorder),
    actionsModule: await server.ssrLoadModule('/src/app/teacher/workspaceAssignmentActions.js'),
    kit: await server.ssrLoadModule('/src/app/teacher/teacherAuthoringKit.js'),
    contract: await server.ssrLoadModule('/src/platform/grading/gradingContract.js'),
  };
};

let loads;
let fails;
before(async () => {
  loads = await startServer();
  fails = await startServer([{ find: /^.*\/answerFormGrading\.mjs$/, replacement: path.join(here, 'helpers/failingAnswerFormGrading.mjs') }]);
});
after(async () => {
  await loads?.server.close();
  await fails?.server.close();
});

/** A stored Library assignment: a lesson compiled (by this process, whose rule is never in) and stored. */
const stored = (text, id) => {
  const compiled = compileTeacherImport(text);
  assert.equal(compiled.model.isValid, true, compiled.model.errors.join('\n'));
  const patch = canonicalV5PersistencePatch(compiled.model.assignmentV5);
  return { ...patch, id, title: patch.title || 'Lesson', assignedClassIds: [], assignedClassPeriods: [] };
};

/** The Question Editor's Save on `assignment`, its questions as stored. */
const save = async ({ recording, actionsModule, kit }, assignment) => {
  const actions = actionsModule.createAssignmentActions({
    authoringKit: async () => kit,
    requireAuthoringKit: () => kit,
    fetchAssignments: async () => [],
    toastSuccess: () => {},
    toastError: () => {},
    toastInfo: () => {},
    toastWarning: () => {},
    setQuestionEditorAssignment: () => {},
    questionEditorAssignment: assignment,
    user: { uid: 'teacher-uid', email: 'teacher@example.test' },
    assignments: [assignment],
    allStudents: [],
    classes: [],
  });
  const before_ = recording.updated.length;
  try {
    await actions.saveQuestionEditor({ title: assignment.title, questions: getStoredAssignmentQuestions(assignment) });
  } finally {
    // Every write this Save made, so a refused one shows it wrote nothing.
    save.writes = recording.updated.slice(before_);
  }
};

test('the Question Editor\'s Save, the rule not yet in: a key outside its box\'s form is refused, and nothing is written', async () => {
  assert.equal(loads.contract.preflightAnswerFormsLoaded(), false, 'the rule is not loaded before the call');
  await assert.rejects(
    save(loads, stored(OUT_OF_FORM, 'out-of-form')),
    (error) => /^These question edits cannot be saved until MathMaster’s assignment checks are clean:\n/.test(error.message)
      && /but its key "5\+1-9i" is not written that way\./.test(error.message),
  );
  assert.deepEqual(save.writes, []);
  assert.equal(loads.contract.preflightAnswerFormsLoaded(), true, 'Save loaded the rule');
});

test('the Question Editor\'s Save with every key in its form goes through', async () => {
  await save(loads, stored(FORMED, 'formed'));
  assert.equal(save.writes.length, 1);
  assert.equal(save.writes[0].path, 'assignments/formed');
});

test('an assignment with no box that asks for a form: Save asks for no rule and goes through, as before, even where the rule cannot load', async () => {
  globalThis.__answerFormLoadAttempts = 0;
  assert.equal(fails.contract.preflightAnswerFormsLoaded(), false);
  await save(fails, stored(UNFORMED, 'unformed'));
  assert.equal(save.writes.length, 1);
  assert.equal(save.writes[0].path, 'assignments/unformed');
  assert.equal(globalThis.__answerFormLoadAttempts, 0, 'no import was requested');
  assert.equal(fails.contract.preflightAnswerFormsLoaded(), false);
});

test('the rule will not load: Save refuses with a plain message and writes nothing', async () => {
  globalThis.__answerFormLoadAttempts = 0;
  await assert.rejects(save(fails, stored(FORMED, 'formed-offline')), (error) => {
    assert.equal(error.message, 'Nothing was saved: MathMaster could not load the check for answer keys written in a set form. Try saving again.');
    assert.equal(error.message, fails.contract.PREFLIGHT_ANSWER_FORMS_SAVE_FAILED);
    return true;
  });
  assert.deepEqual(save.writes, []);
  assert.ok(globalThis.__answerFormLoadAttempts >= 1, 'the rule was asked for');
  assert.equal(fails.contract.preflightAnswerFormsLoaded(), false);
});

test('ensurePreflightAnswerForms and answerFormKeyErrors: what the repair paths call', async () => {
  const { contract } = loads;
  const box = (answer, answerForm = 'fraction') => ({ questionId: 'q-1', type: 'multiAnswer', prompt: 'Give it.', answerFields: [{ id: 'f', label: 'Answer', answer, answerForm }] });
  assert.equal(await contract.ensurePreflightAnswerForms([box('1/2')]), true);
  assert.equal(await contract.ensurePreflightAnswerForms([{ ...box('0.5'), answerFields: [{ id: 'f', label: 'Answer', answer: '0.5' }] }]), false);
  assert.deepEqual(contract.answerFormKeyErrors([box('1/2')]), []);
  const [error, ...rest] = contract.answerFormKeyErrors([box('0.5')]);
  assert.deepEqual(rest, []);
  assert.match(error, /^Question q-1 .*asks for a fraction \(answerForm "fraction"\), but its key "0\.5" is not written that way\.$/);
  // Before the rule is in there is nothing to read (the server whose rule never loads).
  assert.deepEqual(fails.contract.answerFormKeyErrors([box('0.5')]), []);
  await assert.rejects(fails.contract.ensurePreflightAnswerForms([box('0.5')]), { message: fails.contract.PREFLIGHT_ANSWER_FORMS_SAVE_FAILED });
  // The repair screen's loader is the same call (questionRepairImport.js).
  const repairImport = await fails.server.ssrLoadModule('/src/platform/preflight/questionRepairImport.js');
  await assert.rejects(repairImport.loadRepairAnswerForms({ parsed: [box('0.5')] }), { message: fails.contract.PREFLIGHT_ANSWER_FORMS_SAVE_FAILED });
  const loadedRepairImport = await loads.server.ssrLoadModule('/src/platform/preflight/questionRepairImport.js');
  assert.equal(await loadedRepairImport.loadRepairAnswerForms({ parsed: [box('1/2')] }), true);
});

test('Create, the setup update and the two repair paths load the rule before they judge or send teacher keys', () => {
  const read = (file) => readFileSync(path.join(repo, file), 'utf8');
  const actions = read('src/app/teacher/workspaceAssignmentActions.js');
  assert.match(actions, /await ensurePreflightAnswerForms\(candidateV5\);\n\s+const model = buildAssignmentV5PreflightModel\(candidateV5, \{ modelNamesRequired \}\);\n\s+if \(!model\.isValid\) \{\n\s+throw new Error\(`These question edits/);
  assert.match(actions, /await ensurePreflightAnswerForms\(reviewedCandidate\);\n\s+const finalPreflight = buildAssignmentV5PreflightModel\(reviewedCandidate, \{ modelNamesRequired: assignmentPreflight\?\.authoredNow === true \}\);/);
  assert.match(actions, /await ensurePreflightAnswerForms\(assignmentV5\);\n\s+const model = buildAssignmentV5PreflightModel\(assignmentV5\);\n\s+if \(!model\.isValid\) \{\n\s+throw new Error\(`This setup cannot be saved/);
  const review = read('src/components/teacher/TeacherQuestionReviewPanel.jsx');
  assert.match(review, /await loadRepairAnswerForms\(\{ assignmentV5, parsed \}\);\n\s+const staged = stageBatchQuestionRepairImport\(/);
  assert.match(read('src/platform/preflight/questionRepairImport.js'), /export const loadRepairAnswerForms = \(value\) => ensurePreflightAnswerForms\(value\);/);
  const audit = read('src/components/teacher/FullAssignmentAudit.jsx');
  assert.match(audit, /await ensurePreflightAnswerForms\(questions\);\n\s+const problems = answerFormKeyErrors\(questions\);\n\s+if \(problems\.length\) throw new Error/);
  assert.match(audit, /const commit = async \(\) => \{\n\s+try \{\n\s+await refuseKeysOutsideTheirForm\(\);\n\s+const result = await teacherAdmin\.commitFullAssignmentRepair/);
  assert.match(audit, /setCreatingVersion\(true\);\n\s+try \{\n\s+await refuseKeysOutsideTheirForm\(\);\n\s+const result = await teacherAdmin\.createAssignmentContentVersion/);
});
