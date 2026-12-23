import { student, shot, body, browser, school, goals, db, stored } from './school.mjs';
const clear = async () => { for (const d of (await db.collection('weeklyPathGoalSnapshots').get()).docs) await d.ref.delete(); };
const base = Object.values(await stored())[0];
for (const [name, patch] of [['nothing stored', null], ['automatic 3', { selectionMode: 'automatic', sessions: 3 }], ['automatic 5', { selectionMode: 'automatic', sessions: 5 }], ['automatic 6', { selectionMode: 'automatic', sessions: 6 }], ['teacherSelected 4', { selectionMode: 'teacherSelected', sessions: 4 }]]) {
  await clear(); if (patch) await db.doc('settings/weeklyPathGoals').set({ byClass: { [school.classId2]: { ...base, ...patch } } }); else await db.doc('settings/weeklyPathGoals').delete();
  const s = await student('9200003', school.classCode2); await s.waitForTimeout(1500); await s.getByRole('button', { name: 'Open My Math Path' }).first().click(); await s.waitForTimeout(12000); await shot(s, `m-${name.replace(' ', '-')}`);
  const b = await body(s); console.log(`== ${name}: frozen ${JSON.stringify(await goals())}; screen: ${b.match(/\d+ of \d+ done/)} | errors ${JSON.stringify(s.problems)}`);
  const start = s.getByRole('button', { name: /Start session 1/ }); if (/5|6/.test(name)) { await start.first().click().catch(() => console.log('no start')); await s.waitForTimeout(7000); await shot(s, `m-${name.replace(' ', '-')}-start`); console.log('   START:', (await body(s)).slice(0, 350), JSON.stringify(s.problems.slice(-2))); }
  await s.context().close(); }
await browser.close(); process.exit(0);
