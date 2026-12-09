// THE HARD RULE: no district name, domain or id in program logic.
//
// What one district is called, where its systems live and how they behave is
// DATA, in functions/shared/districtProfileData.mjs and nowhere else. This
// test reads every program file under src/, functions/, functions-path-admin/,
// extensions/ and scripts/ (comments left out; JSON and HTML whole) and fails
// when one names a district.
//
// The words it looks for come from the profile data itself (each district's
// name, id, and the hosts and domains in its profile), so a second district
// is guarded the day its profile is added.
//
// WHEN THIS FAILS on a file you touched: the value belongs in the district's
// profile. Put it there, and read it with resolveDistrictProfile() or through
// the district's connector (docs/architecture/district-plugins.md). Do not
// add the file to the allowlist below.
//
// THE ALLOWLIST IS A RATCHET. It holds the places that named the district
// before this rule existed and have not been moved yet, each with its count
// and the reason it is still there. The counts may only go DOWN: when you
// move one out, lower its count (or delete its line) and lower
// ALLOWED_TOTAL. A count that is higher than the file's real count fails
// too, so the list cannot drift above the truth.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import { SCANNED_ROOTS, countDistrictNames, districtNamePattern, programText, scanDistrictNames, withoutComments } from './helpers/districtNameScan.mjs';

/** The one file that may name a district. */
const DATA_FILE = 'functions/shared/districtProfileData.mjs';

/** path -> [count, why it is still there]. May only shrink. */
const ALLOWED = Object.freeze({
  // The platform's root administrator is an account in the first district's
  // domain. Deliberately untouched in phase 1 (auth is out of scope); the
  // tenancy design (section 5.2) replaces it with a platformAdmin claim.
  'functions/shared/rolePolicy.mjs': [1, 'ROOT_ADMIN_EMAIL: auth, replaced by the platformAdmin claim in the tenancy work'],
  'functions/shared/rolePolicyIdentity.cjs': [1, 'ROOT_ADMIN_EMAIL for CommonJS callers: same as rolePolicy.mjs'],

  // The browser extensions name the district's TEAMS host and say "DeSoto
  // TEAMS" to the teacher. Chrome needs hosts in the manifest at build time,
  // so these move when the extension is built per district from its profile.
  'extensions/mathmaster/manifest.json': [3, 'host permissions and description: generated per district when extensions are built from the profile'],
  'extensions/mathmaster/lib/chromeTabs.js': [1, 'TEAMS_URLS: the gradebook origin, to come from the profile at extension build'],
  'extensions/mathmaster/background.js': [2, 'tab label "DeSoto TEAMS": to become the gradebook connector label'],
  'extensions/mathmaster/panel.js': [2, 'tab label "DeSoto TEAMS": to become the gradebook connector label'],
  'extensions/mathmaster/panel.html': [1, 'panel wording names the district: to come from the profile name'],
  'extensions/teams-sync/manifest.json': [3, 'host permissions and description: generated per district when extensions are built from the profile'],
  'extensions/teams-sync/lib/chromeTabs.js': [3, 'TEAMS_URLS and the address check: the gradebook origin, to come from the profile at extension build'],
  'extensions/teams-sync/background.js': [1, 'tab label "DeSoto TEAMS": to become the gradebook connector label'],
  'extensions/teams-sync/panel.js': [3, 'tab label "DeSoto TEAMS": to become the gradebook connector label'],
  'extensions/teams-sync/panel.html': [1, 'panel wording names the district: to come from the profile name'],

  // Certification scripts sign in a synthetic teacher with an address in the
  // district's domain. Not run in production; any domain would do.
  'scripts/certify-student-assignment-overrides-cost.mjs': [1, 'synthetic teacher email in a cost certification script'],
  'scripts/certify-student-controls-client-cost.mjs': [1, 'synthetic teacher email in a cost certification script'],
});

/** The sum of the counts above. May only go down. Was 24 on 2026-12-08. */
const ALLOWED_TOTAL = 24;

const pattern = districtNamePattern(DISTRICT_PROFILE_DATA);
const found = scanDistrictNames(pattern);

test('the scan can see a district named in code, in a string, in JSON and in an identifier, and does not count comments', () => {
  const count = (path, source) => countDistrictNames(programText(path, source), pattern);
  assert.equal(count('a.js', "const host = 'https://desoto.teams.hosting/*';"), 1, 'a host, even though the string holds /*');
  assert.equal(count('a.mjs', 'export const DESOTO_TEAMS_CAPABILITIES = {};'), 1, 'an identifier');
  assert.equal(count('a.js', "if (email.endsWith('@desotoisd.org')) allow();"), 1, 'a domain');
  assert.equal(count('a.js', "if (districtId === 'tx-desoto') special();"), 1, 'an id is one mention, not two');
  assert.equal(count('a.jsx', '<p>Open DeSoto TEAMS, then DeSoto ISD</p>'), 2);
  assert.equal(count('manifest.json', '{ "description": "Sends grades to DeSoto TEAMS" }'), 1, 'JSON is read whole');
  assert.equal(count('a.js', "// Observed on DeSoto's TEAMS\n/* DeSoto ISD */\nconst a = 1;"), 0, 'a comment explaining where a fact was observed is not logic');
  assert.equal(count('a.js', "const a = 1; // desoto\nconst b = 'x'; /* desoto */ const c = `desoto`;"), 1, 'code after a comment on the same line is still read');
  assert.equal(count('a.js', "const school = 'Frontline TEAMS'; const messaging = 'https://secure.schoolstatus.com';"), 0, 'a vendor is not a district');
  // The stripper keeps code that follows a string holding a comment opener.
  assert.equal(withoutComments("const a = ['https://x/*']; const b = 'desoto'; /* c */").includes("'desoto'"), true);
});

