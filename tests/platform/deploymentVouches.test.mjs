// THE DEPLOYMENT MUST VOUCH FOR THE CHECKOUT (scripts/lib/deploymentVouches.mjs;
// the audit's R9). seal-teacher-tokens --execute against a live project asks
// the live build manifest which commit is deployed, and refuses unless it is
// exactly this checkout's: a checkout with SEAL_TEACHER_TOKENS on that was
// never deployed would seal what the deployed functions cannot unseal.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { deploymentVouches } from '../../scripts/lib/deploymentVouches.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HEAD = 'a'.repeat(40);
const served = (body, status = 200) => async (url, options) => {
  served.asked = { url, options };
  return { ok: status >= 200 && status < 300, status, json: async () => body };
};

test('the live build names this commit: it vouches', async () => {
  const fetchImpl = served({ gitSha: HEAD, builtAt: '2026-12-11T10:00:00.000Z' });
  assert.deepEqual(await deploymentVouches({ project: 'mathmaster-live', headSha: HEAD, fetchImpl }), { vouches: true, liveSha: HEAD, problem: null });
  assert.match(served.asked.url, /^https:\/\/mathmaster-live\.web\.app\/mathmaster-build\.json\?ts=\d+$/);
  assert.equal(served.asked.options.headers['cache-control'], 'no-cache');
});

test('anything else refuses, and says what to deploy first', async () => {
  const other = 'b'.repeat(40);
  const differs = await deploymentVouches({ project: 'mathmaster-live', headSha: HEAD, fetchImpl: served({ gitSha: other }) });
  assert.equal(differs.vouches, false);
  assert.match(differs.problem, new RegExp(`is commit ${other}, and this checkout is commit ${HEAD}\\. Deploy this commit first`));
  for (const [fetchImpl, expected] of [
    [served({}), /a build that names no commit/],
    [served({ gitSha: HEAD.toUpperCase() }), /Deploy this commit first/],
    [served({ gitSha: HEAD }, 404), /could not be read \(https:\/\/mathmaster-live\.web\.app\/mathmaster-build\.json answered 404\)/],
    [async () => { throw new Error('getaddrinfo ENOTFOUND'); }, /could not be read \(unreachable\)/],
    [async () => { throw Object.assign(new Error('aborted'), { name: 'AbortError' }); }, /could not be read \(timed out\)/],
    [served(null), /a build that names no commit/],
  ]) {
    const answer = await deploymentVouches({ project: 'mathmaster-live', headSha: HEAD, fetchImpl });
    assert.equal(answer.vouches, false);
    assert.match(answer.problem, expected);
  }
  for (const headSha of ['', null, 'abc', HEAD.slice(1)]) {
    const answer = await deploymentVouches({ project: 'mathmaster-live', headSha, fetchImpl: served({ gitSha: headSha }) });
    assert.deepEqual([answer.vouches, /cannot be read \(git rev-parse HEAD\)/.test(answer.problem)], [false, true], String(headSha));
  }
});

test('the seal tool asks before it opens anything, on a live project only, after its switch', () => {
  const source = fs.readFileSync(path.join(repoRoot, 'scripts/seal-teacher-tokens.mjs'), 'utf8');
  const switchAt = source.indexOf('const { on, problem } = sealSwitch();');
  const askAt = source.indexOf('await deploymentVouches({ project, headSha: toolVersion(');
  const openAt = source.indexOf('openDatabase(project)');
  assert.ok(switchAt > 0 && askAt > switchAt && openAt > askAt, 'switch, then the deployment, then the database');
  assert.match(source, /if \(execute && decideBackend\(\{ project, services: \['firestore'\] \}\)\.backend === 'live'\) \{\n\s+const vouched = await deploymentVouches/);
  assert.match(source, /if \(!vouched\.vouches\) \{\n\s+console\.error\('REFUSED\. Nothing was read or written\.'\);\n\s+console\.error\(`  - \$\{vouched\.problem\}`\);\n\s+process\.exit\(1\);/);
});
