// Browser calls for the TEAMS sync (#613). Every one goes through a callable
// that checks the teacher of record; the TEAMS sync collections are
// server-only (firestore.rules).
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase.js';

const call = async (name, data) => (await httpsCallable(functions, name)(data)).data || {};

/** Link a class to its TEAMS section(s): an inclusion class is two, e.g. 15001/05 and 15001/55. */
export const setTeamsSyncSections = ({ classId, sections, capabilities = null }) => (
  call('setTeamsSyncSections', { classId, sections, ...(capabilities ? { capabilities } : {}) })
);

/** Publish what the sync should send for a class (buildTeamsSyncTargets). */
export const publishTeamsSyncTargets = ({ classId, targets }) => call('publishTeamsSyncTargets', { classId, targets });

export const getTeamsSyncState = ({ classId }) => call('getTeamsSyncState', { classId });

/**
 * Remove one lesson section from TEAMS (it stays in MathMaster), confirm how
 * many TEAMS grades go with it, or send it to TEAMS again.
 * `action`: 'remove' | 'confirm' (with `confirmGradeCount`) | 'restore'.
 */
export const setTeamsSyncRemoval = ({ classId, targetKey, action, confirmGradeCount }) => (
  call('setTeamsSyncRemoval', { classId, targetKey, action, ...(action === 'confirm' ? { confirmGradeCount } : {}) })
);

/**
 * Which of the teacher's own TEAMS assignments each lesson section goes to:
 * `matches` = [{ targetKey, sectionRef, columnId | null }] for every lesson
 * section of the class (null: the sync makes a new TEAMS assignment). It
 * replaces the class's matches and records that the teacher reviewed them.
 */
export const setTeamsSyncMatches = ({ classId, matches }) => call('setTeamsSyncMatches', { classId, matches });

/**
 * The TEAMS gradebook as last read, per linked section, and what the teacher
 * chose to sync (teamsGradebookMirror.js reads it).
 */
export const getTeamsSyncMirror = ({ classId }) => call('getTeamsSyncMirror', { classId });

/**
 * What a sync sends: every lesson ('all'), or only the lessons named
 * ('chosen'). It replaces the class's choice; the server applies it.
 */
export const setTeamsSyncSelection = ({ classId, mode, targetKeys = [] }) => (
  call('setTeamsSyncSelection', { classId, mode, targetKeys: mode === 'chosen' ? targetKeys : [] })
);

/** What a sync would do against these read-backs, recording nothing but what TEAMS showed. */
export const previewTeamsSync = ({ classId, readbacks = {} }) => call('teamsSyncStep', { classId, readbacks, dryRun: true });

/** One round trip for the TEAMS-side runner (the Chrome extension). */
export const teamsSyncStep = ({ classId, runnerId, readbacks, outcomes = [], unattended = false }) => (
  call('teamsSyncStep', { classId, runnerId, readbacks, outcomes, ...(unattended === true ? { unattended: true } : {}) })
);
