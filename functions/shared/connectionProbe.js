"use strict";
// THE CONNECTION CHECK'S OWN DOCUMENT: grades/test_connection. It sits in the roster collection but is no student and
// belongs to no district. Nothing in the code writes it (it dates from the first commit); every roster reader skips it.
//
// The one place that names it (the break rehearsal's KG20). Import-free, so anything can load it. The operator tools ask
// it: the student purge leaves it out of a plan, the readiness report's line 12 leaves it out of "grades in no class",
// the completeness count shows it apart (connectionProbe: 1), never as a record without a district, and the backfill
// never stamps it. The deployed functions still carry their own checks (accountsFunctions, testCycleFunctions,
// studentDeletionBatch, testCycleAnswersHold, shared/studentIdentity.mjs) and src/App.jsx its own: moving those onto
// this file is LATER, by the lead's decision of 2026-12-13 (no refactor of deployed code without a behaviour change
// this month).

const CONNECTION_PROBE = Object.freeze({ collection: "grades", id: "test_connection", path: "grades/test_connection" });

/** Whether the document `id` of the top-level `collection` is the connection check's own. */
const isConnectionProbe = (collection, id) => collection === CONNECTION_PROBE.collection && id === CONNECTION_PROBE.id;

module.exports = { CONNECTION_PROBE, isConnectionProbe };
