// THE GRADEBOOK CONTRACT, VERSION 2: what the second gradebook connector
// showed was one vendor's and not the slot's
// (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, section 2).
//
//   - "grades reach the gradebook" is two questions: MathMaster makes grade
//     files (gradeFiles), and MathMaster writes the grades in itself
//     (gradePassback);
//   - a feature is tied to the capability it rides on, so a connector cannot
//     claim one it could not carry;
//   - the contract holds only what every gradebook connector answers in the
//     same shape: `gradeFile` is in, one vendor's own list of what it accepts
//     is out;
//   - `transport` is one of four words.
//
// NOTHING THE CURRENT DISTRICT SEES CHANGES: its connector has every
// capability it had, carries every feature it carried, and its grade file is
// the file it always was.

import assert from 'node:assert/strict';
import test from 'node:test';
import { CONNECTOR_SLOTS, CONNECTOR_TRANSPORTS, ConnectorError, createConnectorRegistry } from '../../functions/shared/districtConnectors.mjs';
import { BUILT_IN_CONNECTORS, districtConnector, districtConnectors, districtFeatureAvailable } from '../../functions/shared/districtConnectorCatalog.mjs';
import { DISTRICT_FEATURES, DISTRICT_FEATURE_IDS, NO_CONNECTOR, PLATFORM_DEFAULT_PROFILE, buildDistrictProfile, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { teamsImportCsv } from '../../functions/shared/teamsImportFile.mjs';

const GRADEBOOK = CONNECTOR_SLOTS.gradebook;
const ROWS = Object.freeze([{ sisStudentId: '1500123', grade: 92 }, { sisStudentId: '1500456', grade: 100 }]);

/** A made-up gradebook connector that can do everything, for a registry of its own. */
const madeUp = (overrides = {}) => ({
  slot: 'gradebook',
  id: 'made-up-sis',
  label: 'Made-up SIS',
  capabilities: { gradeFiles: true, gradePassback: true, gradeReadback: true, attendanceRead: true, familyEmail: true, transport: 'api' },
  supports: ['gradebookSync', 'studentGradebookView', 'attendanceMirror', 'failureNotices'],
  operations: { gradeFile: () => ({ text: '', extension: 'csv', mediaType: 'text/csv' }), attendanceCodes: () => ({}), load: async () => ({}) },
  ...overrides,
});
const refused = (connector, expected) => assert.throws(
  () => createConnectorRegistry().register(connector),
  (error) => error instanceof ConnectorError && expected.test(error.message),
  String(expected),
);

/* ------------------------------------------------------------ the contract */

test('the gradebook contract is version 2: two questions about grades leaving, three operations, and none of one vendor\'s', () => {
  assert.equal(GRADEBOOK.version, 2);
  assert.deepEqual(Object.keys(GRADEBOOK.capabilities), ['gradeFiles', 'gradePassback', 'gradeReadback', 'attendanceRead', 'familyEmail', 'transport']);
  assert.deepEqual(Object.keys(GRADEBOOK.operations), ['gradeFile', 'attendanceCodes', 'load']);
  // What one district's TEAMS accepts was an operation of the slot. It was never common, and no core code called it.
  assert.equal(GRADEBOOK.operations.defaultCapabilities, undefined);
  refused(madeUp({ operations: { ...madeUp().operations, defaultCapabilities: () => ({}) } }), /provides operation "defaultCapabilities", which the gradebook slot does not define/);
  refused(madeUp({ operations: { attendanceCodes: () => ({}), load: async () => ({}) } }), /must provide operation "gradeFile"/);
  const { gradeFiles, ...withoutGradeFiles } = madeUp().capabilities;
  assert.equal(gradeFiles, true);
  refused(madeUp({ capabilities: withoutGradeFiles }), /must declare capability "gradeFiles" \(boolean\)/);
});

test('with no gradebook, every question is answered no and there is no grade file', () => {
  const none = districtConnectors.get('gradebook', NO_CONNECTOR);
  assert.deepEqual(none.capabilities, { gradeFiles: false, gradePassback: false, gradeReadback: false, attendanceRead: false, familyEmail: false, transport: 'none' });
  assert.equal(none.operations.gradeFile(ROWS, PLATFORM_DEFAULT_PROFILE.gradebook), null);
  assert.deepEqual(none.supports, []);
});

test('how MathMaster reaches a system is one of four words, for the gradebook and for messaging', () => {
  assert.deepEqual(CONNECTOR_TRANSPORTS, ['browser-extension', 'api', 'file', 'none']);
  for (const word of CONNECTOR_TRANSPORTS) assert.doesNotThrow(() => createConnectorRegistry().register(madeUp({ capabilities: { ...madeUp().capabilities, transport: word } })), word);
  refused(madeUp({ capabilities: { ...madeUp().capabilities, transport: 'carrier-pigeon' } }), /declares capability "transport" as "carrier-pigeon"; it must be one of: browser-extension, api, file, none/);
  refused(madeUp({ capabilities: { ...madeUp().capabilities, transport: 'File' } }), /it must be one of/);
  refused({
    slot: 'messaging', id: 'made-up-messages', capabilities: { familyMessages: true, deliveryConfirmation: false, transport: 'sms-gateway' }, operations: { load: async () => ({}) },
  }, /declares capability "transport" as "sms-gateway"/);
  // Every connector that exists says one of the four.
  for (const { slot, id } of BUILT_IN_CONNECTORS) {
    const { capabilities } = districtConnectors.get(slot, id);
    if ('transport' in capabilities) assert.ok(CONNECTOR_TRANSPORTS.includes(capabilities.transport), `${slot}:${id}`);
  }
});

/* ------------------------------------------- a feature and what it rides on */

test('every feature that needs a slot is tied to one capability of that slot', () => {
  assert.deepEqual(GRADEBOOK.needs, {
    gradebookSync: 'gradePassback', studentGradebookView: 'gradeReadback', attendanceMirror: 'attendanceRead', failureNotices: 'familyEmail',
  });
  assert.deepEqual(CONNECTOR_SLOTS.messaging.needs, { familyMessaging: 'familyMessages' });
  for (const [feature, { requires }] of Object.entries(DISTRICT_FEATURES)) {
    if (!requires) continue;
    const needed = CONNECTOR_SLOTS[requires].needs?.[feature];
    assert.ok(needed, `${feature} depends on the ${requires} slot, which must say what it rides on`);
    assert.equal(CONNECTOR_SLOTS[requires].capabilities[needed]?.type, 'boolean', `${feature} rides on "${needed}", a yes-or-no capability of ${requires}`);
  }
  // And nothing is tied that is not a feature of that slot.
  for (const [slot, contract] of Object.entries(CONNECTOR_SLOTS)) {
    for (const feature of Object.keys(contract.needs || {})) assert.equal(DISTRICT_FEATURES[feature]?.requires, slot, `${slot}.needs.${feature}`);
  }
});

test('a connector cannot claim a feature without the capability it rides on', () => {
  for (const [feature, needed] of Object.entries(GRADEBOOK.needs)) {
    const without = madeUp({ capabilities: { ...madeUp().capabilities, [needed]: false } });
    refused(without, new RegExp(`cannot support "${feature}": that feature needs the capability "${needed}", which the connector does not have`));
    // Without the claim it registers: the capability is its own to lack.
    assert.doesNotThrow(() => createConnectorRegistry().register({ ...without, supports: without.supports.filter((entry) => entry !== feature) }), feature);
  }
  // A file export that says it only makes files cannot carry a sync, however it is listed.
  refused(madeUp({ capabilities: { ...madeUp().capabilities, gradePassback: false, transport: 'file' }, supports: ['gradebookSync'] }), /cannot support "gradebookSync"/);
  refused({
    slot: 'messaging', id: 'made-up-messages', capabilities: { familyMessages: false, deliveryConfirmation: false, transport: 'api' }, supports: ['familyMessaging'], operations: { load: async () => ({}) },
  }, /cannot support "familyMessaging": that feature needs the capability "familyMessages"/);
});

test('every connector that exists carries only features it has the capability for', () => {
  for (const { slot, id } of BUILT_IN_CONNECTORS) {
    const connector = districtConnectors.get(slot, id);
    for (const feature of connector.supports) {
      assert.equal(connector.capabilities[CONNECTOR_SLOTS[slot].needs[feature]], true, `${slot}:${id} carries ${feature}`);
    }
  }
});

/* -------------------------------------------- the one operation in common */

test('every gradebook connector answers "one file of final grades" in the same shape, and its answer agrees with what it says it can do', () => {
  // A section each connector accepts as its own. A new gradebook connector fails here until it is given one.
  const sections = {
    [NO_CONNECTOR]: PLATFORM_DEFAULT_PROFILE.gradebook,
    'frontline-teams': resolveDistrictProfile().gradebook,
    'csv-export': buildDistrictProfile('made-up-district', { gradebook: { adapter: 'csv-export' } }).gradebook,
  };
  assert.deepEqual(districtConnectors.ids('gradebook').sort(), Object.keys(sections).sort());
  for (const [id, section] of Object.entries(sections)) {
    const connector = districtConnectors.get('gradebook', id);
    const file = connector.operations.gradeFile(ROWS, section);
    if (!connector.capabilities.gradeFiles) { assert.equal(file, null, `${id} makes no files`); continue; }
    assert.deepEqual(Object.keys(file).sort(), ['extension', 'mediaType', 'text'], id);
    assert.equal(typeof file.text, 'string');
    assert.equal(file.extension, 'csv');
    assert.equal(file.mediaType, 'text/csv');
    // One line per student, each holding that student's number and grade, whatever the layout.
    const lines = file.text.split('\r\n').filter(Boolean).slice(-ROWS.length);
    ROWS.forEach((row, index) => assert.ok(lines[index].includes(row.sisStudentId) && lines[index].includes(String(row.grade)), `${id}: line ${index + 1}`));
    assert.throws(() => connector.operations.gradeFile([{ sisStudentId: 'not a number', grade: 90 }], section), `${id} refuses a row that is not a district number`);
  }
});

/* ------------------------------------------------ the current district today */

test('nothing changes for the current district: its gradebook can do all it could, carries all it carried, and writes the file it wrote', () => {
  const teams = districtConnector('gradebook');
  assert.equal(teams.id, 'frontline-teams');
  assert.deepEqual(teams.capabilities, { gradeFiles: true, gradePassback: true, gradeReadback: true, attendanceRead: true, familyEmail: true, transport: 'browser-extension' });
  assert.deepEqual([...teams.supports].sort(), ['attendanceMirror', 'failureNotices', 'gradebookSync', 'studentGradebookView']);
  // Every feature the district had on 2026-12-10 is still there; one added since (pilotReport) ships off for it.
  const hadOn = ['gradebookSync', 'studentGradebookView', 'attendanceMirror', 'failureNotices', 'familyMessaging', 'disciplineTracker', 'lmsSync', 'aiAssist'];
  for (const feature of DISTRICT_FEATURE_IDS) assert.equal(districtFeatureAvailable(feature), hadOn.includes(feature), `${feature} ${hadOn.includes(feature) ? 'is still there' : 'ships off'}`);
  assert.deepEqual(districtConnectors.districtProblems(resolveDistrictProfile()), []);
  assert.equal(teams.operations.gradeFile(ROWS).text, teamsImportCsv(ROWS));
  assert.equal(teams.operations.gradeFile(ROWS).text, '1500123,92\r\n1500456,100\r\n', 'two columns, no header row');
  assert.equal(districtConnector('messaging').capabilities.transport, 'browser-extension');
});
