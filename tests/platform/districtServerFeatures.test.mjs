// THE SWITCHES ONLY THE SERVER READS (functions/shared/districtServerFeatures.mjs): how a district's profile or record
// turns one on, and that none of them reaches the browser's table or the browser's first load.

import test from 'node:test';
import assert from 'node:assert/strict';

import { DistrictProfileError, buildDistrictProfile, districtFeatureOn, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_FEATURES, DISTRICT_FEATURE_IDS } from '../../functions/shared/districtFeatures.mjs';
import { SERVER_ONLY_FEATURES, SERVER_ONLY_FEATURE_IDS } from '../../functions/shared/districtServerFeatures.mjs';

const BASE = { name: 'Server Features Test', shortName: 'SFT', state: 'TX' };

test('a district profile leaves a server-only switch off unless it says true, and a record that never named one stays valid', () => {
  assert.deepEqual(SERVER_ONLY_FEATURE_IDS, ['aiLessonImport']);
  const plain = buildDistrictProfile('sft-district', BASE);
  assert.equal(plain.features.aiLessonImport, false);
  assert.equal(districtFeatureOn('aiLessonImport', plain), false);
  const on = buildDistrictProfile('sft-district', { ...BASE, features: { aiLessonImport: true } });
  assert.equal(on.features.aiLessonImport, true);
  assert.equal(districtFeatureOn('aiLessonImport', on), true);
  // Turning it on touches no other switch.
  DISTRICT_FEATURE_IDS.forEach((id) => assert.equal(on.features[id], plain.features[id], id));
});

test('the current district (tx-desoto) has it off, and only the boolean true is on', () => {
  assert.equal(districtFeatureOn('aiLessonImport', resolveDistrictProfile()), false);
  for (const value of ['yes', 1, 'true', null]) {
    assert.throws(() => buildDistrictProfile('sft-district', { ...BASE, features: { aiLessonImport: value } }), (error) => error instanceof DistrictProfileError && /features\.aiLessonImport must be true or false/.test(error.problems.join('\n')), String(value));
  }
  assert.throws(() => buildDistrictProfile('sft-district', { ...BASE, features: { aiLessonImprt: true } }), (error) => /Unknown feature switch "aiLessonImprt"/.test(error.problems.join('\n')));
  assert.throws(() => districtFeatureOn('aiLessonImprt', resolveDistrictProfile()), /Unknown feature switch/);
});

test('a switch only the server reads is in no table the browser reads', () => {
  SERVER_ONLY_FEATURE_IDS.forEach((id) => {
    assert.equal(Object.hasOwn(DISTRICT_FEATURES, id), false, `${id} is not in DISTRICT_FEATURES (the browser\'s screen gates)`);
    assert.ok(SERVER_ONLY_FEATURES[id].label);
  });
});
