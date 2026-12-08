/*
 * HOME'S GRADEBOOK-SYNC CARD: LIVE STATUS (plan 2026-12-07, phase 3; question
 * 8, ASSUMED yes).
 *
 * After Home has drawn, it asks each of the teacher's real classes for its
 * sync state (getTeamsSyncState, the read the sync screen makes) and says, in
 * one line, how many are in sync and how many need the teacher. Each class's
 * standing is the sync screen's own (describeTeamsSyncState): this module
 * only counts them.
 *
 * `results`: one per class, `{ ok: true, state }` or `{ ok: false }`. A class
 * whose state could not be read is counted as unread, never as in sync.
 */
import { describeTeamsSyncState } from '../../gradeTransfer/teamsSyncPanelModel.js';

export const TEAMS_STANDING = Object.freeze({ IN_SYNC: 'inSync', NEEDS_YOU: 'needsYou', WAITING: 'waiting', NOT_LINKED: 'notLinked', UNREAD: 'unread' });

export const teamsStanding = (result, { now = Date.now() } = {}) => {
  if (!result?.ok || !result.state) return TEAMS_STANDING.UNREAD;
  if (!(result.state.sections || []).length) return TEAMS_STANDING.NOT_LINKED;
  const { tone } = describeTeamsSyncState(result.state, { now });
  if (tone === 'success') return TEAMS_STANDING.IN_SYNC;
  if (tone === 'warning' || tone === 'danger') return TEAMS_STANDING.NEEDS_YOU;
  return TEAMS_STANDING.WAITING;
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/**
 * `status`: 'loading' until every class has answered. Returns `{ status,
 * line, count }`; `count` (the badge) is the classes that need the teacher.
 */
export const teamsHomeSummary = ({ status = 'loading', results = [], now = Date.now(), gradebookName = 'TEAMS' } = {}) => {
  if (status === 'loading') return { status: 'loading', line: `Checking ${gradebookName}…`, count: 0, counts: null };
  const counts = { inSync: 0, needsYou: 0, waiting: 0, notLinked: 0, unread: 0 };
  results.forEach((result) => { counts[teamsStanding(result, { now })] += 1; });
  const total = results.length;
  if (total === 0) return { status: 'ready', line: 'No classes to sync', count: 0, counts };
  if (counts.unread === total) return { status: 'failed', line: `${gradebookName} status could not be read`, count: 0, counts };
  if (counts.notLinked === total) return { status: 'ready', line: `No class is linked to ${gradebookName} yet`, count: 0, counts };
  const parts = [
    counts.needsYou ? plural(counts.needsYou, 'class needs you', 'classes need you') : '',
    counts.inSync ? plural(counts.inSync, 'class in sync', 'classes in sync') : '',
    counts.waiting ? `${counts.waiting} waiting for ${gradebookName}` : '',
    counts.notLinked ? `${counts.notLinked} not linked` : '',
    counts.unread ? `${counts.unread} could not be read` : '',
  ].filter(Boolean);
  return { status: counts.unread ? 'partial' : 'ready', line: parts.join(' · '), count: counts.needsYou, counts };
};
