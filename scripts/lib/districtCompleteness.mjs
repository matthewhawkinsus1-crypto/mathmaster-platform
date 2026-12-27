// IS A DISTRICT'S BACKFILL COMPLETE, IN EVERY COLLECTION? (gap 8 of the two-district rehearsal: "finish the
// current district completely, then add another" was written nowhere, and nothing held to it.)
//
//   countAllCollections({ db, district, project })   READS ONLY: countCollection over every collection the
//                                                     backfill plans (backfillPlan, the nine the browser rewrites
//                                                     whole included): per collection, how many records, how
//                                                     many carry this district, another, or none. A report with
//                                                     the time and a fingerprint of its own contents.
//   completenessProblems(report, { district, project, now })
//                                                     why a report does not prove the district complete: not a
//                                                     completeness report, edited (its fingerprint), another
//                                                     district's or another project's, counted more than 30
//                                                     minutes ago (or in the future), a planned collection
//                                                     missing, or any record without a district (but those of
//                                                     EXPECTED_WITHOUT_DISTRICT, counted apart).
//
// The district-record writer (districtRecordWriter.mjs) will not write a second district's record unless it is
// handed a report for the current district that has no problems. `scripts/backfill-district.mjs --count-all`
// writes one.

import { createHash } from 'node:crypto';

import { backfillPlan, countCollection } from './districtBackfill.mjs';

export const COMPLETENESS_REPORT_KIND = 'mathmaster-district-completeness-report';
/** How fresh a report must be: long enough to count every collection and then write, short enough that a count of last week cannot wave a second district in. */
export const COMPLETENESS_MAX_AGE_MS = 30 * 60 * 1000;

const canonical = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value);
};
/** A report's fingerprint: SHA-256 of everything in it but the fingerprint. */
export const completenessFingerprint = (report) => {
  const { fingerprint: _left, ...rest } = report;
  return createHash('sha256').update(canonical(rest)).digest('hex');
};

/**
 * The collections whose records may carry no district by design, each with why (the lead's ruling on R5-PRE,
 * 2026-12-20). They are counted, and reported apart (expectedWithoutDistrict), but never make a report
 * incomplete. Every other collection stays strict.
 *   authThrottle: once claimRequired is on, a wrong guess at a student ID on no roster is counted in a throttle
 *                 record with no district (the typed ID and a counter only): nothing says which district a
 *                 mistyped ID belongs to.
 */
export const EXPECTED_WITHOUT_DISTRICT = Object.freeze({
  authThrottle: 'a wrong guess at a student ID on no roster is counted with no district: nothing says which district a mistyped ID belongs to',
});
const expectedWithoutDistrict = (collection) => Object.hasOwn(EXPECTED_WITHOUT_DISTRICT, collection);

/** READS ONLY: every planned collection, counted. */
export const countAllCollections = async ({ db, district, project, documentId = '__name__', now = () => new Date() } = {}) => {
  const collections = [];
  for (const { collection } of backfillPlan()) {
    // eslint-disable-next-line no-await-in-loop
    const { records, alreadyThisDistrict, anotherDistrict, none } = await countCollection({ db, collection, district, browserCarriesDistrict: true, documentId });
    collections.push({ collection, records, alreadyThisDistrict, anotherDistrict, none });
  }
  const report = {
    kind: COMPLETENESS_REPORT_KIND, district, project, countedAt: now().toISOString(),
    collections,
    withoutDistrict: collections.filter((entry) => !expectedWithoutDistrict(entry.collection)).reduce((sum, entry) => sum + entry.none, 0),
    expectedWithoutDistrict: collections.filter((entry) => expectedWithoutDistrict(entry.collection)).reduce((sum, entry) => sum + entry.none, 0),
  };
  return { ...report, fingerprint: completenessFingerprint(report) };
};

/** Why `report` does not prove `district` complete as of `now`. Empty when it does. */
export const completenessProblems = (report, { district, project, now = new Date(), maxAgeMs = COMPLETENESS_MAX_AGE_MS, plan = backfillPlan() } = {}) => {
  if (!report || report.kind !== COMPLETENESS_REPORT_KIND) return ['It is not a completeness report (scripts/backfill-district.mjs --count-all writes one).'];
  const problems = [];
  if (report.fingerprint !== completenessFingerprint(report)) problems.push('Its fingerprint does not match its contents: it was edited after it was written.');
  if (report.district !== district) problems.push(`It counts the district "${report.district}", not "${district}".`);
  if (report.project !== project) problems.push(`It was counted in the project "${report.project}", not "${project}".`);
  const age = now.getTime() - Date.parse(report.countedAt);
  if (!Number.isFinite(age) || age < 0 || age > maxAgeMs) problems.push(`It was counted at ${report.countedAt}: a report must be under ${Math.round(maxAgeMs / 60000)} minutes old.`);
  const counted = new Map((report.collections ?? []).map((entry) => [entry.collection, entry]));
  const missing = plan.map((entry) => entry.collection).filter((collection) => !counted.has(collection));
  if (missing.length) problems.push(`It does not count ${missing.join(', ')}: every collection the backfill plans is counted, the ones the browser rewrites whole included.`);
  const incomplete = [...counted.values()].filter((entry) => entry.none !== 0 && !expectedWithoutDistrict(entry.collection));
  if (incomplete.length) problems.push(`Records without a district remain: ${incomplete.map((entry) => `${entry.collection} (${entry.none})`).join(', ')}. Finish the current district's backfill first.`);
  return problems;
};
