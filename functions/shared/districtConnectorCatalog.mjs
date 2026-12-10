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
//              roster-file       a roster read from files (the rostering
//                                standard's CSV layout, or one simple
//                                spreadsheet). It reports what would change
//                                and writes nothing.
//   gradebook  frontline-teams   Frontline TEAMS, through the teacher's
//                                browser extension
//              csv-export        grade files a person carries, for a district
//                                with no gradebook system (or one with no
//                                connector yet)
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
// What a TEAMS district's profile says, and its attendance codes: small, and
// read at once (a profile is validated, attendanceCodes answers). The TEAMS
// sync itself is loaded only by the TEAMS connector's load() (below).
import { PROVISIONAL_MODE, TEAMS_GRADEBOOK_ADAPTER, districtTeamsCapabilities } from './teamsGradebookProfile.mjs';
import * as teamsAttendance from './teamsAttendance.mjs';
import * as gradeExportFile from './gradeExportFile.mjs';
import { teamsImportCsv } from './teamsImportFile.mjs';
import * as rosterFile from './rosterFile.mjs';
import { rosterSystemOf } from './rosterContract.mjs';

const { TeamsAttendanceInputError, districtTeamsAttendanceCodes, normalizeTeamsAttendanceCodes } = teamsAttendance;

const frozenList = (...items) => Object.freeze(items);

/*
 * A VENDOR'S OWN MODULES ARE LOADED ONLY WHEN load() IS CALLED, and the
 * browser's bundler does not follow them. load() is for the server and the
 * scripts; no screen calls it (the TEAMS screens import the TEAMS modules
 * they use themselves). So a screen that asks a district's connector for
 * something (Grade Export asks for its file writer) carries none of a
 * vendor's sync code, and no first load grows. Each was measured with the
 * build's stamp held fixed: importing this catalog with the TEAMS modules in
 * its graph grew the teacher's first load, first through a shared chunk and
 * then through the names in its preload lists
 * (docs/handoffs/lanes/connectors-rostering.md, "Needs the lead", item 12).
 * Node resolves each path relative to this file, as any import does. The
 * paths are literal values of one map, which the release planner's import
 * graph reads (scripts/lib/functionsImportGraph.mjs COMPUTED_LOADERS), so a
 * change to a vendor's module still deploys the functions that load it.
 */
const VENDOR_MODULES = Object.freeze({
  teamsServer: './teamsSyncServer.mjs',
  teamsEngine: './teamsSyncEngine.mjs',
  teamsNotices: './teamsNotices.mjs',
  familyMessages: './familyMessages.mjs',
});
const loadVendorModule = (name) => import(/* @vite-ignore */ VENDOR_MODULES[name]);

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
  capabilities: { automaticSync: false, externalIds: false, canApply: false },
  entryPoints: {
    callables: frozenList('createStudentAccount', 'saveClass', 'setStudentClass', 'setTeacherAccess', 'setStudentSisId'),
    modules: frozenList('functions/accountsFunctions.js'),
  },
  operations: {
    // People keep the roster, in MathMaster's own screens.
    rosterAuthority: () => 'manual',
    // There is no outside source to read.
    readRoster: () => null,
  },
};

/*
 * ROSTER FILES: a roster read from files a district exports or prepares. It
 * REPORTS ONLY (canApply is false, and a profile that asks it to apply does
 * not validate), so people in MathMaster's own screens still keep the roster.
 * The ids in the files are an outside system's: they go to the one lookup
 * (outsideIds.mjs) under the district's label for that system
 * (`rostering.system`; left out, this connector's id).
 */
export const ROSTER_FILE_ROSTERING_SOURCE = 'roster-file';

