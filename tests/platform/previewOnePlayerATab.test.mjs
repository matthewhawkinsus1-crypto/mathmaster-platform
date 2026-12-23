import assert from 'node:assert/strict';
import test from 'node:test';
import { keepEachPlayersOwn } from '../browser/teacherWorkflow/onePlayerATab.js';

const makeStorage = () => class {
  constructor() { this.map = new Map(); }
  getItem(name) { return this.map.get(name) ?? null; }
  setItem(name, value) { this.map.set(name, String(value)); }
  removeItem(name) { this.map.delete(name); }
  key(index) { return [...this.map.keys()][index] ?? null; }
};

test("the preview's second player never reads the first player's Live Challenge result", () => {
  const Kind = makeStorage();
  const shared = new Kind();
  let me = '1';
  keepEachPlayersOwn(Kind, shared, () => me);
  shared.setItem('live-challenge-result-room-0-1', 'first');
  shared.setItem('theme', 'dark');
  assert.equal(shared.getItem('live-challenge-result-room-0-1'), 'first');
  me = '2';
  assert.equal(shared.getItem('live-challenge-result-room-0-1'), null);
  assert.equal(shared.getItem('theme'), 'dark');
  shared.setItem('live-challenge-result-room-0-1', 'second');
  // The app's own clearing finds this player's by the name the app gave it, and leaves the other's.
  assert.ok([0, 1, 2].map((index) => shared.key(index)).includes('live-challenge-result-room-0-1'));
  shared.removeItem('live-challenge-result-room-0-1');
  assert.equal(shared.getItem('live-challenge-result-room-0-1'), null);
  me = '1';
  assert.equal(shared.getItem('live-challenge-result-room-0-1'), 'first');
  // Another store (this tab's own) is left as it is.
  const tab = new Kind();
  tab.setItem('live-challenge-x', 'here');
  assert.equal(tab.map.get('live-challenge-x'), 'here');
});
