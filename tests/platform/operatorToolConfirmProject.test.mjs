// EVERY WRITE TYPES THE PROJECT TWICE (operator tools safety audit, finding
// 12): --execute is refused, before anything opens, without --confirm-project
// or with one that is not the same project. No database: refused first.
// (The undo reads its run's directory first; its own emulator suite proves
// its --confirm-project.)

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.endsWith('EMULATOR_HOST')));
const out = path.join(os.tmpdir(), 'confirm-project-never-written');

const WRITES = {
  'backfill-district.mjs': ['--execute', '--project', 'demo-x', '--district', 'd', '--collection', 'grades', '--operator', 'O', '--out', out, '--i-understand-this-writes'],
  'backfill-district-claims.mjs': ['--execute', '--project', 'demo-x', '--district', 'd', '--operator', 'O', '--out', out, '--i-understand-this-writes'],
  'mark-district-ended.mjs': ['--project', 'demo-x', '--district', 'd', '--ended-at', '2026-10-30', '--execute', '--plan', 'p', '--operator', 'O', '--out', out, '--i-understand-this-writes'],
  'copy-district-settings.mjs': ['--execute', '--project', 'demo-x', '--district', 'd', '--plan', 'p', '--operator', 'O', '--out', out],
  'write-district-record.mjs': ['--execute', '--project', 'demo-x', '--plan', 'p'],
  'set-district-messaging-switches.mjs': ['--execute', '--project', 'demo-x', '--district', 'd', '--family-messaging', 'off', '--operator-email', 'o@x.org', '--plan', 'p', '--operator', 'O', '--out', out, '--i-understand-this-writes'],
  'write-demo-people.mjs': ['--execute', '--project', 'demo-x', '--input', out, '--operator-email', 'o@x.org', '--readiness', out, '--out', out, '--plan', 'p', '--operator', 'O', '--confirm', 'c'],
  'undo-demo-people.mjs': ['--execute', '--project', 'demo-x', '--run', out, '--plan', 'p', '--operator-email', 'o@x.org', '--operator', 'O', '--confirm', 'c', '--out', out],
  'clean-up-readiness-records.mjs': ['--execute', '--line', '19', '--project', 'demo-x', '--district', 'd', '--count', '1', '--plan', '0123456789abcdef', '--operator', 'O', '--i-understand-this-writes', '--out', out],
  'undo-readiness-clean-up.mjs': ['--execute', '--from', 'no-such-run', '--project', 'demo-x', '--count', '1', '--plan', '0123456789abcdef', '--operator', 'O', '--i-understand-this-writes', '--out', out],
  'rewrite-record-readers.mjs': ['--project', 'demo-x', '--execute', '--plan', 'p', '--operator', 'O', '--out', out, '--i-understand-this-rewrites-readers'],
  'seal-teacher-tokens.mjs': ['--project', 'demo-x', '--key-id', 'k', '--operator', 'O', '--out', out, '--execute', '--i-understand-this-rewrites-tokens'],
};

test('--execute without --confirm-project, or with another project, is refused before anything opens', () => {
  for (const [tool, args] of Object.entries(WRITES)) {
    for (const confirm of [[], ['--confirm-project', 'demo-y'], ['--confirm-project', 'Demo-X']]) {
      const run = spawnSync(process.execPath, [`scripts/${tool}`, ...args, ...confirm], { cwd: repoRoot, encoding: 'utf8', env: { ...env, TEACHER_TOKEN_SEALING_KEY: 'x' } });
      assert.notEqual(run.status, 0, `${tool} ${confirm.join(' ')}`);
      assert.match(run.stderr, /--confirm-project <project-id>, the same project typed a second time|--confirm-project must repeat --project exactly|--confirm-project/, `${tool} ${confirm.join(' ')}\n${run.stderr}`);
      assert.ok(run.stderr.split('\n').some((line) => /confirm-project/.test(line)), `${tool}: the refusal names --confirm-project`);
      assert.doesNotMatch(run.stdout + run.stderr, /^Backend: /m, `${tool}: nothing was opened`);
    }
  }
});
