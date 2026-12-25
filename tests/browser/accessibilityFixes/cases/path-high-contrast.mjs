/* The words on a My Math Path question, light and dark: the choices' letters for every student, then every word with high contrast. */
/* eslint-disable no-undef */
const wordsOn = (kit, theme, query) => kit.withPage({ theme }, async (page) => {
  await page.goto(`${kit.origins.audit}/tests/browser/accessibilityFixesPath.html${query}`);
  await page.locator('[role="radio"]').first().waitFor({ timeout: 120_000 });
  if (theme === 'dark') await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  await page.waitForTimeout(1500);
  return page.evaluate(() => {
    const card = [...document.querySelectorAll('section')].find((section) => section.querySelector('[role="radio"]'));
    const found = [];
    for (const element of card.querySelectorAll('*')) {
      const own = [...element.childNodes].filter((node) => node.nodeType === 3).map((node) => node.textContent.trim()).join('');
      if (!own || element.closest('button:disabled, .katex-mathml, math') || element.getClientRects().length === 0 || element.offsetWidth < 2) continue;
      found.push([own.slice(0, 24), window.a11y.words(element)]);
    }
    return found.sort((a, b) => a[1] - b[1]);
  });
});
const both = async (kit, query) => ({ light: await wordsOn(kit, 'light', query), dark: await wordsOn(kit, 'dark', query) });
const say = (found) => Object.entries(found).map(([theme, words]) => `${theme}: ${words.length} read, the faintest ${words.slice(0, 2).map(([text, ratio]) => `${ratio}:1 "${text}"`).join(', ')}`).join('; ');

export default [
  {
    id: 'F38-letters', wcag: '1.4.3', says: 'the letters A to D on choices not chosen yet are 4.5:1 or more, for every student',
    run: async (kit) => {
      const all = await both(kit, '');
      const found = Object.fromEntries(Object.entries(all).map(([theme, words]) => [theme, words.filter(([text]) => /^[A-D]$/.test(text))]));
      return [Object.values(found).every((letters) => letters.length === 4 && letters[0][1] >= 4.5), say(found)];
    },
  },
  {
    id: 'F38', wcag: '1.4.3', says: 'with "High contrast", every word on the question is 7:1 or more',
    run: async (kit) => {
      const found = await both(kit, '?support=highContrast');
      return [Object.values(found).every((words) => words.length >= 8 && words[0][1] >= 7), say(found)];
    },
  },
];
