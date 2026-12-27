"use strict";

/**
 * MAKING A DRAFT FROM AN UPLOADED LESSON (docs/plans/2026-12-17-platform-ai-proposal.md, A2; the one pass, on the server).
 *
 * In this order, and a refusal at any step stops there:
 *   1. the import is the caller's (else not-found, the same for a missing one, another teacher's and another district's);
 *   2. it is in a state that can be drafted (not already drafting or drafted), and the teacher is under the weekly limit;
 *   3. the uploaded object exists and its size is within the limit, asked BEFORE the file is downloaded;
 *   4. the import is claimed (drafting) in one transaction, so two calls cannot both draft it;
 *   5. the PDF is read on the server (page and size limits before any parsing; no text layer is refused);
 *   6. names, emails and ID numbers are taken out of the text by code;
 *   7. the largest possible cost is RESERVED (and noted on the import, so a draft whose process dies can be given it back) against the district's month (a budget that does not fit refuses; nothing is sent);
 *   8. the model is asked through the injected client, the math engine checks the keys of the two actions it checks,
 *      and a question whose key it found wrong goes back to the model with the exact failure, at most twice;
 *   9. the reservation is settled to the real cost, one ledger line is written, and the draft is stored on the import.
 * Whatever goes wrong after 7, the reservation is settled (to what was really spent) and the import is marked failed
 * with a code and no text. Nothing here saves, publishes or assigns an assignment.
 */

const { LessonImportError } = require("./lessonImportStore");
const { readLessonPdfText, LessonPdfError } = require("./lessonPdfText");
const { reserveAiSpend, settleAiSpend, readMonthlyBudgetMicros } = require("./aiSpend");
const { AI_PROVIDERS, aiProviderFor } = require("./aiProvider");
const { anthropicReserveMicros } = require("./anthropicModel");

const COLLECTION = "aiLessonImports";
const DRAFTABLE = ["created", "uploaded", "failed"];
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const SCAN_LIMIT = 100;
const MAX_STORED_DRAFT_CHARS = 700000;

let policyModule = null;
let draftModule = null;
let redactionModule = null;
async function load() {
  if (!policyModule) policyModule = await import("../shared/aiLessonImportPolicy.mjs");
  if (!draftModule) draftModule = await import("../shared/lessonDraft.mjs");
  if (!redactionModule) redactionModule = await import("../shared/lessonRedaction.mjs");
  return { policy: policyModule, draft: draftModule, redaction: redactionModule };
}

const PDF_REFUSAL_CODES = { "too-large": "invalid-argument", "not-a-pdf": "invalid-argument", "too-many-pages": "invalid-argument", "no-text-layer": "failed-precondition", unreadable: "invalid-argument", "too-slow": "deadline-exceeded" };

