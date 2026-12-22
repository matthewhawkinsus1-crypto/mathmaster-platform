// THE WORDS OF THE PUBLIC PAGES AND THE OWNER'S TABLE
// (docs/handoffs/lanes/public-pages.md, "Every sentence, for the owner").
//
// Privacy, Terms and Contact are drafts for the owner's own legal review.
// What keeps them honest until then:
//
// - every sentence on a page has a row in the lane page's table, letter for
//   letter, with its source and "owner must read": a sentence added or changed
//   without the owner's table changing fails here;
// - a source on this branch is a real file and a real line;
// - a sentence with no source is a blank, and says so in the owner's words;
// - no draft page holds an email address, a phone number, a web address, a
//   date or the name of a law: none was given to the lane, and none may be
//   invented;
// - while Contact is a draft it leaves the business address and the contact
//   method blank.
//
// A page stops being a draft only by the owner: its status becomes 'approved',
// its blanks are filled, and each of its rows reads "owner approved". These
// tests then let his words stand, whatever they hold. Whether the switch may
// be on is publicPagesReady.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { DRAFT_NOTICE, OWNER_BLANK, PUBLIC_PAGE_WORDS, publicPageSentences } from '../../src/app/public/publicPageWords.js';
import { publicPageIds, publicPageLabel } from '../../src/app/public/publicPagePaths.js';

const root = new URL('../../', import.meta.url);
const LANE_PAGE = 'docs/handoffs/lanes/public-pages.md';
const lanePage = readFileSync(new URL(LANE_PAGE, root), 'utf8');

/** The owner's table: id -> { sentence, source, owner }. */
export const ownerRows = (markdown) => {
  const rows = new Map();
  for (const line of markdown.split('\n')) {
    const cells = /^\| ([PTC]-\d\d) \| (.*) \| (.*) \| (.*) \|$/.exec(line);
    if (!cells) continue;
    assert.ok(!rows.has(cells[1]), `${cells[1]} has one row`);
    rows.set(cells[1], { sentence: cells[2], source: cells[3], owner: cells[4] });
  }
  return rows;
};
const rows = ownerRows(lanePage);
const sentences = publicPageSentences();
const approved = (page) => PUBLIC_PAGE_WORDS[page].status === 'approved';
const anyDraft = publicPageIds().some((page) => !approved(page));

test('while a page is a draft, the lane page says at its top that these are drafts for the owner\'s own legal review', () => {
  if (!anyDraft) return;
  const top = lanePage.split('\n').slice(0, 12).join('\n');
  assert.match(top, /\bDRAFTS?\b/, 'the word is at the top, in capitals');
  assert.match(top, /owner does his own legal review/);
});

test('each page is one of the three, is a draft or approved, and its sentences have ids of their own', () => {
  assert.deepEqual(Object.keys(PUBLIC_PAGE_WORDS), publicPageIds());
  for (const id of publicPageIds()) {
    assert.equal(PUBLIC_PAGE_WORDS[id].title, publicPageLabel(id), 'the page is called what its link says');
    assert.ok(['draft', 'approved'].includes(PUBLIC_PAGE_WORDS[id].status), `${id} is 'draft' or 'approved': the draft notice is drawn until the owner approves the words`);
    if (approved(id)) assert.deepEqual(sentences.filter((sentence) => sentence.page === id && sentence.text.includes(OWNER_BLANK)).map((sentence) => sentence.id), [], `${id} is approved, so none of its sentences is a blank`);
    assert.ok(PUBLIC_PAGE_WORDS[id].sections.every((section) => section.heading && section.items.length), 'no empty section');
  }
  assert.match(DRAFT_NOTICE, /^Draft\./);
  const ids = sentences.map((sentence) => sentence.id);
  assert.equal(new Set(ids).size, ids.length, 'no id is used twice');
  for (const { page, id } of sentences) assert.equal(id[0], page[0].toUpperCase(), `${id} is on the ${page} page`);
});

test('every sentence has a row in the owner\'s table, letter for letter, with a source and "owner must read", or "owner approved" on an approved page', () => {
  for (const { page, id, text } of sentences) {
    const row = rows.get(id);
    assert.ok(row, `${id} has a row in ${LANE_PAGE}: "${text}"`);
    assert.equal(row.sentence, text, `${id}: the table holds the sentence as the page draws it`);
    assert.ok(row.source.trim().length > 0, `${id} names its source, or says there is none`);
    if (approved(page)) assert.match(row.owner, /^owner approved/, `${id}: the ${page} page is approved, so every row of it carries the owner's yes`);
    else assert.match(row.owner, /^owner must read/, `${id} is marked for the owner`);
  }
  assert.deepEqual([...rows.keys()].filter((id) => !sentences.some((sentence) => sentence.id === id)), [], 'no row for a sentence the pages no longer draw');
});

