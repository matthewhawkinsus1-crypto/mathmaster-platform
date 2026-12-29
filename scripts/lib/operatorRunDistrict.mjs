/*
 * THE DISTRICT AN OPERATOR'S RUN IS FOR (--district <id>).
 *
 * Three tools make one pass over the whole project and write one adminAuditLog entry for it:
 * scripts/apply-upward-regrade.mjs, scripts/migrate-integrity-override-notes.mjs and
 * scripts/student-identity-repair.mjs. With one district that pass is that district's. Once a second is known it
 * would cross districts, and its entry would belong to neither.
 *
 *   --district <id>   the run is for that district: only its students' roster rows (grades/{id}) are planned and
 *                     written, and the run's entry carries it.
 *   left out          as before, while one district is known and no other district has a record of any status.
 *                     Else the run is refused, before any student's record is read.
 *
 * TWO RULES, ON PURPOSE. Whose a roster row that names no district is follows the server's own rule
 * (functions/lib/oneKnownDistrict.js onlyKnownDistrict): the one known district's while the program's list and the
 * records marked active (valid or not) come to one, and nobody's after: a run for a district leaves it alone then,
 * and counts it apart. Whether a pass over the whole project may run is stricter: a record for another district,
 * still being set up, suspended or ended, has students' rows too, so a run that names none is refused from the
 * moment any such record exists.
 */
import { createRequire } from 'node:module';
import * as tenancy from '../../functions/shared/districtTenancy.mjs';

const { DISTRICT_FIELD, storedDistrictOf } = tenancy;
const functionsRequire = createRequire(new URL('../../functions/package.json', import.meta.url));

export const DISTRICT_USAGE = `  --district <id>   the district the run is for: only its students are planned and written, and the
                    run's audit entry carries it. Left out, the run is as before while one district
                    is known; once another district has a record it is required.`;

/** The value typed after --district: an id's shape, or refused before anything is read. */
export const typedRunDistrict = (value) => {
  const id = String(value ?? '').trim();
  if (!/^[a-z0-9][a-z0-9-]{1,62}$/.test(id)) throw new Error(`--district ${value} is not a district id (lowercase letters, digits and dashes). Nothing has been read.`);
  return id;
};

/**
 * What is known, from `db`: `{ only, known, recorded }`. `known`: the program's list and every record marked active,
 * a record that is not valid included. `recorded`: the id of every district record, whatever its status. A failed
 * read throws.
 */
export const readKnownDistricts = async (db) => {
  const { onlyKnownDistrict, programDistrictIds } = functionsRequire('./lib/oneKnownDistrict.js');
  const { DISTRICT_RECORDS_COLLECTION, districtRecordsFor } = functionsRequire('./lib/districtRecords.js');
  const records = districtRecordsFor(db, { ttlMs: 60_000 });
  const only = await onlyKnownDistrict(tenancy, 'The district records could not be read.', records);
  const marked = [...await records.listActiveDistrictIds(), ...(await records.listDistrictRecordProblems()).map(({ id }) => id)];
  const known = [...new Set([...await programDistrictIds(), ...marked])];
  const recorded = (await db.collection(DISTRICT_RECORDS_COLLECTION).select().get()).docs.map((entry) => entry.id);
  return { only, known, recorded };
};

/**
 * Settle the run's district before any student's record is read. Answers `{ district, only }`: `district` is the
 * one named, or null for a run as before; `only` is the one known district, or null once a second is known.
 */
export const settleRunDistrict = async ({ named = null, db, read = readKnownDistricts } = {}) => {
  let found;
  try {
    found = await read(db);
  } catch (error) {
    throw new Error(`The district records could not be read (${String(error?.message ?? error).slice(0, 200)}), so the run's district could not be settled. No student's record has been read.`);
  }
  const { only = null, known = [], recorded = [] } = found || {};
  if (named) {
    if (!known.includes(named)) throw new Error(`--district ${named} is not a district MathMaster knows (its own list, or a record marked active). No student's record has been read.`);
    return { district: named, only };
  }
  const others = recorded.filter((id) => id !== only);
  if (only && !others.length) return { district: null, only };
  throw new Error(only
    ? `--district <id> is required now that another district has a record (${others.slice(0, 5).join(', ')}), whatever its status: a run for no district would cross them. No student's record has been read.`
    : '--district <id> is required now that more than one district is known: a run for no district would cross them. No student\'s record has been read.');
};

/** Whether a stored roster row is the run's to plan and write. A run as before: every row. */
export const isOfRun = (run, stored) => {
  if (!run?.district) return true;
  const theirs = storedDistrictOf(stored);
  return theirs === undefined ? run.only === run.district : theirs === run.district;
};

/** Whose a row the run leaves is, for its count: 'none' when it names no district, else 'another'. */
export const leftAs = (stored) => (storedDistrictOf(stored) === undefined ? 'none' : 'another');

/**
 * The run that undoes an earlier one. `entryDistrict` is the district on the earlier run's own audit entry, or
 * undefined when it carries none or was not found. A run for one district may not undo another district's run. Where
 * the entry carries this run's district, a row the earlier run stamped that names no district is this run's to undo:
 * that run wrote it as its own, and no other run could ever take it back.
 */
export const runThatUndoes = (run, entryDistrict) => {
  if (!run?.district || !entryDistrict) return run;
  if (entryDistrict !== run.district) throw new Error(`That run was for ${entryDistrict}, not ${run.district}. Nothing has been written.`);
  return { ...run, only: run.district };
};

/** The district a stored record names, or undefined when it names none. */
export const districtOn = (stored) => storedDistrictOf(stored);

/** Of `rows` (snapshots or plain records), those the run leaves, counted apart by why. */
export const leftByRun = (run, rows) => {
  const left = { anotherDistrict: 0, namingNoDistrict: 0 };
  rows.forEach((row) => {
    if (!isOfRun(run, row)) left[leftAs(row) === 'none' ? 'namingNoDistrict' : 'anotherDistrict'] += 1;
  });
  return left;
};

/** The district on the run's own audit entry: the one named, or nothing. */
export const runEntryDistrict = (run) => (run?.district ? { [DISTRICT_FIELD]: run.district } : {});

/** The field to read with a roster row so isOfRun can answer; nothing more for a run as before. */
export const runReadFields = (run) => (run?.district ? [DISTRICT_FIELD] : []);
