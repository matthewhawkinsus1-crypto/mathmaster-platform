// What still stops the public pages being published: for publicPagesReady.test.mjs.
// A page is ready when its status is 'approved' and none of its sentences is a blank.

/** [{ page, id, why }]: every draft page and every blank. Empty means the words may be published. */
export const publishBlockers = (pages, blank) => Object.entries(pages).flatMap(([page, words]) => [
  ...(words.status === 'approved' ? [] : [{ page, id: null, why: `the ${page} page is "${words.status}", not "approved"` }]),
  ...words.sections.flatMap((section) => section.items
    .filter((item) => item.text.includes(blank))
    .map((item) => ({ page, id: item.id, why: `${item.id} is still a blank` }))),
]);
