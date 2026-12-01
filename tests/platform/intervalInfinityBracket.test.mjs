import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

import * as serverIntervalMath from '../../functions/shared/toolMath/intervalNumberLine/intervalMath.mjs';
import * as browserIntervalMath from '../../src/tools/intervalNumberLine/intervalMath.js';
import { parseCanonicalIntervalNotation, sameIntervalNotation } from '../../functions/shared/answerEquivalence.mjs';
import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';
import { pathAnalysisTextMatches, pathIntervalNotationMatches } from '../../functions/shared/pathToolContracts.mjs';
import { gradeAnalysisPart } from '../../functions/shared/toolMath/graphWorkspace/graphWorkspaceModel.mjs';
import { gradeStage } from '../../functions/shared/toolMath/workflow/workflowGrading.mjs';
import intervalNumberLineGrader from '../../functions/shared/serverGrading/tools/intervalNumberLine.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { gradeToolCheck } from '../../src/tools/shared/sharedToolGrading.js';
import { gradeFieldResponse } from '../../src/platform/simulation/teacherPathRuntime.js';
import { GENERIC_MISS_MESSAGES, OPEN_ITEM_CHECKS, genericMissCheck } from '../../src/platform/supports/feedback/genericMissChecks.js';
import { loadLanguagePack, translateWithPack } from '../../src/platform/language/translationProviders.js';

import * as N from '../../functions/shared/numberLineSets.mjs';
import { generateQuestionForSlot, publicRushQuestion } from '../../functions/shared/graphFeatureGenerator.mjs';
import { GRAPH_FEATURE, QUESTION_TIER } from '../../functions/shared/graphFeatureRegistry.mjs';
import { applyRushAttempts } from '../../functions/shared/graphFeatureRush.mjs';
import { RUSH_ATTEMPT_KIND } from '../../functions/shared/graphFeatureRushRules.mjs';
import { correctCountStrategy } from '../../functions/shared/liveChallengeScoring.mjs';
import { RUSH_FEEDBACK, createRushSession, recordCheck } from '../../src/platform/liveChallenge/rushSession.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const require = createRequire(import.meta.url);
const { gradeResponse: serverFieldGrade } = require('../../functions/lib/mathPath.js');

/*
 * A SQUARE BRACKET ON ∞ IS WRONG, EVERYWHERE INTERVAL NOTATION IS GRADED
 * (tgp-u1-2, docs/reviews/2026-11-21-thanksgiving-packet-tool-check.md).
 *
 * `[-1, ∞]` was marked right: both interval readers turned a `]` on ∞ into
 * `)` without saying so. ∞ is never included, so it is not interval
 * notation. A STUDENT's text is now read strictly by every reader; an
 * authored KEY is read as its author meant it (`infinityBrackets: 'round'`),
 * so a key written that way still has its one right answer. Live Challenge
 * rushes build answers from taps, never from text, so no rush verdict moves.
 */

const KEY = [{ min: -1, max: 'inf', minClosed: true }];
const RIGHT = ['[-1, ∞)', '[−1, ∞)', '[-1,\\infty)', '\\left[-1,\\infty\\right)', '[-1, inf)', '[-1, infinity)', '\\lbrack -1, \\infty)'];
const SQUARE_ON_INFINITY = ['[−1, ∞]', '[-1, inf]', '[-1,∞]', '[-1,\\infty]', '\\left[-1,\\infty\\right]', '[-1, infinity]', '\\lbrack -1,\\infty\\rbrack', '[-1, +∞]'];
// Each side and the union: −∞ with `[`, ∞ with `]`, and both.
const LEFT_RAY_KEY = [{ min: null, max: 3, maxClosed: true }];
const SQUARE_ON_MINUS_INFINITY = ['[-∞, 3]', '[−∞, 3]', '[-\\infty,3]', '[-inf, 3]'];
const UNION_KEY = [{ min: null, max: -3, maxClosed: true }, { min: 2, max: null }];
const SQUARE_IN_UNION = ['(-∞, -3] ∪ (2, ∞]', '[-∞, -3] ∪ (2, ∞)', '(-\\infty,-3]\\cup(2,\\infty]', '(-inf, -3] U (2, inf]'];

/* ------------------------------- the readers ------------------------------- */

