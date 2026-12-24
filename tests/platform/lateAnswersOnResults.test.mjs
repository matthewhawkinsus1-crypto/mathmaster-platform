// WHILE A LATE ANSWER WAITS, WHAT ITS STUDENT READS (functions/shared/lateArrivals.mjs holds it).
//
// The results page, the review of their answers and Grades say that the answer
// waits and that the teacher decides; the review asks before it shows the
// solutions. The server counts what waits and decides whether to ask.
//
// Synthetic students only.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { ASSIGNMENTS, CLASS_ID, NOW as WEEK_NOW, STUDENT_ID } from './fixtures/studentTodayScreens.mjs';
import { buildStudentGradeCenter } from '../../src/platform/student/studentGradeCenterModel.js';
import { buildReviewMyWorkModel } from '../../src/platform/student/reviewMyWorkModel.js';
import { LATE_ANSWER_CHOICE, lateAnswerWords, waitingByAssignment } from '../../src/platform/student/lateAnswerWords.js';

const reviewMyWork = createRequire(import.meta.url)('../../functions/lib/reviewMyWork.js');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const TITLE = 'Look at the solutions now?';
const ASK = 'Some of your answers arrived after this assignment closed, and your teacher has not decided yet. Those answers can still count. If you look at the solutions now, any answer that has not reached MathMaster yet will not count, and you cannot use a Late Pass on this assignment.';
const STILL_COUNT = 'Some of your answers arrived after this assignment closed, and your teacher has not decided yet. Those answers can still count.';
const THREE = '3 of your answers arrived after this assignment closed. Your teacher will decide if they count.';
const CAN_CHANGE = 'Your grade can still change if your teacher counts them.';
const WAITS_HERE = 'Your answer arrived after this assignment closed. Your teacher will decide if it counts.';
const NOT_COUNTED_HERE = 'Your answer arrived after this assignment closed. Your teacher did not count it.';

/* -------------------------------------------------------------- the server */

const NOW = Date.parse('2026-12-09T18:00:00Z');
const OPENED = 'grades/s1/reviewMyWorkOpens/a1';
const receipt = (n, extra = {}) => ({ studentId: 's1', assignmentId: 'a1', questionIndex: n, disposition: 'held-for-teacher', reason: 'arrived-after-close', ...extra });
const declined = (n) => receipt(n, { disposition: 'permanently-invalid', reason: 'teacher-did-not-count' });

const memoryDb = (seed, { failReceipts = false } = {}) => {
  const store = new Map(Object.entries(seed));
  const snap = (at) => ({ id: at.split('/').pop(), exists: store.has(at), data: () => structuredClone(store.get(at)) });
  const holds = (data, [field, op, value]) => (op === 'in' ? value.includes(data[field]) : data[field] === value);
  const docRef = (at) => ({ path: at, get: async () => snap(at), collection: (name) => list(`${at}/${name}`) });
  const list = (base, filters = []) => ({
    doc: (id) => docRef(`${base}/${id}`),
    where: (...filter) => list(base, [...filters, filter]),
    select: () => list(base, filters),
    limit: () => list(base, filters),
    get: async () => {
      if (failReceipts && base === 'studentSubmissionReceipts') throw new Error('unavailable');
      return { docs: [...store.keys()].filter((at) => at.startsWith(`${base}/`) && !at.slice(base.length + 1).includes('/')).map(snap).filter((entry) => filters.every((filter) => holds(entry.data(), filter))) };
    },
  });
  return {
    store,
    collection: (name) => list(name),
    runTransaction: async (run) => run({ get: async (ref) => snap(ref.path), set: (ref, data) => store.set(ref.path, data), create: (ref, data) => store.set(ref.path, data) }),
  };
};
const question = (n) => ({ questionId: `q${n}`, type: 'literal', prompt: `Simplify ${n}`, acceptedAnswers: ['4'] });
const world = (receipts = {}, options) => memoryDb({
  'assignments/a1': {
    schemaVersion: 5, title: 'Linear equations', assignedClassIds: ['c1'], dueAt: '2026-12-01T22:00:00Z', lateDueAt: '2026-12-03T22:00:00Z',
    sections: [{ id: 's', role: 'classwork', title: 'Classwork', questions: [question(0), question(1), question(2)] }],
  },
  'grades/s1': { classId: 'c1', gradesByAssignment: { a1: { 0: { status: 'correct', totalAttempts: 1 }, 1: { status: 'unattempted' } } } },
  ...Object.fromEntries(Object.entries(receipts).map(([id, data]) => [`studentSubmissionReceipts/${id}`, data])),
}, options);
const noPass = async () => ({ allowed: false, reason: 'no-pass' });
const aPass = async () => ({ allowed: true, sentence: 'Classwork opens.', windowEndsWords: 'Thu 12:00 pm', passesHeld: 1 });
const review = (db, data, latePassCheck = noPass) => reviewMyWork.loadMyReviewWorkHandler({
  db, auth: { uid: 'u1', studentId: 's1' }, data: { assignmentId: 'a1', ...data }, now: NOW, latePassCheck,
});
const ASKS = { latePass: 'ask', lateAnswers: 'ask' };

