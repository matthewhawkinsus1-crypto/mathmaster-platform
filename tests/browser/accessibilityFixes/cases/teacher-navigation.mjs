/* The teacher's navigation: it stays, and keeps the keyboard, while a screen opens; and its names are whole. */
const NAV = 'nav[aria-label="Teacher dashboard navigation"]';

// The first opening of a screen in a visit, its code a second away.
const slowly = async (page) => {
  await page.route(/\/src\/|\/assets\//, async (route) => { await new Promise((done) => { setTimeout(done, 700); }); await route.fallback().catch(() => {}); });
};

// The same, its code kept back until the function this returns is called.
const held = async (page) => {
  let arrive;
  const here = new Promise((done) => { arrive = done; });
  await page.route(/\/src\/|\/assets\//, async (route) => { await here; await route.fallback().catch(() => {}); });
  return arrive;
};

// Today's view: a class from the class bar, by keyboard.
const classInBar = async (page, name) => {
  await page.locator('.mm-dashboard-content button[aria-haspopup="listbox"]').first().focus();
  await page.keyboard.press('Enter');
  await page.getByRole('listbox', { name: 'Class' }).locator('button', { hasText: name }).first().focus();
  await page.keyboard.press('Enter');
};
const teamsOn = async (page) => {
  const teams = page.locator('[data-teams-sync-class]');
  await teams.first().waitFor({ timeout: 60_000 }).catch(() => {});
  return teams.evaluateAll((parts) => parts.map((part) => part.dataset.teamsSyncClass).join(', ') || 'nothing');
};

// TEAMS (Grade Export) alone kept back, from before the page opens: the idle prefetch may bring it early.
const heldTeams = async (page) => {
  let arrive;
  const here = new Promise((done) => { arrive = done; });
  await page.route(/\/GradeTransferCenter\b/, async (route) => { await here; await route.fallback().catch(() => {}); });
  return arrive;
};

// "Which class?" in the gradebook, answered by keyboard while the screen `next` opens is on its way.
const chosenInGradebook = async (page, next, arrive) => {
  const choice = page.getByRole('region', { name: 'Which class?' }).getByRole('group', { name: 'Classes', exact: true }).getByRole('button', { name: /Algebra II — Period 3/ });
  await choice.waitFor({ timeout: 30_000 });
  await next.click();
  await page.locator('.tw-opening').waitFor();
  await choice.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  arrive();
  return teamsOn(page);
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
    id: 'F23-class', wcag: '2.4.3', says: 'in the new view, a class chosen while TEAMS opens is the class TEAMS opens on',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'teacher-new-home');
      const chooser = page.locator('.tn-class__select');
      await chooser.selectOption('c-alg1-p1');
      // The screen's code waits until another class is chosen.
      const arrive = await held(page);
      await page.locator('nav[aria-label="Teacher places"] [data-place="teams"]').first().click();
      await page.locator('.tw-opening').waitFor();
      await chooser.selectOption('c-alg2-p3');
      await page.waitForTimeout(300);
      arrive();
      const teams = page.locator('[data-teams-sync-class]');
      const there = await teams.first().waitFor({ timeout: 60_000 }).then(() => true, () => false);
      const [bar, on] = [await chooser.inputValue(), await teams.evaluateAll((parts) => parts.map((part) => part.dataset.teamsSyncClass))];
      return [there && bar === 'c-alg2-p3' && on.join() === bar, there ? `the bar says ${bar}, TEAMS shows ${on.join(', ')}` : 'TEAMS never opened'];
    }),
  },
  {
    id: 'F23-bar', wcag: '2.4.3', says: 'in today\'s view, a class chosen from the keyboard while a screen opens does not stop it',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'teacher-home');
      // The screen's code waits until the class is chosen.
      const arrive = await held(page);
      await page.locator(`${NAV} button[title="Analytics"]`).focus();
      await page.keyboard.press('Enter');
      await page.locator('.tw-opening').waitFor();
      await classInBar(page, 'Algebra I — Period 5');
      await page.waitForTimeout(300);
      arrive();
      const there = await page.getByRole('heading', { name: /Suggested instructional groups/ }).first().waitFor({ timeout: 15_000 }).then(() => true, () => false);
      return [there, there ? 'Analytics opened' : 'Analytics never opened'];
    }),
  },
  {
    id: 'F23-export', wcag: '2.4.3', says: 'in today\'s view, Grade Export opens on the class chosen while it opens',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'teacher-home');
      await classInBar(page, 'Algebra II — Period 3');
      const arrive = await held(page);
      await page.locator(`${NAV} button[title="Grade Export"]`).click();
      await page.locator('.tw-opening').waitFor();
      await classInBar(page, 'Algebra I — Period 5');
      await page.waitForTimeout(300);
      arrive();
      const on = await teamsOn(page);
      return [on === 'c-alg1-p5', `chosen c-alg1-p5, Grade Export is on ${on}`];
    }),
  },
  {
    id: 'F23-views', wcag: '2.4.3', says: 'a class chosen after a change of view opens the screen on its way, not one opened before',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'teacher-new-home');
      const place = (id) => page.locator(`nav[aria-label="Teacher places"] [data-place="${id}"]`).first();
      await place('teams').click();
      await page.locator('nav[aria-label="TEAMS screens"]').waitFor({ timeout: 30_000 });
      await page.locator('.tn-menu > summary').click();
      await page.locator('.tn-menu').getByRole('button', { name: /classic/i }).click();
      await page.locator(`${NAV} button[title="Home"]`).click();
      await page.locator('.tw-opening').waitFor({ state: 'detached' });
      const arrive = await held(page);
      await page.locator(`${NAV} button[title="Analytics"]`).click();
      await page.locator('.tw-opening').waitFor();
      await page.getByRole('button', { name: 'Try the new teacher view' }).click();
      await page.locator('.tn-class__select').selectOption('c-alg1-p5');
      await page.waitForTimeout(300);
      arrive();
      const there = await page.getByRole('heading', { name: /Suggested instructional groups/ }).first().waitFor({ timeout: 15_000 }).then(() => true, () => false);
      return [there, there ? 'Analytics opened' : `the screen is "${await page.locator('.mm-dashboard-content').innerText().then((words) => words.trim().split('\n')[0], () => '')}", not Analytics`];
    }),
  },
  {
    id: 'F23-page', wcag: '2.4.3', says: 'in the new view, a class chosen by keyboard on Points & passes while TEAMS opens is the class TEAMS opens on',
    run: (kit) => kit.withPage({}, async (page) => {
      const arrive = await heldTeams(page);
      await kit.openScene(page, 'teacher-new-home');
      await page.keyboard.press('Control+k');
      await page.getByRole('dialog').locator('input').first().fill('Points & passes');
      await page.getByRole('dialog').getByRole('option', { name: /Points & passes/ }).or(page.getByRole('dialog').getByRole('button', { name: /Points & passes/ })).first().click();
      const choice = page.getByRole('group', { name: 'Choose a class' }).getByRole('button', { name: 'Algebra II — Period 3', exact: true });
      await choice.waitFor({ timeout: 30_000 });
      await page.locator('nav[aria-label="Teacher places"] [data-place="teams"]').first().click();
      await page.locator('.tw-opening').waitFor();
      await choice.focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      arrive();
      const on = await teamsOn(page);
      return [on === 'c-alg2-p3', `chosen c-alg2-p3, TEAMS shows ${on}`];
    }),
  },
  // The gradebook's own chooser, "Which class?", is drawn in both views.
  {
    id: 'F23-gradebook', wcag: '2.4.3', says: 'in the new view, a class chosen by keyboard in the Gradebook while TEAMS opens is the class TEAMS opens on',
    run: (kit) => kit.withPage({}, async (page) => {
      const arrive = await heldTeams(page);
      await kit.openScene(page, 'teacher-new-home');
      await page.keyboard.press('Control+k');
      await page.getByRole('dialog').locator('input').first().fill('Gradebook');
      await page.getByRole('dialog').getByRole('option', { name: /Gradebook/ }).or(page.getByRole('dialog').getByRole('button', { name: /Gradebook/ })).first().click();
      const on = await chosenInGradebook(page, page.locator('nav[aria-label="Teacher places"] [data-place="teams"]').first(), arrive);
      return [on === 'c-alg2-p3', `chosen c-alg2-p3, TEAMS shows ${on}`];
    }),
  },
  {
    id: 'F23-gradebook-today', wcag: '2.4.3', says: 'the same in today\'s view, for Grade Export',
    run: (kit) => kit.withPage({}, async (page) => {
      const arrive = await heldTeams(page);
      await kit.openScene(page, 'teacher-home');
      await page.locator(`${NAV} button[title="Grades"]`).click();
      const on = await chosenInGradebook(page, page.locator(`${NAV} button[title="Grade Export"]`), arrive);
      return [on === 'c-alg2-p3', `chosen c-alg2-p3, Grade Export shows ${on}`];
    }),
  },
  // The top bar chooses a class itself for these two, which need one.
  ...[['weekly', 'Weekly Path'], ['pacing', 'Pacing']].map(([id, name]) => ({
    id: `F23-${id}`, wcag: '2.4.3', says: `in the new view, with no class chosen, ${name} opens from the Library`,
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'teacher-new-plan', 'library');
      const tab = page.locator('nav[aria-label="Plan screens"]').getByRole('button', { name, exact: true });
      await tab.click();
      const there = await page.waitForFunction((words) => [...document.querySelectorAll('nav[aria-label="Plan screens"] [aria-current]')].some((button) => button.innerText.trim() === words) && !document.querySelector('.tw-opening'), name, { timeout: 15_000 }).then(() => true, () => false); // eslint-disable-line no-undef
      return [there, there ? `${name} opened` : `${name} never opened`];
    }),
  })),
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
