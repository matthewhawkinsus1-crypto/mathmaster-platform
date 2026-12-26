/* "Choose a question": the arrows look, Enter goes, and a mouse still goes at once. */
// The question on the screen, as the numbered buttons above it say.
const current = (page) => page.locator('.mathmaster-question-number.is-current').first().evaluate((element) => element.textContent.trim());
const moved = (page, from) => page.waitForFunction((before) => document.querySelector('.mathmaster-question-number.is-current')?.textContent.trim() !== before, from, { timeout: 5_000 }); // eslint-disable-line no-undef
const openQuestion = async (kit, page) => { await kit.openScene(page, 'student-assignments', 'completed-section'); };

export default [
  {
    id: 'F5', wcag: '3.2.2', says: 'arrow keys move through "Choose a question" without leaving it, and Enter opens the question chosen',
    run: (kit) => kit.withPage({}, async (page) => {
      await openQuestion(kit, page);
      const chooser = page.getByLabel('Choose a question');
      const from = await current(page);
      await chooser.focus();
      const names = [];
      for (const key of ['ArrowDown', 'ArrowUp', 'ArrowDown']) {
        await page.keyboard.press(key);
        await page.waitForTimeout(700);
        names.push(await chooser.evaluate((element) => element.selectedOptions[0].textContent));
      }
      const [held, stayed] = [await kit.focused(page), await current(page) === from];
      const shown = await page.getByText('Press Enter to go').isVisible();
      const node = (await kit.tree(page)).find((entry) => entry.name === 'Choose a question');
      await page.keyboard.press('Enter');
      await moved(page, from);
      const ok = held.startsWith('select') && stayed && shown && names[0] !== names[1] && names[0] === names[2] && /press Enter/.test(node.description);
      return [ok, `after three arrows focus is on ${held}, the page ${stayed ? 'stayed' : 'moved'}, the list read ${names.join(' then ')}; Enter went from question ${from} to ${await current(page)}; told "${node.description}"`];
    }),
  },
  {
    id: 'F5-leave', wcag: '3.2.1', says: 'leaving the list without Enter leaves the student where they were',
    run: (kit) => kit.withPage({}, async (page) => {
      await openQuestion(kit, page);
      const chooser = page.getByLabel('Choose a question');
      const read = () => chooser.evaluate((element) => element.selectedOptions[0].textContent);
      const before = [await read(), await current(page)];
      await chooser.focus();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Tab');
      await page.waitForTimeout(700);
      const after = [await read(), await current(page)];
      return [before.join() === after.join(), `${before.join(', question ')} before; ${after.join(', question ')} after`];
    }),
  },
  {
    id: 'F5-mouse', wcag: '3.2.2', says: 'a choice made in the open list still goes at once',
    run: (kit) => kit.withPage({}, async (page) => {
      await openQuestion(kit, page);
      const chooser = page.getByLabel('Choose a question');
      const from = await current(page);
      await chooser.dispatchEvent('pointerdown');
      await chooser.selectOption({ index: await chooser.evaluate((element) => element.selectedIndex + 1) });
      await moved(page, from);
      return [true, 'the page went to the question chosen'];
    }),
  },
];
