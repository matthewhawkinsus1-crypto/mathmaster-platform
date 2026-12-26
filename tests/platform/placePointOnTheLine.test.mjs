import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import './helpers/placePointSwitchOn.mjs';

/*
 * PLACE A POINT, WITH ITS SWITCH ON: the six questions that use it, the rule,
 * the public copy, and the two graders (My Math Path's and the classroom's),
 * which must agree. Off as shipped: placePointSwitchedOff.test.mjs.
 */
const { samplePathInstances } = await import('../../functions/shared/pathQuestionGeneration.mjs');
const { auditPathQuestionQuality } = await import('../../functions/shared/pathQuestionQuality.mjs');
const { default: grader } = await import('../../functions/shared/serverGrading/tools/intervalNumberLine.mjs');
const { gradePlacedPoints, lineInWords, placeInWords, placePointFault, publicPlacePoint } = await import('../../functions/shared/toolMath/intervalNumberLine/placePoint.mjs');
const { RECAP_INSTANCE_DRAWS, RECAP_MIN_DISTINCT_INSTANCES } = await import('../../functions/shared/pathRecapWithheld.mjs');
const { isMathSegment, splitMathSegments } = await import('../../src/components/common/mathSegments.js');
const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const root = new URL('../../', import.meta.url);
const documents = (file) => JSON.parse(readFileSync(new URL(file, root), 'utf8')).documents;
const DRAFTS = ['6', '8'].flatMap((grade) => documents(`drafts/place-a-point/grade${grade}.json`));
const short = (question) => question.id.replace(/^mm_gen_\d_/, '');
const DRAWS = 40;

/** Where each point belongs, worked out from the words the student reads. */
const NUM = '-?\\d+(?:\\.\\d+)?';
const found = (text, pattern) => { const match = new RegExp(pattern).exec(text); assert.ok(match, `${pattern} in ${text}`); return match.slice(1).map(Number); };
const BELONGS = {
  '6_2B_place-opposite': (text) => { const [n] = found(text, `opposite of \\$(${NUM})\\$`); return { A: -n }; },
  '6_2C_location-between': (text) => { const [x] = found(text, `A at \\$(${NUM})\\$`); return { A: x }; },
  '6_2C_ordered-three': (text) => { const [A, B, C] = found(text, `A at \\$(${NUM})\\$, point B at \\$(${NUM})\\$, and point C at \\$(${NUM})\\$`); return { A, B, C }; },
  '6_2C_place-fractions': (text) => { const [a, d, b, e] = found(text, 'A at \\$-\\\\frac\\{(\\d+)\\}\\{(\\d+)\\}\\$ and point B at \\$\\\\frac\\{(\\d+)\\}\\{(\\d+)\\}\\$'); return { A: -a / d, B: b / e }; },
  '6_2C_place-two-forms': (text) => { const [w, n, d, B] = found(text, `A at \\$-(\\d+)\\\\frac\\{(\\d+)\\}\\{(\\d+)\\}\\$ and point B at \\$(${NUM})\\$`); return { A: -(w + n / d), B }; },
  '8_2B_place-root': (text) => { const [n] = found(text, '\\\\sqrt\\{ (\\d+) \\}'); return { A: Math.sqrt(n) }; },
};
const issue = async (question) => {
  const plan = await mathPath.buildIssuePlan(question);
  assert.equal(plan.issuable, true, `${question.id}: ${plan.reason}`);
  return { grading: plan.privateGrading, tool: plan.toolPayload.tool, served: mathPath.buildSanitizedQuestion(question, { questionInstanceId: 'qi-points', attemptsAllowed: 3, toolPayload: plan.toolPayload }) };
};
const asWork = (places) => ({ points: Object.entries(places).map(([label, value]) => ({ label, value })) });
const inPath = async (grading, work) => (await mathPath.gradePathToolResponse(grading, { raw: work })).isCorrect;
const inClass = (question, work) => { const result = grader.grade(question, work); assert.equal(result.graded, true, result.reason); return result.isCorrect; };

