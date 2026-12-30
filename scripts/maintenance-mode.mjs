#!/usr/bin/env node
/*
 * CLOSE MATHMASTER FOR MAINTENANCE, AND OPEN IT AGAIN (scripts/lib/maintenanceMode.mjs;
 * docs/plans/2026-12-28-maintenance-mode.md; the owner's answers Q661 to Q669).
 *
 * Every form below is a DRY RUN: it reads, prints what it found and what it would write, and
 * writes nothing. To write, add to the same command:
 *   --execute --confirm-project <project-id> --plan <fingerprint> --operator "<your full name>" \
 *   --owner-yes "<the owner's words, date and time>" --out <new-directory> --i-understand-this-writes
 *
 * Times are the school's: "YYYY-MM-DD HH:MM", 24 hours.
 *
 *   node scripts/maintenance-mode.mjs --project <project-id> --status
 *       # Where it stands. Takes nothing else.
 *
 *   1. ... --project <project-id> --close --kind release --closes-at "2027-01-12 22:30" --reopens-at "2027-01-13 00:30"
 *       # Looks at every student's deadlines, class periods, Tests, Live Challenges and the My Path
 *       # week, from 10 minutes before to 10 minutes after. Written, the notice goes up. It does
 *       # not close yet.
 *       #   --kind release   opens by itself at that time, at most 4 hours after closing
 *       #   --kind data      a purge, a restore or a labelling: stays closed past that time until
 *       #                    --reopen, and opens by itself 12 hours after closing
 *       # Planned: a full day of notice, and between 22:05 and 05:00 or on a day without classes.
 *       # --emergency "<reason>": 30 minutes of notice, any hour, over a deadline, a class period
 *       # or a Live Challenge. A running timed Test is never passed over.
 *
 *   2. ... --project <project-id> --confirm
 *       # THE LAST LOOK, in the last 15 minutes. Without it nothing closes.
 *
 *   ... --project <project-id> --extend --reopens-at "2027-01-13 01:30"     # a later return time
 *   ... --project <project-id> --reopen                                      # open now, or call it off. Needs no --owner-yes
 *   ... --project <project-id> --let-in <uid> [--let-in <uid>]               # the whole list of made-up accounts let in; --let-in-nobody removes it
 *
 *   ... --project <project-id> --guard --receipt <maintenance-receipt.json>  # beside a restore: one look
 *       # With --execute --confirm-project <project-id> --i-understand-this-writes it stays running,
 *       # looks every 5 seconds, and puts today's closing back if the restore replaces it.
 *
 * It names every daily or weekly job a closing skips: before it is set, in --status, and as MathMaster is opened.
 *
 * It works only when the released server has the hold and its switch is on.
 * Run only by the owner, or the one person the owner names, on the owner's yes each time.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';

import { firestoreValues, keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import {
  MAINTENANCE_ACCESS_PATH, MAINTENANCE_FLAG_PATH, MaintenanceRefused, MaintenanceWriteUncertain, applyPlan, guardOnce, guardReceiptProblems,
  planClosing, planConfirm, planExtend, planLetIn, planReopen, readFacts, readRecord, schoolTimeMs, schoolTimeText,
} from './lib/maintenanceMode.mjs';
import { closedSpan, jobLines } from './lib/maintenanceJobs.mjs';
import { maintenanceFlagProblems, maintenanceStateOf } from '../functions/shared/maintenance.mjs';

const ACTION_FLAGS = ['--status', '--close', '--confirm', '--extend', '--reopen', '--let-in-nobody', '--guard'];
const args = readArguments(process.argv.slice(2), {
  flags: ['--execute', '--i-understand-this-writes', ...ACTION_FLAGS],
  values: ['--project', '--confirm-project', '--kind', '--closes-at', '--reopens-at', '--emergency', '--receipt', '--plan', '--operator', '--owner-yes', '--out'],
  repeated: ['--let-in'],
});
const value = (name) => args.values[name] ?? '';
const execute = args.flags.has('--execute');
const letIn = args.lists['--let-in'];
const chosen = [...ACTION_FLAGS.filter((flag) => args.flags.has(flag)), ...(letIn.length ? ['--let-in'] : [])];
const action = chosen[0] ?? '';
const project = value('--project');
const problems = [...args.problems];
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (chosen.length !== 1) problems.push(`Say one thing to do: ${ACTION_FLAGS.join(', ')} or --let-in.`);

const TAKES = {
  '--close': ['--kind', '--closes-at', '--reopens-at', '--emergency'], '--confirm': ['--emergency'], '--extend': ['--reopens-at', '--emergency'], '--guard': ['--receipt'],
};
for (const name of ['--kind', '--closes-at', '--reopens-at', '--emergency', '--receipt']) {
  if (Object.hasOwn(args.values, name) && !(TAKES[action] ?? []).includes(name)) problems.push(`${name} means nothing with ${action || 'nothing to do'}.`);
}
const needs = { '--close': ['--kind', '--closes-at', '--reopens-at'], '--extend': ['--reopens-at'], '--guard': ['--receipt'] }[action] ?? [];
needs.filter((name) => !value(name)).forEach((name) => problems.push(`${action} needs ${name}.`));
if (execute) {
  if (action === '--status') problems.push('--status only reads.');
  if (project && value('--confirm-project') !== project) problems.push('--execute needs --confirm-project <project-id>, the same project typed a second time.');
  if (!args.flags.has('--i-understand-this-writes')) problems.push('--execute needs --i-understand-this-writes, typed out.');
  if (action !== '--guard') {
    ['--plan', '--operator', '--out', ...(action === '--reopen' ? [] : ['--owner-yes'])].filter((name) => !value(name)).forEach((name) => problems.push(`--execute needs ${name}.`));
  }
} else if (['--confirm-project', '--plan', '--operator', '--owner-yes', '--out'].some((name) => Object.hasOwn(args.values, name)) || args.flags.has('--i-understand-this-writes')) {
  problems.push('--confirm-project, --plan, --operator, --owner-yes, --out and --i-understand-this-writes mean nothing without --execute.');
}
let receipt = null;
if (action === '--guard' && value('--receipt')) {
  try {
    receipt = JSON.parse(fs.readFileSync(value('--receipt'), 'utf8'));
    problems.push(...guardReceiptProblems(receipt, project));
  } catch (error) {
    problems.push(`--receipt could not be read as JSON: ${error.message}`);
  }
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/maintenance-mode.mjs for the forms of this command.');
  process.exit(2);
}

const say = (state, found) => {
  if (!found.exists) return 'OPEN. There is no closing.';
  const why = maintenanceFlagProblems(found.data);
  if (why.length) return `OPEN. There is a record that closes nothing: ${why.join(' ')}`;
  if (state.phase === 'open') return 'OPEN. The record is of a closing that is over, was never looked at again, or is not announced yet. --reopen clears it away.';
  const times = `closes ${schoolTimeText(state.closesAtMs)}, back ${schoolTimeText(state.reopensAtMs)}`;
  if (state.phase === 'closed') return `CLOSED (${state.kind}): ${times}.${state.overdue ? ' PAST ITS TIME.' : ''} It opens by itself at ${schoolTimeText(state.opensByItselfAtMs)}.`;
  return `OPEN, a closing is ${state.phase === 'last-call' ? 'minutes away' : 'announced'} (${state.kind}): ${times}.${found.data.confirmedAt ? '' : ' It closes only after --confirm in the last 15 minutes.'}`;
};
/** The jobs a closing that is set skips, from its time to its return time, or to now when it is late. */
const jobsOf = (state, nowMs) => (state.closesAtMs === null ? [] : jobLines({ fromMs: state.closesAtMs, toMs: Math.max(state.reopensAtMs, Math.min(nowMs, state.opensByItselfAtMs)) }));
/** The jobs it has skipped, as MathMaster is opened: every server program knows within 30 seconds. */
const jobsMissed = (data, nowMs) => {
  const span = closedSpan(data, nowMs + 30_000);
  return span ? jobLines(span) : [];
};
const AFTER = {
  close: (state) => `The notice is up. In the last 15 minutes before ${schoolTimeText(state.closesAtMs)} run --confirm: without it nothing closes.`,
  confirm: (state) => `It closes at ${schoolTimeText(state.closesAtMs)}. Work may start 18 minutes and 30 seconds later, at ${schoolTimeText(state.closesAtMs + 19 * 60_000)}: 30 seconds for every server program to notice, 9 minutes for a request already running, 9 more for what it set off. Then check that an ordinary person is refused and that the every-minute jobs log "held".`,
  extend: (state) => `It is back at ${schoolTimeText(state.reopensAtMs)}.`,
  reopen: () => 'MathMaster is open within 30 seconds. Check that an ordinary call answers, that the every-minute jobs ran without errors, and that waiting answers arrived.',
  'let-in': () => 'The list is written.',
};

