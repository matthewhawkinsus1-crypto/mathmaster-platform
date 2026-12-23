/*
 * firebase/functions for the guide walk (walk.mjs): the teacher-workflow
 * harness's own stand-in (../teacherWorkflow/fakeFunctions.js) with the four
 * callables the guides need and it does not have. In a file of its own, so no
 * other journey's harness changes: there, a call to one of these still fails.
 *
 * NOTHING HERE CALLS AN AI. `authorAssignmentWithAI` hands back the sample
 * lesson in the repository, whatever it is asked.
 */
import { httpsCallable as harnessCallable } from '../teacherWorkflow/fakeFunctions.js';
import { harnessStore, Timestamp } from '../teacherWorkflow/fakeFirestore.js';
import { TEACHER_EMAIL } from '../teacherWorkflow/fixture.js';
import { studentNameForStorage } from '../../../functions/shared/studentIdentity.mjs';
import { districtOutreachForScreen, districtOutreachProfile } from '../../../functions/shared/familyOutreachDistrict.mjs';
import {
  draftFamilyMessage, familyFirstName, familyPlanOf, normalizeOutreachSettings, outreachContactCategory, parentContactForOutreachEmail,
  validateOutreachMessage, validateOutreachSettingsInput,
} from '../../../functions/shared/familyOutreach.mjs';
import sampleLesson from '../../../SAMPLE_AUTHORING_INTENT_V5.json?raw';

export * from '../teacherWorkflow/fakeFunctions.js';

const SETTINGS = `familyOutreachSettings/${TEACHER_EMAIL}`;
const settingsNow = () => normalizeOutreachSettings(harnessStore.get(SETTINGS) || {}, { fallbackName: '' });
const idOf = (path) => path.slice(path.lastIndexOf('/') + 1);

// One made-up student has set a PIN and then forgotten it.
export const STUDENT_WITH_A_PIN = '910014';
if (typeof window !== 'undefined' && !harnessStore.get(`studentCredentials/${STUDENT_WITH_A_PIN}`)) {
  queueMicrotask(() => harnessStore.set(`studentCredentials/${STUDENT_WITH_A_PIN}`, {
    studentIdKey: STUDENT_WITH_A_PIN, algorithm: 'scrypt', salt: 'harness-salt', hash: 'harness-pin-hash', version: 1, resetRequired: false,
  }));
}

const outreach = {
  open: () => ({ settings: settingsNow(), district: districtOutreachForScreen(districtOutreachProfile()), textMode: 'off', messages: [], messagesDays: 18 }),
  messages: () => ({ textMode: 'off', messages: [] }),
  saveSettings: ({ settings }) => {
    const saved = validateOutreachSettingsInput(settings);
    harnessStore.set(SETTINGS, { ...saved, updatedAtMs: Date.now() });
    return saved;
  },
  draft: async ({ classId, studentIds, purpose, includePlan = null }) => {
    const profile = districtOutreachProfile();
    const settings = settingsNow();
    const classData = harnessStore.get(`classes/${classId}`) || {};
    const drafts = await Promise.all(studentIds.map(async (studentId) => {
      const student = { id: studentId, ...harnessStore.get(`grades/${studentId}`) };
      if (student.classId !== classId) return { studentId, status: 'notInClass' };
      const card = await harnessCallable(null, 'getStudentTeamsGrades')({ studentId }).then((answer) => answer.data?.classes?.[0] || null).catch(() => null);
      const plan = familyPlanOf(card, { reason: card ? '' : 'There is no gradebook plan for this student right now.' });
      return {
        studentId, status: 'drafted', studentName: studentNameForStorage(student), firstName: familyFirstName(student),
        contactCategory: outreachContactCategory(purpose, plan, profile),
        plan: { available: plan.available, reason: plan.reason, average: plan.average, asOf: plan.asOf, missing: plan.missing, steps: plan.steps },
        drafts: Object.fromEntries(['text', 'email'].map((channel) => {
          const { subject, body } = draftFamilyMessage({ purpose, channel, student, classLabel: classData.name, settings, plan, includePlan, profile, now: Date.now() });
          return [channel, { subject, body }];
        })),
      };
    }));
    return { purpose, classId, settings, drafts };
  },
  logEmail: ({ classId, message }) => {
    const profile = districtOutreachProfile();
    const roster = harnessStore.paths('grades/').map((path) => ({ id: idOf(path), ...harnessStore.get(path) })).filter((student) => student.classId === classId);
    const student = roster.find((entry) => entry.id === message.studentId);
    const checked = validateOutreachMessage({ channel: 'email', subject: message.subject, body: message.body, studentId: message.studentId, roster, profile, flagOtherStudent: true, ignore: [settingsNow().signName] });
    const contact = parentContactForOutreachEmail({
      teacherEmail: TEACHER_EMAIL, classId, studentId: message.studentId, studentName: studentNameForStorage(student), purpose: message.purpose,
      category: message.contactCategory, subject: checked.subject, body: checked.body, sentAtMs: Date.now(), profile,
    });
    const id = `familyEmail_${message.draftId}`;
    harnessStore.set(`parentContactLogs/${id}`, { ...contact, createdAtServer: Timestamp.now() });
    return { studentId: message.studentId, parentContactId: id, logged: true, alreadyLogged: false };
  },
};

const handlers = {
  // issueClassJoinCode (functions/accountsFunctions.js): the class's old codes stop working, and a new one starts.
  issueClassJoinCode: ({ classId }) => {
    const classRecord = harnessStore.get(`classes/${classId}`);
    harnessStore.paths('classJoinCodes/').filter((path) => harnessStore.get(path).classId === classId).forEach((path) => harnessStore.update(path, { active: false }));
    const code = `MATH${harnessStore.paths('classJoinCodes/').length + 42}`;
    harnessStore.set(`classJoinCodes/${code}`, { code, classId, classPeriod: classRecord.period, active: true, createdAt: Timestamp.now() });
    return { code, classId, classPeriod: classRecord.period };
  },
  // resetStudentPasscode: the PIN is gone and the row waits for a new one.
  resetStudentPasscode: ({ studentId }) => {
    harnessStore.set(`studentCredentials/${studentId}`, { studentIdKey: studentId, resetRequired: true });
    return { studentIdKey: studentId, resetRequired: true };
  },
  familyOutreach: ({ action, ...data }) => outreach[action](data),
  authorAssignmentWithAI: async () => { await new Promise((resolve) => { setTimeout(resolve, 300); }); return { assignmentJson: sampleLesson }; },
};

export const httpsCallable = (functions, name) => (Object.hasOwn(handlers, name)
  ? async (data) => { window.__mmHarness.calls.push({ name, at: Date.now() }); return { data: await handlers[name](data || {}) }; }
  : harnessCallable(functions, name));
