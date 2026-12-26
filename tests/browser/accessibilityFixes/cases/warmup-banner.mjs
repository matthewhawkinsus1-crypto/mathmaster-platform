/* The "Warm-Up active" banner keeps its place at the top of the window only where it leaves the page room to be read and pressed. */
const WINDOWS = [
  // [name, width, height, browser text, accommodations, stays at the top]
  ['a laptop', 1366, 768, 1, [], true],
  ['a phone', 360, 740, 1, [], true],
  ['a phone, 200% text', 360, 740, 2, [], false],
  ['a phone, 200% text and larger text', 360, 740, 2, ['large-text'], false],
  ['a laptop at 200% zoom', 683, 384, 1, [], false],
];

export default [{
  id: 'G4', wcag: '1.4.4', says: 'while a Warm-Up is open, its banner never stays over more than a third of the window as the page scrolls',
  run: async (kit) => {
    const read = [];
    for (const [name, width, height, scale, accommodations, stays] of WINDOWS) {
      read.push(await kit.withPage({ width, height }, async (page) => {
        const session = await page.context().newCDPSession(page);
        await session.send('Page.setFontSizes', { fontSizes: { standard: 16 * scale, fixed: 13 * scale } });
        await page.goto(kit.appUrl('&as=student&studentId=910005&p3StartMin=3'));
        const banner = page.locator('.mathmaster-warmup-banner');
        await page.getByText('Do this next').first().waitFor({ timeout: 60_000 });
        await page.waitForTimeout(800);
        // Nothing done yet: a student who has finished the Warm-Up has no banner.
        await page.evaluate((list) => window.__mmHarnessStore.update('grades/910005', { gradesByAssignment: {}, profile: { inclusionStatus: false, accommodations: list, modifications: [], translationLanguage: null } }), accommodations);
        await page.waitForTimeout(800);
        // Home says it in a card; the other places carry the banner.
        // Pressed from the page itself: on a phone with large text the Warm-Up's notice can lie over it.
        await page.evaluate(() => [...document.querySelectorAll('a, button')].find((place) => place.offsetParent && /^\W*Assignments\b/.test(place.innerText)).click());
        await banner.waitFor({ timeout: 15_000 });
        await page.waitForTimeout(900);
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await page.waitForTimeout(300);
        const over = await banner.evaluate((node) => { const box = node.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(box.bottom, window.innerHeight) - Math.max(0, box.top))); });
        return { name, over, height, fine: stays ? over > 0 && over <= height / 3 : over <= height / 3 };
      }));
    }
    return [read.every(({ fine }) => fine), read.map(({ name, over, height }) => `${name}: ${over} of ${height} px`).join('; ')];
  },
}];
