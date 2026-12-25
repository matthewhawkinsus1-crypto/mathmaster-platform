/* The support evidence report, on records of three supports made before each changed all it names: the owner's words. */
const WORDS = [
  'Larger text: partly provided. Buttons were larger; the question was not.',
  'Partly provided. In the light theme, buttons and answer boxes had dark edges; small grey text did not change. In the dark theme, those edges were harder to see, not easier.',
  'Provided in a small part. The line showing tries left was hidden on assignments. Nothing else on the screen was removed.',
];

const SINCE = 'Partly provided. Buttons and answer boxes have edges that can be seen in both themes; small grey text does not change.';

const report = (kit, details) => kit.withPage({ height: 900 }, async (page) => {
  await page.goto(kit.appUrl(''));
  await page.locator('nav, aside').getByRole('button', { name: /Students$/ }).first().click();
  await page.evaluate((extra) => {
    const from = 'grades/910002/supportEvidence/avail__a-lastweek__rev-2__calculator';
    const made = window.__mmHarnessStore.get(from);
    for (const supportId of ['large-text', 'high-contrast', 'declutter-ui']) {
      window.__mmHarnessStore.set(from.replace('calculator', supportId), { ...made, supportId, eventType: 'provided', details: { ...made.details, ...extra } });
    }
  }, details);
  await page.getByPlaceholder('Search student or class').fill('Garza');
  await page.getByRole('button', { name: 'Garza, Oakley' }).first().click();
  const panel = page.locator('[data-student-support-evidence]');
  await panel.getByRole('button', { name: 'Support evidence report' }).click();
  const shown = page.locator('[data-support-report]');
  await shown.getByRole('button', { name: /Generate report/ }).click();
  await shown.locator('#report-summary').waitFor({ timeout: 30_000 });
  await shown.getByRole('button', { name: 'Expand all' }).click();
  const said = (await shown.innerText()).replace(/\s+/g, ' ');
  return { screen: WORDS.map((words) => said.split(words).length - 1), since: said.split(SINCE).length - 1, listed: /high contrast/i.test(said) };
});

export default [
  {
    id: 'Q184', wcag: 'none: what a record says', says: 'a record made before the change says what was given, and a new record says so only of high contrast, which still changes only part',
    run: async (kit) => {
      const [earlier, now] = [await report(kit, {}), await report(kit, { algorithmVersion: 2 })];
      return [
        earlier.listed && now.listed && earlier.screen.every(Boolean) && !now.screen.some(Boolean) && now.since > 0 && !earlier.since,
        `times each sentence is there, earlier record: ${earlier.screen.join(', ')}; new record: ${now.screen.join(', ')}; the sentence for a new record of high contrast: ${earlier.since} and ${now.since}`,
      ];
    },
  },
];
