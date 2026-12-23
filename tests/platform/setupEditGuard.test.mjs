// REVIEW / EDIT SETUP CANNOT CHANGE WHAT STUDENT WORK STANDS ON (audit eight,
// "Found on main"). The guard read grades off the Assignments tab's roster,
// which carries none, so it never refused anything; and when a save was
// refused, the screen said nothing. Driven in the real app by
// tests/browser/teacherWorkflow/setupGuardJourneys.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { heldSetupChanges, lessonHasStudentWork, setupCheckFailedMessage, setupHeldMessage } from '../../src/platform/preflight/setupEditGuard.js';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { canonicalV5PersistencePatch, getStoredSectionVariantModes, storedAssignmentToV5 } from '../../src/platform/contract/storedAssignmentV5.js';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { prepareStoredAssignmentForReuse } from '../../src/platform/assignments/libraryAssignmentReuse.js';
import { buildPreflightReviewedAssignmentV5 } from '../../src/components/teacher/preflightV5Review.js';
import { loadPreflightAnswerForms } from '../../src/platform/grading/gradingContract.js';

const record = (id, assignmentIds = []) => ({ id, gradesByAssignment: Object.fromEntries(assignmentIds.map((key) => [key, { 0: {} }])) });
const server = (answer, asked = []) => async (question) => {
  asked.push(question);
  if (answer instanceof Error) throw answer;
  return answer;
};

test('who has work is asked of the server, and an empty or gradeless list is never the answer', async () => {
  for (const loaded of [[], [{ id: 's1' }], [record('s1', ['other'])]]) {
    const asked = [];
    assert.equal(await lessonHasStudentWork({ assignmentId: 'a1', loaded, ask: server({ everyStudent: true, hasStudentWork: true }, asked) }), true);
    assert.deepEqual(asked, [{ assignmentId: 'a1' }], 'by the lesson alone: no teacher and no class is named');
  }
  assert.equal(await lessonHasStudentWork({ assignmentId: 'a1', ask: server({ everyStudent: true, hasStudentWork: false }) }), false);
  const asked = [];
  assert.equal(await lessonHasStudentWork({ assignmentId: 'a1', loaded: [record('s1', ['a1'])], ask: server(null, asked) }), true, 'work the page does hold is an answer');
  assert.equal(asked.length, 0);
});

test('a check that fails, or did not look at every student, is not "no work"', async () => {
  await assert.rejects(lessonHasStudentWork({ assignmentId: 'a1', ask: server(new Error('unavailable')) }), /unavailable/);
  // An older server does not know the question and answers about its classes only.
  for (const answer of [undefined, {}, { studentsWithWork: 0, canDelete: true }, { hasStudentWork: false }, { everyStudent: true }]) {
    await assert.rejects(lessonHasStudentWork({ assignmentId: 'a1', ask: server(answer) }), /did not say/);
  }
  assert.match(setupCheckFailedMessage(new Error('x')), /could not check whether students have work/);
  assert.match(setupCheckFailedMessage({ code: 'functions/permission-denied' }), /^Only a teacher of one of this lesson’s classes can change/);
});

// A lesson as Firestore gives it back (a map's keys in alphabetical order), and
// as Review / Edit Setup returns it (TeacherWorkspace beginEditAssignmentSetup).
const alphabetical = (value) => {
  if (Array.isArray(value)) return value.map(alphabetical);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, alphabetical(value[key])]));
};
const POLICIES = ['variantPolicy', 'differentiationPolicy', 'supportPolicy', 'toolPolicy', 'deliveryPolicy', 'gradingPolicy', 'evidencePolicy'];
const storedLesson = (file) => {
  const model = buildAssignmentV5PreflightModel(parseAssignmentBlueprintText(readFileSync(file, 'utf8')).assignmentV5);
  return alphabetical(JSON.parse(JSON.stringify({ id: 'a1', ...canonicalV5PersistencePatch(model.assignmentV5) })));
};
const reviewed = (stored, change = {}) => {
  const v5 = prepareStoredAssignmentForReuse(stored, { resetAssignmentKey: false }).assignmentV5;
  const draft = { title: stored.title, sectionVariantModes: getStoredSectionVariantModes(v5), ...Object.fromEntries(POLICIES.map((key) => [key, v5[key]])), ...change };
  return buildAssignmentV5PreflightModel(buildPreflightReviewedAssignmentV5(v5, draft)).assignmentV5;
};
const heldFor = (stored, reviewedV5, classes = [['c1'], ['c1']]) => heldSetupChanges({
  originalV5: storedAssignmentToV5(stored), reviewedV5, originalClassIds: classes[0], reviewedClassIds: classes[1], buildModel: buildAssignmentV5PreflightModel,
});
const LESSON = 'teacher-import-jsons/algebra2-honors-module1/L1_Day1_Interval_Domain_Range.json';
// One lesson from every module: each takes the whole of Pre-Flight several times.
const LIBRARY = 'teacher-import-jsons';
const lessons = () => readdirSync(LIBRARY, { withFileTypes: true }).filter((entry) => entry.isDirectory()).flatMap(({ name }) => (
  readdirSync(path.join(LIBRARY, name)).filter((file) => file.endsWith('.json')).sort().slice(0, 1).map((file) => path.join(LIBRARY, name, file))
));