test('a sentence with no source is a blank, and a blank has no source', () => {
  for (const { id, text } of sentences) {
    const blank = text.includes(OWNER_BLANK);
    const unsourced = rows.get(id).source.startsWith('No source');
    assert.equal(blank, unsourced, `${id}: "${text}" ${blank ? 'is a blank, so its row says "No source"' : 'states something, so its row names where the repository states it'}`);
    if (blank) {
      assert.ok(text.endsWith(`: ${OWNER_BLANK}`), `${id}: a blank is a label, a colon and the owner's words, nothing after`);
      assert.match(rows.get(id).owner, /decide/, `${id}: the owner decides it`);
    }
  }
  assert.equal(OWNER_BLANK, '[TO BE DECIDED BY THE OWNER]');
});

test('a source on this branch is a real file and a real line', () => {
  let checked = 0;
  for (const [id, row] of rows) {
    // A source marked (B) is on another branch, named in the lane page; it cannot be read from here.
    for (const [, file, line, , elsewhere] of row.source.matchAll(/`([^`:]+):(\d+)(-\d+)?`( \(B\))?/g)) {
      if (elsewhere) continue;
      assert.ok(existsSync(new URL(file, root)), `${id}: ${file} is in the repository`);
      const text = readFileSync(new URL(file, root), 'utf8').split('\n')[Number(line) - 1];
      assert.ok(text && text.trim(), `${id}: ${file} has words on line ${line}`);
      checked += 1;
    }
  }
  assert.ok(checked >= 40, `most sources are on this branch and were read (${checked})`);
  assert.match(lanePage, /\(B\)[^\n]*`origin\/claude\/district-platform-phase2`[^\n]*`[0-9a-f]{9,40}`/, 'the lane page says which branch and commit (B) is');
});

test('no draft page holds an email address, a phone number, a web address, a date or the name of a law', () => {
  const NOT_GIVEN = [
    ['an email address', /[\w.+-]+@[\w-]+\.[a-z]{2,}/i],
    ['a phone number', /\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/],
    ['a web address', /\bhttps?:|\bwww\.|\.(?:com|org|net|edu|gov)\b/i],
    ['a year', /\b(?:19|20)\d\d\b/],
    ['a month', /\b(?:January|February|March|April|June|July|August|September|October|November|December)\b/],
    ['a number of days', /\b\d+\s+(?:days?|hours?|months?|years?)\b/i],
    ['the name of a law', /§|\bU\.?S\.?C\b|\bC\.?F\.?R\b|\bFERPA\b|\bCOPPA\b|\bPPRA\b|\bSCOPE\b|\bHB ?\d|\bSB ?\d|\b(?:Education|Government|Business) Code\b|\bAct\b/],
    ['a street address', /\b\d+\s+\w+\s+(?:Street|St\.|Avenue|Ave\.|Road|Rd\.|Drive|Suite|Blvd)\b|\bP\.?O\.? Box\b|\b[A-Z]{2} \d{5}\b/],
  ];
  // An approved page holds the owner's own words: an address he gives is his to give.
  const everything = [
    ...sentences.filter(({ page }) => !approved(page)).map(({ id, text }) => [id, text]),
    ...Object.entries(PUBLIC_PAGE_WORDS).filter(([page]) => !approved(page)).flatMap(([page, words]) => [[`${page} title`, words.title], ...words.sections.map((section) => [`${page} heading`, section.heading])]),
    ['the draft notice', DRAFT_NOTICE],
  ];
  for (const [where, text] of everything) for (const [what, pattern] of NOT_GIVEN) {
    assert.doesNotMatch(text, pattern, `${where} holds ${what}: none was given to the lane, so none may be written`);
  }
});

test('while Contact is a draft it leaves the business address and the contact method blank', () => {
  if (approved('contact')) return;
  const blanks = sentences.filter(({ page, text }) => page === 'contact' && text.includes(OWNER_BLANK)).map(({ text }) => text);
  assert.deepEqual(blanks, [`Business address: ${OWNER_BLANK}`, `How to contact the company: ${OWNER_BLANK}`]);
});
