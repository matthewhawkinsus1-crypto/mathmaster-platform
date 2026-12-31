/* The edge that marks a text box or a list, computed from the painted colours, light and dark. */
const both = async (read) => { const [light, dark] = [await read('light'), await read('dark')]; return [light, dark]; };

export default [
  {
    id: 'F2', wcag: '1.4.11', says: 'the edge of every text box and list is 3:1 or more',
    run: async (kit) => {
      const edges = (page) => page.locator('#root :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]), select, textarea):visible').evaluateAll((boxes) => boxes.map((box) => [box.getAttribute('aria-label') || box.labels?.[0]?.innerText.split('\n')[0] || box.placeholder || box.type, window.a11y.edge(box)]));
      const read = await both((theme) => kit.withPage({ theme }, async (page) => {
        await page.goto(kit.appUrl('&signedOut=1'));
        await page.locator('input[name="studentId"]').waitFor({ timeout: 60_000 });
        const found = await edges(page);
        await kit.openScene(page, 'student-assignments');
        found.push(...await edges(page));
        await kit.openScene(page, 'teacher-gradebook', 'table');
        found.push(...await edges(page));
        return found;
      }));
      const worst = read.map((found) => [...found].sort((a, b) => a[1] - b[1])[0]);
      return [read.every((found) => found.length > 2) && worst.every(([, ratio]) => ratio >= 3), `light: ${read[0].length} boxes, the faintest ${worst[0][1]}:1 ("${worst[0][0]}"); dark: ${read[1].length}, ${worst[1][1]}:1 ("${worst[1][0]}")`];
    },
  },
];
