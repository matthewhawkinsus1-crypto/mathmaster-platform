// DOES THE DEPLOYMENT VOUCH FOR THIS CHECKOUT? (the audit's R9)
//
// A tool that depends on a switch in the deployed code (seal-teacher-tokens
// depends on SEAL_TEACHER_TOKENS being on in the functions that read tokens)
// cannot trust the switch as THIS checkout has it: a checkout with the switch
// on that was never deployed would seal records the deployed functions cannot
// unseal. So before such a tool writes to a live project, the live site's
// build manifest (https://<project>.web.app/mathmaster-build.json, served
// no-cache, written by every release; read the same way as
// functions/accountsFunctions.js liveHostingBuild and
// scripts/release-firebase.mjs) must name exactly the commit this checkout is
// at. Anything else, or a manifest that cannot be read, is a refusal that says
// what to deploy first.
//
// Pure apart from the fetch it is handed. Against the emulators there is no
// deployment to ask: the caller does not ask (its emulator stand-in is the
// only way a switch is on there).

/** { vouches, problem, liveSha } for a project and the commit this checkout is at. */
export const deploymentVouches = async ({ project, headSha, fetchImpl = globalThis.fetch, timeoutMs = 5000 }) => {
  const url = `https://${project}.web.app/mathmaster-build.json?ts=${Date.now()}`;
  if (!/^[0-9a-f]{40}$/.test(String(headSha ?? ''))) {
    return { vouches: false, liveSha: null, problem: 'This checkout\'s commit cannot be read (git rev-parse HEAD), so no deployment can vouch for it.' };
  }
  let manifest = null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, { signal: controller.signal, headers: { 'cache-control': 'no-cache' } });
    if (!response?.ok) return { vouches: false, liveSha: null, problem: `The live build of ${project} could not be read (${url.split('?')[0]} answered ${response?.status ?? 'nothing'}), so it cannot vouch that this checkout is what is deployed.` };
    manifest = await response.json();
  } catch (error) {
    return { vouches: false, liveSha: null, problem: `The live build of ${project} could not be read (${error?.name === 'AbortError' ? 'timed out' : 'unreachable'}), so it cannot vouch that this checkout is what is deployed.` };
  } finally {
    clearTimeout(timer);
  }
  const liveSha = typeof manifest?.gitSha === 'string' ? manifest.gitSha : null;
  if (liveSha !== headSha) {
    return {
      vouches: false,
      liveSha,
      problem: `The live build of ${project} is ${liveSha ? `commit ${liveSha}` : 'a build that names no commit'}, and this checkout is commit ${headSha}. Deploy this commit first (the release, functions and hosting together, with the switch on and its key bound), then run this from it.`,
    };
  }
  return { vouches: true, liveSha, problem: null };
};
