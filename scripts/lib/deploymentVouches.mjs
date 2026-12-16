// DOES THE DEPLOYMENT VOUCH FOR THIS CHECKOUT? (the audit's R9)
//
// A tool that depends on a switch in the deployed code (seal-teacher-tokens
// depends on SEAL_TEACHER_TOKENS being on in the functions that read tokens)
// cannot trust the switch as THIS checkout has it: a checkout with the switch
// on that was never deployed would seal records the deployed functions cannot
// unseal. So before such a tool writes to a live project, all three hold, or
// it refuses and says what to do first:
//
//   1. this checkout has NOTHING uncommitted, read by readCheckout with
//      every GIT_* variable of the environment dropped (no GIT_DIR, no
//      GIT_WORK_TREE, no GIT_INDEX_FILE steering it elsewhere) and replace
//      objects off (GIT_NO_REPLACE_OBJECTS=1: no `git replace` standing a
//      matching tree in for HEAD's):
//        - `git status --porcelain` is empty, asked to show every untracked
//          file (status.showUntrackedFiles=all, whatever the checkout's own
//          config says), and `git ls-files -o --exclude-standard` lists no
//          untracked file (the fourth pass on 393ab921, N5);
//        - no file is marked assume-unchanged or skip-worktree (`git
//          ls-files -v`: a lower-case tag or S), marks that hide a change
//          from git status;
//        - every tracked file's BYTES, hashed with no filters (`git
//          hash-object --no-filters`; a clean filter cannot make a changed
//          file look like HEAD's), are HEAD's blob for that path (`git
//          ls-tree -r HEAD`), and the two lists name the same files;
//        - nothing ignored is there but the exact places this repository's
//          own .gitignore files expect (IGNORED_PLACES: node_modules, the
//          synced vendor folders, build output, logs) and the deployment's
//          env files (DEPLOYMENT_ENV_FILE: functions/.env and
//          functions/.env.<project id>, which docs/google-classroom-multi-
//          course-setup.md requires in a deployment checkout), so no module
//          planted beside the code under an ignored name can be loaded. An
//          env file is not a module: nothing loads it but firebase deploy,
//          which sends its values to the functions it deploys. No switch
//          this check stands for is in one (SEAL_TEACHER_TOKENS is a line of
//          functions/lib/classroom.js). This check does not, and cannot,
//          vouch for env values: the deployed functions name a commit, and
//          env values are in no commit.
//      An uncommitted switch is in no commit, so no deployment can have it,
//      whatever commit HEAD names (the re-attacks of 6e60d81b and 1afd2ede);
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

export const BUILD_INFO_REGION = 'us-central1';

/** The ignored paths this repository's own .gitignore files produce, as `git ls-files -o -i --directory` names them. */
export const IGNORED_PLACES = Object.freeze([
  '.firebase/', '.playwright-mcp/', 'dist/', 'dist-harness/', 'firebase-debug.log', 'firestore-debug.log', 'ui-debug.log',
  'functions-path-admin/deploy-provenance.json', 'functions-path-admin/node_modules/', 'functions-path-admin/release/coursePathReleaseV2.documents.json',
  'functions-path-admin/vendor/', 'functions/deploy-provenance.json', 'functions/node_modules/', 'functions/vendor/', 'node_modules/',
  'release-reports/', 'tests/browser/artifacts/',
]);

/**
 * The deployment's env files, as git names them: functions/.env, and functions/.env.<project id> (a Firebase project
 * id: 6 to 30 lower-case letters, digits and hyphens, starting with a letter, not ending with a hyphen). Nothing
 * broader: not .env.local (the emulators'), not a name with a further dot (.env.x.js is a module), not another folder.
 */
export const DEPLOYMENT_ENV_FILE = /^functions\/\.env(?:\.[a-z][a-z0-9-]{4,28}[a-z0-9])?$/;

/**
 * Whether git's name for an ignored path is one of IGNORED_PLACES, or a deployment env file. A node_modules that is a symbolic link (an
 * install shared between checkouts) is a file to git, named with no trailing slash: it is the same place (the
 * fourth pass on 393ab921, N7). Only node_modules places are read so.
 */
const isAnIgnoredPlace = (place) => IGNORED_PLACES.includes(place) || DEPLOYMENT_ENV_FILE.test(place) || (/(?:^|\/)node_modules$/.test(place) && IGNORED_PLACES.includes(`${place}/`));

/** The environment git is run with: none of the caller's GIT_* variables, replace objects off, and what is asked. */
const gitEnvironment = (extra = {}) => ({
  ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_'))),
  GIT_NO_REPLACE_OBJECTS: '1',
  ...extra,
});

/**
 * What git says about the checkout at `dir`: { headSha, porcelain, hidden, differs, unexpectedIgnored, untracked }, each null
 * when git cannot say. `hidden`: files the index marks so git status does not look at them. `differs`: tracked
 * files whose bytes are not HEAD's blob, and files in one list and not the other. `unexpectedIgnored`: ignored paths
 * that are not IGNORED_PLACES. `untracked`: every untracked file that is not ignored. git status is asked to show every
 * untracked file (status.showUntrackedFiles=all), whatever the checkout's own config says.
 */
