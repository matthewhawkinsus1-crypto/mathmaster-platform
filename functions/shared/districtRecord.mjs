// A DISTRICT'S RECORD: what the database will hold for each district
// (tenancy design, docs/plans/2026-12-07-district-tenancy-design.md, section
// 2.1; decisions of 2026-12-09: Q4, Q8, Q11, Q12, D7).
//
// Today a district is an entry in a checked-in file
// (districtProfileData.mjs). When districts are kept apart in the database,
// each becomes a record. This module is that record's shape, the checks on
// it, and the way there and back:
//
//   districtRecordFromProfile(profile)   the two documents for a district
//   profileOverridesFromRecord(docs)     what buildDistrictProfile is given
//
// so that the day the resolver reads the database instead of the file,
// nothing else changes: a test holds profile -> record -> profile equal for
// every checked-in district.
//
// TWO DOCUMENTS, BECAUSE TWO DIFFERENT PEOPLE MAY CHANGE THEM (D7):
//
//   the record     the district's identity, which connector fills each slot,
//                  each connector's facts and capabilities, and the feature
//                  switches. The platform's alone to write: a capability is a
//                  safety setting and a switch is a commercial one.
//   its settings   policy values (time zone, passing score, the district's
//                  word for a term). The district's own admin may change
//                  these, and nothing else.
//
// NOTHING READS OR WRITES THE DATABASE HERE, and nothing calls this at run
// time yet. Pure and shared, like districtProfile.mjs. It names no
// collection: where the documents live is the caller's
// (scripts/lib/districtRecordWriter.mjs).

import {
  DISTRICT_FEATURE_IDS, DISTRICT_SLOT_IDS, PLATFORM_DEFAULT_PROFILE, buildDistrictProfile,
} from './districtProfile.mjs';
// The connectors: a switch that rides on a connector's capability is refused
// when the district's connector cannot carry it. Scripts read this module, the
// browser does not.
import { districtConnectors } from './districtConnectorCatalog.mjs';
import { restroomPassSettingsProblems } from './restroomPassSettings.mjs';

export const DISTRICT_RECORD_VERSION = 1;

/**
 * Where a district stands. Only `active` districts are served; `ended` is a
 * district whose contract is over and whose data is waiting to be returned
 * and deleted (Q11).
 */
export const DISTRICT_STATUSES = Object.freeze(['setup', 'active', 'suspended', 'ended']);

/**
 * How platform staff may enter a district to help it (Q4, the owner's to
 * choose). Either way they enter one district at a time and the entry is
 * written to that district's own log; `approvalRequired` also needs the
 * district's admin to say yes first.
 */
export const STAFF_ACCESS_MODES = Object.freeze(['audited', 'approvalRequired']);
export const DEFAULT_STAFF_ACCESS_MODE = 'audited';

/**
 * Days after a contract ends before the district's data is deleted. Decided
 * by the owner on 2026-12-10: a 30-day wait, deleted on day 30, backups gone
 * by day 60 (the agreement's wording is counsel's). A district's own
 * agreement can say otherwise: it is a field of the record.
 */
export const DEFAULT_PURGE_AFTER_END_DAYS = 30;

/**
 * HOW EACH FEATURE IS OFFERED (the owner's decision of 2026-12-16 on the restroom pass: "Not a paid tier for
 * now; build it so that can change with a setting"; docs/plans/2026-12-16-restroom-pass-district-design.md,
 * 6.4). A feature left out is offered as core. 'core': staff may turn it on for any district on request, at no
 * charge. 'paid': a record with it on must also carry `entitlements.<feature>: true`, which staff set from a
 * signed order; one without is refused. Moving a feature to 'paid' is the owner's decision, and districts
 * already on need their entitlement in the same change.
 */
export const FEATURE_OFFERS = Object.freeze({ restroomPass: 'core' });
export const FEATURE_OFFER_KINDS = Object.freeze(['core', 'paid']);
export const featureOffer = (feature, offers = FEATURE_OFFERS) => offers[feature] ?? 'core';

/** A record's entitlement problems under a table of offers; [] when every paid feature that is on is entitled. */
export const entitlementProblems = (record, offers = FEATURE_OFFERS) => {
  const problems = [];
  const entitlements = record?.entitlements;
  if (entitlements !== undefined && entitlements !== null && !isRecord(entitlements)) return ['entitlements must be an object of feature -> true or false, or absent.'];
  Object.keys(entitlements || {}).filter((id) => !DISTRICT_FEATURE_IDS.includes(id)).forEach((id) => problems.push(`Unknown entitlement "${id}".`));
  Object.entries(entitlements || {}).filter(([, value]) => typeof value !== 'boolean').forEach(([id]) => problems.push(`entitlements.${id} must be true or false.`));
  DISTRICT_FEATURE_IDS.filter((id) => featureOffer(id, offers) === 'paid' && record?.features?.[id] === true && entitlements?.[id] !== true)
    .forEach((id) => problems.push(`features.${id} is on, but it is offered as paid and the record carries no entitlements.${id}.`));
  return problems;
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const clone = (value) => JSON.parse(JSON.stringify(value));
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
// A date as a record may hold one: ISO text, a Date, or the database's own timestamp.
const isDate = (value) => {
  const date = typeof value?.toDate === 'function' ? value.toDate() : value instanceof Date ? value : typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value) ? new Date(value) : null;
  return Boolean(date) && !Number.isNaN(date.getTime());
};

