// Every place, every tab in it, both teacher views and the student: which words and tools of another district show?
// Reads only: it presses menu places, tabs and "How this works", nothing that saves.  crawl.mjs [parts regexp]
import fs from 'node:fs';
import { browserOf, walker, db, admin, TEACHER, D, W } from './lib.mjs';
const { FieldValue } = admin.firestore;
// One lesson for its class.
const { resolveDistrictProfile } = await import(`${process.env.RIG_TREE}/functions/shared/districtProfile.mjs`);
const klass = (await db.collection('classes').where('district', '==', D).get()).docs[0];
const q = (id, prompt, ans) => ({ questionId: id, id, type: 'literal', prompt, acceptedAnswers: [ans], points: 1, standard: 'A.5A' });
await db.doc('assignments/fern-lesson-1').set({
  schemaVersion: 5, title: 'Solving One-Step Equations', assignment: { title: 'Solving One-Step Equations', courseId: 'algebra1' }, courseId: 'algebra1', teacherEmail: TEACHER, district: D,
  assignedClassIds: [klass.id], assignedClassPeriods: [klass.data().period], assignedPeriods: [klass.data().period], status: 'published', activityRole: 'lesson', dueDate: '2027-01-08T23:59',
  sections: [{ id: 'warmup', role: 'warmup', title: 'Warm-Up', questions: [q('w1', 'Solve x + 1 = 3', '2')] }, { id: 'classwork', role: 'classwork', title: 'Classwork', questions: [q('c1', 'Solve x + 4 = 9', '5')] }], publishedAt: FieldValue.serverTimestamp(), createdAt: FieldValue.serverTimestamp(),
}, { merge: true });
const FOREIGN = new RegExp(`TEAMS|Google Classroom|\\bClassroom\\b|SchoolStatus|Campus Violation|[Vv]iolation form|[Dd]iscipline|\\bextension\\b(?! grants)|marking[- ]period|Marking [Pp]eriod|Frontline|district (?:form|violation|calendar)|Principal report|\\bCentral\\b|${resolveDistrictProfile().shortName}`, 'g');
const only = new RegExp(process.argv[2] || '.'); const b = await browserOf(); const found = {};
const USUAL = ['Home', 'Assignments', 'Library', 'Classes', 'Students', 'Weekly Path', 'Curriculum Pacing', 'Action Center', 'Attendance History', 'Parent Contacts', 'Grades', 'Grade Export', 'TEKS & Mastery', 'Analytics', 'Secure Exams', 'Live Challenge', 'Path Simulator', 'Class & Bell Schedule', 'Student Access'];
const NEXT = ['Home', 'Class', 'Grading', 'Grade export', 'Families', 'Students', 'Plan', 'Setup'];
const crawl = async (who, view, places) => {
  const w = await walker(b, who); const { p } = w; p.setDefaultTimeout(2500); found[who] = {}; const refused = new Set();
  p.on('response', (r) => { if (r.status() >= 400 && /us-central1|documents/.test(r.url())) refused.add(`${r.status()} ${r.url().split('/').pop().split('?')[0]}`); });
  await w.staff(TEACHER); if (view === 'new') { await w.press('Try the new teacher view'); await p.waitForTimeout(2000); }
  const note = async (where) => {
    await p.waitForTimeout(450); const said = await p.evaluate(() => { const parts = [document.body.innerText]; document.querySelectorAll('[aria-label],[title],[placeholder],select option').forEach((e) => { if (e.closest('body') && (e.tagName === 'OPTION' || e.checkVisibility())) parts.push(e.tagName === 'OPTION' ? e.textContent : [e.getAttribute('aria-label'), e.getAttribute('title'), e.getAttribute('placeholder')].filter(Boolean).join(' / ')); }); return parts.join('\n'); });
    for (const line of new Set(said.split('\n').map((t) => t.replace(/\s+/g, ' ').trim()))) if (line.match(FOREIGN) && line.length < 700) (found[who][line.slice(0, 330)] ??= new Set()).add(where);
    fs.appendFileSync(`${W}/${who}.crawl.txt`, `\n### ${where}\n${said.replace(/\n+/g, ' | ')}\n`);
  };
  fs.writeFileSync(`${W}/${who}.crawl.txt`, '');
  for (const place of places) {
    try { await p.locator('nav, aside').getByRole('button', { name: new RegExp(`${place}$`) }).first().click(); await p.waitForTimeout(700); } catch { w.out(`no place ${place}`); console.log(`${who}: no place "${place}"`); continue; }
    await note(place); await p.screenshot({ path: `${W}/shots/${who}-${place.replace(/\W+/g, '-')}.png`, fullPage: true }).catch(() => {});
    const names = [...new Set((await p.locator('main [role="tab"], [role="tablist"] [role="tab"], nav[aria-label*="ection"] button').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean))].slice(0, 14);
    for (const name of names) { try { await p.getByRole('tab', { name, exact: true }).first().click(); await note(`${place} > ${name}`); } catch { /* not a tab now */ } }
    const how = p.getByRole('button', { name: 'How this works' }).first(); if (await how.isVisible().catch(() => false)) { await how.click().catch(() => {}); await note(`${place} > How this works`); await p.keyboard.press('Escape').catch(() => {}); }
  }
  if (refused.size) console.log(`${who} REFUSED CALLS: ${[...refused].join(', ')}`); await w.c.close();
};
const cut = (list, n, of) => list.filter((_, i) => i % of === n);
const jobs = { usualA: () => crawl('usualA', 'usual', cut(USUAL, 0, 3)), usualB: () => crawl('usualB', 'usual', cut(USUAL, 1, 3)), usualC: () => crawl('usualC', 'usual', cut(USUAL, 2, 3)), nextA: () => crawl('nextA', 'new', cut(NEXT, 0, 2)), nextB: () => crawl('nextB', 'new', cut(NEXT, 1, 2)) };
for (const r of await Promise.allSettled(Object.entries(jobs).filter(([k]) => only.test(k)).map(([, go]) => go()))) if (r.reason) console.log('ENDED EARLY', r.reason.message.split('\n')[0]);
for (const [who, lines] of Object.entries(found)) { console.log(`\n== ${who}`); for (const [line, where] of Object.entries(lines)) console.log(`- [${[...where].slice(0, 3).join('; ')}${where.size > 3 ? ` +${where.size - 3}` : ''}] ${line}`); }
await b.close(); process.exit(0);
