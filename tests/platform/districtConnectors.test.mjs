// The connector registry: slot contracts, registration, lookups through a
// district's profile, and the implementations that exist today
// (functions/shared/districtConnectors.mjs, districtConnectorCatalog.mjs).

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { CONNECTOR_SLOTS, ConnectorError, createConnectorRegistry } from '../../functions/shared/districtConnectors.mjs';
import {
  BUILT_IN_CONNECTORS, createBuiltInConnectorRegistry, districtConnector, districtConnectors, districtFeatureAvailable,
} from '../../functions/shared/districtConnectorCatalog.mjs';
import {
  DISTRICT_FEATURES, DISTRICT_FEATURE_IDS, DISTRICT_SLOT_IDS, NO_CONNECTOR, buildDistrictProfile, districtFeatureOn, resolveDistrictProfile,
} from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';

const ROOT = new URL('../../', import.meta.url);

/**
 * A made-up gradebook connector that meets the slot's contract, for a registry
 * of its own. (It was called `csv-export` until a real connector took that id:
 * tests/platform/gradebookCsvExport.test.mjs.)
 */
const madeUpGradebook = (overrides = {}) => ({
  slot: 'gradebook',
  id: 'made-up-sis',
  label: 'Made-up SIS',
  capabilities: { gradeFiles: true, gradePassback: true, gradeReadback: false, attendanceRead: false, familyEmail: false, transport: 'api' },
  supports: ['gradebookSync'],
  operations: { gradeFile: () => ({ text: '', extension: 'csv', mediaType: 'text/csv' }), attendanceCodes: () => ({}), load: async () => ({}) },
  ...overrides,
});
const districtWith = (overrides) => buildDistrictProfile('test-district', overrides);

/* ------------------------------------------------------------------ slots */

test('every profile slot has a contract, and the contract says what "none" answers for each operation', () => {
  assert.deepEqual(Object.keys(CONNECTOR_SLOTS), DISTRICT_SLOT_IDS);
  for (const [slot, contract] of Object.entries(CONNECTOR_SLOTS)) {
    assert.ok(Number.isInteger(contract.version) && contract.version >= 1, `${slot} says which version of its contract this is`);
    assert.ok(Object.keys(contract.capabilities).length > 0, `${slot} declares capabilities`);
    for (const [name, spec] of Object.entries(contract.capabilities)) assert.equal(typeof spec.none, spec.type, `${slot}.${name} has a "none" value of its own type`);
    assert.ok(Object.keys(contract.operations).length > 0, `${slot} declares operations`);
    for (const [name, spec] of Object.entries(contract.operations)) assert.equal(typeof spec.none, 'function', `${slot}.${name} has a "none" operation`);
  }
});

/* ------------------------------------------------------------------- none */

test('"none" is registered for every slot, can do nothing, supports no feature, and its operations answer empty without throwing', async () => {
  const registry = createConnectorRegistry();
  for (const slot of DISTRICT_SLOT_IDS) {
    const none = registry.get(slot, NO_CONNECTOR);
    assert.equal(none.id, NO_CONNECTOR);
    assert.deepEqual(none.supports, []);
    for (const [name, value] of Object.entries(none.capabilities)) assert.ok(value === false || value === 'none', `${slot}.${name} is off`);
    assert.deepEqual(Object.keys(none.operations), Object.keys(CONNECTOR_SLOTS[slot].operations));
    assert.deepEqual(none.entryPoints, { callables: [], modules: [], extensions: [] });
  }
  const gradebook = registry.get('gradebook', NO_CONNECTOR);
  assert.equal(gradebook.operations.gradeFile([{ sisStudentId: '1001', grade: 90 }]), null, 'no gradebook, no grade file');
  assert.equal(gradebook.capabilities.gradeFiles, false);
  assert.deepEqual(gradebook.operations.attendanceCodes(), {});
  assert.equal(await gradebook.operations.load(), null);
  assert.equal(await registry.get('messaging', NO_CONNECTOR).operations.load(), null);
  assert.equal(registry.get('identity', NO_CONNECTOR).operations.signInMethod(), null);
  assert.equal(registry.get('lms', NO_CONNECTOR).operations.launch(), null);
  assert.equal(registry.get('lockdown', NO_CONNECTOR).operations.requirement(), null);
  assert.equal(registry.get('rostering', NO_CONNECTOR).operations.rosterAuthority(), 'none');
  assert.equal(registry.get('rostering', NO_CONNECTOR).operations.readRoster({ files: {} }), null, 'no rostering, no roster to read');
});

