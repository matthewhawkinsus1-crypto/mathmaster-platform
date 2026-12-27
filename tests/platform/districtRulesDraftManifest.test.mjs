// THE RULES ACCOUNT FOR EVERY `allow` IN THEIR MANIFEST, AND CHECK THE DISTRICT
// ON EVERY STATEMENT OF A DISTRICT'S COLLECTION (no emulator).
//
// Until the rules promotion the district check lived in a draft file of its
// own and this compared the real firestore.rules with it. Since the promotion
// there is one file, firestore.rules, and the manifest is the list of its
// every `allow` and how each is held (checked, reviewed, or nobody). This
// fails, naming the statement, when firestore.rules gains an `allow` the
// manifest does not list (a new permission, or one whose collection or
// operations changed), loses one it lists, or has a statement on a district's
// collection that skips the check. Then give the statement its check and
// regenerate the manifest:
//   node scripts/district-rules-draft-manifest.mjs --write
// (which refuses while any statement on a district's collection skips the check).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { TENANCY_COLLECTIONS, TENANCY_SCOPES } from './tenancy/tenancyInventory.mjs';
import { draftManifest } from './helpers/districtCheckCoverage.mjs';

const RULES_TEXT = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
const HELD = JSON.parse(readFileSync(new URL('./districtRulesDraft.manifest.json', import.meta.url), 'utf8')).statements;
const DISTRICT_PATHS = Object.keys(TENANCY_COLLECTIONS).filter((path) => [TENANCY_SCOPES.DISTRICT, TENANCY_SCOPES.UNDECIDED].includes(TENANCY_COLLECTIONS[path]));
const PROCEDURE = 'give the statement its district check, then run node scripts/district-rules-draft-manifest.mjs --write';

// A statement as the rules have it: where, and which operations (how it is checked set aside).
const withoutHold = (line) => line.replace(/: [A-Za-z]+$/, '');
const statementsOf = (rulesText) => draftManifest(rulesText, DISTRICT_PATHS).map(withoutHold);
const staleness = (real, held) => [
  ...real.filter((line) => !held.includes(line)).map((line) => `firestore.rules has ${line}, which the manifest does not account for: ${PROCEDURE}`),
  ...held.filter((line) => !real.includes(line)).map((line) => `the manifest accounts for ${line}, which firestore.rules no longer has: ${PROCEDURE}`),
];

test('every allow in firestore.rules is one the manifest accounts for, and the manifest accounts for nothing else', () => {
  const real = statementsOf(RULES_TEXT);
  assert.ok(real.length > 200, 'the rules were read');
  assert.deepEqual(staleness(real, HELD.map(withoutHold)), []);
});

test('the rules check the district on every statement of a district\'s collection, as the manifest holds', () => {
  const now = draftManifest(RULES_TEXT, DISTRICT_PATHS);
  assert.deepEqual(now, HELD);
  assert.deepEqual(now.filter((line) => line.endsWith(': UNCHECKED')), [], 'a statement on a district\'s collection skips the check');
});

test('a statement gained, a statement lost, and a statement that loses its check are each named', () => {
  const held = HELD.map(withoutHold);
  const gained = RULES_TEXT.replace('match /classes/{classId} {', 'match /classes/{classId} {\n      allow update: if teacher();');
  assert.notEqual(gained, RULES_TEXT);
  assert.match(staleness(statementsOf(gained), held).join('\n'), /firestore\.rules has \/classes\/\{classId\} update, which the manifest does not account for/);
  const lost = RULES_TEXT.replace(/match \/teamsSyncLedger\/\{entryId\} \{ allow read, write: if false; \}/, '');
  assert.notEqual(lost, RULES_TEXT);
  assert.match(staleness(statementsOf(lost), held).join('\n'), /the manifest accounts for \/teamsSyncLedger\/\{entryId\} get,list,create,update,delete, which firestore.rules no longer has/);
  // A statement on a district's collection with no district check is named as UNCHECKED.
  assert.deepEqual(draftManifest(gained, DISTRICT_PATHS).filter((line) => line.endsWith(': UNCHECKED')), ['/classes/{classId} update: UNCHECKED']);
});
