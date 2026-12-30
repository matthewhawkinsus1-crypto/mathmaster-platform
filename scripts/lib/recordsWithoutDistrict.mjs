// THE RECORDS THAT CARRY NO DISTRICT BY DESIGN: THE ONE LIST.
//
// Every record of a district's collection says whose it is, but for the kinds named here, which the server writes
// without a district on purpose (functions/lib/districtStamp.js, `guessCounter`). The counting tools
// (districtCompleteness.mjs) and the export, and with it both deletions (districtExport.mjs), read this list and no
// other. tests/platform/recordsWithoutDistrict.test.mjs fails when the server gains a kind that is not on it.
//
// Such a record is a district's only when it names one of that district's people: a counter for a student ID typed
// before the student was added is that student's. Naming nobody the district has, it is no district's: the export says
// it was left, and is complete all the same. A counter for a class code is the district's when the code is one of its
// classes' codes.

import { DISTRICT_FIELD } from '../../functions/shared/districtScope.mjs';

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

/** The records about whoever signs in with this ID (the typed ID in capitals, functions/lib/auth.js studentIdKey). */
const peopleOfStudentKey = async ({ db, key }) => {
  // No record can have such an id, and asking for one is refused by the database.
  if (/^(?:\.{1,2}|__.*__)$/.test(key)) return [];
  const snapshots = await db.getAll(...['studentAliases', 'studentCredentials', 'grades'].map((name) => db.doc(`${name}/${key}`)));
  return snapshots.filter((snapshot) => snapshot.exists).map((snapshot) => snapshot.data());
};

/** The students linked to this Google account. The directory is kept by email, so it is read whole, once a walk. */
const peopleOfAccount = async ({ db, key, once }) => {
  once.directory ??= (async () => {
    const refs = await db.collection('studentDirectory').listDocuments();
    return refs.length ? (await db.getAll(...refs)).filter((snapshot) => snapshot.exists).map((snapshot) => snapshot.data()) : [];
  })();
  return (await once.directory).filter((entry) => entry.uid === key);
};

/** The class this join code belongs to, and so its district (functions/accountsFunctions.js, first-time set-up). */
const classOfJoinCode = async ({ db, key }) => {
  const snapshot = await db.doc(`classJoinCodes/${key}`).get();
  return snapshot.exists ? [snapshot.data()] : [];
};

/**
 * By collection: why its records may carry no district, the only fields such a record has (numbers, every one), and
 * its kinds by how their ids begin. `people` answers the records of whoever the rest of the id names.
 */
export const WITHOUT_DISTRICT_BY_DESIGN = Object.freeze({
  authThrottle: Object.freeze({
    why: 'a wrong guess at a student ID on no roster is counted with no district: nothing says which district a mistyped ID belongs to',
    fields: Object.freeze(['failures', 'lockedUntil', 'updatedAt', 'windowStart']),
    kinds: Object.freeze({
      student_: Object.freeze({ what: 'wrong guesses at a typed student ID', people: peopleOfStudentKey }),
      googleLink_: Object.freeze({ what: 'wrong guesses by a Google account not linked to a student yet', people: peopleOfAccount }),
      classSetup_: Object.freeze({ what: 'first-time set-ups that failed with one class code', people: classOfJoinCode }),
    }),
  }),
});

export const LEFT_OUT = 'left-out';
export const THE_DISTRICTS = 'the-districts';

/**
 * Whose a record with no district is, for one walk of one district: LEFT_OUT (one of the kinds above, naming nobody of
 * this district), THE_DISTRICTS (one of them, naming one of its people), or null: not one of these kinds as the server
 * writes them, so nobody has said whose it is. READS ONLY.
 */
export const withoutDistrictJudge = ({ db, district }) => {
  const once = {};
  return async ({ collection, id, data, hasRecordsUnder }) => {
    const entry = Object.hasOwn(WITHOUT_DISTRICT_BY_DESIGN, collection) ? WITHOUT_DISTRICT_BY_DESIGN[collection] : null;
    const prefix = entry && Object.keys(entry.kinds).find((start) => id.startsWith(start) && id.length > start.length);
    if (!prefix || hasRecordsUnder || !Object.keys(data).length) return null;
    if (Object.keys(data).some((field) => !entry.fields.includes(field) || !isNumber(data[field]))) return null;
    const people = await entry.kinds[prefix].people({ db, key: id.slice(prefix.length), once });
    return people.some((person) => person[DISTRICT_FIELD] === district) ? THE_DISTRICTS : LEFT_OUT;
  };
};