test('"none" cannot be replaced by a registration', () => {
  const registry = createConnectorRegistry();
  assert.throws(() => registry.register(madeUpGradebook({ id: NO_CONNECTOR })), /registered by the registry itself/);
  assert.equal(registry.get('gradebook', NO_CONNECTOR).capabilities.gradePassback, false);
});

/* ----------------------------------------------------------- registration */

test('a connector that meets its slot\'s contract is registered and found again, frozen', () => {
  const registry = createConnectorRegistry();
  const registered = registry.register(madeUpGradebook());
  assert.equal(registry.get('gradebook', 'made-up-sis'), registered);
  assert.deepEqual(registry.ids('gradebook'), [NO_CONNECTOR, 'made-up-sis']);
  assert.deepEqual(registry.ids('messaging'), [NO_CONNECTOR], 'a registration is in its own slot only');
  assert.throws(() => { registered.capabilities.gradePassback = false; }, TypeError);
  assert.throws(() => { registered.supports.push('attendanceMirror'); }, TypeError);
});

test('registration fails closed on anything outside the contract', () => {
  const refused = (connector, expected) => assert.throws(() => createConnectorRegistry().register(connector), (error) => error instanceof ConnectorError && expected.test(error.message), String(expected));
  refused(madeUpGradebook({ slot: 'sis' }), /Unknown connector slot "sis"/);
  refused(madeUpGradebook({ id: 'CSV Export' }), /needs an id/);
  refused(madeUpGradebook({ capabilities: { gradeFiles: true, gradePassback: true } }), /must declare capability "gradeReadback"/);
  refused(madeUpGradebook({ capabilities: { ...madeUpGradebook().capabilities, transport: true } }), /must declare capability "transport" \(string\)/);
  refused(madeUpGradebook({ capabilities: { ...madeUpGradebook().capabilities, magic: true } }), /declares capability "magic", which the gradebook slot does not define/);
  refused(madeUpGradebook({ operations: { gradeFile: () => null, attendanceCodes: () => ({}) } }), /must provide operation "load"/);
  refused(madeUpGradebook({ operations: { ...madeUpGradebook().operations, sendEverything: () => {} } }), /provides operation "sendEverything", which the gradebook slot does not define/);
  refused(madeUpGradebook({ supports: ['gradebookSink'] }), /is not a feature switch/);
  refused(madeUpGradebook({ supports: ['familyMessaging'] }), /does not depend on the gradebook slot/);
  refused(null, /Unknown connector slot/);
});

test('the same id cannot be registered twice in a slot (the second would silently replace the first)', () => {
  const registry = createConnectorRegistry();
  registry.register(madeUpGradebook());
  assert.throws(() => registry.register(madeUpGradebook({ label: 'Another made-up SIS' })), /already registered/);
  assert.equal(registry.get('gradebook', 'made-up-sis').label, 'Made-up SIS');
});

/* ---------------------------------------------------------------- lookups */

test('a lookup fails closed: an unknown slot or an unregistered implementation throws, and never returns another vendor or "none"', () => {
  const registry = createBuiltInConnectorRegistry();
  assert.throws(() => registry.get('sis', 'frontline-teams'), /Unknown connector slot "sis"/);
  assert.throws(() => registry.get('gradebook', 'skyward'), /No gradebook connector "skyward" is registered/);
  assert.throws(() => registry.get('messaging', 'frontline-teams'), /No messaging connector "frontline-teams"/, 'an implementation is found in its own slot only');
  assert.throws(() => registry.get('gradebook', undefined), ConnectorError);
  assert.throws(() => registry.ids('sis'), /Unknown connector slot/);
  // A profile that names a connector nobody registered: valid as a profile, refused at the lookup.
  const profile = districtWith({ gradebook: { adapter: 'skyward', origin: 'https://skyward.example.org' } });
  assert.throws(() => registry.forDistrict('gradebook', profile), /No gradebook connector "skyward"/);
  assert.throws(() => registry.allForDistrict('gradebook', profile), /No gradebook connector "skyward"/);
  assert.match(registry.districtProblems(profile).join(' '), /No gradebook connector "skyward"/);
  assert.throws(() => registry.validateDistrict(profile), /does not fit the registered connectors/);
});

