// Browser calls for the TEAMS sync (#613). Every one goes through a callable
// that checks the teacher of record; the TEAMS sync collections are
// server-only (firestore.rules).
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase.js';

import { createVisitReads } from './visitReads.js';

// Answers the new teacher view keeps for the visit (./visitReads.js). A call
// that may change a class's sync state drops that class's kept answers, so a
// screen that asks afterwards asks the server. The calls themselves, and
// every screen that calls them, are as they were.
const visitReads = createVisitReads();
const READ_ONLY_CALLS = new Set(['getTeamsSyncState', 'getTeamsSyncMirror', 'getClassTeamsOutlook', 'getStudentTeamsGrades']);
export const forgetTeamsSyncReads = (classId) => visitReads.forget((key) => !classId || key.endsWith(`|${classId}`));

const call = async (name, data) => {
  try {
    return (await httpsCallable(functions, name)(data)).data || {};
  } finally {
    if (!READ_ONLY_CALLS.has(name) && data?.dryRun !== true) forgetTeamsSyncReads(data?.classId);
  }
};

/** Link a class to its TEAMS section(s): an inclusion class is two, e.g. 15001/05 and 15001/55. */
export const setTeamsSyncSections = ({ classId, sections, capabilities = null }) => (
  call('setTeamsSyncSections', { classId, sections, ...(capabilities ? { capabilities } : {}) })
);

/** Publish what the sync should send for a class (buildTeamsSyncTargets). */
export const publishTeamsSyncTargets = ({ classId, targets }) => call('publishTeamsSyncTargets', { classId, targets });

export const getTeamsSyncState = ({ classId }) => call('getTeamsSyncState', { classId });
/** The same answer, kept for the visit and shared by every screen that asks (a minute, unless `fresh`). */
export const TEAMS_SYNC_STATE_KEPT_MS = 60_000;
export const getTeamsSyncStateForVisit = ({ classId, maxAgeMs = TEAMS_SYNC_STATE_KEPT_MS, fresh = false }) => (
  visitReads.read(`state|${classId}`, () => getTeamsSyncState({ classId }), { maxAgeMs, fresh })
);
/** How old the kept answer is (ms), or null when none is kept. */
export const teamsSyncStateAgeMs = (classId) => visitReads.ageMs(`state|${classId}`);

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
 * The class's make-up links and rules only, kept for the visit. They are read
 * from the mirror's answer (the one callable that returns them), which also
 * carries each section's whole TEAMS mirror and gradebook copy: that part is
 * let go at once, and the request is made once per class per visit, not on
 * every draw (finding 8). Saving a make-up drops the kept answer (`call`).
 */
export const TEAMS_MAKEUPS_KEPT_MS = 10 * 60_000;
export const getTeamsMakeupRulesForVisit = ({ classId, maxAgeMs = TEAMS_MAKEUPS_KEPT_MS, fresh = false }) => (
  visitReads.read(`makeups|${classId}`, async () => {
    const mirror = await getTeamsSyncMirror({ classId });
    return { makeups: mirror.makeups || {}, makeupRules: mirror.makeupRules || {} };
  }, { maxAgeMs, fresh })
);

/**
 * What a sync sends: every lesson ('all'), or only the lessons named
 * ('chosen'). It replaces the class's choice; the server applies it.
 */
export const setTeamsSyncSelection = ({ classId, mode, targetKeys = [] }) => (
  call('setTeamsSyncSelection', { classId, mode, targetKeys: mode === 'chosen' ? targetKeys : [] })
);

/**
 * "Send this one now": the next sync sends only this lesson section, then the
 * saved choice applies again. `targetKey: null` cancels it.
 */
export const setTeamsSyncSendOnce = ({ classId, targetKey }) => call('setTeamsSyncSelection', { classId, sendOnce: targetKey || null });

/**
 * The MathMaster assignment that makes up a TEAMS assignment, in each linked
 * section named (`columns: [{ sectionRef, columnId }]`); `assignmentId: null`
 * clears it.
 */
