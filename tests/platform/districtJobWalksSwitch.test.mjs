// THE SWITCH THAT SCOPES THE SCHEDULED JOBS' WALKS, AND ITS READINESS RULE
// (docs/plans/2026-12-11-jobs-walk-their-own-district.md, decisions 3 and 7).
//
// As shipped `scopeJobWalks` is off, and nothing reads it yet: the jobs keep
// today's walks, leases and cursors (the export lane scopes them under it, one
// job per change). Its readiness rule is a pure answer for the readiness
// report: stamping with two or more active districts needs the switch on, and
// the switch needs zero records without a district in every walked collection
// and the request's district taken from the account (else every pass's writes
// are stamped as the current district's, and the other districts' passes are
// refused).
//
// Stamping of new records (stampNewWrites) is on as shipped (release R1), so
// `on(...)` below, the shipped switches with some changed, has stamping on
// unless it says otherwise. A case that means stamping off says so.
// The request's district from the account (requestDistrictFromAccount) is on
// as shipped too (release R2): a case that means it off says so.

import test from 'node:test';
import assert from 'node:assert/strict';

import { DISTRICT_TENANCY, JOB_WALKED_COLLECTIONS, jobWalksReadiness } from '../../functions/shared/districtTenancy.mjs';

const ALL_ZERO = Object.fromEntries(JOB_WALKED_COLLECTIONS.map((name) => [name, 0]));
const on = (switches) => ({ ...DISTRICT_TENANCY, ...switches });
// The browser carrying its district, from a token that carries one: the scoped walks need both (the saved-whole collections).
const CARRIES = Object.freeze({ BROWSER_CARRIES_DISTRICT: true, issueDistrictClaim: true });
// knownDistrictsFromRecords is on as shipped since release R7. A case about the jobs NOT listing their districts
// from the records names it off: release R7's undo, which is what releases R6 and before shipped.
const LISTED_ONLY = Object.freeze({ knownDistrictsFromRecords: false });
// scopeJobWalks is on as shipped since release R6. A case about the walks NOT scoped names it off: release R6's
// undo, which comes after R7's, so the districts are from the program's own list there too.
const unscoped = (switches = {}) => on({ scopeJobWalks: false, ...LISTED_ONLY, ...switches });

test('as shipped (release R6) the switch is on: the rule is ready only when handed the browser\'s switch and a zero count for every walked collection', () => {
  assert.equal(DISTRICT_TENANCY.scopeJobWalks, true, 'on as shipped (release R6)');
  assert.equal(DISTRICT_TENANCY.stampNewWrites, true);
  assert.equal(DISTRICT_TENANCY.requestDistrictFromAccount, true, 'on as shipped (release R2)');
  assert.equal(DISTRICT_TENANCY.issueDistrictClaim, true, 'on as shipped (release R2)');
  // What the readiness report hands in when everything is in place: one district, the browser carrying its
  // district (release R3), every walked collection counted at zero records without a district.
  assert.deepEqual(jobWalksReadiness({ switches: on({ BROWSER_CARRIES_DISTRICT: true }), activeDistricts: 1, unstamped: ALL_ZERO }), { ready: true, problems: [] });
  // Handed nothing, it is not ready: the rule never assumes the browser's switch or a count.
  assert.deepEqual(jobWalksReadiness(), { ready: false, problems: [
    'scopeJobWalks is on, and BROWSER_CARRIES_DISTRICT is off: the browser saves presence, studentResponseCheckpoints and liveSpotlightFrames whole with no district, so a re-saved one loses its district and no scoped pass finds it (a re-saved draft is never finalized).',
    `scopeJobWalks is on, and these walked collections have no count of records without a district: ${JOB_WALKED_COLLECTIONS.join(', ')}.`,
  ] });
  // One record without a district in one walked collection: not ready, and it is named.
  assert.deepEqual(jobWalksReadiness({ switches: on({ BROWSER_CARRIES_DISTRICT: true }), activeDistricts: 1, unstamped: { ...ALL_ZERO, presence: 1 } }), { ready: false, problems: [
    'scopeJobWalks is on, and these walked collections still have records without a district, which no pass would find: presence (1).',
  ] });
});

test('with the switch off (release R6\'s undo) and stamping on: with one district the rule finds nothing wrong, with two it names what crosses', () => {
  assert.deepEqual(jobWalksReadiness({ switches: unscoped() }), { ready: true, problems: [] });
  assert.deepEqual(jobWalksReadiness({ switches: unscoped(), activeDistricts: 2 }), { ready: false, problems: [
    'Stamping is on with 2 active districts, and scopeJobWalks is off: every job\'s pass walks every district\'s records.',
    '2 districts are active, and knownDistrictsFromRecords is off: every scheduled job runs for the current district only, and no other district\'s pass is run.',
  ] }, 'two districts, stamping on as shipped: not ready');
  // With stamping off (the undo: a release with it off), two districts are fine.
  assert.deepEqual(jobWalksReadiness({ switches: unscoped({ stampNewWrites: false }), activeDistricts: 2 }), { ready: true, problems: [] }, 'two districts, stamping off: nothing crosses yet');
});

