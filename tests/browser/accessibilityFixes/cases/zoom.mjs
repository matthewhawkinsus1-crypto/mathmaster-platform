/* A school laptop's window at 200% and 250% zoom. */
export default [
  {
    id: 'F6', wcag: '1.4.4', says: '"More" is a whole word above a question at 200% and 250%',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'student-assignments', 'completed-section');
      const read = [];
      for (const [zoom, width, height] of [['200%', 683, 384], ['250%', 546, 307]]) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(700);
        const [has, needs] = await page.locator('.mathmaster-assignment-status-chip.is-more').evaluate((chip) => [chip.clientWidth, chip.scrollWidth]);
        read.push({ zoom, has, needs });
      }
      return [read.every(({ has, needs }) => has > 0 && needs <= has), read.map(({ zoom, has, needs }) => `at ${zoom} it has ${has} px and needs ${needs}`).join('; ')];
    }),
  },
];
