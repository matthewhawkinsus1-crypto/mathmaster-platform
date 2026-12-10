// THE CONNECTORS THAT EXIST TODAY, registered against their slots.
//
// Each one WRAPS code that already runs; nothing was moved into here. A
// connector says which slot it fills, what it can do (the slot's capability
// flags), which optional features it can carry, the existing code it stands
// for (`entryPoints`: callables, modules and browser extensions, by name),
// and the slot's operations, each a thin call into that existing code.
//
//   identity   google            Google sign-in (Firebase Auth popup/redirect)
//              id-pin            student ID + PIN (studentSignIn)
//   rostering  manual            the admin screens (no outside system)
//   gradebook  frontline-teams   Frontline TEAMS, through the teacher's
//                                browser extension
//   messaging  schoolstatus      SchoolStatus, through the browser extension
//   lms        google-classroom  Google Classroom, per-teacher OAuth
//   lockdown   (none yet)        secure tests use MathMaster's own secure
//                                session, which is core, not a connector
//
// Every slot also has 'none' (districtConnectors.mjs).
//
// A vendor's name belongs here and in its own modules. A DISTRICT's name
// never does: what one district's TEAMS accepts is in that district's
// profile, and reaches the connector as its `section` argument.
//
// To add a connector: docs/architecture/district-plugins.md.

import { createConnectorRegistry } from './districtConnectors.mjs';
import { resolveDistrictProfile } from './districtProfile.mjs';
import * as teamsEngine from './teamsSyncEngine.mjs';
import * as teamsServer from './teamsSyncServer.mjs';
import * as teamsAttendance from './teamsAttendance.mjs';

const { PROVISIONAL_MODE } = teamsEngine;
const { TEAMS_GRADEBOOK_ADAPTER, districtTeamsCapabilities } = teamsServer;
const { TeamsAttendanceInputError, districtTeamsAttendanceCodes, normalizeTeamsAttendanceCodes } = teamsAttendance;

const frozenList = (...items) => Object.freeze(items);

/* ---------------------------------------------------------------- identity */

const GOOGLE_IDENTITY = {
  slot: 'identity',
  id: 'google',
  label: 'Google sign-in',
  capabilities: { externalProvider: true, verifiedEmail: true, staffSignIn: true },
  entryPoints: {
    callables: frozenList('resolveSignedInRole', 'linkGoogleAccount'),
    modules: frozenList('src/auth/authService.js', 'functions/accountsFunctions.js'),
  },
  operations: {
    signInMethod: () => Object.freeze({ id: 'google', label: 'Sign in with Google', callable: 'resolveSignedInRole' }),
  },
};

const ID_PIN_IDENTITY = {
  slot: 'identity',
  id: 'id-pin',
  label: 'Student ID and PIN',
  capabilities: { externalProvider: false, verifiedEmail: false, staffSignIn: false },
  entryPoints: {
    callables: frozenList('studentSignIn', 'resetStudentPasscode', 'issueClassJoinCode'),
    modules: frozenList('src/auth/authService.js', 'functions/accountsFunctions.js'),
  },
  operations: {
    signInMethod: () => Object.freeze({ id: 'id-pin', label: 'Student ID and PIN', callable: 'studentSignIn' }),
  },
};

/* --------------------------------------------------------------- rostering */

const MANUAL_ROSTERING = {
  slot: 'rostering',
  id: 'manual',
  label: 'Rosters kept in MathMaster',
  capabilities: { automaticSync: false, externalIds: false },
  entryPoints: {
    callables: frozenList('createStudentAccount', 'saveClass', 'setStudentClass', 'setTeacherAccess', 'setStudentSisId'),
    modules: frozenList('functions/accountsFunctions.js'),
  },
  operations: { rosterAuthority: () => 'manual' },
};

/* --------------------------------------------------------------- gradebook */

/** What is wrong with a district's gradebook section for TEAMS, as sentences. */
const teamsSectionProblems = (section) => {
  const problems = [];
  const capabilities = districtTeamsCapabilities(section);
  if (!capabilities) return ['gradebook.capabilities is required for the frontline-teams connector.'];
  if (!Object.values(PROVISIONAL_MODE).includes(capabilities.provisional)) problems.push(`gradebook.capabilities.provisional must be one of: ${Object.values(PROVISIONAL_MODE).join(', ')}.`);
  ['canClearCells', 'extraCreditWrites', 'categoryWrites'].forEach((name) => {
    if (typeof capabilities[name] !== 'boolean') problems.push(`gradebook.capabilities.${name} must be true or false.`);
  });
  Object.keys(capabilities).filter((name) => !['provisional', 'canClearCells', 'extraCreditWrites', 'categoryWrites'].includes(name))
    .forEach((name) => problems.push(`gradebook.capabilities.${name} is not a TEAMS capability.`));
  if (!section.origin) problems.push('gradebook.origin (the district\'s TEAMS address) is required for the frontline-teams connector.');
  try {
    normalizeTeamsAttendanceCodes(section.attendanceCodes);
  } catch (error) {
    if (!(error instanceof TeamsAttendanceInputError)) throw error;
    problems.push(`gradebook.attendanceCodes: ${error.message}`);
  }
  return problems;
};

