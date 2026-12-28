import {
  REWARD_DEFINITIONS,
  REWARD_GRANT_STATUS,
  REWARD_SOURCE,
  effectiveGrantStatus,
} from '../../../functions/shared/rewardGrants.mjs';
import { formatRewardDate, grantDisplayName, toMillis } from './rewardWallet.js';
import { inDistrictWords } from './practicePassWords.js';
import { latePassTimeWords } from '../../../functions/shared/latePass.mjs';

/*
 * ONE STUDENT'S REWARDS, FOR THEIR TEACHER.
 *
 * Built from the getStudentRewards callable's one-time read. Where the
 * student wallet hides machinery, this keeps enough of it to troubleshoot:
 * which match or which teacher a reward came from, which rule, when it was
 * used and on what, how it was paid for, who undid or took back what and why.
 * Still no raw ids on screen.
 */

const byNewest = (field) => (a, b) => (toMillis(b[field]) ?? 0) - (toMillis(a[field]) ?? 0);

export const PAYMENT_LABEL = Object.freeze({ pass: 'Paid with a Practice Pass', classPoints: 'Paid with 100 Class Points' });

export const teacherSourceLabel = (grant = {}, challengeTitles = new Map()) => {
  const source = grant.source || {};
  if (source.type === REWARD_SOURCE.LIVE_CHALLENGE) {
    const title = challengeTitles.get(source.id);
    const rule = String(grant.reasonLabel || '').replace(/^Live Challenge\s*[—-]\s*/i, '');
    return `Live Challenge${title ? ` “${title}”` : ''}${rule ? ` — ${rule}` : ''}`;
  }
  if (source.type === REWARD_SOURCE.RESTORED) return 'Returned when a use was undone';
  if (source.type === REWARD_SOURCE.TEACHER) return `Given by ${source.id || 'a teacher'}`;
  if (source.type === REWARD_SOURCE.PROGRAM) return 'Given to every student';
  return 'Reward';
};

export const buildTeacherRewardsView = (data = {}, nowMs = Date.now()) => {
  const grants = Array.isArray(data.grants) ? data.grants : [];
  const redemptions = Array.isArray(data.redemptions) ? data.redemptions : [];
  const challenges = Array.isArray(data.challenges) ? data.challenges : [];
  const titles = new Map(challenges.map((match) => [match.roomId, match.title]));
  const grantsById = new Map(grants.map((grant) => [grant.grantId || grant.id, grant]));

  const describeGrant = (grant) => ({
    grantId: grant.grantId || grant.id,
    rewardCode: grant.rewardCode,
    name: grantDisplayName(grant),
    icon: REWARD_DEFINITIONS[grant.rewardCode]?.icon || '🎁',
    status: effectiveGrantStatus(grant, nowMs),
    source: teacherSourceLabel(grant, titles),
    note: grant.note || null,
    awardedAt: grant.awardedAt,
    awardedLabel: formatRewardDate(grant.awardedAt, nowMs),
    expiresLabel: grant.expiresAt ? formatRewardDate(grant.expiresAt, nowMs) : null,
    revocation: grant.revocation || null,
    revokedLabel: grant.revokedAt ? formatRewardDate(grant.revokedAt, nowMs) : null,
    usedOn: grant.redemption?.targetLabel || null,
    usedLabel: grant.redeemedAt ? formatRewardDate(grant.redeemedAt, nowMs) : null,
  });

  const available = grants
    .filter((grant) => effectiveGrantStatus(grant, nowMs) === REWARD_GRANT_STATUS.AVAILABLE)
    .sort(byNewest('awardedAt'))
    .map(describeGrant);
  const closed = grants
    .filter((grant) => [REWARD_GRANT_STATUS.REVOKED, REWARD_GRANT_STATUS.EXPIRED].includes(effectiveGrantStatus(grant, nowMs)))
    .sort(byNewest('awardedAt'))
    .map(describeGrant);

  const uses = redemptions
    .slice()
    .sort(byNewest('redeemedAt'))
    .map((redemption) => {
      const paidWithPass = redemption.paidWith === 'pass';
      const grant = paidWithPass ? grantsById.get(redemption.grantId) : null;
      const active = String(redemption.status || 'redeemed') === 'redeemed';
      return {
        redemptionId: redemption.redemptionId || redemption.id,
        assignmentId: redemption.assignmentId,
        assignmentTitle: redemption.assignmentTitle || 'Assignment',
        usedLabel: formatRewardDate(redemption.redeemedAt, nowMs),
        payment: paidWithPass
          ? `${PAYMENT_LABEL.pass}${grant ? ` (${teacherSourceLabel(grant, titles)})` : ''}`
          : PAYMENT_LABEL.classPoints,
        active,
        undoneLabel: !active && redemption.reversedAt ? formatRewardDate(redemption.reversedAt, nowMs) : null,
        undoReason: redemption.reversal?.reason || null,
        undoneBy: redemption.reversal?.actorEmail || null,
        refund: !active ? (redemption.refund?.kind === 'pass' ? 'Pass returned to the student' : 'Points refunded to the student') : null,
        earlierUses: Array.isArray(redemption.previousRedemptions) ? redemption.previousRedemptions.length : 0,
      };
    });

  const passesReady = available.filter((grant) => grant.rewardCode === 'practicePass').length;
  const latePassesReady = available.filter((grant) => grant.rewardCode === 'latePass').length;
  const badges = available.filter((grant) => grant.rewardCode === 'badge').length;
  const balance = Number(data.account?.balance) || 0;
  const latePassUses = describeLatePassUses(data.latePassUses, nowMs);
  return {
    summary: [
      `${passesReady} Practice Pass${passesReady === 1 ? '' : 'es'} ready`,
      ...(latePassesReady || latePassUses.length ? [`${latePassesReady} Late Pass${latePassesReady === 1 ? '' : 'es'} ready`] : []),
      ...(badges ? [`${badges} badge${badges === 1 ? '' : 's'}`] : []),
      `${balance} Class Points`,
    ].join(' · '),
    available,
    closed,
    uses,
    excusedAssignmentIds: new Set(uses.filter((use) => use.active).map((use) => use.assignmentId)),
    latePassUses,
    latePassLocks: describeLatePassSolutionLocks(data.latePassSolutionLocks, nowMs),
    challenges,
    transactions: Array.isArray(data.transactions) ? data.transactions : [],
  };
};

