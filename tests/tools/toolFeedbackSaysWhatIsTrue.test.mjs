/*
 * TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE: a message calls a part right only when the
 * shared grader marked that part right.
 *
 * The Inverse and Composition Lab said "The arithmetic is right, but the domain
 * restriction is not." with the number box empty. Its words are checked here
 * for every view and every combination of right, wrong and empty parts, marked
 * by the real grader; the other tools' fixed lines are pinned where they are
 * drawn.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gradeToolCheck } from '../../src/tools/shared/sharedToolGrading.js';
import inverseCompositionGrader from '../../functions/shared/serverGrading/tools/inverseCompositionLab.mjs';
import dataModelingGrader from '../../functions/shared/serverGrading/tools/dataModelingLab.mjs';
import { inverseLabMissMessage } from '../../src/tools/inverseComposition/inverseLabFeedback.js';
import { composeValue, evaluateSpecWithDomain, expectedInverseRestriction, hasFunctionalInverse, inverseLabFunctions, inverseLabRoundTrip } from '../../functions/shared/toolMath/inverseComposition/inverseCompositionMath.mjs';

const source = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const NAMES = { fog: '(f ∘ g)', gof: '(g ∘ f)', inverse: 'inverse value', restriction: 'domain restriction' };
const QUADRATIC = { type: 'quadratic', a: 1, h: 1, k: 0, domain: { min: 1 }, inverseBranch: 'right' };
const LINEAR = { type: 'linear', m: 2, b: 1 };
const G = { type: 'linear', m: 3, b: -1 };

const say = (question, work) => {
  const { f } = inverseLabFunctions(question);
  const graded = gradeToolCheck(inverseCompositionGrader, question, work);
  return { graded, text: inverseLabMissMessage({
    parts: graded.parts,
    quadratic: f.type === 'quadratic',
    inverseAvailable: hasFunctionalInverse(f) && Number.isFinite(evaluateSpecWithDomain(f, question.x)),
    returnsX: inverseLabRoundTrip(f, question.x) === question.x,
  }) };
};

test('Inverse and Composition: every combination of right, wrong and empty parts, in every view, says only what was marked', () => {
  let combinations = 0;
  for (const f of [QUADRATIC, LINEAR]) for (const mode of ['full', 'composition', 'inverse', 'restriction']) {
    const question = { type: 'inverseComposition', mode, f, g: G, x: 3 };
    const key = {
      fog: String(composeValue(f, G, 3)), gof: String(composeValue(G, f, 3)),
      inverse: '3', restriction: expectedInverseRestriction(f),
    };
    const wrong = { fog: '999', gof: '999', inverse: '999', restriction: key.restriction === 'left' ? 'right' : 'left' };
    const states = ['right', 'wrong', 'empty'];
    for (const a of states) for (const b of states) for (const c of states) for (const d of states) {
      const pick = (id, state) => (state === 'right' ? key[id] : state === 'wrong' ? wrong[id] : '');
      const { graded, text } = say(question, { x: 3, fogAnswer: pick('fog', a), gofAnswer: pick('gof', b), inverseAnswer: pick('inverse', c), restrictionChoice: pick('restriction', d) });
      if (graded.isCorrect) continue;
      combinations += 1;
      const [rightLine = '', wrongLine = '', emptyLine = ''] = [/[^.]*\b(?:is|are) right\./i, /[^.]*\b(?:is|are) not right yet\./i, /[^.]*\b(?:is|are) still empty\./i].map((shape) => text.match(shape)?.[0]);
      for (const [id, name] of Object.entries(NAMES)) {
        const part = graded.parts.find((entry) => entry.id === id);
        const context = `${f.type} ${mode} ${a}/${b}/${c}/${d}: ${text}`;
        assert.equal(rightLine.includes(name), part?.isCorrect === true, `${id} called right: ${context}`);
        assert.equal(wrongLine.includes(name), Boolean(part) && !part.isCorrect && part.isComplete, `${id} called wrong: ${context}`);
        assert.equal(emptyLine.includes(name), Boolean(part) && !part.isCorrect && !part.isComplete, `${id} called empty: ${context}`);
      }
      assert.doesNotMatch(text, /arithmetic/i);
      assert.doesNotMatch(text, /\d/, 'no value is given away');
    }
  }
  assert.ok(combinations > 250, `only ${combinations} combinations were read`);
});

test('Inverse and Composition: the reported case, and hints that are true of this f and this x', () => {
  const quadratic = { type: 'inverseComposition', mode: 'restriction', f: QUADRATIC, g: G, x: 3 };
  assert.equal(say(quadratic, { inverseAnswer: '', restrictionChoice: 'left' }).text,
    'The domain restriction is not right yet. The inverse value is still empty. A parabola only becomes one-to-one when you keep a single side of its vertex.');
  assert.doesNotMatch(say({ ...quadratic, f: LINEAR }, { inverseAnswer: '3', restrictionChoice: 'left' }).text, /parabola/, 'a line is not a parabola');
  // x = −1 is off the kept side: f⁻¹(f(−1)) is 3, so "the x you started with" would be false.
  const off = { ...quadratic, mode: 'inverse', f: { ...QUADRATIC, domain: undefined }, x: -1 };
  assert.equal(say(off, { inverseAnswer: '3' }).graded.isCorrect, true);
  assert.doesNotMatch(say(off, { inverseAnswer: '-1' }).text, /x you started with/);
  // No inverse, so no box: nothing is said about a value the student cannot type.
  const none = { ...quadratic, f: { type: 'quadratic', a: 1, h: 1, k: 0 } };
  assert.doesNotMatch(say(none, { inverseAnswer: '', restrictionChoice: 'none' }).text, /inverse value/);
  const lab = source('src/tools/inverseComposition/InverseCompositionLab.jsx');
  assert.match(lab, /: inverseLabMissMessage\(\{\s*parts,/);
  assert.doesNotMatch(lab, /arithmetic is right|is right but/);
});

test('the other tools: "right" is said only of what was asked and marked', () => {
  // Data Modeling: one asked part, wrong, has no "everything else".
  const question = { type: 'dataModeling', ask: ['correlation'], points: [{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 5 }, { x: 4, y: 8 }] };
  const graded = gradeToolCheck(dataModelingGrader, question, { correlationAnswer: '-0.5' });
  assert.equal(graded.parts.filter((part) => !part.isCorrect).length, graded.parts.length, 'every asked part missed');
  assert.match(source('src/tools/dataModeling/DataModelingLab.jsx'), /\$\{parts\.length > missed\.length \? ' Everything else is right\.' : ''\}/);
  // Function investigation and the systems workspace: an empty box is not "off".
  const investigation = source('src/tools/functionInvestigation2/FunctionInvestigation2.jsx');
  assert.ok(investigation.indexOf('An asymptote box is still empty.') < investigation.indexOf('but an asymptote value is off'));
  const systems = source('src/tools/systemsWorkspace/SystemsWorkspace.jsx');
  assert.match(systems, /if \(testCorrect && partEmpty\(feedback, 'candidate-point'\)\) return/);
  assert.ok(systems.indexOf('At least one coordinate is still empty.') < systems.indexOf('The count is right but at least one coordinate is off'));
  // Elimination: a reload forgets which half held, so neither is called right.
  assert.match(source('src/tools/systemsWorkspace/AlgebraicSystemMode.jsx'), /slotAttempt\.coefficientCorrect === true\s*\? `The \$\{survivingVariable\} term is correct\./);
});
