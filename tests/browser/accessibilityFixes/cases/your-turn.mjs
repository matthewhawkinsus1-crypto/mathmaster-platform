/* "Your turn" after a worked example, by keyboard, on work with nothing to type in: the heading of the work, and one Tab to its first control. */
const WORK = [['Graph a line', 'plane'], ['Step by step', 'replay']];

export default [
  {
    id: 'F40', wcag: '2.4.3', says: 'when a worked example closes on Graph a line and on Step by step, the keyboard is on the heading of the work, and Tab goes into the work',
    run: async (kit) => {
      const read = [];
      for (const [name, question] of WORK) {
        read.push(await kit.withPage({}, async (page) => {
          await page.goto(`${kit.origins.audit}/tests/browser/feedbackTeaches.html?q=${question}&role=classwork&run=${Date.now()}`);
          const player = page.locator('[data-worked-example-player]').first();
          await player.waitFor({ timeout: 20_000 });
          const yourTurn = page.locator('[data-example-your-turn]');
          for (let slide = 0; slide < 40 && !(await yourTurn.count()); slide += 1) {
            await player.locator('button', { hasText: /^Next/ }).first().focus();
            await page.keyboard.press('Enter');
            await page.waitForTimeout(120);
          }
          await yourTurn.focus();
          await page.keyboard.press('Enter');
          await player.waitFor({ state: 'detached' });
          await page.waitForTimeout(500);
          const at = () => page.evaluate(() => {
            const has = document.activeElement;
            const box = has.getBoundingClientRect();
            return {
              heading: has.matches('h1, h2, h3, h4, [role="heading"]'), work: Boolean(has.closest('.mathmaster-question-tool-workspace')),
              seen: box.top >= 0 && box.bottom <= window.innerHeight,
            };
          });
          const landed = { name, first: await kit.focused(page), ...(await at()) };
          await page.keyboard.press('Tab');
          return { ...landed, next: await kit.focused(page), nextInWork: (await at()).work };
        }));
      }
      return [read.every(({ heading, work, seen, nextInWork }) => heading && work && seen && nextInWork), read.map(({ name, first, next }) => `${name}: ${first}, then Tab: ${next}`).join('; ')];
    },
  },
];