test('the walked collections are the fourteen the design lists and accessMoves (added 23 December 2026), each a top-level collection', () => {
  assert.deepEqual([...JOB_WALKED_COLLECTIONS].sort(), [
    'accessMoves', 'askTeacherQuestions', 'classroomLinks', 'classroomPushQueue', 'disciplineIncidents', 'examSessions',
    'liveChallengeAchievementJobs', 'liveChallengeMatchResults', 'liveChallengePrivate', 'liveChallengeRooms',
    'liveSpotlightFrames', 'presence', 'studentResponseCheckpoints', 'teamsSyncClasses', 'weeklyPathClassroomConfig',
  ]);
  assert.ok(Object.isFrozen(JOB_WALKED_COLLECTIONS));
  assert.ok(JOB_WALKED_COLLECTIONS.every((name) => /^[A-Za-z]+$/.test(name)));
});

test('stamping on with two or more active districts needs the walks scoped; with one district it does not', () => {
  const stamping = unscoped({ stampNewWrites: true });
  assert.deepEqual(jobWalksReadiness({ switches: stamping, activeDistricts: 1 }), { ready: true, problems: [] });
  for (const activeDistricts of [2, 3]) {
    const answer = jobWalksReadiness({ switches: stamping, activeDistricts });
    assert.equal(answer.ready, false);
    assert.deepEqual(answer.problems, [
      `Stamping is on with ${activeDistricts} active districts, and scopeJobWalks is off: every job's pass walks every district's records.`,
      `${activeDistricts} districts are active, and knownDistrictsFromRecords is off: every scheduled job runs for the current district only, and no other district's pass is run.`,
    ]);
  }
  assert.deepEqual(jobWalksReadiness({ switches: on({ requestDistrictFromAccount: true, stampNewWrites: true, scopeJobWalks: true, ...CARRIES, knownDistrictsFromRecords: true }), activeDistricts: 2, unstamped: ALL_ZERO }), { ready: true, problems: [] });
});

test('with two or more active districts the jobs need the districts listed from their records (knownDistrictsFromRecords)', () => {
  const LISTER = (count) => `${count} districts are active, and knownDistrictsFromRecords is off: every scheduled job runs for the current district only, and no other district's pass is run.`;
  const scoped = on({ requestDistrictFromAccount: true, stampNewWrites: true, scopeJobWalks: true, ...CARRIES, ...LISTED_ONLY });
  for (const activeDistricts of [2, 3]) {
    assert.deepEqual(jobWalksReadiness({ switches: scoped, activeDistricts, unstamped: ALL_ZERO }), { ready: false, problems: [LISTER(activeDistricts)] });
    assert.deepEqual(jobWalksReadiness({ switches: { ...scoped, knownDistrictsFromRecords: true }, activeDistricts, unstamped: ALL_ZERO }), { ready: true, problems: [] });
  }
  // Scoped with stamping off (itself not ready): the lister is named too.
  assert.ok(jobWalksReadiness({ switches: on({ requestDistrictFromAccount: true, stampNewWrites: false, scopeJobWalks: true, ...CARRIES, ...LISTED_ONLY }), activeDistricts: 2, unstamped: ALL_ZERO }).problems.includes(LISTER(2)));
  // One district: the current district's pass is every pass there is.
  assert.deepEqual(jobWalksReadiness({ switches: scoped, activeDistricts: 1, unstamped: ALL_ZERO }), { ready: true, problems: [] });
  // Nothing stamped and nothing scoped: no pass of another district has anything of its own to do yet.
  assert.deepEqual(jobWalksReadiness({ switches: unscoped({ stampNewWrites: false }), activeDistricts: 2 }), { ready: true, problems: [] });
});