test('six questions, two of them in place of one that asked in words', () => {
  assert.deepEqual(DRAFTS.map(short), Object.keys(BELONGS));
  const bank = new Map(['6', '8'].flatMap((grade) => documents(`seed/pathQuestionBank/grade${grade}_pathQuestionBank_seed.json`)).map((entry) => [entry.id, entry]));
  for (const draft of DRAFTS) assert.equal(draft.familyVersion, (bank.get(draft.id)?.familyVersion || 0) + 1, draft.id);
  assert.equal(DRAFTS.filter((draft) => bank.has(draft.id)).length, 2);
});

for (const draft of DRAFTS) {
  test(`${short(draft)}: every place on the line is marked by the rule, in My Math Path and in class, on ${DRAWS} draws`, async () => {
    for (const { question, reason } of samplePathInstances(draft, DRAWS)) {
      assert.ok(question, reason);
      const { grading, tool, served } = await issue(question);
      const belongs = BELONGS[short(draft)](question.prompt);
      assert.deepEqual(tool.points, Object.keys(belongs).map((label) => ({ label })), 'the browser is sent names only');
      assert.doesNotMatch(JSON.stringify(served), /"value"|"tolerance"|"expected/);
      const places = Array.from({ length: Math.round((tool.max - tool.min) / tool.snapStep) + 1 }, (_, index) => Number((Math.round(tool.min / tool.snapStep + index) * tool.snapStep).toFixed(10)));
      const right = Object.fromEntries(Object.entries(belongs).map(([label, value]) => [label, places.reduce((best, at) => (Math.abs(at - value) < Math.abs(best - value) ? at : best))]));
      const both = async (work, verdict) => {
        assert.equal(await inPath(grading, work), verdict, `${question.prompt} ${JSON.stringify(work)}`);
        assert.equal(inClass(question, work), verdict, `${question.prompt} ${JSON.stringify(work)}`);
      };
      await both(asWork(right), true);
      await both({ points: asWork(right).points.reverse() }, true);
      // Every place a point can be put: right exactly where the stated rule says.
      const [first] = Object.keys(belongs);
      let near = 0;
      for (const at of places) {
        const verdict = Math.abs(at - belongs[first]) <= tool.pointTolerance + 1e-9;
        near += verdict ? 1 : 0;
        assert.equal(await inPath(grading, asWork({ ...right, [first]: at })), verdict, `${question.prompt} ${first} at ${at}`);
      }
      assert.ok(tool.pointTolerance === 0 ? near === 1 : near >= 1 && near <= 3, `${near} right places`);
      assert.ok(places.length - near >= 3);
      // The usual mistakes: the other side of zero, a point left out, two exchanged.
      if (-belongs[first] >= tool.min && belongs[first] !== 0) await both(asWork({ ...right, [first]: -right[first] }), false);
      await both(asWork(Object.fromEntries(Object.entries(right).slice(1))), false);
      if (Object.keys(right).length > 1) await both(asWork({ ...right, A: right.B, B: right.A }), false);
    }
  });
}

test('the rule: exact without a tolerance; with one, its edge is right and just past it is wrong', () => {
  const at = (tolerance, value) => gradePlacedPoints({ points: [{ label: 'A', value: 2 }], tolerance }, { points: [{ label: 'A', value }] })[0].isCorrect;
  assert.deepEqual([2, 2.0001, 1.9999].map((value) => at(0, value)), [true, false, false]);
  assert.deepEqual([2.1, 1.9, 2.1001, 1.8999].map((value) => at(0.1, value)), [true, true, false, false]);
  const key = { points: [{ label: 'A', value: 2 }], tolerance: 0 };
  for (const work of [null, {}, { points: [] }, { points: 'A' }, { points: [null] }, { points: [{ label: 'B', value: 2 }] }, { points: [{ label: 'A', value: '2' }] }, { points: [{ label: 'A', value: null }] },
    { points: [{ label: 'A', value: 2 }, { label: 'A', value: 3 }] }]) assert.equal(gradePlacedPoints(key, work)[0].isCorrect, false, JSON.stringify(work));
});

test('a question that cannot be answered, or would give its answer away, is never issued', async () => {
  const good = { type: 'intervalNumberLine', mode: 'placePoint', prompt: 'Place point A at 2.', min: -4, max: 4, labelStep: 1, snapStep: 0.5, points: [{ label: 'A', value: 2 }] };
  assert.equal(placePointFault(good), null);
  const faults = {
    line: { max: -4 }, line_marks: { snapStep: 0.3 }, line_too_crowded: { snapStep: 0.1 }, points: { points: [] }, no_key: { points: [{ label: 'A' }] },
    point_labels: { points: [{ label: 'A', value: 1 }, { label: 'A', value: 2 }] }, point_off_the_line: { points: [{ label: 'A', value: 5 }] },
    point_at_the_start: { points: [{ label: 'A', value: -4 }] }, point_between_places: { points: [{ label: 'A', value: 1.3 }] }, tolerance_too_wide: { pointTolerance: 0.5 },
  };
  for (const [fault, change] of Object.entries(faults)) {
    const question = { ...good, ...change };
    assert.equal(placePointFault(question), fault);
    assert.equal((await mathPath.buildIssuePlan(question)).issuable, false, fault);
    assert.deepEqual([grader.support(question).supported, grader.support(question).reason], [false, `place-point-${fault}`]);
  }
});

test('a key that is blank, or is not a number, is refused and never read as 0', async () => {
  const asked = (value) => ({ type: 'intervalNumberLine', mode: 'placePoint', prompt: 'Place point A.', min: -4, max: 4, labelStep: 1, snapStep: 0.5, points: [{ label: 'A', value }] });
  for (const value of ['', ' ', '\t', [], [2], {}, null, undefined, false, true, 'two', NaN, Infinity]) {
    assert.equal(placePointFault(asked(value)), 'no_key', JSON.stringify(value));
    assert.equal((await mathPath.buildIssuePlan(asked(value))).issuable, false);
    assert.equal(grader.support(asked(value)).supported, false);
  }
  for (const value of [0, '0', '1.5', ' -2 ']) assert.equal(placePointFault(asked(value)), null, JSON.stringify(value));
  // The same for the line itself.
  for (const blank of [' ', []]) for (const field of ['min', 'max', 'labelStep', 'snapStep', 'pointTolerance']) assert.equal(placePointFault({ ...asked(2), [field]: blank }), 'line', field);
});

test('work is complete only when every point is placed: a deadline submits finished work', () => {
  const question = { type: 'intervalNumberLine', mode: 'placePoint', min: -4, max: 4, labelStep: 1, snapStep: 0.5, points: [{ label: 'A', value: 2 }, { label: 'B', value: -1 }] };
  const complete = (work) => { const result = grader.grade(question, work); return [result.isComplete, ...result.parts.map((part) => part.isComplete)]; };
  assert.deepEqual(complete({ points: [] }), [false, false, false]);
  assert.deepEqual(complete(asWork({ A: 2 })), [false, true, false]);
  assert.deepEqual(complete(asWork({ B: 3 })), [false, false, true]);
  assert.deepEqual(complete(asWork({ A: 0, B: 3 })), [true, true, true], 'finished, and wrong');
});

test('a question on intervals is issued and graded as before', async () => {
  const question = { type: 'intervalNumberLine', prompt: 'Graph $x>2$.', min: -10, max: 10, step: 1, ask: ['graph'], intervals: [{ min: 2, max: null, minClosed: false }] };
  const { grading, tool } = await issue(question);
  assert.deepEqual(Object.keys(tool).sort(), ['ask', 'max', 'min', 'prompt', 'step']);
  const work = (closed) => ({ intervals: [{ min: 2, max: null, minClosed: closed, maxClosed: false }] });
  assert.equal(await inPath(grading, work(false)), true);
  assert.equal(await inPath(grading, work(true)), false);
  assert.equal(inClass(question, work(false)), true);
});

test('a screen reader hears where a place is on the drawing, never the value it stands for', () => {
  const line = publicPlacePoint({ min: -3, max: 3, labelStep: 1, snapStep: 0.25, points: [] });
  assert.equal(lineInWords(line), 'Number line from −3 to 3. The numbers go up by 1. There are 4 equal spaces from one number to the next.');
  assert.equal(placeInWords(-2.25, line), '3 marks to the right of −3');
  assert.equal(placeInWords(-2, line), 'at −2');
  assert.equal(placeInWords(0.25, line), '1 mark to the right of 0');
  assert.equal(placeInWords(1 / 3, { min: -3, max: 3, labelStep: 1, snapStep: 1 / 3 }), '1 mark to the right of 0');
  assert.equal(placeInWords(-1, { min: -3, max: 3, labelStep: 1, snapStep: 1 / 3 }), 'at −1');
});

const said = (text) => splitMathSegments(text).map((part) => (isMathSegment(part) ? ' M ' : part)).join('');
const count = (text) => said(text).split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
const sentences = (text) => said(text).split(/(?<=[.!?])\s+/).filter(Boolean);
test('the quality audit, the recap, and the writing standard', () => {
  for (const draft of DRAFTS) {
    assert.deepEqual(auditPathQuestionQuality(draft).issues.map((entry) => entry.code), [], draft.id);
    const draws = samplePathInstances(draft, RECAP_INSTANCE_DRAWS);
    assert.ok(new Set(draws.map(({ question }) => question.prompt)).size >= RECAP_MIN_DISTINCT_INSTANCES, draft.id);
    for (const { question } of draws) {
      const { headline, reasoning, answerSummary } = question.solutionReview;
      for (const text of [question.prompt, headline, ...reasoning, answerSummary, ...question.supportHints, ...question.attemptFeedback]) {
        for (const sentence of sentences(text)) assert.ok(count(sentence) <= 15, `${draft.id}: ${sentence}`);
        assert.doesNotMatch(text, /[—–]|\{\{|undefined|NaN|--|\d\.\d{3}/, draft.id);
      }
      for (const text of [...question.supportHints, ...question.attemptFeedback]) assert.ok(count(text) <= 20 && sentences(text).length <= 2, `${draft.id}: ${text}`);
    }
  }
});

test('the tool, by keyboard alone: arrows move the marker, Enter places, the check is right', async (t) => {
  const { RERENDERING_SHIM, findElement, startRerenderingLoader } = await import('./helpers/rerenderingComponent.mjs');
  // What the build writes in with the switch on.
  globalThis.__PLACE_A_POINT__ = true;
  const loader = await startRerenderingLoader();
  t.after(async () => { delete globalThis.__PLACE_A_POINT__; await loader.close(); });
  const { default: PlacePointLine } = await loader.ssrLoadModule('/src/tools/intervalNumberLine/PlacePointLine.jsx');
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const questionData = { type: 'intervalNumberLine', mode: 'placePoint', prompt: 'Place point A at 1.5 and point B at -2.', min: -3, max: 3, labelStep: 1, snapStep: 0.5, points: [{ label: 'A', value: 1.5 }, { label: 'B', value: -2 }] };
  const sent = [];
  const view = mount(PlacePointLine, { questionData, onAction: (...args) => sent.push(args) });
  const line = () => findElement(view.output, (node) => node.type === 'svg');
  const heard = () => findElement(view.output, (node) => node.props && 'data-place-announcement' in node.props).props.children;
  const press = (key, times = 1, more = {}) => { for (let index = 0; index < times; index += 1) line().props.onKeyDown({ key, preventDefault() {}, ...more }); };
  const checkButton = () => findElement(view.output, (node) => node.props?.['data-mm-enter-action'] === 'submit');
  assert.equal(line().props.tabIndex, 0, 'Tab reaches the line');
  press('ArrowRight', 9);
  assert.equal(heard(), 'Marker 1 mark to the right of 1.');
  press('Enter');
  assert.equal(heard(), 'Point A placed 1 mark to the right of 1. Next: point B.');
  assert.doesNotMatch(heard(), /1\.5/, 'the value is not read out');
  press('Home');
  press('ArrowRight');
  press(' ');
  checkButton().props.onClick();
  const last = () => JSON.stringify(sent.at(-1));
  assert.match(last(), /"label":"A","value":1\.5/);
  assert.match(last(), /"isCorrect":false/, 'B is one mark short');
  press('ArrowRight');
  press('Enter');
  checkButton().props.onClick();
  assert.match(last(), /"label":"B","value":-2/);
  assert.match(last(), /"isCorrect":true/);
  // A browser shortcut is left alone, and the marker stops at the ends.
  press('End');
  press('ArrowRight', 3);
  press('ArrowLeft', 2, { ctrlKey: true });
  assert.equal(heard(), 'Marker at 3.');
});

test('after a reload the points are back on the line, where the student put them', async (t) => {
  const { openToolDraftRenderer } = await import('./helpers/toolDraftRender.mjs');
  const renderer = await openToolDraftRenderer({ cacheName: 'place-point-reload' });
  t.after(() => renderer.close());
  const scene = renderer.scenes.find(({ id }) => id === 'switched:intervalNumberLine-placePoint');
  // What the tool saved in Chromium after both points were put down by keyboard.
  const [A, B] = [{ label: 'A', value: -3.75 }, { label: 'B', value: 1.75 }];
  const drawn = async (record) => {
    const { html, errors } = await renderer.open(scene, { record });
    assert.deepEqual(errors, []);
    assert.doesNotMatch(html, /NaN|undefined|null/);
    // Each dot's place, read against the first and last printed numbers.
    const printed = [...html.matchAll(/<text pointer-events="none" x="([\d.]+)"[^>]*>([−\d]+)<\/text>/g)].map(([, x, text]) => [Number(x), Number(text.replace('−', '-'))]);
    const [[x0, v0], [x1, v1]] = [printed[0], printed.at(-1)];
    const places = [...html.matchAll(/data-placed-point="([^"]+)"[^>]*><circle cx="([\d.]+)"/g)].map(([, label, x]) => [label, Math.round((v0 + ((Number(x) - x0) * (v1 - v0)) / (x1 - x0)) * 100) / 100]);
    return { places: Object.fromEntries(places), done: html.includes('Every point is on the line.') };
  };
  assert.deepEqual(await drawn(null), { places: {}, done: false });
  assert.deepEqual(await drawn({ placed: [A] }), { places: { A: -3.75 }, done: false });
  assert.deepEqual(await drawn({ placed: [A, B] }), { places: { A: -3.75, B: 1.75 }, done: true });
  // A damaged point is left out, and the other comes back.
  for (const damaged of [null, 'A', {}, { label: 'A' }, { value: -3.75 }, { label: 'A', value: 'left' }, { label: 'A', value: null }]) {
    assert.deepEqual(await drawn({ placed: [damaged, B] }), { places: { B: 1.75 }, done: false }, JSON.stringify(damaged));
  }
});

test('the bank-wide key check (kGrading_pathSchoolBankSweep) builds this mode\'s work from the question', async () => {
  const { toolWorkFor } = await import('../../scripts/lib/pathBankAnswerSweep.mjs');
  const { works } = toolWorkFor('intervalNumberLine', { mode: 'placePoint', points: [{ label: 'A', value: '1.5' }] });
  assert.deepEqual(works, [{ tag: 'key', raw: { points: [{ label: 'A', value: 1.5 }] } }]);
});