/*
 * WHERE A LATE PASS IS REFUSED BECAUSE THE STUDENT SAW THE SOLUTIONS, and
 * where a teacher allowed it again (owner, 2026-12-09; latePassStore.mjs
 * loadLatePassSolutionLocks, allowLatePassAfterSolutions). The server lists
 * them; this only puts them in words. `null` from a server before the field:
 * nothing is drawn.
 */
export const LATE_PASS_ALLOW_EXPLANATION = 'This lets the student use a Late Pass on this assignment although they saw its solutions or practiced on it after it closed. It changes nothing else: the student still spends their own pass, and tests, integrity decisions, grades you set and the weekly limit stay as they are. If they open the solutions again, it locks again. Your name and the time are recorded.';
export const describeLatePassSolutionLocks = (found, nowMs = Date.now()) => {
  if (!found || typeof found !== 'object') return null;
  const list = (value) => (Array.isArray(value) ? value : []);
  return {
    locks: list(found.locks).filter((entry) => entry?.assignmentId).map((entry) => ({
      assignmentId: String(entry.assignmentId),
      title: entry.title || 'Assignment',
      openedLabel: entry.openedAtMs ? formatRewardDate(entry.openedAtMs, nowMs) : null,
      unlockedBefore: entry.unlockedBefore === true,
    })),
    unlocks: list(found.unlocks).filter((entry) => entry?.assignmentId).map((entry) => ({
      assignmentId: String(entry.assignmentId),
      title: entry.title || 'Assignment',
      atLabel: entry.at ? formatRewardDate(entry.at, nowMs) : null,
      byEmail: entry.byEmail || null,
      count: Number(entry.count) || 1,
    })),
  };
};

/*
 * LATE PASS USES, AS THE TEACHER READS THEM (plan phase 4, Q8). The server
 * worked out where each use stands (latePassStore.describeLatePassUseForTeacher);
 * this only puts it in words.
 */
const LATE_PASS_STATE_WORDS = Object.freeze({
  open: { chip: 'Open', tone: 'warn' },
  finished: { chip: 'Finished in time', tone: 'ok' },
  unfinished: { chip: 'Worked on, not finished', tone: 'warn' },
  nothing: { chip: 'Nothing done in time', tone: 'bad' },
  undone: { chip: 'Undone', tone: '' },
});

const hoursLeft = (endsMs, nowMs) => Math.max(1, Math.ceil((endsMs - nowMs) / 3_600_000));