test('while an answer waits the server asks first: no solutions are sent and nothing is recorded', async () => {
  const db = world({ r1: receipt(1), r2: receipt(2), other: receipt(1, { studentId: 's2' }), elsewhere: receipt(1, { assignmentId: 'a2' }), counted: receipt(0, { disposition: 'accepted', reason: null }) });
  assert.deepEqual(await review(db, ASKS), { assignmentId: 'a1', title: 'Linear equations', lateAnswersWaiting: 2 });
  assert.equal(db.store.has(OPENED), false);
  const shown = await review(db, { ...ASKS, latePass: 'seeSolutions' });
  assert.equal(shown.questions.length, 3);
  assert.equal(db.store.has(OPENED), true);
  // Once they were seen there is nothing left to ask, though the answer still waits.
  assert.deepEqual((await review(db, ASKS)).questions.map((row) => row.lateAnswer), [null, 'waiting', 'waiting']);
});

test('nothing waits, or the teacher has decided: the solutions show as before', async () => {
  for (const receipts of [{}, { r1: declined(1) }, { r1: receipt(1, { disposition: 'accepted', reason: null }) }, { r1: receipt(1, { studentId: 's2' }) }]) {
    const db = world(receipts);
    assert.equal((await review(db, ASKS)).questions.length, 3);
    assert.equal(db.store.has(OPENED), true);
  }
});

test('a student with a usable Late Pass gets its question, told that answers wait', async () => {
  const db = world({ r1: receipt(1) });
  const asked = await review(db, ASKS, aPass);
  assert.deepEqual(asked.latePassChoice, { sentence: 'Classwork opens.', windowEndsWords: 'Thu 12:00 pm', passesHeld: 1 });
  assert.equal(asked.lateAnswersWaiting, 1);
  assert.equal(asked.questions, undefined);
  assert.equal('lateAnswersWaiting' in await review(world(), ASKS, aPass), false);
});

test('a page from before this is refused in words, and nothing is recorded', async () => {
  for (const data of [{}, { latePass: 'ask' }]) {
    const db = world({ r1: receipt(1) });
    await assert.rejects(review(db, data), (error) => error.code === 'failed-precondition' && error.message === reviewMyWork.LATE_ANSWERS_CHOICE_REFUSAL && error.details?.retry !== true);
    assert.equal(db.store.has(OPENED), false);
  }
});

test('when the server cannot tell whether an answer waits it shows nothing, and says to try again', async () => {
  const db = world({ r1: receipt(1) }, { failReceipts: true });
  for (const data of [ASKS, { ...ASKS, latePass: 'seeSolutions' }]) {
    await assert.rejects(review(db, data), (error) => error.code === 'failed-precondition' && error.details?.retry === true);
  }
  assert.equal(db.store.has(OPENED), false);
});

