/*
 * The `teachingSettings` callable for the harness: the server's own store
 * (functions/shared/teachingSettingsStore.mjs) over the harness's documents.
 * Refusals carry the codes the deployed callable gives.
 */
import { listTeachingSettingsChanges, openTeachingSettings, saveProposedTeachingSettings, saveTeachingSettings, undoTeachingSettings } from '../../../functions/shared/teachingSettingsStore.mjs';
import { buildProposalRequest, readProposal, wordsProblem } from '../../../functions/shared/teachingSettingsProposal.mjs';
import { useRequestContextForDistrict } from '../../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';
import { saveClassChoice } from '../../../functions/shared/classChoicesStore.mjs';
import { harnessStore } from './fakeFirestore.js';
import { TEACHER_EMAIL } from './fixture.js';

const snapshot = (path) => { const data = harnessStore.get(path); return { id: path.split('/').pop(), exists: Boolean(data), data: () => data }; };
const documentAt = (path) => ({ id: path.split('/').pop(), path, get: async () => snapshot(path), collection: (name) => collectionAt(`${path}/${name}`) });
// Only what the store asks of a list: one equality, or the newest first, so many.
const collectionAt = (path) => ({
  doc: (id) => documentAt(`${path}/${id}`),
  where: (field, _is, value) => ({ get: async () => ({ docs: harnessStore.paths(`${path}/`).filter((at) => at.split('/').length === 2).map(snapshot).filter((entry) => entry.data()[field] === value) }) }),
  orderBy: (field) => ({
    limit: (count) => ({
      get: async () => ({
        docs: harnessStore.paths(`${path}/`).map(snapshot).sort((a, b) => b.data()[field] - a.data()[field]).slice(0, count),
      }),
    }),
  }),
});
const db = {
  collection: collectionAt,
  runTransaction: (work) => work({
    get: (ref) => ref.get(),
    set: (ref, data) => harnessStore.set(ref.path, data),
    update: (ref, data) => harnessStore.update(ref.path, data),
  }),
};

// The deployed callable runs inside a request, which carries the signed-in teacher's district; the store asks the
// request for it. Here the store runs in the page, so each call is given a request in the fixture's district for
// as long as it runs, as the wrapper does (functions/lib/districtRequest.js).
let callsRunning = 0;
useRequestContextForDistrict(() => (callsRunning > 0 ? { district: CURRENT_DISTRICT_ID } : null));

/**
 * The `proposeTeachingSettings` callable (behind TEACHING_SETTINGS_AI). No AI is asked: a journey puts the answer an AI
 * would give in window.__mmHarness.settingsAiAnswer, and what would have been sent is kept in .settingsAiSent.
 */
export const proposeTeachingSettings = async ({ words } = {}) => {
  const all = (name) => harnessStore.paths(`${name}/`).filter((at) => at.split('/').length === 2).map(snapshot);
  const mine = all('classes').filter((entry) => String(entry.data().teacherOfRecord).toLowerCase() === TEACHER_EMAIL.toLowerCase() && entry.data().status !== 'archived');
  const ids = new Set(mine.map(({ id }) => id));
  const names = all('grades').filter((entry) => ids.has(entry.data().classId)).flatMap((entry) => [entry.data().firstName, entry.data().lastName, entry.data().displayName].filter(Boolean));
  const problem = wordsProblem(words, names);
  if (problem) throw Object.assign(new Error(problem), { code: 'functions/invalid-argument' });
  const open = await teachingSettings({ action: 'open', classIds: [...ids] });
  const classes = mine.map((entry) => ({ classId: entry.id, name: entry.data().name || entry.data().period, course: entry.data().course, values: open.classes[entry.id].values }));
  window.__mmHarness.settingsAiSent = buildProposalRequest({ words, classes, teacherValues: open.teacher.values, names });
  return readProposal(JSON.stringify(window.__mmHarness.settingsAiAnswer), { classes });
};

export const teachingSettings = async ({ action, ...given } = {}) => {
  const act = { open: openTeachingSettings, changes: listTeachingSettingsChanges, save: saveTeachingSettings, undo: undoTeachingSettings, saveProposed: saveProposedTeachingSettings, classChoice: saveClassChoice }[action];
  callsRunning += 1;
  try {
    return await act(db, { ...given, teacher: { email: TEACHER_EMAIL } });
  } catch (error) {
    throw error?.name === 'TeachingSettingsError' ? Object.assign(new Error(error.message), { code: `functions/${error.code}` }) : error;
  } finally {
    callsRunning -= 1;
  }
};
