// THE DISTRICT PROFILE: what one school district changes about MathMaster.
//
// MathMaster is one platform. A district never gets its own copy of the code;
// it gets a PROFILE, and the same program reads it. Three layers:
//
//   core        the same for every district. Not in the profile at all.
//   connectors  one SLOT per kind of outside system (sign-in, rostering,
//               gradebook, family messaging, LMS, test lockdown). The profile
//               names which implementation fills each slot and holds that
//               district's facts about it (its address, what it accepts, its
//               codes). Implementations are in districtConnectors.mjs.
//   settings    policy values with a platform default (time zone, passing
//   + features  score, …) and switches for optional features. A district
//               stores only what it overrides.
//
// THE RULE THIS FILE EXISTS FOR: no district name, domain or id in program
// logic. District facts live in districtProfileData.mjs and nowhere else
// (tests/platform/districtNameGuard.test.mjs).
//
// TODAY THERE IS ONE DISTRICT. resolveDistrictProfile() returns its profile
// from the checked-in data file. When tenancy is built
// (docs/plans/2026-12-07-district-tenancy-design.md, section 8) the data
// moves to districts/{districtId} and the resolver takes the id from the
// caller's `districtId` claim; callers of this module do not change.
//
// Pure and shared: the Cloud Functions and the browser import this same file.
// No Firestore, no React, no Node built-ins.

import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from './districtProfileData.mjs';
import { DISTRICT_FEATURES, DISTRICT_FEATURE_IDS } from './districtFeatures.mjs';
import { SERVER_ONLY_FEATURES, SERVER_ONLY_FEATURE_IDS } from './districtServerFeatures.mjs';

export const DISTRICT_PROFILE_VERSION = 1;

/** The implementation every slot accepts: the district has no such system. */
export const NO_CONNECTOR = 'none';

/**
 * The connector slots, and the profile field that names the implementation.
 * The field names follow the tenancy design's district record (section 8):
 * identity.provider, rostering.source, gradebook.adapter.
 */
export const DISTRICT_SLOTS = Object.freeze({
  identity: Object.freeze({ key: 'provider', label: 'Sign-in' }),
  rostering: Object.freeze({ key: 'source', label: 'Rostering' }),
  gradebook: Object.freeze({ key: 'adapter', label: 'Gradebook / SIS' }),
  messaging: Object.freeze({ key: 'adapter', label: 'Family messaging' }),
  lms: Object.freeze({ key: 'adapter', label: 'Learning management system' }),
  lockdown: Object.freeze({ key: 'adapter', label: 'Test lockdown' }),
});
export const DISTRICT_SLOT_IDS = Object.freeze(Object.keys(DISTRICT_SLOTS));

// The optional features (DISTRICT_FEATURES, DISTRICT_FEATURE_IDS) are defined
// in districtFeatures.mjs, which the teacher's first load reads without this
// module's validation; they are re-exported here.
export { DISTRICT_FEATURES, DISTRICT_FEATURE_IDS };

/**
 * The platform's defaults: what a district with an empty profile gets.
 *
 * SETTINGS. Each default is the value the platform uses today. Most are still
 * read from constants in the modules that use them (the inventory lists
 * them); tests/platform/districtProfile.test.mjs holds each default equal to
 * its constant, so the two cannot drift before the constant is routed here.
 */
