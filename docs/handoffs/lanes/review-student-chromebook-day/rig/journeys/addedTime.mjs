// The Test's time warning after the teacher adds time. RIG_ORIGIN picks the build. Behind inside.sh, after proveBlock.mjs.
//   node ../timeUpLoss.mjs seed   first: a 60-second Test
// Nothing is scrolled, focused or resized. The page asks the server about the clock every 30 seconds.
import { device, tab, signIn, home, shot, log, browser, db } from '../work.mjs';
import { ORIGIN } from '../lib.mjs';
import { teacherToken, callAs } from '../teacher.mjs';
const id = '910007'; const c = await device(); const p = await tab(c); await signIn(p, { id, first: false }); await home(p); await p.goto(`${ORIGIN}/test-cycle/lane-test`);
for (let i = 0; i < 60 && !await p.locator('main math-field').count(); i += 1) { const b = p.getByRole('button', { name: /^(Start Test|Continue|Resume)/ }).first(); if (await b.count()) await b.click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(500); }
const header = () => p.locator('[data-secure-exam-header]').evaluate((e) => ({ clock: e.querySelector('[data-secure-timer]')?.textContent, all: e.parentElement.innerText.replace(/\s+/g, ' ').match(/(Less than )?\d+ (minutes|seconds) left on this test[^.]*\./)?.[0] || null }));
for (let i = 0; i < 80 && !/^30 seconds/.test((await header()).all || ''); i += 1) await p.waitForTimeout(500);
log('before:', JSON.stringify(await header())); await shot(p, 'added-time-before');
const doc = (await db.collection('examSessions').where('studentId', '==', id).get()).docs[0];
log('teacher adds 5 minutes:', JSON.stringify(await callAs(await teacherToken())('proctorExamAction', { examSessionId: doc.id, action: 'extendTime', minutes: 5 })).slice(0, 120));
for (let i = 0; i < 90; i += 1) { await p.waitForTimeout(1000); if (/^[1-9]\d*:/.test(((await header()).clock || '').replace(/[^\d:]/g, ''))) break; }
await p.waitForTimeout(1000); log('after:', JSON.stringify(await header())); await shot(p, 'added-time-after');
await p.waitForTimeout(60000); log('a minute later:', JSON.stringify(await header())); await shot(p, 'added-time-a-minute-later');
await browser.close(); process.exit(0);
