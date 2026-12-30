/*
 * A NEW DISTRICT WITH NOBODY IN IT BUT ITS ADMINISTRATOR: `?districtAdmin=1&emptyDistrict=1` (fakeAuth.js), for
 * tests/browser/teacherWorkflow/districtSetupJourneys.mjs. The harness's classes, students and lessons are taken out of
 * the store on `&reset=1`, and three callables answer a district administrator.
 *
 * THEY STAND IN FOR SERVER WORK THAT IS NOT WRITTEN: setTeacherAccess, saveClass and createStudentAccount as they would
 * answer once a district administrator may add a teacher, a class and a student of their own district
 * (docs/plans/2026-12-29-new-district-setup.md, section 7, X1 and X2). The real functions refuse today, and so do these
 * without `&emptyDistrict=1`. They prove the screens, not the server.
 *
 * Two refusals can be met: ELSEWHERE, an invented teacher this district may not add, and TAKEN, an invented student ID
 * that is in use.
 */
import { membershipFieldsFor, normalizeClassInput } from '../../../functions/shared/classModel.mjs';
import { validateStudentNameInput } from '../../../functions/shared/studentIdentity.mjs';
import { harnessStore } from './fakeFirestore.js';
import { TEACHER_EMAIL } from './fixture.js';

const params = new URLSearchParams(window.location.search);
export const emptyDistrict = params.get('districtAdmin') === '1' && params.get('emptyDistrict') === '1';
const ELSEWHERE = 'teacher.elsewhere@other.example';
const TAKEN = '7700001';

const refusal = (code, message) => Object.assign(new Error(message), { code: `functions/${code}` });
const OWN_ONLY = 'A district administrator acts on the students, classes and staff of their own district only.';
const email = (value) => String(value || '').trim().toLowerCase();

if (emptyDistrict && params.get('reset') === '1') {
  harnessStore.paths().filter((path) => /^(classes|users|students|grades|assignments|livePresence|presence|teacherDirectory|studentAliases|studentCredentials|studentDirectory)\//.test(path)).forEach((path) => harnessStore.remove(path));
}

/** The staff rows of W2: five fields, never when a teacher last signed in. */
export const newDistrictStaff = () => [
  { email: TEACHER_EMAIL, active: true, assignmentRepairer: false, accessLevel: 'districtAdmin', hasSignedIn: true },
  ...harnessStore.paths('teacherDirectory/').map((path) => ({
    email: path.split('/')[1], active: harnessStore.get(path).active !== false, assignmentRepairer: false, accessLevel: 'teacher', hasSignedIn: false,
  })),
].sort((a, b) => a.email.localeCompare(b.email));

export const districtSetupCallables = emptyDistrict ? {
  setTeacherAccess: ({ email: given, active = true } = {}) => {
    const address = email(given);
    if (address === TEACHER_EMAIL) throw refusal('permission-denied', 'A district administrator cannot change another district administrator\'s access.');
    if (address === ELSEWHERE) throw refusal('permission-denied', OWN_ONLY);
    harnessStore.set(`teacherDirectory/${address}`, { email: address, active: active !== false });
    return { email: address, active: active !== false };
  },
  saveClass: (data = {}) => {
    const classId = data.classId || `harness-new-class-${harnessStore.paths('classes/').length + 1}`;
    const record = normalizeClassInput(data, { existing: data.classId ? harnessStore.get(`classes/${classId}`) : null });
    if (record.teacherOfRecord && !newDistrictStaff().some((row) => row.active && row.email === record.teacherOfRecord)) throw refusal('failed-precondition', `${record.teacherOfRecord} is not an active MathMaster teacher. Add them under Teachers first.`);
    harnessStore.set(`classes/${classId}`, record);
    return { classId, ...record, rostersUpdated: 0 };
  },
  createStudentAccount: ({ studentId, firstName, lastName, classId } = {}) => {
    if (!classId) throw refusal('invalid-argument', 'Choose a class for this student.');
    const record = harnessStore.get(`classes/${classId}`);
    if (!record) throw refusal('permission-denied', OWN_ONLY);
    if (studentId === TAKEN || harnessStore.get(`grades/${studentId}`)) throw refusal('already-exists', 'That student ID already exists in MathMaster. Refresh the account list before creating it again.');
    const name = validateStudentNameInput({ firstName, lastName }, { studentId, sisStudentId: studentId });
    if (!name.ok) throw refusal('invalid-argument', name.error);
    const identity = { firstName: name.firstName, lastName: name.lastName, displayName: name.displayName, sisStudentId: studentId };
    harnessStore.set(`grades/${studentId}`, { ...identity, ...membershipFieldsFor({ classId, ...record }), status: 'active', profile: {}, gradesByAssignment: {} });
    return { studentId, ...identity, classId, signInSetupRequired: true };
  },
} : {};
