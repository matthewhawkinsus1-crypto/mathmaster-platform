/*
 * "YOUR SCHOOL": ITS ONE SWITCH
 * (docs/plans/2026-12-23-school-page-design.md; the owner's yes to build the
 * first slice behind it: Q343, 23 December 2026).
 *
 * ON as shipped. The build turns it into the constant
 * globalThis.__YOUR_SCHOOL__ (vite.config.js), which the address table
 * (src/app/routes/appUrl.js), the workspace and Administration's screen ask:
 * set to false, the built files are byte for byte what they were before the
 * page existed. In node, where nothing defines it, it reads undefined: off.
 *
 * On, Administration has a first tab, "Your school", for the root
 * administrator and no one else.
 * tests/platform/yourSchool.test.mjs holds it true.
 */
export const YOUR_SCHOOL = true;
