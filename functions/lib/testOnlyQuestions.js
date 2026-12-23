"use strict";

/*
 * SECURE TEST QUESTIONS STAY OUT OF PRACTICE AND LIVE GAMES.
 *
 * Secure Tests, My Math Path and Live Challenge read one question bank. A
 * document authored for a secure Test says so in `activityRole`. Every reader
 * that hands a bank question to a student for practice or a game asks here
 * first. The Test Cycle (issuing a Test, its retest, its Corrections) reads the
 * bank by the ids its own blueprint names and does not come through here.
 */

/** Is this bank document authored for a secure Test? A document with no role is practice, as before. */
const isTestOnlyQuestion = (question) => String(question?.activityRole ?? "").trim().toLowerCase() === "test";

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

module.exports = { isTestOnlyQuestion, practiceBankWindow };