test('a question with no recorded answer says what happened to the late one', async () => {
  const db = world({ w: receipt(1), d: declined(2), kept: receipt(0), both: declined(1) });
  const result = await review(db, { ...ASKS, latePass: 'seeSolutions' });
  assert.deepEqual(result.questions.map((row) => row.lateAnswer), [null, 'waiting', 'declined'], 'one that still waits comes before one not counted');
  const { items } = buildReviewMyWorkModel({ result });
  assert.deepEqual(items.map((item) => item.answer.text), ['No answer recorded', WAITS_HERE, NOT_COUNTED_HERE]);
  assert.deepEqual(items.map((item) => item.outcomeLabel), ['Correct', 'Waiting for your teacher', 'Not answered']);
  assert.doesNotMatch(JSON.stringify(result), /heldEnvelope|teacherReview/);
});

test('excused work says nothing about late answers', async () => {
  const db = world({ w: receipt(1) });
  db.store.set('assignments/a1', { ...db.store.get('assignments/a1'), studentOverrides: { s1: { excused: true } } });
  const result = await review(db, { ...ASKS, latePass: 'seeSolutions' });
  assert.equal(result.excused, true);
  assert.deepEqual(result.questions.map((row) => row.lateAnswer), [null, null, null]);
});

/* --------------------------------------------------------------- the words */

// One lesson of the student's week, closed the day before with nothing recorded.
const yesterday = new Date(new Date(WEEK_NOW).getTime() - 24 * 3_600_000).toISOString();
const gradeCenter = buildStudentGradeCenter({
  assignments: [{ ...ASSIGNMENTS.find((item) => item.id === 'actionable'), dueAt: yesterday, lateDueAt: yesterday }],
  classId: CLASS_ID, classPeriod: 'Period 1', studentId: STUDENT_ID, nowValue: WEEK_NOW, tracker: {},
});
const missed = () => gradeCenter.entries[0];
test('fixture check: closed, with nothing recorded', () => {
  assert.deepEqual([missed().frozen, missed().displayGrade, missed().status], [true, null, 'practiceOnly']);
});
const scored = () => ({ ...missed(), displayGrade: 80, status: 'graded', overall: { ...missed().overall, attempted: 2 } });

test('the words: one answer or several, with or without a grade, and never where they would be untrue', () => {
  assert.deepEqual(lateAnswerWords(missed(), 3), { headline: 'Waiting for your teacher', sentence: THREE, canChange: CAN_CHANGE });
  assert.deepEqual(lateAnswerWords(missed(), 1), {
    headline: 'Waiting for your teacher',
    sentence: '1 of your answers arrived after this assignment closed. Your teacher will decide if it counts.',
    canChange: 'Your grade can still change if your teacher counts it.',
  });
  assert.equal(lateAnswerWords(scored(), 3).headline, null, 'a grade is still a grade');
  assert.equal(lateAnswerWords({ ...scored(), teacherGrade: { score: 0 } }, 3).canChange, null, 'the teacher set the whole grade');
  assert.equal(lateAnswerWords({ ...missed(), frozen: false }, 3).canChange, null, 'open again: the page says nothing about a last grade');
  for (const entry of [null, { ...missed(), excused: true }, { ...missed(), isTestCycle: true }]) assert.equal(lateAnswerWords(entry, 3), null);
  for (const count of [0, undefined, null, NaN]) assert.equal(lateAnswerWords(missed(), count), null);
  assert.deepEqual(waitingByAssignment([{ assignmentId: 'a' }, { assignmentId: 'b' }, { assignmentId: 'a' }, {}, null]), { a: 2, b: 1 });
  assert.deepEqual([LATE_ANSWER_CHOICE.title, LATE_ANSWER_CHOICE.sentence, LATE_ANSWER_CHOICE.stillCount, LATE_ANSWER_CHOICE.seeLabel, LATE_ANSWER_CHOICE.notNowLabel], [TITLE, ASK, STILL_COUNT, 'See the solutions', 'Not now']);
});

/* --------------------------------------------------------------- the pages */

let server;
let restoreDom;
let React;
let createRoot;
test.before(async () => {
  const { createServer } = await import('vite');
  server = await createServer({ configFile: false, root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null } });
  restoreDom = installMinimalDom({});
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  React = (await import('react')).default;
  ({ createRoot } = await import('react-dom/client'));
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
});
test.after(async () => { restoreDom?.(); await server?.close(); });

