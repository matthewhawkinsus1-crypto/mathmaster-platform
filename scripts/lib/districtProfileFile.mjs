/*
 * A DISTRICT'S PROFILE FROM A FILE (gap 4 of the two-district rehearsal,
 * docs/plans/2026-12-11-two-district-rehearsal.md): so a district that is not
 * in the program's own list (functions/shared/districtProfileData.mjs) can be
 * given a record without a change to the code. scripts/write-district-record.mjs
 * --profile <file> reads it here.
 *
 * THE FILE: one JSON object, with exactly these fields and no others:
 *
 *   id          required  the district's id: lowercase letters, digits and hyphens. PERMANENT once records carry it.
 *   name        required  the district's name, as people read it
 *   shortName   required  the word the district goes by in wording, at most 40 characters
 *   state       required  the state, as the profile names it
 *   version     optional  the profile's version (functions/shared/districtProfile.mjs DISTRICT_PROFILE_VERSION)
 *   identity    optional  \
 *   rostering   optional   | each section holds ONLY what the district overrides: every field left out takes the
 *   gradebook   optional   | platform default (PLATFORM_DEFAULT_PROFILE), exactly as an entry of the program's own
 *   settings    optional   | list does
 *   features    optional  /
 *   demo        optional  true, and only true: the district is a demo district of made-up people (the demo
 *                         district design, section 4). It goes on the record as `demo: true`, set when the record
 *                         is written and never changed (the writer refuses a record that differs). It is not a
 *                         section of the profile. scripts/write-demo-people.mjs writes only to a district whose
 *                         record carries it (docs/plans/2026-12-17-demo-people-writer-design.md, W1).
 *
 * The same checks as a district in the program's list, and then the record's:
 * the profile (buildDistrictProfile: every section, setting and switch known,
 * every value of its kind, the connectors' own rules) and the two documents it
 * makes (districtRecordFromProfile / districtRecordProblems: nothing that looks
 * like a secret, ...). EVERY problem is reported, and nothing is guessed or
 * defaulted beyond what the program's own list gets: an unknown field is a
 * problem, never ignored.
 *
 * A file naming a district the program's own list already has is refused:
 * that district's record comes from its checked-in profile (--district).
 *
 * WHAT THIS DOES NOT DO: the server knows a district only from the program's
 * own list until DISTRICT_TENANCY.knownDistrictsFromRecords is on (the
 * callers' district design, piece 5). Until then, a record written from a file
 * is INERT: nothing serves that district, signs its people in or stamps its
 * records. DISTRICT_FROM_FILE_NOTE says so, and the tool prints it.
 */

import { createHash } from 'node:crypto';