try {
  const { db } = openDatabase(project);
  const values = firestoreValues();
  if (action === '--status') {
    const found = await readRecord(db, MAINTENANCE_FLAG_PATH);
    const state = maintenanceStateOf(found.data, Date.now());
    console.log(say(state, found));
    (state.phase === 'open' ? jobsMissed(found.data, Date.now()) : jobsOf(state, Date.now())).forEach((line) => console.log(`  - ${line}`));
    process.exit(0);
  }
  if (action === '--guard') {
    if (!execute) {
      const found = await readRecord(db, MAINTENANCE_FLAG_PATH);
      console.log(`DRY RUN. Nothing was written. Now: ${say(maintenanceStateOf(found.data, Date.now()), found)}`);
      process.exit(0);
    }
    console.log('Guarding. Leave this running until the restore is over; Ctrl+C stops it.');
    let failures = 0;
    for (;;) {
      try {
        const look = await guardOnce({ db, values, receipt, nowMs: Date.now() });
        failures = 0;
        if (look.wrote || look.done) console.log(`${new Date().toISOString()} ${look.why}`);
        if (look.done) process.exit(0);
      } catch (error) {
        failures += 1;
        console.error(`${new Date().toISOString()} LOOK FAILED (${failures} in a row): ${error.message}`);
      }
      await new Promise((resolve) => { setTimeout(resolve, 5000); });
    }
  }

  const place = action.startsWith('--let-in') ? MAINTENANCE_ACCESS_PATH : MAINTENANCE_FLAG_PATH;
  const found = await readRecord(db, place);
  const nowMs = Date.now();
  const stamp = (ms) => values.Timestamp.fromMillis(ms);
  const facts = ['--close', '--confirm', '--extend'].includes(action) ? await readFacts(db, { FieldPath: values.FieldPath, nowMs }) : null;
  const common = { project, found, facts, nowMs, stamp, emergency: value('--emergency') };
  const plan = {
    '--close': () => planClosing({ ...common, kind: value('--kind'), closesAtMs: schoolTimeMs(value('--closes-at')) ?? Number.NaN, reopensAtMs: schoolTimeMs(value('--reopens-at')) ?? Number.NaN }),
    '--confirm': () => planConfirm(common),
    '--extend': () => planExtend({ ...common, reopensAtMs: schoolTimeMs(value('--reopens-at')) ?? Number.NaN }),
    '--reopen': () => planReopen(common),
    '--let-in': () => planLetIn({ project, uids: letIn, found }),
    '--let-in-nobody': () => planLetIn({ project, uids: [], found }),
  }[action]();
  // What the scheduled jobs do: said, never written, and no part of the plan's fingerprint.
  const jobs = plan.reasons.length ? [] : action === '--reopen' ? jobsMissed(found.data, nowMs) : plan.after.exists && place === MAINTENANCE_FLAG_PATH ? jobsOf(maintenanceStateOf(plan.after.data, nowMs), nowMs) : [];

  if (!execute) {
    console.log(`DRY RUN. Nothing was written. ${place} in project "${project}".`);
    if (place === MAINTENANCE_FLAG_PATH) console.log(`  now: ${say(maintenanceStateOf(found.data, nowMs), found)}`);
    plan.findings?.notes.forEach((note) => console.log(`  - ${note}`));
    if (plan.reasons.length) throw new MaintenanceRefused(plan.reasons);
    plan.findings?.inside.forEach((entry) => console.log(`  PASSED OVER, for the emergency: ${entry}`));
    console.log(plan.after.exists ? `  would write: ${JSON.stringify(Object.fromEntries(Object.entries(plan.after.data).map(([key, entry]) => [key, typeof entry?.toMillis === 'function' ? schoolTimeText(entry.toMillis()) : entry])))}` : '  would delete the record');
    jobs.forEach((line) => console.log(`  - ${line}`));
    console.log(`PLAN FINGERPRINT: ${plan.fingerprint}`);
    console.log('To write it: the same command with --execute and the rest (see the top of this file).');
    process.exit(0);
  }
  await applyPlan({
    db, values, plan, fingerprint: value('--plan'), operator: `${value('--operator')} (${machineUser() || 'unknown machine user'})`, ownerYes: value('--owner-yes'),
    outDir: value('--out'), confirmWrites: args.flags.has('--i-understand-this-writes'), tool: toolVersion('scripts/maintenance-mode.mjs'),
  });
  console.log(`WRITTEN: ${plan.action}. ${AFTER[plan.action](maintenanceStateOf(plan.after.data, nowMs))}`);
  jobs.forEach((line) => console.log(`  - ${line}`));
  console.log(`Receipt: ${value('--out')}`);
  process.exit(0);
} catch (error) {
  if (error instanceof MaintenanceRefused) {
    console.error('REFUSED. Nothing was written.');
    error.reasons.forEach((reason) => console.error(`  - ${reason}`));
  } else if (error instanceof MaintenanceWriteUncertain) console.error(`${error.written ? 'WRITTEN' : 'OUTCOME UNKNOWN'}. ${error.message}`);
  else console.error(`Stopped: ${error.message}`);
  process.exit(1);
}
