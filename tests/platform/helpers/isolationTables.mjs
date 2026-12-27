// THE TWO CHECKED-IN ISOLATION TABLES, READ AS DECISIONS (no emulator).
//
// tests/rules/districtIsolationMatrix.expected.json is what firestore.rules
// decide with the district switch absent or off, and
// districtIsolationMatrix.enforced.expected.json what they decide with it on:
// every cell measured in the Firestore emulator, and held equal to the rules
// by tests/rules/districtIsolationMatrix*.test.mjs (npm run test:rules). A
// platform test that asks who may read or write a collection asks it here,
// of the measured decision, instead of pinning the wording of an `allow`.
import { readFileSync } from 'node:fs';

const load = (file) => JSON.parse(readFileSync(new URL(`../../rules/${file}`, import.meta.url), 'utf8'));

export const ISOLATION_TABLES = Object.freeze({
  today: load('districtIsolationMatrix.expected.json'),
  enforced: load('districtIsolationMatrix.enforced.expected.json'),
});

/** One measured decision: 'allowed', 'refused' or 'allowedWithoutTheRecord'. Throws on a cell the table does not have. */
export const decision = (table, path, op, kind, column = 'districtA') => {
  const outcome = table.collections[path]?.[op]?.[kind]?.[column];
  if (outcome === undefined) throw new Error(`the isolation table has no cell ${path} ${op} ${kind} ${column}`);
  return outcome;
};

/** Every column a kind of person has for one collection and operation, with its decision. */
export const decisionsOf = (table, path, op, kind) => Object.entries(table.collections[path]?.[op]?.[kind] ?? {});
