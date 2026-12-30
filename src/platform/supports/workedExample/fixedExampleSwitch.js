/*
 * NOTES_FIXED_EXAMPLE: a note card's example is drawn clear of every version of
 * every question in the lesson, so a question whose numbers are each student's
 * own can have one too (fixedExample.js;
 * docs/plans/2026-12-30-same-numbers-for-watch-it.md). OFF as shipped, and
 * nothing asks it yet: the line that does belongs to the note cards. Only the
 * browser reads it: vite.config.js defines globalThis.__NOTES_FIXED_EXAMPLE__
 * from it. tests/platform/fixedExample.test.mjs holds what is drawn, and this.
 */
export const NOTES_FIXED_EXAMPLE = false;
