// THE RULES DRAFT ACCOUNTS FOR EVERY `allow` (no emulator).
//
// The district check in firestore.rules is a draft that lives on its lane's
// branch until its prerequisites are met (docs/plans/2026-12-10-rules-enforcement-draft.md).
// The spine's rules keep moving under it. Each time the spine is merged in,
// this fails, naming the statement, when the rules have an `allow` the draft
// does not account for (a new permission, or one whose collection, operations
// or kind changed), or no longer have one it does. Then follow "Carrying the
// draft onto newer rules" in that document, and regenerate the manifest:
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
const PROCEDURE = 'follow "Carrying the draft onto newer rules" in docs/plans/2026-12-10-rules-enforcement-draft.md, then run node scripts/district-rules-draft-manifest.mjs --write';

const staleness = (now, held) => [
  ...now.filter((line) => !held.includes(line)).map((line) => `firestore.rules has ${line}, which the draft does not account for: ${PROCEDURE}`),
  ...held.filter((line) => !now.includes(line)).map((line) => `the draft accounts for ${line}, which firestore.rules no longer has: ${PROCEDURE}`),
];

test('every allow in firestore.rules is one the draft accounts for, and the draft accounts for nothing else', () => {
  const now = draftManifest(RULES_TEXT, DISTRICT_PATHS);
  assert.ok(now.length > 200, 'the rules were read');
  assert.deepEqual(staleness(now, HELD), []);
  assert.deepEqual(now.filter((line) => line.endsWith(': UNCHECKED')), [], 'a statement on a district\'s collection skips the check');
});

test('a statement the spine brings in, or takes away, is named', () => {
  const gained = RULES_TEXT.replace('match /classes/{classId} {', 'match /classes/{classId} {\n      allow update: if teacher();');
  assert.notEqual(gained, RULES_TEXT);
  const now = draftManifest(gained, DISTRICT_PATHS);
  assert.deepEqual(now.filter((line) => line.endsWith(': UNCHECKED')), ['/classes/{classId} update: UNCHECKED']);
  assert.match(staleness(now, HELD).join('\n'), /firestore\.rules has \/classes\/\{classId\} update: UNCHECKED, which the draft does not account for/);
  const lost = RULES_TEXT.replace(/match \/teamsSyncLedger\/\{entryId\} \{ allow read, write: if false; \}/, '');
  assert.notEqual(lost, RULES_TEXT);
  assert.match(staleness(draftManifest(lost, DISTRICT_PATHS), HELD).join('\n'), /the draft accounts for \/teamsSyncLedger\/\{entryId\} get,list,create,update,delete: nobody, which firestore.rules no longer has/);
});
