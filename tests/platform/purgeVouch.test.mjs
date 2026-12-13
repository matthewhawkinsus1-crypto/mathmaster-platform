// WHICH DEPLOYMENT VOUCHES FOR THE PURGE'S CHECKOUT (scripts/lib/purgeVouch.mjs; the audit's purge pass, P4).
//
// vouchPlan: from the flags and the backend, which project is asked, what the plan records, and whether the target must
// have no functions of its own. liveRunVouch: the live run's whole gate, with the network and the checkout handed in.
// The audit's case: --project <live> --checkout-vouched-by <staging> was accepted. Now the target is asked too, and a
// target that answers at all refuses: a project answers for itself, so the flag serves only a copy with no functions.
import test from 'node:test';
import assert from 'node:assert/strict';

import { functionsBuildInfoRequest } from '../../scripts/lib/deploymentVouches.mjs';
import { liveRunVouch, targetHasNoFunctions, vouchPlan } from '../../scripts/lib/purgeVouch.mjs';

const HEAD = 'a'.repeat(40);
const CHECKOUT = { headSha: HEAD, porcelain: '', hidden: [], differs: [], unexpectedIgnored: [], untracked: [] };
/** A network where each project's functions answer as given: 'deployed' (this commit), 'none' (404), a status, or 'down'. */
const network = (byProject) => {
  const asked = [];
  const fetchImpl = async (url) => {
    const project = Object.keys(byProject).find((name) => url === functionsBuildInfoRequest(name).url);
    asked.push(project ?? url);
    const answer = byProject[project];
    if (answer === 'down' || answer === undefined) throw new Error('unreachable');
    if (answer === 'none') return { ok: false, status: 404, json: async () => ({}) };
    if (typeof answer === 'number') return { ok: answer >= 200 && answer < 300, status: answer, json: async () => ({ result: { gitSha: HEAD, treeClean: true } }) };
    return { ok: true, status: 200, json: async () => ({ result: { gitSha: HEAD, treeClean: true } }) };
  };
  return { fetchImpl, asked };
};

test('vouchPlan: without the flag the target answers for itself; with it, another project, recorded, and the target must have none', () => {
  assert.deepEqual(vouchPlan({ project: 'live-project-x', backend: 'live' }), { problems: [], askedProject: 'live-project-x', recordedInPlan: null, targetMustHaveNoFunctions: false });
  assert.deepEqual(vouchPlan({ project: 'scratch-copy-x', checkoutVouchedBy: 'live-project-x', backend: 'live' }), { problems: [], askedProject: 'live-project-x', recordedInPlan: 'live-project-x', targetMustHaveNoFunctions: true });
  for (const [flags, expected] of [
    [{ project: 'live-project-x', checkoutVouchedBy: 'live-project-x', backend: 'live' }, /is the project this run deletes from/],
    [{ project: 'scratch-copy-x', checkoutVouchedBy: 'Not A Project', backend: 'live' }, /is not a project id/],
    [{ project: 'demo-x', checkoutVouchedBy: 'live-project-x', backend: 'emulator' }, /means nothing against the emulators/],
  ]) {
    const decided = vouchPlan(flags);
    assert.equal(decided.problems.length, 1, JSON.stringify(flags));
    assert.match(decided.problems[0], expected);
    assert.equal(decided.askedProject, null, 'nothing is asked of anyone');
  }
});

test('targetHasNoFunctions: only a 404 is "none"; any answer, or no answer, refuses', async () => {
  assert.deepEqual(await targetHasNoFunctions({ project: 'scratch-copy-x', fetchImpl: network({ 'scratch-copy-x': 'none' }).fetchImpl }), { none: true, problem: null });
  for (const [answer, expected] of [['deployed', /answers for itself/], [403, /answers for itself/], [500, /answers for itself/], ['down', /could not be asked/]]) {
    const told = await targetHasNoFunctions({ project: 'scratch-copy-x', fetchImpl: network({ 'scratch-copy-x': answer }).fetchImpl }); // eslint-disable-line no-await-in-loop
    assert.equal(told.none, false, String(answer));
    assert.match(told.problem, expected, String(answer));
  }
});

