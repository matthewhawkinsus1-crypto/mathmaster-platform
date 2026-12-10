// A BROWSER EXTENSION FOR ONE DISTRICT (scripts/build-district-extension.mjs,
// scripts/lib/districtExtension.mjs)
//
// The checked-in extensions are built here, from the real files:
//   - for the current district, every file comes out byte for byte as it is
//     checked in (so the build can be adopted without changing what teachers
//     have installed);
//   - for another district, what Chrome loads names that district's gradebook
//     address and name and nothing of the current one's, and the build stops
//     rather than hand over an extension that still does;
//   - a district without the connector an extension drives gets none;
//   - a build never writes over the repository's own files.

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import { outputFolder, parseArgs, readExtensionFiles, run } from '../../scripts/build-district-extension.mjs';
import {
  DistrictExtensionError,
  EXTENSION_CONNECTORS,
  EXTENSION_NAMES,
  buildDistrictExtension,
  districtMarks,
  districtWord,
  rewriteForDistrict,
} from '../../scripts/lib/districtExtension.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const reference = resolveDistrictProfile();
const current = DISTRICT_PROFILE_DATA[CURRENT_DISTRICT_ID];

// A second district that uses the same two vendors at its own gradebook address.
const OTHER_ID = 'zz-example';
const OTHER_ORIGIN = 'https://examplevalley.gradebook.example';
const otherData = (overrides = {}) => ({
  [OTHER_ID]: { ...current, name: 'Example Valley ISD', shortName: 'Example Valley', state: 'ZZ', gradebook: { ...current.gradebook, origin: OTHER_ORIGIN }, ...overrides },
});
const other = (overrides) => resolveDistrictProfile({ districtId: OTHER_ID, data: otherData(overrides) });
const refused = (pattern) => (error) => error instanceof DistrictExtensionError && pattern.test(error.message);
const text = (built, file) => built.get(file).toString('utf8');
const referenceMarks = districtMarks(reference);

test('the word a district goes by, and what marks text as written for it', () => {
  assert.equal(districtWord({ name: 'Example Valley ISD' }), 'Example Valley');
  assert.equal(districtWord({ name: 'School District of Riverton' }), 'Riverton');
  assert.equal(districtWord({ name: '' }), '');
  // A profile's own short name is the word (decision log, R7); the name is only the fallback.
  assert.equal(districtWord({ name: 'Riverton County Office of Education', shortName: 'Riverton' }), 'Riverton');
  assert.equal(districtWord({ name: 'Example Valley ISD', shortName: '  ' }), 'Example Valley');
  assert.deepEqual(districtMarks({ id: 'zz-example', name: 'Example Valley ISD', gradebook: { origin: OTHER_ORIGIN }, messaging: { origin: 'https://messages.vendor.example' } }),
    ['examplevalley.gradebook.example', 'Example Valley', 'zz-example'], 'a vendor\'s one address for every customer marks no district');
  // The current district is marked by its gradebook address, its word and its id, read from its profile.
  assert.equal(referenceMarks.length, 3);
  assert.ok(referenceMarks.includes(reference.gradebook.origin.replace('https://', '')) && referenceMarks.includes(reference.id));
});

test('built for the current district, every extension comes out byte for byte as it is checked in', () => {
  assert.deepEqual([...EXTENSION_NAMES].sort(), readdirSync(path.join(repoRoot, 'extensions')).sort(), 'every checked-in extension can be built, and no other');
  EXTENSION_NAMES.forEach((extension) => {
    const files = readExtensionFiles(extension);
    const built = buildDistrictExtension({ extension, files, reference, target: reference });
    const shipped = [...files.keys()].filter((file) => !/\.md$/i.test(file)).sort();
    assert.ok(shipped.includes('manifest.json') && shipped.includes('background.js'), `${extension} was read`);
    assert.deepEqual([...built.keys()], shipped, `${extension}: the same files, README left out`);
    shipped.forEach((file) => assert.ok(built.get(file).equals(files.get(file)), `${extension}/${file} is unchanged`));
  });
});