export const describeLatePassUses = (uses = [], nowMs = Date.now()) => (Array.isArray(uses) ? uses : [])
  .slice()
  .sort((a, b) => (toMillis(b.usedAt) ?? 0) - (toMillis(a.usedAt) ?? 0))
  .map((use) => {
    const usedMs = toMillis(use.usedAt);
    const endsMs = toMillis(use.windowEndsAt);
    const state = LATE_PASS_STATE_WORDS[use.state] ? use.state : 'nothing';
    const open = state === 'open' && endsMs !== null;
    const hasGrade = Number.isFinite(use.beforePercent) && Number.isFinite(use.afterPercent);
    // An earlier use on the same assignment (a second use was allowed, latePassStore
    // describeLatePassUsesForTeacher): shown, never undone on its own.
    const earlier = use.earlier === true;
    return {
      useId: use.useId,
      rowKey: `${use.useId}:${usedMs ?? ''}`,
      earlier,
      earlierLabel: earlier ? 'An earlier Late Pass on this assignment.' : null,
      // The student ended it early ("I'm done", LP2): their window closed then.
      finishedEarlyLabel: toMillis(use.finishedEarlyAt) === null ? null : `The student ended it early, ${latePassTimeWords(toMillis(use.finishedEarlyAt))}.`,
      assignmentTitle: use.assignmentTitle || 'Assignment',
      // By the clock, not the state: an undone use's window still runs out on its own.
      windowLabel: `Opened ${usedMs === null ? '—' : latePassTimeWords(usedMs)} · ${endsMs !== null && endsMs > nowMs ? 'closes' : 'closed'} ${endsMs === null ? '—' : latePassTimeWords(endsMs)}`,
      endsWords: endsMs === null ? '' : latePassTimeWords(endsMs),
      gradeLabel: hasGrade ? `Reopened work: ${use.beforePercent}% before, ${use.afterPercent}% now` : null,
      state,
      chip: open ? `Open · ${hoursLeft(endsMs, nowMs)} h left` : LATE_PASS_STATE_WORDS[state].chip,
      tone: LATE_PASS_STATE_WORDS[state].tone,
      active: state !== 'undone',
      canUndo: state !== 'undone' && !earlier,
      open,
      undoneLabel: use.reversal?.at ? formatRewardDate(use.reversal.at, nowMs) : null,
      undoneBy: use.reversal?.actorEmail || null,
      undoReason: use.reversal?.reason || null,
    };
  });

/** What the teacher reads before confirming an Undo: what comes back, and what does not change. */
export const latePassUndoExplanation = (use = {}) => [
  `Undo the Late Pass on “${use.assignmentTitle || 'this assignment'}”? The student gets the pass back.`,
  use.open
    ? (globalThis.__LATE_PASS_CHOICES__ ? `The pass runs until ${use.endsWords}, and work done in that time still counts.` : `The assignment stays open for them until ${use.endsWords}, and work done in the 24 hours still counts.`)
    : (globalThis.__LATE_PASS_CHOICES__ ? 'Work done with the pass still counts. No grade changes.' : 'Work done in the 24 hours still counts. No grade changes.'),
].join(' ');

/** Teacher-facing words for a failed reward action. */
export const teacherRewardErrorMessage = (error) => {
  const code = String(error?.code || '').replace(/^functions\//, '');
  if (['unavailable', 'deadline-exceeded', 'internal', 'unknown'].includes(code)) {
    return 'MathMaster could not be reached. Nothing changed. Try again — a retry never repeats the action.';
  }
  return String(error?.message || 'That did not work. Nothing changed.');
};

/** The reward guide a teacher reads in the panel, from the one catalog. */
// A reward that is not released yet (the Late Pass until students can use
// one) is left out: a teacher reads only what a student can actually do.
export const rewardGuide = () => Object.values(REWARD_DEFINITIONS).filter((definition) => definition.released !== false).map((definition) => ({
  rewardCode: definition.rewardCode,
  label: definition.label,
  icon: definition.icon,
  description: (globalThis.__SCREENS_FOLLOW_DISTRICT__ ? inDistrictWords(definition) : definition).teacherDescription,
  gradeEffect: (globalThis.__SCREENS_FOLLOW_DISTRICT__ ? inDistrictWords(definition) : definition).gradeEffect,
  teacherAwardable: definition.teacherAwardable === true,
}));

/** The gradebook's class line (plan phase 4): "Late Passes this marking period: 12 used, 9 finished in time." */
export const latePassClassLineWords = ({ used = 0, finishedInTime = 0, open = 0 } = {}) => {
  if (!used) return 'Late Passes this marking period: none used yet.';
  return `Late Passes this marking period: ${used} used, ${finishedInTime} finished in time${open ? `, ${open} still open` : ''}.`;
};