async function draftFromImport({ db, stamp, files, generate, readPdf = readLessonPdfText, district, uid, importId, nowMs = Date.now(), logger = null }) {
  const { policy, draft, redaction } = await load();
  if (!policy.isImportId(importId)) throw new LessonImportError("invalid-argument", "Say which import to draft.");
  const ref = db.collection(COLLECTION).doc(importId);
  const first = await ref.get();
  const record = first.exists ? first.data() || {} : null;
  if (!record || record.district !== district || record.teacherUid !== uid || record.status === "discarded") throw new LessonImportError("not-found", "That import was not found.");
  // A claim older than the function can run is a process that died (out of memory, or killed at its limit): it may be taken again.
  const staleClaim = (data) => data?.status === "drafting" && !(Number(data.draftingAtMs) > nowMs - policy.LESSON_DRAFT_LIMITS.claimStaleMs);
  if (record.status === "drafting" && !staleClaim(record)) throw new LessonImportError("failed-precondition", "That import is already being drafted.");
  if (record.status === "drafted") throw new LessonImportError("failed-precondition", "That import already has a draft. Discard it to start again.");
  if (!DRAFTABLE.includes(record.status) && !staleClaim(record)) throw new LessonImportError("failed-precondition", "That import cannot be drafted.");

  const mine = await db.collection(COLLECTION).where("district", "==", district).where("teacherUid", "==", uid).limit(SCAN_LIMIT).get();
  const thisWeek = mine.docs.filter((doc) => Number(doc.data()?.draftedAtMs) >= nowMs - WEEK_MS).length;
  if (thisWeek >= policy.LESSON_DRAFT_LIMITS.maxDraftsPerTeacherPerWeek) {
    throw new LessonImportError("resource-exhausted", `You have made ${policy.LESSON_DRAFT_LIMITS.maxDraftsPerTeacherPerWeek} drafts this week, the most allowed. Try again next week.`);
  }

  const objectPath = record.file?.path;
  const info = objectPath ? await files.objectInfo(objectPath) : null;
  if (!info) throw new LessonImportError("failed-precondition", "The lesson file has not been uploaded yet.");
  if (info.size > policy.LESSON_IMPORT_LIMITS.maxFileBytes) throw new LessonImportError("invalid-argument", "That file is larger than 10 MB.");

  // Claim it: one transaction, so two calls at once cannot both draft the same import.
  await db.runTransaction(async (transaction) => {
    const fresh = await transaction.get(ref);
    const status = fresh.exists ? fresh.data()?.status : null;
    if (!DRAFTABLE.includes(status) && !staleClaim(fresh.data())) throw new LessonImportError("failed-precondition", status === "drafted" ? "That import already has a draft. Discard it to start again." : "That import is already being drafted.");
    transaction.set(ref, stamp(ref, { ...fresh.data(), status: "drafting", draftingAtMs: nowMs, reservation: null }, { stored: fresh }));
  });
  // The dead process may have held a reservation (it is recorded on the import once made): give it back, settled to nothing.
  if (record.status === "drafting" && record.reservation?.ledgerId) {
    try {
      await settleAiSpend({ db, stamp, reservation: record.reservation, actualMicros: 0, outcome: "abandoned", tier: "large" });
    } catch (error) {
      logger?.warn?.("A dead draft's reservation could not be released.", { importId, message: String(error?.message ?? error).slice(0, 200) });
    }
  }
  const revert = (extra = {}) => ref.set(stamp(ref, { ...record, ...extra }, { stored: first }));

  let reservation = null;
  let spent = { tokensIn: 0, tokensOut: 0, tokensCached: 0, costMicros: 0, model: null, calls: 0 };
  try {
    let pdf;
    try {
      pdf = await readPdf(await files.readObject(objectPath));
    } catch (error) {
      if (error instanceof LessonPdfError) {
        const refusal = new LessonImportError(PDF_REFUSAL_CODES[error.code] || "invalid-argument", error.message);
        refusal.pdfCode = error.code;
        throw refusal;
      }
      throw error;
    }
    const redactionCounts = {};
    const pages = pdf.pages.map(({ page, text }) => {
      const cleaned = redaction.redactLessonText(text);
      Object.entries(cleaned.counts).forEach(([name, count]) => { redactionCounts[name] = (redactionCounts[name] || 0) + count; });
      return { page, text: cleaned.text };
    });
    const firstRequest = draft.buildLessonDraftRequest({ pages, course: record.course, kind: record.kind, note: record.note });
    // Which company answers, asked once: every round of one draft goes to the same one.
    const provider = await aiProviderFor(db);
    const reserveMicros = provider === AI_PROVIDERS.ANTHROPIC
      ? anthropicReserveMicros({ characters: firstRequest.instructions.length + firstRequest.user.length + JSON.stringify(firstRequest.schema).length, maxOutputTokens: firstRequest.maxOutputTokens, requests: 1 + policy.LESSON_DRAFT_LIMITS.maxRepairRounds })
      : policy.estimateDraftReserveMicros({ inputChars: firstRequest.user.length });
    // A budget the reservation cannot fit refuses here, before anything is sent. (Reading the budget first lets a district whose
    // document is malformed be refused as unavailable before the file is parsed twice.)
    await readMonthlyBudgetMicros(db, district);
    reservation = await reserveAiSpend({ db, stamp, district, uid, part: "import", maxMicros: reserveMicros, nowMs });
    await ref.set(stamp(ref, { ...record, status: "drafting", draftingAtMs: nowMs, reservation }, { stored: first }));

    let request = firstRequest;
    let questions = null;
    let rounds = 0;
    for (let round = 0; round <= policy.LESSON_DRAFT_LIMITS.maxRepairRounds; round += 1) {
      rounds = round + 1;
      // eslint-disable-next-line no-await-in-loop
      const answer = await generate({ request, provider }).catch((error) => {
        // An answer that was cut off or refused was still paid for.
        spent.calls += 1;
        spent.tokensIn += Number(error?.details?.costMicros && error.details.inputTokens) || 0;
        spent.tokensOut += Number(error?.details?.costMicros && error.details.outputTokens) || 0;
        spent.costMicros += Number(error?.details?.costMicros) || 0;
        throw error;
      });
      spent.calls += 1;
      spent.tokensIn += Number(answer.tokensIn) || 0;
      spent.tokensOut += Number(answer.tokensOut) || 0;
      spent.tokensCached += Number(answer.tokensCached) || 0;
      spent.costMicros += answer.costMicros ?? policy.costMicrosOf(answer);
      spent.model = answer.model || spent.model;
      const read = draft.readModelDraft(answer.text, { pageCount: pdf.pageCount });
      if (!read.ok) {
        if (round === policy.LESSON_DRAFT_LIMITS.maxRepairRounds) throw new LessonImportError("internal", "The AI's answer could not be used. Nothing was saved. Try again.");
        request = { ...firstRequest, user: `${firstRequest.user}\nYour last answer could not be used: ${read.problem} Answer again in the required shape.` };
        continue;
      }
      questions = read.questions;
      const failures = draft.failuresOf(questions);
      if (!failures.length || round === policy.LESSON_DRAFT_LIMITS.maxRepairRounds) break;
      request = draft.buildLessonDraftRequest({ pages, course: record.course, kind: record.kind, note: record.note, failures });
    }
    const assembled = draft.assembleDraft({ questions });
    const stored = {
      version: draft.LESSON_DRAFT_INSTRUCTIONS_VERSION, pageCount: pdf.pageCount, rounds, model: spent.model,
      counts: assembled.counts, rows: assembled.rows, redaction: redactionCounts,
    };
    if (JSON.stringify(stored).length > MAX_STORED_DRAFT_CHARS) throw new LessonImportError("internal", "The draft was too large to keep. Nothing was saved.");
    await settleAiSpend({ db, stamp, reservation, actualMicros: Math.min(spent.costMicros, Number.MAX_SAFE_INTEGER), outcome: "ok", tier: "large", tokensIn: spent.tokensIn, tokensOut: spent.tokensOut, tokensCached: spent.tokensCached });
    reservation = null;
    await ref.set(stamp(ref, { ...record, status: "drafted", draft: stored, draftedAtMs: nowMs }, { stored: first }));
    return { importId, status: "drafted", pageCount: pdf.pageCount, rounds, counts: assembled.counts, rows: assembled.rows };
  } catch (error) {
    if (reservation) {
      try {
        await settleAiSpend({ db, stamp, reservation, actualMicros: spent.costMicros, outcome: "failed", tier: "large", tokensIn: spent.tokensIn, tokensOut: spent.tokensOut, tokensCached: spent.tokensCached });
      } catch (settleError) {
        logger?.error?.("A draft's spend could not be settled.", { importId, message: String(settleError?.message ?? settleError).slice(0, 200) });
      }
    }
    const code = error instanceof LessonImportError || error?.name === "AiSpendError" ? error.code : "internal";
    // A budget that did not fit, or a read that failed closed, sent nothing: the import goes back to what it was so the teacher
    // can try again. Any other failure marks it failed, with a code and no text.
    const sentNothing = error?.name === "AiSpendError" && !spent.calls;
    await revert(sentNothing ? {} : { status: "failed", failureCode: String(error?.pdfCode || code).slice(0, 40) });
    // A provider's or a library's own error never reaches the teacher: its words may carry a request, a key or a path.
    if (error instanceof LessonImportError || error?.name === "AiSpendError") throw error;
    logger?.error?.("A lesson draft failed.", { importId, name: String(error?.name || "Error").slice(0, 60), code: String(error?.code || "").slice(0, 60) });
    throw new LessonImportError("internal", "The AI could not draft this lesson. Nothing was saved. Try again.");
  }
}

module.exports = { draftFromImport };
