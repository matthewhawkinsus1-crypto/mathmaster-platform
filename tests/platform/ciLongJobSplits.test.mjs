// THE NEXT THREE LONG JOBS, SPLIT: EVERY STEP STILL RUNS, ONCE.
//
// After the Firestore certifications and the theme walks (ciFirestoreSplit.test.mjs, forcedColors.test.mjs), the
// longest jobs on main's run of 2026-12-19 (e27bcdda3) were student-runtime-3 (19.6 minutes, eighteen drivers in a
// row), browser-accessibility-math-tools-lab (19.8: three steps of about six) and browser-large-text (19.2: one
// sweep). They are side-by-side jobs now: student-runtime-3 and -4, a job per step of the Lab's, and the large-text
// sweep in three shards (studentShellLargeText.mjs --shard, whose slices together walk every screen once:
// accessibilityCiShards.test.mjs). This pins each old job's steps, by name and command, as they were at 7001f5fb6,
// and holds the new jobs to them: every step present, exactly once, with its command, running after a failure where
// it is not its job's first, after the servers it had.

import assert from 'node:assert/strict';
import test from 'node:test';

import { jobsOf, readWorkflow, stepsOf } from './helpers/ciWorkflows.mjs';

const SPLITS = [
  {
    workflow: 'student-runtime-browser-gates.yml',
    was: 'student-runtime-3',
    jobs: ['student-runtime-3', 'student-runtime-4'],
    servers: ['Start the harness server'],
    steps: [
      ['A judgment the student is asked to make starts unanswered and earns nothing unanswered', 'node tests/browser/unansweredChoiceGates.mjs'],
      ['Graph analysis fields are named, and the keyboard route offers only what is there', 'node tests/browser/graphKeyboardRoute.mjs'],
      ['On a phone, plane text is readable and a missed drag keeps the line', 'node tests/browser/planePhoneReach.mjs'],
      ['A point lands where it was put, the plane stays put, and a point can be dragged', 'node tests/browser/plotInteraction.mjs'],
      ["The plane's hover readout closes on Escape", 'node tests/browser/planeReadoutEscape.mjs'],
      ["The progress wheels' detail closes on Escape", 'node tests/browser/wheelEscape.mjs'],
      ['Self-disabling tool controls keep keyboard focus', 'node tests/browser/focusSafeToolControls.mjs'],
      ['A composed question with a graph step survives a Chromebook swap', 'node tests/browser/composedDraftRestore.mjs'],
      ['Opening a question is not an edit, in every certified family', 'node tests/browser/draftEditTime.mjs'],
      ['A fraction key drawn from a template is graded by one rule', 'node tests/browser/fractionTemplateGrading.mjs'],
      ['An unfinished or over-long entry cannot be submitted, and the box says why', 'node tests/browser/typedEntryRefusal.mjs'],
      ['A closed question stays closed after its module fails', 'node tests/browser/moduleRecoveryLock.mjs'],
      ['Enter on a closed question goes on only from the page', 'node tests/browser/closedQuestionEnter.mjs'],
      ['Figures say what they show, from the accessibility tree', 'node tests/browser/figureDescriptions.mjs'],
      ['Each math keypad is one Tab stop', 'node tests/browser/mathKeypadToolbar.mjs'],
      ['Focus that leaves a math box stays where it went', 'node tests/browser/mathBoxFocus.mjs'],
      ['Information you need stays reachable in Work View', 'node tests/browser/workViewReference.mjs'],
      ['A production build serves the math fonts', 'node tests/browser/mathFontsProduction.mjs'],
    ],
  },
  {
    workflow: 'accessibility-certification.yml',
    was: 'browser-accessibility-math-tools-lab',
    jobs: ['browser-accessibility-math-tools-lab', 'browser-accessibility-math-tools-lab-contrast', 'browser-accessibility-math-tools-lab-contrast-dark'],
    servers: ['Start the in-memory app harness'],
    steps: [
      ["Certify the Lab's other tools and their Work Views (WCAG 2.1 AA, ratchet)", 'npm run certify:accessibility'],
      ["Contrast over gradients in the Lab's other tools and their Work Views (axe's undecided nodes, measured)", 'npm run review:contrast'],
      ["Contrast in the Lab's other tools and their Work Views on a dark device (axe's verdicts against their baseline, the undecided measured)", 'npm run review:contrast'],
    ],
  },
  {
    workflow: 'accessibility-certification.yml',
    was: 'browser-large-text',
    jobs: ['browser-large-text'],
    servers: ['Start the standalone harness server', 'Start the in-memory app harness'],
    // One sweep, now a slice of it per job of the matrix: the same command and the slice.
    shards: 3,
    steps: [['Large text, reflow and text spacing', 'node tests/browser/studentShellLargeText.mjs --check=text']],
  },
];

