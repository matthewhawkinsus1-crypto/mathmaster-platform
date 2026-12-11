"use strict";

/**
 * THE SWITCH FOR RECORDING ACTIVE TIME ON MY MATH PATH (F7; the owner,
 * 2026-12-11). OFF AS SHIPPED: submitPathResponse then writes nothing new.
 * On, each answer adds bounded active seconds to its Path session
 * (functions/shared/pathActiveTime.mjs says what is counted and the bound).
 * Turning it on is a change here, reviewed and deployed with a release, as
 * OUTSIDE_ID_SWITCHES (functions/lib/outsideIdStore.js) and DISTRICT_TENANCY
 * (functions/shared/districtTenancy.mjs) are. Nothing turns it on at run time.
 */
const PATH_ACTIVE_TIME_SWITCHES = Object.freeze({
  record: false,
});

let switches = PATH_ACTIVE_TIME_SWITCHES;

/** Tests only: stand in other switch values; returns the function that puts them back. */
function standInPathActiveTimeSwitchesForTest(values) {
  const before = switches;
  switches = Object.freeze({ ...PATH_ACTIVE_TIME_SWITCHES, ...values });
  return () => {
    switches = before;
  };
}

const recordingPathActiveTime = () => switches.record === true;

module.exports = { PATH_ACTIVE_TIME_SWITCHES, recordingPathActiveTime, standInPathActiveTimeSwitchesForTest };
