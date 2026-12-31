"use strict";

/**
 * ASKING THE BUILT-IN AI FOR A LIST OF SETTING CHANGES
 * (shared/teachingSettingsProposal.mjs says what is sent, accepted and shown;
 * docs/plans/teacher-settings-design.md, part 5).
 *
 * IT SAVES NO SETTING. It answers a list, and the teacher's press of the
 * button is a separate call (`teachingSettings`, action `saveProposed`).
 *
 * In this order, and a refusal at any step sends nothing:
 *   1. the words are there, and not too many;
 *   2. the platform allows AI (the kill switch), and Anthropic is the company
 *      that answers. No other company is asked: these are new requests, and the
 *      owner chose one (AI-13);
 *   3. the caller's own classes, still going, in their own district, and the
 *      names of the students in them: words that hold one are not sent;
 *   4. the day's limit, then the most it can cost is reserved against the month.
 * Afterwards the spend is settled and the request counted. The words are not
 * stored and not logged.
 */

const logger = require("firebase-functions/logger");
const { AiSpendError, assertAiAllowed, reserveAiSpend } = require("./aiSpend");
const { AI_PROVIDERS, aiProviderFor } = require("./aiProvider");
const { anthropicReserveMicros, requestAnthropic } = require("./anthropicModel");
const { settleAssignmentAiSpend } = require("./assignmentAiMeter");
const config = require("./config");

const USAGE = "assignmentAiUsage";
const NOT_NOW = "The AI could not answer just now. Nothing was changed. Try again in a minute, or change the settings below.";

/** The caller's classes that are still going, in this request's district. One that names no district is theirs. */
async function ownClasses(db, email, district) {
  const { storedDistrictOf } = await import("../shared/districtTenancy.mjs");
  const found = await db.collection("classes").where("teacherOfRecord", "==", email).get();
  return found.docs.filter((entry) => entry.data()?.status !== "archived" && [undefined, district].includes(storedDistrictOf(entry)))
    .map((entry) => ({ classId: entry.id, name: String(entry.data().name || entry.data().period || "").trim(), course: String(entry.data().course || "").trim() }));
}

async function studentNames(db, classIds) {
  const { studentsOfClassFilter } = await import("../shared/rosterMembership.mjs");
  const rosters = await Promise.all(classIds.map((id) => db.collection("grades").where(...studentsOfClassFilter(id)).select("firstName", "lastName", "displayName").get()));
  return rosters.flatMap((roster) => roster.docs.flatMap((entry) => { const { firstName, lastName, displayName } = entry.data() || {}; return [firstName, lastName, displayName].filter(Boolean); }));
}

const dayKey = (nowMs) => new Date(nowMs).toISOString().slice(0, 10);
const askedToday = (snapshot, nowMs) => {
  const data = snapshot.exists ? snapshot.data() || {} : {};
  return data.settingsDayKey === dayKey(nowMs) ? Math.max(0, Number(data.settingsDayCount) || 0) : 0;
};
async function countRequest({ db, stamp, uid, nowMs }) {
  const ref = db.collection(USAGE).doc(uid);
  try {
    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      transaction.set(ref, stamp(ref, { settingsDayKey: dayKey(nowMs), settingsDayCount: askedToday(snapshot, nowMs) + 1 }, { stored: snapshot }), { merge: true });
    });
  } catch (error) {
    logger.warn("A settings request could not be counted", { message: String(error?.message ?? error).slice(0, 200) });
  }
}

async function proposeTeachingSettings({ db, stamp, district, uid, email, words, nowMs = Date.now(), ask = requestAnthropic, readKey = config.readAnthropicApiKey }) {
  const { PROPOSAL_LIMITS, buildProposalRequest, readProposal, wordsProblem } = await import("../shared/teachingSettingsProposal.mjs");
  const { TEACHING_SETTINGS_CLASS_LIMIT, openTeachingSettings } = await import("../shared/teachingSettingsStore.mjs");
  const refuseWords = (names) => { const problem = wordsProblem(words, names); if (problem) throw new AiSpendError("invalid-argument", problem); };
  refuseWords([]);
  await assertAiAllowed(db);
  if (await aiProviderFor(db) !== AI_PROVIDERS.ANTHROPIC) throw new AiSpendError("failed-precondition", "MathMaster's AI cannot change settings yet. Nothing was sent. Change them below.");

  const classes = (await ownClasses(db, email, district)).slice(0, TEACHING_SETTINGS_CLASS_LIMIT);
  const names = await studentNames(db, classes.map(({ classId }) => classId));
  refuseWords(names);
  const used = askedToday(await db.collection(USAGE).doc(uid).get(), nowMs);
  if (used >= PROPOSAL_LIMITS.perDay) throw new AiSpendError("resource-exhausted", "You have asked the AI as often as one day allows. Nothing was sent. Change the settings below, or ask again tomorrow.");

  const stored = await openTeachingSettings(db, { classIds: classes.map(({ classId }) => classId), teacher: { email } });
  const mine = classes.filter(({ classId }) => stored.classes[classId]).map((entry) => ({ ...entry, values: stored.classes[entry.classId].values }));
  const request = buildProposalRequest({ words, classes: mine, teacherValues: stored.teacher.values, names });
  const spend = await reserveAiSpend({
    db, stamp, district, uid, part: "settings", nowMs, enforce: "always",
    maxMicros: anthropicReserveMicros({ characters: request.instructions.length + request.user.length + JSON.stringify(request.schema).length, maxOutputTokens: request.maxOutputTokens }),
  });
  let answer;
  try {
    answer = await ask({
      apiKey: readKey(), system: request.instructions, user: request.user, schema: request.schema,
      effort: "low", mode: "settings", maxOutputTokens: request.maxOutputTokens, timeoutMs: PROPOSAL_LIMITS.timeoutMs,
    });
  } catch (error) {
    const costMicros = Number.isSafeInteger(error?.details?.costMicros) ? error.details.costMicros : 0;
    await settleAssignmentAiSpend({ db, stamp, spend, usage: error?.details, model: null, outcome: "failed", costMicros });
    if (costMicros) await countRequest({ db, stamp, uid, nowMs });
    // The provider's own words never reach a teacher, and no words of theirs reach the log.
    logger.error("A settings request to the AI failed", { code: String(error?.code || "").slice(0, 60), httpStatus: error?.status || null });
    throw new AiSpendError("unavailable", NOT_NOW);
  }
  await settleAssignmentAiSpend({ db, stamp, spend, usage: answer.usage, model: answer.model, outcome: "ok", costMicros: answer.costMicros });
  await countRequest({ db, stamp, uid, nowMs });
  const proposal = readProposal(answer.text, { classes: mine });
  if (!proposal) throw new AiSpendError("unavailable", "The AI’s answer could not be used. Nothing was changed. Say it another way, or change the settings below.");
  return proposal;
}

module.exports = { proposeTeachingSettings };
