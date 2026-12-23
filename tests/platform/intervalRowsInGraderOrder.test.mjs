// ROW 4 → ROW 1 IS NAMED ROW 1 → ROW 4, THE WAY THE GRADER READS IT.
//
// Content review, row 26 (Algebra I Thanksgiving packet, tg-u2-q2): the panel
// named the two rows in the order they were tapped, but the grader always reads
// an interval from the smaller x to the larger. A student who tapped Row 4 and
// then Row 1 was asked for "Row 4 → Row 1", typed Δx = −6 and Δy = −90, and was
// marked wrong with correct work.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import linearTableWorkbenchGrader from '../../functions/shared/serverGrading/tools/linearTableWorkbench.mjs';
import { intervalRowOrder, intervalTruth } from '../../functions/shared/toolMath/linearTableWorkbench/linearTableWorkbenchMath.mjs';

const packet = JSON.parse(readFileSync(new URL('../../teacher-import-jsons/thanksgiving-packet/Algebra1_Thanksgiving_Packet.json', import.meta.url), 'utf8'));
const find = (node) => {
  if (Array.isArray(node)) return node.map(find).find(Boolean);
  if (!node || typeof node !== 'object') return null;
  return node.questionId === 'tg-u2-q2' ? node : find(Object.values(node));
};
const question = { type: 'linearTableWorkbench', ...find(packet) };
const { rows } = question;

/** What the screen records for two taps: the panel's order, and the signs its title asks for. */
const recorded = ([first, second]) => {
  const [i, j] = intervalRowOrder(rows, [first, second]);
  const dx = rows[j].x - rows[i].x;
  const dy = rows[j].y - rows[i].y;
  return { i, j, dx: String(dx), dy: String(dy), rate: String(dy / dx) };
};
const grade = (intervals) => linearTableWorkbenchGrader.grade(question, { intervals, classification: 'linear' });

test('the panel names the same interval whichever row is tapped first', () => {
  assert.deepEqual(intervalRowOrder(rows, [3, 0]), [0, 3]);
  assert.deepEqual(intervalRowOrder(rows, [0, 3]), [0, 3]);
  // A table written from the largest x down is read from the smaller x too.
  assert.deepEqual(intervalRowOrder([{ x: 9, y: 1 }, { x: 2, y: 4 }], [0, 1]), [1, 0]);
  // A row with no number in it is left as tapped; it has no interval at all.
  const unfinished = [{ x: 9, y: 1 }, { x: null, y: 4 }];
  assert.deepEqual(intervalRowOrder(unfinished, [0, 1]), [0, 1]);
  assert.equal(intervalTruth(...unfinished), null);
});

test('work that follows the title is right in either tapping order', () => {
  for (const pairs of [[[0, 1], [0, 2], [0, 3]], [[1, 0], [2, 0], [3, 0]], [[3, 0], [2, 1], [3, 1]]]) {
    assert.equal(grade(pairs.map(recorded)).isCorrect, true, JSON.stringify(pairs));
  }
});

test('wrong signs, a swapped rate and a repeated pair stay wrong', () => {
  const good = [[0, 1], [0, 2]].map(recorded);
  const last = recorded([3, 0]);
  assert.equal(grade([...good, last]).isCorrect, true);
  for (const wrong of [
    { ...last, dx: '-6', dy: '-90' },
    { ...last, dy: '-90', rate: '-15' },
    { ...last, rate: '6/90' },
    recorded([1, 0]),
  ]) assert.equal(grade([...good, wrong]).isCorrect, false, JSON.stringify(wrong));
});

test('both screens that ask for an interval use the order', () => {
  for (const path of ['linearTableWorkbench/LinearTableWorkbench.jsx', 'representationBridge/RepresentationBridge.jsx']) {
    const source = readFileSync(new URL(`../../src/tools/${path}`, import.meta.url), 'utf8');
    assert.match(source, /intervalRowOrder\((?:derived\.)?rows, selectedRows\)/, path);
    assert.doesNotMatch(source, /selectedRows\.length === 2 \? selectedRows :/, path);
  }
});