/** A section's fields that differ from the platform default, whole values (as mergeDistrictProfile takes them). */
const overridesOf = (section, defaults) => Object.fromEntries(
  Object.entries(section).filter(([field, value]) => !same(value, defaults?.[field])).map(([field, value]) => [field, clone(value)]),
);

/**
 * The two documents for a district, from its resolved profile. Only what
 * differs from the platform defaults is stored, as in the checked-in file, so
 * a later change to a platform default reaches every district that did not
 * choose otherwise.
 *
 * `aliases` are the names in the district's sign-in address (Q8): they can
 * change and there can be several; the id cannot and there is one.
 */
export const districtRecordFromProfile = (profile, {
  aliases = [], status = 'active', staffAccessMode = DEFAULT_STAFF_ACCESS_MODE, purgeAfterEndDays = DEFAULT_PURGE_AFTER_END_DAYS, endedAt = null,
} = {}) => {
  if (!isRecord(profile) || typeof profile.id !== 'string') throw new Error('districtRecordFromProfile needs a resolved district profile.');
  const record = {
    version: DISTRICT_RECORD_VERSION,
    id: profile.id,
    name: profile.name,
    shortName: profile.shortName,
    state: profile.state,
    status,
    aliases: [...aliases],
    connectors: Object.fromEntries(DISTRICT_SLOT_IDS.map((slot) => [slot, overridesOf(profile[slot], PLATFORM_DEFAULT_PROFILE[slot])])),
    // Every switch is written out, on or off: a record never leaves one to a default.
    features: Object.fromEntries(DISTRICT_FEATURE_IDS.map((id) => [id, profile.features[id] === true])),
    staffAccess: { mode: staffAccessMode },
    retention: { purgeAfterEndDays },
    // The day the district's contract ended (or will): the retention period
    // is counted from it, and nothing may be deleted without it
    // (scripts/lib/districtPurge.mjs). null while there is no end date.
    endedAt,
  };
  const settings = { version: DISTRICT_RECORD_VERSION, values: overridesOf(profile.settings, PLATFORM_DEFAULT_PROFILE.settings) };
  const problems = districtRecordProblems({ record, settings });
  if (problems.length) throw new Error(`The record for "${profile.id}" is not valid: ${problems.join(' ')}`);
  return { record, settings };
};

// A value that looks like a secret. A record holds the NAME of a secret in
// the secret store, never the secret (docs/architecture/district-plugins.md).
const SECRET_KEY = /secret|password|passwd|token|api[-_]?key|private[-_]?key|credential/i;
const secretPaths = (value, path = '') => {
  if (Array.isArray(value)) return value.flatMap((entry, index) => secretPaths(entry, `${path}[${index}]`));
  if (!isRecord(value)) return [];
  return Object.entries(value).flatMap(([key, entry]) => {
    const here = path ? `${path}.${key}` : key;
    // `…SecretName` / `…SecretRef` is a pointer into the secret store, which is what belongs here.
    if (SECRET_KEY.test(key) && !/(?:Name|Ref)$/.test(key)) return [here];
    return secretPaths(entry, here);
  });
};