test('the lookup goes through the district\'s profile: the same call answers each district with its own connector', () => {
  const registry = createBuiltInConnectorRegistry();
  registry.register(madeUpGradebook());
  const none = districtWith({ gradebook: { adapter: NO_CONNECTOR } });
  const madeUp = districtWith({ gradebook: { adapter: 'made-up-sis' } });
  assert.equal(registry.forDistrict('gradebook', none).id, NO_CONNECTOR);
  // A district that names no gradebook gets the grade file export (the owner's decision 8).
  assert.equal(registry.forDistrict('gradebook', districtWith({})).id, 'csv-export');
  assert.equal(registry.forDistrict('gradebook', madeUp).id, 'made-up-sis');
  assert.equal(registry.forDistrict('gradebook', resolveDistrictProfile()).id, 'frontline-teams');
  assert.deepEqual(registry.allForDistrict('gradebook', none), [], 'a district with no system has no implementations to run');
});

test('sign-in: the district\'s provider, and student ID + PIN beside it while its profile has PIN sign-in on', () => {
  const registry = createBuiltInConnectorRegistry();
  assert.deepEqual(registry.allForDistrict('identity', districtWith({})).map((connector) => connector.id), ['google', 'id-pin']);
  assert.deepEqual(registry.allForDistrict('identity', districtWith({ identity: { pinSignInEnabled: false } })).map((connector) => connector.id), ['google']);
  assert.deepEqual(registry.allForDistrict('identity', districtWith({ identity: { provider: NO_CONNECTOR } })).map((connector) => connector.id), ['id-pin']);
  assert.equal(registry.get('identity', 'id-pin').capabilities.staffSignIn, false, 'staff never sign in with a PIN');
  assert.deepEqual(registry.get('identity', 'google').operations.signInMethod(), { id: 'google', label: 'Sign in with Google', callable: 'resolveSignedInRole' });
});

/* -------------------------------------------------- features and connectors */

test('a feature\'s screens exist only when its switch is on AND the district\'s connector can carry it', () => {
  const registry = createBuiltInConnectorRegistry();
  registry.register(madeUpGradebook());
  const teams = resolveDistrictProfile();
  const madeUp = districtWith({ gradebook: { adapter: 'made-up-sis' }, features: { gradebookSync: true, attendanceMirror: true, disciplineTracker: true } });
  assert.equal(registry.featureAvailable('gradebookSync', madeUp), true);
  assert.equal(registry.featureAvailable('attendanceMirror', madeUp), false, 'switched on, but this gradebook reads no attendance');
  assert.equal(registry.featureAvailable('studentGradebookView', madeUp), false, 'not switched on');
  assert.equal(registry.featureAvailable('disciplineTracker', madeUp), true, 'needs no connector');
  assert.match(registry.districtProblems(madeUp).join(' '), /features\.attendanceMirror is on, but the gradebook connector "made-up-sis" does not support it/);
  for (const feature of DISTRICT_FEATURE_IDS) {
    assert.equal(registry.featureAvailable(feature, districtWith({})), false, `${feature} is hidden for a district with nothing`);
    // The eight the current district had on 2026-12-10 stay; a switch added since (pilotReport) ships off.
    const hadOn = ['gradebookSync', 'studentGradebookView', 'attendanceMirror', 'failureNotices', 'familyMessaging', 'disciplineTracker', 'lmsSync', 'aiAssist'];
    assert.equal(registry.featureAvailable(feature, teams), hadOn.includes(feature), `${feature} ${hadOn.includes(feature) ? 'stays for' : 'ships off for'} the current district`);
  }
  assert.throws(() => registry.featureAvailable('gradebookSink', teams), /Unknown feature switch/);
});