export const PLATFORM_DEFAULT_PROFILE = Object.freeze({
  version: DISTRICT_PROFILE_VERSION,
  name: '',
  // The word the district goes by in wording ("North" for "North ISD"). Given, never worked out from the name.
  shortName: '',
  state: '',
  identity: Object.freeze({
    provider: 'google',
    // Students may also sign in with their student ID and a PIN.
    pinSignInEnabled: true,
    // Empty: any Google account on the roster or the teacher directory.
    allowedEmailDomains: Object.freeze([]),
  }),
  rostering: Object.freeze({ source: 'manual', mode: 'report' }),
  gradebook: Object.freeze({
    // A new district gets the grade file export: MathMaster makes grade files a
    // person carries to whatever gradebook the district has. It writes into
    // nothing, reads nothing back and carries no gradebook feature, so every
    // feature that needs a real gradebook stays off (districtConnectors.mjs,
    // CONNECTOR_SLOTS.gradebook.needs). A district with a gradebook system
    // names its connector, as the current district does. The owner's decision
    // 8 (decision log, section 7; accepted 2026-12-10). The connector's id, as
    // districtConnectorCatalog.mjs registers it (CSV_EXPORT_GRADEBOOK_ADAPTER),
    // written out: the catalog imports this module.
    adapter: 'csv-export',
    origin: '',
    // What the district's teachers call their gradebook, on the screens that name it.
    name: '',
    capabilities: null,
    attendanceCodes: Object.freeze({}),
  }),
  messaging: Object.freeze({ adapter: NO_CONNECTOR, origin: '' }),
  lms: Object.freeze({ adapter: NO_CONNECTOR }),
  // Secure tests run in MathMaster's own secure session, which is core. This
  // slot is for an outside tool that holds the device; none exists yet.
  lockdown: Object.freeze({ adapter: NO_CONNECTOR }),
  settings: Object.freeze({
    timeZone: 'America/Chicago',
    standardsSet: 'tx-teks',
    passingScore: 70,
    periodsPerDay: 8,
    // What the district calls a grading term.
    termName: 'marking period',
    // What the district calls a class period ("Period 3" today; decision B4).
    periodName: 'period',
    // What a FAMILY is told the gradebook is, in a message to them. Never the
    // name staff use for the system (that is gradebook.name).
    familyGradebookName: 'the gradebook',
    // The district's own form for conduct violations, which the discipline
    // tracker also fills in for the teacher. Optional: with none (the
    // default) the tracker records and messages, and posts nowhere
    // (decision log 2026-12-09, D5). Its shape: disciplineFormProblems.
    disciplineForm: null,
    // Whether a student may add a line in their own words to a goal
    // (studentGoals). Off: every goal is built from choices and no student
    // types anything. A setting OF studentGoals, so on needs it on; and it is
    // not to be turned on for any district until the readiness report reads the
    // time-to-live policy that deletes the words as ACTIVE (line 14).
    studentGoalOwnWords: false,
  }),
  // Every switch off. A stored record that names none of the server-only ones reads them as off and stays valid.
  features: Object.freeze(Object.fromEntries([...DISTRICT_FEATURE_IDS, ...SERVER_ONLY_FEATURE_IDS].map((id) => [id, false]))),
});

export class DistrictProfileError extends Error {
  constructor(message, problems = []) {
    super(message);
    this.name = 'DistrictProfileError';
    this.problems = problems;
  }
}

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const SECTION_IDS = Object.freeze([...DISTRICT_SLOT_IDS, 'settings', 'features']);
const TOP_LEVEL_KEYS = new Set(['version', 'name', 'shortName', 'state', ...SECTION_IDS]);
const DISTRICT_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ORIGIN = /^https:\/\/[a-z0-9.-]+(?::\d+)?$/;
const EMAIL_DOMAIN = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;
const CONNECTOR_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const deepFreeze = (value) => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  } else if (value && typeof value === 'object') Object.values(value).forEach(deepFreeze);
  return value;
};
const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));

/**
 * A district's overrides laid over the platform defaults. One level deep per
 * section: a section's field is the district's when the district gives it,
 * otherwise the default. A field's own value (the gradebook's capabilities,
 * its attendance codes, a list) is taken WHOLE, never merged key by key: half
 * of one district's code table with half of the default's is a table nobody
 * chose. Unknown keys are kept so validateDistrictProfile can name them.
 */
export const mergeDistrictProfile = (overrides = {}, defaults = PLATFORM_DEFAULT_PROFILE) => {
  const given = isRecord(overrides) ? overrides : {};
  const merged = clone(defaults);
  Object.entries(given).forEach(([key, value]) => {
    if (value === undefined) return;
    if (SECTION_IDS.includes(key) && isRecord(value)) {
      const section = isRecord(merged[key]) ? merged[key] : {};
      Object.entries(value).forEach(([field, fieldValue]) => {
        if (fieldValue !== undefined) section[field] = clone(fieldValue);
      });
      merged[key] = section;
    } else merged[key] = clone(value);
  });
  return merged;
};

/** The answers the tracker gives a district's conduct form: one question each. */
export const DISCIPLINE_FORM_FIELDS = Object.freeze(['studentId', 'firstName', 'lastName', 'classPeriod', 'violations']);
const FORM_ID = /^[A-Za-z0-9_-]{20,120}$/;
const shortText = (value, max = 120) => typeof value === 'string' && value.trim() !== '' && value.length <= max;
const textList = (value, max = 40) => Array.isArray(value) && value.length <= max && value.every((entry) => shortText(entry)) && new Set(value).size === value.length;

