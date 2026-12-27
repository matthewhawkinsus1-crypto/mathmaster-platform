/*
 * A STEP ALGEBRA WORKED EXAMPLE IS NOT PLAYED WHILE ITS QUESTION RENDERS,
 * UNLESS IT MAY OPEN BY ITSELF.
 *
 * Played, a Step Algebra family example runs every move on the engine: about
 * 200 parses and 0.15-0.3 s at 4x CPU, which sat in the render that puts every
 * Step Algebra question on screen (docs/plans/2026-12-19-step-algebra-parse-
 * count.md). QuestionEngine now renders the unplayed example
 * (`playStepAlgebra: false`), which is there exactly where the played one is,
 * and plays it in the render that needs it: where it may open by itself (on
 * arrival, as before, so the pop-up and the question still arrive together),
 * when the student opens it, once the question is closed, and from then on.
 *
 * Node renders no React, so QuestionEngine's rule is held as source; what the
 * option does, and that availability is unchanged, are held by running it.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { workedExampleFor } from '../../src/platform/supports/workedExample/examplePlayer.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/stepAlgebraReplaySnapshot.json', import.meta.url), 'utf8'));
const familyCases = fixture.cases.filter((entry) => entry.kind === 'family');
const engine = executableSource(readFileSync(new URL('../../src/QuestionEngine.jsx', import.meta.url), 'utf8'));

test('unplayed, a Step Algebra family example is its text steps; played, the replay', () => {
  const question = { type: 'stepAlgebra', prompt: 'Solve 3x − 5 = 10.', equation: '3x - 5 = 10', answer: 5 };
  const unplayed = workedExampleFor(question, { sectionRole: 'classwork', playStepAlgebra: false });
  const played = workedExampleFor(question, { sectionRole: 'classwork' });
  assert.equal(unplayed?.format, 'steps');
  assert.equal(played?.format, 'replay');
  assert.deepEqual(workedExampleFor(question, { sectionRole: 'classwork', playStepAlgebra: true }), played, 'played is the default');
});

test('whether a question has an example is the same unplayed as played, for every Step Algebra question in the repository', () => {
  assert.ok(familyCases.length >= 190, `${familyCases.length} cases`);
  const differ = familyCases.filter(({ input }) => {
    const played = workedExampleFor(input.question, { seed: input.seed, sectionRole: 'classwork' });
    const unplayed = workedExampleFor(input.question, { seed: input.seed, sectionRole: 'classwork', playStepAlgebra: false });
    return Boolean(played) !== Boolean(unplayed);
  }).map(({ input }) => `${input.question.equation} (seed ${input.seed})`);
  assert.deepEqual(differ, []);
});

test('QuestionEngine plays the example only where it may open by itself, is opened, the question is closed, or it was opened before', () => {
  const rule = region(engine, 'const playStepAlgebraExample = ', ';\n', 'when the example is played');
  for (const reason of ['similarOpen', 'locked', 'exampleMayOpenByItself', 'exampleReplayFor === processedQuestion']) {
    assert.ok(rule.includes(reason), `played when: ${reason}`);
  }
  assert.doesNotMatch(rule, /\btrue\b/, 'never played always');
  // "May open by itself" is exampleOpensByItself with every condition but the example's own fade.
  const may = region(engine, 'const exampleMayOpenByItself = exampleOpensByItself({', '});', 'may open by itself');
  assert.match(may, /example: EXAMPLE_THAT_HANDS_OVER,/);
  for (const condition of ['rule: exampleRule', 'newSkill:', 'fadeTurn:', 'alreadyUsed:', 'alreadyShown:', 'attemptCount:', 'totalAttempts:', 'locked']) {
    assert.ok(may.includes(condition), `may open by itself reads ${condition}`);
  }
});

test('the example the question renders is built with that rule, and opening it keeps it played', () => {
  const memo = region(engine, 'const similarExample = useMemo(', '\n  );', 'the example on offer');
  assert.match(memo, /workedExampleFor\(processedQuestion, \{[\s\S]*playStepAlgebra: playStepAlgebraExample,\s*\}\)/);
  assert.match(memo, /\[[^\]]*\bplayStepAlgebraExample\b[^\]]*\],?$/m, 'rebuilt when the rule changes');
  const open = region(engine, 'const openSimilarExample = () => {', '\n  };', 'the student opens it');
  assert.match(open, /setExampleReplayFor\(processedQuestion\);\s*setSimilarOpen\(true\);/);
  const byItself = region(engine, 'if (!exampleOpensNow) return;', '}, [exampleOpensNow]);', 'it opens by itself');
  assert.match(byItself, /setExampleReplayFor\(processedQuestion\);/);
});