test('the number line tool\'s reader: a square bracket on ∞ is wrong, a round one right', () => {
  const { notationMatchesFlexible, parseFlexibleIntervalNotation } = serverIntervalMath;
  RIGHT.forEach((text) => assert.equal(notationMatchesFlexible(text, KEY), true, text));
  SQUARE_ON_INFINITY.forEach((text) => {
    assert.equal(parseFlexibleIntervalNotation(text), null, text);
    assert.equal(notationMatchesFlexible(text, KEY), false, text);
  });
  SQUARE_ON_MINUS_INFINITY.forEach((text) => assert.equal(notationMatchesFlexible(text, LEFT_RAY_KEY), false, text));
  assert.equal(notationMatchesFlexible('(-∞, 3]', LEFT_RAY_KEY), true);
  SQUARE_IN_UNION.forEach((text) => assert.equal(notationMatchesFlexible(text, UNION_KEY), false, text));
  assert.equal(notationMatchesFlexible('(-∞, -3] ∪ (2, ∞)', UNION_KEY), true);
  // A finite closed end is still a closed end.
  assert.equal(notationMatchesFlexible('[-3, 5]', [{ min: -3, max: 5, minClosed: true, maxClosed: true }]), true);
});

test('squareBracketOnInfinity names exactly that mistake', () => {
  const { squareBracketOnInfinity } = serverIntervalMath;
  [...SQUARE_ON_INFINITY, ...SQUARE_ON_MINUS_INFINITY, ...SQUARE_IN_UNION, '[-2, ∞]', '[-inf,4)u(4,inf]'].forEach((text) => assert.equal(squareBracketOnInfinity(text), true, text));
  [...RIGHT, '(-∞, 3]', '[-3, 5]', '(-∞, -3] ∪ (2, ∞)', '', 'x ≥ -1', '[-1, ∞', 'nonsense'].forEach((text) => assert.equal(squareBracketOnInfinity(text), false, text));
});

test('the canonical reader: strict by default, the round reading only when asked for (an authored key)', () => {
  SQUARE_ON_INFINITY.filter((text) => !text.includes('+')).forEach((text) => {
    assert.equal(parseCanonicalIntervalNotation(text), null, text);
    assert.deepEqual(parseCanonicalIntervalNotation(text, { infinityBrackets: 'round' }), [{ min: -1, max: Infinity, minClosed: true, maxClosed: false }], text);
  });
  SQUARE_ON_MINUS_INFINITY.forEach((text) => assert.equal(parseCanonicalIntervalNotation(text), null, text));
  SQUARE_IN_UNION.forEach((text) => assert.equal(parseCanonicalIntervalNotation(text), null, text));
  // An unknown mode is the strict one.
  assert.equal(parseCanonicalIntervalNotation('[-1, ∞]', { infinityBrackets: 'anything' }), null);
  // intervalMath's canonical wrappers.
  assert.equal(serverIntervalMath.notationMatches('[-1, ∞]', KEY), false);
  assert.equal(serverIntervalMath.notationMatches('[-1, ∞)', KEY), true);
  assert.equal(serverIntervalMath.parseIntervalNotation('[-1, ∞]'), null);
  assert.ok(serverIntervalMath.parseIntervalNotation('[-1, ∞]', { infinityBrackets: 'round' }));
});

test('sameIntervalNotation: the student read strictly, the key as meant — a key written [-1, ∞] keeps its one right answer', () => {
  RIGHT.forEach((text) => assert.equal(sameIntervalNotation(text, '[-1, ∞)'), true, text));
  SQUARE_ON_INFINITY.forEach((text) => assert.equal(sameIntervalNotation(text, '[-1, ∞)'), false, text));
  SQUARE_IN_UNION.forEach((text) => assert.equal(sameIntervalNotation(text, '(-inf,-3]u(2,inf)'), false, text));
  // A malformed key: answerable, and only by the right notation.
  assert.equal(sameIntervalNotation('[-1, ∞)', '[-1, ∞]'), true);
  assert.equal(sameIntervalNotation('[-1, ∞]', '[-1, ∞]'), false, 'the same wrong text is still wrong');
});

test('a typed interval box (Path field, its teacher preview, an assignment box, a workflow stage) marks a square bracket on ∞ wrong', async () => {
  const grading = { fields: [{ id: 'a', expected: '[-1, \\infty)', accepted: [], equivalence: 'interval', numericTolerance: 0 }] };
  for (const typed of SQUARE_ON_INFINITY) {
    const response = { responses: { a: typed } };
    assert.equal((await serverFieldGrade(grading, response)).isCorrect, false, `server: ${typed}`);
    assert.equal(gradeFieldResponse(grading, response).isCorrect, false, `teacher preview: ${typed}`);
    assert.equal(matchesFieldAnswer(typed, { answer: '[-1, \\infty)', inputProfile: 'interval' }), false, `assignment box: ${typed}`);
  }
  for (const typed of RIGHT) {
    const response = { responses: { a: typed } };
    assert.equal((await serverFieldGrade(grading, response)).isCorrect, true, `server: ${typed}`);
    assert.equal(gradeFieldResponse(grading, response).isCorrect, true, `teacher preview: ${typed}`);
  }
  const stage = { id: 'dom', kind: 'domainInput', notation: 'interval', prompt: 'Domain' };
  assert.equal(gradeStage({ stage, rule: '[-1, inf)', responses: { dom: '[-1, \\infty]' } }).isCorrect, false);
  assert.equal(gradeStage({ stage, rule: '[-1, inf)', responses: { dom: '[-1, \\infty)' } }).isCorrect, true);
});