test('built for another district, what Chrome loads names that district and nothing of the current one', () => {
  const target = other();
  ['mathmaster', 'teams-sync'].forEach((extension) => {
    const files = readExtensionFiles(extension);
    const built = buildDistrictExtension({ extension, files, reference, target });
    const manifest = JSON.parse(text(built, 'manifest.json'));
    assert.ok(manifest.host_permissions.includes(`${OTHER_ORIGIN}/*`), `${extension}: Chrome is asked for the district's own gradebook address`);
    assert.equal(manifest.host_permissions.some((host) => host.includes(reference.gradebook.origin)), false);
    assert.equal(manifest.version, JSON.parse(files.get('manifest.json').toString('utf8')).version, 'the version is the extension\'s, not the district\'s');
    assert.match(manifest.description, /Example Valley TEAMS/);
    (manifest.content_scripts || []).flatMap((script) => script.matches).forEach((match) => assert.ok(match.startsWith(`${OTHER_ORIGIN}/`), match));
    assert.match(text(built, 'lib/chromeTabs.js'), /examplevalley\.gradebook\.example\/\*/);

    // Nothing of the current district is left, in any file, comments included.
    built.forEach((bytes, file) => {
      const lower = bytes.toString('utf8').toLowerCase();
      referenceMarks.forEach((mark) => assert.equal(lower.includes(mark.toLowerCase()), false, `${extension}/${file} still says "${mark}"`));
    });
    // Same files, and a file that named no district is untouched.
    assert.deepEqual([...built.keys()], [...files.keys()].filter((file) => !/\.md$/i.test(file)).sort());
    const untouched = [...files.keys()].filter((file) => !/\.md$/i.test(file) && referenceMarks.every((mark) => !files.get(file).toString('utf8').toLowerCase().includes(mark.toLowerCase())));
    assert.ok(untouched.length > 3, 'most files name no district');
    untouched.forEach((file) => assert.ok(built.get(file).equals(files.get(file)), `${extension}/${file}`));
  });
});

test('a comment that records where a page was observed does not claim the new district; wording a teacher reads names it', () => {
  const word = districtWord(reference);
  const target = other();
  const source = [`// Read from ${word}'s TEAMS on 2026-11-27.`, `const label = '${word} TEAMS';`, `  * confirmed (${word}, 2026-11-27)`, `open('${reference.gradebook.origin}/x');`].join('\n');
  assert.equal(rewriteForDistrict('lib/page.js', source, { reference, target }), [
    '// Read from the reference district\'s TEAMS on 2026-11-27.',
    'const label = \'Example Valley TEAMS\';',
    '  * confirmed (the reference district, 2026-11-27)',
    `open('${OTHER_ORIGIN}/x');`,
  ].join('\n'));
  // HTML and JSON have no line comments: all of it is what a teacher or Chrome reads.
  assert.equal(rewriteForDistrict('panel.html', `<p>// ${word} TEAMS</p>`, { reference, target }), '<p>// Example Valley TEAMS</p>');
  // The district's time zone goes with it.
  const eastern = other({ settings: { timeZone: 'America/New_York' } });
  assert.equal(rewriteForDistrict('lib/schedule.js', `timeZone: '${reference.settings.timeZone}',`, { reference, target: eastern }), 'timeZone: \'America/New_York\',');
  assert.match(text(buildDistrictExtension({ extension: 'mathmaster', files: readExtensionFiles('mathmaster'), reference, target: eastern }), 'lib/teams/schedule.js'), /timeZone: 'America\/New_York'/);
});