import {
  DistrictProfileError, buildDistrictProfile, mergeDistrictProfile, resolveDistrictProfile, validateDistrictProfile,
} from '../../functions/shared/districtProfile.mjs';
import { districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';

export const PROFILE_FILE_REQUIRED = Object.freeze(['id', 'name', 'shortName', 'state']);
export const PROFILE_FILE_OPTIONAL = Object.freeze(['version', 'identity', 'rostering', 'gradebook', 'settings', 'features']);
/** Fields of the file that mark the record and are not sections of the profile. */
export const PROFILE_FILE_MARKS = Object.freeze(['demo']);

export const DISTRICT_FROM_FILE_NOTE = 'NOTE: a record written from a file is INERT for now. The server knows a district only from the '
  + 'program\'s own list (functions/shared/districtProfileData.mjs) until DISTRICT_TENANCY.knownDistrictsFromRecords is on: '
  + 'until then nothing serves this district, signs its people in or stamps its records.';

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/**
 * A profile file's text, read: { profile, problems, fingerprint }. `profile` is the built, validated profile
 * (null when there are problems); `problems` every problem found, as sentences; `fingerprint` a hash of the
 * file's exact contents, for the dry run's plan.
 */
/** Whether the program's own list has this district (read through resolveDistrictProfile, as every program reads it). */
const inProgramList = (id) => {
  try {
    resolveDistrictProfile({ districtId: id });
    return true;
  } catch (error) {
    if (error instanceof DistrictProfileError) return false;
    throw error;
  }
};

export const readDistrictProfileFile = (text, { builtIn = inProgramList } = {}) => {
  const fingerprint = createHash('sha256').update(String(text)).digest('hex');
  const problems = [];
  let parsed;
  try {
    parsed = JSON.parse(String(text));
  } catch (error) {
    return { profile: null, problems: [`The file is not JSON: ${error.message}`], fingerprint };
  }
  if (!isRecord(parsed)) return { profile: null, problems: ['The file must hold one JSON object.'], fingerprint };
  const known = new Set([...PROFILE_FILE_REQUIRED, ...PROFILE_FILE_OPTIONAL, ...PROFILE_FILE_MARKS]);
  if (Object.hasOwn(parsed, 'demo') && parsed.demo !== true) problems.push('demo, when given, must be true: a district that is not a demo district leaves it out.');
  Object.keys(parsed).filter((key) => !known.has(key)).sort().forEach((key) => problems.push(`Unknown field "${key}": a profile file holds only ${[...known].join(', ')}.`));
  PROFILE_FILE_REQUIRED.filter((key) => typeof parsed[key] !== 'string' || parsed[key].trim() === '').forEach((key) => problems.push(`${key} is required, as text.`));
  if (typeof parsed.id === 'string' && builtIn(parsed.id)) {
    problems.push(`"${parsed.id}" is in the program's own list: its record comes from its checked-in profile (--district ${parsed.id}), not from a file.`);
  }
  const { id, ...rest } = parsed;
  const overrides = Object.fromEntries(Object.entries(rest).filter(([key]) => known.has(key) && !PROFILE_FILE_MARKS.includes(key)));
  const reported = (error) => {
    if (!(error instanceof DistrictProfileError)) throw error;
    (Array.isArray(error.problems) && error.problems.length ? error.problems : [error.message]).forEach((problem) => problems.push(problem));
  };
  // The profile's own problems, whatever the id (so a bad id does not hide them), then the id with it.
  // The validator stops at its first stage with a problem; each section is also checked on its own, so a problem
  // in one never hides another's.
  let sound = true;
  for (const part of [overrides, ...PROFILE_FILE_OPTIONAL.filter((key) => Object.hasOwn(overrides, key)).map((key) => ({ [key]: overrides[key] }))]) {
    try {
      validateDistrictProfile(mergeDistrictProfile(part));
    } catch (error) {
      sound = false;
      reported(error);
    }
  }
  let profile = null;
  if (sound) {
    try {
      profile = buildDistrictProfile(id, overrides);
    } catch (error) {
      reported(error);
    }
  } else if (typeof id === 'string' && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
    problems.push(`"${id}" is not a district id (lowercase letters, digits and hyphens).`);
  }
  // The record's own checks (a value that looks like a secret, ...) on the whole profile once it builds, and on
  // each section that is sound on its own, so a problem elsewhere does not hide them.
  const recordCheck = (built, label) => {
    try {
      districtRecordFromProfile(built);
    } catch (error) {
      problems.push(error.message.replace(/^The record for "[^"]*" is not valid: /, `The record${label ? ` (${label})` : ''} is not valid: `));
    }
  };
  if (profile) recordCheck(profile, '');
  else {
    for (const key of PROFILE_FILE_OPTIONAL.filter((section) => Object.hasOwn(overrides, section) && section !== 'version')) {
      let alone = null;
      try {
        alone = buildDistrictProfile('profile-file-check', { name: 'check', shortName: 'check', state: 'check', [key]: overrides[key] });
      } catch {
        continue; // its own problems are reported above
      }
      recordCheck(alone, key);
    }
  }
  return { profile: problems.length ? null : profile, problems: [...new Set(problems)], fingerprint, demo: parsed.demo === true };
};

/** The dry run's plan: the file's contents and the record's options. A change to either after the dry run is refused. */
export const profileFilePlanFingerprint = ({ fileFingerprint, options = {}, project = '' }) => createHash('sha256')
  // The project is in it (operator tools safety audit, finding 12): a dry run for one project is never the plan for another.
  .update(JSON.stringify({ project, file: fileFingerprint, aliases: [...(options.aliases ?? [])] }))
  .digest('hex')
  .slice(0, 16);
