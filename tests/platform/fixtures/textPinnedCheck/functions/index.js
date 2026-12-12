"use strict";
// A small backend for tests/platform/textPinnedCheck.test.mjs: one function
// written plainly, one wrapped by the district request wrapper, one after it,
// and a trigger kept in a const (not exported here), also wrapped.
const { withCallerDistrict, withRecordDistrict } = require("./lib/districtRequest");
const onCall = (handler) => handler;
const onDocumentWritten = (path, handler) => handler;
const requireTeacher = async (request) => request;
const requireRootAdmin = async (request) => request;

exports.plainOne = onCall(async (request) => {
  const caller = await requireTeacher(request);
  return { done: "plainOne finished its work for the caller", caller };
});

exports.wrappedOne = onCall(withCallerDistrict("wrappedOne", async (request) => {
  await requireTeacher(request);
  return { done: "wrappedOne finished its work for the caller" };
}));

exports.nextOne = onCall(async (request) => {
  await requireRootAdmin(request);
  return { done: "nextOne finished its work for the caller, as root" };
});

// The trigger's work.
const triggerOne = onDocumentWritten("records/{id}", withRecordDistrict("triggerOne", async (_event) => {
  // An apostrophe in a comment inside the handler (it's here on purpose) must not end it early, nor a comma, here.
  return { done: "triggerOne finished its work for the record" };
}));

module.exports.triggers = { triggerOne };

// Shared with the browser, which keeps a copy (src/clientCopy.js).
const SHARED_LIMITS = Object.freeze({ maxStudents: 40, maxClasses: 8 });
// The callables a connector may name, by their quoted names.
const CONNECTOR_CALLABLES = Object.freeze(['wrappedOne', 'plainOne']);
module.exports.lists = { SHARED_LIMITS, CONNECTOR_CALLABLES };
