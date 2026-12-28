// WORK DONE WHILE MATHMASTER IS CLOSED, STEP BY STEP
// (docs/plans/2026-12-28-maintenance-mode.md, section 6).
//
// The purge and labelling tools take --during-closing. With it, each asks this
// before every step (a batch, a page, an account, a student): is MathMaster
// closed for data work, has everything that was still running had time to end,
// and are at least 15 minutes left? If not, it stops BEFORE that step, and the
// tool's own --resume goes on from there. Without the flag nothing is asked and
// nothing more is read.

import { MAINTENANCE_FLAG_PATH, MAINTENANCE_KINDS, PHASE, maintenanceStateOf } from '../../functions/shared/maintenance.mjs';

const MINUTE = 60 * 1000;
/** After closing: 30 seconds to notice, 9 minutes for a request already running, 9 for what it set off; to the next minute. */
export const SETTLED_AFTER_MS = 19 * MINUTE;
export const STOP_BEFORE_END_MS = 15 * MINUTE;

export class ClosingDoesNotAllow extends Error {
  constructor(why) {
    super(`Stopped before the next step (--during-closing): ${why}`);
    this.name = 'ClosingDoesNotAllow';
    this.code = 'maintenance-closing';
  }
}

/** Why no step may be done now, or '' when one may. */
export const closingProblem = (data, nowMs) => {
  const state = maintenanceStateOf(data, nowMs);
  if (state.phase !== PHASE.CLOSED) return 'MathMaster is not closed.';
  if (state.kind !== MAINTENANCE_KINDS.DATA) return 'This closing is for a release: it opens by itself, whatever is half done. Work on records needs a closing of kind "data".';
  if (nowMs < state.closesAtMs + SETTLED_AFTER_MS) return `It closed less than ${SETTLED_AFTER_MS / MINUTE} minutes ago: something that began before may still be running.`;
  if (state.opensByItselfAtMs - nowMs < STOP_BEFORE_END_MS) return `It opens by itself in less than ${STOP_BEFORE_END_MS / MINUTE} minutes.`;
  return '';
};

/** The check a tool calls before each step, or null without --during-closing. A flag that cannot be read stops it too. */
export const beforeStepFor = ({ db, duringClosing, now = () => Date.now() }) => (duringClosing
  ? async () => {
    const why = closingProblem((await db.doc(MAINTENANCE_FLAG_PATH).get()).data(), now());
    if (why) throw new ClosingDoesNotAllow(why);
  }
  : null);