test('with "none" in a slot, every feature that needs the slot is hidden', () => {
  const registry = createBuiltInConnectorRegistry();
  const none = districtWith({});
  for (const [feature, { requires }] of Object.entries(DISTRICT_FEATURES)) {
    if (!requires) continue;
    assert.equal(registry.forDistrict(requires, none).supports.includes(feature), false);
    assert.equal(registry.featureAvailable(feature, none), false);
  }
});

/* ------------------------------------------------- the built-in connectors */

test('the implementations that exist today are registered: TEAMS, grade files, SchoolStatus, Google Classroom, Google and ID + PIN sign-in, manual rosters, roster files', () => {
  assert.deepEqual(BUILT_IN_CONNECTORS.map((connector) => `${connector.slot}:${connector.id}`), [
    'identity:google', 'identity:id-pin', 'rostering:manual', 'rostering:roster-file', 'gradebook:frontline-teams', 'gradebook:csv-export', 'messaging:schoolstatus',
    'lms:google-classroom',
  ]);
  assert.deepEqual(districtConnectors.ids('lockdown'), [NO_CONNECTOR], 'no outside lockdown tool exists yet');
  assert.equal(districtConnector('gradebook').label, 'Frontline TEAMS');
  assert.equal(districtConnector('messaging').id, 'schoolstatus');
  assert.equal(districtConnector('lms').capabilities.perTeacherAuthorization, true);
  assert.equal(districtConnector('lockdown').id, NO_CONNECTOR);
  assert.equal(districtConnector('rostering').operations.rosterAuthority(), 'manual');
});

test('every checked-in district fits the registered connectors, and each switch it has on is one its connector carries', () => {
  for (const id of Object.keys(DISTRICT_PROFILE_DATA)) {
    const profile = resolveDistrictProfile({ districtId: id });
    assert.deepEqual(districtConnectors.districtProblems(profile), [], id);
    assert.doesNotThrow(() => districtConnectors.validateDistrict(profile));
    // The browser gates screens on the switch alone (it does not load the
    // connectors on first paint): that is only right while the two agree.
    for (const feature of DISTRICT_FEATURE_IDS) assert.equal(districtFeatureOn(feature, profile), districtFeatureAvailable(feature, profile), `${id}: ${feature}`);
  }
});

test('a connector checks its own section of the profile', () => {
  const registry = createBuiltInConnectorRegistry();
  const current = DISTRICT_PROFILE_DATA[resolveDistrictProfile().id];
  const withGradebook = (gradebook) => districtWith({ ...current, gradebook: { ...current.gradebook, ...gradebook } });
  assert.match(registry.districtProblems(withGradebook({ capabilities: { ...current.gradebook.capabilities, provisional: 'hold-forever' } })).join(' '), /capabilities\.provisional must be one of/);
  assert.match(registry.districtProblems(withGradebook({ capabilities: { ...current.gradebook.capabilities, canClearCells: 'no' } })).join(' '), /canClearCells must be true or false/);
  assert.match(registry.districtProblems(withGradebook({ capabilities: { ...current.gradebook.capabilities, clearsCells: false } })).join(' '), /clearsCells is not a TEAMS capability/);
  assert.match(registry.districtProblems(withGradebook({ capabilities: null })).join(' '), /capabilities is required/);
  assert.match(registry.districtProblems(withGradebook({ origin: '' })).join(' '), /gradebook\.origin .* is required/);
  assert.match(registry.districtProblems(withGradebook({ attendanceCodes: { 'ABS-UN': { kind: 'skipped', label: 'Skipped' } } })).join(' '), /attendanceCodes: TEAMS code ABS-UN has no meaning/);
  assert.match(registry.districtProblems(districtWith({ ...current, messaging: { adapter: 'schoolstatus' } })).join(' '), /messaging\.origin .* is required/);
});

