/*
 * THE EXIT TICKET'S TIMING, AS ASSIGNMENT REVIEW READS AND SAVES IT.
 *
 * `dol.enabled` has three stored states: true, false, and never set (an older
 * lesson). Never set means ON when the lesson has an exit ticket: that is how
 * the student's timer (getDOLState) and the server's close
 * (resolveAuthoritativeClose) both read it. Review used to show it as off and
 * save `false`, a choice no teacher had made. Now it shows what is true, and
 * a save that leaves the box alone leaves the setting unset.
 */
import { resolveDolInstructionDateKey } from '../../../functions/shared/sectionDeadline.mjs';

const neverSet = (dol) => (dol?.enabled ?? null) === null;

/**
 * What Review opens with. A never-set lesson with no exit ticket day of its
 * own shows the day its timer already uses (its release or due day), so that
 * a save does not move the timer to today.
 */
export const exitTicketTimingShown = (assignment, hasExitTicket) => {
  const dol = assignment?.dol;
  if (!neverSet(dol)) return { dolEnabled: dol.enabled === true, dolInstructionDate: dol.instructionDate || '' };
  return {
    dolEnabled: hasExitTicket === true,
    dolInstructionDate: dol?.instructionDate || (hasExitTicket && resolveDolInstructionDateKey({ assignment })) || '',
  };
};

/** The `enabled` part of the saved `dol`: `{}` when it stays never set. */
export const exitTicketTimingSaved = (dol, { hasExitTicket, ticked }) => (
  neverSet(dol) && (!hasExitTicket || ticked === true) ? {} : { enabled: Boolean(hasExitTicket && ticked === true) }
);
