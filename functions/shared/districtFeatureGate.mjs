// THE SERVER'S SIDE OF A FEATURE SWITCH.
//
// A district with a feature switched off does not see its screens
// (src/platform/district/districtProfile.js). Hiding a screen is not a
// refusal: the Cloud Functions behind it would still answer anyone who called
// them directly. This module is the refusal: which deployed functions belong
// to which switch, and the check each of them makes.
//
// For the current district every switch is on, so every check passes and
// nothing changes. functions/functionsCommon.js turns a refusal into the
// HttpsError a callable throws (requireDistrictFeature), and lets a scheduled
// job ask quietly (districtFeatureEnabled).
//
// DECIDED 2026-12-09 (docs/plans/2026-12-09-district-platform-decisions.md, D6 and R5):
//   - a callable behind a switched-off feature refuses with
//     `failed-precondition` and the sentence below, after it has checked who
//     is calling (an outsider learns nothing about a district's switches);
//   - a scheduled job behind one does nothing and says nothing;
//   - which function is behind which switch is the table below.
// WHOSE SWITCHES: the caller's district's (priorities item 29). A callable
// hands the check its `request.auth`, and the district is read from the
// sign-in exactly as the stamp reads it (districtTenancy.mjs callerDistrictId):
// the caller's `district` claim, or the one current district while no account
// carries one. A sign-in that names a district the platform does not have is
// refused; it is never answered with another district's switches. A scheduled
// job has no caller and asks with none: it is the current district's job
// until there is a second district, when it runs once per district.
//
// Pure and shared, like districtFeatures.mjs.

import { DISTRICT_FEATURES, featureOnIn } from './districtFeatures.mjs';
import { resolveDistrictProfile } from './districtProfile.mjs';
import { callerDistrictId } from './districtTenancy.mjs';

/**
 * Feature -> the deployed functions that exist only for it. A function listed
 * here checks its switch before it reads or writes anything
 * (tests/platform/districtFeatureGate.test.mjs holds both directions: every
 * one listed checks, and a new function that looks like one of these must be
 * listed or excused).
 */
export const DISTRICT_FEATURE_FUNCTIONS = Object.freeze({
  gradebookSync: Object.freeze([
    'getClassTeamsOutlook', 'getStudentTeamsGrades', 'getTeamsSyncMirror', 'getTeamsSyncState', 'postTeamsReportCards',
    'publishTeamsSyncTargets', 'publishTeamsSyncTargetsOnSchedule', 'setTeamsSyncCategory', 'setTeamsSyncMakeup',
    'setTeamsSyncMakeupRule', 'setTeamsSyncMatches', 'setTeamsSyncPracticePass', 'setTeamsSyncRemoval', 'setTeamsSyncRoute',
    'setTeamsSyncSections', 'setTeamsSyncSelection', 'teamsSyncStep',
  ]),
  studentGradebookView: Object.freeze(['getMyTeamsGrades', 'requestMyTeamsSend', 'setTeamsLongGameNotices']),
  // Attendance is read by the gradebook connector's own step (teamsSyncStep):
  // it has no function of its own.
  attendanceMirror: Object.freeze([]),
  failureNotices: Object.freeze([
    'listTeamsNotices', 'prepareTeamsNotices', 'queueTeamsNotices', 'resolveTeamsNotice', 'saveTeamsNoticeDefault',
    'setTeamsNoticeSwitch', 'teamsNoticeOutbox',
  ]),
  familyMessaging: Object.freeze(['familyMessageOutbox', 'queueFamilyMessages', 'resolveFamilyMessage', 'setFamilyMessagingMode']),
  disciplineTracker: Object.freeze([
    'getDisciplineSettings', 'listDisciplineIncidents', 'recordDisciplineIncident', 'recordPrincipalReportSent',
    'resolveDisciplineFormState', 'saveDisciplineSettings', 'setDisciplineIncidentDetail', 'submitDisciplineFormsNow',
    'submitDisciplineFormsOnSchedule', 'voidDisciplineIncident',
  ]),
  // Each sends a teacher's request to an outside AI service.
  aiAssist: Object.freeze(['authorAssignmentWithAI', 'authorHonorsAssignmentWithGemini', 'repairAssignmentQuestionWithAI']),
});

