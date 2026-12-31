// WHERE THINGS ARE IN MATHMASTER, in words. The extension reads no MathMaster
// page and opens no MathMaster address: it calls the functions MathMaster puts
// on its own window. So a change to MathMaster's menus breaks nothing here,
// but it can send a teacher to a screen under a name they do not have.
//
// MathMaster has two views, and the extension cannot tell which one a teacher
// uses. Each sentence names the classic screen, then the new view's place.
// tests/platform/mathmasterExtensionPlaces.test.mjs reads the new view's own
// list of places, so a screen renamed there fails here.

const both = (classic, next) => `${classic} (new view: ${next})`;

/** The new view's place and screen for each thing the extension names. */
export const NEW_VIEW = Object.freeze({
  gradeExport: 'TEAMS → Sync',
  matchLessons: 'TEAMS → Routes & make-ups',
  chooseLessons: 'TEAMS → TEAMS gradebook',
  discipline: 'Class → Conduct',
  message: 'Families → Contact → Message a family',
});

export const PLACES = Object.freeze({
  gradeExport: both('Grade Export', NEW_VIEW.gradeExport),
  matchLessons: both('Grade Export → Automatic TEAMS sync', NEW_VIEW.matchLessons),
  chooseLessons: both('Grade Export → Automatic TEAMS sync', NEW_VIEW.chooseLessons),
  discipline: both('Student Support → Discipline Tracker', NEW_VIEW.discipline),
  message: both('Parent Contact → Message a family', NEW_VIEW.message),
});
