/* The Pre-Flight review: its Close has a ring that shows, a wrong box says so, and each "Why" says which question. */
const review = (page) => page.locator('[aria-label="Lesson pre-flight review"]');
const ring = async (kit, theme) => kit.withPage({ theme }, async (page) => {
  await kit.openScene(page, 'teacher-preflight', 'details');
  await page.keyboard.press('Tab');
  await page.getByRole('button', { name: 'Close pre-flight' }).focus();
  return page.getByRole('button', { name: 'Close pre-flight' }).evaluate((element) => window.a11y.ring(element)); // eslint-disable-line no-undef
});

export default [
  {
    id: 'F8', wcag: '2.4.7', says: 'the review\'s Close has a keyboard ring of 3:1 or more, light and dark',
    run: async (kit) => {
      const [light, dark] = [await ring(kit, 'light'), await ring(kit, 'dark')];
      return [light >= 3 && dark >= 3, `${light}:1 light, ${dark}:1 dark`];
    },
  },
  {
    id: 'F15b', wcag: '3.3.1', says: 'an empty title and a late date before the due date are marked, each with its own reason',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'teacher-preflight', 'details');
      const box = (label) => review(page).getByLabel(label, { exact: true });
      await box('Regular due date').fill('2026-12-10T10:00');
      await box('Final late due date').fill('2026-12-09T10:00');
      await box('Assignment title').fill('');
      await page.waitForTimeout(500);
      const nodes = await kit.tree(page);
      const read = (name) => { const all = nodes.filter((entry) => entry.name === name && /textbox|Date/i.test(entry.role)); const node = all.find((entry) => String(entry.invalid) === 'true') || all[0]; return [String(node?.invalid) === 'true', node?.description || '']; };
      const [title, late, due] = ['Assignment title', 'Final late due date', 'Regular due date'].map(read);
      await box('Assignment title').fill('A title');
      await page.waitForTimeout(300);
      const cleared = await box('Assignment title').getAttribute('aria-invalid');
      return [title[0] && /title/.test(title[1]) && late[0] && /after the regular due date/.test(late[1]) && !due[0] && !cleared, `title: ${title[0] ? 'marked' : 'not marked'}, "${title[1]}"; late date: ${late[0] ? 'marked' : 'not marked'}, "${late[1]}"; due date: ${due[0] ? 'marked' : 'not marked'}; the title given: ${cleared ? 'still marked' : 'not marked'}`];
    }),
  },
  {
    id: 'F18', wcag: '2.4.6', says: 'each "Why" of the adaptive preview says which question',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'teacher-preflight', 'check');
      const why = review(page).locator('[aria-label="Adaptive preview by question"] button');
      if (!await why.count()) await review(page).getByRole('button', { name: /adaptive/i }).first().click();
      await why.first().waitFor();
      const names = (await kit.tree(page)).filter((node) => node.role === 'button' && /^Why/.test(node.name)).map((node) => node.name);
      return [names.length > 1 && new Set(names).size === names.length, `${names.length} buttons, ${new Set(names).size} different names: "${names.slice(0, 2).join('", "')}"`];
    }),
  },
];
