/*
 * WHETHER THE PAGE SHOWS A CLOSING: the notice before it and the closed screen
 * during it (docs/plans/2026-12-28-maintenance-mode.md).
 *
 * Off as shipped: the build then leaves the screen, and everything it reads,
 * out (vite.config.js turns this into the constant globalThis.__SHOW_MAINTENANCE__).
 * The server has its own switch (functions/lib/maintenance.js,
 * holdWhileClosed). Turn that one on first: the closed screen appears only
 * when the server says it is closed.
 */
export const SHOW_MAINTENANCE = false;
