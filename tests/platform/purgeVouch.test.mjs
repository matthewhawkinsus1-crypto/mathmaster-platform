// WHICH DEPLOYMENT VOUCHES FOR THE PURGE'S CHECKOUT (scripts/lib/purgeVouch.mjs; the audit's purge pass, P4).
//
// vouchPlan: from the flags and the backend, which project is asked, what the plan records, and whether the target must
// have no functions of its own. liveRunVouch: the live run's whole gate, with the network and the checkout handed in.
// The audit's case: --project <live> --checkout-vouched-by <staging> was accepted. Now the target is asked too, and a
// target that answers at all refuses: a project answers for itself, so the flag serves only a copy with no functions.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { functionsBuildInfoRequest } from '../../scripts/lib/deploymentVouches.mjs';
import {
  knownLiveProjects, liveRunVouch, MISSING_FUNCTION_BODY, PINNED_LIVE_PROJECTS, projectsNamedInFirebaserc, targetHasNoFunctions, vouchPlan,
} from '../../scripts/lib/purgeVouch.mjs';

const HEAD = 'a'.repeat(40);
const CHECKOUT = { headSha: HEAD, porcelain: '', hidden: [], differs: [], unexpectedIgnored: [], untracked: [] };
/** The live projects of these tests: as if .firebaserc named live-project-x (and the pinned list, always). */
const LIVE = knownLiveProjects(JSON.stringify({ projects: { default: 'live-project-x' } }));
/**
 * A network where each project's functions answer as given: 'deployed' (this commit), 'none' (Google's own 404 for a
 * missing function), 'html404' (a 404 with another page), 'redirected404' (that 404, reached by a redirect), a status,
 * or 'down'. Every request's init is kept.
 */
const network = (byProject) => {
  const asked = [];
  const inits = [];
  const fetchImpl = async (url, init) => {
    const project = Object.keys(byProject).find((name) => url === functionsBuildInfoRequest(name).url);
    asked.push(project ?? url);
    inits.push(init);
    const answer = byProject[project];
    if (answer === 'down' || answer === undefined) throw new Error('unreachable');
    const page = (body, extra = {}) => ({ ok: false, status: 404, url, redirected: false, text: async () => body, json: async () => { throw new Error('not JSON'); }, ...extra });
    if (answer === 'none') return page(`\n${MISSING_FUNCTION_BODY}\n`);
    if (answer === 'html404') return page('<html><body>Not here. Try our new site.</body></html>');
    if (answer === 'redirected404') return page(MISSING_FUNCTION_BODY, { redirected: true, url: 'https://elsewhere.example.test/missing' });
    if (typeof answer === 'number') return { ok: answer >= 200 && answer < 300, status: answer, json: async () => ({ result: { gitSha: HEAD, treeClean: true } }) };
    return { ok: true, status: 200, json: async () => ({ result: { gitSha: HEAD, treeClean: true } }) };
  };
  return { fetchImpl, asked, inits };
};

test('vouchPlan: without the flag the target answers for itself; with it, another project, recorded, and the target must have none', () => {
  assert.deepEqual(vouchPlan({ project: 'live-project-x', backend: 'live' }), { problems: [], askedProject: 'live-project-x', recordedInPlan: null, targetMustHaveNoFunctions: false });
  assert.deepEqual(vouchPlan({ project: 'scratch-copy-x', checkoutVouchedBy: 'live-project-x', backend: 'live', liveProjects: LIVE }), { problems: [], askedProject: 'live-project-x', recordedInPlan: 'live-project-x', targetMustHaveNoFunctions: true });
  for (const [flags, expected] of [
    [{ project: 'live-project-x', checkoutVouchedBy: 'live-project-x', backend: 'live', liveProjects: LIVE }, /is the project this run deletes from/],
    [{ project: 'scratch-copy-x', checkoutVouchedBy: 'Not A Project', backend: 'live', liveProjects: LIVE }, /is not a project id/],
    [{ project: 'demo-x', checkoutVouchedBy: 'live-project-x', backend: 'emulator', liveProjects: LIVE }, /means nothing against the emulators/],
  ]) {
    const decided = vouchPlan(flags);
    assert.equal(decided.problems.length, 1, JSON.stringify(flags));
    assert.match(decided.problems[0], expected);
    assert.equal(decided.askedProject, null, 'nothing is asked of anyone');
  }
});

