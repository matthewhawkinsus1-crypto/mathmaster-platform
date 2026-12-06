/*
 * RE2JS, NOT IN THE BROWSER BUILD (first-load headroom, 2026-12-05).
 *
 * @firebase/firestore imports the re2js regular-expression engine (about
 * 50 KB gzip, the largest single library in a student's first load) for three
 * things only: the `like`, `regex_contains` and `regex_match` expressions of
 * Firestore *Pipelines* (`firebase/firestore/pipelines`), evaluated locally.
 * Classic queries (`query`, `where`, `orderBy`, `onSnapshot`) never build
 * those expressions, and MathMaster uses classic queries alone
 * (tests/platform/firstLoadRe2jsAlias.test.mjs holds both facts).
 *
 * vite.config.js resolves `re2js` here instead. If Pipelines regex ever is
 * used, compile() throws, and Firestore's own catch around each call logs
 * "Invalid ... pattern" and returns an error value — loud, never a wrong
 * match. To use Pipelines regex, delete the alias and this file.
 */
export const RE2JS_NOT_BUNDLED = 'MathMaster does not bundle re2js (Firestore Pipelines regex). Remove the re2js alias in vite.config.js to use like/regex_contains/regex_match.';

export class RE2JS {
  static compile() {
    throw new Error(RE2JS_NOT_BUNDLED);
  }
}
