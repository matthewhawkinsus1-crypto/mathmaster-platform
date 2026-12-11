// DOES THE DEPLOYMENT VOUCH FOR THIS CHECKOUT? (the audit's R9)
//
// A tool that depends on a switch in the deployed code (seal-teacher-tokens
// depends on SEAL_TEACHER_TOKENS being on in the functions that read tokens)
// cannot trust the switch as THIS checkout has it: a checkout with the switch
// on that was never deployed would seal records the deployed functions cannot
// unseal. So before such a tool writes to a live project, all three hold, or
// it refuses and says what to do first:
//
//   1. this checkout has NOTHING uncommitted (`git status --porcelain` is
//      empty): an uncommitted switch is in no commit, so no deployment can
//      have it, whatever commit HEAD names;
//   2. the deployed FUNCTIONS, not Hosting, name exactly this commit: their
//      own platformBuildInfo callable (functions/platformFunctions.js; asked
//      the way scripts/lib/releasePlan.mjs buildInfoRequest asks it, POST
//      {"data": {}}, no credentials) answers gitSha === HEAD. Hosting's
//      mathmaster-build.json is not asked: a Hosting-only deploy would vouch
//      for functions it never changed;
//   3. those functions were deployed from a clean tree (treeClean === true).
//
// Pure apart from the fetch it is handed and the porcelain text the caller
// read. Against the emulators there is no deployment to ask: the caller does
// not ask (its emulator stand-in is the only way a switch is on there).

export const BUILD_INFO_REGION = 'us-central1';
export const BUILD_INFO_NAME = 'platformBuildInfo';

/** The URL and request the deployed functions' build info is asked with. */
export const functionsBuildInfoRequest = (project) => ({
  url: `https://${BUILD_INFO_REGION}-${project}.cloudfunctions.net/${BUILD_INFO_NAME}`,
  init: { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: {} }) },
});

/** { vouches, problem, liveSha } for a project, the commit this checkout is at, and its `git status --porcelain`. */
export const deploymentVouches = async ({ project, headSha, porcelain, fetchImpl = globalThis.fetch, timeoutMs = 20000 }) => {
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
