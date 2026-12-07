// The TEAMS panels' "Last sync" line (owner, 2026-12-07: the panel kept
// showing a sync from days ago after several Syncs that day). The card's line
// is read when the panel opens; after a Sync it is read again from the server
// (listClasses), so it shows this run. A Preview records nothing on the server,
// so it does not re-read. Run here against a stand-in MathMaster and card.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { executableSource, region } from './helpers/sourceContract.mjs';

const PANELS = ['extensions/teams-sync/panel.js', 'extensions/mathmaster/panel.js'];
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const load = (path, listClasses) => {
  const source = region(executableSource(read(path)), 'const classMetaLine = (entry) => {', 'const syncClass = async', `${path} last-sync helpers`);
  // eslint-disable-next-line no-new-func
  return new Function('mathmaster', `${source}\nreturn { classMetaLine, refreshLastSync };`)(async () => async (name) => {
    assert.equal(name, 'listClasses');
    return listClasses();
  });
};

const card = (text) => {
  const line = { textContent: text };
  return { line, querySelector: (selector) => (selector === '.meta' ? line : null) };
};

for (const path of PANELS) {
  test(`${path}: after a Sync the card shows the server's newest last step`, async () => {
    const entry = { classId: 'period-1', label: 'P1', sections: [{ sectionRef: '15001/01' }], lastStep: { at: '2026-12-04T01:40:18Z', status: 'done' } };
    const fresh = { ...entry, lastStep: { at: '2026-12-07T15:16:20Z', status: 'done' } };
    const { classMetaLine, refreshLastSync } = load(path, async () => [{ classId: 'other', sections: [] }, fresh]);
    const shown = card(classMetaLine(entry));
    assert.match(shown.line.textContent, new RegExp(new Date('2026-12-04T01:40:18Z').toLocaleString().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    await refreshLastSync(entry, shown);
    assert.equal(shown.line.textContent, `TEAMS: 15001/01 · Last sync ${new Date('2026-12-07T15:16:20Z').toLocaleString()} (done)`);
    assert.equal(entry.lastStep.at, '2026-12-07T15:16:20Z', 'the next Sync starts from the new record too');
  });

  test(`${path}: a failed re-read leaves the line as it was`, async () => {
    const entry = { classId: 'period-5', sections: [{ sectionRef: '15000/01' }, { sectionRef: '15000-I/01' }], lastStep: null };
    const { classMetaLine, refreshLastSync } = load(path, async () => { throw new Error('MathMaster is still loading.'); });
    const shown = card(classMetaLine(entry));
    assert.equal(shown.line.textContent, 'TEAMS: 15000/01 + 15000-I/01');
    await refreshLastSync(entry, shown);
    assert.equal(shown.line.textContent, 'TEAMS: 15000/01 + 15000-I/01');
  });

  test(`${path}: only a real Sync re-reads; a Preview does not`, () => {
    const syncClass = region(executableSource(read(path)), 'const syncClass = async (entry, card, dryRun) => {', '\n};', `${path} syncClass`);
    assert.match(syncClass, /\} finally \{\s*if \(!dryRun\) await refreshLastSync\(entry, card\);/);
    assert.match(read(path), /card\.append\(el\('p', \{ className: 'meta' \}, classMetaLine\(entry\)\)\);/);
  });
}
