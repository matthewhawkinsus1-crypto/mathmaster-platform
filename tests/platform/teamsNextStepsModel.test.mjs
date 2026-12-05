// "Your next steps", the what-if by piece of work and "Try any score", as the
// student's screen reads and draws them (owner 2026-12-04,
// docs/plans/2026-12-04-student-teams-gradebook-next.md).
//
//   src/platform/student/teamsNextStepsModel.js   the server's answer, in words
//   src/components/student/TeamsNextSteps.jsx      the steps and the path choice
//   src/components/student/TeamsWhatIfTool.jsx     the tool, and the warning
//   src/components/student/MyTeamsGrade.jsx        where they sit
//
// The answers come from the server's own rules
// (tests/platform/fixtures/myTeamsSteps.mjs runs functions/shared/myTeamsGrades.mjs),
// so what is read here is what the server sends. The screen's typing and
// asking are driven in a browser
// (tests/browser/teacherWorkflow/teamsNextStepsJourneys.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

import { normalizeMyTeamsGrades } from '../../src/platform/student/myTeamsGrades.js';
import { requestMyTeamsWhatIf } from '../../src/platform/student/useMyTeamsGrades.js';
import {
  TEAMS_BOX, TEAMS_PATH, TEAMS_STEPS_SHOWN,
  buildStepsWhatIfRequest, buildTeamsNextSteps, describeStepsWhatIfAnswer, readTeamsNextSteps, realisticBoxes, sandboxBoxes,
} from '../../src/platform/student/teamsNextStepsModel.js';
import { SANDBOX_DISCLAIMER, SANDBOX_WARNING, WHAT_IF_DISCLAIMER } from '../../functions/shared/myTeamsGrades.mjs';
import {
  TEAMS_STEPS_CLASS_ID as CLASS, TEAMS_STEPS_NAMES as NAMES, TEAMS_STEPS_NOW, TEAMS_STEPS_SECTION, TEAMS_STEPS_WORK as WORK,
  buildMyTeamsStepsFixture, buildMyTeamsStepsWhatIfFixture,
} from './fixtures/myTeamsSteps.mjs';
import { buildMyTeamsGradesFixture } from './fixtures/myTeamsGrades.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { chainTo, firstLoadGraph, repo } from './helpers/firstLoadGraph.mjs';

const NOW = new Date(TEAMS_STEPS_NOW);
const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const text = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const classOf = (payload = buildMyTeamsStepsFixture()) => normalizeMyTeamsGrades(payload).classes[0];
const stepsOf = (payload) => buildTeamsNextSteps(classOf(payload), { now: NOW });
const MAKEUP_MOVE = `assignment|${WORK.makeup}|`;
const TEST_KEY = `teams|${TEAMS_STEPS_SECTION}|T1`;
const withServer = async (run) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try { await run(server); } finally { await server.close(); }
};

test('the steps are the server\'s, in the server\'s order for each path', () => {
  const steps = stepsOf();
  const names = (pathId) => steps.stepsFor(pathId).map((step) => step.label);
  assert.deepEqual(steps.paths.map((entry) => [entry.id, entry.label]), [['impact', 'Biggest boost'], ['fast', 'Quickest'], ['soon', 'Closing soon']]);
  assert.equal(steps.defaultPath, TEAMS_PATH.IMPACT);
  assert.deepEqual(names(TEAMS_PATH.IMPACT), [NAMES.practice, NAMES.exitTicket, NAMES.makeup, 'Warm-Up Recovery']);
  assert.deepEqual(names(TEAMS_PATH.FAST), [NAMES.exitTicket, NAMES.practice, 'Warm-Up Recovery', NAMES.makeup]);
  assert.deepEqual(names(TEAMS_PATH.SOON), [NAMES.exitTicket, NAMES.practice, NAMES.makeup, 'Warm-Up Recovery']);
  assert.deepEqual(names('something-else'), names(TEAMS_PATH.IMPACT), 'an unknown path is the first one');
  // The screen sorts nothing: a server that orders them otherwise is drawn its way.
  const reordered = buildMyTeamsStepsFixture();
  reordered.classes[0].paths.impact.reverse();
  assert.deepEqual(stepsOf(reordered).stepsFor(TEAMS_PATH.IMPACT).map((step) => step.label), ['Warm-Up Recovery', NAMES.makeup, NAMES.exitTicket, NAMES.practice]);
  assert.equal(TEAMS_STEPS_SHOWN, 3);
});

