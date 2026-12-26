/*
 * ROW 8 FAILS SAFE: A STUDENT'S LIST OF WORK THAT COULD NOT BE READ.
 *
 * docs/plans/2026-12-13-district-queries-plan.md, "Row 8 must fail safe".
 * With the role-wide lists' switch on (QUERIES_ASK_BY_DISTRICT), a student's
 * class list asks by district, and that query fails (failed-precondition)
 * while its composite index is missing or still building. The lead's
 * requirement: the student never sees an empty list that reads as "no
 * assignments", and never the machine's text. They see the owner's sentence
 * (STUDENT_WORK_LOAD_FAILED, studentErrorWords.js).
 *
 * Two places:
 *   - the live list (useAssignmentListeners.js): the listener's error used to
 *     only log, leaving the list silently frozen. On, the student shell now
 *     says the owner's sentence until the list answers again;
 *   - My Math Path (MyMathPathApp.jsx): its message already goes through
 *     studentErrorSentence, never Firestore's own text, which names the index.
 *     On, a student's fallback is the owner's sentence, as SessionGate does; a
 *     teacher's view keeps the plain line.
 * Off, both are exactly as before: the error only logs, and My Math Path says
 * "Mastery data is unavailable."
 *
 * Node cannot import the hook (it imports src/firebase without an extension)
 * or a .jsx screen, so the code that does the work is read from the source
 * and run here with the real studentAssignmentScope.js and studentErrorWords.js
 * (SOURCE_CONTRACT_PLAYBOOK: bound to the region that does the work).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeApp, deleteApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

import { STUDENT_WORK_LOAD_FAILED, studentErrorSentence } from '../../src/platform/student/studentErrorWords.js';
import {
  mergeStudentAssignments, priorWorkFromClassLeft, subscribeStudentClassAssignments,
} from '../../src/platform/assignments/studentAssignmentScope.js';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { appFactorySource, appHookSource } from './helpers/appScreens.mjs';

const read = (path) => executableSource(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
const OWNER_SENTENCE = "We couldn't load your work. Check your connection and try again. If it keeps happening, tell your teacher.";

// What Firestore's SDK hands a listener or a read when the index is missing:
// a FirebaseError whose message names the index and links the console.
const missingIndex = () => Object.assign(new Error(
  'The query requires an index. You can create it here: https://console.firebase.google.com/v1/r/project/demo/firestore/indexes?create_composite=abc',
), { name: 'FirebaseError', code: 'failed-precondition' });

const withSwitch = (on, run) => {
  const before = globalThis.__QUERIES_ASK_BY_DISTRICT__;
  if (on) globalThis.__QUERIES_ASK_BY_DISTRICT__ = true; else delete globalThis.__QUERIES_ASK_BY_DISTRICT__;
  try { return run(); } finally {
    if (before === undefined) delete globalThis.__QUERIES_ASK_BY_DISTRICT__; else globalThis.__QUERIES_ASK_BY_DISTRICT__ = before;
  }
};

test('the owner\'s sentence is exactly the owner\'s text, in one constant, and passes as a student sentence', () => {
  assert.equal(STUDENT_WORK_LOAD_FAILED, OWNER_SENTENCE);
  // It passes studentSafeSentence, so studentErrorSentence uses it as given.
  assert.equal(studentErrorSentence(missingIndex(), STUDENT_WORK_LOAD_FAILED), OWNER_SENTENCE);
  // Written once: the two screens import it, neither spells it out.
  for (const path of ['src/app/shell/useAssignmentListeners.js', 'src/components/student/MyMathPathApp.jsx', 'src/app/student/studentShellViews.jsx', 'src/App.jsx']) {
    assert.ok(!readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8').includes("We couldn't load your work"), `${path} does not repeat the words`);
  }
});

/*
 * The student branch of the live listener, as the hook has it, run with the
 * real subscribeStudentClassAssignments and a listener we control.
 */
const studentListener = () => {
  const hook = read('src/app/shell/useAssignmentListeners.js');
  const call = region(hook, 'return subscribeStudentClassAssignments({', '\n      });', 'the student\'s class listener').replace(/^return /, '');
  // eslint-disable-next-line no-new-func
  return new Function(
    'subscribeStudentClassAssignments', 'db', 'user', 'studentClassAssignmentsRef', 'studentPriorWorkAssignmentsRef',
    'studentWorkedIds', 'priorWorkFromClassLeft', 'mergeStudentAssignments', 'publishStudentAssignments', 'setNow',
    'setStudentAssignmentsLoadProblem', 'STUDENT_WORK_LOAD_FAILED', 'console',
    `return ${call}\n      });`,
  );
};

const runListener = (t, { on }) => {
  const app = initializeApp({ projectId: 'demo-row8-fails-safe' }, `row8-${on}-${Math.random()}`);
  t.after(() => deleteApp(app));
  const db = getFirestore(app);
  db.callerDistrictWhere = () => [];
  const handlers = {};
  const listen = (queryRef, onNext, onFailed) => { handlers.next = onNext; handlers.error = onFailed; return () => {}; };
  const signInList = [{ id: 'a1', title: 'Read at sign-in' }];
  const state = {
    classRef: { current: signInList }, priorRef: { current: [] }, published: 0, problem: undefined, setCalls: 0, logged: [],
  };
  withSwitch(on, () => studentListener()(
    (options) => subscribeStudentClassAssignments({ ...options, listen }),
    db, { id: 'student-1', classId: 'class-a' }, state.classRef, state.priorRef, [],
    priorWorkFromClassLeft, mergeStudentAssignments, () => { state.published += 1; }, () => {},
    (value) => { state.problem = value; state.setCalls += 1; }, STUDENT_WORK_LOAD_FAILED,
    { error: (...args) => state.logged.push(args) },
  ));
  return { state, handlers, signInList };
};

