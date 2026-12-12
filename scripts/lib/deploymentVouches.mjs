// DOES THE DEPLOYMENT VOUCH FOR THIS CHECKOUT? (the audit's R9)
//
// A tool that depends on a switch in the deployed code (seal-teacher-tokens
// depends on SEAL_TEACHER_TOKENS being on in the functions that read tokens)
// cannot trust the switch as THIS checkout has it: a checkout with the switch
// on that was never deployed would seal records the deployed functions cannot
// unseal. So before such a tool writes to a live project, all three hold, or
// it refuses and says what to do first:
//
//   1. this checkout has NOTHING uncommitted, read three ways
//      (readCheckout): `git status --porcelain` is empty; no file is marked
//      assume-unchanged or skip-worktree (`git ls-files -v`: a lower-case
//      tag or S), marks that hide a change from git status; and the tree the
//      working files make (a fresh index built from them, `git write-tree`)
//      is HEAD's tree, so nothing git status was told to skip differs. An
//      uncommitted switch is in no commit, so no deployment can have it,
//      whatever commit HEAD names (the re-attack of 6e60d81b);
//   2. the deployed FUNCTIONS, not Hosting, name exactly this commit: their
//      own platformBuildInfo callable (functions/platformFunctions.js; asked
//      the way scripts/lib/releasePlan.mjs buildInfoRequest asks it, POST
//      {"data": {}}, no credentials) answers gitSha === HEAD. Hosting's
//      mathmaster-build.json is not asked: a Hosting-only deploy would vouch
//      for functions it never changed;
//   3. those functions were deployed from a clean tree (treeClean === true).
//
// Pure apart from the fetch it is handed and the checkout state the caller
// read (readCheckout reads it with git). Against the emulators there is no deployment to ask: the caller does
// not ask (its emulator stand-in is the only way a switch is on there).

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const BUILD_INFO_REGION = 'us-central1';

/**
 * What git says about the checkout at `dir`: { headSha, porcelain, workingTree, headTree, hidden }, each null when
 * git cannot say. `workingTree` is the tree a fresh index built from the working files makes (`git add -A` into a
 * temporary index, so no assume-unchanged or skip-worktree mark of the real index applies); `hidden` the files the
 * real index marks so git status does not look at them.
 */
export const readCheckout = (dir) => {
  const git = (gitArgs, env = {}) => {
    try {
      return execFileSync('git', gitArgs, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, ...env } });
    } catch {
      return null;
    }
  };
  const headSha = git(['rev-parse', 'HEAD'])?.trim() ?? null;
  const headTree = git(['rev-parse', 'HEAD^{tree}'])?.trim() ?? null;
  const porcelain = git(['status', '--porcelain']);
  const listed = git(['ls-files', '-v']);
  const hidden = listed === null ? null : listed.split('\n').filter((line) => /^(?:[a-z]|S) /.test(line)).map((line) => line.slice(2));
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'checkout-tree-'));
  let workingTree = null;
  try {
    const env = { GIT_INDEX_FILE: path.join(scratch, 'index') };
    if (git(['read-tree', 'HEAD'], env) !== null && git(['add', '-A', '.'], env) !== null) workingTree = git(['write-tree'], env)?.trim() ?? null;
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
  return { headSha, porcelain, workingTree, headTree, hidden };
};
export const BUILD_INFO_NAME = 'platformBuildInfo';

/** The URL and request the deployed functions' build info is asked with. */
export const functionsBuildInfoRequest = (project) => ({
  url: `https://${BUILD_INFO_REGION}-${project}.cloudfunctions.net/${BUILD_INFO_NAME}`,
  init: { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: {} }) },
});

/** { vouches, problem, liveSha } for a project, the commit this checkout is at, and its `git status --porcelain`. */
export const deploymentVouches = async ({
  project, headSha, porcelain, workingTree = null, headTree = null, hidden = null, fetchImpl = globalThis.fetch, timeoutMs = 20000,
}) => {
  if (!/^[0-9a-f]{40}$/.test(String(headSha ?? ''))) {
    return { vouches: false, liveSha: null, problem: 'This checkout\'s commit cannot be read (git rev-parse HEAD), so no deployment can vouch for it.' };
  }
  if (typeof porcelain !== 'string') {
    return { vouches: false, liveSha: null, problem: 'This checkout\'s state cannot be read (git status --porcelain), so no deployment can vouch for it.' };
  }
  if (porcelain.trim() !== '') {
    return {
      vouches: false,
      liveSha: null,
      problem: 'This checkout has changes that are not committed (git status --porcelain is not empty). What is uncommitted is in no deployment, the sealing switch included: commit and deploy it, or discard it, then run this again.',
    };
  }
  if (!Array.isArray(hidden)) {
    return { vouches: false, liveSha: null, problem: 'This checkout\'s index cannot be read (git ls-files -v), so no deployment can vouch for it.' };
  }
  if (hidden.length) {
    return {
      vouches: false,
      liveSha: null,
      problem: `git is told not to look at ${hidden.length} file(s) of this checkout (assume-unchanged or skip-worktree), so git status cannot show their changes. Clear the marks (git update-index --no-assume-unchanged / --no-skip-worktree), commit and deploy what differs, then run this again.`,
    };
  }
  if (!/^[0-9a-f]{40}$/.test(String(workingTree ?? '')) || workingTree !== headTree) {
    return {
      vouches: false,
      liveSha: null,
      problem: 'This checkout\'s files do not make the tree of its commit (git write-tree from the working files differs from HEAD^{tree}, or could not be read): something differs that git status does not show. Commit and deploy it, or discard it, then run this again.',
    };
  }
  const { url, init } = functionsBuildInfoRequest(project);
  let body = null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, { ...init, signal: controller.signal });
    if (!response?.ok) return { vouches: false, liveSha: null, problem: `The deployed functions of ${project} could not say which commit they are (${url} answered ${response?.status ?? 'nothing'}), so they cannot vouch for this checkout.` };
    body = await response.json();
  } catch (error) {
    return { vouches: false, liveSha: null, problem: `The deployed functions of ${project} could not say which commit they are (${error?.name === 'AbortError' ? 'timed out' : 'unreachable'}), so they cannot vouch for this checkout.` };
  } finally {
    clearTimeout(timer);
  }
  const result = body && typeof body === 'object' ? body.result : null;
  const liveSha = typeof result?.gitSha === 'string' ? result.gitSha : null;
  if (liveSha !== headSha) {
    return {
      vouches: false,
      liveSha,
      problem: `The deployed functions of ${project} are ${liveSha ? `commit ${liveSha}` : 'a build that names no commit'}, and this checkout is commit ${headSha}. Deploy this commit's functions first (with the switch on and its key bound), then run this from it.`,
    };
  }
  if (result.treeClean !== true) {
    return {
      vouches: false,
      liveSha,
      problem: `The deployed functions of ${project} name this commit but were deployed from a tree with uncommitted changes, so what they run is not this commit. Deploy this commit's functions again from a clean checkout, then run this.`,
    };
  }
  return { vouches: true, liveSha, problem: null };
};
