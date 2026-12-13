// WHICH DEPLOYMENT VOUCHES FOR THE PURGE'S CHECKOUT (the audit's purge pass, P4, and the lead's "one pure function").
//
// Before a live --execute, scripts/purge-students.mjs asks deployed functions which commit they run: this checkout must
// be exactly that commit (scripts/lib/deploymentVouches.mjs). Normally the target project answers for itself. A
// restored scratch copy has no functions of its own, so --checkout-vouched-by names the project to ask instead (the
// live one). That flag is a way round the check unless it can only ever serve a copy, so:
//
//   vouchPlan     decides, from the flags and the backend alone: which project is asked, what the plan records, and
//                 whether the target must have NO functions of its own; or why the flags are refused. Pure.
//   liveRunVouch  the live run's whole gate: the checkout must be clean and HEAD; with the flag, the target is asked
//                 first and refused if its functions answer at all ("a project answers for itself"); then the asked
//                 project must vouch. The network and the checkout are handed in, so every branch is tested.
import { deploymentVouches, functionsBuildInfoRequest } from './deploymentVouches.mjs';

const PROJECT_ID = /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/;

/** { problems, askedProject, recordedInPlan, targetMustHaveNoFunctions }: askedProject null when refused. */
export const vouchPlan = ({ project, checkoutVouchedBy = null, backend }) => {
  if (checkoutVouchedBy === null || checkoutVouchedBy === undefined) {
    return { problems: [], askedProject: project, recordedInPlan: null, targetMustHaveNoFunctions: false };
  }
  const problems = [];
  if (!PROJECT_ID.test(checkoutVouchedBy)) problems.push('--checkout-vouched-by is not a project id.');
  else if (checkoutVouchedBy === project) problems.push(`--checkout-vouched-by ${checkoutVouchedBy} is the project this run deletes from. It is only for a copy of another project (a restored scratch copy): a project answers for itself. Leave it out.`);
  else if (backend === 'emulator') problems.push('--checkout-vouched-by means nothing against the emulators: no deployment is asked there. Leave it out.');
  if (problems.length) return { problems, askedProject: null, recordedInPlan: null, targetMustHaveNoFunctions: false };
  return { problems: [], askedProject: checkoutVouchedBy, recordedInPlan: checkoutVouchedBy, targetMustHaveNoFunctions: true };
};

/** { none, problem }: whether `project` has no deployed functions. Only "not found" (404) is none; any answer refuses. */
export const targetHasNoFunctions = async ({ project, fetchImpl = globalThis.fetch, timeoutMs = 20000 }) => {
  const { url, init } = functionsBuildInfoRequest(project);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, { ...init, signal: controller.signal });
    if (response?.status === 404) return { none: true, problem: null };
    return { none: false, problem: `${project} has deployed functions of its own: it answers for itself (${url} answered ${response?.status ?? 'something'}). --checkout-vouched-by is only for a copy with no functions; for this project, leave it out.` };
  } catch (error) {
    return { none: false, problem: `Whether ${project} has functions of its own could not be asked (${error?.name === 'AbortError' ? 'timed out' : 'unreachable'}), so another project cannot vouch for it.` };
  } finally {
    clearTimeout(timer);
  }
};

/**
 * The live run's gate. `vouch` is vouchPlan's answer (one with problems is never run); `checkout` is readCheckout's
 * answer for this checkout. Gives { vouches, problem, askedProject }.
 */
export const liveRunVouch = async ({ vouch, project, checkout, fetchImpl = globalThis.fetch, timeoutMs = 20000 }) => {
  if (!vouch || vouch.problems?.length || !vouch.askedProject) throw new Error('liveRunVouch: a refused vouchPlan is not to be run.');
  const clean = checkout && typeof checkout.porcelain === 'string' && checkout.porcelain.trim() === '';
  if (!clean) {
    // The checkout's own refusal, before anyone is asked (deploymentVouches says why without asking).
    const refused = await deploymentVouches({ project: vouch.askedProject, ...checkout, fetchImpl: async () => { throw new Error('not asked'); } });
    return { vouches: false, problem: refused.problem, askedProject: vouch.askedProject };
  }
  if (vouch.targetMustHaveNoFunctions) {
    const target = await targetHasNoFunctions({ project, fetchImpl, timeoutMs });
    if (!target.none) return { vouches: false, problem: target.problem, askedProject: vouch.askedProject };
  }
  const vouched = await deploymentVouches({ project: vouch.askedProject, ...checkout, fetchImpl, timeoutMs });
  return { vouches: vouched.vouches, problem: vouched.problem, askedProject: vouch.askedProject };
};
