/* The teacher's gradebook: the keyboard follows one student and back, a filter is said, and every score has a name. */
const table = '[aria-label="Gradebook scores by student"] tbody tr';

// The same table is in both teacher views; in the new one the class comes from the top bar.
const openTable = async (kit, page, screen, scene) => {
  await kit.openScene(page, screen, scene);
  if (scene === 'table') return;
  const lesson = page.locator('select[aria-label="Gradebook assignment"]');
  if (await lesson.isDisabled()) await page.getByRole('button', { name: /Algebra II — Period 3/ }).first().click();
  await page.locator('select[aria-label="Gradebook assignment"]:not([disabled])').selectOption('a-today');
  await page.locator(table).first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(900);
};
const VIEWS = [['', 'teacher-gradebook', 'table', ''], ['-new', 'teacher-new-grading', 'gradebook', 'in the new view, ']];
const casesFor = ([mark, screen, scene, where]) => [
  {
    id: `F7${mark}`, wcag: '2.4.3', says: `${where}"Details" takes the keyboard to the student, and "Back to class list" back to their row`,
    run: (kit) => kit.withPage({}, async (page) => {
      await openTable(kit, page, screen, scene);
      const row = page.locator(table).nth(2);
      const id = (await row.innerText()).match(/ID (\d+)/)[1];
      await row.getByRole('button', { name: 'Details' }).focus();
      await page.keyboard.press('Enter');
      await page.getByRole('button', { name: 'Back to class list' }).waitFor();
      const opened = await kit.focused(page);
      await page.getByRole('button', { name: 'Back to class list' }).focus();
      await page.keyboard.press('Enter');
      await page.locator(table).first().waitFor();
      const closed = await kit.focused(page);
      const own = await page.evaluate(() => document.activeElement.closest('tr')?.innerText || ''); // eslint-disable-line no-undef
      return [opened.startsWith('h3') && closed.startsWith('button') && own.includes(id), `after Details: ${opened}; after Back: ${closed}, ${own.includes(id) ? 'in the same student\'s row' : 'not in the student\'s row'}`];
    }),
  },
  {
    id: `F16${mark}`, wcag: '1.3.1', says: `${where}each row of scores is headed by its student, and each "Details" button names one`,
    run: (kit) => kit.withPage({}, async (page) => {
      await openTable(kit, page, screen, scene);
      const rows = await page.locator(table).count();
      const nodes = await kit.tree(page);
      const heads = nodes.filter((node) => node.role === 'rowheader').length;
      const names = nodes.filter((node) => node.role === 'button' && /^Details/.test(node.name)).map((node) => node.name);
      return [rows > 1 && heads === rows && new Set(names).size === rows, `${rows} students, ${heads} row headers, ${new Set(names).size} different names on ${names.length} buttons (the first: "${names[0]}")`];
    }),
  },
  {
    id: `F17${mark}`, wcag: '4.1.3', says: `${where}a progress filter says how many students it shows`,
    run: (kit) => kit.withPage({}, async (page) => {
      await openTable(kit, page, screen, scene);
      await kit.listen(page);
      const filter = page.getByRole('group', { name: 'Filter students by progress' }).getByRole('button', { name: /In progress/ });
      await filter.focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(600);
      const shown = await page.locator(table).count();
      const heard = await kit.heard(page);
      return [heard.some((words) => words.startsWith(`Showing ${shown} student`)), `${shown} rows shown; heard ${heard.length ? `"${heard.join('", "')}"` : 'nothing'}`];
    }),
  },
];

export default VIEWS.flatMap(casesFor);
