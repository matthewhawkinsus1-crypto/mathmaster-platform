/*
 * One data point in the regression calculator's table, the way a student types
 * it: an answer, and an incomplete one, so Submit is open and the try is a
 * miss. (With nothing entered Submit is closed: tests/browser/blankSubmit.mjs.)
 */
export const enterOneRegressionRow = async (page, [x, y] = ['1', '99']) => {
  if (!(await page.locator('.regression-table').count())) {
    await page.locator('.regression-add').first().click();
    await page.getByRole('menuitem', { name: 'table' }).click();
    await page.locator('.regression-table').waitFor();
  }
  const cells = page.locator('.regression-table input');
  await cells.nth(0).fill(x);
  await cells.nth(1).fill(y);
  // A phone's own number pad stands where the question's bar does until Done.
  const done = page.getByRole('button', { name: 'Done', exact: true });
  if (await done.isVisible().catch(() => false)) await done.click();
  await page.waitForTimeout(150);
};