test('switch on: a failing class query keeps the list it had, never an empty one, and puts the owner\'s sentence on screen', (t) => {
  const { state, handlers, signInList } = runListener(t, { on: true });
  withSwitch(true, () => handlers.error(missingIndex()));
  assert.equal(state.classRef.current, signInList, 'the list is not replaced, so it can never read as "no assignments"');
  assert.equal(state.published, 0, 'nothing new is published from the failure');
  assert.equal(state.problem, OWNER_SENTENCE, 'the student is told, in the owner\'s words');
  assert.equal(state.logged.length, 1, 'the technical error is still logged, for support');
  assert.equal(state.logged[0][0], 'Assignment live update failed:');
  assert.equal(state.logged[0][1].code, 'failed-precondition');
  // A later answer: the list is live again and the notice goes.
  withSwitch(true, () => handlers.next({ docs: [] }));
  assert.equal(state.problem, null, 'a later snapshot clears the notice');
});

test('switch off: the error only logs, exactly as before', (t) => {
  const { state, handlers, signInList } = runListener(t, { on: false });
  withSwitch(false, () => handlers.error(missingIndex()));
  assert.equal(state.classRef.current, signInList);
  assert.equal(state.setCalls, 0, 'nothing is put on screen');
  assert.equal(state.logged.length, 1);
  withSwitch(false, () => handlers.next({ docs: [] }));
  assert.equal(state.setCalls, 0, 'a snapshot does not touch the notice either');
});

test('the shell draws the notice on every student screen, as an alert, never in a teacher\'s preview, and only with the switch on', () => {
  const shell = executableSource(appFactorySource('createStudentShellViews'));
  const identity = region(shell, 'const renderStudentIdentityShell = ', 'const renderStudentScreen = ', 'the identity shell');
  assert.match(identity, /\{globalThis\.__QUERIES_ASK_BY_DISTRICT__ && !preview && studentAssignmentsLoadProblem && \(\s*<p role="alert"[^>]*>\s*\{studentAssignmentsLoadProblem\}\s*<\/p>\s*\)\}/);
  // App holds the words, hands the setter to the listener and the words to the shell, and clears them with the account.
  const app = read('src/App.jsx');
  assert.match(app, /const \[studentAssignmentsLoadProblem, setStudentAssignmentsLoadProblem\] = useState\(null\);/);
  assert.match(region(app, 'useAssignmentListeners({', '});', 'App\'s call of the listeners'), /\bsetStudentAssignmentsLoadProblem,/);
  assert.match(region(app, '] = createStudentShellViews(', ');', 'App\'s call of the shell views'), /\bstudentAssignmentsLoadProblem,\s*$/);
  assert.match(region(app, 'const clearSignedInAssignments = () => {', '\n  };', 'what goes with the account'), /if \(globalThis\.__QUERIES_ASK_BY_DISTRICT__\) setStudentAssignmentsLoadProblem\(null\);/);
  assert.match(executableSource(appHookSource('useAssignmentListeners')), /teacherSharedAssignmentsRef, publishTeacherAssignments, setStudentAssignmentsLoadProblem,\n\}\) \{/);
});

/* My Math Path's message for a mastery read that failed, as the screen has it. */
const masteryMessage = () => {
  const screen = read('src/components/student/MyMathPathApp.jsx');
  const branch = region(screen, "if (masteryResult.status === 'fulfilled')", "\n    if (historyResult.status", 'the mastery result');
  const failed = branch.slice(branch.search(/\n\s*else\b/));
  const [, expression] = /\bsetError\((studentErrorSentence\([\s\S]*?\))\);/.exec(failed) || [];
  assert.ok(expression, 'the mastery failure sets the error, through studentErrorSentence');
  // eslint-disable-next-line no-new-func
  return new Function('masteryResult', 'studentErrorSentence', 'STUDENT_WORK_LOAD_FAILED', 'readOnly', `return (${expression});`);
};

test('My Math Path, switch on: never Firestore\'s failed-precondition text; the owner\'s sentence', () => {
  const message = masteryMessage();
  const shown = withSwitch(true, () => message({ status: 'rejected', reason: missingIndex() }, studentErrorSentence, STUDENT_WORK_LOAD_FAILED));
  assert.equal(shown, OWNER_SENTENCE);
  assert.doesNotMatch(shown, /index|firebase|console|https?:/i);
  // Nothing in the error at all: still the owner's sentence, not the old developer line.
  assert.equal(withSwitch(true, () => message({ status: 'rejected', reason: undefined }, studentErrorSentence, STUDENT_WORK_LOAD_FAILED)), OWNER_SENTENCE);
});

test('My Math Path in a teacher\'s view, switch on: main\'s own plain line, never "tell your teacher"', () => {
  const message = masteryMessage();
  for (const reason of [missingIndex(), undefined]) {
    assert.equal(withSwitch(true, () => message({ status: 'rejected', reason }, studentErrorSentence, STUDENT_WORK_LOAD_FAILED, true)), 'Mastery data is unavailable.');
  }
});

test('My Math Path, switch off: main\'s own plain line, never Firestore\'s text', () => {
  const message = masteryMessage();
  for (const reason of [missingIndex(), undefined]) {
    assert.equal(withSwitch(false, () => message({ status: 'rejected', reason }, studentErrorSentence, STUDENT_WORK_LOAD_FAILED)), 'Mastery data is unavailable.');
  }
});