/**
 * Everything wrong with a district's conduct form (settings.disciplineForm),
 * as sentences; [] when it is valid. null is valid: the district has no form.
 *
 *   formId            the Google Form's public id (the part of its address after /forms/d/e/)
 *   title             what the district calls it
 *   fields            for each of DISCIPLINE_FORM_FIELDS: { title, entry }, the question's title and its entry id
 *   options           the violation checkboxes the form offers, in the form's order
 *   periodOptions     the form's class-period answers, first period first
 *   optionByViolation which checkbox each kind of violation the tracker records is (violation id -> option)
 *
 * A wrong value here would post the wrong thing to a district's record, so
 * every part is required and nothing is defaulted.
 */
export const disciplineFormProblems = (form) => {
  if (form === null) return [];
  if (!isRecord(form)) return ['settings.disciplineForm must be an object, or null for a district with no form.'];
  const problems = [];
  const say = (message) => problems.push(`settings.disciplineForm: ${message}`);
  const known = new Set(['formId', 'title', 'fields', 'options', 'periodOptions', 'optionByViolation']);
  Object.keys(form).filter((key) => !known.has(key)).forEach((key) => say(`unknown key "${key}".`));
  if (typeof form.formId !== 'string' || !FORM_ID.test(form.formId)) say('formId must be the form\'s public id (letters, digits, - and _).');
  if (!shortText(form.title)) say('title must be text.');
  if (!isRecord(form.fields)) say('fields must be an object.');
  else {
    Object.keys(form.fields).filter((key) => !DISCIPLINE_FORM_FIELDS.includes(key)).forEach((key) => say(`unknown field "${key}".`));
    DISCIPLINE_FORM_FIELDS.forEach((key) => {
      const field = form.fields[key];
      if (!isRecord(field) || !shortText(field.title) || typeof field.entry !== 'string' || !/^\d{1,20}$/.test(field.entry)) say(`fields.${key} must be { title, entry } with the question's title and its entry id (digits).`);
    });
  }
  if (!textList(form.options) || !form.options.length) say('options must be a list of the form\'s violation checkboxes, each once.');
  if (!textList(form.periodOptions) || !form.periodOptions.length) say('periodOptions must be a list of the form\'s class-period answers, first period first.');
  if (!isRecord(form.optionByViolation) || !Object.keys(form.optionByViolation).length) say('optionByViolation must say which checkbox each kind of violation is.');
  else if (textList(form.options)) {
    Object.entries(form.optionByViolation).forEach(([violation, option]) => {
      if (!form.options.includes(option)) say(`optionByViolation.${violation} is "${option}", which is not one of the form's options.`);
    });
  }
  return problems;
};

/**
 * Everything wrong with a MERGED profile, as sentences; [] when it is valid.
 * Fails closed: an unknown section, feature or setting is a problem, not
 * something to ignore, because a misspelt switch that silently stays off (or
 * a misspelt section that silently takes the default) is the failure this
 * file exists to prevent.
 *
 * What a connector accepts in its own section (which provisional modes a
 * gradebook has, say) is the connector's to check: districtConnectors.mjs
 * validateDistrictConnectors.
 */
