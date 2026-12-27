/*
 * THE RELEASE THAT TURNS claimRequired ON IS REFUSED WITHOUT THE DISTRICT'S READINESS REPORT
 * (scripts/release-firebase.mjs, before its first deploy).
 *
 * With claimRequired on, a caller whose sign-in and own record name no district is refused. The root
 * administrator, and every teacher, is then let in only by a staff record that carries their district
 * (readiness lines 23 and 24, scripts/lib/districtReadiness.mjs), and every PIN sign-in only with
 * requestDistrictFromAccount on (line 21). The readiness tool already says NOT READY for each. Nothing made
 * an operator run it: the release tool shipped whatever the checkout held. This is that check.
 *
 * Asked for one release only: the one whose checkout has claimRequired on, that ships functions, while the
 * commit the deployed functions run has it off or is not known here. With claimRequired off in the checkout
 * nothing is asked, of the operator or of the deployed functions, and the release tool does what it did
 * before. Once the functions are known to run a commit with it on, no later release is asked.
 *
 * PURE: no file, no network, no clock but the one handed in. The release tool asks the functions their
 * commit (platformBuildInfo), reads the two sources by git, and the report from the file the operator names
 * (--readiness <file>).
 *
 * platformBuildInfo answers for itself. It ships with every functions release, so it is the newest commit
 * any function was released from; a release that stopped part-way can leave other functions on an older one.
 * Then this reads "on" while some function is still off, and that function's later release is not asked.
 * The report it would have asked for was required to start the release that stopped.
 *
 * WHAT IT CANNOT SEE, so it stays a step for a person (the readiness tool says the same on line 24): an
 * address the deployed functions let in with no staff record and no label, INITIAL_TEACHER_EMAILS, and the
 * root administrator before a first sign-in.
 */

/** The switches' file, as the release tool reads it at each commit. */
export const TENANCY_SOURCE_FILE = 'functions/shared/districtTenancy.mjs';
/** The readiness report's own mark (scripts/lib/districtReadiness.mjs READINESS_REPORT_KIND; held equal by a test). */
export const READINESS_REPORT_KIND = 'mathmaster-district-readiness-report';
/** A report older than this is refused: a day. */
export const READINESS_MAX_AGE_MS = 24 * 60 * 60 * 1000;
/** A report dated later than the release's clock by more than this is refused. */
export const READINESS_MAX_AHEAD_MS = 5 * 60 * 1000;
/** The lines the release is judged on, and the statuses each may carry. */
export const REQUIRED_LINES = Object.freeze([
  Object.freeze({ number: 21, allowed: Object.freeze(['ready']) }),
  // Line 23 is NOTED, not judged, when the root administrator's record names another sound, active district:
  // their sign-in is that district's to judge, and here they have no standing access (decision Q4).
  Object.freeze({ number: 23, allowed: Object.freeze(['ready', 'noted']) }),
  Object.freeze({ number: 24, allowed: Object.freeze(['ready']) }),
]);

/** claimRequired as one commit's switches file has it: true, false, or null when the file does not say. */
export const claimRequiredIn = (source) => {
  const found = [...String(source ?? '').matchAll(/^[ \t]*claimRequired:[ \t]*(true|false)[ \t]*,/gm)];
  return found.length === 1 ? found[0][1] === 'true' : null;
};

/**
 * Whether the question arises at all: the release ships functions and this checkout has claimRequired on.
 * Only then does the release tool ask the deployed functions which commit they run. A checkout whose file
 * does not say is not asked (it has no such switch to turn on).
 */
export const readinessInQuestion = ({ headSource, shipsFunctions }) => shipsFunctions === true
  && claimRequiredIn(headSource) === true;

/**
 * The commit the deployed functions say they run, from platformBuildInfo's answer as the release tool's
 * callBuildInfo resolves it ({ reachable, status, body }); null unless they answered, named a whole commit
 * id, and were deployed from a clean tree (a dirty tree may run switches its commit does not have).
 */
export const functionsCommitFrom = (answer) => {
  if (!answer || answer.reachable !== true || !(answer.status >= 200 && answer.status < 300)) return null;
  const result = answer.body?.result;
  if (!result || typeof result !== 'object' || result.treeClean !== true) return null;
  const sha = String(result.gitSha ?? '').trim().toLowerCase();
  return /^[0-9a-f]{40}$/.test(sha) ? sha : null;
};

/**
 * Whether this release needs the report: the question arises, and the FUNCTIONS as deployed are not known to
 * have claimRequired on already. The switch lives in the functions, so it is the commit they run that is
 * read, never the commit Hosting is on or the one named by --since: the site can be released alone from a
 * checkout that has the switch on, and would then read "on" while the functions are still off (audit four,
 * 22 December 2026). `functionsSource` is the switches file as the functions' commit has it; null when that
 * commit is not known here (no answer, a dirty tree, not a commit in this checkout). Unknown is read as off,
 * so the report is asked for.
 */
export const readinessNeededForRelease = ({ headSource, functionsSource, shipsFunctions }) => readinessInQuestion({ headSource, shipsFunctions })
  && claimRequiredIn(functionsSource) !== true;

/**
 * The report judged for this release. Returns the problems, each a sentence; none means the release may go.
 *   report    the readiness report as read from the file (anything; null when none was given)
 *   project   the project this release deploys to
 *   district  the district the report must be for
 *   now       the release's clock, a Date
 */
export const readinessProblemsForRelease = ({ report, project, district, now }) => {
  if (report === null || report === undefined) return ['no readiness report was given'];
  if (typeof report !== 'object' || Array.isArray(report) || report.kind !== READINESS_REPORT_KIND) return ['the file is not a readiness report'];
  const problems = [];
  if (report.project !== project) problems.push(`the report is for the project "${String(report.project)}", and this release is to "${project}"`);
  if (report.district !== district) problems.push(`the report is for the district "${String(report.district)}", and this release needs "${district}"`);
  const checked = typeof report.checkedAt === 'string' ? Date.parse(report.checkedAt) : NaN;
  if (!Number.isFinite(checked)) {
    problems.push('the report does not say when it was made');
  } else {
    const age = now.getTime() - checked;
    if (age > READINESS_MAX_AGE_MS) problems.push(`the report is ${Math.floor(age / 3_600_000)} hours old, and a day is the most`);
    if (age < -READINESS_MAX_AHEAD_MS) problems.push('the report is dated later than now');
  }
  if (report.judgedWith?.claimRequired !== true) {
    problems.push('the report was not judged with claimRequired on (run it from this checkout, or with --expect claimRequired=true)');
  }
  if (report.ready !== true) problems.push('the report says NOT READY');
  const lines = Array.isArray(report.lines) ? report.lines : [];
  for (const { number, allowed } of REQUIRED_LINES) {
    const found = lines.filter((entry) => entry?.number === number);
    if (found.length !== 1) problems.push(`the report has no line ${number}`);
    else if (!allowed.includes(found[0].status)) problems.push(`line ${number} reads ${String(found[0].status).toUpperCase()}`);
  }
  return problems;
};

/** The command that makes the report, for the refusal's words. */
export const readinessCommandFor = ({ project, district }) => `node scripts/district-readiness.mjs --district ${district} --project ${project} --expect claimRequired=true --json > readiness.json`;
