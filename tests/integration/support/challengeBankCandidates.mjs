/*
 * THE BANK QUESTIONS A LIVE CHALLENGE TEST SEEDS ARE ONES THE SERVER CAN FIND
 * (liveChallengeLifecycle.test.mjs).
 *
 * The lifecycle test took the first three seed questions that were "Algebra I"
 * and reading a question with no course as Algebra I. The seed files are read
 * in name order, the first is the ACT bank, and its questions carry no
 * `courseId`. The server looks a mixed Algebra I game's questions up by
 * `where('courseId', '==', 'algebra1')` (functions/liveChallengeFunctions.js,
 * loadChallengeCandidates), and a document without the field never matches.
 * So the test seeded three questions the server could not see, and run alone
 * six of its ten tests failed: "The secure Algebra I bank needs at least 3
 * usable questions before a Live Challenge can start."
 *
 * CI was green because `npm run test:challenge-finish` runs every file in
 * tests/integration against one emulator, and other files seed Algebra I
 * questions into the same bank.
 *
 * So a candidate must carry the course itself, as the server's query needs.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** Whether the server's lookup for `courseId` would return this stored question. */
export const serverFindsForCourse = (item, courseId) => Boolean(item) && item.courseId === courseId && item.active !== false;

/**
 * Whether Firestore stores the value as it is: it refuses an array directly
 * inside an array, which some seed questions hold (a table's rows) and the
 * bank's real import rewrites. A test that stores a seed question unchanged
 * must pick one that needs no rewriting.
 */
export const storesUnchanged = (value, insideArray = false) => {
  if (Array.isArray(value)) return !insideArray && value.every((entry) => storesUnchanged(entry, true));
  if (value && typeof value === 'object') return Object.values(value).every((entry) => storesUnchanged(entry, false));
  return value !== undefined;
};

/** Every question of every seed file, in file-name order. */
export const seedBankItems = (repo) => readdirSync(path.join(repo, 'functions/seeds/pathQuestionBank'))
  .filter((name) => name.endsWith('.json'))
  .sort()
  .flatMap((file) => {
    const parsed = JSON.parse(readFileSync(path.join(repo, 'functions/seeds/pathQuestionBank', file), 'utf8'));
    return Array.isArray(parsed) ? parsed : (parsed.documents || []);
  });

/**
 * The first `count` seed questions a mixed game of `courseId` can use: found
 * by the server's lookup, stored as they are, eligible for a live round, and
 * issuable.
 */
export const pickChallengeCandidates = async ({ items, mathPath, challenge, courseId = 'algebra1', count = 3 }) => {
  const picked = [];
  for (const item of items) {
    if (picked.length >= count) break;
    if (!serverFindsForCourse(item, courseId)) continue;
    if (!storesUnchanged(item)) continue;
    // eslint-disable-next-line no-await-in-loop
    const instantiated = await mathPath.instantiateQuestion(item, `lifecycle-probe|${item.id}`);
    if (!instantiated?.question || !challenge.liveChallengeEligible(instantiated.question)) continue;
    // eslint-disable-next-line no-await-in-loop
    const plan = await mathPath.buildIssuePlan(instantiated.question);
    if (plan.issuable) picked.push(item);
  }
  return picked;
};
