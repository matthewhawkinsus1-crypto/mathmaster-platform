/*
 * A TEST THAT WAS GIVEN BEFORE THE HOLD (functions/shared/heldSecureQuestions.mjs).
 *
 * A teacher can no longer give a Test whose questions are the ones stored in this repository, and a student can no longer start it.
 * A Test started earlier goes on: its students finish it, see their results and do their Corrections. A test of that later part needs such a Test.
 *
 * So while `give` runs (the teacher's step, or the student's start), this process reads stand-ins from the question bank: the same questions, each version with one more number
 * on it, which makes them new to the hold. After it, every item is issued from the questions as stored. The stand-ins are only in
 * this process, never in the emulator, which every integration file shares.
 */
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const FILES = readdirSync(new URL('../../../functions/seeds/secureAssessments/', import.meta.url)).filter((name) => name.endsWith('.json'));
export const publishedSecureFiles = () => FILES.map((name) => require(`../../../functions/seeds/secureAssessments/${name}`).documents);

const STAND_IN = 987654321;
export const withNewNumbers = (family) => ({
  ...family,
  variants: family.variants.map((variant, index) => ({ ...variant, stimulus: { ...variant.stimulus, standIn: STAND_IN + index } })),
});

/** The question bank answers with these questions, for this process only. Returns what takes them away. */
export const bankHolds = (db, families) => {
  const byId = new Map(families.map((family) => [family.id, family]));
  const { getAll } = db;
  db.getAll = async (...refs) => (await getAll.apply(db, refs)).map((snapshot) => (
    snapshot.ref.parent.id === 'pathQuestionBank' && byId.has(snapshot.id)
      ? { id: snapshot.id, exists: true, ref: snapshot.ref, data: () => structuredClone(byId.get(snapshot.id)) }
      : snapshot));
  return () => { db.getAll = getAll; };
};

export const givenBeforeTheHold = async (db, familyIds, give) => {
  const undo = bankHolds(db, publishedSecureFiles().flat().filter((family) => familyIds.includes(family.id)).map(withNewNumbers));
  try { return await give(); } finally { undo(); }
};
