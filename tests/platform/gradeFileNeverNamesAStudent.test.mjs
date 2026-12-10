// A GRADE FILE NEVER CARRIES A STUDENT'S NAME (owner decision 2, 2026-12-10:
// the district's student number and the grade, never a name; recorded in the
// district-platform decision log, section 7).
//
// Held for EVERY gradebook connector that writes grade files, whichever
// exists now or is added later: each is handed rows that also carry the
// student's names and MathMaster account key, under every layout its
// district may choose, and nothing but the district number and the grade may
// reach the file. A connector that makes no files answers nothing.

import assert from 'node:assert/strict';
import test from 'node:test';

import { BUILT_IN_CONNECTORS, districtConnectors } from '../../functions/shared/districtConnectorCatalog.mjs';

// Invented students. Each row carries what a row near a grade file might carry.
const ROWS = Object.freeze([
  { sisStudentId: '1500123', grade: 92, studentId: 'acct-zq81', firstName: 'Marisol', lastName: 'Testerling', displayName: 'Marisol Testerling', name: 'Testerling, Marisol', email: 'marisol@student.example' },
  { sisStudentId: '0042', grade: 0, studentId: 'acct-zq82', firstName: 'Odile', lastName: 'Placeholder', displayName: 'Odile Placeholder', name: 'Placeholder, Odile', email: 'odile@student.example' },
]);
const NEVER = ['Marisol', 'Testerling', 'Odile', 'Placeholder', 'acct-zq81', 'acct-zq82', 'student.example'];

// The layouts a district may choose for a file-writing connector (its `gradebook.capabilities`), beside its default.
const LAYOUTS = [
  undefined,
  { header: false },
  { columns: ['grade', 'studentId'], delimiter: 'semicolon' },
  { labels: { studentId: 'Local ID', grade: 'Score' } },
];

const fileWriters = BUILT_IN_CONNECTORS.filter((connector) => connector.slot === 'gradebook' && connector.capabilities.gradeFiles === true);

test('there is a gradebook connector that writes files, so this holds something', () => {
  assert.ok(fileWriters.length >= 2, fileWriters.map((connector) => connector.id).join(', '));
});

for (const connector of fileWriters) {
  test(`${connector.id}: a grade file holds the district number and the grade, never a name, an email or an account key`, () => {
    for (const capabilities of LAYOUTS) {
      const section = { adapter: connector.id, ...(capabilities ? { capabilities } : {}) };
      let file;
      try {
        file = connector.operations.gradeFile(ROWS.map((row) => ({ ...row })), section);
      } catch (error) {
        // A layout this connector does not take is refused, never written with a name.
        assert.ok(capabilities, `${connector.id} writes its default layout: ${error.message}`);
        continue;
      }
      assert.ok(file && typeof file.text === 'string', connector.id);
      NEVER.forEach((value) => assert.ok(!file.text.includes(value), `${connector.id} ${JSON.stringify(capabilities)}: "${value}" is not in the file`));
      assert.ok(file.text.includes('1500123') && file.text.includes('0042'), 'the district numbers are there, leading zero kept');
    }
  });
}

test('a district with no gradebook writes no file', () => {
  const none = districtConnectors.get('gradebook', 'none');
  assert.equal(none.capabilities.gradeFiles, false);
  assert.equal(none.operations.gradeFile(ROWS, { adapter: 'none' }), null);
});
