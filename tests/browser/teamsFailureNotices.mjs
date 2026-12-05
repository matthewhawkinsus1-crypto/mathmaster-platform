// PARENT CONTACT → FAILURE NOTICES, IN A REAL BROWSER.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/teamsFailureNotices.mjs
//
// At 1440×900 and 390×844, light and dark, through rendered controls only:
//   - Parent Contact opens Failure notices from its own button;
//   - the students below 70 are listed, all ticked, with TEAMS average, the
//     TEAMS read time and last contact; Ada's failure notice 2 days ago warns;
//   - unticking one changes the button's count;
//   - Send through TEAMS opens a confirm naming the class and the families;
//     Cancel sends nothing; Send queues exactly the ticked students with the
//     confirmed count and the message as edited;
//   - the status follows the job by itself (queued → sending → sent), and
//     "Check TEAMS" offers It was sent and Send again;
//   - Send again on "Check TEAMS" asks first ("…get it twice");
//   - off disables Send; the root administrator turns the switch on after a
//     confirm that says there is no test mode;
//   - a late answer for an earlier request never replaces the newer one;
//   - nothing scrolls sideways.
// Screenshots: SCREENSHOTS_DIR (default tests/browser/artifacts/teamsFailureNotices).
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const SHOTS = process.env.SCREENSHOTS_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/teamsFailureNotices');
mkdirSync(SHOTS, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const browser = await chromium.launch({ args: ['--no-sandbox'] });

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

const VIEWPORTS = [{ name: '1440x900', width: 1440, height: 900 }, { name: '390x844', width: 390, height: 844 }];
const THEMES = ['light', 'dark'];

const open = async ({ viewport, theme, mode = 'on', admin = false }) => {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => check(false, `${viewport.name} ${theme}: page error`, error.message));
  await page.goto(`${ORIGIN}/tests/browser/teamsFailureNotices.html?theme=${theme}&mode=${mode}${admin ? '&admin=1' : ''}`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Failure notices' }).click();
  await page.locator('[data-teams-notices]').waitFor();
  await page.getByRole('list', { name: 'Students' }).waitFor();
  return { page, context };
};
const noSidewaysScroll = async (page, label) => {
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(wide <= 1, `${label}: nothing scrolls sideways`, `${wide}px`);
};
const shot = async (page, name, fullPage = false) => page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage });

