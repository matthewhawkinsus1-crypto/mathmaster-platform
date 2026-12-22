/* The teacher's navigation: it stays, and keeps the keyboard, while a screen opens; and its names are whole. */
const NAV = 'nav[aria-label="Teacher dashboard navigation"]';

// The first opening of a screen in a visit, its code a second away.
const slowly = async (page) => {
  await page.route(/\/src\/|\/assets\//, async (route) => { await new Promise((done) => { setTimeout(done, 700); }); await route.fallback().catch(() => {}); });
};

export default [
  {
    id: 'F23', wcag: '2.4.3', says: 'opening a screen for the first time keeps the navigation and the keyboard, and says so',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'teacher-home');
      await slowly(page);
      const read = [];
      for (const [name, there] of [['Assignments', /^Assignments/], ['Analytics', /Suggested instructional groups/]]) {
        await kit.listen(page);
        await page.locator(`${NAV} button[title="${name}"]`).focus();
        await page.keyboard.press('Enter');
        let kept = true;
        for (let wait = 0; wait < 40 && !await page.getByRole('heading', { name: there }).count(); wait += 1) {
          kept = kept && await page.locator(NAV).isVisible();
          await page.waitForTimeout(50);
        }
        await page.getByRole('heading', { name: there }).first().waitFor({ timeout: 60_000 });
        await page.waitForTimeout(400);
        read.push({ name, kept, focus: await kit.focused(page), heard: await kit.heard(page) });
      }
      return [
        read.every((entry) => entry.kept && entry.focus.startsWith('button') && entry.focus.includes(entry.name) && entry.heard.includes('Opening the screen…') && entry.heard.at(-1) === 'The screen is open.'),
        read.map((entry) => `${entry.name}: the navigation ${entry.kept ? 'stayed' : 'went away'}, focus on ${entry.focus}, heard ${entry.heard.length ? `"${entry.heard.join('", "')}"` : 'nothing'}`).join('; '),
      ];
    }),
  },
  {
    id: 'F23-new', wcag: '2.4.3', says: 'the same in the new teacher view',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'teacher-new-home');
      await slowly(page);
      await kit.listen(page);
      const rail = page.locator('nav[aria-label="Teacher places"]');
      const place = rail.locator('[data-place="grading"]').first();
      await place.focus();
      await page.keyboard.press('Enter');
      let kept = true;
      const screens = page.locator('nav[aria-label="Grading screens"]');
      for (let wait = 0; wait < 200 && !await screens.isVisible(); wait += 1) { kept = kept && await rail.first().isVisible(); await page.waitForTimeout(50); }
      await screens.waitFor({ timeout: 60_000 });
      await page.waitForTimeout(600);
      const [focus, heard] = [await kit.focused(page), await kit.heard(page)];
      return [kept && focus.includes('Grading') && heard.includes('The screen is open.'), `the navigation ${kept ? 'stayed' : 'went away'}, focus on ${focus}, heard ${heard.length ? `"${heard.join('", "')}"` : 'nothing'}`];
    }),
  },
  {
    id: 'F23-press', wcag: '2.4.3', says: 'a press while a screen opens does not land on the screen before it',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'teacher-home');
      const chip = page.getByRole('button', { name: /Algebra II — Period 3/ }).first();
      const place = await chip.boundingBox();
      await slowly(page);
      await page.locator(`${NAV} button[title="Analytics"]`).click();
      await page.waitForTimeout(100);
      await page.mouse.click(place.x + place.width / 2, place.y + place.height / 2);
      const heading = page.getByRole('heading', { name: /Suggested instructional groups/ }).first();
      const there = await heading.waitFor({ timeout: 20_000 }).then(() => true, () => false);
      return [there, there ? 'Analytics opened' : 'the press took the teacher somewhere else'];
    }),
  },
  {
    id: 'F19', wcag: '1.4.12', says: 'the names in the navigation are whole with the criterion\'s text spacing',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'teacher-home');
      await page.addStyleTag({ content: '* { letter-spacing: .12em !important; word-spacing: .16em !important; line-height: 1.5 !important; }' });
      await page.waitForTimeout(300);
      const names = await page.locator(`${NAV} button[title] span:not([aria-hidden])`).evaluateAll((spans) => spans.map((span) => [span.innerText, span.scrollWidth > span.clientWidth + 1 && getComputedStyle(span).overflow === 'hidden' || span.getBoundingClientRect().right > span.closest('nav').getBoundingClientRect().right])); // eslint-disable-line no-undef
      const cut = names.filter(([, short]) => short).map(([name]) => name);
      return [names.length > 10 && !cut.length, `${names.length} names, ${cut.length} cut${cut.length ? `: ${cut.join(', ')}` : ''}`];
    }),
  },
];
