// THE DISTRICT ADMINISTRATORS' SCREENS' SWITCH (src/platform/roles/districtAdminScreens.js; the design
// docs/design/district-admin-2026-12/design.md, approved by the owner with W2 on 2026-12-18).
//
// Off as shipped, built into the constant globalThis.__DISTRICT_ADMIN_SCREENS__ the way slice N's switches are, and
// asked only in the files the design names (its section 3). Off, the built files are today's by content: the proof is a
// build compared file by file, and tests/browser/districtAdminScreens.mjs drives the real app with the switch off and on.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_ADMIN_SCREENS } from '../../src/platform/roles/districtAdminScreens.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');
const ON = 'globalThis.__DISTRICT_ADMIN_SCREENS__';
const walk = (dir) => readdirSync(path.join(ROOT, dir)).flatMap((name) => {
  const rel = path.join(dir, name);
  return statSync(path.join(ROOT, rel)).isDirectory() ? walk(rel) : [rel];
});

// The design's section 3, file by file, and how many times each asks the switch.
const ASKS = {
  'src/auth/AuthProvider.jsx': 1,
  'src/App.jsx': 1,
  'src/app/teacher/TeacherWorkspace.jsx': 6,
  // Today's administrator's page also draws the district administrator's, so the one dark header is written once
  // (audit:theme-colors); each word, tab row and panel that differs is folded on the switch where it is drawn.
  'src/app/teacher/administrationView.jsx': 7,
  'src/components/admin/ClassesAdmin.jsx': 3,
  'src/SignInAccess.jsx': 1,
};

test('the switch is off as shipped, and the build defines it from this module', () => {
  assert.equal(DISTRICT_ADMIN_SCREENS, false);
  const config = read('vite.config.js');
  assert.match(config, /import \{ DISTRICT_ADMIN_SCREENS \} from '\.\/src\/platform\/roles\/districtAdminScreens\.js'/);
  assert.match(config, /'globalThis\.__DISTRICT_ADMIN_SCREENS__': JSON\.stringify\(DISTRICT_ADMIN_SCREENS\),/);
  // In node nothing defines it: off as well.
  assert.equal(globalThis.__DISTRICT_ADMIN_SCREENS__, undefined);
});

test('only the files the design names ask the switch, each as often as it is counted here', () => {
  const asked = {};
  for (const file of walk('src')) {
    if (!/\.(jsx?|mjs)$/.test(file) || file === 'src/platform/roles/districtAdminScreens.js') continue;
    const count = read(file).split(ON).length - 1;
    if (count) asked[file] = count;
  }
  assert.deepEqual(asked, ASKS);
});

test('only a teacher\'s sign-in can carry the label, and a sign-in with no role is signed out as before', () => {
  const provider = read('src/auth/AuthProvider.jsx');
  assert.match(provider, /\.\.\.\(globalThis\.__DISTRICT_ADMIN_SCREENS__ \? \{ districtAdmin: claims\.role === 'teacher' && claims\.districtAdmin === true \} : null\),/);
  assert.match(provider, /if \(!claims\.role\) \{/);
  // The company's own account has no screen here (the owner's open question).
  for (const file of walk('src')) if (/\.(jsx?|mjs)$/.test(file)) assert.doesNotMatch(read(file), /\bplatformAdmin\b/, file);
});

test('a district administrator\'s Administration is never today\'s administrator\'s: two tabs, and today\'s administrator keeps theirs', () => {
  const view = read('src/app/teacher/administrationView.jsx');
  // `canAdminister` is what opens today's administrator's page (TeacherWorkspace.jsx): whoever has it is never shown this one.
  const district = 'globalThis.__DISTRICT_ADMIN_SCREENS__ && user.districtAdmin === true && user.canAdminister !== true';
  assert.match(view, /const DISTRICT_SECTIONS = \[\['classes', 'Classes'\], \['accounts', 'Accounts'\]\];/);
  assert.equal(view.split('<header ').length - 1, 1, 'one header, today\'s');
  assert.ok(view.includes(`{${district} ? districtTabList({ adminTab, setAdminTab }) : <div role="tablist"`));
  assert.ok(view.includes(`{${district} ? districtMain({ ClassesAdmin, SignInAccess, adminTab, setAdminTab, refreshTeacherRosterAfterNameChange, user }) : <main id={MAIN_CONTENT_ID}`));
  assert.ok(view.includes(`{${district} ? null : <button type="button" onClick={() => { setTeacherWorkspaceMode('teacher'); setTeacherTab('demo'); }}`));
  const districtPart = view.slice(view.indexOf('const DISTRICT_SECTIONS'));
  assert.match(districtPart, /<ClassesAdmin mode="districtAdmin"/);
  assert.match(districtPart, /<SignInAccess signedInEmail=\{user\.email\} mode="districtAdmin"/);
  assert.doesNotMatch(districtPart, /PlatformHealth|PathCoverageAudit|AssignmentAiHealth|PreproductionReset|YourSchool/);
  // A section of today's administrator's in the address opens Classes, never that section.
  assert.match(districtPart, /const districtTab = \(adminTab\) => \(DISTRICT_SECTIONS\.some\(\(\[id\]\) => id === adminTab\) \? adminTab : 'classes'\);/);
});