test('the build stops when something of the current district would be left, or the district cannot use the extension', () => {
  const target = other();
  const files = readExtensionFiles('mathmaster');
  // Something the rewrite does not know how to change (the district's id, here) stops the build.
  const smuggled = new Map(files).set('lib/extra.js', `fetch(atob('x')); const where = '${reference.id}';`);
  assert.throws(() => buildDistrictExtension({ extension: 'mathmaster', files: smuggled, reference, target }), refused(/still carries the reference district[\s\S]*lib\/extra\.js still says/));

  assert.throws(() => buildDistrictExtension({ extension: 'mathmaster', files, reference, target: other({ messaging: {}, features: { ...current.features, familyMessaging: false } }) }),
    refused(/drives the schoolstatus messaging connector, and zz-example has no messaging connector/));
  const noGradebook = other({ gradebook: { adapter: 'none' }, features: { disciplineTracker: true } });
  assert.throws(() => buildDistrictExtension({ extension: 'teams-sync', files: readExtensionFiles('teams-sync'), reference, target: noGradebook }), refused(/has no gradebook connector: there is nothing to build/));
  // A district on the default gradebook, the file export (owner decision 8): no TEAMS extension either.
  const fileExport = other({ gradebook: {}, features: { disciplineTracker: true } });
  assert.throws(() => buildDistrictExtension({ extension: 'teams-sync', files: readExtensionFiles('teams-sync'), reference, target: fileExport }), refused(/has "csv-export": there is nothing to build/));
  assert.throws(() => buildDistrictExtension({ extension: 'nope', files, reference, target }), refused(/There is no extension "nope"/));
  assert.throws(() => buildDistrictExtension({ extension: 'mathmaster', files: new Map(), reference, target }), refused(/manifest\.json/));
  assert.throws(() => buildDistrictExtension({ extension: 'mathmaster', files, reference, target: null }), refused(/profile/));
  // An extension that drives only messaging is built for a district with no gradebook.
  const messagesOnly = buildDistrictExtension({ extension: 'schoolstatus-messages', files: readExtensionFiles('schoolstatus-messages'), reference, target: other({ gradebook: {}, features: { familyMessaging: true, disciplineTracker: true } }) });
  assert.ok(messagesOnly.has('manifest.json'));
  assert.deepEqual(Object.keys(EXTENSION_CONNECTORS['schoolstatus-messages']), ['messaging']);
});

test('the command writes a folder, and never over the repository\'s own files', () => {
  assert.throws(() => parseArgs(['--extension', 'mathmaster']), refused(/--out is required/));
  assert.throws(() => parseArgs(['--extension', 'other', '--out', '/tmp/x']), refused(/--extension must be one of/));
  assert.throws(() => parseArgs(['--extension', 'mathmaster', '--out']), refused(/--out needs a value/));
  assert.throws(() => parseArgs(['--force']), refused(/Unknown option/));
  ['extensions/mathmaster', 'extensions/new', 'src/x', 'dist/extension', 'functions', '.'].forEach((out) => {
    assert.throws(() => outputFolder(path.join(repoRoot, out)), refused(/never writes over checked-in files/), out);
  });
  assert.equal(outputFolder('/somewhere/else'), '/somewhere/else');

  const folder = mkdtempSync(path.join(os.tmpdir(), 'district-extension-'));
  try {
    const mine = run(['--extension', 'schoolstatus-messages', '--out', path.join(folder, 'mine')]);
    assert.equal(mine.district, reference.id);
    assert.ok(readFileSync(path.join(folder, 'mine', 'manifest.json')).equals(readFileSync(path.join(repoRoot, 'extensions/schoolstatus-messages/manifest.json'))));
    assert.equal(existsSync(path.join(folder, 'mine', 'README.md')), false);

    const profiles = path.join(folder, 'profiles.json');
    writeFileSync(profiles, JSON.stringify(otherData()));
    const theirs = run(['--extension', 'mathmaster', '--district', OTHER_ID, '--profiles', profiles, '--out', path.join(folder, 'theirs')]);
    assert.equal(theirs.district, OTHER_ID);
    assert.match(readFileSync(path.join(folder, 'theirs', 'lib/chromeTabs.js'), 'utf8'), /examplevalley\.gradebook\.example/);
    assert.ok(theirs.files.includes('lib/teams/teamsPage.js') && existsSync(path.join(folder, 'theirs', 'lib/teams/teamsPage.js')));
    // A district with no profile is refused by the profile itself, and nothing is written.
    assert.throws(() => run(['--extension', 'mathmaster', '--district', 'zz-nobody', '--out', path.join(folder, 'nobody')]), /No district profile for "zz-nobody"/);
    assert.equal(existsSync(path.join(folder, 'nobody')), false);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
