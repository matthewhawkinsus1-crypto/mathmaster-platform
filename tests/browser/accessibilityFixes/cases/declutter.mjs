import { CURATED_STUDENT_LABELS } from '../../../../functions/shared/pathSkillLabels.mjs';
/*
 * "Decluttered interface", the accommodation: what it hides, what it always keeps, and that nothing hidden is out of reach.
 * No WCAG criterion asks for it; it is what the support's own record says the student was given.
 */
const give = async (page, accommodations) => {
  await page.evaluate((list) => window.__mmHarnessStore.update('grades/910002', { profile: { inclusionStatus: false, accommodations: list, modifications: [], translationLanguage: null } }), accommodations);
  await page.waitForTimeout(900);
};
// The made-up school publishes no practice, so no weekly card could offer a Start. Here every skill has some but the
// first of the week, whose card says it is being prepared. The index is read as the app opens, so it opens again on it.
const publishPractice = async (kit, page) => {
  const ready = Object.keys(CURATED_STUDENT_LABELS).filter((code) => code !== 'A2.8A').map((code) => [code, { studentReady: true }]);
  await page.evaluate((skills) => window.__mmHarnessStore.set('pathCoverage/algebra2', { courseId: 'algebra2', skills }), Object.fromEntries(ready));
  await page.waitForTimeout(500);
  await page.goto(kit.appUrl('&as=student&studentId=910002').replace('reset=1&', ''));
  await page.getByText('Log Out').first().waitFor({ timeout: 120_000 });
  await page.waitForTimeout(800);
  await page.getByText('My Math Path', { exact: true }).first().evaluate((node) => node.click());
  await page.getByText('Weekly session 1 of 4').first().waitFor({ timeout: 60_000 });
  await page.waitForTimeout(1500);
};
const SCREENS = [
  ['a question', 'student-assignments', 'completed-section', {
    hidden: { points: '.mm-identity-points', 'grade so far': 'text="Grade so far"', 'number buttons': '.mathmaster-question-number-strip', Scratchpad: 'button[aria-label="Scratchpad"]' },
    kept: { task: '.mathmaster-assignment-screen >> text=/in lowest terms/', Submit: 'button:has-text("Submit")', 'due time': 'text=/^(Your due date|Due):/', 'question list': '.mathmaster-unified-question-controls select', Calculator: '.mathmaster-work-bar-tool[aria-label*="alculator"]', Hint: '[data-hint-control]', More: '[data-work-bar-more-toggle]' },
  }],
  ['Home', 'student-home', null, {
    hidden: { points: '.mm-identity-points', Finished: '#group-completed' },
    kept: { 'the next thing to do': 'button:has-text("Continue")', 'due time': 'text=/(due date|Due):/', 'save status': '[data-save-tone]', Assignments: ':is(button, a):text-is("Assignments")' },
  }],
  ['My Math Path', 'my-math-path', null, {
    hidden: { points: '.mm-identity-points', 'who recommends it': 'text="Recommended for you"', 'the reason for a skill': 'text=/^(This supports|Extra practice|A quick check|You know this well|You have shown this)/', '"and says why"': 'span:text("and says why")', topics: 'h3:text-is("Current learning")' },
    kept: { 'Start session': 'button:has-text("Start session")', 'why a session has no Start': 'text=/^Practice for this skill is being prepared/', 'days left': 'text=/days? left/', 'Browse all topics': 'button:has-text("Browse all topics")' },
  }],
];
const mains = async (kit, page) => (await kit.tree(page)).filter((node) => node.role === 'heading' && node.level === 1).length;
// A phone never draws these on a question, support or not (they are in its More panel).
const NOT_ON_A_PHONE = ['grade so far', 'due time'];
const wrong = async (page, parts, shown) => {
  const out = [];
  for (const [name, selector] of Object.entries(parts)) if ((await page.locator(selector).filter({ visible: true }).count() > 0) !== shown) out.push(name);
  return out;
};

export default [1366, 390].map((width) => ({
  id: width === 390 ? 'F41-390' : 'F41', wcag: 'none, the support itself', says: `at ${width} wide, "Decluttered interface" hides its list, keeps the rest, and nobody else's screen changes`,
  run: async (kit) => {
    const read = [];
    for (const [name, screen, scene, { hidden, kept }] of SCREENS) {
      const parts = (all) => Object.fromEntries(Object.entries(all).filter(([part]) => width > 480 || screen !== 'student-assignments' || !NOT_ON_A_PHONE.includes(part)));
      read.push(await kit.withPage({ width, height: width === 390 ? 844 : 768 }, async (page) => {
        await kit.openScene(page, screen, scene);
        if (screen === 'my-math-path') await publishPractice(kit, page);
        await give(page, []);
        const before = [...await wrong(page, parts(hidden), true), ...await wrong(page, parts(kept), true)];
        const headings = await mains(kit, page);
        await give(page, ['declutter-ui']);
        const faults = [...(await wrong(page, parts(hidden), false)).map((part) => `${part} is still there`), ...(await wrong(page, parts(kept), true)).map((part) => `${part} is gone`)];
        // Nothing to hide is no proof: every part must have been there without the support.
        if (await mains(kit, page) !== headings) faults.push('its main heading is gone for a screen reader');
        return { name, before, faults };
      }));
    }
    return [read.every(({ before, faults }) => !before.length && !faults.length), read.map(({ name, before, faults }) => `${name}: ${faults.join(', ') || 'as listed'}${before.length ? ` (without the support, not seen: ${before.join(', ')})` : ''}`).join('; ')];
  },
})).concat([{
  id: 'F41-more', wcag: '2.1.1, 2.4.3', says: 'decluttered, by keyboard: a tool folded into More opens, the keyboard comes back to More, and after a miss the tries left are said on the screen',
  run: async (kit) => kit.withPage({}, async (page) => {
    await kit.openScene(page, 'student-assignments', 'completed-section');
    await give(page, ['declutter-ui']);
    await page.locator('[data-work-bar-more-toggle]').focus();
    await page.keyboard.press('Enter');
    const folded = await page.locator('[data-folded-tools] button').evaluateAll((buttons) => buttons.map((button) => (button.getAttribute('aria-label') || button.innerText).replace(/^[^A-Za-z]+/, '').trim()));
    await page.keyboard.press('Tab');
    const reached = await kit.focused(page);
    await page.locator('[data-folded-tools] button:has-text("Scratchpad")').focus();
    await page.keyboard.press('Enter');
    const pad = page.getByRole('dialog', { name: 'Full-screen scratchpad' });
    await pad.waitFor({ timeout: 10_000 });
    await page.keyboard.press('Escape');
    await pad.waitFor({ state: 'detached', timeout: 5_000 }).catch(() => {});
    await page.waitForTimeout(400);
    const back = await kit.focused(page);
    await page.locator('math-field').first().focus();
    await page.keyboard.type('1/2');
    await page.keyboard.press('Enter');
    await page.locator('[data-tries-left]').filter({ hasText: /\d/ }).first().waitFor({ timeout: 30_000 }).catch(() => {});
    const tries = await page.locator('[data-tries-left]').allInnerTexts();
    return [folded.includes('Scratchpad') && !/body/.test(reached) && /More/.test(back) && /2/.test(tries[0] || ''), `in More: ${folded.join(', ')}; Tab from More: ${reached}; after the scratchpad: ${back}; after a miss: "${tries.join('')}"`];
  }),
}]);
