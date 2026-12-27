"use strict";

/*
 * A QUESTION'S CREDIT AFTER LATE POINTS (functions/shared/latePoints.mjs): what
 * the record says was kept when the answer was marked, never less than it had
 * already earned. creditAfterLate of shared/attemptPolicy.mjs, for the two
 * synchronous graders that cannot await an ES module (functionsCommon.js,
 * classroomGradeRuntime.js); tests/platform/latePoints.test.mjs holds the
 * three equal. Read whatever the switch says: a stored grade does not move.
 */
const percent = (value) => Math.max(0, Math.min(100, Number.isFinite(Number(value)) ? Number(value) : 0));

const creditAfterLate = (credit, record) => (record?.latePoints && record.trackerStatusBeforeOverride === undefined
  ? Math.min(credit, Math.max(percent(record.latePoints.floor), credit * percent(record.latePoints.keeps)) / 100)
  : credit);

module.exports = { creditAfterLate };
