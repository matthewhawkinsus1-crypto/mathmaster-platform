/*
 * A LARGE TABLE OF ANSWER SEQUENCES, and what the real scorer and the real
 * readers say after every answer (tests/platform/masteredNeedsHarderRight.test.mjs).
 *
 * `load(path)` imports one repository module, so the same table can be run
 * against another checkout: that is how the digest the test pins was made
 * (main 7410a50b033d, before the switches existed).
 */
import { createHash } from 'node:crypto';

export const SKILL = 'A.5A';
const START = Date.UTC(2026, 9, 1);
const HOUR = 60 * 60 * 1000;

/** One evidence event, as the trigger receives it. `q` names the question, so two events on one q are two attempts. */
export const answer = (index, { q = `q${index}`, role = 'practice', right = true, score = right ? 1 : 0, dok = 2, n = 1, at = index, help = false, modified = false } = {}) => ({
  eventKey: `event-${index}`,
  occurredAt: START + at * HOUR,
  masteryEvidenceKeys: [`texas:${SKILL}`],
  questionSnapshot: { questionInstanceId: q, dok, familyId: `family-${dok}` },
  source: { kind: 'path', activityRole: role },
  performance: { score, isCorrect: right, attemptNumber: n },
  supportUsage: { ...(help ? { hintUsed: true } : {}), ...(modified ? { modified: true } : {}) },
});

// A fixed generator (mulberry32): the same table on every machine.
const random = (seed) => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const ROLES = ['practice', 'practice', 'practice', 'warmup', 'classwork', 'dol', 'quiz', 'test', 'retention', 'liveChallenge'];

export const answerSequences = (count = 4000) => {
  const next = random(20261222);
  const pick = (list) => list[Math.floor(next() * list.length)];
  return Array.from({ length: count }, () => {
    const able = pick([0.5, 0.8, 0.9, 0.95, 1]);
    // Some students never get a DOK-3 question right: the case the rule is about.
    const ableAtDok3 = pick([0, 0, 0.5, able]);
    const asked = [];
    return Array.from({ length: 2 + Math.floor(next() * 12) }, (_, index) => {
      // One in six is another attempt at an earlier question; some of those arrive late, or restart at attempt 1.
      const again = asked.length && next() < 1 / 6 ? pick(asked) : null;
      const role = again?.role || pick(ROLES);
      const item = again || { q: `q${index}`, role, dok: role === 'liveChallenge' ? null : pick([1, 2, 2, 2, 2, 2, 2, 3, 4]), n: 0 };
      const right = next() < (item.dok >= 3 ? ableAtDok3 : able);
      item.n += 1;
      if (!again) asked.push(item);
      return answer(index, {
        q: item.q, role, dok: item.dok, right,
        score: right ? 1 : pick([0, 0, 0.5]),
        n: again && next() < 0.2 ? 1 : item.n,
        at: again && next() < 0.2 ? index - 3 : index,
        help: next() < 0.15,
        modified: next() < 0.05,
      });
    });
  });
};

/** The scorer and every shared reader, from one checkout. */
export const loadReaders = async (load) => {
  const [scoring, rule, history, goals, growth, retention, unified, adapter, mathPath] = await Promise.all([
    'functions/shared/masteryScoring.mjs', 'functions/shared/masteryRule.mjs', 'functions/shared/masteryHistory.mjs',
    'functions/shared/studentGoals.mjs', 'functions/shared/growthRewardRules.mjs', 'functions/shared/pathRetentionCheck.mjs',
    'src/platform/mastery/unifiedMastery.js', 'src/platform/path/topicBrowser.js', 'functions/lib/mathPath.js',
  ].map(load));
  return { scoring, rule, history, goals, growth, retention, unified, topic: adapter, helpers: mathPath.default || mathPath };
};

/** What the student, the teacher and the server read from one stored entry. */
export const screensOf = (readers, entry) => {
  const { rule, history, goals, growth, retention, unified, topic } = readers;
  const profiles = unified.buildUnifiedMasteryProfiles({ serverProfiles: { [SKILL]: entry } });
  const shown = profiles[SKILL];
  return {
    shown: { ...shown.mastery, breadth: shown.signals.breadth },
    path: unified.toPathSkillMastery(shown),
    topic: topic.masteryStatusForProfile(shown),
    checklist: rule.masteryChecklist(shown),
    history: history.masteryHistorySnapshot({ [SKILL]: entry }),
    goal: [goals.skillStatus(entry), goals.masteredReachable(entry)],
    paid: growth.payableMasteredSkills({ profiles: { [SKILL]: entry } }),
    reached: growth.reachedMasteredEvidence(SKILL, entry),
    retentionDue: retention.retentionCheckIsDue({ profile: entry, now: START + 90 * 24 * HOUR }),
  };
};

/** Scores one sequence through the real scorer: the stored entry after each answer. */
export const scoreSequence = (readers, events, start = undefined) => {
  let entry = start;
  return events.map((evidence) => {
    entry = readers.scoring.applyMasteryEvent(entry, readers.scoring.masteryEventFacts(evidence, readers.helpers), SKILL, { now: evidence.occurredAt }).entry;
    return entry;
  });
};

export const digestOf = (readers, sequences) => {
  const hash = createHash('sha256');
  sequences.forEach((events) => scoreSequence(readers, events).forEach((entry) => {
    hash.update(JSON.stringify([entry, screensOf(readers, entry)]));
  }));
  return hash.digest('hex');
};
