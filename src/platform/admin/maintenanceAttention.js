import { OVERRIDE_MIGRATION_STAGE, RETIREMENT_GATE } from '../../../functions/shared/overrideRetirementGate.mjs';
import { recordAccessVerdict } from './recordAccessVerdict.js';

/*
 * WHAT IN "MAINTENANCE" NEEDS A PERSON, in one line each, for the outside of the closed box (MaintenanceBox.jsx).
 *
 * Only what the page already knows: the class list it loaded, the status the last box reads by itself, and what a check
 * found while the page was open. A check nobody has run is not a problem found, so it is not listed.
 */
const many = (count, one, more) => `${count} ${count === 1 ? one : more}`;

export const maintenanceAttention = ({ classesLoaded = false, classCount = 0, migration = null, backfill = null, privacy = null, controls = '' } = {}) => {
  const lines = [];
  if (classesLoaded && classCount === 0) lines.push('No classes exist yet.');
  if (migration && !migration.readyForScopedRule) {
    const missing = migration.activeStudentsMissingTeacherAfterMigration?.length || 0;
    lines.push(`Roster migration check: ${missing ? `${many(missing, 'active student has', 'active students have')} no teacher.` : 'not finished.'}`);
  }
  if (backfill && !backfill.readyForScopedChildRules) lines.push(`Evidence & mastery access: ${recordAccessVerdict(backfill)}`);
  if (privacy && !privacy.sharedDocumentsClean) {
    const failed = privacy.failures?.length || 0;
    const toMove = privacy.dryRun ? Number(privacy.extensionsMinimized) || 0 : 0;
    lines.push(`Student privacy on assignments: ${[toMove && `${many(toMove, 'extension', 'extensions')} to move`, failed && `${many(failed, 'assignment', 'assignments')} could not finish`].filter(Boolean).join(', ') || 'not finished'}.`);
  }
  if (controls) lines.push(`Students’ own assignment controls: ${controls}`);
  return lines;
};

/** The same for the students'-controls move: the next step that waits for a person, or '' while there is none. */
export const controlsAttention = ({ status = null, unread = '' } = {}) => {
  if (!status) return unread ? `the status could not be read. ${unread}` : '';
  const { stage, gates = [] } = status.readiness || {};
  const migration = status.migration || {};
  if (stage === OVERRIDE_MIGRATION_STAGE.READY_TO_RETIRE) return 'ready to retire the shared copy.';
  if (stage === OVERRIDE_MIGRATION_STAGE.WAITING_SAFETY_PERIOD) {
    // Waiting for a school day to end needs nobody; a release not live, or not recorded as live, does. In the server's words.
    const release = gates.find((gate) => gate.id === RETIREMENT_GATE.CLIENT_CUTOVER_DEPLOYED);
    return release && !release.ok ? String(release.detail || 'the release is not recorded as live.') : '';
  }
  if (stage === OVERRIDE_MIGRATION_STAGE.RETIRED) {
    const strip = migration.strip?.lastCompletedPass;
    return strip && !Number(strip.failureCount) ? '' : 'the shared copies are not stripped yet.';
  }
  return 'the copy into private records is not finished.';
};
