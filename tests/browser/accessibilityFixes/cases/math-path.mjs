/* My Math Path: the result of a try is where the student can see it, and each skill is a heading. */
const KEYS = { ' ': 'Space' };

export default [
  {
    id: 'F3', wcag: '3.3.1', says: '"Not yet. Try again." is clear of the button at the heights of a school Chromebook',
    run: ({ withPage, origins }) => withPage({ height: 620 }, async (page) => {
      const read = async (height) => {
        await page.setViewportSize({ width: 1366, height });
        await page.goto(`${origins.audit}/tests/browser/accessibilityFixesPath.html`);
        // The question's own tools arrive a moment after it and push it down; a student has read it by then.
        await page.locator('[data-student-support-tray]').first().waitFor({ timeout: 60_000 });
        await page.waitForTimeout(500);
        await page.locator('[role="radio"], input[type="radio"]').first().focus();
        await page.keyboard.press(KEYS[' ']);
        await page.getByRole('button', { name: 'Check my answer' }).focus();
        await page.keyboard.press('Enter');
        const result = page.locator('[aria-live]', { hasText: 'Not yet. Try again.' });
        await result.waitFor({ timeout: 10_000 });
        await page.waitForTimeout(300);
        return result.evaluate((element) => {
          /* eslint-disable no-undef */
          const box = element.getBoundingClientRect();
          const button = [...document.querySelectorAll('button')].find((entry) => /Check my answer/.test(entry.innerText)).getBoundingClientRect();
          const hidden = Math.max(0, Math.min(box.bottom, button.bottom) - Math.max(box.top, button.top), box.bottom - innerHeight);
          /* eslint-enable no-undef */
          return Math.round((100 * hidden) / box.height);
        });
      };
      const heights = [560, 600, 633, 681, 768];
      const covered = [];
      for (const height of heights) covered.push(await read(height));
      // An older Chrome (140, as in CI) scrolls to nothing that is in the window already, button over it or not.
      await page.addInitScript(() => {
        /* eslint-disable no-undef */
        const { focus, scrollIntoView } = HTMLElement.prototype;
        const inWindow = (element) => { const box = element.getBoundingClientRect(); return box.top >= 0 && box.bottom <= innerHeight; };
        HTMLElement.prototype.focus = function focusAsBefore(options) { focus.call(this, inWindow(this) ? { ...options, preventScroll: true } : options); };
        HTMLElement.prototype.scrollIntoView = function scrollAsBefore(options) { if (!inWindow(this)) scrollIntoView.call(this, options); };
        /* eslint-enable no-undef */
      });
      const older = [];
      for (const height of heights) older.push(await read(height));
      const said = (parts) => heights.map((height, index) => `${parts[index]}% hidden at ${height}`).join(', ');
      return [[...covered, ...older].every((part) => part === 0), `${said(covered)}; as an older Chrome scrolls: ${said(older)}`];
    }),
  },
  {
    id: 'F20', wcag: '1.3.1', says: 'every skill on My Math Path is a heading under its topic',
    run: ({ withPage, origins, tree }) => withPage({}, async (page) => {
      await page.goto(`${origins.audit}/tests/browser/pathTopicBrowser.html`);
      await page.waitForFunction(() => typeof window.__mmTopicScene === 'function'); // eslint-disable-line no-undef
      await page.evaluate(() => window.__mmTopicScene('pathMap')); // eslint-disable-line no-undef
      await page.getByRole('button', { name: 'Browse all topics' }).click();
      const shown = page.locator('[data-topic-skill]:visible');
      await shown.first().waitFor();
      const count = await shown.count();
      const headings = (await tree(page)).filter((node) => node.role === 'heading');
      const skills = headings.filter((node) => node.level === 4);
      return [count > 0 && skills.length === count, `${count} skills shown, ${skills.length} level-4 headings (the first: "${skills[0]?.name || 'none'}")`];
    }),
  },
];
