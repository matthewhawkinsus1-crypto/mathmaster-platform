/*
 * STUDENTS WITH BOTH RECORDS: assignment work (the average) and a stored
 * evidence record, in every mix, and what every reader of the better of the two
 * says of them (tests/platform/assignmentAverageSecureAtMost.test.mjs).
 *
 * `load(path)` imports one repository module, so the same table can be run
 * against another checkout: that is how the digest the test pins was made.
 */
import { createHash } from 'node:crypto';

export const CODES = ['A.2B', 'A.3A', 'A.5A', 'A.7A'];
export const NOW = Date.UTC(2026, 11, 1);
const DAY = 24 * 60 * 60 * 1000;

const random = (seed) => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const loadTwoRecordReaders = async (load) => {
  const [policy, unified, adapter, options, topic, map, movement, retention, scheduler, legacy, engine, plan, rule, scoring, mathPath] = await Promise.all([
    'src/attemptPolicy.js', 'src/platform/mastery/unifiedMastery.js', 'src/platform/path/masteryAdapter.js',
    'src/platform/path/studentPathOptions.js', 'src/platform/path/topicBrowser.js', 'src/platform/path/pathMap.js',
    'src/platform/mastery/sessionSkillMovement.js', 'functions/shared/pathRetentionCheck.mjs', 'src/platform/retention/retentionScheduler.js',
    'src/platform/profile/legacyMasteryAdapter.js', 'src/masteryEngine.js', 'src/platform/path/weeklyPathPlan.js',
    'functions/shared/masteryRule.mjs', 'functions/shared/masteryScoring.mjs', 'functions/lib/mathPath.js',
  ].map(load));
  return { policy, unified, adapter, options, topic, map, movement, retention, scheduler, legacy, engine, plan, rule, scoring, helpers: mathPath.default || mathPath };
};

/** One student: `work` is a list of { code, dok, tries (0 = never right), hint, modified }; `path` a list of { code, dok, right }. */
export const makeStudent = (readers, { id = 's', work = [], path = [], inAssignmentOnly = false } = {}) => {
  const { policy, scoring, helpers } = readers;
  const questions = [];
  const grades = {};
  const events = [];
  const add = (code, dok, right, n, source, instance) => events.push({
    eventKey: `${id}-${events.length}`, studentId: id, occurredAt: NOW - 60 * DAY + events.length * 60000, masteryEvidenceKeys: [`texas:${code}`],
    questionSnapshot: { questionInstanceId: instance, questionId: instance, dok, familyId: `f${dok}` }, source,
    performance: { score: right ? 1 : 0, isCorrect: right, attemptNumber: n }, supportUsage: {},
  });
  work.forEach(({ code, dok, tries, hint = false, modified = false }, index) => {
    questions.push({ questionId: `q${index}`, type: 'algebra', dok, alignments: [{ framework: 'teks', code, role: 'primary', evidenceLevel: 'assessed' }] });
    const outcomes = tries > 0 ? [...Array(tries - 1).fill(false), true] : [false, false, false];
    const supportUsage = { ...(hint ? { hintUsed: true } : {}), ...(modified ? { modified: true } : {}) };
    let record = null;
    outcomes.forEach((isCorrect, at) => {
      record = policy.recordQuestionAttempt({ record, isCorrect, supportUsage }).record;
      if (!inAssignmentOnly) add(code, dok, isCorrect, at + 1, { kind: 'assignment', assignmentId: 'a1', activityRole: 'practice', questionIndex: index }, `q${index}`);
    });
    // A fixed time: recency is part of the average, and the table must read the same on any day.
    grades[index] = { ...record, supportUsage: { ...(record.supportUsage || {}), ...supportUsage }, lastAttemptAt: null, recordedAt: null };
  });
  path.forEach(({ code, dok, right }, index) => add(code, dok, right, 1, { kind: 'path', activityRole: 'practice' }, `p${index}`));
  const serverProfiles = {};
  events.forEach((evidence) => {
    const facts = scoring.masteryEventFacts(evidence, helpers);
    facts.codes.forEach((code) => { serverProfiles[code] = scoring.applyMasteryEvent(serverProfiles[code], facts, code, { now: evidence.occurredAt }).entry; });
  });
  return {
    student: { id, gradesByAssignment: { a1: grades }, supportUsageByAssignment: {} },
    assignments: [{ id: 'a1', title: 'A', questions }],
    serverProfiles,
  };
};

