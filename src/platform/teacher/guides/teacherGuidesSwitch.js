/*
 * TEACHER HELP: ITS ONE SWITCH
 * (docs/plans/2026-12-22-built-in-ai-design.md, part B; the owner accepted
 * AI-5 and AI-6 on 22 December 2026: guides and a plain search, no AI, and the
 * owner checks each guide before a teacher sees it).
 *
 * OFF as shipped. The build turns it into the constant
 * globalThis.__TEACHER_GUIDES__ (vite.config.js). TeacherTopBar.jsx and
 * TeacherQuickSearch.jsx ask that constant, so set to false the built files
 * are byte for byte what they were before help existed: no "?", no guides, no
 * pictures. In node, where nothing defines it, it reads undefined: off as well.
 *
 *   false      no help anywhere (as shipped)
 *   true       help in the new teacher view, with the guides the owner has
 *              checked (guideChecks.js) and no other
 *   'preview'  every guide, each unchecked one marked: for the owner's own
 *              check, and for the browser checks (tests/browser/teacherGuides).
 *              Never for a release.
 *
 * Turning it on is the owner's decision. tests/platform/teacherGuides.test.mjs
 * holds it false, and refuses `true` until every guide has been checked.
 */
export const TEACHER_GUIDES = false;
