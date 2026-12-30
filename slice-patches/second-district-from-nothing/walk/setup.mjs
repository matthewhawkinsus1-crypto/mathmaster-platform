// What the operator does by hand today, and this rig's stand-ins. Emulators only.
import { db, admin, ROOT, DA, TEACHER, D, account } from './lib.mjs';
const phase = process.argv[2];
const { CURRENT_DISTRICT_ID } = await import(`${process.env.RIG_TREE}/functions/shared/districtProfileData.mjs`);
if (phase === 'root-in-current') await db.doc(`teacherDirectory/${ROOT}`).set({ district: CURRENT_DISTRICT_ID }, { merge: true });
if (phase === 'people') {
  await db.doc('platformFlags/districtTenancy').set({ enforced: true, sharedSettingsDistrict: CURRENT_DISTRICT_ID });
  // (b) the rig's root administrator, moved into the new district: stands in for the gates that are not on the line.
  await db.doc(`teacherDirectory/${ROOT}`).set({ district: D }, { merge: true });
  await admin.auth().setCustomUserClaims((await admin.auth().getUserByEmail(ROOT)).uid, { role: 'teacher', admin: true, rootAdmin: true, district: D });
  // (a) the first administrator as designed: a staff record with the role; its label by hand, as issueRoleClaims is off.
  await account(DA, 'Odile Farrow');
  await db.doc(`teacherDirectory/${DA}`).set({ email: DA, active: true, district: D, roles: ['districtAdmin'] });
  await admin.auth().setCustomUserClaims((await admin.auth().getUserByEmail(DA)).uid, { role: 'teacher', assignmentRepairer: false, district: D, districtAdmin: true });
  await account(TEACHER, 'Tamsin Oakes');
}
console.log(phase, 'done'); process.exit(0);
