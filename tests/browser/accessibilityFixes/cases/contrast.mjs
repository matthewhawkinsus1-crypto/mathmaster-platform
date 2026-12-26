/* What a person has to see to use a box or read a result, computed from the painted colours, light and dark. */
/* eslint-disable no-undef */
const both = async (read) => { const [light, dark] = [await read('light'), await read('dark')]; return [light, dark]; };
const openAnswerBox = async (kit, page, theme) => {
  await page.goto(`${kit.origins.audit}/tests/browser/studentUxPlatform.html?q=ux-simple&run=a11y`);
  const box = page.locator('[data-question-id="ux-simple"] math-field').first();
  await box.waitFor({ timeout: 120_000 });
  // The app sets this from the person's theme; this page has no app around it.
  if (theme === 'dark') await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  await page.waitForTimeout(1500);
  await box.focus();
  return box;
};

export default [
  {
    id: 'F1', wcag: '1.4.11, 2.4.7', says: 'the math answer box and its keys button have a whole keyboard ring of 3:1 or more',
    run: async (kit) => {
      const read = async (theme) => kit.withPage({ theme }, async (page) => {
        const box = await openAnswerBox(kit, page, theme);
        await page.keyboard.type('1');
        await page.waitForTimeout(300);
        // The ring, and how many of its four sides nothing above it cuts off.
        const ringOf = () => page.evaluate(() => {
          const element = document.activeElement;
          const style = getComputedStyle(element);
          const reach = parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth);
          const own = element.getBoundingClientRect();
          let sides = [own.top - reach, own.left - reach, -own.bottom - reach, -own.right - reach].map((edge) => [edge, true]);
          for (let at = element.parentElement; at; at = at.parentElement) {
            if (getComputedStyle(at).overflow === 'visible') continue;
            const clip = at.getBoundingClientRect();
            const edges = [clip.top, clip.left, -clip.bottom, -clip.right];
            sides = sides.map(([edge, whole], index) => [edge, whole && edge >= edges[index] - 0.5]);
          }
          return [window.a11y.ring(element), sides.filter(([, whole]) => whole).length];
        });
        const found = [await ringOf()];
        await box.evaluate((element) => element.parentElement.querySelector('button').focus());
        found.push(await ringOf());
        return found;
      });
      const [light, dark] = await both(read);
      const say = ([[box, boxSides], [button, buttonSides]]) => `box ${box}:1 with ${boxSides} of 4 sides, button ${button}:1 with ${buttonSides}`;
      return [[...light, ...dark].every(([ratio, sides]) => ratio >= 3 && sides === 4), `light: ${say(light)}; dark: ${say(dark)}`];
    },
  },
  {
    id: 'F29', wcag: '1.4.3', says: '"Not quite. You have 2 tries left." is 4.5:1 or more',
    run: async (kit) => {
      const [light, dark] = await both((theme) => kit.withPage({ theme }, async (page) => {
        await openAnswerBox(kit, page, theme);
        await page.keyboard.type('987');
        await page.getByRole('button', { name: /^Submit/ }).first().click();
        const line = page.locator('[role="status"]', { hasText: /^Not quite/ }).first();
        await line.waitFor({ timeout: 15_000 });
        return line.evaluate((element) => window.a11y.words(element));
      }));
      return [light >= 4.5 && dark >= 4.5, `${light}:1 light, ${dark}:1 dark`];
    },
  },
];