test('a step says what it could add, how long it takes, when it closes, its limit and what it opens', () => {
  const [practice, exitTicket, makeup, recovery] = stepsOf().stepsFor(TEAMS_PATH.IMPACT);
  assert.equal(practice.gainLabel, 'Could add up to about 15 points');
  assert.equal(practice.effortLabel, 'Medium');
  assert.match(practice.closesLabel, /^Closes \w{3}, Dec 4$/);
  assert.deepEqual(practice.notes, ['Doing this can open Warm-Up Recovery.']);
  assert.deepEqual(practice.action, { id: 'step', label: 'Open this work', target: { assignmentId: WORK.lesson1, section: 'practice', kind: 'assignment' }, primary: true });
  assert.deepEqual([exitTicket.effortLabel, exitTicket.notes], ['Quick', []]);
  // One make-up, two grades, one limit.
  assert.deepEqual(makeup.notes, ['Raises 2 grades: Unit 3 Test and Unit 3 Quiz.', 'The most it can give is 70.']);
  assert.equal(makeup.gainLabel, 'Could add up to about 10 points');
  // A Recovery: a student's word for it, its limit, no closing date, and where it leads.
  assert.equal(recovery.label, 'Warm-Up Recovery');
  assert.equal(recovery.closesLabel, null);
  assert.deepEqual(recovery.notes, ['The most it can give is 85.', 'Practice opens a Recovery. If it is locked, it will say what to do.']);
  assert.deepEqual(recovery.action.target, { assignmentId: WORK.lesson1, section: 'warmup', kind: 'recovery' });
  assert.equal(recovery.action.label, 'Go to Recovery');
});

test('the best the student can reach and the goals are read, never worked out', () => {
  const steps = stepsOf();
  assert.equal(steps.best.line, 'You can still reach 83.');
  assert.equal(steps.best.askTeacher, null);
  assert.deepEqual(steps.goals.map((goal) => [goal.line, goal.steps.length]), [['Get to 70: 3 steps', 3], ['Get to 80: 4 steps', 4]]);
  assert.ok(steps.goals.every((goal) => goal.note === 'This is possible, not promised. It needs full marks on each step.'));
  // Whatever the server says is what is said.
  const other = buildMyTeamsStepsFixture();
  other.classes[0].possible = { shown: true, best: 61, ifNothing: 38, askTeacher: 2 };
  other.classes[0].goals = [{ target: 70, reachable: false, steps: [], reaches: 61 }, { target: 80, reachable: true, steps: [MAKEUP_MOVE], reaches: 80 }];
  const said = stepsOf(other);
  assert.equal(said.best.line, 'You can still reach 61.');
  assert.equal(said.best.askTeacher, '2 missing grades are not in this number. Ask your teacher how to make them up.');
  assert.deepEqual(said.goals[0], { target: 70, reachable: false, line: '70 is out of reach with the work that is open now. The most you can reach is 61.', steps: [], note: 'Talk to your teacher about other ways to raise your grade.' });
  assert.equal(said.goals[1].line, 'Get to 80: 1 step');
  // A goal that also needs the teacher's own coming work says so, with or without a step.
  other.classes[0].goals = [{ target: 70, reachable: true, steps: [MAKEUP_MOVE], withOther: 2, reaches: 72 }, { target: 80, reachable: true, steps: [], withOther: 1, reaches: 80 }];
  const shared = stepsOf(other).goals;
  assert.deepEqual(shared.map((goal) => [goal.line, goal.note]), [
    ['Get to 70: 1 step', 'This is possible, not promised. It also needs full marks on the coming work your teacher grades.'],
    ['Get to 80', 'This is possible, not promised. It also needs full marks on the coming work your teacher grades.'],
  ]);
  // Not above where the student already is: said as the most, not as "still".
  other.classes[0].possible.best = 57;
  assert.equal(stepsOf(other).best.line, 'The most you can reach from here is 57.');
});

