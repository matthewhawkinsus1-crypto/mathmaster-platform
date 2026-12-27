#!/usr/bin/env node
/*
 * THE DEMO DISTRICT'S PEOPLE: training teachers, classes and spare made-up students, and its own settings, written as the
 * administrator's own functions write them, each carrying the demo district
 * (docs/plans/2026-12-17-demo-people-writer-design.md; scripts/lib/demoPeopleWriter.mjs says how).
 *
 *   node scripts/write-demo-people.mjs --input <private file> --project <project-id> --confirm-project <project-id> \
 *        --operator-email <your email> --readiness <report.json> --out <new-directory>
 *       # THE DRY RUN. Reads the project, writes nothing to it. Prints the counts, every refusal at once, and a
 *       # PLAN FINGERPRINT; writes the plan (it names the made-up people) to <out>/demo-people-plan.json.
 *
 *   ... the same command ... --execute --plan <fingerprint> --operator "<your full name>" \
 *        --confirm "WRITE <n> DEMO PEOPLE TO mathmaster-demo"
 *       # WRITES the plan, one batch per class, every write a create, journaled in --out (a new directory).
 *
 *   ... the same command as the run that was cut off ... --resume
 *       # finishes that run from its journal; a class already written is never sent again.
 *
 *   ... the same command ... --add
 *       # ADDS PEOPLE LATER. The input holds only what is new: teachers with their classes, classes for a teacher
 *       # already there, or { "addTo": "<class id>", "students": <n> }. Numbered on from what is there; nobody there
 *       # is changed. Dry run, --execute and --resume as above; the confirmation says ADD. Keep --out: its undo is
 *       # scripts/undo-demo-people.mjs --run <that directory>, while nobody has used the added people.
 *
 * IT REFUSES, before anything is written, unless: the district is the demo district and its record carries
 * demo: true; every id is in the made-up block; every teacher is on the demo record's one email domain; this
 * checkout has claimRequired on and the scheduled jobs' rule ready for two districts; the rules' flag reads
 * enforced and a first-district readiness report under 30 minutes old (--expect enforced=true) says so; and
 * nothing it would write is already there. At --execute against a live project, this checkout must be exactly the commit
 * the deployed functions run, with nothing uncommitted (the purge tool's check: guard 7 judges this checkout's switches).
 * The input file and --out must be private and outside the repository.
 *
 * Its way back is the existing tools': the end mark, export and purge-district-data for the students, classes and
 * staff records, then purge-district-accounts for the sign-in accounts (not purge-students, which refuses a district
 * outside the program's list). The demo record waits 0 days.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';

import { decideBackend, firestoreValues, keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, outsideRepositoryProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { districtTenancy } from '../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { browserCarriesDistrictInThisCheckout } from './lib/districtReadiness.mjs';
import { readCheckout } from './lib/deploymentVouches.mjs';
import { fileURLToPath } from 'node:url';
import { readAddFacts } from './lib/demoPeopleAdding.mjs';
import {
  DEMO_STUDENT_ID_RANGE, DemoPeopleRefused, JOURNAL_FILE, PLAN_FILE, buildPlan, deploymentProblems, planCounts, readInput, runDemoPeople,
} from './lib/demoPeopleWriter.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--execute', '--resume', '--add'],
  values: ['--input', '--project', '--confirm-project', '--operator-email', '--readiness', '--out', '--plan', '--operator', '--confirm'],
});
const execute = args.flags.has('--execute');
const resume = args.flags.has('--resume');
const add = args.flags.has('--add');
const value = (flag) => args.values[flag] ?? '';
const project = value('--project');
const outDir = value('--out');

const problems = [...args.problems];
keepOutputPrivate();
for (const flag of ['--input', '--project', '--confirm-project', '--operator-email', '--readiness', '--out']) {
  if (!value(flag)) problems.push(`${flag} is needed.`);
}
if (project && value('--confirm-project') && value('--confirm-project') !== project) problems.push('--confirm-project must be the same project as --project, typed a second time.');
if (outDir && outputPlaceProblem(outDir)) problems.push(outputPlaceProblem(outDir));
if (value('--input') && outsideRepositoryProblem(value('--input'), '--input')) problems.push(outsideRepositoryProblem(value('--input'), '--input'));
if (execute) {
  for (const flag of ['--plan', '--operator', '--confirm']) if (!value(flag)) problems.push(`--execute needs ${flag}.`);
  if (outDir && fs.existsSync(outDir) && !resume && fs.existsSync(path.join(outDir, JOURNAL_FILE))) problems.push(`--out ${outDir} already holds a run's journal: give a new directory, or --resume to finish that run.`);
  if (resume && outDir && !fs.existsSync(path.join(outDir, JOURNAL_FILE))) problems.push(`--resume needs the cut-off run's --out, with its journal: ${outDir} has none.`);
} else {
  const meaningless = ['--plan', '--operator', '--confirm'].filter((flag) => Object.hasOwn(args.values, flag));
  if (meaningless.length || resume) problems.push(`${[...meaningless, ...(resume ? ['--resume'] : [])].join(', ')} mean nothing without --execute.`);
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/write-demo-people.mjs for the forms of this command.');
  process.exit(2);
}

const privateFileProblem = (file) => {
  try {
    const mode = fs.statSync(file).mode & 0o077;
    return mode ? `${file} can be read by others (mode ${(fs.statSync(file).mode & 0o777).toString(8)}): make it private (chmod 600).` : null;
  } catch {
    return `${file} cannot be read.`;
  }
};
const fileProblem = privateFileProblem(value('--input'));
if (fileProblem) {
  console.error(`${fileProblem}\nNothing was read or written.`);
  process.exit(2);
}
const read = readInput(fs.readFileSync(value('--input'), 'utf8'), { add });
if (read.problems.length) {
  console.error(`REFUSED. The input has ${read.problems.length} problem(s); nothing was read or written:\n  - ${read.problems.join('\n  - ')}`);
  process.exit(1);
}
let report;
try {
  report = JSON.parse(fs.readFileSync(value('--readiness'), 'utf8'));
} catch {
  console.error(`--readiness ${value('--readiness')} cannot be read as a report. Nothing was read or written.`);
  process.exit(2);
}

/** The plan, checked against --plan and --confirm: at once, or (--add) once what is there has been read. */
const makePlan = (facts = null) => {
  let plan;
  try {
    plan = buildPlan({ input: read.input, project, operatorEmail: value('--operator-email').trim().toLowerCase(), add: facts });
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
  if (execute && value('--plan') !== plan.fingerprint) {
    console.error(`REFUSED. --plan does not match the plan made now: the input, the project${facts ? ', the people already there' : ''} or the operator email changed since the dry run. Run the dry run again and read it. Nothing was written.`);
    process.exit(1);
  }
  const counts = planCounts(plan);
  const confirmation = `${facts ? 'ADD' : 'WRITE'} ${counts.teachers + counts.students} DEMO PEOPLE TO ${plan.district}`;
  if (execute && value('--confirm') !== confirmation) {
    console.error(`REFUSED. --confirm must be typed exactly: "${confirmation}". Nothing was written.`);
    process.exit(1);
  }
  return { plan, counts, confirmation };
};
const made = add ? null : makePlan();

// Guard 16, before anything opens: at --execute against a live project, this checkout must be exactly what the
// deployed functions run, clean (the purge tool's check), because guard 7 judges this checkout's switches.
const decision = decideBackend({ project, services: ['firestore'] });
if (decision.problems.length) {
  decision.problems.forEach((problem) => console.error(problem));
  process.exit(2);
}
const deployment = await deploymentProblems({ execute, backend: decision.backend, project, checkout: execute && decision.backend === 'live' ? readCheckout(fileURLToPath(new URL('..', import.meta.url))) : null });
if (deployment.length) {
  console.error(new DemoPeopleRefused(deployment).message);
  process.exit(1);
}
if (!execute && decision.backend === 'live') console.log('Note: --execute will refuse unless this checkout is exactly the commit the deployed functions run, with nothing uncommitted (guard 16).');
const { db } = openDatabase(project);
const { FieldValue } = firestoreValues();
const journaled = add && resume ? JSON.parse(fs.readFileSync(path.join(outDir, JOURNAL_FILE), 'utf8')).add : null;
if (add && resume && !journaled) {
  console.error(`REFUSED. The run in --out ${outDir} was not an --add run: finish it without --add. Nothing was written.`);
  process.exit(1);
}
const { plan, counts, confirmation } = made ?? makePlan(journaled ?? await readAddFacts({ db, district: read.input.district, teachers: read.input.teachers, range: DEMO_STUDENT_ID_RANGE }));
console.log(JSON.stringify({ project, district: plan.district, counts }, null, 2));
if (execute) fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
let result;
try {
  result = await runDemoPeople({
    db, plan, report, switches: districtTenancy(), browserCarriesDistrict: browserCarriesDistrictInThisCheckout(), firstDistrict: resolveDistrictProfile().id,
    execute, resume, outDir, serverTime: FieldValue.serverTimestamp(),
    operator: `${value('--operator')} (${machineUser() || 'unknown machine user'})`, tool: toolVersion('scripts/write-demo-people.mjs'),
  });
} catch (error) {
  console.error(error instanceof DemoPeopleRefused ? error.message : `STOPPED: ${error.message}\nRun the same command with --resume to finish; nothing is written twice.`);
  process.exit(1);
}
if (!result.written) {
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  fs.writeFileSync(path.join(outDir, PLAN_FILE), `${JSON.stringify(plan, null, 2)}\n`, { mode: 0o600 });
  console.log(`\nPLAN FINGERPRINT for project ${project}: ${plan.fingerprint}`);
  console.log(`Dry run: nothing was written to the project. The plan (it names the made-up people) is in ${path.join(outDir, PLAN_FILE)}.`);
  console.log(`To write it, add --execute --plan ${plan.fingerprint} --operator "<your full name>" --confirm "${confirmation}" and a new --out.`);
  process.exit(0);
}
console.log(JSON.stringify(result.receipt, null, 2));
console.log(`\nWRITTEN. Receipt and journal in ${outDir}.`);
if (add) console.log('NOTE: the demo\'s own settings were left as they are. A class added now starts at the first pacing part, and a course the demo did not have has no Library folders: set both as the demo teacher.');