test('the scan reads the program: the data file names its district, and the roots are the ones that ship', () => {
  assert.deepEqual(SCANNED_ROOTS, ['src', 'functions', 'functions-path-admin', 'extensions', 'scripts']);
  assert.ok(found[DATA_FILE] > 0, 'the profile data file is scanned and does name the district (otherwise the scan sees nothing)');
  assert.match(String(pattern), /desoto/i);
});

test('no program file outside the district profile data names a district, except the listed ones', () => {
  const unlisted = Object.keys(found).filter((path) => path !== DATA_FILE && !ALLOWED[path]);
  assert.deepEqual(unlisted, [], `These files name a district in program code. Move the value into ${DATA_FILE} and read it through the profile:\n  ${unlisted.map((path) => `${path} (${found[path]})`).join('\n  ')}\n`);
});

test('the allowlist is a ratchet: each listed file names a district exactly as often as its pinned count, never more', () => {
  for (const [path, [pinned, reason]] of Object.entries(ALLOWED)) {
    assert.ok(reason && reason.length > 10, `${path} needs a reason`);
    const actual = found[path] || 0;
    assert.ok(actual <= pinned, `${path} names a district ${actual} times; its pinned count is ${pinned}. A new mention belongs in ${DATA_FILE}, not here.`);
    assert.equal(actual, pinned, `${path} now names a district ${actual} times, fewer than its pinned ${pinned}: lower the count here (delete the line at 0) and lower ALLOWED_TOTAL.`);
  }
  const total = Object.values(ALLOWED).reduce((sum, [count]) => sum + count, 0);
  assert.equal(total, ALLOWED_TOTAL, 'ALLOWED_TOTAL is the sum of the pinned counts');
  assert.ok(ALLOWED_TOTAL <= 24, 'the total may only go down from where it started (24, 2026-12-08)');
});

test('the profile data is read only through the profile module (and its light feature-switch reader), so nothing can branch on the raw records', () => {
  const importers = [];
  const importsData = /from\s*['"][^'"]*districtProfileData\.mjs['"]|import\(\s*['"][^'"]*districtProfileData\.mjs['"]\s*\)|require\(\s*['"][^'"]*districtProfileData/;
  for (const path of Object.keys(scanDistrictNames(/districtProfileData/g))) {
    if (path === DATA_FILE) continue;
    if (importsData.test(withoutComments(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')))) importers.push(path);
  }
  // districtFeatures.mjs reads the current district's switches alone, for the
  // teacher's first load; districtProfile.test.mjs holds it equal to the profile.
  assert.deepEqual(importers.sort(), ['functions/shared/districtFeatures.mjs', 'functions/shared/districtProfile.mjs']);
});

test('no program file decides anything by comparing a district id: a district is looked up, never tested for', () => {
  // `districtId === '…'` or a switch on it is a fork of the program per district.
  const branch = /districtId\s*(?:===|!==|==|!=)\s*['"`][a-z0-9-]+['"`]|['"`][a-z0-9-]+['"`]\s*(?:===|!==|==|!=)\s*districtId\b|case\s+['"`](?:tx|[a-z]{2})-[a-z0-9-]+['"`]\s*:/g;
  assert.deepEqual(Object.keys(scanDistrictNames(branch)), []);
  assert.equal(countDistrictNames("if (profile.districtId === 'north-district') x();", branch), 1, 'and the pattern does catch one');
});

test('a district id is a label: no program file takes one apart to read meaning from it (decision log 2026-12-09, Q12)', () => {
  // `tx-…` does not mean Texas to the program. A district's state, name and
  // sign-in address are fields of its profile; they can change and the id cannot.
  const takenApart = /\b(?:\w*[dD]istrictId|\w*DISTRICT_ID|district\.id|profile\.id)\s*(?:\?\.|\.)\s*(?:split|slice|substring|substr|startsWith|endsWith|indexOf|lastIndexOf|match|matchAll|search|replace|replaceAll|charAt|at)\s*\(|\b(?:\w*[dD]istrictId|\w*DISTRICT_ID)\s*\[\s*\d/g;
  assert.deepEqual(Object.keys(scanDistrictNames(takenApart)), []);
  // The pattern catches the ways an id is read for meaning, and leaves alone the ways it is used whole.
  ["const state = districtId.split('-')[0];", "if (profile.id.startsWith('tx-')) texas();", 'const st = CURRENT_DISTRICT_ID.slice(0, 2);', 'districtId?.match(/^([a-z]{2})-/)', 'const first = districtId[0];']
    .forEach((code) => assert.equal(countDistrictNames(code, takenApart), 1, code));
  ['const key = `${districtId}__${studentKey}`;', "query.where('districtId', '==', districtId)", 'if (!DISTRICT_ID.test(id)) refuse();', 'String(districtId).trim()', 'profiles[districtId]']
    .forEach((code) => assert.equal(countDistrictNames(code, takenApart), 0, code));
});
