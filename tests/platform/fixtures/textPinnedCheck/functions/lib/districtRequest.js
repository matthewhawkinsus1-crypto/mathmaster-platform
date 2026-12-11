"use strict";
// A stand-in for functions/lib/districtRequest.js: the shape of the wrapper only.
const withCallerDistrict = (name, handler) => async (request) => handler(request);
const withRecordDistrict = (name, handler) => async (event) => handler(event);
module.exports = { withCallerDistrict, withRecordDistrict };
