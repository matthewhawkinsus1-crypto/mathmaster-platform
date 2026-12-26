import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { samplePathInstances } from '../../functions/shared/pathQuestionGeneration.mjs';
import { PLACE_A_POINT } from '../../functions/shared/placePointSwitch.mjs';
import grader from '../../functions/shared/serverGrading/tools/intervalNumberLine.mjs';

/*
 * PLACE A POINT, OFF AS SHIPPED: nothing issues or grades a question in that
 * mode, no bank holds one, and the build folds its screen away. With the
 * switch on: placePointOnTheLine.test.mjs.
 */
const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const root = new URL('../../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const documents = (file) => JSON.parse(read(file)).documents;
const DRAFTS = ['6', '8'].flatMap((grade) => documents(`drafts/place-a-point/grade${grade}.json`));

test('off: no question in this mode is issued, graded or in a bank', async () => {
  assert.equal(PLACE_A_POINT, false);
  assert.deepEqual(Object.keys(grader.declaration.modes), ['numberLine']);
  assert.deepEqual(grader.problems, []);
  for (const draft of DRAFTS) {
    const [{ question }] = samplePathInstances(draft, 1);
    assert.equal((await mathPath.buildIssuePlan(question)).issuable, false, draft.id);
    assert.equal(grader.support(question).supported, false);
    assert.equal(grader.grade(question, { points: question.points }).graded, false);
  }
  for (const grade of ['6', '7', '8']) {
    for (const folder of ['seed', 'functions/seeds']) {
      assert.deepEqual(documents(`${folder}/pathQuestionBank/grade${grade}_pathQuestionBank_seed.json`).filter((entry) => entry.mode === 'placePoint'), []);
    }
  }
});

test('off: the registry folds to the number line there is today', () => {
  assert.match(read('vite.config.js'), /'globalThis\.__PLACE_A_POINT__': JSON\.stringify\(PLACE_A_POINT\)/);
const registry = read('src/tools/toolRegistry.js');
  assert.match(registry, /^  intervalNumberLine: \(\) => import\('\.\/intervalNumberLine\/IntervalNumberLine\.jsx'\),$/m);
  assert.match(registry, /^if \(globalThis\.__PLACE_A_POINT__\) TOOL_LOADERS\.intervalNumberLine = \(\) => import\('\.\/intervalNumberLine\/NumberLineByMode\.jsx'\);$/m);
  assert.doesNotMatch(read('src/tools/intervalNumberLine/IntervalNumberLine.jsx'), /placePoint|PlacePoint/i);
});
