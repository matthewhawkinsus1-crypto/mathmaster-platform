import test, { after, before } from 'node:test';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';

// THE DEMO DISTRICT CHANGES NONE OF THE SETTINGS THE REAL DISTRICT USES, ON THE TWO-DISTRICT RULES.
//
// The bell schedule, the marking periods, the Library folders and four more are one document each for the whole
// deployment, and any teacher may write them. The demo district rehearsal (docs/plans/2026-12-26-demo-district-rehearsal.md)
// measured that a demo teacher's save changed the first district's. With the rules' flag on, nobody whose district's
// record says `demo: true` writes one; everyone still reads them; every other district, and the flag off, is as before.
//
// Synthetic identities only. Own projectId: node --test runs rules suites in parallel against the same emulator.

const NAMES = ['classSchedule', 'courseProfiles', 'gradingPeriods', 'assignmentFolders', 'classPacing', 'weeklyPathGoals', 'skillOverrides'];
let env;
const seed = async (path, data) => env.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), path), data));
const teacherOf = (district) => env.authenticatedContext(`uid-${district || 'none'}`, {
  role: 'teacher', email: `teacher@${district || 'none'}.example.test`, email_verified: true, ...(district ? { district } : {}),
}).firestore();

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'mathmaster-demo-shared-settings-rules',
    firestore: { rules: await readFile(new URL('../../firestore.rules.district-draft', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
  });
  await env.clearFirestore();
  await seed('districts/real-district', { id: 'real-district', status: 'active' });
  await seed('districts/made-up-demo', { id: 'made-up-demo', status: 'active', demo: true });
  for (const name of NAMES) await seed(`settings/${name}`, { keptBy: 'the real district' });
});
after(async () => { await env?.cleanup(); });

test('with the flag on, a demo teacher reads every shared setting and changes, adds or deletes none', async () => {
  await seed('platformFlags/districtTenancy', { enforced: true });
  const demo = teacherOf('made-up-demo');
  for (const name of NAMES) {
    await assertSucceeds(getDoc(doc(demo, `settings/${name}`)));
    await assertFails(setDoc(doc(demo, `settings/${name}`), { keptBy: 'the demo' }));
    await assertFails(setDoc(doc(demo, `settings/${name}`), { more: 1 }, { merge: true }));
    await assertFails(deleteDoc(doc(demo, `settings/${name}`)));
  }
});

test('with the flag on, a teacher of a district that is not a demo, or whose district has no record, writes them as before', async () => {
  await seed('platformFlags/districtTenancy', { enforced: true });
  for (const district of ['real-district', 'district-with-no-record', null]) {
    for (const name of NAMES) await assertSucceeds(setDoc(doc(teacherOf(district), `settings/${name}`), { keptBy: 'the real district' }));
  }
});

test('with the flag off, a demo teacher\'s save is decided as before', async () => {
  await seed('platformFlags/districtTenancy', { enforced: false });
  await assertSucceeds(setDoc(doc(teacherOf('made-up-demo'), 'settings/classSchedule'), { keptBy: 'the real district' }));
});
