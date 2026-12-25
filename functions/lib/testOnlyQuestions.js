"use strict";

const { isDeepStrictEqual } = require("node:util");
const { compilePathRecordForStorage } = require("./pathFirestoreShape");

/*
 * SECURE TEST QUESTIONS STAY OUT OF PRACTICE AND LIVE GAMES.
 *
 * Secure Tests, My Math Path and Live Challenge read one question bank. A
 * document authored for a secure Test says so in `activityRole`. Every reader
 * that hands a bank question to a student for practice or a game asks here
 * first. The Test Cycle (issuing a Test, its retest, its Corrections) reads the
 * bank by the ids its own blueprint names and does not come through here.
 */

/**
 * Where a secure Test's questions are kept. No client reads or writes it
 * (firestore.rules). A Test asks here first and the bank second
 * (resolveBlueprintFamilies), so a question imported here is the one it gives.
 */
const SECURE_TEST_QUESTIONS = "secureTestQuestions";

/** Is this bank document authored for a secure Test? A document with no role is practice, as before. */
const isTestOnlyQuestion = (question) => String(question?.activityRole ?? "").trim().toLowerCase() === "test";

/**
 * How many of a skill's questions My Math Path looks at: all of them. A skill
 * holds its course's few and many for the ACT, SAT, ASVAB and TSIA2, in the
 * order of their ids. With 40, one exam could fill the window alone, and a
 * student was told the skill had nothing to practise. The largest skill of the
 * bundled bank holds 102 (tests/platform/wholeSkillIsRead.test.mjs).
 */
const PRACTICE_BANK_WINDOW = 200;

/**
 * Up to `size` bank documents of `query` that practice may use, in document-id
 * order. A plain limit counts Test documents too, so a skill with many of them
 * would push its practice questions out of the window. With none on the skill
 * this is the same single read of `size` documents as a plain limit.
 */
async function practiceBankWindow(query, size) {
  const kept = [];
  let page = await query.limit(size).get();
  for (;;) {
    const practice = page.docs.filter((snapshot) => !isTestOnlyQuestion(snapshot.data()));
    kept.push(...practice);
    const skipped = page.docs.length - practice.length;
    if (!skipped || kept.length >= size) return kept.slice(0, size);
    // eslint-disable-next-line no-await-in-loop
    page = await query.startAfter(page.docs[page.docs.length - 1]).limit(size - kept.length).get();
  }
}

/** The collection a question belongs in. */
const collectionForQuestion = (question) => (isTestOnlyQuestion(question) ? SECURE_TEST_QUESTIONS : "pathQuestionBank");

/** What an import adds to a question. Everything else in a stored document is the question. */
const ADDED_BY_IMPORT = Object.freeze(["seededAt", "seededBy"]);

/**
 * Is this stored document the bundled question, whole? Any difference (its
 * marking, its hints, a withdrawal) means the bank has the only copy of it.
 */
const isBundledCopy = (stored, bundled) => {
  const { document } = compilePathRecordForStorage(bundled);
  if (!document) return false;
  const content = ({ id: _id, ...fields }) => Object.fromEntries(Object.entries(fields).filter(([key]) => !ADDED_BY_IMPORT.includes(key)));
  return isDeepStrictEqual(content(stored), content({ ...document, active: document.active !== false }));
};

module.exports = { PRACTICE_BANK_WINDOW, SECURE_TEST_QUESTIONS, collectionForQuestion, isBundledCopy, isTestOnlyQuestion, practiceBankWindow };
