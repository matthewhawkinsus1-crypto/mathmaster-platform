// THE IDS A ROSTER EXPORT CARRIES: from here, and from nowhere else.
//
// A roster that leaves MathMaster in the standard's layout
// (rosterExport.mjs) names every record by an id. MathMaster's own ids are not
// fit for that: a teacher's id inside MathMaster is their email, a student's
// account id is for many students their district number, and enrolment ids
// join ours with `|`, which the standard's CSV rules do not allow
// (docs/handoffs/lanes/connectors-rostering.md, "Needs the lead", item 10).
//
// DECIDED (docs/plans/2026-12-10-outside-ids-lookup-design.md, O9): an export
// carries a random `mm-` id per record, issued once at the record's first
// export and kept in the outside-id lookup under the system `mathmaster`.
// Nothing issues them yet: that writes lookup entries, which is the lead's
// to build with the lookup's collection. So `exportIdFor` REFUSES, and the
// writer has no other source of ids. An export cannot leave the platform with
// an unfit id by accident; it cannot leave at all until ids are issued.
//
// Pure and shared. No Firestore, no React, no Node built-ins.

import { OUTSIDE_ID_KINDS, OUTSIDE_ID_MAX_LENGTH } from './outsideIds.mjs';
import { RosterContractError } from './rosterContract.mjs';

/** The kinds an export names a record by: the standard's words, as in the lookup. */
export const EXPORT_ID_KINDS = OUTSIDE_ID_KINDS;

// The standard's CSV binding (1.2.1) allows letters, digits and . - _ / @ in a sourcedId.
const EXPORT_ID = /^[A-Za-z0-9._\-/@]+$/;

/** What is wrong with an id an export would carry, or null. */
export const exportIdProblem = (id) => {
  if (typeof id !== 'string' || !id) return 'An export id is a non-empty string.';
  if (id.length > OUTSIDE_ID_MAX_LENGTH) return `An export id is at most ${OUTSIDE_ID_MAX_LENGTH} characters.`;
  if (!EXPORT_ID.test(id)) return 'An export id holds only letters, digits and . - _ / @ (the standard\'s CSV rules).';
  return null;
};

/**
 * The id a roster export names one record by.
 *
 *   kind    one of EXPORT_ID_KINDS
 *   record  the record as the export states it: a row of its list, or, for a
 *           reference to another record, { sourcedId } holding that record's
 *           id inside MathMaster
 *
 * Today it refuses: no export ids are issued yet.
 */
export const exportIdFor = (kind, record) => {
  void kind;
  void record;
  throw new RosterContractError('No export ids are issued yet. A roster export names each record by a random mm- id issued at its first export (docs/plans/2026-12-10-outside-ids-lookup-design.md, O9), and nothing issues them yet.');
};
