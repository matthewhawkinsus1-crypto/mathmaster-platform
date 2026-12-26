import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SECURE_FAMILY_IMPORT_ROUTE } from '../../functions/shared/testCyclePreflight.mjs';

// Administration, Path content coverage, below the table: an administrator read
// "The SAT/ACT/TSIA2 action is atomic", "Firestore-certified" and release codes.
const audit = readFileSync('src/components/teacher/PathCoverageAudit.jsx', 'utf8');
const panel = readFileSync('src/components/teacher/PathReleaseV2Panel.jsx', 'utf8');
const prose = (source) => source.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');

test('what is read without opening anything is in an administrator\'s words', () => {
  const activate = audit.slice(audit.indexOf('Activate built-in Path content'), audit.indexOf('Deprecated: one-shot course refresh'));
  assert.ok(activate.length > 500);
  for (const word of [/atomic/, /release-safe/, /production issuer/, /Firestore/, /after deployment/i]) assert.doesNotMatch(activate, word);
  assert.match(activate, /saved all at once or not at all, and it never changes ASVAB/);
  assert.doesNotMatch(prose(panel), /Firestore-certified|proved issuable/);
});

test('release names and codes are kept, folded under one line for support', () => {
  const folded = panel.slice(panel.indexOf('<details'), panel.indexOf('</details>'));
  assert.match(folded, /Release details, for support/);
  for (const code of ['status?.deployed?.contentHash', 'status?.activeReleaseId', 'DEPLOYED_COURSE_PATH_RELEASE.builtAt']) assert.ok(folded.includes(code), code);
  assert.doesNotMatch(panel.slice(0, panel.indexOf('<details')), /<code>/);
});

test('the place a Test\'s missing questions are sent to is named as the screen names it', () => {
  const name = SECURE_FAMILY_IMPORT_ROUTE.split(' → ').at(-1);
  assert.equal(name, 'Import question files instead');
  assert.ok(audit.includes(`>${name}</summary>`));
});
