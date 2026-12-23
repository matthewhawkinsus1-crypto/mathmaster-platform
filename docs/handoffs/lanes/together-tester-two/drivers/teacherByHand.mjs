// Can a teacher reach these by hand? Shapes on the Plane put where a quiz or an exit ticket is meant, through the teacher's own screens only.
// STATE=<saved school> TREE= BUILD= ./inNoNetwork.sh ./school.sh node teacherByHand.mjs   ONLY=<regex> picks cases.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { check, done, newTeacher, press, rail, school, settle, SHOTS, shot, student, teacher, words } from './lib.mjs';
import { importTour } from './assignAndImport.mjs';
const tour = JSON.parse(fs.readFileSync(new URL('./new-tools-tour.json', import.meta.url), 'utf8'));
const shape = JSON.parse(fs.readFileSync(path.join(path.resolve(process.env.SHAPES_TREE || process.env.TREE), 'docs/plans/new-courses/teacher-import/Shapes_on_the_Plane.json'), 'utf8')).sections[0].questions[0]; // SHAPES_TREE: when TREE is plain main, which has no Shapes
const solve = (id) => ({ questionId: id, studentActions: ['solveAlgebraically'], equation: '2x + 3 = 11', prompt: 'Solve for x.', standard: 'A.5A', dok: 2 });
const copy = (x) => structuredClone(x);
const lesson = (title, sections, purposes = {}) => ({ ...Object.fromEntries(Object.entries(tour).filter(([k]) => k !== 'sections')), assignment: { ...tour.assignment, title, instructionalPurpose: 'lesson', gradingPurpose: 'classwork', ...purposes }, sections });
const section = (role, title, ...questions) => ({ id: `s-${role}`, role, title, questions: copy(questions) });
const item = Object.fromEntries(Object.entries(shape).filter(([k]) => !['questionId', 'id', 'activityRole'].includes(k)));
const { parseAssignmentBlueprintText } = await import(pathToFileURL(path.resolve(process.env.SHAPES_TREE || process.env.TREE, 'src/assignmentBlueprint.js')).href); globalThis.__NEW_COURSES__ = true;
const compiled = Object.fromEntries(Object.entries(parseAssignmentBlueprintText(JSON.stringify(lesson('x', [section('classwork', 'Classwork', shape)]))).assignmentV5.sections[0].questions[0]).filter(([k]) => !['id', 'questionId', 'activityRole', 'role', 'sectionId', 'alignments', 'dok'].includes(k)));
const stored = (page, title) => page.evaluate((t) => { const rows = JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1')); const hit = rows.filter(([at, row]) => /^assignments\/[^/]+$/.test(at) && (row.title === t || row.assignmentV5?.assignment?.title === t)).pop(); if (!hit) return null; const [at, row] = hit; const a = row.assignmentV5 || row; return { at, purposes: `${row.instructionalPurpose} / ${row.gradingPurpose}`, sections: (a.sections || []).map((s) => `${s.role} "${s.title}": ${(s.questions || []).map((q) => `${q.questionId?.slice(0, 14)}${/planeFigures/.test(JSON.stringify({ ...q, variants: 0 })) ? ' SHAPES' : ''}${(q.variants || []).length ? ` versions ${JSON.stringify(q.variants).slice(0, 420)}` : ''} says ${q.activityRole}`).join(', ')}`) }; }, title);
const context = await school({ permissions: ['clipboard-read', 'clipboard-write'] });
const open = async () => { const page = await teacher(context, { reset: false }); if (await page.getByRole('button', { name: 'Try the new teacher view' }).count()) await newTeacher(page); return page; };
const upload = async (page, name, json) => { const file = path.join(SHOTS, `${name}.json`); fs.writeFileSync(file, JSON.stringify(json)); await importTour(page, { file, name }); };
const create = async (page, name, title) => {
  const dialog = page.getByRole('dialog').first();
  if (!await dialog.count()) { console.log(`    no review opened: ${(await words(page)).match(/.{0,60}(could not|not |must|cannot).{0,220}/i)?.[0]}`); return null; }
  await dialog.getByRole('checkbox', { name: /Algebra II — Period 3/ }).first().check({ timeout: 8000, force: true }).catch(() => dialog.getByText('Algebra II — Period 3').first().click({ force: true }));
  await settle(page, 1500); const button = dialog.getByRole('button', { name: /Create & Assign/ }).first();
  const text = await words(page, '[role=dialog]'); const no = await button.isDisabled().catch(() => 'no button'); console.log(`    Create & Assign off: ${no}; the review says: ${text.match(/.{0,80}Shapes on the Plane.{0,260}/)?.[0] || '(nothing about Shapes)'}`);
  await shot(page, `${name}-review`); if (no) return null;
  await button.evaluate((el) => el.click()); await settle(page, 3000); await shot(page, `${name}-after`); return stored(page, title);
};
const saveEdit = async (page, name, title) => { const save = page.getByRole('button', { name: 'Save Assignment Questions' }).last(); console.log('    Save off:', await save.isDisabled()); if (!await save.isDisabled()) { await save.click(); await settle(page, 3000); } await shot(page, `${name}-saved`); console.log('    the editor after Save:', await page.locator('[data-question-card]').count() ? `still open: ${(await words(page, '[role=dialog]')).match(/.{0,80}(Shapes on the Plane|could not|cannot).{0,220}/i)?.[0]}` : 'closed, saved'); console.log('    stored:', JSON.stringify(await stored(page, title))); };
// Upload, keep it in the Library with no class, then open Edit questions on it.
const library = async (page, name, title, json) => {
  await upload(page, name, json); const dialog = page.getByRole('dialog').first(); const names = (await dialog.getByRole('button').allInnerTexts()).slice(-6); const keep = dialog.getByRole('button', { name: /Library/ }).last(); if (!await keep.count()) { console.log('    no Library button; the buttons are', names.join(' | ')); return null; }
  await keep.evaluate((el) => el.click()); await settle(page, 3000); await shot(page, `${name}-kept`); console.log('    kept:', JSON.stringify(await stored(page, title)));
  // The Library's own way in: Repair Center, choose the lesson, Repair Center; then the button the Assignments page offers for it.
  await rail(page, 'Plan'); await press(page, 'Library', { exact: true }); await settle(page, 1200); if (!await page.getByLabel('Choose Library assignment for Repair Center').count()) await press(page, 'Repair Center', { exact: true }); await settle(page, 500);
  await page.getByLabel('Choose Library assignment for Repair Center').selectOption({ label: title }); await page.locator('section').filter({ has: page.getByLabel('Choose Library assignment for Repair Center') }).last().getByRole('button', { name: 'Repair Center', exact: true }).click(); await settle(page, 1500); await shot(page, `${name}-arrived`);
  if (await page.getByRole('button', { name: 'Open the questions' }).count()) await press(page, 'Open the questions'); else { await press(page, `More actions for ${title}`); await page.getByText('Repair Center / Edit Questions').first().click({ timeout: 8000 }); } await settle(page, 2000); return page.locator('[data-question-card]').count();
};
// A quiz of one equation, kept in the Library; its question is then replaced by what the clipboard holds.
const paste = async (page, name, make) => {
  if (!await library(page, name, name, lesson(name, [section('quiz', 'Quiz', solve('one'))]))) return;
  const card = page.locator('[data-question-card]').first(); await card.getByRole('button', { name: /Repair \/ Rewrite with AI/ }).click({ timeout: 8000 }); await settle(page);
  const host = JSON.parse(await page.evaluate((t) => JSON.stringify(JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1')).filter(([at, row]) => /^assignments\//.test(at) && row.title === t).pop()[1].sections[0].questions[0]), name));
  await page.evaluate((text) => navigator.clipboard.writeText(text), JSON.stringify(make(host))); await card.getByRole('button', { name: 'Paste AI Replacement' }).click(); await settle(page, 2500); await shot(page, `${name}-pasted`); console.log('    after the paste:', (await words(page)).match(/(MathMaster rejected|MathMaster blocked|Question replacement accepted).{0,240}/i)?.[0]); await saveEdit(page, name, name);
};
const cases = {
  'control: Shapes in a section that is a quiz': async (page) => { await upload(page, 'plain-quiz', lesson('Plain quiz', [section('quiz', 'Quiz', shape)])); const got = await create(page, 'plain-quiz', 'Plain quiz'); console.log('    stored:', JSON.stringify(got)); check(!got, 'the review stops a plain quiz'); },
  'typed: assignment title Exit Ticket, in the review': async (page) => { await upload(page, 'typed-title', lesson('Lesson one', [section('classwork', 'Classwork', shape)])); await page.getByRole('dialog').getByLabel('Assignment title').first().fill('Exit Ticket'); console.log('    stored:', JSON.stringify(await create(page, 'typed-title', 'Exit Ticket'))); },
  'uploaded: section titled Exit Ticket': async (page) => { await upload(page, 'section-title', lesson('Section title', [section('classwork', 'Exit Ticket', shape)])); console.log('    stored:', JSON.stringify(await create(page, 'section-title', 'Section title'))); },
  'uploaded: purposes Assessment and Test': async (page) => { await upload(page, 'purposes', lesson('Purposes test', [section('classwork', 'Classwork', shape)], { instructionalPurpose: 'assessment', gradingPurpose: 'test' })); console.log('    stored:', JSON.stringify(await create(page, 'purposes', 'Purposes test'))); },
  'chosen: Assessment and Test in the two lists, then an ordinary lesson uploaded': async (page) => {
    await rail(page, 'Plan'); await press(page, 'Assignments', { exact: true }); await settle(page); await page.getByText('Create and Assign', { exact: true }).first().click(); await settle(page);
    await page.getByLabel('Instructional purpose').selectOption('assessment'); await page.getByLabel('Gradebook purpose').selectOption('test'); await page.getByLabel('What are students learning or practicing?').fill('Reflections'); await shot(page, 'lists');
    const file = path.join(SHOTS, 'lists.json'); fs.writeFileSync(file, JSON.stringify(lesson('Lists say test', [section('classwork', 'Classwork', shape)]))); await page.locator('input[type=file][accept*=json]').first().setInputFiles(file); await settle(page, 3500);
    console.log('    stored:', JSON.stringify(await create(page, 'lists', 'Lists say test')));
  },
  ...Object.fromEntries([['as written', () => item], ['already compiled', () => compiled]].map(([form, make]) => [`uploaded: Shapes as a version of a quiz question, ${form}`, async (page) => { const name = `version ${form}`; await upload(page, name.replace(/ /g, '-'), lesson(name, [section('quiz', 'Quiz', { ...solve('host'), variants: [{ prompt: 'Solve for x again.' }, make()] })])); console.log('    stored:', JSON.stringify(await create(page, name.replace(/ /g, '-'), name))); }])),
  'a Library copy: Shapes moved from Classwork past the exit ticket': async (page) => {
    const editor = await library(page, 'library-move', 'Library move', lesson('Library move', [section('classwork', 'Classwork', solve('one'), shape), section('dol', 'DOL', solve('two'))])); if (!editor) return;
    const cards = page.locator('[data-question-card]'); await cards.nth(1).getByRole('button', { name: '↓' }).click({ timeout: 8000 }); await settle(page, 2500); console.log('    after ↓:', (await cards.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').slice(0, 200)).join(' || ')); await shot(page, 'library-moved'); await saveEdit(page, 'library-move', 'Library move');
  },
  'a Library copy: a quiz question replaced by a pasted plain Shapes question': (page) => paste(page, 'library-plain', () => ({ ...compiled, questionId: 'one' })),
  'a Library copy: a quiz question replaced by a pasted Shapes question that says quiz': (page) => paste(page, 'library-says-quiz', () => ({ ...compiled, questionId: 'one', activityRole: 'quiz' })),
  'a Library copy: a quiz equation replaced by another equation that names no role': (page) => paste(page, 'library-no-role', ({ activityRole, sectionId, sectionTitle, ...host }) => ({ ...host, prompt: 'Solve this equation for x.' })),
  'a Library copy: a quiz question replaced by a pasted one that has Shapes as a version, then given to a class': async (page) => {
    await paste(page, 'library-paste', (host) => ({ ...host, variants: [compiled] })); const title = 'library-paste';
    await rail(page, 'Plan'); await press(page, 'Library', { exact: true }); await settle(page, 1200); await shot(page, 'give-library');
    const row = page.locator('article, li, tr, div').filter({ hasText: title }).filter({ has: page.getByRole('button', { name: 'Assign to class' }) }).last(); await row.getByRole('button', { name: 'Assign to class' }).first().click({ timeout: 8000 }); await settle(page, 1500);
    await page.getByRole('checkbox', { name: /Algebra II — Period 3/ }).check({ timeout: 8000 }); await shot(page, 'give-form'); await press(page, 'Save Dates'); const go = page.getByRole('dialog').getByRole('button', { name: 'Create & Assign' }); await go.waitFor({ timeout: 15000 }); await settle(page); await shot(page, 'give-review'); console.log('    Create & Assign off:', await go.isDisabled()); await go.click(); await settle(page, 2500); await shot(page, 'given');
    const given = await page.evaluate((t) => JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1')).filter(([at, row]) => /^assignments\/[^/]+$/.test(at) && row.title === t).map(([at, row]) => ({ at, classes: row.assignedClassIds, versions: /planeFigures/.test(JSON.stringify(row.sections)) })), title); console.log('    given:', JSON.stringify(given));
    const at = given.find((row) => row.classes?.length); if (!at) return check(false, 'the class has it'); const view = await student(context, '910119', { at: `/${at.at}/quiz/1`, extra: '&server=1' }); await settle(view, 2500); await shot(view, 'given-student'); console.log('    the student sees:', (await words(view)).slice(0, 700)); await view.close();
  },
  'moved: Shapes from Classwork past the exit ticket, in Edit questions': async (page) => {
    await upload(page, 'moved', lesson('Moved card', [section('classwork', 'Classwork', solve('one'), shape), section('dol', 'DOL', solve('two'))])); console.log('    before:', JSON.stringify(await create(page, 'moved', 'Moved card')));
    await page.getByText('Moved card', { exact: true }).first().click().catch(() => {}); await settle(page, 1500); await shot(page, 'moved-hub');
    await page.locator('summary', { hasText: 'More…' }).first().click(); await settle(page); await page.getByRole('button', { name: /Edit questions/i }).or(page.getByRole('menuitem', { name: /Edit questions/i })).first().click({ timeout: 8000 }); await settle(page, 2500); await shot(page, 'moved-editor');
    const cards = page.locator('[data-question-card]'); console.log('    cards:', await cards.count(), (await cards.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').slice(0, 90)).join(' || '));
    await cards.nth(1).getByRole('button', { name: '↓' }).click(); await settle(page, 2500); console.log('    after the move:', (await cards.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').slice(0, 260)).join(' || ')); await shot(page, 'moved-down');
    const save = page.getByRole('button', { name: /^Save/ }).last(); console.log('    save:', await save.innerText(), 'off:', await save.isDisabled()); if (!await save.isDisabled()) { await save.click(); await settle(page, 3000); } await shot(page, 'moved-saved'); console.log('    stored:', JSON.stringify(await stored(page, 'Moved card')));
  },
};
for (const [name, run] of Object.entries(cases)) { if (process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) continue; console.log(`\n${name}`); const page = await open(); await run(page).catch(async (error) => { await shot(page, 'stuck'); check(false, name, error.message.split('\n')[0]); }); await page.close(); }
if (process.env.SAVE) await context.storageState({ path: process.env.SAVE });
await done();
