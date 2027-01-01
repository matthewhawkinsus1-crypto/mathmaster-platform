/*
 * THE BOX BEING TYPED INTO IS IN SIGHT ABOVE MATHMASTER'S KEYPAD, on a page whose question starts low.
 *
 * In My Math Path the session's header is above the question's own scroller. On a 360x640 phone that scroller showed
 * from y 385 and the keys from 366: no scroll inside it could show a box, and the reveal scrolled it up and back down.
 * These run the reveal on a small model of that page, where scrolling really moves things. The real pages, built, are
 * tests/browser/keypadShortPhone.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import * as viewport from '../../src/platform/mobile/mobileFocusViewport.js';

const { boxUnderKeypad, noRoomAboveKeypad, scrollFocusedControlVertically } = viewport;
const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const clamp = (value, most) => Math.min(most, Math.max(0, value));

// A page `screen` tall that scrolls `pageMost`, a question's scroller at `frameTop` on it, `frame` tall, whose work
// scrolls `workMost`, and a 44px box `boxAt` down the work. `stage`: a graph this tall pinned to the scroller's top.
const page = ({ screen = 640, pageMost = 295, frameTop = 385, frame = 506, workMost = 1700, boxAt, scrolled = 0, keysTop = 366, keysLeft = 8, stage = 0, fixed = false, layerMost = null, tall = 44 }) => {
  const at = { page: 0, work: scrolled, layer: 0 };
  const moves = [];
  const top = () => frameTop - at.page - at.layer;
  // `layerMost`: the question is in a fixed layer with this much scroll of its own (the watched re-check).
  const layer = layerMost === null ? null : { parentElement: null, isLayer: true, scrollBy: ({ top: by }) => { const from = at.layer; at.layer = clamp(at.layer + by, layerMost); moves.push(['layer', at.layer - from]); } };
  const scroller = {
    scrollLeft: 0,
    parentElement: layer,
    isFrame: true,
    getBoundingClientRect: () => ({ top: top(), bottom: top() + frame, left: 0, right: 360 }),
    scrollBy: ({ top: by }) => { const from = at.work; at.work = clamp(at.work + by, workMost); moves.push(['work', at.work - from]); },
  };
  const graph = { contains: () => false, getBoundingClientRect: () => ({ top: top(), bottom: top() + stage, height: stage, left: 10, right: 350 }) };
  const box = {
    parentElement: scroller,
    closest: (selector) => {
      if (selector.includes('mm-ineq-layout')) return stage ? { querySelector: () => graph } : null;
      return selector.includes('work-view-surface') && !selector.includes('math-tool-workspace') ? null : scroller;
    },
    getBoundingClientRect: () => { const y = top() + boxAt - at.work; return { top: y, bottom: y + tall, left: 40, right: 175 }; },
  };
  const keypad = { getBoundingClientRect: () => ({ top: keysTop, bottom: screen, left: keysLeft, right: 352, height: screen - keysTop }) };
  const windowObject = {
    innerHeight: screen, scrollX: 0, scrollY: 0, scrollTo() {},
    getComputedStyle: (node) => ({ position: node.isLayer || (fixed && node.isFrame) ? 'fixed' : 'static', overflowY: 'auto' }),
    scrollBy: ({ top: by }) => { const from = at.page; at.page = clamp(at.page + by, pageMost); moves.push(['page', at.page - from]); },
  };
  const documentObject = { scrollingElement: { scrollLeft: 0, scrollTop: 0 }, documentElement: { scrollLeft: 0 }, body: { scrollLeft: 0 }, querySelector: (selector) => (selector.includes('numeric-keypad') ? keypad : null) };
  const reveal = () => scrollFocusedControlVertically(box, { windowObject, documentObject });
  const inSight = () => { const seen = box.getBoundingClientRect(); return seen.top >= top() + stage && seen.top >= 0 && seen.bottom <= keysTop; };
  return { reveal, inSight, moves, at, box, keypad };
};

test('a question that starts below the keys is brought up by the page, and the box is in sight', () => {
  for (const boxAt of [60, 256, 304, 700, 1500]) {
    const view = page({ boxAt, scrolled: Math.min(boxAt, 200) });
    assert.equal(view.inSight(), false, `the box ${boxAt}px down is out of sight as the keypad opens`);
    view.reveal();
    assert.equal(view.inSight(), true, `${boxAt}px down the work`);
    const settled = { ...view.at };
    view.reveal();
    view.reveal();
    assert.deepEqual(view.at, settled, 'and asked again nothing moves: no up and down');
  }
});

test('the page moves only by what the box is short of', () => {
  const view = page({ boxAt: 304, scrolled: 200 });
  view.reveal();
  // 44px of box and 12px of air on each side: 68px between the frame's top and the keys, which had -19.
  assert.equal(view.at.page, 385 + 68 - 366);
});

test('a box in sight already moves nothing, however little room there is', () => {
  // The frame shows from 316 and the keys from 366: 50px, enough for the box and not for its air.
  const view = page({ frameTop: 316, boxAt: 200, scrolled: 197 });
  assert.equal(view.inSight(), true);
  view.reveal();
  assert.equal(view.at.page, 0, 'the page stays');
});

test('a question with room above the keys is scrolled inside its own frame, as before', () => {
  const view = page({ frameTop: 120, boxAt: 600, scrolled: 100 });
  view.reveal();
  assert.equal(view.inSight(), true);
  assert.equal(view.at.page, 0);
});

test('the page is left alone for a frame in a fixed layer, for a keypad beside the work, and with nothing left to scroll', () => {
  const layer = page({ boxAt: 304, scrolled: 200, fixed: true });
  layer.reveal();
  assert.equal(layer.at.page, 0, 'Work View and drawers do not move with the page');
  const beside = page({ boxAt: 304, scrolled: 200, keysLeft: 200 });
  beside.reveal();
  assert.equal(beside.at.page, 0, 'a phone on its side, the keys at the right');
  const still = page({ boxAt: 304, scrolled: 200, pageMost: 0 });
  still.reveal();
  assert.equal(still.at.page, 0);
});

test('a box behind the inequality graph, where that stays pinned, comes out below it', () => {
  const view = page({ screen: 1024, keysTop: 750, frameTop: 120, frame: 800, boxAt: 700, scrolled: 500, stage: 420 });
  assert.equal(view.inSight(), false, 'inside the frame, above the keys, behind the graph');
  view.reveal();
  assert.equal(view.inSight(), true);
  assert.equal(view.at.page, 0);
});

test('only a box the keys cover is brought up again after a key', () => {
  const at = (top, bottom, left = 20, right = 180) => ({ getBoundingClientRect: () => ({ top, bottom, left, right, height: bottom - top }) });
  const keys = at(390, 660, 8, 382);
  assert.equal(boxUnderKeypad(at(365, 409), keys), true, '19 of its 44px under the keys');
  assert.equal(boxUnderKeypad(at(334, 378), keys), false);
  assert.equal(boxUnderKeypad(at(365, 409), at(180, 390, 420, 840)), false, 'beside it');
  assert.equal(boxUnderKeypad(null, keys), false);
  assert.equal(boxUnderKeypad(at(365, 409), null), false);
  const container = executableSource(read('src/components/student/MobileViewportContainer.jsx'));
  assert.match(region(container, 'const applyKey = (key) => {', '\n  };\n', 'the keypad types a key'),
    /requestAnimationFrame\(\(\) => \{\s*if \(numericTarget\.isConnected && boxUnderKeypad\(numericTarget, keypadRef\.current\)\) scrollFocusedControlVertically\(numericTarget, \{ root: rootRef\.current \}\);/);
});

test('the inequality graph gives way when the keypad leaves no room for a step', () => {
  const controls = executableSource(read('src/tools/systemsWorkspace/InequalityControls.jsx'));
  assert.match(controls, /available = scroller\.clientHeight - keypadOver\(scroller, layout\);/);
  assert.match(controls, /keypadObserver\?\.observe\(document\.documentElement, \{ attributes: true, attributeFilter: \['data-mobile-keypad-open', 'style'\] \}\);/);
  assert.match(controls, /keypadObserver\?\.disconnect\(\);/);
  const container = read('src/components/student/MobileViewportContainer.jsx');
  assert.match(container, /root\.dataset\.mobileKeypadOpen = 'true';/, 'what the graph listens for');
});

test('on its side too, the work can be scrolled clear of the keypad that lies over it', () => {
  const sheet = read('src/components/student/MathToolMobileLayout.css');
  for (const way of ['mode-portrait', 'mode-landscape']) {
    assert.match(sheet, new RegExp(`\\.mathmaster-question-container\\.${way}\\.numeric-keypad-open \\.math-tool-workspace \\{\\s*padding-bottom: calc\\(var\\(--mm-mobile-keypad, 0px\\) \\+ 12px\\);`), way);
  }
});

test('in a fixed layer that scrolls (the watched re-check) the layer moves, and never the page beneath it', () => {
  // Measured at 390x844: the frame at 352, its work scrolled to the end, the box at 635 to 679 and the keys from 570.
  const end = page({ screen: 844, frameTop: 352, frame: 686, workMost: 165, scrolled: 165, boxAt: 448, keysTop: 570, layerMost: 293 });
  assert.equal(end.box.getBoundingClientRect().top, 635);
  end.reveal();
  assert.equal(end.inSight(), true);
  assert.equal(end.at.layer, 679 - (570 - 12), 'only by what the box is short of');
  assert.equal(end.at.page, 0, 'the page beneath stays');
  // And a layer whose frame starts below the keys.
  const low = page({ boxAt: 304, scrolled: 200, layerMost: 295 });
  low.reveal();
  assert.equal(low.inSight(), true);
  assert.equal(low.at.page, 0);
});

test('a control taller than all the room above the keys takes one move of the work, and none of the page', () => {
  // No place for the frame shows it whole: the page used to go up first, and the work then moved again.
  const view = page({ boxAt: 304, scrolled: 200, tall: 400 });
  view.reveal();
  assert.deepEqual(view.moves, [['work', 535]]);
  assert.equal(view.box.getBoundingClientRect().bottom, 366 - 12, 'its end is above the keys');
});

test('Work View scrolls its own work once: it is not also the layer that brings itself up', () => {
  const view = page({ boxAt: 304, scrolled: 200, fixed: true });
  view.reveal();
  assert.deepEqual(view.moves, [['work', 179]]);
});

test('no room for a box between the task and the keys is told from room enough (Q911)', () => {
  const at = (top, bottom, left = 40, right = 175) => ({ getBoundingClientRect: () => ({ top, bottom, left, right, height: bottom - top }) });
  const asked = ({ frame, keys, box = [238, 282], keysAt = [8, 312], screen = 568 }) => {
    const work = at(...frame, 0, 320);
    return noRoomAboveKeypad({ ...at(...box), closest: () => work }, at(...keys, ...keysAt), {
      visualViewport: { height: screen, offsetTop: 0, scale: 1 }, getComputedStyle: () => ({ overflowY: 'auto' }),
    });
  };
  assert.equal(asked({ frame: [282, 568], keys: [294, 560] }), true, '320x568: 12px for a 44px box');
  assert.equal(asked({ frame: [300, 640], keys: [366, 632], screen: 640 }), false, '360x640: 66px is room, wherever the box is');
  assert.equal(asked({ frame: [250, 568], keys: [294, 560] }), false, 'just the box fits');
  assert.equal(asked({ frame: [282, 568], keys: [294, 560], keysAt: [200, 312] }), false, 'keys beside the box take nothing from it');
  assert.equal(noRoomAboveKeypad(null, null, null), false);
});

test('the task folds for a box with no room, stays read, and comes back when the keypad closes (Q911)', () => {
  const container = executableSource(read('src/components/student/MobileViewportContainer.jsx'));
  const effect = region(container, 'const reveal = () => {', 'const apply = () => {', 'the reveal');
  assert.ok(effect.indexOf('scrollFocusedControlVertically(target') < effect.indexOf('noRoomAboveKeypad(target'), 'asked once the scroll has done what it can');
  assert.match(container, /if \(!\(isMobile && numericTarget\)\) \{[\s\S]{0,260}setTaskGivesRoom\(false\);/, 'no keypad: the task is back');
  assert.match(container, /numericTarget && taskGivesRoom \? 'task-gives-room' : ''/);
  const sheet = read('src/components/student/MathToolMobileLayout.css');
  const rule = sheet.match(/\.mode-portrait\.numeric-keypad-open\.task-gives-room > \.question-prompt-panel:not\(:focus-within\) \{([^}]*)\}/)?.[1];
  assert.ok(rule, 'folded only while the keypad is up, and never around what has focus');
  assert.match(rule, /max-height: 0;/);
  assert.doesNotMatch(rule, /display|visibility/, 'a screen reader still reads the task, in its place');
});