test('with knownDistrictsFromRecords on, a district of the program\'s own list without an active, valid record is named: every job\'s run fails', () => {
  const OWN = (ids) => `knownDistrictsFromRecords is on, and ${ids}, of the program's own list, has no active, valid record: every scheduled job's run fails, and no district's pass is run.`;
  // Whatever else is on (from that switch alone to all four), and with one district or two.
  for (const switches of [unscoped({ knownDistrictsFromRecords: true, stampNewWrites: false }), on({ requestDistrictFromAccount: true, stampNewWrites: true, scopeJobWalks: true, ...CARRIES, knownDistrictsFromRecords: true })]) {
    for (const activeDistricts of [1, 2]) {
      assert.deepEqual(jobWalksReadiness({ switches, activeDistricts, unstamped: ALL_ZERO, withoutActiveRecord: ['tx-desoto'] }), { ready: false, problems: [OWN('tx-desoto')] });
      assert.deepEqual(jobWalksReadiness({ switches, activeDistricts, unstamped: ALL_ZERO, withoutActiveRecord: ['a-district', 'tx-desoto'] }), { ready: false, problems: [OWN('a-district, tx-desoto')] });
      assert.deepEqual(jobWalksReadiness({ switches, activeDistricts, unstamped: ALL_ZERO, withoutActiveRecord: [] }), { ready: true, problems: [] });
      assert.deepEqual(jobWalksReadiness({ switches, activeDistricts, unstamped: ALL_ZERO }), { ready: true, problems: [] }, 'none named: none missing');
    }
  }
  // knownDistrictsFromRecords off (release R7's undo), the jobs never read the records: a missing record changes nothing.
  assert.deepEqual(jobWalksReadiness({ switches: on({ BROWSER_CARRIES_DISTRICT: true, ...LISTED_ONLY }), activeDistricts: 1, unstamped: ALL_ZERO, withoutActiveRecord: ['tx-desoto'] }), { ready: true, problems: [] });
  assert.deepEqual(jobWalksReadiness({ switches: unscoped(), activeDistricts: 1, withoutActiveRecord: ['tx-desoto'] }), { ready: true, problems: [] });
});

test('as shipped (release R7) knownDistrictsFromRecords is on: the rule is ready with one district or two, and not ready while the current district has no active, valid record', () => {
  assert.equal(DISTRICT_TENANCY.knownDistrictsFromRecords, true, 'on as shipped (release R7)');
  assert.equal(DISTRICT_TENANCY.refuseInactiveDistrict, false, 'not turned on by release R7');
  // What the readiness report hands in: the shipped switches and the browser's (release R3), every walked collection at zero.
  const shipped = on({ BROWSER_CARRIES_DISTRICT: true });
  const OWN = 'knownDistrictsFromRecords is on, and tx-desoto, of the program\'s own list, has no active, valid record: every scheduled job\'s run fails, and no district\'s pass is run.';
  for (const activeDistricts of [1, 2, 3]) {
    assert.deepEqual(jobWalksReadiness({ switches: shipped, activeDistricts, unstamped: ALL_ZERO, withoutActiveRecord: [] }), { ready: true, problems: [] });
    assert.deepEqual(jobWalksReadiness({ switches: shipped, activeDistricts, unstamped: ALL_ZERO, withoutActiveRecord: ['tx-desoto'] }), { ready: false, problems: [OWN] });
  }
});

test('the switch on needs every walked collection counted, each at zero records without a district', () => {
  const scoped = on({ requestDistrictFromAccount: true, stampNewWrites: true, scopeJobWalks: true, ...CARRIES });
  const missing = jobWalksReadiness({ switches: scoped, activeDistricts: 1, unstamped: { ...ALL_ZERO, presence: undefined } });
  assert.deepEqual(missing, { ready: false, problems: ['scopeJobWalks is on, and these walked collections have no count of records without a district: presence.'] });
  const left = jobWalksReadiness({ switches: scoped, activeDistricts: 1, unstamped: { ...ALL_ZERO, examSessions: 3 } });
  assert.deepEqual(left, { ready: false, problems: ['scopeJobWalks is on, and these walked collections still have records without a district, which no pass would find: examSessions (3).'] });
  assert.equal(jobWalksReadiness({ switches: scoped, activeDistricts: 2 }).ready, false, 'no counts at all: not ready');
});

test('the switch on needs the request\'s district from the account: the switch it needs is named', () => {
  const REQUEST = 'scopeJobWalks is on, and requestDistrictFromAccount is off: every pass\'s writes would be stamped as the current district\'s, so every other district\'s pass is refused.';
  for (const activeDistricts of [1, 2]) {
    const answer = jobWalksReadiness({ switches: on({ stampNewWrites: true, requestDistrictFromAccount: false, scopeJobWalks: true, ...CARRIES, knownDistrictsFromRecords: true }), activeDistricts, unstamped: ALL_ZERO });
    assert.deepEqual(answer, { ready: false, problems: [REQUEST] });
  }
  // As shipped (release R2) the request's district is from the account: with the walks scoped, the districts
  // listed from their records and the browser carrying its district (R3, #833's condition), nothing is missing,
  // with one district or two.
  for (const activeDistricts of [1, 2]) {
    assert.deepEqual(jobWalksReadiness({ switches: on({ scopeJobWalks: true, ...CARRIES, knownDistrictsFromRecords: true }), activeDistricts, unstamped: ALL_ZERO }), { ready: true, problems: [] });
  }
});

