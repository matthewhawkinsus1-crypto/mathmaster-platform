# CI speed: what to do after the split (report, nothing built)

Numbers from GitHub's jobs API (REST) for two real runs:

- **PR #842**, head a56db5c76, run 50509107394: 73 jobs ran, 735 runner minutes, 51.3 minutes from the first job
  queued to the last done; median queue wait 15.3 minutes, 46 jobs waited over 10.
- **main**, e27bcdda3, run 50515556893: 89 jobs ran (92 listed, 3 skipped), 819 runner minutes, 57.2 minutes wall;
  median queue wait 17.0 minutes, 58 jobs waited over 10.

"Setup" below is GitHub's "Set up job" plus checkout plus `.github/actions/setup` plus `npm --prefix functions ci`
where a job has it, as the step timings give them.

## 1. The next three longest jobs: is a split cheap?

| Job | PR #842 | main | What it is | Split |
| --- | ---: | ---: | --- | --- |
| Student Runtime Browser Gates / student-runtime-3 | 22.0 | 19.6 | 15 independent driver steps: the longest 4.5 (unfinished entry), 2.8 (Chromebook swap), 2.4, 1.9, 1.9, 1.9, 1.8, 1.6, the rest under 1 | **Cheap.** Move about half the steps (by time) to a new `student-runtime-4`, the way runtime-1..3 already are: two jobs of about 11. Each step is its own driver (`node tests/browser/<driver>.mjs`) against the one harness server the job starts first: the new job copies that start step. About 1 runner minute of setup more. |
| Accessibility Certification / browser-accessibility-math-tools-lab | 19.8 | 19.8 | Three steps: certify the Lab 5.8, contrast over gradients 6.5, contrast on a dark device 6.5 | **Cheap.** Three jobs, one step each, about 7 minutes each (or two: 5.8 + 6.5 and 6.5). Each step reads its own baseline; the job's harness start is copied. About 2 runner minutes more. |
| Accessibility Certification / browser-large-text | 19.6 | 19.2 | One step: `studentShellLargeText.mjs --check=text` (the student's screens), 18.7 | **Cheap.** The same driver already takes `--shard=N/M`: the teacher's run is `browser-teacher-large-text` as a matrix of three (`--check=text,targetsize --teacher --shard=${{ matrix.shard }}/3`). The same matrix of 2 or 3 here. Its artifact name needs the shard, as the teacher's has. |

After these, the floor of a full run would be the platform test shards 3 and 4 (18.4 and 17.8 on main, 18.8 and
16.7 on #842) and pass3-student-screens-2 (19.5 on #842). `test:platform` is sharded by node across four runners
(`--test-shard=N/4`, by file name, not by time): going to six shards is the matrix list and the `/4` in its `--test-shard` (no test pins the count); its runner cost is about 1.3 minutes of setup per shard (it runs `npm --prefix functions ci`).

## 2. Jobs under 3 minutes that could be merged

| | PR #842 | main |
| --- | ---: | ---: |
| Jobs under 3 minutes | 12 | 22 |
| Their runner minutes | 19.1 | 36.6 |
| Of which setup | 7.6 | 14.1 |

Without `Changed areas` and `CI gate` (which must stay their own jobs): 10 on #842, 20 on main. They are:

- **Universal Work View Stage 4 Certification / certify (×8 devices)** (corrected 2026-12-19: eight, not nine): 1.2 to 2.7 minutes each, about 0.7 to 1.0 of
  it setup. One job looping over the eight devices would be about 11 minutes and free seven runner slots; or three
  jobs of three devices (about 5 minutes each) to free six slots and stay under the 10-minute bar. The gain is
  about 6 runner minutes and, more usefully, six to eight fewer jobs in a queue whose median wait is 15 to 17 minutes.
- **Student and Teacher Journeys**: question-editor 2.3 to 2.9, radical-server-grading 2.3 to 2.5, submit-and-finish
  2.0 to 2.2, teams-family-emails 1.7 to 2.1, accommodation-review 1.1: five jobs, about 10 minutes together. One
  job of about 7 to 8 minutes (each starts its own harness) frees four slots. This workflow can be called in part
  (`only`, `AREA_PARTS` names its `every-question-renders` job): the merged job needs its own `only` condition,
  and none of the five may be a part a lessons change runs alone (today none is).
- **Student Pass 3 Emulator Journeys**: pass3-test-cycle-lifecycle 2.7 to 2.8, pass3-systems-rush-screens 1.8: one
  job of about 4 frees one slot.
- **Student Runtime Browser Gates / radical-workshop** 2.4 to 2.6: could join a runtime job that is short.
- **Switch ledger** 0.6, **answer-acceptance** 0.4 to 0.5, **Algebra certify-candidate** 0.4, **Path Tool
  secured-tool-browser-contract** 1.3: tiny, but the ledger needs the whole history (`fetch-depth: 0`) and the
  other two are separate workflows with their own areas (a draft runs them); merging them changes the plan's
  wiring, not just the YAML. Not worth it for about 2 runner minutes.

Merging Work View's nine and the journeys' five would take about 12 jobs out of a full run (99 after the split
down to about 87) for about 10 runner minutes saved. The real win is the queue: with about 20 jobs at a time,
every slot freed moves a long job forward.

## 3. Would a shared build artifact cut per-job setup?

Mostly **no**, by these numbers:

- Setup is already small: 52.8 of #842's 735 runner minutes (7%), 58.9 of main's 819; per job 0.3 to 1.2 minutes.
  `.github/actions/setup` restores `node_modules` from a cache keyed on the lockfile and Playwright from a cache;
  there is no `npm ci` from the network on a warm cache.
- The browser jobs do not build: they start Vite dev servers (`npx vite ...`) on the sources. A built `dist/` would
  serve none of them without changing every harness to serve a build, which changes what is tested.
- What could be shared: `npm --prefix functions ci` (about 0.1 to 0.4 minutes in the suite jobs), as a cached
  `functions/node_modules` like the root one. Worth a few runner minutes a run, not wall time.
- The one build that runs is `audits-and-builds` (5.4 minutes, its builds about half of it), and nothing else
  consumes its output.

What costs time is the queue, not setup: on #842 the median job waited 15.3 minutes for a runner, and the run's
wall time (51 minutes) is the longest job plus that wait. After the split the longest job is about 22 (student-runtime-3);
splitting the three above brings it to about 19 (platform shards 3 and 4), and fewer short jobs shortens the wait.