const elements = (node) => node.childNodes.flatMap((child) => (child.nodeType === 1 ? [child, ...elements(child)] : []));
const buttons = (node) => elements(node).filter((element) => element.localName === 'button').map((element) => element.textContent);
const mounted = async (file, props, run) => {
  const Page = (await server.ssrLoadModule(`/src/components/student/${file}.jsx`)).default;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const reactRoot = createRoot(container);
  const propsOf = (node) => node[Object.keys(node).find((key) => key.startsWith('__reactProps$'))];
  try {
    await React.act(async () => { reactRoot.render(React.createElement(Page, props)); });
    await run({
      container,
      redraw: (next) => React.act(async () => { reactRoot.render(React.createElement(Page, next)); }),
      press: (words) => React.act(async () => {
        const target = elements(container).find((element) => element.localName === 'button' && element.textContent === words);
        assert.ok(target, `there is a button "${words}"`);
        await propsOf(target).onClick({ preventDefault() {} });
      }),
    });
  } finally {
    await React.act(async () => { reactRoot.unmount(); });
    document.body.removeChild(container);
  }
};

// `watch` stands in for the listener on the student's own receipts.
const watchOf = (counts, seen = []) => (studentId, onCounts) => { seen.push(studentId); onCounts(counts); return () => seen.push('stopped'); };

for (const [name, file] of [["today's", 'StudentAssignmentResult'], ['the new', 'next/StudentNextAssignment']]) {
  test(`${name} results page says that answers wait, and stops listening when it closes`, async () => {
    const entry = missed();
    const seen = [];
    const props = { entry, reviewPanel: null, nowValue: WEEK_NOW, studentId: STUDENT_ID, next: { student: { id: STUDENT_ID } } };
    await mounted(file, { ...props, watchLateAnswers: watchOf({ [entry.assignmentId]: 3, another: 9 }, seen) }, async ({ container }) => {
      const text = container.textContent;
      for (const words of ['Waiting for your teacher', THREE, CAN_CHANGE]) assert.ok(text.includes(words), words);
      for (const words of ['No recorded grade', 'can no longer change', 'closed with no recorded work', 'Closed — not counted', 'Missing']) assert.equal(text.includes(words), false, words);
      assert.deepEqual(seen, [STUDENT_ID]);
    });
    assert.deepEqual(seen, [STUDENT_ID, 'stopped']);
    await mounted(file, { ...props, watchLateAnswers: watchOf({ another: 9 }) }, async ({ container }) => {
      assert.doesNotMatch(container.textContent, /Waiting for your teacher|arrived after this assignment closed|can still change/);
    });
  });

  test(`${name} results page keeps the grade that is recorded, and says it can still change`, async () => {
    const entry = scored();
    await mounted(file, { entry, nowValue: WEEK_NOW, studentId: STUDENT_ID, watchLateAnswers: watchOf({ [entry.assignmentId]: 3 }) }, async ({ container }) => {
      const text = container.textContent;
      for (const words of ['80%', THREE, CAN_CHANGE]) assert.ok(text.includes(words), words);
      assert.equal(text.includes('Waiting for your teacher'), false);
      assert.equal(text.includes('can no longer change'), false);
    });
  });
}

test('beside the review of their answers too, the page never says that the grade is final while an answer waits', async () => {
  const props = { entry: scored(), nowValue: WEEK_NOW, studentId: STUDENT_ID, reviewPanel: React.createElement('p', null, 'the review') };
  const FINAL = 'so the grade above can no longer change';
  await mounted('StudentAssignmentResult', { ...props, watchLateAnswers: watchOf({ [props.entry.assignmentId]: 3 }) }, async ({ container }) => {
    assert.ok(container.textContent.includes('Trying it again changes nothing here') && container.textContent.includes(CAN_CHANGE));
    assert.equal(container.textContent.includes(FINAL), false);
  });
  await mounted('StudentAssignmentResult', { ...props, watchLateAnswers: watchOf({}) }, async ({ container }) => {
    assert.ok(container.textContent.includes(FINAL));
  });
});