test('Graph Analysis and My Math Path: domain and range boxes, and the Path number line', () => {
  const part = (kind, acceptedAnswers) => ({ id: kind, label: kind, kind, notation: 'interval', acceptedAnswers });
  const answer = (part, typed) => gradeAnalysisPart(part, { answers: { [part.id]: typed } }).isCorrect;
  const domain = part('domain', ['[-1,inf)']);
  RIGHT.forEach((typed) => assert.equal(answer(domain, typed), true, typed));
  SQUARE_ON_INFINITY.forEach((typed) => assert.equal(answer(domain, typed), false, typed));
  const decreasing = part('decreasing', ['(-inf,-3]u(2,inf)']);
  SQUARE_IN_UNION.forEach((typed) => assert.equal(answer(decreasing, typed), false, typed));
  // Listed pieces (the increasing/decreasing kinds) are read the same way.
  assert.equal(answer(decreasing, '(-\\infty,-3], (2,\\infty]'), false);
  assert.equal(answer(decreasing, '(-\\infty,-3], (2,\\infty)'), true);
  // A key authored with the square bracket still has its answer, and the
  // same wrong text does not match it through the text fallback.
  const malformed = part('range', ['[-1, ∞]']);
  assert.equal(answer(malformed, '[-1, ∞)'), true);
  assert.equal(answer(malformed, '[-1, ∞]'), false);
  assert.equal(pathAnalysisTextMatches('[-1,\\infty]', ['[-1,\\infty]'], { kind: 'domain' }), false);
  // "Does not exist" keys keep their text fallback.
  assert.equal(pathAnalysisTextMatches('none', ['none'], { kind: 'domain' }), true);
  // The Path number line's notation stage.
  assert.equal(pathIntervalNotationMatches('[-1, ∞]', KEY), false);
  assert.equal(pathIntervalNotationMatches('[-1, ∞)', KEY), true);
});

/* ------------------------- browser and server parity ------------------------ */

test('parity: the browser\'s interval math IS the server\'s, and every verdict agrees on every spelling', () => {
  for (const name of ['parseFlexibleIntervalNotation', 'notationMatchesFlexible', 'squareBracketOnInfinity', 'parseIntervalNotation', 'notationMatches', 'INFINITY_BRACKET_MESSAGE']) {
    assert.equal(browserIntervalMath[name], serverIntervalMath[name], `${name}: one definition`);
  }
  const question = { type: 'intervalNumberLine', prompt: 'Graph x ≥ −1.', min: -10, max: 10, intervals: KEY, ask: ['graph', 'interval'] };
  const graph = [{ min: -1, max: Infinity, minClosed: true, maxClosed: false }];
  for (const notation of [...RIGHT, ...SQUARE_ON_INFINITY]) {
    const browser = gradeToolCheck(intervalNumberLineGrader, question, { intervals: graph, notation, inequality: '' });
    const server = gradeServerResponse({ question, response: JSON.parse(JSON.stringify(browser.toolResponse)) });
    assert.equal(server.isCorrect, browser.isCorrect, `isCorrect parity: ${notation}`);
    assert.deepEqual(server.parts, browser.parts, `parts parity: ${notation}`);
    assert.equal(browser.isCorrect, RIGHT.includes(notation), notation);
    assert.equal(browser.parts.find((p) => p.id === 'graph').isCorrect, true, 'the graph is right either way');
  }
});

/* -------------------------------- the message ------------------------------- */