export const districtProfileProblems = (profile) => {
  const problems = [];
  const say = (message) => problems.push(message);
  if (!isRecord(profile)) return ['A district profile is an object.'];

  Object.keys(profile).filter((key) => !TOP_LEVEL_KEYS.has(key)).forEach((key) => say(`Unknown profile section "${key}".`));
  if (profile.version !== DISTRICT_PROFILE_VERSION) say(`Profile version must be ${DISTRICT_PROFILE_VERSION}.`);
  if (typeof profile.name !== 'string') say('name must be text.');
  if (typeof profile.shortName !== 'string' || profile.shortName.length > 40) say('shortName must be text of at most 40 characters.');
  if (typeof profile.state !== 'string') say('state must be text.');

  SECTION_IDS.forEach((id) => { if (!isRecord(profile[id])) say(`${id} must be an object.`); });
  if (problems.length) return problems;

  DISTRICT_SLOT_IDS.forEach((slot) => {
    const { key } = DISTRICT_SLOTS[slot];
    const chosen = profile[slot][key];
    if (typeof chosen !== 'string' || !CONNECTOR_ID.test(chosen)) say(`${slot}.${key} must name a connector (lowercase letters, digits and hyphens), or "${NO_CONNECTOR}".`);
    if ('origin' in profile[slot] && profile[slot].origin !== '' && !(typeof profile[slot].origin === 'string' && ORIGIN.test(profile[slot].origin))) {
      say(`${slot}.origin must be an https origin with no path (for example https://gradebook.example.org).`);
    }
  });

  const { identity, rostering, gradebook, settings, features } = profile;
  if (typeof identity.pinSignInEnabled !== 'boolean') say('identity.pinSignInEnabled must be true or false.');
  if (!Array.isArray(identity.allowedEmailDomains) || identity.allowedEmailDomains.some((domain) => typeof domain !== 'string' || !EMAIL_DOMAIN.test(domain))) {
    say('identity.allowedEmailDomains must be a list of lowercase domains (for example district.example.org).');
  }
  if (identity.provider === NO_CONNECTOR && identity.pinSignInEnabled !== true) say('A district needs a way to sign in: identity.provider is "none" and PIN sign-in is off.');
  if (!['report', 'apply'].includes(rostering.mode)) say('rostering.mode must be "report" or "apply".');

  if (gradebook.capabilities !== null && !isRecord(gradebook.capabilities)) say('gradebook.capabilities must be an object, or null.');
  if (!isRecord(gradebook.attendanceCodes)) say('gradebook.attendanceCodes must be an object of code -> { kind, label }.');
  else {
    Object.entries(gradebook.attendanceCodes).forEach(([code, entry]) => {
      if (!isRecord(entry) || typeof entry.kind !== 'string' || !entry.kind || typeof entry.label !== 'string') say(`gradebook.attendanceCodes["${code}"] must be { kind, label }.`);
    });
  }
  if (typeof gradebook.name !== 'string' || gradebook.name.length > 40) say('gradebook.name must be text of at most 40 characters.');
  if (gradebook.adapter === NO_CONNECTOR) {
    if (gradebook.name) say('gradebook.name must be empty while gradebook.adapter is "none".');
    if (gradebook.capabilities !== null) say('gradebook.capabilities must be null while gradebook.adapter is "none".');
    if (isRecord(gradebook.attendanceCodes) && Object.keys(gradebook.attendanceCodes).length) say('gradebook.attendanceCodes must be empty while gradebook.adapter is "none".');
  }

  const knownSettings = new Set(Object.keys(PLATFORM_DEFAULT_PROFILE.settings));
  Object.keys(settings).filter((key) => !knownSettings.has(key)).forEach((key) => say(`Unknown setting "${key}". Add it to PLATFORM_DEFAULT_PROFILE.settings with a default first.`));
  let zoneKnown = typeof settings.timeZone === 'string' && settings.timeZone !== '';
  if (zoneKnown) {
    try { new Intl.DateTimeFormat('en-US', { timeZone: settings.timeZone }); } catch { zoneKnown = false; }
  }
  if (!zoneKnown) say('settings.timeZone must be an IANA time zone (for example America/Chicago).');
  if (typeof settings.standardsSet !== 'string' || !settings.standardsSet) say('settings.standardsSet must name a standards set.');
  if (!Number.isFinite(settings.passingScore) || settings.passingScore < 0 || settings.passingScore > 100) say('settings.passingScore must be a number from 0 to 100.');
  if (!Number.isInteger(settings.periodsPerDay) || settings.periodsPerDay < 1 || settings.periodsPerDay > 20) say('settings.periodsPerDay must be a whole number from 1 to 20.');

  if (typeof settings.termName !== 'string' || !settings.termName.trim() || settings.termName.length > 40) say('settings.termName must be text of 1 to 40 characters.');
  if (typeof settings.periodName !== 'string' || !settings.periodName.trim() || settings.periodName.length > 40) say('settings.periodName must be text of 1 to 40 characters.');
  if (typeof settings.familyGradebookName !== 'string' || !settings.familyGradebookName.trim() || settings.familyGradebookName.length > 60) say('settings.familyGradebookName must be text of 1 to 60 characters.');
  disciplineFormProblems(settings.disciplineForm ?? null).forEach(say);
  if (settings.disciplineForm === undefined) say('settings.disciplineForm must be an object, or null for a district with no form.');
  if (typeof settings.studentGoalOwnWords !== 'boolean') say('settings.studentGoalOwnWords must be true or false.');

  Object.keys(features).filter((key) => !DISTRICT_FEATURES[key] && !SERVER_ONLY_FEATURES[key]).forEach((key) => say(`Unknown feature switch "${key}". Add it to DISTRICT_FEATURES first.`));
  SERVER_ONLY_FEATURE_IDS.forEach((id) => {
    if (typeof features[id] !== 'boolean') say(`features.${id} must be true or false.`);
  });
  DISTRICT_FEATURE_IDS.forEach((id) => {
    if (typeof features[id] !== 'boolean') { say(`features.${id} must be true or false.`); return; }
    const slot = DISTRICT_FEATURES[id].requires;
    if (features[id] && slot && profile[slot][DISTRICT_SLOTS[slot].key] === NO_CONNECTOR) {
      say(`features.${id} is on but ${slot}.${DISTRICT_SLOTS[slot].key} is "${NO_CONNECTOR}": the feature needs a ${DISTRICT_SLOTS[slot].label.toLowerCase()} connector.`);
    }
  });
  // The form is a setting OF the tracker: a form with no tracker would never be filled in.
  if (settings.disciplineForm && features.disciplineTracker !== true) say('settings.disciplineForm is given but features.disciplineTracker is off: the form is filled in by the discipline tracker.');
  // The words are a part OF a goal: words with no goals would never be asked for.
  if (settings.studentGoalOwnWords === true && features.studentGoals !== true) say('settings.studentGoalOwnWords is on but features.studentGoals is off: the words belong to a goal.');
  return problems;
};

