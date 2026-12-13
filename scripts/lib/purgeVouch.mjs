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

/**
 * The live projects, pinned (the audit's P4, gap 2). --checkout-vouched-by is refused for any of them BEFORE anything is
 * asked: a 404 from one function in one region does not prove a project has no functions, so the network is only the
 * second line. A test holds this list to every project .firebaserc names: an alias added there and not here is red.
 */
export const PINNED_LIVE_PROJECTS = Object.freeze(['mathmaster-aleks']);

/** Every project id a .firebaserc names (its aliases, and the projects its targets are for). Throws if it is not JSON. */
export const projectsNamedInFirebaserc = (text) => {
  const parsed = JSON.parse(text);
  const named = new Set();
  for (const value of Object.values(parsed?.projects ?? {})) if (typeof value === 'string') named.add(value);
  for (const key of Object.keys(parsed?.targets ?? {})) named.add(key);
  return [...named].sort();
};

/** { projects, problem }: the pinned list and every project .firebaserc names; `problem` when that file cannot be read. */
export const knownLiveProjects = (firebasercText) => {
  if (typeof firebasercText !== 'string') return { projects: [...PINNED_LIVE_PROJECTS], problem: '.firebaserc cannot be read, so which projects are live cannot be told: --checkout-vouched-by is refused.' };
  try {
    return { projects: [...new Set([...PINNED_LIVE_PROJECTS, ...projectsNamedInFirebaserc(firebasercText)])].sort(), problem: null };
  } catch {
    return { projects: [...PINNED_LIVE_PROJECTS], problem: '.firebaserc is not JSON, so which projects are live cannot be told: --checkout-vouched-by is refused.' };
  }
};

/**
 * What Google's front end answers, 404, for a function that is not served (measured 2026-12-13 against a project that
 * does not exist; the same for GET and POST). Only this, from the URL asked itself, is "no function there".
 */
export const MISSING_FUNCTION_BODY = '<html><head>\n<meta http-equiv="content-type" content="text/html;charset=utf-8">\n<title>404 Page not found</title>\n</head>\n<body text=#000000 bgcolor=#ffffff>\n<h1>Error: Page not found</h1>\n<h2>The requested URL was not found on this server.</h2>\n<h2></h2>\n</body></html>';

/** { problems, askedProject, recordedInPlan, targetMustHaveNoFunctions }: askedProject null when refused. */
export const vouchPlan = ({ project, checkoutVouchedBy = null, backend, liveProjects = knownLiveProjects(undefined) }) => {
  // The project first, exactly (the audit's P4 nit): "MATHMASTER-ALEKS" or " mathmaster-aleks " is no project id, and would
  // pass a by-name check against the live list.
  if (typeof project !== 'string' || !PROJECT_ID.test(project)) {
    return { problems: ['--project is not a project id: lowercase letters, digits and hyphens, 6 to 30 characters, typed exactly as Firebase shows it.'], askedProject: null, recordedInPlan: null, targetMustHaveNoFunctions: false };
  }
  if (checkoutVouchedBy === null || checkoutVouchedBy === undefined) {
    return { problems: [], askedProject: project, recordedInPlan: null, targetMustHaveNoFunctions: false };
  }
  const problems = [];
  if (!PROJECT_ID.test(checkoutVouchedBy)) problems.push('--checkout-vouched-by is not a project id.');
  else if (checkoutVouchedBy === project) problems.push(`--checkout-vouched-by ${checkoutVouchedBy} is the project this run deletes from. It is only for a copy of another project (a restored scratch copy): a project answers for itself. Leave it out.`);
  else if (backend === 'emulator') problems.push('--checkout-vouched-by means nothing against the emulators: no deployment is asked there. Leave it out.');
  else if (liveProjects?.problem) problems.push(liveProjects.problem);
  else if (!Array.isArray(liveProjects?.projects) || liveProjects.projects.includes(project)) {
    problems.push(`--project ${project} is a live project (.firebaserc, or the list in scripts/lib/purgeVouch.mjs): it answers for itself. --checkout-vouched-by is only for a restored scratch copy; leave it out.`);
  }
  if (problems.length) return { problems, askedProject: null, recordedInPlan: null, targetMustHaveNoFunctions: false };
  return { problems: [], askedProject: checkoutVouchedBy, recordedInPlan: checkoutVouchedBy, targetMustHaveNoFunctions: true };
};

/**
 * { none, problem }: whether `project` serves no build-info function. Only Google's own 404 (MISSING_FUNCTION_BODY) from
 * the URL asked itself is none: a redirect is not followed (redirect: "manual"), and any other answer, or none, refuses.
 * It is the second line only: a live project is refused by name first (vouchPlan).
 */
export const targetHasNoFunctions = async ({ project, fetchImpl = globalThis.fetch, timeoutMs = 20000 }) => {
  const { url, init } = functionsBuildInfoRequest(project);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, { ...init, redirect: 'manual', signal: controller.signal });
    const fromTheUrlAsked = !response?.redirected && (!response?.url || response.url === url);
    const body = response?.status === 404 && fromTheUrlAsked && typeof response.text === 'function' ? await response.text() : null;
    if (body !== null && body.trim() === MISSING_FUNCTION_BODY) return { none: true, problem: null };
    return { none: false, problem: `${url} answered ${response?.status ?? 'something'}${response?.status === 404 ? ', not as a missing function does' : ''}, so ${project} may have functions of its own and would answer for itself. --checkout-vouched-by is only for a copy with no functions; for this project, leave it out.` };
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