export const readCheckout = (dir) => {
  const git = (gitArgs, input = undefined) => {
    try {
      return execFileSync('git', ['-c', 'core.fsmonitor=false', '-c', 'core.untrackedCache=false', '-c', 'status.showUntrackedFiles=all', ...gitArgs], {
        cwd: dir, encoding: 'utf8', input, stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'ignore'], env: gitEnvironment(), maxBuffer: 256 * 1024 * 1024,
      });
    } catch {
      return null;
    }
  };
  const headSha = git(['rev-parse', 'HEAD'])?.trim() ?? null;
  const porcelain = git(['status', '--porcelain']);
  const listed = git(['ls-files', '-v']);
  const hidden = listed === null ? null : listed.split('\n').filter((line) => /^(?:[a-z]|S) /.test(line)).map((line) => line.slice(2));
  let differs = null;
  const tracked = git(['ls-files', '-z']);
  const tree = git(['ls-tree', '-r', '-z', 'HEAD']);
  if (tracked !== null && tree !== null) {
    const paths = tracked.split('\0').filter(Boolean);
    const trackedSet = new Set(paths);
    const inHead = new Map(tree.split('\0').filter(Boolean).map((entry) => {
      const [meta, file] = [entry.slice(0, entry.indexOf('\t')), entry.slice(entry.indexOf('\t') + 1)];
      return [file, meta.split(' ')[2]];
    }));
    const hashed = paths.some((file) => file.includes('\n')) ? null : git(['hash-object', '--no-filters', '--stdin-paths'], paths.length ? `${paths.join('\n')}\n` : '');
    if (hashed !== null) {
      const shas = hashed.split('\n').filter(Boolean);
      differs = shas.length === paths.length
        ? [...paths.filter((file, index) => inHead.get(file) !== shas[index]), ...[...inHead.keys()].filter((file) => !trackedSet.has(file))]
        : null;
    }
  }
  const ignored = git(['ls-files', '-o', '-i', '--exclude-standard', '--directory', '-z']);
  const unexpectedIgnored = ignored === null ? null : ignored.split('\0').filter(Boolean).filter((place) => !isAnIgnoredPlace(place));
  // Every untracked file, listed whatever the checkout's config tells git status to show (the fourth pass, N5).
  const others = git(['ls-files', '-o', '--exclude-standard', '-z']);
  const untracked = others === null ? null : others.split('\0').filter(Boolean);
  return { headSha, porcelain, hidden, differs, unexpectedIgnored, untracked };
};
export const BUILD_INFO_NAME = 'platformBuildInfo';

/** The URL and request the deployed functions' build info is asked with. */
export const functionsBuildInfoRequest = (project) => ({
  url: `https://${BUILD_INFO_REGION}-${project}.cloudfunctions.net/${BUILD_INFO_NAME}`,
  init: { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: {} }) },
});

/** { vouches, problem, liveSha } for a project, the commit this checkout is at, and its `git status --porcelain`. */
export const deploymentVouches = async ({
  project, headSha, porcelain, hidden = null, differs = null, unexpectedIgnored = null, untracked = null, fetchImpl = globalThis.fetch, timeoutMs = 20000,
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
  if (!Array.isArray(differs) || differs.length) {
    return {
      vouches: false,
      liveSha: null,
      problem: Array.isArray(differs)
        ? `${differs.length} file(s) of this checkout are not, byte for byte, its commit's (git hash-object --no-filters against git ls-tree HEAD): something differs that git status does not show. Commit and deploy it, or discard it, then run this again.`
        : 'This checkout\'s files could not be compared with its commit\'s (git hash-object --no-filters, git ls-tree HEAD), so no deployment can vouch for it.',
    };
  }
  if (!Array.isArray(unexpectedIgnored) || unexpectedIgnored.length) {
    return {
      vouches: false,
      liveSha: null,
      problem: Array.isArray(unexpectedIgnored)
        ? `This checkout holds ${unexpectedIgnored.length} ignored path(s) that its .gitignore files do not expect (${unexpectedIgnored.slice(0, 5).join(', ')}${unexpectedIgnored.length > 5 ? ', ...' : ''}): code there is in no commit, but could be loaded. Remove them, then run this again.`
        : 'This checkout\'s ignored files could not be listed (git ls-files -o -i), so no deployment can vouch for it.',
    };
  }
  if (!Array.isArray(untracked) || untracked.length) {
    return {
      vouches: false,
      liveSha: null,
      problem: Array.isArray(untracked)
        ? `This checkout holds ${untracked.length} untracked file(s) (${untracked.slice(0, 5).join(', ')}${untracked.length > 5 ? ', ...' : ''}): code there is in no commit, but could be loaded. Commit and deploy them, or remove them, then run this again.`
        : 'This checkout\'s untracked files could not be listed (git ls-files -o), so no deployment can vouch for it.',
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