test('the student is told "Infinity always takes a round bracket." — by the number line, and by the shared miss check while the item is open', async () => {
  assert.equal(serverIntervalMath.INFINITY_BRACKET_MESSAGE, 'Infinity always takes a round bracket.');
  assert.equal(GENERIC_MISS_MESSAGES['interval-infinity-bracket'], 'Infinity always takes a round bracket.');
  assert.ok(OPEN_ITEM_CHECKS.includes('interval-infinity-bracket'), 'a rule of the notation, said while attempts are left');
  for (const student of ['[-1, \\infty]', '[-1, ∞]', '\\left[-1,\\infty\\right]', '[-2, inf]']) {
    assert.deepEqual(genericMissCheck({ student, expected: '[-1, \\infty)' }), { check: 'interval-infinity-bracket', message: 'Infinity always takes a round bracket.' }, student);
  }
  // A key written with the square bracket is still read as interval notation.
  assert.equal(genericMissCheck({ student: '[-1, ∞]', expected: '[-1, ∞]' })?.check, 'interval-infinity-bracket');
  // Not said of a round bracket, of a finite closed end, or where no interval is asked.
  assert.equal(genericMissCheck({ student: '(-1, \\infty)', expected: '[-1, \\infty)' }), null);
  assert.equal(genericMissCheck({ student: '[-1, 5]', expected: '[-1, 5)' }), null);
  assert.equal(genericMissCheck({ student: '[-1, ∞]', expected: '7' }), null);

  // The number line says it for a missed notation stage (and only then).
  const tool = executableSource(readFileSync(new URL('../../src/tools/intervalNumberLine/IntervalNumberLine.jsx', import.meta.url), 'utf8'));
  const intervalBranch = region(tool, "if (stageMissed('interval')) {", "if (stageMissed('inequality'))");
  assert.match(intervalBranch, /if \(squareBracketOnInfinity\(feedback\.response\?\.notation \?\? notation\)\) return INFINITY_BRACKET_MESSAGE;/);

  // Its Spanish.
  const pack = await loadLanguagePack('es');
  assert.equal(translateWithPack('Infinity always takes a round bracket.', pack).text, 'El infinito siempre lleva paréntesis, nunca corchete.');
});

/* -------------------------------- Live Challenge ------------------------------ */

const play = (question, drawing) => applyRushAttempts({
  player: {}, roundIndex: 0, questionFor: () => question, arrivedAtMs: 30_000, arrivalElapsedMs: 30_000, poolSize: 1, strategy: correctCountStrategy,
  attempts: [{ attemptId: 'c', questionIndex: 0, kind: RUSH_ATTEMPT_KIND.CHECK, drawing: N.drawingToPlain(drawing), clientElapsedMs: 0 }],
}).verdicts[0].verdict;

test('Live Challenge: a domain tapped with an arrow for ∞ is right on the device and on the server, and its notation takes a round bracket', () => {
  // y = √(x − h): domain [h, ∞), tapped as a closed dot at h and the right arrow.
  const server = generateQuestionForSlot({ slot: { family: 'squareRoot', feature: GRAPH_FEATURE.DOMAIN, variant: 'endpoint', tier: QUESTION_TIER.EASY }, seedText: 'infinity-bracket' });
  const question = publicRushQuestion(server);
  const answer = N.setFromPlain(question.targets[0].set);
  const h = answer[0].lo.n / answer[0].lo.d;
  const tapped = N.toggleArrow(N.tapNumber(N.EMPTY_DRAWING, h), 'right');
  assert.equal(tapped.right, true);
  assert.equal(play(server, tapped), 'hit', 'server');
  const session = Object.freeze({ ...createRushSession({ roundIndex: 0, serverState: { cursor: 0 }, questions: [question, { ...question, questionIndex: 1 }], poolSize: 2 }), drawing: tapped });
  assert.equal(recordCheck(session, { nowMs: 0, elapsedMs: 0, attemptId: 'd' }).session.feedback.kind, RUSH_FEEDBACK.COMPLETE, 'device');
  // What the rush shows for it is notation the strict readers accept.
  const shown = N.intervalNotation(N.drawingSet(tapped));
  assert.match(shown, /, ∞\)$/);
  assert.equal(serverIntervalMath.squareBracketOnInfinity(shown), false);
  assert.equal(serverIntervalMath.notationMatchesFlexible(shown, [{ min: h, max: null, minClosed: true }]), true, shown);
  assert.equal(sameIntervalNotation(shown, `[${h}, inf)`), true, shown);
});

test('Live Challenge: no tapped set, and no stored target, can carry a closed end at ∞', () => {
  // Every drawing the taps can make: up to two dots, open or closed, and either arrow.
  const drawings = [];
  for (const left of [false, true]) {
    for (const right of [false, true]) {
      for (const points of [[], [[-2, true]], [[-2, false]], [[-2, true], [3, false]], [[-2, false], [3, true]]]) {
        drawings.push({ points: points.map(([value, closed]) => ({ value, closed })), left, right });
      }
    }
  }
  for (const drawing of drawings) {
    const set = N.drawingSet(drawing);
    if (!set) continue;
    set.forEach((piece) => {
      if (piece.lo === null) assert.equal(piece.loClosed, false, JSON.stringify(drawing));
      if (piece.hi === null) assert.equal(piece.hiClosed, false, JSON.stringify(drawing));
    });
    assert.equal(serverIntervalMath.squareBracketOnInfinity(N.intervalNotation(set)), false, N.intervalNotation(set));
  }
  // A target tampered to say "closed at ∞" is read open, so it is the same set.
  assert.ok(N.setsEqual(N.setFromPlain([[1, true, null, true]]), N.setFromPlain([[1, true, null, false]])));
});
