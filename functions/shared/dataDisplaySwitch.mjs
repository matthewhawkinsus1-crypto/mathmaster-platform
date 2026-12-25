/*
 * THE SWITCH FOR DRAWN DATA DISPLAYS (dot plot, box plot, histogram, bar graph,
 * circle graph and stem-and-leaf plot as the material a My Math Path question is read from).
 *
 * OFF as shipped. Off, the server issues no question that carries one
 * (buildIssuePlan, functions/lib/mathPath.js: `data_displays_off`) and the
 * browser's build holds no code for them: vite.config.js turns this into the
 * constant globalThis.__PATH_DATA_DISPLAYS__, which PathQuestionStimulus.jsx
 * asks. The questions that use one wait in drafts/data-displays/, in no bank.
 * Turning it on is the owner's decision; the steps are in
 * docs/handoffs/lanes/grades-6-8-tools.md.
 */
export const PATH_DATA_DISPLAYS = false;