const nameOf = (step) => step.match(/^ {6}- name: (.+)$/m)?.[1] ?? null;
const runOf = (step) => step.match(/^ {8}run: (.+)$/m)?.[1]?.trim() ?? null;

for (const split of SPLITS) {
  test(`${split.workflow} ${split.was}: every step it had runs in ${split.jobs.join(', ')}, exactly once`, () => {
    const jobs = jobsOf(readWorkflow(split.workflow));
    const found = [];
    for (const job of split.jobs) {
      assert.ok(jobs[job], `${split.workflow} has a job ${job}`);
      const steps = stepsOf(jobs[job]);
      // The servers its steps call, started before the first of them.
      const firstTest = steps.findIndex((step) => split.steps.some(([name]) => name === nameOf(step)));
      assert.ok(firstTest >= 0, `${job} runs at least one of the steps`);
      for (const server of split.servers) {
        const at = steps.findIndex((step) => nameOf(step) === server);
        assert.ok(at >= 0 && at < firstTest, `${job} starts "${server}" before its first step`);
      }
      assert.match(jobs[job], /^ {6}- uses: \.\/\.github\/actions\/setup\n {8}with: \{ browser: "true" \}$/m, `${job}: the shared setup, with the browser`);
      steps.forEach((step, at) => {
        const pinned = split.steps.find(([name]) => name === nameOf(step));
        if (!pinned) return;
        found.push(pinned[0]);
        const command = split.shards ? `${pinned[1]} --shard=\${{ matrix.shard }}/${split.shards}` : pinned[1];
        assert.equal(runOf(step), command, `${job} "${pinned[0]}": its command`);
        if (at > firstTest) assert.match(step, /^ {8}if: \$\{\{ !cancelled\(\) \}\}$/m, `${job} "${pinned[0]}" runs whatever the step before it did`);
      });
      if (split.shards) {
        const shards = JSON.parse(jobs[job].match(/^ {8}shard: (\[[\d, ]*\])$/m)?.[1] ?? 'null');
        assert.deepEqual(shards, Array.from({ length: split.shards }, (_, at) => at + 1), `${job}: every slice, 1 to ${split.shards}`);
        assert.match(jobs[job], /^ {6}fail-fast: false$/m, `${job}: one shard failing does not cancel the others`);
        assert.match(jobs[job], /^ {10}name: \S+-\$\{\{ matrix\.shard \}\}$/m, `${job}: each shard keeps its own report`);
      }
    }
    assert.deepEqual([...found].sort(), split.steps.map(([name]) => name).sort(), 'every step of the old job, once, and no other');
    // Not run a second time by a job outside the split.
    const elsewhere = Object.entries(jobs).filter(([job]) => !split.jobs.includes(job))
      .flatMap(([job, text]) => stepsOf(text).filter((step) => split.steps.some(([name]) => name === nameOf(step))).map((step) => `${job}: ${nameOf(step)}`));
    assert.deepEqual(elsewhere, []);
  });
}
