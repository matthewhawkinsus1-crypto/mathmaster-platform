/* Signing in: a refused try is seen, the box that is wrong says so, and the keyboard is never dropped. */
const onScreen = (page) => page.getByRole('alert').first().evaluate((element) => {
  const { top, bottom } = element.getBoundingClientRect();
  return { top: Math.round(top), bottom: Math.round(bottom), window: innerHeight }; // eslint-disable-line no-undef
});
const whole = (box) => box.top >= 0 && box.bottom <= box.window;
const drawn = (box) => `drawn from y=${box.top} to y=${box.bottom} of ${box.window}`;

export default [
  {
    id: 'F4', wcag: '3.3.1', says: 'a refused PIN is on the screen at 200% zoom, the second time too',
    run: ({ withPage, appUrl }) => withPage({ width: 683, height: 384 }, async (page) => {
      await page.goto(appUrl('&signedOut=1'));
      await page.locator('input[name="studentId"]').fill('910002');
      const reads = [];
      for (let time = 0; time < 2; time += 1) {
        await page.locator('input[name="passcode"]').focus();
        await page.keyboard.type('1234');
        await page.keyboard.press('Enter');
        await page.getByRole('alert').first().waitFor();
        await page.waitForTimeout(500);
        reads.push(await onScreen(page));
      }
      return [reads.every(whole), reads.map(drawn).join('; then ')];
    }),
  },
  {
    id: 'F15a', wcag: '3.3.1, 1.3.1', says: 'two PINs that differ: the box is marked wrong, and says why',
    run: ({ withPage, appUrl, tree }) => withPage({}, async (page) => {
      await page.goto(appUrl('&signedOut=1'));
      await page.getByRole('button', { name: 'First time here?' }).click();
      await page.locator('input[name="studentId"]').fill('910002');
      await page.locator('input[name="classCode"]').fill('K7M4QP');
      await page.locator('input[name="passcode"]').fill('4821');
      await page.locator('input[name="confirmPasscode"]').fill('4822');
      const box = async () => (await tree(page)).find((node) => node.role === 'textbox' && node.name.startsWith('Type your PIN again'));
      const before = await box();
      await page.keyboard.press('Enter');
      await page.getByRole('alert').first().waitFor();
      const after = await box();
      return [before.invalid !== 'true' && after.invalid === 'true' && /do not match/.test(after.description), `before: invalid=${before.invalid}; after: invalid=${after.invalid}, described by "${after.description}"`];
    }),
  },
  {
    id: 'F14', wcag: '2.4.3', says: 'a teacher who asks for email and password is in the Email box, and back again on the way in',
    run: ({ withPage, appUrl, focused }) => withPage({}, async (page) => {
      await page.goto(appUrl('&signedOut=1'));
      await page.getByRole('button', { name: "I'm a teacher" }).click();
      await page.getByRole('button', { name: 'Use email and password instead' }).focus();
      await page.keyboard.press('Enter');
      const first = await focused(page);
      await page.getByRole('button', { name: 'Back to Google' }).focus();
      await page.keyboard.press('Enter');
      const second = await focused(page);
      return [first === 'input "email"' && /Use email and password instead/.test(second), `focus on ${first}, then on ${second}`];
    }),
  },
];
