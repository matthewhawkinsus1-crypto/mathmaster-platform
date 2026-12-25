/*
 * THE SWITCH FOR "PLACE A POINT": Number Line and Intervals with
 * `mode: 'placePoint'`, where the student puts named points on the line.
 *
 * OFF as shipped. Off, a question in that mode has nothing to grade it
 * (declarations/intervalNumberLine.mjs, pathToolContracts.mjs), so neither an
 * assignment nor My Math Path issues one, and the browser's build holds no
 * code for it: vite.config.js turns this into the constant
 * globalThis.__PLACE_A_POINT__. The shared modules ask that constant first and
 * this file where there is no build (the server, the tests). The
 * questions that use it wait in drafts/place-a-point/, in no bank. Turning it
 * on is the owner's decision; the steps are in
 * docs/handoffs/lanes/grades-6-8-tools.md.
 */
export const PLACE_A_POINT = false;