/** The merged profile, or a DistrictProfileError that lists every problem. */
export const validateDistrictProfile = (profile, { districtId = '' } = {}) => {
  const problems = districtProfileProblems(profile);
  if (problems.length) throw new DistrictProfileError(`District profile${districtId ? ` "${districtId}"` : ''} is not valid: ${problems.join(' ')}`, problems);
  return profile;
};

/** A district's stored overrides as a complete, validated, frozen profile. */
export const buildDistrictProfile = (districtId, overrides = {}) => {
  const id = String(districtId ?? '');
  if (!DISTRICT_ID.test(id)) throw new DistrictProfileError(`"${id}" is not a district id (lowercase letters, digits and hyphens).`);
  const merged = validateDistrictProfile(mergeDistrictProfile(overrides), { districtId: id });
  return deepFreeze({ id, ...merged });
};

const built = new Map();

/**
 * The profile of a district; with no id, the current district's.
 *
 * Fails closed: an id with no profile throws. It never falls back to another
 * district's profile, because that would run one district's connectors on
 * another's data.
 *
 * `data` is for tests only.
 */
export const resolveDistrictProfile = ({ districtId = null, data = null } = {}) => {
  const source = data || DISTRICT_PROFILE_DATA;
  const id = districtId === null || districtId === undefined ? CURRENT_DISTRICT_ID : String(districtId);
  if (!Object.prototype.hasOwnProperty.call(source, id)) throw new DistrictProfileError(`No district profile for "${id}".`);
  if (data) return buildDistrictProfile(id, source[id]);
  if (!built.has(id)) built.set(id, buildDistrictProfile(id, source[id]));
  return built.get(id);
};

/**
 * The districts of the program's own list, sorted: each must have an active, valid record before the scheduled
 * jobs list districts from their records. A function, not a value computed when the module loads: the browser
 * imports this module, and a function nobody there calls is left out of its bundle (no first-load byte).
 */
export const programDistrictIds = () => Object.keys(DISTRICT_PROFILE_DATA).sort();

/** The implementation a profile names for a slot ('none' when it has none). */
export const districtConnectorId = (slot, profile = resolveDistrictProfile()) => {
  const definition = DISTRICT_SLOTS[slot];
  if (!definition) throw new DistrictProfileError(`Unknown connector slot "${slot}".`);
  return profile[slot][definition.key];
};

/**
 * Whether an optional feature exists for a district. An unknown feature
 * throws: a screen gated on a misspelt switch must not quietly disappear, or
 * quietly stay.
 */
export const districtFeatureOn = (feature, profile = resolveDistrictProfile()) => {
  if (!DISTRICT_FEATURES[feature] && !SERVER_ONLY_FEATURES[feature]) throw new DistrictProfileError(`Unknown feature switch "${feature}".`);
  return profile.features[feature] === true;
};

/** A setting's value for a district (its override, or the platform default). */
export const districtSetting = (name, profile = resolveDistrictProfile()) => {
  if (!Object.prototype.hasOwnProperty.call(PLATFORM_DEFAULT_PROFILE.settings, name)) throw new DistrictProfileError(`Unknown setting "${name}".`);
  return profile.settings[name];
};
