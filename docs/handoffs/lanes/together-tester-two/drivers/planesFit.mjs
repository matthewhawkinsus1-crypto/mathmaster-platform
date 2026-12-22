// Plane Space as each view opens it, 1366 by 768: what is off the screen. ORIGIN names the build.
import { done, school, settle, shot, student, teacher } from './lib.mjs';
import { room } from './studentPlanes.mjs'; import { goTo } from './studentTools.mjs';
const context = await school(); await (await teacher(context)).close();
for (const view of (process.env.VIEWS || 'new').split(',')) {
  const page = await student(context, '910122', { view, at: '/assignments/Tz8kM2hW6qRj4NcV1sPe/classwork/1' }); await settle(page, 1500);
  for (const q of ['Classwork Q1', 'Practice Q4']) {
    await goTo(page, q); await page.locator('[data-plane-space-mode]').waitFor({ timeout: 15000 }); await settle(page, 1000);
    const r = await room(page); const frame = await page.locator('[data-student-frame-places]').count();
    const labels = await page.evaluate(() => [...document.querySelectorAll('[data-plane-space-stepper]')].map((s) => { const minus = s.querySelector('[data-step="down"]').getBoundingClientRect(); const range = document.createRange(); const text = [...s.childNodes].find((n) => n.nodeType === 3 || !n.matches?.('button, output')); range.selectNodeContents(text); const t = range.getBoundingClientRect(); return `${s.innerText.split('\n')[0].slice(0, 12)}: words end ${Math.round(t.right)}, the minus begins ${Math.round(minus.left)}${t.right > minus.left ? ' OVERLAP' : ''}`; }));
    if (labels.length) console.log('   ', labels.join(' | '));
    console.log(`${process.env.ORIGIN.slice(-4)} asked=${view} frame=${Boolean(frame)} ${q}: canvas ${r.canvas}; off: ${r.offScreen.join('; ') || 'nothing'}`); await shot(page, `${process.env.ORIGIN.slice(-4)}-${view}-${q.replace(' ', '')}`);
  }
  await page.close();
}
await done();