test('targetHasNoFunctions: only Google\'s own 404 for a missing function, from the URL asked, is "none"; redirects are not followed; any other answer, or none, refuses', async () => {
  const missing = network({ 'scratch-copy-x': 'none' });
  assert.deepEqual(await targetHasNoFunctions({ project: 'scratch-copy-x', fetchImpl: missing.fetchImpl }), { none: true, problem: null });
  assert.equal(missing.inits[0].redirect, 'manual', 'a redirect is not followed');
  for (const [answer, expected] of [
    ['deployed', /answered 200, so scratch-copy-x may have functions of its own/],
    [403, /answered 403, so scratch-copy-x may have functions of its own/],
    [500, /answered 500, so scratch-copy-x may have functions of its own/],
    [302, /answered 302, so/],
    ['html404', /answered 404, not as a missing function does, so scratch-copy-x may have functions/],
    ['redirected404', /answered 404, not as a missing function does/],
    ['down', /could not be asked/],
  ]) {
    const told = await targetHasNoFunctions({ project: 'scratch-copy-x', fetchImpl: network({ 'scratch-copy-x': answer }).fetchImpl }); // eslint-disable-line no-await-in-loop
    assert.equal(told.none, false, String(answer));
    assert.match(told.problem, expected, String(answer));
  }
});

test('the audit\'s P4: --project <live> --checkout-vouched-by <staging> is refused by name, before anything is asked; an unlisted target that answers is refused by the network', async () => {
  // Gap 2: the live project is refused whatever its functions answer (a 404 there proves nothing about the project).
  const byName = vouchPlan({ project: 'live-project-x', checkoutVouchedBy: 'staging-project-x', backend: 'live', liveProjects: LIVE });
  assert.equal(byName.askedProject, null);
  assert.match(byName.problems[0], /--project live-project-x is a live project \(\.firebaserc, or the list in scripts\/lib\/purgeVouch\.mjs\): it answers for itself/);
  assert.ok(vouchPlan({ project: 'mathmaster-aleks', checkoutVouchedBy: 'staging-project-x', backend: 'live', liveProjects: knownLiveProjects('{}') }).problems.length, 'the pinned list holds with an empty .firebaserc');
  // .firebaserc unreadable or not JSON: the flag is refused (which projects are live cannot be told); left out, nothing changes.
  for (const text of [undefined, 'not json']) {
    assert.match(vouchPlan({ project: 'scratch-copy-x', checkoutVouchedBy: 'live-project-x', backend: 'live', liveProjects: knownLiveProjects(text) }).problems[0], /\.firebaserc (cannot be read|is not JSON)/);
    assert.deepEqual(vouchPlan({ project: 'scratch-copy-x', backend: 'live', liveProjects: knownLiveProjects(text) }).problems, []);
  }
  assert.match(vouchPlan({ project: 'scratch-copy-x', checkoutVouchedBy: 'live-project-x', backend: 'live' }).problems[0], /cannot be read/, 'no list handed in: refused');
  // The second line: a target not known to be live that answers is refused, and the vouching project is never asked.
  const { fetchImpl, asked } = network({ 'unlisted-copy-x': 'deployed', 'staging-project-x': 'deployed' });
  const verdict = await liveRunVouch({ vouch: vouchPlan({ project: 'unlisted-copy-x', checkoutVouchedBy: 'staging-project-x', backend: 'live', liveProjects: LIVE }), project: 'unlisted-copy-x', checkout: CHECKOUT, fetchImpl });
  assert.equal(verdict.vouches, false);
  assert.match(verdict.problem, /answered 200, so unlisted-copy-x may have functions of its own and would answer for itself/);
  assert.deepEqual(asked, ['unlisted-copy-x'], 'the target is asked first; staging is never asked');
});

test('the pinned live list holds every project .firebaserc names: an alias added there and not to the list is red; the production id is refused', () => {
  const named = projectsNamedInFirebaserc(fs.readFileSync(new URL('../../.firebaserc', import.meta.url), 'utf8'));
  assert.ok(named.length > 0, '.firebaserc names a project');
  assert.deepEqual(named.filter((id) => !PINNED_LIVE_PROJECTS.includes(id)), [], 'add every .firebaserc project to PINNED_LIVE_PROJECTS');
  assert.deepEqual(projectsNamedInFirebaserc(JSON.stringify({ projects: { default: 'a-live-one', staging: 'b-live-two' }, targets: { 'c-live-three': {} } })), ['a-live-one', 'b-live-two', 'c-live-three']);
  for (const id of named) {
    assert.ok(vouchPlan({ project: id, checkoutVouchedBy: 'some-other-project', backend: 'live', liveProjects: knownLiveProjects(JSON.stringify({})) }).problems.length, `${id} refused by the pinned list alone`);
  }
});

