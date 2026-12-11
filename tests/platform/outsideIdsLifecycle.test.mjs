// THE OUTSIDE-IDS LIFECYCLE TRIGGER (design O8; tests/platform/helpers/
// outsideIdsLifecycleTrigger.mjs). Pure. The two runs it turns on are in the
// emulator suite, tests/integration/outsideIds/outsideIdsLifecycle.test.mjs,
// against the real callables:
//
//   - the store naming its own write is not a caller;
//   - any other backend file that calls `linkOutsideId(` is, and is named;
//   - the switch on turns it on;
//   - today it is off, and says why: nothing calls the write, the switch is off.

import test from 'node:test';
import assert from 'node:assert/strict';

import { OUTSIDE_ID_STORE_FILE, backendSources, currentLifecycleTrigger, lifecycleTrigger } from './helpers/outsideIdsLifecycleTrigger.mjs';

const OFF = { lookup: false };

test('the store is not its own caller; another file calling the write is, by name', () => {
  assert.deepEqual(lifecycleTrigger({ sources: { [OUTSIDE_ID_STORE_FILE]: 'await linkOutsideId(db, {});' }, switches: OFF }), { on: false, why: [], callers: [] });
  const found = lifecycleTrigger({ sources: { 'functions/lib/madeUp.js': 'await store.linkOutsideId(db, {});', 'functions/other.js': 'readOutsideId(db, parts);' }, switches: OFF });
  assert.deepEqual(found, { on: true, why: ['the store\'s write is called by functions/lib/madeUp.js'], callers: ['functions/lib/madeUp.js'] });
  assert.equal(lifecycleTrigger({ sources: { 'functions/x.js': 'const linkOutsideIdLater = 1;' }, switches: OFF }).on, false, 'a name is not a call');
});

test('the switch on turns it on', () => {
  assert.deepEqual(lifecycleTrigger({ sources: {}, switches: { lookup: true } }), { on: true, why: ['the lookup switch is on'], callers: [] });
  assert.equal(lifecycleTrigger({ sources: {}, switches: { lookup: 'true' } }).on, false, 'only true is on');
});

test('today it is off: nothing calls the store\'s write and the switch is off', () => {
  const sources = backendSources();
  assert.ok(Object.keys(sources).length > 300, 'the backend was read');
  assert.ok(Object.hasOwn(sources, OUTSIDE_ID_STORE_FILE), 'the store is a backend file');
  assert.deepEqual(currentLifecycleTrigger({}), { on: false, why: [], callers: [] });
  assert.equal(currentLifecycleTrigger({ OUTSIDE_IDS_LIFECYCLE_FORCE_ON: '1' }).on, true, 'the test-only override forces it on');
});