test('nothing is drawn from an answer with no steps, a withheld estimate, or a malformed step', () => {
  // The server before this change (the hand-written fixture): no steps at all.
  assert.equal(stepsOf(buildMyTeamsGradesFixture()), null);
  const withheld = buildMyTeamsStepsFixture();
  Object.assign(withheld.classes[0], { possible: { shown: false, best: null, ifNothing: null, askTeacher: 0 }, moves: [], paths: { impact: [], fast: [], soon: [] }, goals: [] });
  assert.equal(stepsOf(withheld), null);
  const broken = buildMyTeamsStepsFixture();
  broken.classes[0].moves.push(
    { key: 'x', kind: 'teleport', label: 'Nope', open: { assignmentId: 'a' }, raises: [{ key: 'k', from: 0, to: 1, max: 100 }] },
    { key: 'y', kind: 'assignment', label: 'No work', open: {}, raises: [{ key: 'k', from: 0, to: 1, max: 100 }] },
    { key: 'z', kind: 'assignment', label: 'Raises nothing', open: { assignmentId: 'a' }, raises: [{ key: 'k', from: 5, to: 1, max: 100 }] },
  );
  broken.classes[0].paths.impact.unshift('x', 'not-a-step');
  broken.classes[0].goals.push({ target: 90, reachable: true, steps: ['not-a-step'], reaches: 95 });
  const readBack = readTeamsNextSteps(classOf(broken).next);
  assert.equal(readBack.moves.length, 4);
  assert.equal(readBack.paths.impact.length, 4);
  assert.equal(readBack.goals.at(-1).reachable, false, 'a goal whose steps are not on the screen is not called reachable');
  assert.equal(readTeamsNextSteps(null).sandboxWarning, null);
});

test('the what-if has one box per piece of work, and a score is sent for the work', () => {
  const grades = classOf();
  const boxes = realisticBoxes(grades);
  assert.deepEqual(boxes.map((box) => [box.kind, box.label, box.min, box.max]), [
    [TEAMS_BOX.WORK, NAMES.practice, 0, 100], [TEAMS_BOX.WORK, NAMES.exitTicket, 0, 100], [TEAMS_BOX.WORK, NAMES.makeup, 0, 100], [TEAMS_BOX.WORK, 'Warm-Up Recovery', 0, 100],
  ]);
  const makeup = boxes[2];
  assert.equal(makeup.hint, 'Type your score on this work, 0 to 100. It changes Unit 3 Test and Unit 3 Quiz. Each grade can go up to 70.');
  assert.equal(boxes[0].hint, 'Type your score on this work, 0 to 100.');
  // No grade a step moves has a box of its own: it cannot be typed twice.
  assert.ok(!boxes.some((box) => box.kind === TEAMS_BOX.GRADE));
  const built = buildStepsWhatIfRequest(CLASS, boxes, { [makeup.id]: ' 95 ' });
  assert.deepEqual(built, { request: { classId: CLASS, scores: {}, moves: { [MAKEUP_MOVE]: 95 } }, errors: {}, ready: true });
  // Out of range, or not a number: said, and not sent.
  const refused = buildStepsWhatIfRequest(CLASS, boxes, { [makeup.id]: '150', [boxes[0].id]: 'lots', [boxes[1].id]: '80' });
  assert.deepEqual(refused.errors, { [makeup.id]: 'Type a number from 0 to 100.', [boxes[0].id]: 'Type a number.' });
  assert.equal(refused.ready, false);
  assert.equal(buildStepsWhatIfRequest(CLASS, boxes, {}).ready, false, 'nothing typed, nothing to ask');
  // A grade no step moves (a teacher's own coming assignment) keeps its own box and range.
  const withOwn = classOf();
  withOwn.items.push({ ...withOwn.items[0], key: 'teams|x|P', name: 'Project', whatIf: { min: 0, max: 50 }, sandbox: null });
  const own = realisticBoxes(withOwn).at(-1);
  assert.deepEqual([own.kind, own.label, own.max, own.hint], [TEAMS_BOX.GRADE, 'Project', 50, 'You can type 0 to 50.']);
  assert.deepEqual(buildStepsWhatIfRequest(CLASS, [own], { [own.id]: '45' }).request, { classId: CLASS, scores: { 'teams|x|P': 45 }, moves: {} });
});

