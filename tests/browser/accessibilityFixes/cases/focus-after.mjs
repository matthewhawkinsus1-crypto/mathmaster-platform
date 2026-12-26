/* Something closes or ends: the keyboard goes to what came next, never to nowhere. */
const STAAR = 'as=student&studentId=910004&questions=staar&server=1';

export default [
  {
    id: 'F13', wcag: '2.4.3', says: 'a submitted secure test puts the keyboard on "Test submitted"',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'secure-exam', 'question');
      for (const name of [/Review/, /Submit test/i, /Submit test|Yes/i]) {
        if (await page.locator('[data-secure-finished]').count()) break;
        const button = page.getByRole('button', { name }).last();
        await button.waitFor({ timeout: 10_000 });
        await button.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(600);
      }
      await page.locator('[data-secure-finished]').waitFor({ timeout: 20_000 });
      await page.waitForTimeout(500);
      const focus = await kit.focused(page);
      return [/^h1 /.test(focus), `focus on ${focus}`];
    }),
  },
  {
    id: 'F25', wcag: '2.4.3', says: 'closing the STAAR view\'s References puts the keyboard back on its button',
    run: (kit) => kit.withPage({}, async (page) => {
      await page.goto(`${kit.origins.app}/tests/browser/teacherWorkflow/index.html?${STAAR}&reset=1`);
      await page.waitForTimeout(2000);
      await page.goto(`${kit.origins.app}/assignments/a-today/practice/1?${STAAR}`);
      const button = page.locator('[data-staar-shell] [data-staar-tool="references"]');
      await button.waitFor({ timeout: 120_000 });
      const read = [];
      for (const close of ['Escape', 'Enter']) {
        await button.focus();
        await page.keyboard.press('Enter');
        const sheet = page.locator('[data-staar-floating]');
        await sheet.waitFor();
        if (close === 'Enter') await sheet.getByRole('button', { name: 'Close References' }).focus();
        await page.keyboard.press(close);
        await sheet.waitFor({ state: 'detached' });
        await page.waitForTimeout(200);
        read.push(await kit.focused(page));
      }
      return [read.every((focus) => /References/.test(focus)), `after Escape: ${read[0]}; after ✕: ${read[1]}`];
    }),
  },
  {
    id: 'G1', wcag: '2.4.3', says: '"Next step" puts the keyboard on the new step\'s heading where the button itself goes dead',
    run: (kit) => kit.withPage({}, async (page) => {
      await page.goto(`${kit.origins.audit}/tests/browser/stepAlgebraFirstOperand.html?scene=enter`);
      const box = page.locator('.workflow-focus__stage-shell--active math-field').first();
      await box.waitFor({ timeout: 120_000 });
      await page.waitForTimeout(1200);
      await box.focus();
      await page.keyboard.type('5x=35');
      await page.waitForTimeout(600);
      const next = page.getByRole('button', { name: /Next step/ });
      await next.focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(700);
      const [focus, dead, heading] = [await kit.focused(page), await next.isDisabled(), (await page.locator('.workflow-focus__workspace-heading h4').first().innerText()).trim()];
      return [dead && heading.startsWith('Step 2') && focus === `h4 "${heading}"`, `on "${heading}", the button is ${dead ? 'dead' : 'live'}; focus on ${focus}`];
    }),
  },
];
