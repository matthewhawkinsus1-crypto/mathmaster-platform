// THE MEASURING SCRIPTS THAT START GROUP 3 (docs/handoffs/lanes/answer-keys-design/measure/): they count what they
// say, sum up truly, and start nothing without a demo- project and emulators on this computer. The browser runs
// themselves are not here: they need the emulators and a build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { realItems } from '../../scripts/lib/gradingParityAudit/realItems.mjs';
import { spread } from '../../docs/handoffs/lanes/answer-keys-design/measure/stats.mjs';

const MEASURE = fileURLToPath(new URL('../../docs/handoffs/lanes/answer-keys-design/measure/', import.meta.url));
const run = (script, args = [], env = {}) => spawnSync(process.execPath, [path.join(MEASURE, script), ...args], { encoding: 'utf8', env: { ...process.env, RIG: '', ...env } });
const temporary = (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'answer-check-measure-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return directory;
};

test('the spread: median of an odd and an even list, the 5% and 95% marks, best and worst, whatever the order', () => {
  assert.deepEqual(spread([30, 10, 20]), { count: 3, medianMs: 20, p5Ms: 10, p95Ms: 30, bestMs: 10, worstMs: 30 });
  assert.equal(spread([10, 40, 20, 30]).medianMs, 25);
  const hundred = spread(Array.from({ length: 100 }, (_, index) => 100 - index));
  assert.deepEqual([hundred.p5Ms, hundred.p95Ms, hundred.bestMs, hundred.worstMs], [5, 95, 1, 100]);
  assert.equal(spread([]).count, 0);
});

test('the counts: both file sets, their kinds adding up, and the server able to mark every version tried', () => {
  const result = run('counts.mjs', ['2']);
  assert.equal(result.status, 0, result.stderr);
  const { sets } = JSON.parse(result.stdout);
  assert.deepEqual(sets.map((set) => set.folder), ['teacher-import-jsons', 'docs/assignments']);
  for (const set of sets) {
    assert.equal(set.filesThatDidNotCompile, 0, set.folder);
    for (const role of ['dol', 'quiz']) {
      const tally = set[role];
      assert.equal(Object.values(tally.byKind).reduce((sum, count) => sum + count, 0), tally.questions, `${set.folder} ${role}`);
      assert.equal(tally.versionsTried, tally.questions + tally.builtPerStudent, 'two made-up students for each question built per student');
      assert.equal(tally.versionsServerCanMark, tally.versionsTried, `${set.folder} ${role}`);
    }
    assert.ok(set.dol.questions > 0 && set.dol.lessons <= set.files, set.folder);
  }
  // The parity audit reads the same lessons by its own way (scripts/lib/gradingParityAudit/realItems.mjs): no kind and no lesson is left out.
  const exitTicket = realItems({ seats: 1 }).items.filter((item) => item.question.activityRole === 'dol' || item.section === 'dol');
  assert.equal(sets[0].dol.questions, new Set(exitTicket.map((item) => `${item.lesson}#${item.questionId}`)).size);
  assert.equal(sets[0].dol.lessons, new Set(exitTicket.map((item) => item.lesson)).size);
});

test('a first press after a start is told apart from the rest, and the label is on the results', (t) => {
  const directory = temporary(t);
  const file = (name, value) => { const full = path.join(directory, name); fs.writeFileSync(full, JSON.stringify(value)); return full; };
  const press = (n, ms) => ({ n, kind: n % 2 ? 'typed' : 'choice', ms, serverMs: ms / 2, accepted: n !== 3, gradedBy: 'server' });
  const out = path.join(directory, 'out.json');
  const result = run('collect.mjs', [out, file('counts.json', {}), file('server.json', {}), file('offline.json', { role: 'quiz' }), '--',
    file('run-first.json', { role: 'dol', student: 'a', presses: [press(1, 2000), press(2, 100), press(3, 200)], missed: [], recordedByServer: 3 }),
    file('run-second.json', { role: 'dol', student: 'b', presses: [press(1, 300)], missed: [{ n: 2, why: 'made up' }], recordedByServer: 1 })]);
  assert.equal(result.status, 0, result.stderr);
  const results = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.match(results.label, /not slice 1a and give no classroom figure/);
  const { exitTicket } = results.pressOnEmulators;
  assert.deepEqual(exitTicket.firstPressAfterAStartMs, [2000]);
  assert.equal(exitTicket.warm.pressToReply.count, 3);
  assert.equal(exitTicket.warm.pressToReply.medianMs, 200);
  assert.equal(exitTicket.warm.pressToReply.worstMs, 300);
  assert.equal(exitTicket.presses, 4);
  assert.equal(exitTicket.acceptedAndMarkedByServer, 3, 'a press the server did not accept is not counted as marked');
  assert.equal(exitTicket.missed.length, 1);
});

test('the browser runs refuse to start with no rig named, with no emulators, or on a project that is not a demo- one', (t) => {
  for (const script of ['pressTime.mjs', 'offlineToday.mjs']) {
    const noRig = run(script);
    assert.equal(noRig.status, 2, script);
    assert.match(noRig.stderr, /RIG=.*Nothing was read or written/);
  }
  // fetch answers as told, so neither case depends on, or touches, an emulator someone has running here.
  const directory = temporary(t);
  fs.writeFileSync(path.join(directory, 'seed.mjs'), "export const PROJECT = 'made-up-live-project';\nexport const seed = () => { console.log('SEEDED'); };\n");
  const withFetch = (answers) => {
    const preload = path.join(directory, `fetch-${answers}.mjs`);
    fs.writeFileSync(preload, `globalThis.fetch = async () => { if (!${answers}) throw new Error('refused'); return new Response(''); };\n`);
    return run('pressTime.mjs', ['dol'], { RIG: directory, NODE_OPTIONS: `--import=${preload}` });
  };
  const none = withFetch(false);
  assert.equal(none.status, 2);
  assert.match(none.stderr, /No emulator on 127\.0\.0\.1.*Nothing was read or written/);
  const live = withFetch(true);
  assert.equal(live.status, 2);
  assert.match(live.stderr, /not a demo- project.*Nothing was read or written/);
  assert.ok(!`${none.stdout}${live.stdout}`.includes('SEEDED'));
});