test('the sandbox has a box for every grade the server gave a range, and asks as a sandbox', () => {
  const boxes = sandboxBoxes(classOf());
  assert.deepEqual(boxes.map((box) => box.label).sort(), [NAMES.homework, NAMES.test, NAMES.quiz, NAMES.warmup, NAMES.practice, NAMES.exitTicket].sort());
  const testBox = boxes.find((box) => box.label === NAMES.test);
  assert.deepEqual([testBox.min, testBox.max, testBox.now, testBox.hint], [0, 100, 'Now: 40', 'You can type 0 to 100.']);
  assert.deepEqual(buildStepsWhatIfRequest(CLASS, boxes, { [testBox.id]: '100' }, { sandbox: true }).request, { classId: CLASS, scores: { [TEST_KEY]: 100 }, moves: {}, sandbox: true });
  // A grade with no sandbox range from the server (a code, a grade that does not count) has no box.
  const none = classOf();
  none.items.forEach((item) => { item.sandbox = null; });
  assert.deepEqual(sandboxBoxes(none), []);
});

test('an answer is said as the server gave it: an estimate, or pretend with the realistic average beside it', () => {
  const real = normalizeMyTeamsGrades(buildMyTeamsStepsWhatIfFixture({ whatIf: { moves: { [MAKEUP_MOVE]: 95 } } }));
  assert.deepEqual(describeStepsWhatIfAnswer(real, CLASS), { line: 'With those scores, your average would be 67.', second: null, disclaimer: WHAT_IF_DISCLAIMER, pretend: false });
  const pretend = normalizeMyTeamsGrades(buildMyTeamsStepsWhatIfFixture({ whatIf: { scores: { [TEST_KEY]: 100 }, sandbox: true } }));
  assert.deepEqual(describeStepsWhatIfAnswer(pretend, CLASS, { sandbox: true }), { line: 'Pretend average: 69.', second: 'With what you can still earn: 63.', disclaimer: SANDBOX_DISCLAIMER, pretend: true });
  // A pretend answer is never shown as an estimate, nor an estimate as pretend.
  assert.equal(describeStepsWhatIfAnswer(pretend, CLASS), null);
  assert.equal(describeStepsWhatIfAnswer(real, CLASS, { sandbox: true }), null);
  assert.equal(describeStepsWhatIfAnswer(real, 'another-class'), null);
  const homework = normalizeMyTeamsGrades(buildMyTeamsStepsWhatIfFixture({ whatIf: { scores: { [`teams|${TEAMS_STEPS_SECTION}|HW`]: 100 }, sandbox: true } }));
  assert.equal(describeStepsWhatIfAnswer(homework, CLASS, { sandbox: true }).second, 'None of these scores can still be earned.');
});