test('each connector wraps code that exists: every callable it names is a deployed function, every module and extension is in the repository', () => {
  const backend = functionsBackendSource();
  for (const { slot, id } of BUILT_IN_CONNECTORS) {
    const { entryPoints } = districtConnectors.get(slot, id);
    assert.ok(entryPoints.callables.length + entryPoints.modules.length > 0, `${slot}:${id} names the code it wraps`);
    for (const name of entryPoints.callables) assert.match(backend, new RegExp(`^exports\\.${name} = `, 'm'), `${slot}:${id} names ${name}, which the backend does not export`);
    for (const path of entryPoints.modules) assert.ok(existsSync(new URL(path, ROOT)), `${slot}:${id} names ${path}`);
    for (const path of entryPoints.extensions) assert.ok(existsSync(new URL(`${path}/manifest.json`, ROOT)), `${slot}:${id} names the extension ${path}`);
  }
});

test('the TEAMS connector\'s operations are the existing TEAMS code, and answer from the district\'s own section', async () => {
  const teams = districtConnector('gradebook');
  const gradebook = resolveDistrictProfile().gradebook;
  assert.deepEqual(teams.operations.attendanceCodes(), gradebook.attendanceCodes);
  const other = { adapter: 'frontline-teams', capabilities: { provisional: 'none', canClearCells: true, extraCreditWrites: false }, attendanceCodes: { 'abs-x': { kind: 'absent', label: '' } } };
  assert.deepEqual(teams.operations.attendanceCodes(other), { 'ABS-X': { kind: 'absent', label: 'ABS-X' } }, 'normalised by the TEAMS module itself');
  const loaded = await teams.operations.load();
  const server = await import('../../functions/shared/teamsSyncServer.mjs');
  assert.equal(loaded.server.normalizeTeamsCapabilities, server.normalizeTeamsCapabilities, 'the same module the callables use, not a copy');
  // What a district's TEAMS accepts (provisional scores, cleared cells, extra credit) is TEAMS's own. It is
  // not an operation of the slot (gradebook contract, version 2): the TEAMS code reads it, from the district's
  // own section, through the module the connector loads.
  assert.equal(teams.operations.defaultCapabilities, undefined);
  assert.equal(loaded.server.districtTeamsCapabilities, server.districtTeamsCapabilities);
  assert.deepEqual(loaded.server.districtTeamsCapabilities(), gradebook.capabilities);
  assert.deepEqual(loaded.server.districtTeamsCapabilities(other), other.capabilities, 'another district\'s section, not the current one');
  // Its grade file is the TEAMS Import file, from the one definition Grade Export and the sync share.
  const { teamsImportCsv } = await import('../../functions/shared/teamsImportFile.mjs');
  const rows = [{ sisStudentId: '1500123', grade: 92 }, { sisStudentId: '1500456', grade: 100 }];
  assert.deepEqual(teams.operations.gradeFile(rows), { text: teamsImportCsv(rows), extension: 'csv', mediaType: 'text/csv' });
  assert.equal(teams.operations.gradeFile(rows).text, '1500123,92\r\n1500456,100\r\n');
  assert.throws(() => teams.operations.gradeFile([{ sisStudentId: 'S1', grade: 92 }]), /Invalid TEAMS export row/);
  assert.equal(typeof loaded.engine.planTeamsSync, 'function');
  assert.equal(typeof loaded.attendance.planTeamsAttendanceMirror, 'function');
  assert.equal(typeof (await districtConnector('messaging').operations.load()).messages.normalizeMessagingSettings, 'function');
});

test('the browser extensions carry the same gradebook and messaging addresses as the district profile', () => {
  const { gradebook, messaging } = resolveDistrictProfile();
  const hosts = (path) => JSON.parse(readFileSync(new URL(path, ROOT), 'utf8')).host_permissions;
  assert.ok(hosts('extensions/mathmaster/manifest.json').includes(`${gradebook.origin}/*`));
  assert.ok(hosts('extensions/teams-sync/manifest.json').includes(`${gradebook.origin}/*`));
  assert.ok(hosts('extensions/mathmaster/manifest.json').includes(`${messaging.origin}/*`));
  assert.ok(hosts('extensions/schoolstatus-messages/manifest.json').includes(`${messaging.origin}/*`));
});
