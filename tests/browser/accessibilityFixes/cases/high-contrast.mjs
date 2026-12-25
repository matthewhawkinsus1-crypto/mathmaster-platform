/* "High contrast", the accommodation, on a lesson question: the edge of every button and box, in both themes. */
export default [
  {
    id: 'F39', wcag: '1.4.11', says: 'with "High contrast", the edge of every button and box on a question, the math answer box too, is 7:1 or more, light and dark',
    run: async (kit) => {
      const read = [];
      for (const theme of ['light', 'dark']) {
        read.push(await kit.withPage({ theme }, async (page) => {
          await kit.openScene(page, 'student-assignments', 'completed-section');
          await page.evaluate(() => window.__mmHarnessStore.update('grades/910002', { profile: { inclusionStatus: false, accommodations: ['high-contrast'], modifications: [], translationLanguage: null } }));
          await page.locator('.mathmaster-assignment-screen.mathmaster-support-high-contrast').waitFor({ timeout: 15_000 });
          await page.locator('.mathmaster-support-high-contrast math-field').first().waitFor({ timeout: 30_000 });
          await page.waitForTimeout(600);
          const edges = await page.locator('.mathmaster-support-high-contrast :is(button, input, select, textarea, math-field):visible:enabled').evaluateAll((controls) => controls
            .filter((control) => parseFloat(getComputedStyle(control).borderTopWidth))
            .map((control) => [window.a11y.edge(control), (control.getAttribute('aria-label') || control.innerText || control.type).trim().replace(/\s+/g, ' ').slice(0, 24)]));
          return { theme, math: await page.locator('.mathmaster-support-high-contrast math-field:visible').count(), count: edges.length, faintest: edges.sort((a, b) => a[0] - b[0])[0] };
        }));
      }
      return [read.every(({ count, math, faintest }) => count > 5 && math > 0 && faintest[0] >= 7), read.map(({ theme, count, math, faintest }) => `${theme}: ${count} edges, ${math} of a math box, the faintest ${faintest[0]}:1 ("${faintest[1]}")`).join('; ')];
    },
  },
];