test('the switch on needs stamping on: a record written with no district is one no scoped pass finds', () => {
  const STAMP = 'scopeJobWalks is on, and stampNewWrites is off: new records are written with no district, and no scoped pass would find them.';
  for (const activeDistricts of [1, 2]) {
    const answer = jobWalksReadiness({ switches: on({ requestDistrictFromAccount: true, stampNewWrites: false, scopeJobWalks: true, ...CARRIES, knownDistrictsFromRecords: true }), activeDistricts, unstamped: ALL_ZERO });
    assert.deepEqual(answer, { ready: false, problems: [STAMP] });
  }
  const neither = jobWalksReadiness({ switches: on({ stampNewWrites: false, requestDistrictFromAccount: false, scopeJobWalks: true, ...CARRIES }), activeDistricts: 1, unstamped: ALL_ZERO });
  assert.equal(neither.ready, false);
  assert.equal(neither.problems.length, 2, 'each missing switch is named');
  assert.ok(neither.problems.some((problem) => problem.includes('requestDistrictFromAccount is off')));
  assert.ok(neither.problems.includes(STAMP));
});

test('a count that is not a count (negative, fractional, text) is not ready: named as not counted', () => {
  const scoped = on({ requestDistrictFromAccount: true, stampNewWrites: true, scopeJobWalks: true, ...CARRIES });
  for (const bad of [-1, 0.5, '0']) {
    const answer = jobWalksReadiness({ switches: scoped, activeDistricts: 1, unstamped: { ...ALL_ZERO, presence: bad } });
    assert.deepEqual(answer, { ready: false, problems: ['scopeJobWalks is on, and these walked collections have no count of records without a district: presence.'] }, `presence: ${JSON.stringify(bad)}`);
  }
});

// presence, studentResponseCheckpoints and liveSpotlightFrames are saved whole by the browser on every heartbeat,
// revision or frame: they keep their district only when the browser carries it (BROWSER_CARRIES_DISTRICT), from a
// token that carries one (issueDistrictClaim). The audit: with scoped walks on and the browser's switch off, the
// finalizer never sees a re-saved draft.
test('the switch on needs the browser to carry its district and the sign-in to give it one: each one off is named', () => {
  const BROWSER = 'scopeJobWalks is on, and BROWSER_CARRIES_DISTRICT is off: the browser saves presence, studentResponseCheckpoints and liveSpotlightFrames whole with no district, so a re-saved one loses its district and no scoped pass finds it (a re-saved draft is never finalized).';
  const CLAIM = 'scopeJobWalks is on, and issueDistrictClaim is off: sign-ins carry no district, so the browser has none to keep on the records it saves whole, and no scoped pass finds them.';
  // Each case names both switches it means (R2 ships issueDistrictClaim on): what a case leaves out is off.
  const rest = { requestDistrictFromAccount: true, stampNewWrites: true, scopeJobWalks: true, knownDistrictsFromRecords: true, BROWSER_CARRIES_DISTRICT: false, issueDistrictClaim: false };
  for (const activeDistricts of [1, 2]) {
    const judge = (switches) => jobWalksReadiness({ switches: on({ ...rest, ...switches }), activeDistricts, unstamped: ALL_ZERO });
    assert.deepEqual(judge({ BROWSER_CARRIES_DISTRICT: true, issueDistrictClaim: true }), { ready: true, problems: [] }, 'all on: ready');
    assert.deepEqual(judge({ issueDistrictClaim: true }), { ready: false, problems: [BROWSER] });
    assert.deepEqual(judge({ BROWSER_CARRIES_DISTRICT: true }), { ready: false, problems: [CLAIM] });
    assert.deepEqual(judge({}), { ready: false, problems: [BROWSER, CLAIM] });
    // Only `true` is on: a value that is not true is off.
    assert.deepEqual(judge({ BROWSER_CARRIES_DISTRICT: 'true', issueDistrictClaim: 1 }), { ready: false, problems: [BROWSER, CLAIM] });
  }
  // With scopeJobWalks off (release R6's undo), whatever else is on, neither is asked for.
  assert.equal(DISTRICT_TENANCY.issueDistrictClaim, true);
  assert.deepEqual(jobWalksReadiness({ switches: unscoped() }), { ready: true, problems: [] });
  assert.deepEqual(jobWalksReadiness({ switches: unscoped({ requestDistrictFromAccount: true, stampNewWrites: true }), activeDistricts: 1, unstamped: ALL_ZERO }), { ready: true, problems: [] });
});
