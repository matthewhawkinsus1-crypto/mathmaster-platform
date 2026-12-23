/*
 * How each guide is walked, step by step (walk.mjs). One function per step of
 * the guide, in order. A step presses only what the guide names: `press`,
 * `fill` and `tick` take the guide's own token, so a guide that says the wrong
 * word finds nothing and the walk fails. `ring` takes the step's picture, with
 * a ring round what the teacher is to look at. Whatever a walk does beyond
 * that (choosing a student, going to 11:47) is written out here.
 */
const LESSON = 'Systems of Equations — Lesson 3: Elimination';
const EARLIER = 'Systems of Equations — Lesson 2: Substitution';
const CLASS = 'Algebra II — Period 3';
const student = (page, name) => page.locator('main strong', { hasText: name }).first().locator('xpath=ancestor::div[contains(@style,"space-between")][1]');
const dolRow = (page) => page.locator('main .tw-lesson-section, main [data-lesson-section], main li, main div').filter({ hasText: /^DOL/ }).filter({ has: page.getByRole('button', { name: /\+1 attempt/ }) }).last();

export const WALKS = {
  'first-sign-in': [
    async ({ go, ring, page }) => { await go('setup', 'access'); await ring(page.getByRole('heading', { name: 'Class join codes' })); },
    async ({ press, ring, button }) => { await ring(button('access.create').first()); await press('access.create'); },
    async ({ page, ring }) => { await ring(page.getByText(/^MATH\d+$/).first()); },
    async ({ page, scene, press, ring, button }) => { await scene('&signedOut=1&as=student'); await press('login.student'); await ring(button('login.first')); await press('login.first'); void page; },
    async ({ fill, ring, button, page }) => {
      await fill('login.id', '910014'); await fill('login.code', 'MATH42'); await fill('login.pin', '2580'); await fill('login.again', '2580');
      await ring(page.locator('form').first(), { at: 'bottom' }); await button('login.set').waitFor();
    },
    async ({ go, scene, press, ring, page, button }) => {
      await scene(''); await go('setup', 'access'); await page.getByLabel('Search students').fill('Period 1'); await press('access.refresh');
      await ring(page.getByText('PIN set', { exact: true }).first()); await button('access.refresh').waitFor();
    },
  ],
  'reset-pin': [
    async ({ go, ring, page }) => { await go('setup', 'access'); await ring(page.locator('nav.tn-tabs, nav').getByRole('button', { name: /Accounts|Student Access/ }).first()); },
    async ({ page, fill, ring }) => { await fill('access.search', 'Castillo'); await ring(page.getByLabel('Search students')); },
    async ({ press, ring, button }) => { await ring(button('access.reset')); await press('access.reset'); },
    async ({ page, ring }) => { await ring(student(page, 'Castillo').getByText('PIN reset pending')); },
    async ({ scene, press, ring, page }) => { await scene('&signedOut=1&as=student'); await press('login.student'); await press('login.first'); await ring(page.getByText('Choose a PIN', { exact: true }).first().locator('xpath=ancestor::label[1]')); },
  ],
  'bell-times': [
    async ({ go, ring, page }) => { await go('setup', 'classes'); await ring(page.getByRole('button', { name: 'Use A Day Today' }).locator('xpath=..')); },
    async ({ press, ring, page, button }) => { await ring(button('bell.aDay')); await press('bell.aDay'); void page; },
    async ({ page, ring }) => {
      const row = page.locator('main tr', { has: page.getByLabel('Period 3 start time') }).first();
      await page.getByLabel('Period 3 meets on this day').first().check();
      await page.getByLabel('Period 3 start time').first().fill('10:35'); await page.getByLabel('Period 3 end time').first().fill('11:50');
      await page.getByLabel('Period 2 meets on this day').first().uncheck();
      await ring(row);
    },
    async ({ press, ring, button, page }) => {
      await press('bell.bDay'); await page.getByLabel('Period 3 start time').first().fill('10:35'); await page.getByLabel('Period 3 end time').first().fill('11:50');
      await ring(button('bell.bDay'));
    },
    async ({ press, ring, button, says }) => { await ring(button('bell.save')); await press('bell.save'); await says('A/B schedule saved'); },
  ],
  'assign-saved-lesson': [
    async ({ prepareLesson, chooseClass, ring, classBox }) => { await prepareLesson(); await chooseClass(null); await ring(classBox()); },
    async ({ go, press, ring, page }) => {
      await go('plan', 'library'); const card = page.getByRole('button', { name: 'Assign to class' }).last();
      const lesson = page.locator('main div').filter({ hasText: /Functions — Connected/ }).filter({ has: page.getByRole('button', { name: 'Assign to class' }) }).last();
      const button = (await lesson.count()) ? lesson.getByRole('button', { name: 'Assign to class' }).last() : card;
      await ring(button); await press('library.assign', { on: button });
    },
    async ({ fill, ring, page }) => { await fill('dates.due', '2026-12-17T23:59'); await fill('dates.late', '2026-12-18T23:59'); await ring(page.getByLabel('Regular due').locator('xpath=ancestor::label[1]')); },
    async ({ page, press, ring, button }) => { await page.getByLabel(new RegExp(`^\\s*${CLASS} · Period 3`)).first().check(); await ring(button('dates.save')); await press('dates.save'); },
    async ({ press, ring, button, page, says }) => { await page.locator('[role=dialog]').last().waitFor(); await ring(button('review.create')); await press('review.create'); await says(/^Functions — Connected Representations/); },
  ],
  'build-lesson': [
    async ({ go, press, ring, button }) => { await go('plan', 'assignments'); await ring(button('build.open')); await press('build.open'); },
    async ({ page, fill, ring }) => {
      await page.getByLabel('Course').first().selectOption('algebra2');
      await fill('build.topic', 'Solving systems of equations by substitution. Students choose which variable to replace, and check the answer in both equations.');
      await ring(page.getByLabel('What are students learning or practicing?'));
    },
    async ({ page, ring }) => { await ring(page.locator('main label', { hasText: /^\s*DOL/ }).first().locator('xpath=ancestor::div[1]')); },
    async ({ press, ring, button, page }) => { await ring(button('build.go')); await press('build.go'); await page.locator('[role=dialog]').last().waitFor({ timeout: 20000 }); },
    async ({ page, ring }) => { await ring(page.locator('[role=dialog]').last().getByText('What students will actually do').first().locator('xpath=..')); },
    async ({ press, ring, button, page, says, look }) => {
      const dialog = page.locator('[role=dialog]').last();
      await button('review.library').waitFor(); await ring(button('review.library'));
      // The guide's other way: a class, a date, and the same button now gives it out.
      await dialog.getByLabel('Regular due date').fill('2026-12-17T23:59'); await dialog.getByLabel(new RegExp(`^\\s*${CLASS} · Period 3`)).check();
      await button('review.create').waitFor(); await look(); await dialog.getByLabel(new RegExp(`^\\s*${CLASS} · Period 3`)).uncheck();
      await press('review.library'); await says(/library/i);
    },
  ],
  'dol-open-close': [
    async ({ chooseClass, go, ring, page }) => { await chooseClass(CLASS); await go('class', 'classesWorkspace'); await ring(page.getByText(/^Today's schedule:/).first().locator('xpath=..')); },
    async ({ page, ring, press }) => { await ring(dolRow(page)); await press('dol.earlier'); },
    async ({ press, ring, page, button }) => { await press('dol.open'); await ring(button('dol.confirmOpen')); await press('dol.confirmOpen'); void page; },
    async ({ press, ring, button, says, page }) => { await button('dol.more').first().waitFor(); await ring(button('dol.close').first()); await press('dol.close'); await press('dol.confirmClose'); await says('DOL closed'); void page; },
    async ({ press, ring, button, says, page }) => { await button('dol.reopen').first().waitFor(); await ring(button('dol.reopen').first()); await press('dol.reopen'); await press('dol.reopen', { on: page.locator('[role=dialog], [role=alertdialog]').last().getByRole('button', { name: 'Reopen DOL' }) }); await says('DOL reopened'); },
  ],
  'more-tries': [
    async ({ chooseClass, go, ring, page }) => { await chooseClass(CLASS); await go('class', 'classesWorkspace'); await ring(page.getByText(/^Today's schedule:/).first().locator('xpath=..')); },
    async ({ press, ring, button, says }) => { await press('dol.try'); await ring(button('dol.confirmTry')); await press('dol.confirmTry'); await says('Extra DOL attempt granted'); },
    async ({ go, page, ring }) => { await go('grading', 'grades'); await page.getByLabel('Gradebook assignment').selectOption({ label: await page.getByLabel('Gradebook assignment').locator('option', { hasText: LESSON }).first().innerText() }); await ring(page.getByLabel('Gradebook assignment')); },
    async ({ page, ring, press }) => { const row = page.locator('main tr', { hasText: 'Ellis, Gray' }); await ring(row.getByRole('button', { name: 'Details' })); await press('grades.details', { on: row.getByRole('button', { name: 'Details' }) }); },
    async ({ press, ring, button, says }) => { await ring(button('grades.try')); await press('grades.try'); await press('dol.confirmTry'); await says('Extra DOL attempt granted'); },
  ],
  'extra-time': [
    async ({ chooseClass, go, ring, classBox }) => { await chooseClass(CLASS); await go('grading', 'grades'); await ring(classBox()); },
    async ({ page, ring }) => { await page.getByLabel('Gradebook assignment').selectOption({ label: await page.getByLabel('Gradebook assignment').locator('option', { hasText: EARLIER }).first().innerText() }); await ring(page.getByLabel('Gradebook assignment')); },
    async ({ page, ring, press }) => { const row = page.locator('main tr', { hasText: 'Ellis, Gray' }); await ring(row.getByRole('button', { name: 'Details' })); await press('grades.details', { on: row.getByRole('button', { name: 'Details' }) }); },
    async ({ press, ring, button }) => { await ring(button('extra.give')); await press('extra.give'); },
    async ({ page, press, ring, says }) => { await page.locator('[data-extra-time-form] input').fill('2026-12-21T16:00'); await ring(page.locator('[data-extra-time-form]')); await press('extra.give'); await says(/Done\. .* full credit until Mon, Dec 21/); },
  ],
  'message-family': [
    async ({ go, press, ring, button }) => { await go('families', 'parentContacts'); await ring(button('family.message').first()); await press('family.message'); },
    async ({ page, fill, press, ring }) => { await fill('family.sign', 'Ms. Sample'); await page.getByLabel('Tutoring times (left out when empty)').fill('Tuesday, 4:15 to 5:00'); await ring(page.locator('.mm-outreach__settings')); await press('family.save'); },
    async ({ page, ring }) => { await page.locator('.mm-outreach__controls select').first().selectOption({ index: 0 }); const row = page.locator('.mm-outreach__roster li', { hasText: 'Ellis, Gray' }); await row.locator('input').check(); await ring(row); },
    async ({ press, ring, button }) => { await press('family.plan'); await press('family.email'); await ring(button('family.draft')); await press('family.draft'); },
    async ({ page, press, ring, button }) => { await page.locator('.mm-outreach__card textarea').waitFor(); await ring(page.locator('.mm-outreach__card textarea'), { at: 'bottom' }); await button('family.outlook').waitFor(); await press('family.outlook'); },
    async ({ press, ring, button, says }) => { await ring(button('family.sent')); await press('family.sent'); await says('Recorded in Parent Contacts as an email.'); },
  ],
  'send-to-teams': [
    async ({ go, ring, page }) => { await go('teams', 'gradeTransfer'); await ring(page.getByText('Not linked to TEAMS').first().locator('xpath=ancestor::*[self::section or self::article or self::div][2]')); },
    async ({ page, fill, press, ring, says }) => { await fill('teams.section', '4021-3'); await ring(page.getByLabel('TEAMS section(s)').first()); await press('teams.save'); await says('Linked to TEAMS'); },
    async ({ press, ring, button }) => { await ring(button('teams.send').first()); await press('teams.send'); },
    async ({ page, ring }) => { await ring(page.getByText(/^Sent \d+ lesson sections/).first()); },
  ],
};

/*
 * "If it does not work", where the answer has something to press or look for
 * that no step walks. The key is the guide and the line's number. The audit of
 * 22 December 2026 found two of these wrong while every step was right.
 */
export const TROUBLES = {
  'bell-times 1': async ({ go, press, page, fillTimes, look }) => {
    await go('setup', 'classes');
    // The fixture's school day already has special times; a teacher's does not.
    await press('bell.special'); await page.getByRole('button', { name: "Remove Today's Special Times" }).click(); await look();
    if (await page.locator('details[open]').getByLabel('Period 3 start time').count()) throw new Error('there are time boxes before the button is pressed');
    await press('bell.createSpecial'); await fillTimes('details[open]'); await press('bell.save');
  },
  'reset-pin 1': async ({ go, page, look }) => {
    await go('setup', 'access'); await look();
    const row = page.getByText('No PIN yet', { exact: true }).last().locator('xpath=ancestor::div[.//button][1]');
    const reset = row.getByRole('button', { name: 'Reset PIN' }); await reset.waitFor();
    if (await reset.isEnabled()) throw new Error('the button works on a student with no PIN');
  },
};
