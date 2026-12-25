/* "Assign to class" in the Library opens the lesson's dates and classes on another screen: the keyboard goes with it. */
const pressed = async (page, button) => { await button.focus(); await page.keyboard.press('Enter'); };
const casesFor = ([mark, library, where, assignments]) => [
  {
    id: `G6${mark}`, wcag: '2.4.3', says: `${where}"Assign to class" takes the keyboard to the lesson's dates and classes, and Cancel leaves it by the lesson`,
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, ...library);
      await pressed(page, page.getByRole('button', { name: 'Assign to class' }).first());
      const due = page.getByLabel('Regular due');
      await due.waitFor({ timeout: 30_000 });
      await page.waitForTimeout(900);
      const opened = await kit.focused(page);
      const inWindow = await page.evaluate(() => { const { top } = document.activeElement.getBoundingClientRect(); return top >= 0 && top < window.innerHeight; }); // eslint-disable-line no-undef
      await page.keyboard.press('Tab');
      const next = await due.evaluate((box) => box === document.activeElement); // eslint-disable-line no-undef
      await pressed(page, page.getByRole('group', { name: /^Dates and classes/ }).or(due.locator('xpath=ancestor::div[1]')).first().getByRole('button', { name: 'Cancel' }));
      await due.waitFor({ state: 'detached' });
      await page.waitForTimeout(400);
      const closed = await kit.focused(page);
      return [/^div "Dates and classes: ./.test(opened) && inWindow && next && /^(summary|button) "./.test(closed), `after the press: ${opened}${inWindow ? '' : ', out of the window'}; one Tab on: ${next ? 'Regular due' : 'elsewhere'}; after Cancel: ${closed}`];
    }),
  },
  {
    id: `G6-menu${mark}`, wcag: '2.4.3', says: `${where}dates and classes opened from a lesson's own menu leave the keyboard on the menu's button, and Cancel gives it back`,
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, ...assignments);
      const card = page.locator('[data-assignment-card]').filter({ has: page.locator('[aria-haspopup="menu"]') }).first();
      const menu = card.locator('[aria-haspopup="menu"]').first();
      const onMenu = () => menu.evaluate((button) => button === document.activeElement); // eslint-disable-line no-undef
      const due = card.getByLabel('Regular due');
      const cancel = card.getByRole('button', { name: 'Cancel' });
      const open = async () => {
        await pressed(page, menu);
        await pressed(page, page.getByRole('menuitem', { name: /dates/i }).first());
        await due.waitFor({ timeout: 30_000 });
        await page.waitForTimeout(500);
      };
      await open();
      const opened = await onMenu();
      await pressed(page, cancel);
      await due.waitFor({ state: 'detached' });
      await page.waitForTimeout(400);
      const closed = [await onMenu(), await kit.focused(page)];
      // Closed while the keyboard is somewhere else: it stays there.
      await open();
      const elsewhere = page.locator('nav button').first();
      await elsewhere.focus();
      await cancel.evaluate((button) => button.click());
      await due.waitFor({ state: 'detached' });
      await page.waitForTimeout(400);
      const left = await elsewhere.evaluate((button) => button === document.activeElement); // eslint-disable-line no-undef
      return [opened && closed[0] && left, `once open: ${opened ? 'the menu button' : 'elsewhere'}; after Cancel: ${closed[1]}; from elsewhere: ${left ? 'left there' : 'moved'}`];
    }),
  },
];

/* With a class selected, the lesson leaves the list as its form closes, and its whole group with it. */
const withClassSelected = {
  id: 'G6-class', wcag: '2.4.3', says: 'with a class selected, "Assign to class" takes the keyboard to the lesson\'s dates and classes, and Cancel leaves it on the heading of the list',
  run: (kit) => kit.withPage({}, async (page) => {
    await kit.openScene(page, 'teacher-library');
    const sidebar = (name) => page.locator('nav').getByRole('button', { name, exact: true }).first().click();
    await sidebar('Classes');
    await page.getByRole('button', { name: /Algebra II — Period 3/ }).first().click();
    await page.getByText("Today's lessons").first().waitFor();
    await sidebar('Library');
    await page.getByPlaceholder('Search title or folder').fill('Quadratics — Lesson 1');
    await pressed(page, page.getByRole('button', { name: 'Assign to class' }).first());
    const due = page.getByLabel('Regular due');
    await due.waitFor({ timeout: 30_000 });
    await page.waitForTimeout(900);
    const opened = await kit.focused(page);
    await pressed(page, page.locator('[data-assignment-card]').filter({ has: due }).getByRole('button', { name: 'Cancel' }));
    await due.waitFor({ state: 'detached' });
    await page.waitForTimeout(400);
    const gone = await page.locator('details', { hasText: 'Library copies' }).count() === 0;
    const closed = await kit.focused(page);
    return [/^div "Dates and classes: ./.test(opened) && gone && /^h2 "Assignments/.test(closed), `after the press: ${opened}; after Cancel: ${closed}${gone ? '' : ' (the group is still there)'}`];
  }),
};

export default [withClassSelected, ...[['', ['teacher-library'], '', ['teacher-assignments']], ['-new', ['teacher-new-plan', 'library'], 'in the new view, ', ['teacher-new-plan', 'assignments']]].flatMap(casesFor)];
