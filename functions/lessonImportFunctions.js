"use strict";

/**
 * CREATE FROM MY LESSON, FIRST SLICE (docs/plans/2026-12-17-platform-ai-proposal.md, F2 items 1, 4, 5).
 *
 *   startLessonImport          a teacher asks to upload one lesson PDF; answers a signed upload URL (10 minutes,
 *                              one object, the type and the size fixed by the signature) and the import's id
 *   discardLessonImport        the teacher deletes an import's file and content now
 *   purgeExpiredLessonImports  daily, once per district: deletes imports older than 30 days, file and record
 *
 * The first three call no AI model.
 *   draftAssignmentFromLesson  reads the uploaded PDF on the server, takes names out, asks the model (through
 *                              lib/lessonModelClient.js), checks the answer keys it can with the math engine,
 *                              and stores the draft on the import. It saves, publishes and assigns nothing. Behind
 *                              the same switch; reserves its largest cost first (lib/aiSpend.js).
 *
 * BEHIND `aiLessonImport` (functions/shared/districtServerFeatures.mjs), off for every district until the owner
 * turns it on in that district's record. startLessonImport checks, in order: who is calling (a teacher), the
 * district's switch (no read), the platform's kill switch (one read, fails closed). With the switch off nothing
 * is read or written. discardLessonImport and purgeExpiredLessonImports are NOT behind the switch, on purpose: a
 * district that turns the feature off must still be able to delete what it holds, by the teacher's hand and by the
 * schedule, so no file waits for a switch to come back on.
 *
 * Server-only collection: aiLessonImports (firestore.rules). Spend and its ledger: lib/aiSpend.js.
 */

const { getFirestore } = require("firebase-admin/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const logger = require("firebase-functions/logger");
const { withCallerDistrict, withEachDistrict } = require("./lib/districtRequest");
const { countRun } = require("./lib/scheduledRunRecord");
const { districtStampFor } = require("./lib/districtStamp");
const { requireTeacher, requireDistrictFeature } = require("./functionsCommon");
const { AiSpendError, assertAiAllowed } = require("./lib/aiSpend");
const importStore = require("./lib/lessonImportStore");
const { draftFromImport } = require("./lib/lessonDraftRun");
const { generate } = require("./lib/lessonModelClient");
const { ASSIGNMENT_AI_SECRETS } = require("./lib/config");
const { files } = require("./lib/lessonImportFiles");

let tenancyModule = null;
async function tenancy() {
  if (!tenancyModule) tenancyModule = await import("./shared/districtTenancy.mjs");
  return tenancyModule;
}
let policyModule = null;
async function policy() {
  if (!policyModule) policyModule = await import("./shared/aiLessonImportPolicy.mjs");
  return policyModule;
}

/** The store's and the spend helper's refusals become callable errors with their own code and words. */
const asCallableError = (error) => {
  if (error instanceof importStore.LessonImportError || error instanceof AiSpendError || error?.name === "LessonImportInputError" || error?.name === "AiSpendError") {
    return new HttpsError(error.code, error.message);
  }
  return error;
};
async function translated(run) {
  try {
    return await run();
  } catch (error) {
    throw asCallableError(error);
  }
}

exports.startLessonImport = onCall(withCallerDistrict("startLessonImport", async (request) => {
  const uid = await requireTeacher(request);
  await requireDistrictFeature("aiLessonImport", request.auth);
  const db = getFirestore();
  return translated(async () => {
    const { normalizeStartImportInput } = await policy();
    const input = normalizeStartImportInput(request.data);
    await assertAiAllowed(db);
    const district = (await tenancy()).requestDistrict(request.auth);
    const stamp = await districtStampFor(request.auth);
    return importStore.startImport({ db, stamp, files, district, uid, input, nowMs: Date.now() });
  });
}));

exports.draftAssignmentFromLesson = onCall({
  secrets: ASSIGNMENT_AI_SECRETS,
  timeoutSeconds: 540,
  memory: "1GiB",
  // One request at a time per instance: the PDF is read in a child process that may reach 384 MB, and two of those
  // beside the function itself would pass the 1 GiB the instance has.
  concurrency: 1,
}, withCallerDistrict("draftAssignmentFromLesson", async (request) => {
  const uid = await requireTeacher(request);
  await requireDistrictFeature("aiLessonImport", request.auth);
  const db = getFirestore();
  return translated(async () => {
    await assertAiAllowed(db);
    const district = (await tenancy()).requestDistrict(request.auth);
    const stamp = await districtStampFor(request.auth);
    return draftFromImport({ db, stamp, files, generate, district, uid, importId: request.data?.importId, nowMs: Date.now(), logger });
  });
}));

exports.discardLessonImport = onCall(withCallerDistrict("discardLessonImport", async (request) => {
  const uid = await requireTeacher(request);
  const db = getFirestore();
  return translated(async () => {
    const district = (await tenancy()).requestDistrict(request.auth);
    return importStore.discardImport({ db, files, district, uid, importId: request.data?.importId });
  });
}));

exports.purgeExpiredLessonImports = onSchedule({
  schedule: "17 3 * * *",
  timeZone: "America/Chicago",
  timeoutSeconds: 300,
  invoker: "private",
}, withEachDistrict("purgeExpiredLessonImports", undefined, async () => {
  const district = (await tenancy()).requestDistrict();
  const summary = await importStore.purgeExpiredImports({ db: getFirestore(), files, district, nowMs: Date.now(), logger });
  countRun(() => ({ ...summary }));
  logger.info("Lesson import retention sweep", { district, ...summary });
}));
