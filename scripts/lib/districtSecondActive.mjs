// ONE ACTIVE DISTRICT UNTIL THE RULES KEEP DISTRICTS APART (audit four's F1;
// the lead's ruling: close it where it starts).
//
// While the rules' district flag (platformFlags/districtTenancy, `enforced`:
// firestore.rules.district-draft districtEnforced()) is absent or anything but
// true, the browser rules let a teacher of one district create a roster row
// naming another district's class and that class's teacher. A second district
// must therefore not exist while the flag is off. "Exist" is an ACTIVE record:
// a record being set up, suspended or ended serves no one (the reader lists
// only active records, functions/lib/districtRecords.js listActiveDistrictIds).
//
//   secondActiveDistrictProblem({ db, district, status })
//       null, or why writing `district`'s record with `status` is refused:
//       `status` is active, the flag is not enforced, and ANOTHER district's
//       record is active. Writing a record that is not active is never refused
//       here, and neither is the one active district's own record.
//
// Used by every tool that can make a district's record active: the record
// writer (scripts/lib/districtRecordWriter.mjs, when it creates a record) and
// the end mark's undo (scripts/lib/districtEndMark.mjs, when it puts a status
// back to active). No function of the server writes districts/{id}.
//
// READS ONLY: the flag document, the ids under districts/, and those records.
// `db` is the Admin SDK's Firestore (or anything with collection/doc/get).

export const RULES_FLAG_PATH = 'platformFlags/districtTenancy';
const DISTRICT_RECORDS = 'districts';
export const ACTIVE = 'active';

/** Whether the rules' flag document, as read, says enforced (exactly true). */
export const rulesFlagEnforced = (snapshot) => Boolean(snapshot?.exists) && snapshot.data()?.enforced === true;

/** What the flag document says, in words, for a refusal. */
const flagWords = (snapshot) => (snapshot?.exists
  ? `${RULES_FLAG_PATH}.enforced is ${JSON.stringify(snapshot.data()?.enforced ?? null)}`
  : `${RULES_FLAG_PATH} does not exist`);

/** The ids of the districts other than `district` whose record is there and says active, sorted. */
export const otherActiveDistricts = async (db, district) => {
  const ids = (await db.collection(DISTRICT_RECORDS).listDocuments()).map((ref) => ref.id).filter((id) => id !== district).sort();
  const active = [];
  for (const id of ids) {
    const snapshot = await db.doc(`${DISTRICT_RECORDS}/${id}`).get(); // eslint-disable-line no-await-in-loop
    if (snapshot.exists && snapshot.data()?.status === ACTIVE) active.push(id);
  }
  return active;
};

export const secondActiveDistrictProblem = async ({ db, district, status }) => {
  if (status !== ACTIVE) return null;
  const flag = await db.doc(RULES_FLAG_PATH).get();
  if (rulesFlagEnforced(flag)) return null;
  const others = await otherActiveDistricts(db, district);
  if (!others.length) return null;
  return `A second active district is refused while the rules do not keep districts apart: ${others.join(', ')} already `
    + `${others.length === 1 ? 'has an active record' : 'have active records'}, and ${flagWords(flag)}. `
    + `The record of "${district}" is made active only once the rules' flag reads enforced (scripts/set-district-rules-flag.mjs, `
    + 'step 6 of the January switch order). Nothing was written.';
};