export const twoRecordStudents = (count = 600) => {
  const next = random(20261222);
  const pick = (list) => list[Math.floor(next() * list.length)];
  return Array.from({ length: count }, (_, index) => {
    const able = pick([0.6, 0.9, 1, 1]);
    const ableAtDok3 = pick([0, 0.5, able]);
    // One in four has work the evidence record does not hold: the average is all there is.
    const inAssignmentOnly = next() < 0.25;
    const only = inAssignmentOnly ? pick(CODES) : null;
    const item = () => {
      const dok = pick([1, 2, 2, 2, 3]);
      return { code: only || pick(CODES), dok, tries: next() < (dok === 3 ? ableAtDok3 : able) ? pick([1, 1, 1, 2]) : 0, hint: next() < 0.1, modified: next() < 0.05 };
    };
    return {
      id: `s${index}`,
      work: Array.from({ length: Math.floor(next() * 16) }, item),
      path: Array.from({ length: Math.floor(next() * 12) }, () => { const { code, dok, tries } = item(); return { code, dok, right: tries > 0 }; }),
      inAssignmentOnly,
    };
  });
};

/** Every reader of the better of the two records, for one student. */
export const readersSay = (readers, made) => {
  const { unified, adapter, options, topic, map, movement, retention, scheduler, legacy, engine, plan, rule } = readers;
  const { student, assignments, serverProfiles } = made;
  const profiles = unified.buildUnifiedMasteryProfiles({ student, assignments, serverProfiles });
  const path = options.buildStudentPathOptions({ student, assignments, courseId: 'algebra1', serverMasteryProfiles: serverProfiles, nowValue: NOW });
  const buckets = Object.fromEntries(Object.entries(path || {}).filter(([, rows]) => Array.isArray(rows)).map(([key, rows]) => [key, rows.map((row) => row.skillId)]));
  const drawn = map.buildPathMap(path, { masteryProfilesByTEKS: profiles });
  const alone = legacy.adaptLegacyMasteryToPhase5({ legacyProfile: engine.buildStudentMasteryProfile({ student, assignments }), evidenceRows: engine.collectStudentEvidence({ student, assignments }) });
  const week = plan.buildWeeklyPathPlan({ options: path, courseId: 'algebra1', masteryProfilesByTeks: profiles, now: NOW });
  const status = (found) => Object.fromEntries(Object.entries(found).map(([code, profile]) => [code, [profile.mastery.estimate, profile.mastery.status]]));
  return {
    wheel: status(profiles),
    card: Object.fromEntries(Object.entries(profiles).map(([code, profile]) => [code, rule.masteryChecklist(profile)])),
    engine: adapter.buildMasteryBySkillForStudent({ student, assignments, serverProfiles }),
    buckets,
    map: JSON.parse(JSON.stringify(drawn)),
    topics: Object.fromEntries(Object.entries(profiles).map(([code, profile]) => [code, topic.masteryStatusForProfile(profile)])),
    browser: topic.buildTopicBrowser({ courseId: 'algebra1', pathOptions: path, masteryProfilesByTEKS: profiles }).masteredSkills,
    moved: status(movement.snapshotMasteryAtSessionStart({ masteryProfilesByTEKS: profiles, serverProfiles }).profiles),
    checks: scheduler.evaluateStudentRetentionSchedule(profiles, {}, NOW),
    due: Object.fromEntries(Object.entries(profiles).map(([code, profile]) => [code, retention.retentionCheckIsDue({ profile, now: NOW })])),
    week: JSON.parse(JSON.stringify(week)),
    alone: status(alone),
  };
};

export const twoRecordDigest = (readers, students) => {
  const hash = createHash('sha256');
  students.forEach((spec) => {
    const made = makeStudent(readers, spec);
    hash.update(JSON.stringify([made.serverProfiles, readersSay(readers, made)]));
  });
  return hash.digest('hex');
};