/** Everything wrong with a district's two documents, as sentences; [] when they are valid. */
export const districtRecordProblems = ({ record, settings } = {}) => {
  const problems = [];
  const say = (message) => problems.push(message);
  if (!isRecord(record)) return ['A district record is an object.'];
  if (!isRecord(settings)) return ['A district\'s settings document is an object.'];
  if (record.version !== DISTRICT_RECORD_VERSION || settings.version !== DISTRICT_RECORD_VERSION) say(`Record and settings version must be ${DISTRICT_RECORD_VERSION}.`);
  if (typeof record.id !== 'string' || !SLUG.test(record.id)) say('id must be lowercase letters, digits and hyphens.');
  ['name', 'shortName', 'state'].forEach((field) => { if (typeof record[field] !== 'string') say(`${field} must be text.`); });
  if (!DISTRICT_STATUSES.includes(record.status)) say(`status must be one of ${DISTRICT_STATUSES.join(', ')}.`);
  if (!Array.isArray(record.aliases) || record.aliases.some((alias) => typeof alias !== 'string' || !SLUG.test(alias))) say('aliases must be a list of lowercase names (letters, digits and hyphens).');
  else if (new Set(record.aliases).size !== record.aliases.length) say('aliases must not repeat.');
  if (!isRecord(record.connectors)) say('connectors must be an object.');
  else {
    Object.keys(record.connectors).filter((slot) => !DISTRICT_SLOT_IDS.includes(slot)).forEach((slot) => say(`Unknown connector slot "${slot}".`));
    DISTRICT_SLOT_IDS.filter((slot) => !isRecord(record.connectors[slot])).forEach((slot) => say(`connectors.${slot} must be an object (empty for the platform default).`));
  }
  if (!isRecord(record.features)) say('features must be an object.');
  else {
    Object.keys(record.features).filter((id) => !DISTRICT_FEATURE_IDS.includes(id)).forEach((id) => say(`Unknown feature switch "${id}".`));
    // A feature the record does not store reads as off (the profile's default), and the record stays valid:
    // adding a feature to DISTRICT_FEATURES must not invalidate every record written before it. A stored
    // value must still be true or false.
    DISTRICT_FEATURE_IDS.filter((id) => Object.hasOwn(record.features, id) && typeof record.features[id] !== 'boolean')
      .forEach((id) => say(`features.${id} must be true or false.`));
  }
  entitlementProblems(record).forEach(say);
  if (!STAFF_ACCESS_MODES.includes(record.staffAccess?.mode)) say(`staffAccess.mode must be one of ${STAFF_ACCESS_MODES.join(', ')}.`);
  const days = record.retention?.purgeAfterEndDays;
  if (!Number.isInteger(days) || days < 0 || days > 3650) say('retention.purgeAfterEndDays must be a whole number of days from 0 to 3650.');
  if (record.endedAt !== undefined && record.endedAt !== null && !isDate(record.endedAt)) say('endedAt must be a date (the day the contract ended), or null.');
  if (record.status === 'ended' && !isDate(record.endedAt)) say('A district whose status is ended must say when its contract ended (endedAt): the retention period is counted from that date.');
  if (!isRecord(settings.values)) say('settings.values must be an object.');
  [...secretPaths(record), ...secretPaths(settings).map((path) => `settings.${path}`)].forEach((path) => say(`${path} looks like a secret. A record holds the name of a secret in the secret store, never the secret.`));
  if (problems.length) return problems;
  // The profile these two documents make must itself be a valid profile, and
  // fit the connectors: since a new district gets the grade file export
  // (owner decision 8), "gradebook sync is on with no gradebook" is a
  // connector's refusal ("csv-export does not support it"), not the profile's.
  let profile;
  try {
    profile = buildDistrictProfile(record.id, profileOverridesFromRecord({ record, settings }));
  } catch (error) {
    say(error.message);
    return problems;
  }
  districtConnectors.districtProblems(profile).forEach(say);
  // The restroom pass's setting, checked in full here, on the server: the profile checks only its shape, since the
  // profile reaches the browser and the pass's code does not.
  restroomPassSettingsProblems(profile.settings.restroomPass ?? null).forEach(say);
  return problems;
};

/** The features a record does not store, which read as off; [] when it stores every one (or has no features object). */
export const unstoredDistrictFeatures = (record) => (isRecord(record?.features)
  ? DISTRICT_FEATURE_IDS.filter((id) => !Object.hasOwn(record.features, id))
  : []);

/** What buildDistrictProfile is given for a district kept as a record: the inverse of districtRecordFromProfile. */
export const profileOverridesFromRecord = ({ record, settings }) => ({
  name: record.name,
  shortName: record.shortName,
  state: record.state,
  ...Object.fromEntries(DISTRICT_SLOT_IDS.map((slot) => [slot, clone(record.connectors?.[slot] ?? {})])),
  settings: clone(settings?.values ?? {}),
  features: clone(record.features ?? {}),
});

/**
 * The district an alias in a sign-in address names (Q8), among some records;
 * null when none does. A district's id also names it. Two districts claiming
 * one name is a mistake in the records and throws: a student must never be
 * sent to the wrong district's sign-in.
 */
export const districtIdForAlias = (alias, records = []) => {
  const name = String(alias ?? '').trim().toLowerCase();
  if (!SLUG.test(name)) return null;
  const owners = records.filter((record) => record.id === name || (record.aliases || []).includes(name)).map((record) => record.id);
  if (new Set(owners).size > 1) throw new Error(`The sign-in name "${name}" is claimed by more than one district: ${[...new Set(owners)].sort().join(', ')}.`);
  return owners[0] ?? null;
};