const ROSTER_FILE_ROSTERING = {
  slot: 'rostering',
  id: ROSTER_FILE_ROSTERING_SOURCE,
  label: 'Roster files',
  capabilities: { automaticSync: false, externalIds: true, canApply: false },
  entryPoints: {
    modules: frozenList(
      'functions/shared/rosterFile.mjs', 'functions/shared/rosterContract.mjs', 'functions/shared/rosterReport.mjs',
      'functions/shared/rosterMembership.mjs', 'functions/shared/outsideIds.mjs', 'functions/shared/csvText.mjs',
    ),
  },
  operations: {
    rosterAuthority: () => 'manual',
    // input: { files: { 'manifest.csv': text, 'users.csv': text, … } } or { files: { '<one file>.csv': text } }.
    readRoster: (input, section = resolveDistrictProfile().rostering) => {
      if (section?.source !== ROSTER_FILE_ROSTERING_SOURCE) throw new Error('This district\'s rostering is not from files.');
      return rosterFile.readRosterFiles({ files: input?.files, system: rosterSystemOf(section) });
    },
  },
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
  capabilities: { gradeFiles: true, gradePassback: true, gradeReadback: true, attendanceRead: true, familyEmail: true, transport: 'browser-extension' },
  supports: frozenList('gradebookSync', 'studentGradebookView', 'attendanceMirror', 'failureNotices'),
  entryPoints: {
    callables: frozenList(
      'setTeamsSyncSections', 'publishTeamsSyncTargets', 'publishTeamsSyncTargetsOnSchedule', 'teamsSyncStep', 'getTeamsSyncState',
      'getTeamsSyncMirror', 'setTeamsSyncRoute', 'getMyTeamsGrades', 'getClassTeamsOutlook', 'postTeamsReportCards',
      'prepareTeamsNotices', 'queueTeamsNotices', 'teamsNoticeOutbox',
    ),
    modules: frozenList(
      'functions/shared/teamsSyncEngine.mjs', 'functions/shared/teamsSyncServer.mjs', 'functions/shared/teamsAttendance.mjs',
      'functions/shared/teamsNotices.mjs', 'functions/shared/teamsImportFile.mjs', 'functions/gradingFunctions.js', 'functions/parentNoticeFunctions.js',
      'src/platform/gradeTransfer/teamsSync.js', 'src/platform/attendance/teamsAttendanceMirror.js',
    ),
    extensions: frozenList('extensions/mathmaster', 'extensions/teams-sync'),
  },
  operations: {
    // The TEAMS Import file: the district number and the grade, no header row.
    // What a district's TEAMS accepts beyond that (provisional scores, cleared
    // cells, extra credit, categories) is TEAMS's own and is read by the TEAMS
    // code itself: load().server.districtTeamsCapabilities(section).
    gradeFile: (rows) => Object.freeze({ text: teamsImportCsv(rows), extension: 'csv', mediaType: 'text/csv' }),
    attendanceCodes: (section = resolveDistrictProfile().gradebook) => normalizeTeamsAttendanceCodes(districtTeamsAttendanceCodes(section)),
    load: async () => {
      const [server, engine, notices] = await Promise.all(['teamsServer', 'teamsEngine', 'teamsNotices'].map(loadVendorModule));
      return { server, engine, attendance: teamsAttendance, notices };
    },
  },
  sectionProblems: teamsSectionProblems,
};

/*
 * GRADE FILES (CSV): the gradebook of a district that has no gradebook
 * system, or has one MathMaster has no connector for yet. It makes files and
 * a person carries them. It writes into nothing, reads nothing back, reads no
 * attendance and emails nobody, so it carries none of the features that need
 * one of those.
 *
 * The district's layout (header row, column order, delimiter, the header's
 * words) is its `gradebook.capabilities`; null is the default layout
 * (gradeExportFile.mjs).
 */
export const CSV_EXPORT_GRADEBOOK_ADAPTER = 'csv-export';

/** The district's file layout, defaults filled in. Refused for a section that is not this connector's. */
const csvExportLayout = (section) => {
  if (section?.adapter !== CSV_EXPORT_GRADEBOOK_ADAPTER) throw new gradeExportFile.GradeFileError('This district\'s gradebook is not the file export.');
  return gradeExportFile.gradeFileLayout(section.capabilities);
};

/** What is wrong with a district's gradebook section for the file export, as sentences. */
const csvExportSectionProblems = (section) => {
  const problems = gradeExportFile.gradeFileLayoutProblems(section.capabilities).map((problem) => `gradebook.capabilities: ${problem}`);
  if (section.origin) problems.push('gradebook.origin must be empty for the csv-export connector: a file export has no address.');
  if (Object.keys(section.attendanceCodes || {}).length) problems.push('gradebook.attendanceCodes must be empty for the csv-export connector: a file export reads no attendance.');
  return problems;
};

const CSV_EXPORT_GRADEBOOK = {
  slot: 'gradebook',
  id: CSV_EXPORT_GRADEBOOK_ADAPTER,
  label: 'Grade files (CSV)',
  capabilities: { gradeFiles: true, gradePassback: false, gradeReadback: false, attendanceRead: false, familyEmail: false, transport: 'file' },
  // Every gradebook feature today needs a write, a read-back, attendance or an email: none is carried.
  supports: frozenList(),
  entryPoints: {
    modules: frozenList('functions/shared/gradeExportFile.mjs', 'functions/shared/csvText.mjs'),
  },
  operations: {
    gradeFile: (rows, section = resolveDistrictProfile().gradebook) => gradeExportFile.gradeFile(rows, csvExportLayout(section)),
    attendanceCodes: () => Object.freeze({}),
    load: async () => ({ file: gradeExportFile }),
  },
  sectionProblems: csvExportSectionProblems,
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
    load: async () => ({ messages: await loadVendorModule('familyMessages') }),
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
  GOOGLE_IDENTITY, ID_PIN_IDENTITY, MANUAL_ROSTERING, ROSTER_FILE_ROSTERING, FRONTLINE_TEAMS_GRADEBOOK, CSV_EXPORT_GRADEBOOK, SCHOOLSTATUS_MESSAGING, GOOGLE_CLASSROOM_LMS,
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
