// A teacher makes the starter lesson on screen and gives it to the class; the administrator pastes a list of students.
import { browserOf, walker, db, TEACHER, ROOT, D } from './lib.mjs'; const b = await browserOf();
const teacher = async () => { const w = await walker(b, 'j-lesson'); const { p, step, must, press } = w;
  await must('Home, first day', () => w.staff(TEACHER)); await must('Open the Library', async () => { await press('Open the Library'); await p.waitForTimeout(1200); }, 'main');
  await must('Look it over', async () => { await press('Look it over'); await p.getByRole('dialog').first().waitFor({ timeout: 30000 }); await p.waitForTimeout(1500); }, '[role=dialog]');
  await must('Create & Assign', async () => { const d = p.getByRole('dialog').first(); await d.getByLabel(/Algebra I, Block 2/).first().check(); await d.getByRole('button', { name: /^Create & Assign/ }).click(); await d.waitFor({ state: 'detached', timeout: 20000 }); await p.waitForTimeout(2500); });
  await step('Assignments', async () => { await p.locator('nav, aside').getByRole('button', { name: /Library$/ }).first().click(); await p.waitForTimeout(1200); }, 'main'); await w.done(); };
const paste = async () => { const w = await walker(b, 'k-paste'); const { p, step, must, press } = w;
  await must('Accounts', async () => { await w.staff(ROOT); await press(/^(Open )?Administration$/); await p.getByRole('tab', { name: /Accounts/ }).click(); await p.locator('[data-action="paste-a-list"]').waitFor(); });
  await must('the dialog', async () => { await p.locator('[data-action="paste-a-list"]').click(); await p.getByRole('dialog').waitFor(); }, '[role=dialog]');
  await must('preview', async () => { const d = p.getByRole('dialog'); await d.locator('select').first().selectOption({ index: 1 }); await d.locator('[data-field="rows"]').fill(['5500201\tEdda\tMarsh', '0055002\tIvo\tKestrel', '5500101\tPerrin\tAshgrove', 'F-3301\tMina\tSole', '5500203\tRue', '5500204, Tarn, Oriel'].join('\n')); await d.locator('[data-action="preview"]').click(); await p.waitForTimeout(800); }, '[role=dialog]');
  await must('confirm', async () => { const d = p.getByRole('dialog'); await d.getByRole('button', { name: /confirm|continue|create/i }).last().click().catch(() => {}); await p.waitForTimeout(500); await d.locator('[data-action="confirm"]').click(); await p.waitForTimeout(9000); }, '[role=dialog]'); await w.done(); };
for (const r of await Promise.allSettled([teacher(), paste()])) if (r.reason) console.log(r.reason.message);
for (const d of (await db.collection('assignments').where('district', '==', D).get()).docs) console.log('stored lesson:', d.id, d.data().title, JSON.stringify(d.data().assignedClassIds), 'sections', (d.data().sections || []).map((x) => `${x.role}:${x.questions?.length}`).join(' '));
console.log('students of the district:', (await db.collection('grades').where('district', '==', D).get()).docs.map((d) => d.id).join(' ')); await b.close(); process.exit(0);
