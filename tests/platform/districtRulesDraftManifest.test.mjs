// THE RULES DRAFT ACCOUNTS FOR EVERY `allow` OF THE REAL RULES (no emulator).
//
// The district check is a draft kept in its own file,
// docs/plans/drafts/firestore.rules.district-draft, which nothing deploys
// (firebase.json names firestore.rules only), until its prerequisites are met
// (docs/plans/2026-12-10-rules-enforcement-draft.md). The real firestore.rules
// keep moving under it. This fails, naming the statement, when the real rules
// have an `allow` the draft does not have (a new permission, or one whose
// collection or operations changed), or no longer have one the draft does;
// and when the draft itself has a statement on a district's collection that
// skips the check. Then follow "Carrying the draft onto newer rules" in that
// document, and regenerate the manifest:
//   node scripts/district-rules-draft-manifest.mjs --write
// (which refuses while any statement on a district's collection skips the check).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { TENANCY_COLLECTIONS, TENANCY_SCOPES } from './tenancy/tenancyInventory.mjs';
import { draftManifest } from './helpers/districtCheckCoverage.mjs';

const RULES_TEXT = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
const DRAFT_TEXT = readFileSync(new URL('../../docs/plans/drafts/firestore.rules.district-draft', import.meta.url), 'utf8');
const HELD = JSON.parse(readFileSync(new URL('./districtRulesDraft.manifest.json', import.meta.url), 'utf8')).statements;
const DISTRICT_PATHS = Object.keys(TENANCY_COLLECTIONS).filter((path) => [TENANCY_SCOPES.DISTRICT, TENANCY_SCOPES.UNDECIDED].includes(TENANCY_COLLECTIONS[path]));
const PROCEDURE = 'follow "Carrying the draft onto newer rules" in docs/plans/2026-12-10-rules-enforcement-draft.md, then run node scripts/district-rules-draft-manifest.mjs --write';

// A statement as both files have it: where, and which operations (how the draft checks it set aside).
const statementsOf = (rulesText) => draftManifest(rulesText, DISTRICT_PATHS).map((line) => line.replace(/: [A-Za-z]+$/, ''));
const staleness = (real, draft) => [
  ...real.filter((line) => !draft.includes(line)).map((line) => `firestore.rules has ${line}, which the draft does not account for: ${PROCEDURE}`),
  ...draft.filter((line) => !real.includes(line)).map((line) => `the draft accounts for ${line}, which firestore.rules no longer has: ${PROCEDURE}`),
];

test('every allow in the real firestore.rules is one the draft accounts for, and the draft accounts for nothing else', () => {
  const real = statementsOf(RULES_TEXT);
  assert.ok(real.length > 200, 'the rules were read');
  assert.deepEqual(staleness(real, statementsOf(DRAFT_TEXT)), []);
});

test('the draft checks the district on every statement of a district\'s collection, as its manifest holds', () => {
  const draft = draftManifest(DRAFT_TEXT, DISTRICT_PATHS);
  assert.deepEqual(draft, HELD);
  assert.deepEqual(draft.filter((line) => line.endsWith(': UNCHECKED')), [], 'a statement on a district\'s collection skips the check');
});

test('a statement the spine brings in, or takes away, is named', () => {
  const gained = RULES_TEXT.replace('match /classes/{classId} {', 'match /classes/{classId} {\n      allow update: if teacher();');
  assert.notEqual(gained, RULES_TEXT);
  assert.match(staleness(statementsOf(gained), statementsOf(DRAFT_TEXT)).join('\n'), /firestore\.rules has \/classes\/\{classId\} update, which the draft does not account for/);
  const lost = RULES_TEXT.replace(/match \/teamsSyncLedger\/\{entryId\} \{ allow read, write: if false; \}/, '');
  assert.notEqual(lost, RULES_TEXT);
  assert.match(staleness(statementsOf(lost), statementsOf(DRAFT_TEXT)).join('\n'), /the draft accounts for \/teamsSyncLedger\/\{entryId\} get,list,create,update,delete, which firestore.rules no longer has/);
  // And a statement of the draft that loses its check is named too.
  const unchecked = DRAFT_TEXT.replace(/(match \/classes\/\{classId\} \{)/, '$1\n      allow update: if teacher();');
  assert.notEqual(unchecked, DRAFT_TEXT);
  assert.deepEqual(draftManifest(unchecked, DISTRICT_PATHS).filter((line) => line.endsWith(': UNCHECKED')), ['/classes/{classId} update: UNCHECKED']);
});