test('the app tells the results page and Grades which student is signed in', () => {
  const app = readFileSync(path.join(root, 'src/App.jsx'), 'utf8');
  for (const screen of ['StudentAssignmentResult', 'StudentGradeCenter']) {
    const drawn = app.split(`<${screen}\n`).slice(1).map((rest) => rest.slice(0, rest.indexOf('\n          />')));
    assert.ok(drawn.length > 0, screen);
    for (const props of drawn) assert.match(props, /^ +studentId=\{user\.id\}$/m, screen);
  }
});

test('the next student on the same Chromebook never sees the last one\'s waiting answers', async () => {
  const entry = missed();
  // The second student's listener has not answered yet.
  const watch = (studentId, onCounts) => { if (studentId === STUDENT_ID) onCounts({ [entry.assignmentId]: 3 }); return () => {}; };
  const props = { entry, nowValue: WEEK_NOW, watchLateAnswers: watch };
  await mounted('StudentAssignmentResult', { ...props, studentId: STUDENT_ID }, async ({ container, redraw }) => {
    assert.ok(container.textContent.includes(THREE));
    await redraw({ ...props, studentId: 'the-next-student' });
    assert.equal(container.textContent.includes('arrived after this assignment closed'), false);
  });
});

test('Grades says it on the row too', async () => {
  const entry = missed();
  const counts = { [entry.assignmentId]: 3 };
  const props = { gradeCenter, studentId: STUDENT_ID, onNavigate() {} };
  const rowOf = (container) => elements(container).find((element) => element.localName === 'article' && element.textContent.includes(entry.title));
  await mounted('StudentGradeCenter', { ...props, watchLateAnswers: watchOf(counts) }, async ({ container }) => {
    const row = rowOf(container);
    assert.ok(row.textContent.includes(THREE) && row.textContent.includes('Waiting for your teacher'), row.textContent);
    assert.doesNotMatch(row.textContent, /not counted|no recorded work/i);
  });
  await mounted('StudentGradeCenter', { ...props, watchLateAnswers: watchOf({}) }, async ({ container }) => {
    assert.match(rowOf(container).textContent, /closed with no recorded work/);
  });
});

test('the review asks before the solutions; "Not now" loads nothing and leaves the way back; "See the solutions" loads them', async () => {
  const calls = [];
  const result = { questions: [{ index: 0, number: 1, outcome: 'notAnswered', credit: 0, solutionSource: 'unavailable', submittedResponse: null, lateAnswer: 'waiting' }] };
  const load = async (id, choice) => { calls.push([id, choice]); return choice.latePass === 'seeSolutions' ? result : { lateAnswersWaiting: 2 }; };
  await mounted('ReviewMyWork', { assignment: { id: 'a1', title: 'Linear equations' }, load }, async ({ container, press }) => {
    assert.ok(container.textContent.includes(TITLE) && container.textContent.includes(ASK));
    assert.deepEqual(buttons(container), ['See the solutions', 'Not now']);
    await press('Not now');
    assert.equal(container.textContent.includes(TITLE), false);
    assert.deepEqual(buttons(container), ['See the solutions']);
    await press('See the solutions');
    assert.ok(container.textContent.includes(ASK), 'asked again, not opened');
    assert.deepEqual(calls, [['a1', { latePass: 'ask', lateAnswers: 'ask' }]]);
    await press('See the solutions');
    assert.deepEqual(calls.at(-1), ['a1', { latePass: 'seeSolutions', lateAnswers: 'ask' }]);
    assert.ok(container.textContent.includes(WAITS_HERE));
  });
});

test('the Late Pass question also says that the waiting answers can still count', async () => {
  const load = (extra) => async () => ({ latePassChoice: { passesHeld: 1 }, ...extra });
  await mounted('ReviewMyWork', { assignment: { id: 'a1' }, load: load({ lateAnswersWaiting: 1 }) }, async ({ container }) => {
    assert.ok(container.textContent.includes(STILL_COUNT));
    assert.equal(container.textContent.includes(TITLE), false);
    assert.deepEqual(buttons(container), ['Use a Late Pass instead', 'See the solutions anyway']);
  });
  await mounted('ReviewMyWork', { assignment: { id: 'a1' }, load: load({}) }, async ({ container }) => {
    assert.equal(container.textContent.includes(STILL_COUNT), false);
  });
});
