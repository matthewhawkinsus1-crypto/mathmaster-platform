/*
 * WHO CHECKED EACH GUIDE AGAINST THE REAL SCREEN, AND WHEN (decision AI-6: the
 * owner checks the first ten himself).
 *
 * A date, 'YYYY-MM-DD', is written here when the owner says a guide is right.
 * null is "not checked yet": with the switch at `true` that guide is not shown
 * to any teacher, not found by the search and not offered as a near match.
 * After a guide's steps change, its date goes back to null.
 */
export const GUIDE_CHECKS = Object.freeze({
  'first-sign-in': null,
  'reset-pin': null,
  'bell-times': null,
  'assign-saved-lesson': null,
  'build-lesson': null,
  'dol-open-close': null,
  'more-tries': null,
  'extra-time': null,
  'message-family': null,
  'send-to-teams': null,
});
