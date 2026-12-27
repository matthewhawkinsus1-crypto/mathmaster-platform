// THE CURRENT DISTRICT'S RECORD, ACTIVE AND VALID, for an emulator test that runs a scheduled job.
//
// Since release R7 (knownDistrictsFromRecords on) a job told no list runs once for every district whose record is
// active and valid, and fails before any pass when the current district has none. The documents are built as the
// record writer builds them (districtRecordFromProfile), from the profile in the program's own list.
//
// Never removed: the files of `npm run test:challenge-finish` run at the same time in one emulator, and another
// file's job would fail without it. The record names the district already known from the list, so the number of
// known districts is the same with it or without it.
import { createRequire } from 'node:module';

import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { districtRecordFromProfile } from '../../../functions/shared/districtRecord.mjs';

const { clearDistrictRecordCache } = createRequire(import.meta.url)('../../../functions/lib/districtRecords.js');

export const seedCurrentDistrictRecord = async (db) => {
  const profile = resolveDistrictProfile();
  const { record, settings } = districtRecordFromProfile(profile);
  const batch = db.batch();
  batch.set(db.doc(`districts/${profile.id}`), record);
  batch.set(db.doc(`districts/${profile.id}/settings/policy`), settings);
  await batch.commit();
  // The server keeps what it read for a minute.
  clearDistrictRecordCache();
};
