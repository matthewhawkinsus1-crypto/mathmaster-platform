/*
 * A WORKSHEET'S QUESTIONS, LAID ONTO PAGES.
 *
 * A question goes whole on the page it starts on, else whole on the next. One
 * taller than a page (or the first page's room, under the sheet's title) flows over as many as it needs, under "Question ·
 * continued": block by block (its words, a graph, its answers), and inside a
 * block only where the block says it may be cut (`data-flow-lead`: how many of
 * its first children, a title, stay with every piece).
 *
 * One question never stops the sheet. A question that cannot be drawn, or has
 * a single piece taller than a page, leaves a notice that says so, after any
 * pieces of it that did fit.
 *
 * It measures nothing and draws nothing itself (assignmentWorksheetPdf.js does
 * both), so it is tested without a browser: worksheetPageFlow.test.mjs.
 */
const leadOf = (block) => (block.dataset?.flowLead === undefined ? null : Number(block.dataset.flowLead));

/**
 * Move what does not fit off the end of `card` into `rest`, in order. False
 * when even the first piece of the first block is too tall, with nothing lost.
 */
const carryOver = async (card, rest, overflows) => {
  const after = rest.children.length;
  const putBack = () => { while (rest.children.length > after) card.appendChild(rest.children[after]); };
  // The first child is the question's own number and title.
  while (card.children.length > 2) {
    rest.insertBefore(card.lastElementChild, rest.children[after] ?? null);
    if (!(await overflows())) return true;
  }
  const block = card.lastElementChild;
  const lead = leadOf(block);
  if (lead === null) { putBack(); return false; }
  const more = block.cloneNode(false);
  for (let index = 0; index < lead; index += 1) more.appendChild(block.children[index].cloneNode(true));
  rest.insertBefore(more, rest.children[after] ?? null);
  while (block.children.length > lead + 1) {
    more.insertBefore(block.lastElementChild, more.children[lead] ?? null);
    if (!(await overflows())) return true;
  }
  while (more.children.length > lead) block.appendChild(more.children[lead]);
  more.remove();
  putBack();
  return false;
};

/**
 * `sections`  [{ label, questions }]
 * `card(question)`, `continuedCard(question)`, `notice(question)`, `heading(text)`  new nodes
 * `content()` the page being filled; `newPage()` starts the next
 * `overflows()` whether the page being filled is over its foot
 */
export const flowQuestionsOntoPages = async ({ sections, card, continuedCard, notice, heading, content, newPage, overflows }) => {
  for (const section of sections) {
    let begun = false;
    let title = heading(section.label);
    content().appendChild(title);
    // Cards on this page, and whether it is the sheet's first, which gives part of its room to the title.
    let cards = [...content().children].filter((node) => node.dataset?.worksheetCard).length;
    const turnPage = () => {
      // A heading is not left alone at the foot of a page.
      if (content().lastElementChild === title) title.remove();
      else begun = true;
      newPage();
      title = heading(!begun ? section.label : `${section.label} · continued`);
      content().appendChild(title);
      cards = 0;
    };
    const place = (node) => { content().appendChild(node); cards += 1; return node; };
    const unplace = (node) => { node.remove(); cards -= 1; };
    if (await overflows()) turnPage();

    for (const question of section.questions) {
      let node = null;
      try { node = place(card(question)); } catch { place(notice(question)); }
      let ownPage = false;
      while (await overflows()) {
        const current = node ?? content().lastElementChild;
        if (cards > 1) { unplace(current); turnPage(); ownPage = true; place(current); continue; }
        const rest = node && continuedCard(question);
        if (rest && await carryOver(node, rest, overflows)) {
          turnPage();
          ownPage = true;
          node = place(rest);
          continue;
        }
        if (!node) break;
        if (!ownPage) { unplace(node); turnPage(); ownPage = true; place(node); continue; }
        unplace(node);
        node = null;
        place(notice(question));
      }
    }
  }
};
