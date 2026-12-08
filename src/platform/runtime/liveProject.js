/*
 * THE LIVE SCHOOL, AND WHAT IS NOT OFFERED ON IT.
 *
 * MathMaster has one Firebase project with real students in it. The
 * Pre-production reset (Administration) permanently deletes every student
 * account, assignment and response: it was built for the weeks before launch.
 * The 2026-12-07 audit found it still one click from a live gradebook.
 *
 * On the live project the app therefore:
 *   - leaves "Pre-production reset" out of Administration's tabs;
 *   - at its own address (/teacher/admin/reset, the root administrator only)
 *     draws no reset at all: only the server's production lock, which has a
 *     typed confirmation and, once set, cannot be undone from the app.
 *
 * Anywhere else (the in-memory harness, an emulator project) the screen is
 * whole, so its tests and certifications still run. The server's own checks
 * (the root identity, the typed phrase, the lock) are unchanged: this is what
 * the screen offers, not what protects the data.
 */
export const LIVE_FIREBASE_PROJECT_ID = 'mathmaster-aleks';

export const isLiveProject = (projectId) => String(projectId ?? '').trim() === LIVE_FIREBASE_PROJECT_ID;

/** Administration's tabs: every section, without the reset on the live project. */
export const adminSectionsFor = (sections = [], { live = false } = {}) => (
  live ? sections.filter(([id]) => id !== 'reset') : sections
);
