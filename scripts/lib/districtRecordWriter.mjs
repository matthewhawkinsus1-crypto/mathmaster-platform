// WRITING A DISTRICT'S RECORD (tenancy design, step 0).
//
// The two documents functions/shared/districtRecord.mjs describes, and where
// they live:
//
//   districts/{districtId}                    the record (the platform's to write)
//   districts/{districtId}/settings/policy    its settings (the district admin's, later)
//
// DRY RUN UNLESS TOLD OTHERWISE. With `execute` false this reads nothing and
// writes nothing: it answers with exactly what it would write. With `execute`
// true it reads the two documents, and then:
//
//   neither exists        writes both, in one batch
//   both exist, the same  writes nothing
//   anything else         refuses. A record that is already there is never
//                         overwritten by this script: changing a live
//                         district is a reviewed change of its own.
//
// `db` is the Admin SDK's Firestore (or anything with collection/doc/get/batch).

import { districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';

export const DISTRICT_RECORDS_COLLECTION = 'districts';
export const DISTRICT_SETTINGS_SUBCOLLECTION = 'settings';
export const DISTRICT_SETTINGS_DOC = 'policy';

const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

/** The paths and contents for a district's record. */
export const districtRecordWrites = (profile, options = {}) => {
  const { record, settings } = districtRecordFromProfile(profile, options);
  return [
    { path: `${DISTRICT_RECORDS_COLLECTION}/${record.id}`, data: record },
    { path: `${DISTRICT_RECORDS_COLLECTION}/${record.id}/${DISTRICT_SETTINGS_SUBCOLLECTION}/${DISTRICT_SETTINGS_DOC}`, data: settings },
  ];
};

export const writeDistrictRecord = async ({ db = null, profile, options = {}, execute = false } = {}) => {
  const writes = districtRecordWrites(profile, options);
  if (!execute) return { executed: false, outcome: 'dry-run', writes };
  if (!db) throw new Error('writeDistrictRecord needs a database to execute.');
  const refs = writes.map((write) => db.doc(write.path));
  const found = await Promise.all(refs.map((ref) => ref.get()));
  const existing = found.map((snapshot) => (snapshot.exists ? snapshot.data() : null));
  if (existing.every((data) => data === null)) {
    const batch = db.batch();
    // create, not set: if a record appears between the read and the write, the write fails.
    writes.forEach((write, index) => batch.create(refs[index], write.data));
    await batch.commit();
    return { executed: true, outcome: 'written', writes };
  }
  if (existing.every((data, index) => data !== null && same(data, writes[index].data))) return { executed: true, outcome: 'unchanged', writes: [] };
  const differs = writes.filter((write, index) => !same(existing[index], write.data)).map((write) => write.path);
  throw new Error(`A record is already there and differs from the profile (${differs.join(', ')}). This script never overwrites a district's record.`);
};
