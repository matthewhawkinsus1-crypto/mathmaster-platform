"use strict";

/**
 * A LESSON IMPORT'S RECORDS AND FILE: START, DISCARD, PURGE
 * (docs/plans/2026-12-17-platform-ai-proposal.md, F1 and F2 items 1, 4 and 5).
 *
 *   aiLessonImports/{importId}   server-only (firestore.rules refuses every browser read and write)
 *     district, teacherUid (no email), status, course, kind, note, file { path, contentType, maxBytes },
 *     createdAtMs, expiresAtMs (+30 days)
 *   Storage: lessonImports/{district}/{importId}/lesson.pdf, written only through the signed URL
 *   startLessonImport hands out; read only by the server.
 *
 * Nothing here calls an AI model; patch B's draft function reads the file and
 * writes the draft into the same record.
 *
 * Every function takes the database, the stamp and the file operations it uses,
 * so a test runs them with no network: `files.signUpload({ path, options })`
 * returns a URL; `files.deleteObject(path)` deletes one object (an absent
 * object is not an error).
 */

class LessonImportError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "LessonImportError";
    this.code = code;
  }
}
const NOT_FOUND = "That import was not found.";

let policyModule = null;
async function policy() {
  if (!policyModule) policyModule = await import("../shared/aiLessonImportPolicy.mjs");
  return policyModule;
}

const COLLECTION = "aiLessonImports";
// A teacher's open imports are found by their district and uid and the status is read from the
// records, so the query needs only equality filters (no composite index). The count is a soft limit, not a
// transaction: two starts at the very same moment can pass it by one, which bounds nothing that matters.
const OPEN_IMPORT_SCAN_LIMIT = 50;

async function openImportCount({ db, district, uid }) {
  const { LESSON_IMPORT_OPEN_STATUSES } = await policy();
  const snapshot = await db.collection(COLLECTION).where("district", "==", district).where("teacherUid", "==", uid).limit(OPEN_IMPORT_SCAN_LIMIT).get();
  return snapshot.docs.filter((doc) => LESSON_IMPORT_OPEN_STATUSES.includes(doc.data()?.status)).length;
}

/**
 * Starts an import: refuses a teacher who holds five already, signs one upload
 * URL (signing first: it has no side effect), then creates the record. Returns
 * what the browser needs and nothing else.
 */
async function startImport({ db, stamp, files, district, uid, input, nowMs }) {
  const policyRules = await policy();
  const { LESSON_IMPORT_LIMITS, importObjectPath, signedUploadOptions, importExpiryMs } = policyRules;
  if (await openImportCount({ db, district, uid }) >= LESSON_IMPORT_LIMITS.maxOpenImportsPerTeacher) {
    throw new LessonImportError("failed-precondition", "You already have five lesson imports open. Discard one first.");
  }
  const ref = db.collection(COLLECTION).doc();
  const path = importObjectPath(district, ref.id);
  const options = signedUploadOptions({ nowMs, contentType: input.contentType, maxBytes: LESSON_IMPORT_LIMITS.maxFileBytes });
  const uploadUrl = await files.signUpload({ path, options });
  const expiresAtMs = importExpiryMs(nowMs);
  await ref.create(stamp(ref, {
    district,
    teacherUid: uid,
    status: "created",
    course: input.course,
    kind: input.kind,
    note: input.note,
    file: { path, contentType: input.contentType, maxBytes: LESSON_IMPORT_LIMITS.maxFileBytes },
    createdAtMs: nowMs,
    expiresAtMs,
  }));
  return { importId: ref.id, uploadUrl, uploadExpiresAtMs: options.expires, expiresAtMs };
}

/**
 * Discards an import now: the file first (a failure leaves the record, so the
 * teacher can try again), then the record's content. Another teacher's, another
 * district's and a missing import answer the same not-found. Discarding twice is fine.
 */
async function discardImport({ db, files, district, uid, importId }) {
  const { isImportId } = await policy();
  if (!isImportId(importId)) throw new LessonImportError("invalid-argument", "Say which import to discard.");
  const ref = db.collection(COLLECTION).doc(importId);
  const snapshot = await ref.get();
  const record = snapshot.exists ? snapshot.data() || {} : null;
  if (!record || record.district !== district || record.teacherUid !== uid) throw new LessonImportError("not-found", NOT_FOUND);
  if (record.status === "discarded") return { discarded: true };
  if (record.file?.path) await files.deleteObject(record.file.path);
  // The record stays as a tombstone with none of the teacher's words in it; the purge removes it with the rest.
  await ref.set({
    district: record.district,
    teacherUid: record.teacherUid,
    status: "discarded",
    createdAtMs: record.createdAtMs,
    expiresAtMs: record.expiresAtMs,
    discardedAtMs: Date.now(),
  });
  return { discarded: true };
}

/**
 * Deletes one district's expired imports: the file, then the record. Only that
 * district's records are read. One record that fails is counted and does not
 * stop the rest. Returns the counts.
 */
async function purgeExpiredImports({ db, files, district, nowMs, pageSize = 200, maxPages = 25, logger = null }) {
  const summary = { purged: 0, failed: 0 };
  for (let page = 0; page < maxPages; page += 1) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collection(COLLECTION).where("district", "==", district).where("expiresAtMs", "<=", nowMs).orderBy("expiresAtMs").limit(pageSize).get();
    if (snapshot.empty) break;
    let removedThisPage = 0;
    for (const doc of snapshot.docs) {
      try {
        const path = doc.data()?.file?.path;
        // eslint-disable-next-line no-await-in-loop
        if (path) await files.deleteObject(path);
        // eslint-disable-next-line no-await-in-loop
        await doc.ref.delete();
        summary.purged += 1;
        removedThisPage += 1;
      } catch (error) {
        summary.failed += 1;
        logger?.warn?.("A lesson import could not be purged; it will be tried again tomorrow.", { importId: doc.id, message: String(error?.message ?? error).slice(0, 200) });
      }
    }
    if (snapshot.size < pageSize || removedThisPage === 0) break;
  }
  return summary;
}

module.exports = { LessonImportError, startImport, discardImport, purgeExpiredImports, openImportCount };
