// THE SWITCH CANNOT GO ON OVER A DRAFT OR A BLANK (docs/handoffs/lanes/public-pages.md).
//
// PUBLIC_PAGES ships off, and the fold test says so. That one line is all that
// stood between a visitor and "[TO BE DECIDED BY THE OWNER]": change it with
// the switch and every other test of the pages passed (audit six tried it).
//
// So this file does not ask whether the switch is off. It asks: IF it is on,
// is every page approved by the owner and free of blanks? Off, the pages may
// be drafts. On, a single draft page or a single blank fails here.
//
// The same for hosting. firebase.json sends "no-cache" for the app's addresses
// by a list, and the three new addresses are not on it. That file is not
// folded by the switch: a line added there is live at the next deploy, switch
// off or not, so it is not in this patch. Instead, on, this file fails until
// the list has all three, so the two go out in one release.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PUBLIC_PAGES } from '../../src/platform/publicPages/publicPagesSwitch.js';
import { DRAFT_NOTICE, OWNER_BLANK, PUBLIC_PAGE_WORDS } from '../../src/app/public/publicPageWords.js';
import { publishBlockers } from './helpers/publicPagesReady.mjs';
import { publicPageIds, publicPagePath } from '../../src/app/public/publicPagePaths.js';

const page = (status, ...texts) => ({ title: 'A page', status, sections: [{ heading: 'A heading', items: texts.map((text, index) => ({ id: `X-0${index + 1}`, text })) }] });

test('with the switch on, no page is a draft and no sentence is a blank', () => {
  const blockers = publishBlockers(PUBLIC_PAGE_WORDS, OWNER_BLANK);
  assert.ok(!PUBLIC_PAGES || blockers.length === 0,
    `PUBLIC_PAGES is on, and the pages are not ready to be read by a visitor (${blockers.length}):\n${blockers.map(({ why }) => `  ${why}`).join('\n')}\n`
    + 'The owner fills each blank and approves each page first; then the switch.');
});

test('a draft page stops it, a blank stops it, and a filled, approved page does not', () => {
  const filled = 'The company can be reached at the address the owner gave.';
  assert.deepEqual(publishBlockers({ contact: page('approved', filled) }, OWNER_BLANK), [], 'filled and approved: nothing stops it');
  assert.deepEqual(publishBlockers({ contact: page('draft', filled) }, OWNER_BLANK).map(({ id }) => id), [null], 'a draft with no blank is still a draft');
  assert.deepEqual(publishBlockers({ contact: page('approved', filled, `Business address: ${OWNER_BLANK}`) }, OWNER_BLANK).map(({ id }) => id), ['X-02'],
    'an approved page with one blank left is not ready');
  assert.deepEqual(publishBlockers({ contact: page('final', filled) }, OWNER_BLANK).length, 1, 'only "approved" counts; any other word is not the owner\'s yes');
  assert.deepEqual(publishBlockers({ a: page('draft', `One: ${OWNER_BLANK}`), b: page('approved', filled), c: page('draft', `Two: ${OWNER_BLANK}`, `Three: ${OWNER_BLANK}`) }, OWNER_BLANK).length, 5,
    'every draft and every blank is named, on every page');
});

test('the page draws the draft notice for exactly the pages this test calls drafts', async () => {
  const { readFileSync } = await import('node:fs');
  const source = readFileSync(new URL('../../src/app/public/PublicPage.jsx', import.meta.url), 'utf8');
  assert.match(source, /\{words\.status !== 'approved' && <p className="mm-public__draft" role="note">\{DRAFT_NOTICE\}<\/p>\}/,
    'the notice comes off only for "approved": a page with any other status still says it is a draft');
  assert.match(DRAFT_NOTICE, /^Draft\./);
});

test('with the switch on, hosting sends no-cache for the three addresses', async () => {
  const { readFileSync } = await import('node:fs');
  const hosting = JSON.parse(readFileSync(new URL('../../firebase.json', import.meta.url), 'utf8')).hosting;
  const noCache = (Array.isArray(hosting) ? hosting : [hosting]).flatMap((site) => site.headers || [])
    .filter((rule) => rule.regex && (rule.headers || []).some((header) => header.key === 'Cache-Control' && /no-cache/.test(header.value)))
    .map((rule) => new RegExp(rule.regex));
  assert.ok(noCache.some((rule) => rule.test('/assignments') && rule.test('/grades')), 'the app\'s own addresses are found on the no-cache list, so this test reads the right rule');
  const missing = publicPageIds().map(publicPagePath).filter((address) => !noCache.some((rule) => rule.test(address) && rule.test(`${address}/`)));
  assert.ok(!PUBLIC_PAGES || missing.length === 0,
    `PUBLIC_PAGES is on, and firebase.json's no-cache list lacks ${missing.join(', ')}: after a release a browser could keep an old copy of the page's shell and ask for files that are gone. Add them in the release that turns the switch on.`);
});