test('a work score and the sandbox reach the callable, and only when asked for', async () => {
  const asked = [];
  const service = async () => ({ loadMyTeamsWhatIf: async (request) => { asked.push(request); return buildMyTeamsStepsWhatIfFixture({ whatIf: request }); } });
  const answer = await requestMyTeamsWhatIf({ classId: CLASS, scores: {}, moves: { [MAKEUP_MOVE]: 95 } }, { service });
  assert.deepEqual(asked[0], { classId: CLASS, scores: {}, moves: { [MAKEUP_MOVE]: 95 } });
  await requestMyTeamsWhatIf({ classId: CLASS, scores: { [TEST_KEY]: 100 }, sandbox: true }, { service });
  assert.deepEqual(asked[1], { classId: CLASS, scores: { [TEST_KEY]: 100 }, sandbox: true });
  await requestMyTeamsWhatIf({ classId: CLASS, scores: { [TEST_KEY]: 60 }, sandbox: 'yes' }, { service });
  assert.deepEqual(asked[2], { classId: CLASS, scores: { [TEST_KEY]: 60 } }, 'only `true` is the sandbox');
  assert.equal(answer.classes[0].whatIf.average, 67);
  // The service sends `moves` and `sandbox` only when there is one to send.
  const source = executableSource(read('src/services/myTeamsGradesService.js'));
  assert.match(source, /export const loadMyTeamsWhatIf = \(\{ classId, scores, moves, sandbox \}\) => call\(\{\s*whatIf: \{/);
  assert.match(source, /\.\.\.\(moves && Object\.keys\(moves\)\.length \? \{ moves \} : null\),/);
  assert.match(source, /\.\.\.\(sandbox === true \? \{ sandbox: true \} : null\),/);
});

test('on the screen: the best, the goals, three steps and the choice of order; Hide grade masks the numbers', async () => {
  await withServer(async (server) => {
    const { default: TeamsNextSteps } = await server.ssrLoadModule('/src/components/student/TeamsNextSteps.jsx');
    const markup = renderToStaticMarkup(React.createElement(TeamsNextSteps, { steps: stepsOf(), onAction: () => {} }));
    const words = text(markup);
    assert.match(words, /^You can still reach 83\. .* Get to 70: 3 steps : .* Get to 80: 4 steps : .* This is possible, not promised\. It needs full marks on each step\. Your next steps Biggest boost Quickest Closing soon /);
    assert.equal([...words.matchAll(/This is possible, not promised/g)].length, 1, 'said once');
    assert.equal([...markup.matchAll(/<article data-teams-step=/g)].length, TEAMS_STEPS_SHOWN);
    assert.match(markup, /data-teams-path="impact" aria-pressed="true"/);
    assert.match(markup, /data-teams-steps-more="true" aria-expanded="false"[^>]*>Show 1 more</);
    assert.match(markup, new RegExp(`aria-label="Open this work: ${NAMES.practice}"`));
    const hidden = text(renderToStaticMarkup(React.createElement(TeamsNextSteps, { steps: stepsOf(), hidden: true, onAction: () => {} })));
    assert.doesNotMatch(hidden, /83|Get to|Could add/);
    assert.match(hidden, /Your next steps/);
    assert.ok(hidden.includes(NAMES.practice));
    assert.equal(renderToStaticMarkup(React.createElement(TeamsNextSteps, { steps: null })), '');
  });
});

test('the tool opens on what can still be earned; "Try any score" is behind the server\'s warning', async () => {
  await withServer(async (server) => {
    const { default: TeamsWhatIfTool } = await server.ssrLoadModule('/src/components/student/TeamsWhatIfTool.jsx');
    const grades = classOf();
    const markup = renderToStaticMarkup(React.createElement(TeamsWhatIfTool, { classGrades: grades, sandboxWarning: grades.next.sandboxWarning, onWhatIf: async () => null }));
    assert.match(markup, /data-teams-what-if-tool="real"/);
    assert.match(markup, /data-teams-what-if-mode="real" aria-pressed="true"/);
    assert.equal([...markup.matchAll(/data-teams-what-if-box=/g)].length, 4);
    assert.doesNotMatch(markup, /data-teams-sandbox-banner/);
    // With no warning from the server there is no "Try any score" at all.
    assert.doesNotMatch(renderToStaticMarkup(React.createElement(TeamsWhatIfTool, { classGrades: grades, sandboxWarning: null, onWhatIf: async () => null })), /Try any score/);
  });
  // The warning stands between the choice and the boxes: the form is drawn
  // only once `agreed`, and `agreed` is set only by Continue, which cannot be
  // pressed before the tick.
  const tool = executableSource(read('src/components/student/TeamsWhatIfTool.jsx'));
  assert.match(tool, /\{sandbox && !agreed \? \(\s*<div data-teams-sandbox-warning/);
  assert.match(tool, /<p style=\{[^}]*\}\}>\{sandboxWarning\}<\/p>/, 'the server\'s sentence, as given');
  assert.match(tool, /data-teams-sandbox-continue disabled=\{!ticked\} onClick=\{\(\) => setAgreed\(true\)\}/);
  assert.equal([...tool.matchAll(/setAgreed\(/g)].length, 1, 'nothing else agrees for the student');
  assert.match(tool, /const \[agreed, setAgreed\] = useState\(false\);/, 'never remembered past this visit');
  assert.doesNotMatch(tool, /localStorage|sessionStorage/);
  // The server's own warning is the one sent.
  assert.equal(classOf().next.sandboxWarning, SANDBOX_WARNING);
});

test('the card draws the steps under the average and the tool in place of the grade-by-grade what-if', () => {
  const card = executableSource(read('src/components/student/MyTeamsGrade.jsx'));
  assert.match(card, /const TeamsWhatIfTool = lazy\(\(\) => import\('\.\/TeamsWhatIfTool\.jsx'\)\);/, 'the tool loads when it is opened');
  assert.doesNotMatch(card, /^import [^;]*TeamsWhatIfTool[^;]*;$/m);
  assert.match(card, /<TeamsNextSteps steps=\{nextSteps\} hidden=\{hidden\} onAction=\{onAction\}/);
  assert.ok(card.indexOf('<TeamsNextSteps') > card.indexOf('data-teams-average') && card.indexOf('<TeamsNextSteps') < card.indexOf('data-teams-filter='), 'under the average, above the grades');
  // An answer without the sandbox warning (the server before this change) keeps the what-if it had.
  assert.match(card, /classGrades\.next\.sandboxWarning\s*(?:\/\/[^\n]*\s*)*\? gradebook\.projected && onWhatIf && <TeamsWhatIfDoor[^:]*: <TeamsWhatIf gradebook=\{gradebook\}/);
  const center = executableSource(read('src/components/student/StudentGradeCenter.jsx'));
  assert.match(center, /const nextSteps = useMemo\(\(\) => buildTeamsNextSteps\(shown, \{ now: new Date\(\) \}\), \[shown\]\);/);
  assert.match(center, /nextSteps=\{nextSteps\}\s*classGrades=\{shown\}/);
});

test('none of it is in a student\'s first load', () => {
  const graph = firstLoadGraph();
  assert.ok(graph.has(path.join(repo, 'src/App.jsx')) && graph.size > 200, `only ${graph.size} modules reached`);
  for (const file of [
    'src/platform/student/teamsNextStepsModel.js',
    'src/components/student/TeamsNextSteps.jsx',
    'src/components/student/TeamsWhatIfTool.jsx',
    'src/components/student/teamsGradeStyles.js',
    // "Up 4 since Monday", "Done since last time" and "Closes tomorrow" (phase 5).
    'src/platform/student/teamsProgressMemory.js',
    'src/platform/student/useTeamsProgress.js',
  ]) {
    const key = path.join(repo, file);
    assert.ok(!graph.has(key), `${file} is in the first load: ${graph.has(key) ? chainTo(graph, key) : ''}`);
  }
});