test('liveRunVouch: the scratch copy (no functions) vouched for by live; a project vouching for itself; each refusal', async () => {
  const scratch = network({ 'scratch-copy-x': 'none', 'live-project-x': 'deployed' });
  const ok = await liveRunVouch({ vouch: vouchPlan({ project: 'scratch-copy-x', checkoutVouchedBy: 'live-project-x', backend: 'live', liveProjects: LIVE }), project: 'scratch-copy-x', checkout: CHECKOUT, fetchImpl: scratch.fetchImpl });
  assert.deepEqual([ok.vouches, ok.askedProject], [true, 'live-project-x']);
  assert.deepEqual(scratch.asked, ['scratch-copy-x', 'live-project-x']);
  const itself = network({ 'live-project-x': 'deployed' });
  const own = await liveRunVouch({ vouch: vouchPlan({ project: 'live-project-x', backend: 'live' }), project: 'live-project-x', checkout: CHECKOUT, fetchImpl: itself.fetchImpl });
  assert.deepEqual([own.vouches, own.askedProject], [true, 'live-project-x']);
  assert.deepEqual(itself.asked, ['live-project-x'], 'no flag: the target alone is asked, for the vouch');
  // The vouching project does not vouch (another commit, or down): refused.
  const down = await liveRunVouch({ vouch: vouchPlan({ project: 'scratch-copy-x', checkoutVouchedBy: 'live-project-x', backend: 'live', liveProjects: LIVE }), project: 'scratch-copy-x', checkout: CHECKOUT, fetchImpl: network({ 'scratch-copy-x': 'none', 'live-project-x': 'down' }).fetchImpl });
  assert.equal(down.vouches, false);
  assert.match(down.problem, /could not say which commit they are/);
  // A checkout with something uncommitted: refused before anyone is asked.
  const dirty = network({ 'live-project-x': 'deployed' });
  const unclean = await liveRunVouch({ vouch: vouchPlan({ project: 'live-project-x', backend: 'live' }), project: 'live-project-x', checkout: { ...CHECKOUT, porcelain: ' M x.js\n' }, fetchImpl: dirty.fetchImpl });
  assert.equal(unclean.vouches, false);
  assert.deepEqual(dirty.asked, []);
  // ...with the flag too: not even the target is asked.
  const dirtyCopy = network({ 'scratch-copy-x': 'none', 'live-project-x': 'deployed' });
  const uncleanCopy = await liveRunVouch({ vouch: vouchPlan({ project: 'scratch-copy-x', checkoutVouchedBy: 'live-project-x', backend: 'live', liveProjects: LIVE }), project: 'scratch-copy-x', checkout: { ...CHECKOUT, porcelain: '?? new.js\n' }, fetchImpl: dirtyCopy.fetchImpl });
  assert.equal(uncleanCopy.vouches, false);
  assert.match(uncleanCopy.problem, /not committed/);
  assert.deepEqual(dirtyCopy.asked, []);
  // A decision with problems is never run.
  await assert.rejects(liveRunVouch({ vouch: vouchPlan({ project: 'live-project-x', checkoutVouchedBy: 'live-project-x', backend: 'live', liveProjects: LIVE }), project: 'live-project-x', checkout: CHECKOUT, fetchImpl: dirty.fetchImpl }), /not to be run/);
});

test('the audit\'s P4 nit: --project must be a project id, exactly, before any name check', () => {
  for (const project of ['MATHMASTER-ALEKS', ' mathmaster-aleks ', 'mathmaster-aleks\n', 'Live-Project-X', 'x', '', null]) {
    for (const checkoutVouchedBy of [null, 'staging-project-x']) {
      const decided = vouchPlan({ project, checkoutVouchedBy, backend: 'live', liveProjects: LIVE });
      assert.equal(decided.askedProject, null, JSON.stringify({ project, checkoutVouchedBy }));
      assert.deepEqual(decided.problems, ['--project is not a project id: lowercase letters, digits and hyphens, 6 to 30 characters, typed exactly as Firebase shows it.']);
    }
  }
  assert.deepEqual(vouchPlan({ project: 'mathmaster-aleks', checkoutVouchedBy: 'staging-project-x', backend: 'live', liveProjects: LIVE }).problems.length, 1, 'the exact live id: refused by name');
});