test('the audit\'s P4: --project <live> --checkout-vouched-by <staging>: the target answers, so it is refused, though staging vouches', async () => {
  const { fetchImpl, asked } = network({ 'live-project-x': 'deployed', 'staging-project-x': 'deployed' });
  const verdict = await liveRunVouch({ vouch: vouchPlan({ project: 'live-project-x', checkoutVouchedBy: 'staging-project-x', backend: 'live' }), project: 'live-project-x', checkout: CHECKOUT, fetchImpl });
  assert.equal(verdict.vouches, false);
  assert.match(verdict.problem, /live-project-x has deployed functions of its own: it answers for itself/);
  assert.deepEqual(asked, ['live-project-x'], 'the target is asked first; staging is never asked');
});

test('liveRunVouch: the scratch copy (no functions) vouched for by live; a project vouching for itself; each refusal', async () => {
  const scratch = network({ 'scratch-copy-x': 'none', 'live-project-x': 'deployed' });
  const ok = await liveRunVouch({ vouch: vouchPlan({ project: 'scratch-copy-x', checkoutVouchedBy: 'live-project-x', backend: 'live' }), project: 'scratch-copy-x', checkout: CHECKOUT, fetchImpl: scratch.fetchImpl });
  assert.deepEqual([ok.vouches, ok.askedProject], [true, 'live-project-x']);
  assert.deepEqual(scratch.asked, ['scratch-copy-x', 'live-project-x']);
  const itself = network({ 'live-project-x': 'deployed' });
  const own = await liveRunVouch({ vouch: vouchPlan({ project: 'live-project-x', backend: 'live' }), project: 'live-project-x', checkout: CHECKOUT, fetchImpl: itself.fetchImpl });
  assert.deepEqual([own.vouches, own.askedProject], [true, 'live-project-x']);
  assert.deepEqual(itself.asked, ['live-project-x'], 'no flag: the target alone is asked, for the vouch');
  // The vouching project does not vouch (another commit, or down): refused.
  const down = await liveRunVouch({ vouch: vouchPlan({ project: 'scratch-copy-x', checkoutVouchedBy: 'live-project-x', backend: 'live' }), project: 'scratch-copy-x', checkout: CHECKOUT, fetchImpl: network({ 'scratch-copy-x': 'none', 'live-project-x': 'down' }).fetchImpl });
  assert.equal(down.vouches, false);
  assert.match(down.problem, /could not say which commit they are/);
  // A checkout with something uncommitted: refused before anyone is asked.
  const dirty = network({ 'live-project-x': 'deployed' });
  const unclean = await liveRunVouch({ vouch: vouchPlan({ project: 'live-project-x', backend: 'live' }), project: 'live-project-x', checkout: { ...CHECKOUT, porcelain: ' M x.js\n' }, fetchImpl: dirty.fetchImpl });
  assert.equal(unclean.vouches, false);
  assert.deepEqual(dirty.asked, []);
  // ...with the flag too: not even the target is asked.
  const dirtyCopy = network({ 'scratch-copy-x': 'none', 'live-project-x': 'deployed' });
  const uncleanCopy = await liveRunVouch({ vouch: vouchPlan({ project: 'scratch-copy-x', checkoutVouchedBy: 'live-project-x', backend: 'live' }), project: 'scratch-copy-x', checkout: { ...CHECKOUT, porcelain: '?? new.js\n' }, fetchImpl: dirtyCopy.fetchImpl });
  assert.equal(uncleanCopy.vouches, false);
  assert.match(uncleanCopy.problem, /not committed/);
  assert.deepEqual(dirtyCopy.asked, []);
  // A decision with problems is never run.
  await assert.rejects(liveRunVouch({ vouch: vouchPlan({ project: 'live-project-x', checkoutVouchedBy: 'live-project-x', backend: 'live' }), project: 'live-project-x', checkout: CHECKOUT, fetchImpl: dirty.fetchImpl }), /not to be run/);
});
