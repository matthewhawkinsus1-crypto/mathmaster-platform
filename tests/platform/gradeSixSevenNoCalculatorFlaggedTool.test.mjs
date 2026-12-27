// No active grade 6 or grade 7 Path question opens a tool that is flagged as
// having a calculator.
//
// Grades 6 and 7 are no-calculator on the state tests (the owner's rule), and
// the owner took Function Investigation out of grade 7 questions until the tool
// is checked. The flag in src/tools/toolCapabilities.js is only a declaration
// (nothing reads it), so this test reads it and the bank together: a question
// that names a flagged tool in grade 6 or 7 fails here, whichever tool it is.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOOL_CAPABILITIES } from '../../src/tools/toolCapabilities.js';

// A Path question names its tool in `type`; the capability table uses the
// registered tool id. Only Function Investigation is spelled differently.
const CAPABILITY_ID = { functionInvestigation: 'functionInvestigation2' };

const bank = (course) => JSON.parse(readFileSync(
  new URL(`../../seed/pathQuestionBank/${course}_pathQuestionBank_seed.json`, import.meta.url), 'utf8',
)).documents;

for (const course of ['grade6', 'grade7']) {
  test(`no active ${course} Path question opens a calculator-flagged tool`, () => {
    const offenders = bank(course)
      .filter((q) => q.active !== false && q.type)
      .filter((q) => TOOL_CAPABILITIES[CAPABILITY_ID[q.type] || q.type]?.supportsCalculator === true)
      .map((q) => `${q.id} (${q.type})`);
    assert.deepEqual(offenders, []);
  });
}

test('the two seed copies of the grade 6 and grade 7 banks are byte for byte equal', () => {
  for (const course of ['grade6', 'grade7']) {
    const name = `${course}_pathQuestionBank_seed.json`;
    const a = readFileSync(new URL(`../../seed/pathQuestionBank/${name}`, import.meta.url));
    const b = readFileSync(new URL(`../../functions/seeds/pathQuestionBank/${name}`, import.meta.url));
    assert.ok(a.equals(b), `${name} differs between seed/ and functions/seeds/`);
  }
});