for (const viewport of VIEWPORTS) {
  for (const theme of THEMES) {
    const label = `${viewport.name} ${theme}`;
    const { page, context } = await open({ viewport, theme });
    const rows = page.locator('.mm-notices__row');
    check(await rows.count() === 4, `${label}: four students below 70 listed`);
    check(await page.locator('.mm-notices__row input:checked').count() === 4, `${label}: all ticked`);
    check(await page.getByText('TEAMS read Fri, 12/4').count() === 1 || await page.getByText(/TEAMS read /).count() === 1, `${label}: TEAMS read time shown`);
    check(await page.locator('.mm-notices__row', { hasText: 'Ada Lovelace' }).getByText(/Failure notice sent/).count() === 1, `${label}: Ada's recent failure notice warns`);
    check(await page.locator('.mm-notices__row', { hasText: 'Calvin' }).getByText(/Last contact: .*11\/20/).count() === 1, `${label}: Cal's last contact shown`);
    check(await page.getByRole('button', { name: /Send through TEAMS \(4 families\)/ }).count() === 1, `${label}: Send names 4 families`);
    await noSidewaysScroll(page, label);
    await shot(page, `${label}-1-list`);
    await shot(page, `${label}-2-full-page`, true);

    await page.getByLabel('Dee Nguyen').uncheck();
    check(await page.getByRole('button', { name: /Send through TEAMS \(3 families\)/ }).count() === 1, `${label}: unticking one makes 3`);
    await page.getByLabel('Subject').fill('Algebra I: grade below 70');

    await page.getByRole('button', { name: /Send through TEAMS/ }).click();
    const dialog = page.getByRole('alertdialog');
    check(await dialog.getByRole('button', { name: 'Cancel' }).evaluate((node) => node === document.activeElement), `${label}: Cancel has the focus first`);
    check(await dialog.getByText('Send the failure notice for Period 3 to 3 families through TEAMS?').count() === 1, `${label}: the confirm names the class and families`);
    check(await dialog.getByText('1 of them got a failure notice in the last 7 days.').count() === 1, `${label}: the confirm repeats the recent warning`);
    await shot(page, `${label}-3-confirm`);
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    let queued = await page.evaluate(() => window.__teamsNotices.calls.filter(([name]) => name === 'queue').length);
    check(queued === 0, `${label}: Cancel queues nothing`);

    await page.getByRole('button', { name: /Send through TEAMS/ }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Send' }).click();
    await page.getByText(/Queued for 3 families/).waitFor();
    const sent = await page.evaluate(() => window.__teamsNotices.calls.find(([name]) => name === 'queue')?.[1]);
    check(JSON.stringify(sent?.studentIds) === JSON.stringify(['u-ada', 'u-cal', 'u-fay']), `${label}: queued exactly the ticked students`, JSON.stringify(sent?.studentIds));
    check(sent?.familyCount === 3 && sent?.subject === 'Algebra I: grade below 70' && sent?.kind === 'failure', `${label}: with the confirmed count and the edited subject`);
    check(await page.locator('[data-state="queued"]').getByText(/Waiting for the extension/).count() === 1, `${label}: status says it waits for the extension`);
    check(await page.getByRole('button', { name: /Send through TEAMS/ }).isDisabled(), `${label}: no second send while one is on its way`);
    await shot(page, `${label}-4-queued`, true);

    await page.evaluate(() => window.__teamsNotices.advance('sending'));
    await page.locator('[data-state="sending"]').waitFor({ timeout: 10000 });
    check(true, `${label}: status follows the job by itself (sending)`);
    await page.evaluate(() => window.__teamsNotices.advance('sent'));
    await page.locator('[data-state="sent"]').getByText('Sent to 3 families.').waitFor({ timeout: 10000 });
    check(true, `${label}: status reaches Sent to 3 families`);
    await shot(page, `${label}-5-sent`, true);
    await noSidewaysScroll(page, `${label} after send`);
    await context.close();
  }
}

// Check TEAMS: the teacher decides.
{
  const { page, context } = await open({ viewport: VIEWPORTS[0], theme: 'light' });
  await page.getByRole('button', { name: /Send through TEAMS/ }).click();
  await page.keyboard.press('Escape');
  check(await page.getByRole('alertdialog').count() === 0 && await page.evaluate(() => window.__teamsNotices.calls.filter(([name]) => name === 'queue').length) === 0, 'Escape closes the confirm and queues nothing');
  await page.getByRole('button', { name: /Send through TEAMS/ }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Send' }).click();
  await page.getByText(/Queued for 4 families/).waitFor();
  await page.evaluate(() => window.__teamsNotices.advance('unknown'));
  const job = page.locator('[data-state="unknown"]');
  await job.waitFor({ timeout: 10000 });
  check(await job.getByRole('button', { name: 'It was sent' }).count() === 1 && await job.getByRole('button', { name: 'Send again' }).count() === 1, 'unknown: It was sent and Send again');
  await shot(page, '1440x900 light-6-check-teams', true);
  // Send again on an email that may have gone asks first; Cancel sends nothing.
  await job.getByRole('button', { name: 'Send again' }).click();
  const again = page.getByRole('alertdialog');
  check(await again.getByText('If TEAMS already sent it, these 4 families get it twice.').count() === 1, 'Send again on Check TEAMS: the confirm says they get it twice');
  await shot(page, '1440x900 light-6b-send-again-confirm');
  await again.getByRole('button', { name: 'Cancel' }).click();
  check(await page.evaluate(() => window.__teamsNotices.calls.filter(([name]) => name === 'resolve').length) === 0, 'Send again: Cancel resolves nothing');
  await job.getByRole('button', { name: 'It was sent' }).click();
  await page.locator('[data-state="sent"]').waitFor();
  check(true, 'It was sent: the job shows sent');
  await context.close();
}

// Off; a teacher cannot turn it; the root administrator turns it on after a confirm.
{
  const { page, context } = await open({ viewport: VIEWPORTS[0], theme: 'light', mode: 'off' });
  check(await page.getByText(/Emails to families through TEAMS are turned off/).count() === 1, 'off: the banner says so');
  check(await page.getByRole('button', { name: /Send through TEAMS/ }).isDisabled(), 'off: Send is disabled');
  check(await page.getByRole('button', { name: 'Turn on' }).count() === 0, 'off: a teacher sees no switch');
  await shot(page, `${VIEWPORTS[0].name} light-8-off`);
  await context.close();
}
for (const viewport of VIEWPORTS) {
  const { page, context } = await open({ viewport, theme: 'light', mode: 'off', admin: true });
  await page.getByRole('button', { name: 'Turn on' }).click();
  const dialog = page.getByRole('alertdialog');
  check(await dialog.getByText(/There is no test mode: every email sent goes to the real parents on file in TEAMS/).count() === 1, `${viewport.name} switch: the confirm says there is no test mode`);
  await shot(page, `${viewport.name} light-7-switch-confirm`);
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  check(await page.evaluate(() => window.__teamsNotices.calls.filter(([name]) => name === 'switch').length) === 0, `${viewport.name} switch: Cancel changes nothing`);
  await page.getByRole('button', { name: 'Turn on' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Turn on' }).click();
  await page.getByText('Emails through TEAMS are on.').waitFor();
  check(JSON.stringify(await page.evaluate(() => window.__teamsNotices.calls.filter(([name]) => name === 'switch').map(([, input]) => input))) === '[{"mode":"on"}]', `${viewport.name} switch: turned on once`);
  check(await page.getByRole('button', { name: /Send through TEAMS/ }).isEnabled(), `${viewport.name} switch: Send is offered once it is on`);
  await noSidewaysScroll(page, `${viewport.name} switch`);
  await context.close();
}

// A late answer for an earlier request never replaces the newer one.
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => check(false, 'late answer: page error', error.message));
  await page.goto(`${ORIGIN}/tests/browser/teamsFailureNotices.html?theme=light&mode=on&slow=failure`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Failure notices' }).click();
  await page.getByRole('button', { name: 'Message to every family' }).click();
  await page.locator('.mm-notices__row', { hasText: 'Ben Ortiz' }).waitFor();
  await page.waitForTimeout(2000);
  check(await page.locator('.mm-notices__row').count() === 5 && await page.getByText('One message for every family. No grade is attached.').count() === 1, 'late answer: the failure list did not replace the class-wide one');
  await context.close();
}

// The class-wide message.
{
  const { page, context } = await open({ viewport: VIEWPORTS[0], theme: 'dark' });
  await page.getByRole('button', { name: 'Message to every family' }).click();
  await page.locator('.mm-notices__row', { hasText: 'Ben Ortiz' }).waitFor();
  check(await page.locator('.mm-notices__row').count() === 5, 'class-wide: every student listed');
  check(await page.getByText('One message for every family. No grade is attached.').count() === 1, 'class-wide: no grade attached');
  await shot(page, '1440x900 dark-9-class-wide');
  await context.close();
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log('\nAll checks passed.');
