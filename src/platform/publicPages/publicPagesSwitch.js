/*
 * THE PUBLIC PAGES (PRIVACY, TERMS, CONTACT): THEIR ONE SWITCH.
 *
 * OFF as shipped. The build turns it into the constant
 * globalThis.__PUBLIC_PAGES__ (vite.config.js). Three places ask that constant
 * (main.jsx, LoginScreen.jsx, BuildStamp.jsx), each in a shape that folds away,
 * so set to false the built files are byte for byte what they were before the
 * pages existed: no address, no link, no file. In node, where nothing defines
 * it, it reads undefined: off as well.
 *
 * On, /privacy, /terms and /contact open without signing in, and the sign-in
 * page and the student footer link to them. Their words are DRAFTS with blanks
 * only the owner can fill (docs/handoffs/lanes/public-pages.md), so turning
 * this on is the owner's decision, after his own review of every sentence.
 * tests/platform/publicPagesFold.test.mjs holds it false.
 */
export const PUBLIC_PAGES = false;
