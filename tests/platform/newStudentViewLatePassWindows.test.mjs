// The new student view's copy of the open Late Passes (LatePassOpenWindows.jsx, slice 2a) against My Rewards' own
// (StudentRewardsCenter.jsx): both really mounted, given the same passes, pressed the same way, and compared after every
// step by what is on the page. LATE_PASS_FINISH as shipped, and forced on for the test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { LATE_PASS_FINISH, LATE_PASS_FINISH_CONFIRM } from '../../functions/shared/latePass.mjs';
import { buildRewardWallet } from '../../src/platform/rewards/rewardWallet.js';
import { openLatePassWindows } from '../../src/platform/rewards/latePassCandidates.js';

const NOW = Date.parse('2026-12-09T16:00:00Z');
const ends = (minutes) => new Date(NOW + minutes * 60_000).toISOString();
const USES = [
  { assignmentId: 'a1', status: 'redeemed', windowEndsAt: ends(290) },
  { assignmentId: 'a2', status: 'redeemed', windowEndsAt: ends(40) },
];
const ASSIGNMENTS = [{ id: 'a1', title: 'Lesson 4.3' }, { id: 'a2', title: 'Lesson 4.4' }];

const elements = (node) => node.childNodes.flatMap((child) => (child.nodeType === 1 ? [child, ...elements(child)] : []));
const has = (node, name) => node.hasAttribute(name);
// An element as the student meets it: its tag, its attributes, its styles (minimalDom keeps them out of the attributes), its words, in order.
const propsOf = (node) => node[Object.keys(node).find((key) => key.startsWith('__reactProps$'))] || {};
const drawn = (node) => (node.nodeType === 3 ? node.textContent : {
  tag: node.localName,
  attributes: Object.fromEntries([...node.attributes].map(({ name, value }) => [name, value]).sort()),
  style: propsOf(node).style || null,
  disabled: Boolean(propsOf(node).disabled),
  children: node.childNodes.map(drawn),
});
// The passes and what ends them, wherever on the page they are.
const passes = (container) => elements(container).filter((node) => node.getAttribute('data-qa') === 'late-pass-open'
  || has(node, 'data-late-pass-finish-confirm')
  || (node.getAttribute('class') === 'rw-actions' && elements(node).some((child) => has(child, 'data-late-pass-finish'))));

const sideBySide = async ({ switchOn }, run) => {
  const { createServer } = await import('vite');
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const plugins = [{
    name: 'late-pass-finish-switch',
    enforce: 'pre',
    // My Rewards' listeners are Firebase's, and nothing here opens one.
    load: (id) => (id.split('?')[0].endsWith('/src/firebase.js') ? 'export const app = {}, auth = {}, db = {}, functions = {}, storage = {}; export default app;' : null),
    transform: (code, id) => (id.endsWith('/functions/shared/latePass.mjs') ? code.replace(/(export const LATE_PASS_FINISH = )\w+;/, `$1${switchOn};`) : null),
  }];
  const server = await createServer({ configFile: false, root, logLevel: 'error', appType: 'custom', plugins, server: { middlewareMode: true, hmr: false, watch: null, ws: false } });
  const restoreDom = installMinimalDom({});
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const React = (await import('react')).default;
  const { createRoot } = await import('react-dom/client');
  const roots = [];
  try {
    const { default: Center } = await server.ssrLoadModule('/src/components/student/rewards/StudentRewardsCenter.jsx');
    const { default: Windows } = await server.ssrLoadModule('/src/components/student/next/LatePassOpenWindows.jsx');
    const mount = async (element) => {
      const container = document.createElement('div');
      const reactRoot = createRoot(container);
      roots.push(reactRoot);
      await React.act(async () => { reactRoot.render(element); });
      const press = (words) => React.act(async () => {
        const node = passes(container).flatMap(elements).find((each) => each.localName === 'button' && each.textContent === words);
        assert.ok(node, `a "${words}" button`);
        await propsOf(node).onClick();
      });
      return { press, now: () => passes(container).map(drawn) };
    };
    const pair = async (finish) => {
      const asked = { today: [], next: [] };
      let reads = 0;
      let refreshed = 0;
      const onFinish = (side) => (finish ? async (which) => { asked[side].push(which); await finish(); } : null);
      const today = await mount(React.createElement(Center, {
        student: { id: 's1' }, wallet: buildRewardWallet({ grants: [], nowMs: NOW }), classRewards: {}, loadHistory: async () => [], nowMs: NOW,
        latePass: { assignments: ASSIGNMENTS, loadUses: async () => { reads += 1; return USES; }, onFinish: onFinish('today') },
      }));
      const next = await mount(React.createElement(Windows, {
        windows: openLatePassWindows({ uses: USES, assignments: ASSIGNMENTS, nowValue: NOW }), onFinish: onFinish('next'), onFinished: () => { refreshed += 1; },
      }));
      return { today, next, asked, counts: () => ({ reads: reads - 1, refreshed }), both: async (words) => { await today.press(words); await next.press(words); } };
    };
    await run(pair);
  } finally {
    for (const reactRoot of roots) await React.act(async () => { reactRoot.unmount(); });
    restoreDom();
    await server.close();
  }
};
const wordsOf = (node) => (typeof node === 'string' ? node : node.children.map(wordsOf).join(''));

test('an open Late Pass reads as it does on My Rewards; as shipped neither has a button to end it', async () => {
  assert.equal(LATE_PASS_FINISH, false);
  await sideBySide({ switchOn: LATE_PASS_FINISH }, async (pair) => {
    const { today, next } = await pair(async () => {});
    assert.deepEqual(next.now(), today.now());
    assert.match(next.now().map(wordsOf).join(), /^Open: Lesson 4\.4\. Less than 1 hour left\. Finish by .+,Open: Lesson 4\.3\. 5 hours left\. Finish by .+$/);
  });
});

test('with ending a pass switched on, every step is My Rewards\' own: the question, the way back, a failure, the end', async () => {
  const { question, confirm, cancel } = LATE_PASS_FINISH_CONFIRM;
  await sideBySide({ switchOn: true }, async (pair) => {
    const noWay = await pair(null);
    assert.deepEqual(noWay.next.now(), noWay.today.now());
    assert.equal(noWay.next.now().length, 2, 'no way to ask the server, no button');

    let fail = true;
    const { today, next, both, asked, counts } = await pair(async () => { if (fail) throw Object.assign(new Error('x'), { code: 'functions/unavailable' }); });
    const alike = (step) => assert.deepEqual(next.now(), today.now(), step);
    alike('at rest');
    assert.equal(next.now().length, 4);
    await both(confirm);
    alike('asked');
    assert.ok(next.now().map(wordsOf).join().includes(question));
    assert.deepEqual(asked, { today: [], next: [] }, 'the first press only asks');
    await both(cancel);
    alike('kept');
    await both(confirm);
    await both(confirm);
    alike('could not be reached');
    assert.match(next.now().map(wordsOf).join(), /Your Late Pass is still open\. Try again\./);
    assert.deepEqual(counts(), { reads: 0, refreshed: 0 });
    fail = false;
    await both(confirm);
    alike('ended');
    assert.deepEqual(asked.next, asked.today);
    assert.deepEqual(asked.next, [{ assignmentId: 'a2' }, { assignmentId: 'a2' }]);
    assert.deepEqual(counts(), { reads: 1, refreshed: 1 });
  });
});
