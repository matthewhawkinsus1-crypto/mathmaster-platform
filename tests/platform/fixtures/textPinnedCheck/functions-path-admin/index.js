"use strict";
// A second codebase for tests/platform/textPinnedCheck.test.mjs: two administrator callables.
const onCall = (adminHandler) => adminHandler;
const authorization = () => ({ requireRootAdmin: async (request) => request });

exports.firstAdminCallable = onCall(async (request) => {
  await authorization().requireRootAdmin(request);
  return { done: "firstAdminCallable answered the administrator" };
});

exports.secondAdminCallable = onCall(async (request) => {
  await authorization().requireRootAdmin(request);
  return { done: "secondAdminCallable answered the administrator" };
});
