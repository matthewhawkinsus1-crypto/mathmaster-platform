/* A notice in a window with few lines of text: it leaves room for the page, all of it can be read, and its close button can be pressed. */
const WINDOWS = [['a laptop', 1366, 768, 1, []], ['a phone, 200% text', 360, 740, 2, []], ['a phone, 200% text and larger text', 360, 740, 2, ['large-text']], ['a laptop at 200% zoom', 683, 384, 1, []]];

export default [{
  id: 'G5', wcag: '1.4.4', says: 'the "Warm-Up is active" notice takes no more than two fifths of the window, its last word can be reached, and its close button is in sight and closes it',
  run: async (kit) => {
    const read = [];
    for (const [name, width, height, scale, accommodations] of WINDOWS) {
      read.push(await kit.withPage({ width, height }, async (page) => {
        const session = await page.context().newCDPSession(page);
        await session.send('Page.setFontSizes', { fontSizes: { standard: 16 * scale, fixed: 13 * scale } });
        await page.goto(kit.appUrl('&as=student&studentId=910005&p3StartMin=3'));
        const notice = page.locator('.mm-toast').first();
        await notice.waitFor({ timeout: 60_000 });
        await page.evaluate((list) => window.__mmHarnessStore.update('grades/910005', { profile: { inclusionStatus: false, accommodations: list, modifications: [], translationLanguage: null } }), accommodations);
        await page.waitForTimeout(700);
        const seen = await notice.evaluate((node) => {
          const box = node.getBoundingClientRect();
          node.scrollTop = node.scrollHeight;
          const words = node.querySelector('.mm-toast__message').getBoundingClientRect();
          const close = node.querySelector('button').getBoundingClientRect();
          const at = document.elementFromPoint(close.x + close.width / 2, close.y + close.height / 2);
          return { tall: Math.round(box.height), end: words.bottom <= box.bottom + 1 && words.bottom <= window.innerHeight, close: Boolean(at?.closest('.mm-toast__close')) };
        });
        await notice.locator('button').focus();
        await page.keyboard.press('Enter');
        const gone = await notice.waitFor({ state: 'detached', timeout: 3000 }).then(() => true, () => false);
        return { name, height, ...seen, gone, fine: seen.tall <= height * 0.4 + 1 && seen.end && seen.close && gone };
      }));
    }
    return [read.every(({ fine }) => fine), read.map(({ name, tall, height, end, close, gone }) => `${name}: ${tall} of ${height} px, last word ${end ? 'reached' : 'out of reach'}, close button ${close ? 'in sight' : 'covered'}${gone ? '' : ', does not close'}`).join('; ')];
  },
}];
