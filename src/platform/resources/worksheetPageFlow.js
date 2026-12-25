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
const A_LINE = 28;

/**
 * How tall a question's empty room may be so that the question ends `over`
 * higher: never under `least`, nor a line. 0, none at all, only where `least`
 * is 0 (a teacher's copy, its answer printed). Null when that is not enough.
 */
export const squeezedRoom = ({ height, least, gap = 12, over }) => {
  const left = Math.floor(height - over);
  if (left >= Math.max(least, A_LINE)) return left;
  return least === 0 && height + gap >= over ? 0 : null;
};

const inWords = (list) => (list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : String(list[0]));
const inPages = (pages) => {
  const row = pages.length > 2 && pages.every((page, index) => page === pages[0] + index);
  return `page${pages.length > 1 ? 's' : ''} ${row ? `${pages[0]} to ${pages.at(-1)}` : inWords(pages)}`;
};
const groupedBy = (list, keyOf) => list.reduce((groups, one) => groups.set(keyOf(one), [...(groups.get(keyOf(one)) || []), one]), new Map());
/**
 * "Its graph and table are on page 5.", for a piece of a question that goes on without them. `things`: each one that is not
 * on the piece, `{ name, pages }`. Two of a name are both told: "Its graphs are on pages 21 and 24." '' for nothing.
 */
export const whereTheyAre = (things) => {
  const told = [...groupedBy(things, ({ name }) => name.replace(/^graphs$/, 'graph'))].map(([name, all]) => ({
    words: !/s$/.test(name) && (all.length > 1 || all[0].name === 'graphs') ? `${name}s` : name,
    pages: inPages([...new Set(all.flatMap(({ pages }) => pages))].sort((a, b) => a - b)),
  }));
  const by = [...groupedBy(told, ({ pages }) => pages)].map(([pages, all]) => {
    const words = all.map((one) => one.words);
    return `${inWords(words)} ${words.length > 1 || /s$/.test(words[0]) ? 'are' : 'is'} on ${pages}`;
  });
  return by.length ? `Its ${by.join(', and its ')}.` : '';
};

// The room a question leaves for its work, empty on paper (`data-room`).
const isRoom = (block) => block.dataset?.room !== undefined;
const leadOf = (block) => (block.dataset?.flowLead === undefined ? null : Number(block.dataset.flowLead));

/**
 * Cut `block` where it says it may be: what does not fit goes, in order, into
 * a second block put in `rest` before `next`. Where only one piece is left and
 * is still too tall (a table's row group, one part's choices), it is cut in
 * its turn. False, with nothing moved, when no cut is enough.
 */
const cutBlock = async (block, rest, next, overflows) => {
  const lead = leadOf(block);
  if (lead === null || block.children.length <= lead) return false;
  const more = block.cloneNode(false);
  for (let index = 0; index < lead; index += 1) more.appendChild(block.children[index].cloneNode(true));
  rest.insertBefore(more, next);
  // A picture, table or set of cards (`data-shows`) that is cut is on both pages, and whole on neither.
  const cut = () => { if (block.dataset.shows) { block.dataset.part = 'true'; more.dataset.part = 'true'; } return true; };
  while (block.children.length > lead + 1) {
    more.insertBefore(block.lastElementChild, more.children[lead] ?? null);
    if (!(await overflows())) return cut();
  }
  if (await cutBlock(block.lastElementChild, more, more.children[lead] ?? null, overflows)) return cut();
  while (more.children.length > lead) block.appendChild(more.children[lead]);
  more.remove();
  return false;
};

/**
 * Move what does not fit off the end of `card` into `rest`, in order. False
 * when even the first piece of the first block is too tall, with nothing lost.
 */
const carryOver = async (card, rest, overflows) => {
  const after = rest.children.length;
  const putBack = () => { while (rest.children.length > after) card.appendChild(rest.children[after]); };
  // The first child is the question's own number and title.
  while (card.children.length > 2) {
    const moved = card.lastElementChild;
    rest.insertBefore(moved, rest.children[after] ?? null);
    if (await overflows()) continue;
    // Nor is the empty room for the work alone on the next: what is above it goes with it.
    if (isRoom(moved) && card.children.length > 2) continue;
    // Not the question's words alone on a page: a table or a list under them, or its graph with the parts asked about it
    // (`data-flow-start`), starts here if a piece of it fits.
    if ((card.children.length === 2 || moved.dataset?.flowStart) && leadOf(moved) !== null) {
      card.appendChild(moved);
      if (!(await cutBlock(moved, rest, rest.children[after] ?? null, overflows))) rest.insertBefore(moved, rest.children[after] ?? null);
    }
    return true;
  }
  if (await cutBlock(card.lastElementChild, rest, rest.children[after] ?? null, overflows)) return true;
  putBack();
  return false;
};

/**
 * `sections`  [{ label, questions }]
 * `card(question)`, `continuedCard(question)`, `notice(question)`, `heading(text)`  new nodes
 * `content()` the page being filled; `newPage()` starts the next
 * `overflows()` whether the page being filled is over its foot
 * `goesOn(card, rest)` a question goes on: `card` stays on this page as it is, `rest` starts the next
 * `squeeze(card)` makes the card's empty room smaller if that brings it onto the page, and says whether it did
 */
export const flowQuestionsOntoPages = async ({ sections, card, continuedCard, notice, heading, content, newPage, overflows, goesOn = () => {}, squeeze = () => false }) => {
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
        // A question a line or two too tall gives up a little of its own empty room.
        if (node && await squeeze(node)) continue;
        const current = node ?? content().lastElementChild;
        if (cards > 1) { unplace(current); turnPage(); ownPage = true; place(current); continue; }
        const rest = node && continuedCard(question);
        if (rest && await carryOver(node, rest, overflows)) {
          goesOn(node, rest);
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

/**
 * Resolves true when no font is on its way, or false after `longestWait`
 * milliseconds: a font that never comes stops no sheet.
 *
 * html2canvas stands each letter on the baseline of its family's regular
 * weight. A sheet whose mathematics is bold never asked for that one, so the
 * first PDF after a page opened drew "20m" with a low m, like a subscript, and
 * the second drew it right. Each family in use is asked for in it here.
 */
export const fontsArrived = (fonts, longestWait = 8000) => {
  if (!fonts?.ready) return Promise.resolve(true);
  const regular = () => Promise.all([...new Set([...fonts].filter(({ status }) => status === 'loaded').map(({ family }) => family))].map((family) => fonts.load(`16px ${family}`)));
  let timer;
  const enough = new Promise((resolve) => { timer = setTimeout(resolve, longestWait, false); });
  const all = Promise.resolve(fonts.ready).then(regular).then(() => true, () => true);
  return Promise.race([all, enough]).finally(() => clearTimeout(timer));
};