export const setTeamsSyncMakeup = ({ classId, columns, assignmentId }) => call('setTeamsSyncMakeup', { classId, columns, assignmentId: assignmentId || null });

/**
 * A make-up rule on a TEAMS assignment, in each linked section named:
 * `rule` is { options: [{ assignmentId, section }], cap, effect: 'link' | 'raise' },
 * or null to clear it (teamsGradebookCopyView.js makeupRuleToSave).
 */
export const setTeamsSyncMakeupRule = ({ classId, columns, rule }) => call('setTeamsSyncMakeupRule', { classId, columns, rule: rule || null });

/**
 * How one lesson section goes to TEAMS: `post` is 'zero' (a make-up at
 * #Count 0), 'none' (not sent), or null for counted.
 */
export const setTeamsSyncRoute = ({ classId, targetKey, post }) => call('setTeamsSyncRoute', { classId, targetKey, post: post || null });

/**
 * Daily or Test for one lesson section in TEAMS: `category` is 'Daily',
 * 'Test', or null for the default (a Unit Test is Test, everything else Daily).
 */
export const setTeamsSyncCategory = ({ classId, targetKey, category }) => call('setTeamsSyncCategory', { classId, targetKey, category: category || null });

/**
 * What a used Practice Pass gives in TEAMS for this class, and how many a
 * student may use in one marking period: `grade` is 'hundred' or 'excused',
 * `limit` a whole number (0: no limit). Either may be left out.
 */
export const setTeamsSyncPracticePass = ({ classId, grade, limit }) => call('setTeamsSyncPracticePass', {
  classId, ...(grade ? { grade } : {}), ...(limit === undefined || limit === null ? {} : { limit }),
});

/** What a sync would do against these read-backs, recording nothing but what TEAMS showed. */
export const previewTeamsSync = ({ classId, readbacks = {} }) => call('teamsSyncStep', { classId, readbacks, dryRun: true });

/** One round trip for the TEAMS-side runner (the Chrome extension). */
export const teamsSyncStep = ({ classId, runnerId, readbacks, outcomes = [], unattended = false }) => (
  call('teamsSyncStep', { classId, runnerId, readbacks, outcomes, ...(unattended === true ? { unattended: true } : {}) })
);

/**
 * The same for several lessons in one request: `action` 'remove' or
 * 'restore', `targetKeys` the lessons. The answer has the class's `removals`
 * and, in `results`, what became of each: `{ targetKey, ok, error? }`.
 */
export const setTeamsSyncRemovals = ({ classId, action, targetKeys }) => call('setTeamsSyncRemoval', { classId, action, targetKeys });

/**
 * The class's TEAMS outlook: one row per student on the class's TEAMS lists,
 * each worked out by the server with the rules the student's own card uses
 * (teamsOutlookModel.js reads it). It only reads.
 */
export const getClassTeamsOutlook = ({ classId }) => call('getClassTeamsOutlook', { classId });

/**
 * "View as student": what that student's own "My TEAMS grade" is answered,
 * and with `whatIf` ({ classId, scores, moves, sandbox }) what typed scores
 * would give. It changes nothing.
 */
export const getStudentTeamsGrades = ({ classId, studentId, whatIf = null }) => (
  call('getStudentTeamsGrades', { classId, studentId, ...(whatIf ? { whatIf } : {}) })
);

/*
 * THE LONG GAME (plan 2026-12-05). The TEAMS report card the extension read
 * for the class's linked sections ({ [sectionRef]: { headers, rows } }); the
 * server keeps one server-only copy per section.
 */
export const postTeamsReportCards = ({ classId, reportCards }) => call('postTeamsReportCards', { classId, reportCards });

/** The teacher's switch for the "the year is still winnable" notice to students below 70. */
export const setTeamsLongGameNotices = ({ classId, on }) => call('setTeamsLongGameNotices', { classId, on: on === true });