test('a real lesson from every module, saved with only a new title changes nothing that is held', async () => {
  await loadPreflightAnswerForms();
  const files = lessons();
  // A lesson whose own checks fail cannot be opened in Edit Setup at all.
  const opens = files.map((file) => [file, storedLesson(file)]).filter(([, stored]) => {
    try { prepareStoredAssignmentForReuse(stored, { resetAssignmentKey: false }); return true; } catch { return false; }
  });
  assert.ok(opens.length > 8, `${opens.length} of ${files.length} open`);
  for (const [file, stored] of opens) {
    assert.deepEqual(heldFor(stored, reviewed(stored, { title: 'A new title' })), [], file);
  }
});

test('each held thing is named when it changes', () => {
  const stored = storedLesson(LESSON);
  const v5 = storedAssignmentToV5(stored);
  assert.deepEqual(heldFor(stored, reviewed(stored, { toolPolicy: { ...v5.toolPolicy, calculator: v5.toolPolicy?.calculator === 'none' ? 'graphing' : 'none' } })), ['calculator and tools']);
  const [section] = Object.keys(reviewed(stored).variantPolicy.sectionModes);
  const now = reviewed(stored).variantPolicy.sectionModes[section];
  assert.deepEqual(heldFor(stored, reviewed(stored, { sectionVariantModes: { [section]: now === 'shared' ? 'personalized' : 'shared' } })), ['question versions']);
  assert.deepEqual(heldFor(stored, reviewed(stored), [['c1'], ['c2', 'c1']]), ['classes']);
  assert.deepEqual(heldFor(stored, reviewed(stored), [['c1', 'c2'], ['c2', 'c1']]), [], 'the order classes were ticked in is not a change');
  for (const [policy, words] of [['differentiationPolicy', 'Standard and Honors settings'], ['supportPolicy', 'student supports'], ['deliveryPolicy', 'delivery'], ['gradingPolicy', 'grading'], ['evidencePolicy', 'evidence rules']]) {
    assert.deepEqual(heldFor(stored, { ...reviewed(stored), [policy]: { changed: true } }), [words]);
  }
  const turned = Object.fromEntries(Object.entries({ calculator: 'none', ...v5.toolPolicy, first: 1 }).reverse());
  const setBack = heldSetupChanges({
    originalV5: { ...v5, toolPolicy: { calculator: 'none', ...v5.toolPolicy, first: 1 } }, reviewedV5: { ...reviewed({ ...stored, toolPolicy: turned }), toolPolicy: turned }, buildModel: (value) => ({ ...buildAssignmentV5PreflightModel(value), assignmentV5: { ...buildAssignmentV5PreflightModel(value).assignmentV5, toolPolicy: value.toolPolicy } }),
  });
  assert.deepEqual(setBack, [], 'the same rules in another order are not a change');
  const rewritten = reviewed(stored);
  rewritten.sections[0].questions[0].prompt = 'Another question';
  assert.deepEqual(heldFor(stored, rewritten), ['questions']);
});

test('the refusal says what cannot change and what to do, without a field name', () => {
  assert.equal(setupHeldMessage(['calculator and tools', 'classes', 'questions']), 'Students already have work in this lesson, so its calculator and tools, classes and questions cannot change. To use the new setup, duplicate the lesson and change the copy. To save anything else here, first put back what cannot change.');
  assert.doesNotMatch(setupHeldMessage(['grading']), /Policy|undefined/);
});

test('a refused save is said in the review, which stays open', () => {
  const actions = readFileSync('src/app/teacher/workspaceAssignmentActions.js', 'utf8');
  const confirm = actions.slice(actions.indexOf('const confirmAssignmentPreflight = async'), actions.indexOf('const saveQuestionEditor = async'));
  assert.match(confirm, /\} catch \(error\) \{[\s\S]*setAssignmentPreflight\(\(current\) => \(current \? \{ \.\.\.current, saveProblem \} : current\)\);\s*\} finally \{/);
  assert.match(actions, /throw new Error\(setupCheckFailedMessage\(checkError\)\);/, 'a check that fails refuses the save');
  assert.match(readFileSync('src/app/teacher/TeacherWorkspace.jsx', 'utf8'), /saveProblem=\{assignmentPreflight\.saveProblem\}/);
  assert.match(readFileSync('src/components/teacher/LessonPreflightModal.jsx', 'utf8'), /<div role="alert" data-preflight-save-problem/);
});

test('question repairs stay locked until the server has said no student has work', () => {
  const actions = readFileSync('src/app/teacher/workspaceAssignmentActions.js', 'utf8');
  const settle = actions.slice(actions.indexOf('const settleQuestionLock = async'), actions.indexOf('const confirmAssignmentPreflight = async'));
  assert.match(settle, /let questionLock = 'unknown';\s*try \{\s*questionLock = await lessonHasStudentWork\(/, 'a check that fails leaves them locked');
  assert.equal((settle.match(/questionLock = /g) || []).length, 2, 'nothing else sets it');
});