/**
 * Functions that read like one of the above and are deliberately not behind a
 * switch, each with why.
 */
export const NOT_BEHIND_A_FEATURE_SWITCH = Object.freeze({
  assignmentAiSelfTest: 'The platform administrator\'s check that the AI service\'s credential works. It is the platform\'s, not a district\'s, and it sends no teacher\'s or student\'s words: a fixed probe.',
  loadStudentConductEvidence: 'The case review\'s read of a student\'s conduct record. With the tracker off there is nothing recorded and it answers empty; the case review itself is core.',
  familyOutreach: '"Message a family" is core: an email leaves from the teacher\'s own mail and needs no district system. Only its text channel rides the district\'s messaging system, and that part is behind familyMessaging inside it (the sendTexts action refuses, and the district\'s channels leave texts out: functions/lib/familyOutreach.js).',
});

/** What a person is told when the feature is off for their district. */
export const DISTRICT_FEATURE_OFF_MESSAGE = 'This is not turned on for your district.';

export class DistrictFeatureOffError extends Error {
  constructor(feature) {
    super(DISTRICT_FEATURE_OFF_MESSAGE);
    this.name = 'DistrictFeatureOffError';
    this.code = 'failed-precondition';
    this.feature = feature;
  }
}

let switchesForTest = null;

/**
 * TESTS ONLY: answer as a district with these switches would, until the
 * returned function is called. There is one district's profile today, so a
 * test has no other way to stand in a district whose switch is off; with a
 * second profile a test signs in as that district instead.
 */
export const standInDistrictFeaturesForTest = (features) => {
  switchesForTest = features && typeof features === 'object' ? { ...features } : null;
  return () => { switchesForTest = null; };
};

/**
 * Whether a feature is on for the caller's district. `auth` is a callable's
 * `request.auth`; left out (a scheduled job), the current district. An
 * unknown feature throws; a sign-in that names no district the platform has
 * throws DistrictTenancyError (permission-denied), stand-in or not.
 */
export const districtFeatureEnabled = (feature, auth = null) => {
  const districtId = callerDistrictId(auth);
  return featureOnIn(feature, switchesForTest || resolveDistrictProfile({ districtId }).features);
};

/** Passes when the feature is on for the caller's district; throws DistrictFeatureOffError when it is off. An unknown feature throws a plain Error. */
export const assertDistrictFeatureOn = (feature, auth = null) => {
  if (!districtFeatureEnabled(feature, auth)) throw new DistrictFeatureOffError(feature);
};

/** The switch a deployed function is behind, or null. */
export const featureOfFunction = (name) => Object.keys(DISTRICT_FEATURE_FUNCTIONS).find((feature) => DISTRICT_FEATURE_FUNCTIONS[feature].includes(name)) ?? null;

/** Problems with the table itself, as sentences (the test also runs it on made-up tables). */
export const featureFunctionTableProblems = (table = DISTRICT_FEATURE_FUNCTIONS, features = DISTRICT_FEATURES) => {
  const problems = [];
  const seen = new Map();
  Object.keys(features).filter((feature) => !Array.isArray(table[feature])).forEach((feature) => problems.push(`the feature ${feature} has no list of functions (an empty list says it has none)`));
  Object.entries(table).forEach(([feature, names]) => {
    if (!features[feature]) problems.push(`${feature} is not a feature switch`);
    (Array.isArray(names) ? names : []).forEach((name) => {
      if (seen.has(name)) problems.push(`${name} is listed under ${seen.get(name)} and ${feature}`);
      else seen.set(name, feature);
    });
  });
  return problems;
};
