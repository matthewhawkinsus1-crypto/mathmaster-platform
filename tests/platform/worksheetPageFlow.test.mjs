/*
 * A QUESTION TALLER THAN A PAGE FLOWS ONTO THE NEXT, and no question stops the
 * sheet (src/platform/resources/worksheetPageFlow.js). On main, one question a
 * little too tall stopped the whole Answer Key of two built-in lessons.
 *
 * The flow asks only "is this page over its foot?", so it runs here on small
 * stand-ins for page elements, each a height, at any page size.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { flowQuestionsOntoPages, fontsArrived, squeezedRoom, whereTheyAre } from '../../src/platform/resources/worksheetPageFlow.js';
import { executableSource } from './helpers/sourceContract.mjs';

class Piece {
  constructor(name, height = 0, { lead, room, children = [], card = false } = {}) {
    Object.assign(this, { name, own: height, children: [], parent: null, dataset: {} });
    if (lead !== undefined) this.dataset.flowLead = String(lead);
    if (room !== undefined) this.dataset.room = String(room);
    if (card) this.dataset.worksheetCard = 'true';
    children.forEach((child) => this.appendChild(child));
  }
  get height() { return this.own + this.children.reduce((sum, child) => sum + child.height, 0); }
  get lastElementChild() { return this.children.at(-1) ?? null; }
  remove() { if (this.parent) this.parent.children.splice(this.parent.children.indexOf(this), 1); this.parent = null; }
  insertBefore(node, next) {
    node.remove();
    this.children.splice(next ? this.children.indexOf(next) : this.children.length, 0, node);
    node.parent = this;
  }
  appendChild(node) { this.insertBefore(node, null); }
  cloneNode(deep) {
    const copy = new Piece(this.name, this.own, { children: deep ? this.children.map((child) => child.cloneNode(true)) : [] });
    copy.dataset = { ...this.dataset };
    return copy;
  }
  leaves() { return this.children.length ? this.children.flatMap((child) => child.leaves()) : [this.name]; }
}

const TITLE_ROOM = 60;
const layOut = async (sections, pageHeight) => {
  const pages = [];
  const newPage = () => pages.push(new Piece('page', 0, { children: pages.length ? [] : [new Piece('sheet title', TITLE_ROOM)] }));
  newPage();
  const shell = (question, title) => new Piece('card', 4, { card: true, children: [new Piece(`${title} ${question.number}`, 10)] });
  await flowQuestionsOntoPages({
    sections,
    card: (question) => {
      if (question.breaks) throw new Error('cannot be drawn');
      const card = shell(question, '#question');
      question.blocks().forEach((block) => card.appendChild(block));
      return card;
    },
    continuedCard: (question) => shell(question, '#continued'),
    notice: (question) => { const card = shell(question, '#question'); card.appendChild(new Piece(`notice ${question.number}`, 10)); return card; },
    heading: (text) => new Piece(`=${text}`, 12),
    content: () => pages.at(-1),
    newPage,
    overflows: async () => pages.at(-1).height > pageHeight,
    squeeze: (card) => {
      const box = card.lastElementChild;
      if (box?.dataset.room === undefined) return false;
      const height = squeezedRoom({ height: box.own, least: Number(box.dataset.room), gap: 0, over: pages.at(-1).height - pageHeight });
      if (height) box.own = height;
      else if (height === 0) box.remove();
      return height !== null;
    },
  });
  return pages;
};
const printed = (pages) => pages.flatMap((page) => page.leaves()).filter((name) => !/^[#=]|title/.test(name));

// The same numbers every run.
const dice = (seed) => { let state = seed; return (sides) => { state = (state * 48271) % 2147483647; return state % sides; }; };

test('every piece of every question is printed once, in order, and no page runs over its foot', async () => {
  let flowed = 0;
  let noticed = 0;
  for (let seed = 1; seed <= 400; seed += 1) {
    const roll = dice(seed);
    const pageHeight = 200 + roll(300);
    let number = 0;
    const sections = ['Warm-Up', 'Practice'].map((label) => ({
      label,
      questions: Array.from({ length: 1 + roll(5) }, () => {
        number += 1;
        const id = number;
        const shapes = Array.from({ length: 1 + roll(5) }, (_, block) => ({ block, height: 10 + roll(160), lines: roll(3) ? 0 : 1 + roll(25), lead: roll(2) }));
        const blocks = () => shapes.map(({ block, height, lines, lead }) => (lines
          ? new Piece(`q${id}b${block}`, 6, { lead, children: [...Array(lead)].map(() => new Piece('box title', 8)).concat(Array.from({ length: lines }, (_, line) => new Piece(`q${id}b${block}l${line}`, 12 + roll(6)))) })
          : new Piece(`q${id}b${block}`, height)));
        const [first] = [blocks()];
        return { number: id, blocks, wanted: first.flatMap((block) => block.leaves()).filter((name) => name !== 'box title') };
      }),
    }));
    const pages = await layOut(sections, pageHeight);
    const where = `seed ${seed}`;
    pages.forEach((page, index) => assert.ok(page.height <= pageHeight, `${where}: page ${index + 1} is ${page.height} of ${pageHeight}`));
    const out = printed(pages);
    const wanted = sections.flatMap(({ questions }) => questions).flatMap((question) => (
      out.includes(`notice ${question.number}`) ? [`notice ${question.number}`] : question.wanted));
    assert.deepEqual(out, wanted, where);
    pages.forEach((page) => assert.doesNotMatch(page.lastElementChild.name, /^=/, `${where}: a heading alone at the foot of a page`));
    flowed += pages.flatMap((page) => page.leaves()).filter((name) => name.startsWith('#continued')).length;
    noticed += out.filter((name) => name.startsWith('notice')).length;
  }
  assert.ok(flowed > 200, `${flowed} continued cards`);
  assert.equal(noticed, 0, 'every piece here fits a page of its own, so none needs a notice');
});

const block = (name, height, options) => new Piece(name, height, options);

test('a question that fits a page is never cut, and a heading says when it is continued', async () => {
  const question = (number, first, second) => ({ number, blocks: () => [block(`a${number}`, first), block(`b${number}`, second)] });
  // The start of question 2 would fit under question 1, and it still moves whole.
  const pages = await layOut([{ label: 'Practice', questions: [question(1, 20, 20), question(2, 20, 120), question(3, 75, 75)] }], 200);
  assert.deepEqual(pages.map((page) => page.leaves()), [
    ['sheet title', '=Practice', '#question 1', 'a1', 'b1'],
    ['=Practice · continued', '#question 2', 'a2', 'b2'],
    ['=Practice · continued', '#question 3', 'a3', 'b3'],
  ]);
});

test('a piece of a piece is cut when one of them is still too tall, its headings on every page', async () => {
  const rows = (count) => new Piece('rows', 0, { lead: 0, children: Array.from({ length: count }, (_, row) => new Piece(`row ${row}`, 20)) });
  const table = () => block('frame', 0, { lead: 0, children: [new Piece('table', 0, { lead: 1, children: [new Piece('headings', 10), rows(20)] })] });
  const pages = await layOut([{ label: 'Practice', questions: [{ number: 1, blocks: () => [block('words', 20), table(), block('room', 30)] }] }], 200);
  pages.forEach((page) => assert.ok(page.height <= 200));
  const out = printed(pages);
  assert.deepEqual(out.filter((name) => name !== 'headings'), ['words', ...Array.from({ length: 20 }, (_, row) => `row ${row}`), 'room']);
  pages.forEach((page) => assert.equal(page.leaves().filter((name) => name === 'headings').length, page.leaves().some((name) => name.startsWith('row')) ? 1 : 0));
  // The words are not alone on their page: the table starts under them.
  assert.ok(pages[0].leaves().includes('row 0'), pages[0].leaves().join());
});

test('a piece that no cut makes short enough is put back whole, and a notice says so', async () => {
  const deep = () => block('frame', 0, { lead: 0, children: [new Piece('table', 0, { lead: 1, children: [new Piece('headings', 10), new Piece('one tall row', 900), new Piece('a short row', 10)] })] });
  const pages = await layOut([{ label: 'Practice', questions: [{ number: 1, blocks: () => [block('words', 20), deep()] }, { number: 2, blocks: () => [block('next', 20)] }] }], 200);
  assert.deepEqual(printed(pages), ['words', 'notice 1', 'next']);
});

test('the room for the work gives a little to keep its question on the page, and is never on a page alone', async () => {
  assert.equal(squeezedRoom({ height: 100, least: 60, over: 12.4 }), 87);
  assert.equal(squeezedRoom({ height: 100, least: 60, over: 41 }), null);
  assert.equal(squeezedRoom({ height: 40, least: 10, over: 20 }), null, 'less than a line is no room');
  assert.equal(squeezedRoom({ height: 100, least: 0, over: 90 }), 0, 'a teacher\'s copy does without');
  assert.equal(squeezedRoom({ height: 100, least: 0, over: 113 }), null);

  const question = (number, least, ...heights) => ({ number, blocks: () => [...heights.map((height, index) => block(`q${number}${'abcdef'[index]}`, height)), block(`room${number}`, 60, { room: least })] });
  // Page one holds 60 of title and 12 of heading: question 1 is 20 too tall, and gives 20.
  const kept = await layOut([{ label: 'Practice', questions: [question(1, 36, 74)] }], 200);
  assert.equal(kept.length, 1);
  assert.equal(kept[0].height, 200);
  // On a sheet of the student's it moves whole when that is not enough.
  const moved = await layOut([{ label: 'Practice', questions: [question(1, 36, 10), question(2, 36, 40)] }], 200);
  assert.deepEqual(printed(moved), ['q1a', 'room1', 'q2a', 'room2']);
  assert.equal(moved.length, 2);
  // A question of more than a page: its last part goes with the room, not the room alone.
  const long = await layOut([{ label: 'Practice', questions: [question(1, 36, 50, 50)] }], 200);
  assert.deepEqual(printed(long), ['q1a', 'q1b', 'room1']);
  long.forEach((page) => assert.ok(page.height <= 200));
  const last = long.at(-1).leaves().filter((name) => !/^[#=]/.test(name));
  assert.ok(last.length > 1 && last.at(-1) === 'room1', last.join());
});

test('the foot of the page stands clear of what a printer cannot reach', () => {
  const source = executableSource(readFileSync(new URL('../../src/platform/resources/assignmentWorksheetPdf.js', import.meta.url), 'utf8'));
  const number = (name) => Number(new RegExp(`const ${name} = (\\d+);`).exec(source)[1]);
  // 96 to the inch: Letter paper, and a quarter inch clear on every side.
  assert.deepEqual([number('PAGE_WIDTH'), number('PAGE_HEIGHT')], [8.5 * 96, 11 * 96]);
  assert.ok(number('FOOT_MARGIN') >= 0.35 * 96);
  assert.ok(number('PAGE_PADDING') >= 0.5 * 96);
  assert.match(source, /bottom: `\$\{FOOT_MARGIN\}px`/);
  // Where a question ends is read off the foot, on finished pages: worksheetPagesAsRead.test.mjs.
  assert.match(source, /\/MediaBox \[0 0 612 792\]/);
});

test('a question that cannot be drawn or fitted leaves a notice, and the rest of the sheet prints', async () => {
  const good = (number) => ({ number, blocks: () => [block(`q${number}`, 40)] });
  const pages = await layOut([{ label: 'Practice', questions: [
    good(1), { number: 2, breaks: true }, good(3), { number: 4, blocks: () => [block('words', 20), block('one tall picture', 900)] }, good(5),
  ] }], 200);
  // What fits of question 4 is printed, and the notice after it says there is more.
  assert.deepEqual(printed(pages), ['q1', 'notice 2', 'q3', 'words', 'notice 4', 'q5']);
  pages.forEach((page) => assert.ok(page.height <= 200));
});

test('the PDF lays its questions with this flow, and no question throws the sheet away', () => {
  const source = executableSource(readFileSync(new URL('../../src/platform/resources/assignmentWorksheetPdf.js', import.meta.url), 'utf8'));
  assert.match(source, /await flowQuestionsOntoPages\(\{/);
  assert.doesNotMatch(source, /taller than one printable page/);
});

test('a page waits for its fonts, and for each family\'s regular weight, which the drawing stands its letters on', async () => {
  const asked = [];
  let arrive;
  const regular = [];
  // Bold mathematics on the page: its regular weights are not asked for by anything on it.
  const faces = [{ family: 'KaTeX_Math', weight: '700', status: 'loaded' }, { family: 'KaTeX_Main', weight: '700', status: 'loaded' }, { family: 'KaTeX_Main', weight: '400', status: 'unloaded' }, { family: 'KaTeX_Size4', weight: '400', status: 'unloaded' }];
  const fonts = Object.assign([...faces], { ready: new Promise((resolve) => { arrive = resolve; }), load: (font) => { asked.push(font); return new Promise((resolve) => { regular.push(resolve); }); } });
  let done = false;
  const waiting = fontsArrived(fonts, 5000).then((answer) => { done = true; return answer; });
  const soon = () => new Promise((resolve) => { setTimeout(resolve, 20); });
  await soon();
  assert.deepEqual([done, asked], [false, []], 'the fonts on their way first');
  arrive();
  await soon();
  assert.deepEqual(asked, ['16px KaTeX_Math', '16px KaTeX_Main'], 'each family in use, once, and no other');
  assert.equal(done, false, 'waits for them');
  regular[0]();
  await soon();
  assert.equal(done, false, 'for every one of them');
  regular[1]();
  assert.equal(await waiting, true);
  // One that never comes, or cannot, stops no sheet.
  assert.equal(await fontsArrived(Object.assign([], { ready: new Promise(() => {}) }), 20), false);
  assert.equal(await fontsArrived(Object.assign([], { ready: Promise.reject(new Error('no font')) })), true);
  assert.equal(await fontsArrived(Object.assign([faces[0]], { ready: Promise.resolve(), load: () => Promise.reject(new Error('no font')) })), true);
  assert.equal(await fontsArrived(undefined), true);
  // The drawing code needs a browser: it waits after the paint that asks for a card's fonts, before measuring it, and no more once one is too late.
  const drawing = executableSource(readFileSync(new URL('../../src/platform/resources/assignmentWorksheetPdf.js', import.meta.url), 'utf8'));
  assert.match(drawing, /overflows: async \(\) => \{\s*await waitForPaint\(\);\s*if \(waitForFonts\) waitForFonts = await fontsArrived\(document\.fonts\);\s*return /);
});

test('a piece without what an earlier piece showed says which page that is on', () => {
  const on = (name, ...pages) => ({ name, pages });
  assert.equal(whereTheyAre([on('graph', 5)]), 'Its graph is on page 5.');
  assert.equal(whereTheyAre([on('graphs', 5)]), 'Its graphs are on page 5.');
  assert.equal(whereTheyAre([on('cards', 5)]), 'Its cards are on page 5.');
  assert.equal(whereTheyAre([on('graph', 7), on('table', 7)]), 'Its graph and table are on page 7.');
  assert.equal(whereTheyAre([on('graph', 5), on('table', 6)]), 'Its graph is on page 5, and its table is on page 6.');
  // Two of a kind are both told, on one page or two.
  assert.equal(whereTheyAre([on('graph', 5), on('graph', 5)]), 'Its graphs are on page 5.');
  assert.equal(whereTheyAre([on('graph', 24), on('graph', 21)]), 'Its graphs are on pages 21 and 24.');
  // One that runs over several pages.
  assert.equal(whereTheyAre([on('table', 64, 65, 66, 67, 68, 69)]), 'Its table is on pages 64 to 69.');
  assert.equal(whereTheyAre([on('table', 64, 65)]), 'Its table is on pages 64 and 65.');
  assert.equal(whereTheyAre([on('table', 3, 4, 7)]), 'Its table is on pages 3, 4 and 7.');
  assert.equal(whereTheyAre([]), '');
});
