// "COMBINE WITH ANOTHER ACCOUNT…" IN SIGN-IN ACCESS, WIRED TO THE ONE SERVER PATH.
//
// node cannot render .jsx, so these bind the screen to what it must do
// (docs/handoffs/SOURCE_CONTRACT_PLAYBOOK.md), each assertion anchored to the
// block that does the work: only the root administrator sees the action, the
// dialog is loaded only when opened, it asks the server for the dry run first
// and combines only the plan it showed, after a confirmation. What the server
// does is run for real in studentAccountMerge.test.mjs and the emulator suite
// tests/integration/studentAccountMerge/combineStudentAccounts.test.mjs.

import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

import { executableSource, region } from './helpers/sourceContract.mjs';

const code = (relative) => executableSource(readFileSync(new URL(`../../${relative}`, import.meta.url), 'utf8'));
const ACCESS = code('src/SignInAccess.jsx');
const DIALOG = code('src/components/admin/CombineAccountsDialog.jsx');
const STORE = code('src/platform/admin/studentAccountMergeStore.js');

// With the district administrators' screens on (src/platform/roles/districtAdminScreens.js), a district administrator
// is offered it too, for their own district's students (design 2.2); the server refuses another district's.
test('Sign-in Access offers the action to the root administrator only (and, with the district administrators\' screens on, a district administrator), and loads the dialog only when it is opened', () => {
  assert.match(ACCESS, /const CombineAccountsDialog = lazy\(\(\) => import\('\.\/components\/admin\/CombineAccountsDialog\.jsx'\)\);/);
  assert.doesNotMatch(ACCESS, /import\s+CombineAccountsDialog\s+from/, 'never a static import: it would load with the screen');
  const action = region(ACCESS, '{(districtView || (adminMode && isRootAdmin)) && !student.mergedInto && (', '</button>', 'the Combine action');
  assert.match(action, /onClick=\{\(\) => setCombineTarget\(student\)\}/);
  const mount = region(ACCESS, '{(districtView ? combineTarget : combineTarget && adminMode && isRootAdmin) && (', '{deleteTarget && adminMode && isRootAdmin && (', 'the dialog mount');
  assert.match(mount, /<Suspense fallback=\{null\}>\s*<CombineAccountsDialog/);
  assert.match(mount, /keepStudent=\{combineTarget\}/);
  // After a merge the roster is read again, so the retired account shows as combined.
  assert.match(mount, /onCombined=\{async \(message\) => \{[\s\S]*await refresh\(\);[\s\S]*onStudentIdentityChanged\?\.\(\);/);
  assert.match(ACCESS, /\{student\.mergedInto && <span style=\{pill\([\s\S]*?\)\}>Combined into \{student\.mergedInto\}<\/span>\}/);
});

test('the dialog shows the server\'s dry run first, and combines exactly that plan after a confirmation', () => {
  const preview = region(DIALOG, 'const preview = async (event) => {', 'const combine = async () => {', 'preview');
  assert.match(preview, /setPlan\(await previewStudentAccountMerge\(\{ keepStudentId: keepId, retireStudentId: retireId, districtId: districtId\.trim\(\) \}\)\);/);
  const combine = region(DIALOG, 'const combine = async () => {', 'const stays = ', 'combine');
  assert.match(combine, /if \(!plan\?\.ok \|\| !checked\) return;/, 'nothing is combined without a plan that can run, and the confirmation');
  assert.match(combine, /combineStudentAccounts\(\{\s*keepStudentId: keepId, retireStudentId: retireId, districtId: plan\.districtId\.to, planDigest: plan\.planDigest,\s*\}\)/);
  // Any change to what was asked throws the plan away.
  assert.match(region(DIALOG, 'const chooseRetire = (value) => {', 'const preview = ', 'chooseRetire'), /setPlan\(null\);\s*setChecked\(false\);/);
  assert.match(DIALOG, /onChange=\{\(event\) => \{ setDistrictId\(event\.target\.value\); setPlan\(null\); setChecked\(false\); \}\}/);
  // An account already combined into another is never offered as the one to retire.
  assert.match(DIALOG, /students\.filter\(\(student\) => student\.studentId !== keepId && !student\.mergedInto\)/);
});

test('the store sends a dry run or the reviewed plan, and nothing else', () => {
  assert.match(STORE, /httpsCallable\(functions, 'combineStudentAccounts'\)/);
  assert.match(region(STORE, 'export const previewStudentAccountMerge', ');', 'preview'), /dryRun: true/);
  const combine = region(STORE, 'export const combineStudentAccounts', '});', 'combine');
  assert.match(combine, /dryRun: false, planDigest,/);
});

test('the dialog grades nothing and uses theme colours only', () => {
  assert.doesNotMatch(DIALOG, /canonicalPresentedAssignmentGrade|splitGrade|gradeProgress|calculate/i, 'grades come from the server');
  assert.doesNotMatch(DIALOG, /#[0-9a-f]{3,8}\b|rgba?\(/i, 'no fixed colours: both themes');
  // What the administrator reads: what the dialog renders, and the message after a merge.
  const words = [
    region(DIALOG, '  return (\n', null, 'what the dialog renders'),
    region(DIALOG, 'onCombined?.([', '].filter(Boolean)', 'the message after a merge'),
  ].join('\n');
  assert.match(words, /Show what would change/);
  assert.doesNotMatch(words, /Firestore|firebase|sisStudentId|document|grades\//i, 'no technical words in what the administrator reads');
});

test('the roster Sign-in Access reads carries the combined mark, so a combined account is labelled and never offered again', async () => {
  // listSignInAccess selects exactly TEACHER_ROSTER_SELECT_FIELDS
  // (studentIdentityContract.test.mjs); without the mark, a retired account
  // would lose its "Combined into …" label and show the Combine action again.
  const identity = await import('../../functions/shared/studentIdentity.mjs');
  assert.ok(identity.TEACHER_ROSTER_SELECT_FIELDS.includes('mergedInto'));
  assert.match(ACCESS, /\{student\.mergedInto && <span[^>]*>Combined into \{student\.mergedInto\}<\/span>\}/);
});
