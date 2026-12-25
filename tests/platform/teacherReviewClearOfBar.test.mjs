import test from 'node:test';
import assert from 'node:assert/strict';
import { liftAbove } from '../../src/components/teacher/clearOfStudentBar.js';

const corner = { left: 257, right: 378, height: 44 };
const row = (top, left = 203, right = 379) => ({ top, bottom: top + 44, left, right });

test('with nothing under it, Teacher review keeps its corner', () => {
  assert.equal(liftAbove({ corner, controls: [], screenHeight: 844 }), 12);
  // A bar that ends to the left of it, as on a laptop.
  assert.equal(liftAbove({ corner, controls: [row(792, 20, 200)], screenHeight: 844 }), 12);
  // A bar that has ridden up out of its way.
  assert.equal(liftAbove({ corner, controls: [row(500)], screenHeight: 844 }), 12);
});

test('it stands above Submit, and above every row of a bar that wrapped', () => {
  assert.equal(liftAbove({ corner, controls: [row(792)], screenHeight: 844 }), 60);
  assert.equal(liftAbove({ corner, controls: [row(792), row(740)], screenHeight: 844 }), 112);
});
