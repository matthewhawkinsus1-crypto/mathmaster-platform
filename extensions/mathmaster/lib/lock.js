// One thing at a time in the teacher's TEAMS tab: the timer and the automatic
// attendance read (background.js) and the page's buttons (panel.js) take the
// same lock, Chrome's own (teams/teamsLock.js). Taking it is one step, so two
// can never both have it, and Chrome frees it when whoever held it is closed.
// The server's lease (teamsSyncStep) does not tell them apart: they share one
// runner id.

import { createTeamsLock } from './teams/teamsLock.js';

/** Is anything of the extension's using TEAMS now? */
export const teamsBusy = (lock = createTeamsLock()) => lock.held();

/** Run `work` holding TEAMS, or return { locked: true } without running it. */
export const withTeamsLock = async (work, lock = createTeamsLock()) => {
  const release = await lock.take();
  if (!release) return { locked: true };
  try {
    return { value: await work() };
  } finally {
    release();
  }
};
