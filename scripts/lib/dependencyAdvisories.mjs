/*
 * DEPENDENCY ADVISORIES: A COUNT THAT MAY ONLY GO DOWN.
 *
 * For the security questionnaire's "do you scan dependencies?": every night
 * (.github/workflows/dependency-advisories-nightly.yml) `npm audit --omit=dev`
 * is run in each place the platform installs production packages from, and
 * the number of high and critical advisories is compared with the number
 * recorded in scripts/dependency-advisories-baseline.json. More than recorded
 * fails the night, and nightly-failure-issue.yml opens an issue. Fewer is
 * reported, so someone lowers the record (never raises it).
 *
 * Nothing here upgrades or changes a package. Pure: the script that runs
 * npm audit is scripts/check-dependency-advisories.mjs.
 */

/** Where production packages are installed from, relative to the repository. */
export const ADVISORY_ROOTS = Object.freeze(['.', 'functions', 'functions-path-admin']);

/** The severities the record holds. Lower ones are reported, never judged. */
export const JUDGED_SEVERITIES = Object.freeze(['critical', 'high']);

const SEVERITIES = Object.freeze(['info', 'low', 'moderate', 'high', 'critical']);

/**
 * The count of each severity from `npm audit --json` output (npm 7 and
 * later: `metadata.vulnerabilities`). Throws when the output is not an audit
 * report (npm answered with an error, the registry could not be reached), so
 * a night that could not look is a failure, never a pass.
 */
export const countsFromAudit = (report) => {
  const counts = report?.metadata?.vulnerabilities;
  if (!counts || typeof counts !== 'object') {
    const reason = report?.error?.summary || report?.error?.code || 'no metadata.vulnerabilities in the output';
    throw new Error(`npm audit did not report: ${reason}`);
  }
  return Object.fromEntries(SEVERITIES.map((severity) => {
    const value = counts[severity] ?? 0;
    if (!Number.isInteger(value) || value < 0) throw new Error(`npm audit reported ${severity}: ${value}`);
    return [severity, value];
  }));
};

/**
 * Each root's judged counts against the record. `over` fails the night;
 * `reduced` means the record can be lowered. A root missing from the record
 * fails (a new place packages come from is recorded on purpose, not by
 * default), and so does a record with a root that was not measured.
 */
export const compareToBaseline = (measured, baseline) => {
  const recorded = baseline?.roots;
  if (!recorded || typeof recorded !== 'object') throw new Error('the baseline has no roots');
  const over = [];
  const reduced = [];
  const missing = [];
  for (const [root, counts] of Object.entries(measured)) {
    const record = recorded[root];
    if (!record) { missing.push(root); continue; }
    for (const severity of JUDGED_SEVERITIES) {
      const now = counts[severity];
      const was = record[severity];
      if (!Number.isInteger(was)) throw new Error(`the baseline has no ${severity} count for ${root}`);
      if (now > was) over.push({ root, severity, now, was });
      else if (now < was) reduced.push({ root, severity, now, was });
    }
  }
  const unmeasured = Object.keys(recorded).filter((root) => !(root in measured));
  return { over, reduced, missing, unmeasured, ok: over.length === 0 && missing.length === 0 && unmeasured.length === 0 };
};
