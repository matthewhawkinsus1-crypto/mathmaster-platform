// WHAT A DISTRICT'S PROFILE SAYS ABOUT ITS TEAMS GRADEBOOK, as the connector
// catalog checks it: the connector's id, the provisional modes a district may
// choose, and the capabilities its profile gives. Small on purpose.
//
// THESE ARE COPIES. The definitions are teamsSyncEngine.mjs (PROVISIONAL_MODE)
// and teamsSyncServer.mjs (TEAMS_GRADEBOOK_ADAPTER, districtTeamsCapabilities),
// the TEAMS sync's own modules, which the catalog loads only through the
// connector's load(). A test holds each copy equal to its definition
// (tests/platform/connectorCatalogVendorLoading.test.mjs). They are copies and
// not imports because a module the catalog shares with the TEAMS screens
// becomes a browser chunk of its own, and its name then lengthens the lists of
// files a first load preloads: measured with the build's stamp held fixed
// (docs/handoffs/lanes/connectors-rostering.md, "Needs the lead", item 12).

import { resolveDistrictProfile } from './districtProfile.mjs';

/** The TEAMS gradebook connector's id (teamsSyncServer.mjs TEAMS_GRADEBOOK_ADAPTER). */
export const TEAMS_GRADEBOOK_ADAPTER = 'frontline-teams';

/** How a column is held while its lesson is open (teamsSyncEngine.mjs PROVISIONAL_MODE). */
export const PROVISIONAL_MODE = Object.freeze({
  // A column MathMaster created is posted at assignment weight 0 while the
  // lesson is open, then switched to its normal weight once, on closure.
  // In TEAMS the per-assignment weight is the "#Count" field (default 1).
  // The current district's TEAMS accepts #Count 0 when an assignment is
  // created (observed 2026-11-26), and the teacher confirms a #Count-0 grade
  // is not factored into the average. A tenant where either fails uses NONE.
  ASSIGNMENT_WEIGHT_ZERO: 'assignment-weight-zero',
  // The closest workable behaviour when the tenant cannot hold a score at
  // zero weight: the column (with dates) appears right away, scores arrive
  // on closure, and provisional scores stay visible in MathMaster only.
  NONE: 'none',
});

/**
 * What the district's TEAMS accepts when a class has stored nothing of its
 * own: `capabilities` on the gradebook section of the district profile
 * (districtProfile.mjs). Null when the district's gradebook is not TEAMS
 * (adapter 'none', or another connector): there is then nothing to default to.
 *
 * `gradebook` is the profile's section; a test gives one.
 */
export const districtTeamsCapabilities = (gradebook = resolveDistrictProfile().gradebook) => (
  gradebook?.adapter === TEAMS_GRADEBOOK_ADAPTER && gradebook.capabilities && typeof gradebook.capabilities === 'object'
    ? gradebook.capabilities
    : null
);
