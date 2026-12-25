/* An open assignment has one main heading for a screen reader, in every window its header is or is not drawn in. */
const WINDOWS = [[1366, 768], [683, 384], [546, 307], [390, 844], [844, 390]];

export default [{
  id: 'G3', wcag: '1.3.1, 2.4.6', says: 'an open assignment has one main heading, its own name, on a laptop, at 200% and 250% zoom and on a phone held either way',
  run: async (kit) => {
    const read = [];
    for (const [width, height] of WINDOWS) {
      read.push(await kit.withPage({ width, height }, async (page) => {
        await page.goto(kit.appUrl('&as=student&studentId=910002'));
        await page.getByRole('button', { name: /Continue|Resume/ }).first().click();
        await page.locator('.mathmaster-assignment-screen').waitFor();
        await page.waitForTimeout(1500);
        const mains = (await kit.tree(page)).filter((node) => node.role === 'heading' && node.level === 1).map((node) => node.name);
        return { window: `${width} by ${height}`, mains };
      }));
    }
    return [read.every(({ mains }) => mains.length === 1 && /Lesson 3/.test(mains[0])), read.map(({ window: size, mains }) => `${size}: ${mains.join(' + ') || 'none'}`).join('; ')];
  },
}];
