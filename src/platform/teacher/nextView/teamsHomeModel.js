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
import { describeTeamsSyncState, relativeTime } from '../../gradeTransfer/teamsSyncPanelModel.js';

export const TEAMS_STANDING = Object.freeze({ IN_SYNC: 'inSync', NEEDS_SYNC: 'needsSync', NEEDS_YOU: 'needsYou', WAITING: 'waiting', NOT_LINKED: 'notLinked', UNREAD: 'unread' });

const timeOf = (iso) => { const at = Date.parse(iso || ''); return Number.isFinite(at) ? at : null; };

/*
 * "In sync" is a claim about now (review of the stack, finding 14). The sync
 * screen's own words for a class whose last sync ended cleanly are "TEAMS
 * matches MathMaster", whatever its age, and they were counted as in sync
 * even when MathMaster had published new grades since
 * (`targetsPublishedAt` later than the last sync's `lastStep.at`): those
 * grades are not in TEAMS yet. Such a class NEEDS A SYNC, as Grade Export
 * says of a file made before the grades changed.
 */
export const teamsStanding = (result, { now = Date.now() } = {}) => {
  if (!result?.ok || !result.state) return TEAMS_STANDING.UNREAD;
  if (!(result.state.sections || []).length) return TEAMS_STANDING.NOT_LINKED;
  const { tone } = describeTeamsSyncState(result.state, { now });
  if (tone === 'success') {
    const published = timeOf(result.state.targetsPublishedAt);
    const synced = timeOf(result.state.lastStep?.at);
    return published !== null && synced !== null && published > synced ? TEAMS_STANDING.NEEDS_SYNC : TEAMS_STANDING.IN_SYNC;
  }
  if (tone === 'warning' || tone === 'danger') return TEAMS_STANDING.NEEDS_YOU;
  return TEAMS_STANDING.WAITING;
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/**
 * `status`: 'loading' until every class has answered. Returns `{ status,
 * line, count }`; `count` (the badge) is the classes that need the teacher
 * or a sync. With no class to ask about (the classes have not arrived, or
 * the teacher has none) it returns null: the card keeps its plain line and
 * claims nothing (it said "No classes to sync" while they were loading).
 * The in-sync classes are said with the age of the OLDEST of their last
 * syncs, so "in sync" three days ago reads as three days ago.
 */
export const teamsHomeSummary = ({ status = 'loading', results = [], now = Date.now(), gradebookName = 'TEAMS' } = {}) => {
  if (status === 'none') return null;
  if (status === 'loading') return { status: 'loading', line: `Checking ${gradebookName}…`, count: 0, counts: null };
  const counts = { inSync: 0, needsSync: 0, needsYou: 0, waiting: 0, notLinked: 0, unread: 0 };
  let oldestSync = null;
  results.forEach((result) => {
    const standing = teamsStanding(result, { now });
    counts[standing] += 1;
    if (standing === TEAMS_STANDING.IN_SYNC) {
      const at = timeOf(result.state.lastStep?.at);
      if (at !== null && (oldestSync === null || at < oldestSync)) oldestSync = at;
    }
  });
  const total = results.length;
  if (total === 0) return null;
  if (counts.unread === total) return { status: 'failed', line: `${gradebookName} status could not be read`, count: 0, counts };
  if (counts.notLinked === total) return { status: 'ready', line: `No class is linked to ${gradebookName} yet`, count: 0, counts };
  const synced = oldestSync === null ? '' : ` (${counts.inSync === 1 ? 'last' : 'oldest'} sync ${relativeTime(new Date(oldestSync).toISOString(), now)})`;
  const parts = [
    counts.needsYou ? plural(counts.needsYou, 'class needs you', 'classes need you') : '',
    counts.needsSync ? plural(counts.needsSync, 'class needs Sync', 'classes need Sync') : '',
    counts.inSync ? `${plural(counts.inSync, 'class in sync', 'classes in sync')}${synced}` : '',
    counts.waiting ? `${counts.waiting} waiting for ${gradebookName}` : '',
    counts.notLinked ? `${counts.notLinked} not linked` : '',
    counts.unread ? `${counts.unread} could not be read` : '',
  ].filter(Boolean);
  return { status: counts.unread ? 'partial' : 'ready', line: parts.join(' · '), count: counts.needsYou + counts.needsSync, counts };
};
