// A press of Finish in the rush driver that ends no game says what the page
// heard of it (tests/browser/support/pressStory.mjs). The checks are unchanged.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { notePresses, pressStory } from '../browser/support/pressStory.mjs';

const inPage = async (run) => {
  const kept = { window: globalThis.window, document: globalThis.document };
  globalThis.window = {};
  globalThis.document = Object.assign(new EventTarget(), { querySelectorAll: (selector) => (selector === '[role="alert"]' ? document.alerts : document.main), alerts: [], main: [] });
  try { return await run({ addInitScript: async (fn, arg) => fn(arg), evaluate: async (fn) => fn() }); } finally { Object.assign(globalThis, kept); }
};
const press = (type, target) => { const event = new Event(type); Object.defineProperty(event, 'target', { value: target }); document.dispatchEvent(event); };
const button = (textContent, disabled = false) => { const node = { localName: 'button', textContent, disabled }; node.closest = () => node; return node; };
const div = { localName: 'div', closest: () => null };

test('it tells a press the button heard from one that missed it, and a button that was disabled', async () => {
  await inPage(async (page) => {
    await notePresses(page);
    const finish = button(' Finish & Show  Final Standings ');
    press('pointerdown', finish); press('pointerup', div); press('click', div);
    document.main = [button('Finish & Show Final Standings', true)];
    document.alerts = [{ innerText: 'Live Challenge action failed.' }, { innerText: ' ' }];
    const told = await pressStory(page, [{ name: 'joinLiveChallenge', ok: true }, { name: 'closeLiveChallengeRound', ok: true }, { name: 'publishLiveChallengeStandings', ok: false, code: 'aborted' }, ...Array.from({ length: 6 }, () => ({ name: 'calibrateLiveChallengeClock', ok: true }))]);
    assert.match(told, /^the last of the page's presses: pointerdown on "Finish & Show Final Standings", \d+ ms ago; pointerup on div, \d+ ms ago; click on div, \d+ ms ago \| /);
    assert.match(told, /its main button now: "Finish & Show Final Standings" \(disabled\) \| alerts: Live Challenge action failed\. \| /);
    assert.match(told, /the server's last calls: joinLiveChallenge ok; closeLiveChallengeRound ok; publishLiveChallengeStandings refused \(aborted\)$/);
  });
});

test('a press made on a button that was disabled then is told so, whatever the button is now', async () => {
  await inPage(async (page) => {
    await notePresses(page);
    press('pointerdown', button('Finish & Show Final Standings', true));
    document.main = [button('Finish & Show Final Standings')];
    assert.match(await pressStory(page), /presses: pointerdown on "Finish & Show Final Standings" \(disabled\), \d+ ms ago \| its main button now: "Finish & Show Final Standings" \|/);
  });
});

test('nothing heard is said, and only the last presses are kept', async () => {
  await inPage(async (page) => {
    await notePresses(page);
    assert.match(await pressStory(page), /presses: none \| its main button now: none \| alerts: none \| the server's last calls: none$/);
    for (let n = 0; n < 40; n += 1) press('click', button(`B${n}`));
    assert.equal(window.__presses.length, 12);
    assert.match(await pressStory(page), /click on "B39", \d+ ms ago \|/);
  });
});

test('a page that cannot be read says so', async () => {
  assert.equal(await pressStory({ evaluate: async () => { throw new Error('Target closed\nmore'); } }), 'the page could not be read (Target closed)');
});

test('the rush driver listens from the opening of every page, and tells it at each Finish that ended no game', () => {
  const driver = readFileSync(new URL('../browser/graphFeatureRushGame.mjs', import.meta.url), 'utf8');
  assert.match(driver, /const page = await context\.newPage\(\);\n {2}await notePresses\(page\);/);
  assert.equal(driver.match(/check\(S, await finishedBy\(roomId\), `Finish & Show Final Standings did not finish the game: \$\{await pressStory\(teacher\.page, bridgeCalls\)\}`\);/g)?.length, 4);
  assert.doesNotMatch(driver, /did not finish the game'\)/);
});