const FRONTLINE_TEAMS_GRADEBOOK = {
  slot: 'gradebook',
  id: TEAMS_GRADEBOOK_ADAPTER,
  label: 'Frontline TEAMS',
  capabilities: { gradePassback: true, gradeReadback: true, attendanceRead: true, familyEmail: true, transport: 'browser-extension' },
  supports: frozenList('gradebookSync', 'studentGradebookView', 'attendanceMirror', 'failureNotices'),
  entryPoints: {
    callables: frozenList(
      'setTeamsSyncSections', 'publishTeamsSyncTargets', 'publishTeamsSyncTargetsOnSchedule', 'teamsSyncStep', 'getTeamsSyncState',
      'getTeamsSyncMirror', 'setTeamsSyncRoute', 'getMyTeamsGrades', 'getClassTeamsOutlook', 'postTeamsReportCards',
      'prepareTeamsNotices', 'queueTeamsNotices', 'teamsNoticeOutbox',
    ),
    modules: frozenList(
      'functions/shared/teamsSyncEngine.mjs', 'functions/shared/teamsSyncServer.mjs', 'functions/shared/teamsAttendance.mjs',
      'functions/shared/teamsNotices.mjs', 'functions/gradingFunctions.js', 'functions/parentNoticeFunctions.js',
      'src/platform/gradeTransfer/teamsSync.js', 'src/platform/attendance/teamsAttendanceMirror.js',
    ),
    extensions: frozenList('extensions/mathmaster', 'extensions/teams-sync'),
  },
  operations: {
    defaultCapabilities: (section = resolveDistrictProfile().gradebook) => districtTeamsCapabilities(section),
    attendanceCodes: (section = resolveDistrictProfile().gradebook) => normalizeTeamsAttendanceCodes(districtTeamsAttendanceCodes(section)),
    load: async () => ({ server: teamsServer, engine: teamsEngine, attendance: teamsAttendance, notices: await import('./teamsNotices.mjs') }),
  },
  sectionProblems: teamsSectionProblems,
};

/* --------------------------------------------------------------- messaging */

const SCHOOLSTATUS_MESSAGING = {
  slot: 'messaging',
  id: 'schoolstatus',
  label: 'SchoolStatus',
  capabilities: { familyMessages: true, deliveryConfirmation: true, transport: 'browser-extension' },
  supports: frozenList('familyMessaging'),
  entryPoints: {
    callables: frozenList('queueFamilyMessages', 'resolveFamilyMessage', 'familyMessageOutbox', 'setFamilyMessagingMode'),
    modules: frozenList('functions/shared/familyMessages.mjs', 'functions/lib/familyMessageOutbox.js', 'functions/disciplineFunctions.js', 'src/platform/teacher/familyMessageBridge.js'),
    extensions: frozenList('extensions/mathmaster', 'extensions/schoolstatus-messages'),
  },
  operations: {
    load: async () => ({ messages: await import('./familyMessages.mjs') }),
  },
  sectionProblems: (section) => (section.origin ? [] : ['messaging.origin (the SchoolStatus address) is required for the schoolstatus connector.']),
};

/* --------------------------------------------------------------------- lms */

const GOOGLE_CLASSROOM_LMS = {
  slot: 'lms',
  id: 'google-classroom',
  label: 'Google Classroom',
  capabilities: { assignmentPublish: true, gradePassback: true, rosterLink: true, perTeacherAuthorization: true },
  supports: frozenList('lmsSync'),
  entryPoints: {
    callables: frozenList(
      'getGoogleAuthUrl', 'oauthCallback', 'getClassroomConnectionStatus', 'listGoogleCourses', 'saveClassroomCourseMapping',
      'linkClassroomRosterBatch', 'publishAssignmentToClassrooms', 'resolveLaunchToken', 'syncGradeToClassroom', 'retryClassroomGradeSync',
    ),
    modules: frozenList('functions/classroomFunctions.js'),
  },
  operations: {
    // A Classroom assignment opens MathMaster with ?launch=<token> (resolveLaunchToken).
    launch: () => Object.freeze({ launchParam: 'launch', callable: 'resolveLaunchToken' }),
  },
};

/* ----------------------------------------------------------- the registry */

export const BUILT_IN_CONNECTORS = Object.freeze([
  GOOGLE_IDENTITY, ID_PIN_IDENTITY, MANUAL_ROSTERING, FRONTLINE_TEAMS_GRADEBOOK, SCHOOLSTATUS_MESSAGING, GOOGLE_CLASSROOM_LMS,
]);

/** A registry holding every connector that exists today. */
export const createBuiltInConnectorRegistry = () => {
  const registry = createConnectorRegistry();
  BUILT_IN_CONNECTORS.forEach((connector) => registry.register(connector));
  return registry;
};

/** The platform's registry. */
export const districtConnectors = createBuiltInConnectorRegistry();

/** The current district's connector for a slot ("this district's gradebook"). */
export const districtConnector = (slot, profile = resolveDistrictProfile()) => districtConnectors.forDistrict(slot, profile);

/** Whether a feature's screens exist for a district (switch on, connector able). */
export const districtFeatureAvailable = (feature, profile = resolveDistrictProfile()) => districtConnectors.featureAvailable(feature, profile);
