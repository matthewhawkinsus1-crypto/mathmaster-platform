# CI repair: why "CI queue" never starts, and where the runner minutes go

Lane `claude/lane-ci-repair`, 22 December 2026. Nothing here is on main: the fix is a patch
file, `slice-patches/ci-repair-queue.patch` (its `.md` beside it has the base commit, the
tree after and the sha256). No run was cancelled, re-run or started to find any of this.

## 1. "CI queue" has never started

**What was seen.** Every run of `.github/workflows/ci-queue.yml` ends in "startup failure" with
no job and no log: 135 of 135, from its first run on 2026-12-07 (the merge of the pull request
that added it) to 2026-12-22. It never succeeded, so nothing "changed": the file has two
commits, both from 2026-12-07. Nobody has run it by hand.

**What it is not.** The file is valid (actionlint passes it). `ci.yml` uses the same checkout
action and runner and starts. `nightly-failure-issue.yml` also asks for a write permission and
has a concurrency key built from the event, and starts.

**What it is, most likely.** It is the repository's only `pull_request_target` workflow, and
GitHub blocks that event by default in public repositories since 2026-12-02, unless an Actions
event policy allows it (GitHub changelog, 2026-11-02 and 2026-12-02: a blocked workflow gets "a
failed run with an error annotation" and does not execute). The repository is public and the
workflow arrived five days after that date.

**Not confirmed from the run itself.** The annotation that names the reason is on the run's
page and needs a signed-in reader; this lane could reach neither it, the Actions settings, nor
GitHub's own pages (the changelog was read through search results only). **To confirm:** the
owner opens any run of CI queue (for example 51141084276) signed in and reads the line at the
top.

**A second fault behind the first.** Even started, it would have cancelled nothing. The script
picks a pull request's runs by the number GitHub lists on each run, and GitHub lists a number
only while the pull request is open: on 2026-12-22 all 27 runs of merged pull requests listed
none, all 51 runs of open ones listed theirs. A closed pull request is the only kind the
workflow is ever asked about.

**What it cost.** On 2026-12-22, nothing: no job of a closed pull request ran after it closed
(a pull request is merged after its gate, so its run has finished). The cost is the case it was
written for, a pull request closed or merged with a long run still going, and the day the queue
has to be cleared by hand.

**The fix (in the patch, second cut).** The owner's ruling on Q228, 22 December: no repository
setting is changed, so the `pull_request_target` trigger is removed.

- The workflow runs on every push to main (a merge is one, and nothing blocks it) and by hand. It
  runs no test.
- On each push it sweeps the runs closed pull requests left behind: unfinished runs that list no
  pull request, on a branch of this repository whose pull requests into main are all closed, at
  a closed pull request's head commit. A branch with an open pull request is left alone, and a
  run that lists any pull request is never taken, so two pull requests on one commit stay apart
  (the fault #740's review found).
- **Not covered:** a pull request closed without merging keeps its runs until the next push to
  main, or until someone clears it by hand with its number. A timed sweep would bound that wait
  with no setting; it is not in the patch (`slice-patches/ci-repair-queue.md` has the options).

## 2. CI did not stop; it was full

The first reading was that no job started after 18:44 UTC. Read by job, they never stopped:

| 10 minutes from | 17:50 | 18:00 | 18:10 | 18:20 | 18:30 | 18:40 | 18:50 | 19:00 | 19:10 | 19:20 | 19:30 | 19:40 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Jobs started | 49 | 79 | 49 | 56 | 41 | 55 | 48 | 44 | 48 | 54 | 56 | 45 |

A run is "pending" or "queued" as a whole while its jobs wait in a lane, even with other jobs
of it running, so the count of runs "in progress" says nothing. At 19:55: 40 jobs running, 76
queued for a runner, about 1,000 held in lanes, in 24 unfinished runs. Of the 21 lane-and-workflow
groups with a run waiting or working, 20 had exactly one run with jobs running or queued, which
is the lanes working as written. One (Interactive Capability, lane 1) showed a run held and none
active; the jobs were read over five minutes, not at one instant, so this is most likely one run
handing the lane to the next. It was not followed up.

**What would tell a stall from a full pool**, and now does (`scripts/ci-queue-health.mjs`, in
the patch; it only reads): has any job started in the last 20 minutes? If not: jobs `queued`
with nothing running is GitHub's runners; nothing queued and nothing running with jobs
`pending` is our lanes holding each other; jobs still running is long jobs holding the pool.

## 3. Where the runner minutes went (2026-12-22, 00:00 to 20:00 UTC)

100 runs of CI, 3,861 jobs that got a runner, **31,200 runner minutes**. The pool is **40** jobs
at a time, not the 20 `docs/ci.md` said: it stood at exactly 40 for about nine hours and never
passed it.

| | Runner minutes | Share |
| --- | --- | --- |
| Main: 18 finished full runs, about 840 each, and one still going (22 merges; 2 runs replaced while waiting, 1 not begun) | 15,900 | 51% |
| Pull requests: 21 runs that passed | 11,800 | 38% |
| Pull requests: runs still going at 20:00 | 2,500 | 8% |
| Pull requests: 6 runs that failed | 690 | 2% |
| Pull requests: 28 runs cancelled by a newer push | 330 | 1% |

By workflow: Accessibility 28%, Student and Teacher Journeys 20%, Full Platform Test Suite 18%,
Student Runtime Browser Gates 15%, everything else 19%.

What is not a test: checkout and setup, 44 seconds a job, 2,700 minutes (8.5%), already cached
(`docs/audits/2026-11-28-ci-throughput.md`). A run repeated on the same commit (a draft marked
ready runs the fast tier again): 530 minutes (1.7%). Runs after a pull request closed: 0.

**So there is no waste to patch out.** The minutes are tests, and the queue at 20:00 was
demand: fifteen ready pull requests opened within ten minutes of 17:50, most of them changing
`src/` (about 700 minutes each), is 10,000 runner minutes, four hours of a 40-job pool with
main's runs in between. This lane did not change what any run tests.

What would cut minutes, each the owner's decision and none in the patch:

1. **Merge in batches.** Main runs everything for every merge, and that is half of the day.
   Merges made together cost one run for the first and one for the last (the ones between are
   replaced while waiting): today's 22 merges in pairs would have been about 11 runs, not 18,
   about 6,000 minutes saved, with every commit that deploys still checked whole.
2. **Keep work in draft until it is finished.** A draft is 59 minutes; a ready `src/` pull
   request is 700 on every push.
3. **Open pull requests a few at a time.** Sixteen at once cost the same minutes, but each one
   waits for all the others.

## What is in the patch

| File | Change |
| --- | --- |
| `.github/workflows/ci-queue.yml` | On a push to main and by hand only; `pull_request_target` removed; `pull-requests: read` |
| `scripts/lib/ciQueue.mjs`, `scripts/ci-cancel-pr-runs.mjs` | A closed pull request's runs by branch and commit; `--closed`, the sweep |
| `scripts/lib/ciQueueHealth.mjs`, `scripts/ci-queue-health.mjs` | New: stuck, or only full |
| `tests/platform/ciPlan.test.mjs`, `ciWorkflow.test.mjs`, `ciQueueHealth.test.mjs` | The cases above; each new assertion was seen to fail with its behaviour broken |
| `docs/ci.md`, `AGENTS.md` | The pool is 40; how the queue clears; "Is it stuck, or only full?" |

Not done: nothing runs the health report on a timer. A scheduled workflow that opens an issue
on exit 2 (as `nightly-failure-issue.yml` does for nightlies) is the next step if wanted.

## 4. "Graph the Line Sprint, 30 students": how often it fails, and whose fault

Asked by the integrator, 22 December 2026, 21:33 UTC. Read only: job lists and job logs. Nothing
was cancelled or re-run by this lane.

The test is `tests/integration/lineGraphLaunch/lineGraphLaunchCertification.test.mjs`, the step
"Certify Graph the Line at class scale against Firestore" in the Full Platform Test Suite.

**How often (8 to 22 December, every run of CI and every attempt).** The step ran 281 times.

| | Ran | Failed |
| --- | --- | --- |
| Main | 88 | 0 |
| Pull requests | 192 | 5 |
| By hand | 1 | 0 |

All five failures are on 21 and 22 December (86 runs on those two days). The 195 runs from 8 to
20 December all passed. The harness's own notes (`deviceFarm.mjs`) record a sighting on 20
December that is not in the run history I could read.

| When (UTC) | Run / job | What failed | Kind |
| --- | --- | --- | --- |
| 21 Dec 16:07 | 50839093463 / 156907881830 | Classic, 35 students: timed out after 25 s waiting for "finished on every screen, with its final standings" | a screen without its final |
| 21 Dec 18:31 | 50865238394 / 156997612934 | Sprint: a Listen stream died, "Received message larger than max (3641053336 vs 17825792)" | transport |
| 22 Dec 19:57 | 51127960481 / 157902062519 (#906) | Sprint: the same, "(3641053408 vs 17825792)" | transport |
| 22 Dec 20:49 | 51127919839 / 157902780106 (#902) | Sprint: `ll-sprint-s28` needed the final standings repair | a screen without its final |
| 22 Dec 20:54 | 51128024942 / 157903072785 | Sprint: `ll-sprint-s08` needed the final standings repair | a screen without its final |

The fifth was not in the integrator's message. Since the repair check has been in the test
(main, 22 December 01:50) the step has run about 65 times: two "needed the repair", one transport
fault. None of the five depends on what the pull request changed (two change only rules files).

**Are the two one cause?** Not shown either way. They are two different signatures on the same
thing, a simulated device's Firestore Listen stream from Node (grpc-js) to the emulator:

- Transport, twice: the stream dies loudly on a mis-framed message. The "length" is four bytes
  from inside a message (`d9 06 10 e0` and `d9 06 10 98`, nearly the same both days).
- A screen without its final, three times: no SDK error at all in the log. One screen heard the
  room finish and did not hear the final standings that the same commit wrote.

A stream that can mis-frame a message could also lose one silently, so one cause is plausible.
Nothing in the logs proves it.

**Is the second the test being fragile on a crowded runner?** Not a crowded runner: each job has
its own machine, and the failing runs were not slow. The sprint's own timings in the two failing
runs (the close 1,224 and 1,236 ms after the last answer; the round 19.8 s) are the same as in a
run where the sprint passed (1,227 ms; 19.8 s).

**Is it the product losing a delivery a class would see?** In the test, yes, by design: the test
runs the screen's real logic, and it fails on purpose when the screen's own repair had to act,
"rather than let the repair hide it". What the logs show for both screens is
`{"asked":1,"read":1,"applied":1}`: the screen heard "finished", had no final after 2.5 s, asked
the server, still had none 5 s after the answer, read the final from the server, and showed it.
So with the Final Standings guard (main since 22 December 01:50; whether it is deployed is not
something this lane can see), the most a class would see is **one student's screen saying
"Loading your final place…" for about eight seconds, then the right place.** Before the guard it
stayed until a reload (the 21 December 16:07 failure is that case).

Whether real devices lose that delivery at all is **not known**, and CI cannot say. The loss
happens on the test's own transport (Node gRPC to the emulator), which is proven faulty twice
this week; a browser uses a different transport (WebChannel) to real Firestore. That makes the
harness the more likely cause. But the screen does reopen its standings listener at the last
round's close, about 150 ms before the finish (`docs/plans/switch-ledger/notes/final-standings-guard.md`),
so the product does depend on that one delivery arriving.

**What would settle it.**

1. In the field: have the screen report its repair counts (asked, read, applied) with the launch
   milestones it already sends. Any real class with a count above zero is the product. Zero over
   many classes is the harness.
2. In CI: on a failure, keep the emulator's `firestore-debug.log` and the device's raw stream
   log. If the emulator sent the final to that screen's target, the test's client lost it; if it
   did not, the emulator did. Either way it is the test side.
3. B3 in the guard's note (the repair call returns the final itself) would cut the eight seconds
   to about three and no longer depend on the stream.

**For the two pull requests.** Their failures say nothing about their changes. The step fails
about one run in twenty at the moment, so a re-run usually passes; that is a judgement on the
test, not a reason to weaken it.

### A different fault, seen once: "every question renders" (22 December, 21:52 UTC)

Not the Sprint test, noted here because it is the same question (test or product?). Pull request
#914, run 51128031674, job 157900068445, "Student and Teacher Journeys / every-question-renders":
1 finding in 508 questions (2,032 screens). Question `m3t2l1h-wu-1`, desktop:
"the driver could not render it: page.evaluate: Execution context was destroyed, most likely
because of a navigation." The other 507 rendered; the job took 5 minutes. #914 changes only
Firestore rules, one Functions file and a rules test, so nothing it touched reaches this screen.

What the log shows: the page navigated or reloaded while the driver was reading it, once. What it
does not show: why. The driver (`tests/browser/everyQuestionRenders.mjs`, the catch that writes
"the driver could not render it") records the first error and does not try the question again,
so one stray reload fails the job. A reload the app itself asked for cannot be ruled out from
this log. One sighting; not counted in the table above. If it recurs, the trace of that question
is the thing to keep.

### Another one-off: a bare 400 in "graph feature rush" (22 December, 20:53 UTC)

Pull request #901, run 51127911841, job 157905378731, "Student Pass 3 Emulator Journeys /
pass3-graph-feature-rush", scenario `correct-count-devices`: "console errors on ipad: Failed to
load resource: the server responded with a status of 400 (Bad Request)". The six other scenarios
passed, and this one raised nothing else.

- **Not a refused server call.** The driver's bridge prints "! <call> refused for <student>" for
  every call it answers with 400, and adds "the server refused: …" to the finding. Neither is in
  the log. So the 400 came from one of the other two local servers the page reaches: the
  Firestore emulator or the Vite dev server. Which one is not in the log, and the artifact could
  not be opened from this session. The emulator's listen channel resuming a dropped connection is
  the likeliest, by inference only.
- **#901 does not reach it.** The test's student page imports only the Live Challenge student
  screen; #901 changes teacher screens, no rules file, and one Functions helper that acts only
  on a class record with `sharesPeriod` true.
- **History.** 52 runs of this job on 22 December: 51 passed. In the 33 failed CI runs of 8 to 22
  December it failed once more (main, 18 December, a different fault). Cancelled runs not searched.
- **What would settle it.** The driver keeps the console text and not the request's URL. Keeping
  the URL of any response with status 400 or more would name the server.

### The patch for both: `slice-patches/browser-driver-page-trail.patch`

Tests only, on main `870b3d781`. The two drivers now keep, beside the console text, the status,
method and address of every failed request, and every navigation of the page; a question the
driver cannot render carries that as a `trace` in `findings.json`. What counts as a finding is
unchanged. Its `.md` has the sha256, the tree and the checks. Neither failure has recurred, so
it has not yet named a real one.

**Follow-up, `slice-patches/browser-driver-page-trail-2.patch`** (applies on top of the first):
the 200% text pass and the work-view pass of every-question-renders get the same trace.

### A test that cannot answer in a shallow clone: `slice-patches/tests-affected-shallow-clone.patch`

`testsAffected.test.mjs`, "over past pull requests…", failed with "a real sample was checked (0)"
in three lanes' shallow clones on 22 December. With the patch it says the clone is too shallow
and names the command (`git fetch --unshallow origin`); it is a failure, not a skip. Left as it
was: a clone without the pinned commit at all still skips the test, which is CI's case, so
**this check does not run in CI today.** Making it run there needs `fetch-depth: 0` on the
`platform-tests` job, a workflow change for the owner's yes.

## 5. Counting final-standings repairs in real classes (Q229): design, before the patch

Owner's yes relayed by the integrator, 22 December 2026 ("Accept 925 and 227-230"). The patch
goes to audit; nothing here is on main or deployed.

**The question it answers.** Section 4 could not say whether a real class ever loses the final
standings delivery. The screen's repair has two steps; counting them from real classes says so.

**What is counted, and where each count comes from.**

| Count | Meaning | Where it is seen |
| --- | --- | --- |
| asked | A screen heard "finished", had no final after 2.5 s, and called `ensureLiveChallengeFinalStandings`. | The server, in that call. No change to the screen. |
| read | The screen still had no final 5 s after the answer and read it from the server. | Only the screen knows: it tells the server once. |
| applied | That read returned a final and the screen showed it. | The same one report (`applied: true` or `false`). |
| lostFinals | In the test, the finals the harness withheld on purpose. | **Not countable in a real class**: a delivery that is lost is, by definition, not seen. Its real-class equivalent is "asked, and the server already held the final" (`outcome: existing` below). |

**How.** One structured log line per event, in the Functions log, where the operations lines
already are (`liveChallenge.serverFinish`, `liveChallenge.serverClose`):

```
liveChallenge.finalRepair { roomId, step: "asked", role: "student" | "teacher", outcome: "existing" | "repaired" | "not-finished" | "no-result" | "unbuildable" }
liveChallenge.finalRepair { roomId, step: "read", role: "student", applied: true | false }
```

- `outcome: "existing"` from a student is the lost delivery: the server held the final and the
  screen did not. `repaired` is the other case (the final was missing or old and was rebuilt).
- The "read" report is one more call to the same callable, `ensureLiveChallengeFinalStandings`,
  with `repairStep: "read"`. It passes the same sign-in and "was this challenge assigned to you"
  checks, writes nothing, and returns. No new function, no new rule, nothing stored in Firestore.
- Counting is a log query (`jsonPayload.message="liveChallenge.finalRepair"`), by step and
  outcome, per day or per room.

**What is in a line, and what is not.** The room id, which the operations lines already log; the
step; the caller's role; the outcome. No student id, no class id, no name, no score, no place.
Nothing is written to the player's record: the existing launch milestones are folded into each
player's own document, which is per-student, so they were not used.

**First-load bytes.** The screen's change is in `challengeFinalRepair.js` and the two lines that
wire it in `LiveChallengeStudent.jsx`. Measured by building with and without the patch
(`npm run budget:exact`): no first-load file changes in content; the lazy challenge chunk grows 69 bytes gzip.
Audit eleven's exact first-load count: sign-in +5 bytes gzip, student -21, teacher -38, from renamed files.
`slice-patches/final-repair-count.md` has the figures and one caveat about renamed files.

**What changes for a student.** Nothing visible. A screen that needed the read makes one more
small call afterwards; if that call fails it is dropped, and the screen is unaffected.

**Tests.** The repair's steps with the clock held (the report is sent once, after the read,
with what the read found, and never on a normal finish or after the screen is left); the log
line's fields from a pure function, with a check that no other field can appear; the callable's
wiring read from its source; the simulated student sends the same report, so the launch
certifications exercise it against the emulator in CI.

**The patch.** `slice-patches/final-repair-count.patch`, on main `3c11bfcef`; its `.md` beside it
has the tree after, the sha256 and the checks. Both launch certifications pass with it on the
Firestore emulator, and the Live Challenge one prints the two new lines for the final it
withholds. It counts nothing in real classes until Functions are deployed.

**Second cut.** Audit eleven asked for one change: the switch-ledger records. The second cut adds
them (twelve hunks, box (a), Q229) and the ledger notes; code and tests are unchanged.

**Owner's yes to the first-load change (Q246, 23 December 2026, 00:55 UTC, relayed by the
integrator).** For the second cut (`54b8d9e0…`), as audit eleven measured it in exact gzip bytes:
sign-in 5 more, student 21 fewer, teacher 38 fewer, and the lazy Live Challenge chunk 69 more.

## 6. The clock on a question (a new job, 23 December 2026)

**Correction.** The loss on the real student screen reported below was seen only on a dev
server. A production build of main `5f52032a5` saved the full time in 4 of 4 runs. On the dev
server the sign-in load ran again just after the lesson opened (what hot reload does) and
dropped the lesson's empty records; nothing in the product was found to do that. The clock's
weakness is real at the level of the hook, but no way for a student to reach it in production
has been shown, and the sentence for the owner is withdrawn. Details at the top of
`slice-patches/question-clock-counts-in-full.md`.

Given by the integrator; found by the accessibility lane, confirmed by audit eight.

**The fault, reproduced on main `5f52032a5`.** While nothing is saved yet in a lesson, the clock
on a question went back to 0 at every redraw: `App.jsx` hands the clock a new empty object each
draw, and `useActiveTimeClock.js` took the stored time (0) whenever that object was new. With
the real hook and made-up data, sixteen seconds on a question read 8, 1, 2, 3, 2: a first
answer would have been saved with 2 seconds.

**The patch.** `slice-patches/question-clock-counts-in-full.patch`, on main `5f52032a5`; its
`.md` has the tree after, the sha256, the checks, and the full list of readers. The clock now
keeps the seconds since the question was first shown; another question starts from its own
stored time; a stored time that goes down (a teacher's reset) is followed.

**The stored field that changes meaning.**
`grades/{studentId}.gradesByAssignment[assignmentId][questionIndex].timeSpent`: from now on the
whole active time on the question. Larger than before, never smaller. Nothing stored is
repaired. Read by: the gradebook's "Time:" per question, the "rapid correct" count behind
"unusually fast" in the live monitor, support dashboard and student drawer, and "viewed" in
case review.

**On the real student screen** (Chromium, the teacher-workflow harness, a made-up student,
local only, every request counted and all to `127.0.0.1`). A first answer after about 20
seconds of thinking and typing: main saved 2 seconds, the patch 20. A later answer in the same
lesson: 16 seconds on both, so the fault is only there while nothing is saved in the lesson. A
question reloaded after 14 seconds and answered 10 seconds later: 9 and 8 seconds, so a reload
before answering still loses the seconds so far, with or without the patch. On main the time
is lost about a second after each keystroke; main did not lose it in every run (it depends on
what the page holds for the lesson at load).

**First load** (audit eleven's exact count, first cut, gzip bytes): sign-in 8 fewer, student
133 more, teacher 128 more.

**Second cut.** Audit eleven asked for the browser run; the student is also now part of what
tells one question from another.

**It needs the owner's yes** (the sentence for him is at the top of the patch's `.md`), and it
is at audit eleven.

## 7. The platform shards check out the whole history (owner's yes, Q255)

`slice-patches/platform-tests-full-history.patch`, on main `5f52032a5`: `fetch-depth: 0` on the
`platform-tests` job, and a test that pins it. With it the test over past pull requests runs in
CI instead of being skipped. Cost: about half a runner minute per run. With full history on
this base that test passes here, 5 of 5, none skipped. A workflow change: it reaches main only
as a pull request the integrator opens. Audit four: take. Not run on a real runner.

## 8. Night job 1: "a screen needed the final standings repair" at random (23 December 2026)

**Cause: the Firestore emulator.** A listener added to a device's open Listen stream, whose
first answer has not come back when a commit lands, can be sent the document from before the
commit and never the committed change. Isolated with no product code
(`slice-patches/emulator-listen-race/`): 30 web SDK clients, finishing 0 to 60 ms after the
close lost the final on at least one client in 19 of 60 trials (never sent, by the client's
wire log); finishing once every listener had delivered lost none in 60. The server writes
`finished` and the final standings in one transaction; the product is not at fault.

**Fix:** `slice-patches/launch-finish-waits-for-standings.patch`, on main `e9327740c`, tests
only. Both launch certifications finish only once every screen's standings listener has
delivered; the "no repair after a normal finish" assertion is unchanged, and a screen that
needed the repair now prints what it heard. Both certifications pass with it (4 of 4, 11 of 11).

**Not shown:** a local red run of the real certification (21 runs passed). The link to the CI
failures is the matching signature and a measured margin of about half a second.

**For the owner to know, not changed:** if real Firestore has the same race, a student in that
position waits about 7.5 seconds for their final place, by the repair the product already has.

## 9. Night job 2: the keyboard sweep's "cannotClose" on #922 (23 December 2026)

**Cause: the sweep's timing; main has it.** The sweep looks once, 450 ms after opening a panel,
and presses Escape where focus then is. The Calculator takes focus a frame after it opens and
closes on Escape while focus is in it. On a slow runner the look came first, Escape went to the
launcher and the gate said "cannotClose". Delaying the page's frames by 700 ms gives #922's
failure exactly on main; the unchanged driver did not fail here in 10 runs.

**Fix:** `slice-patches/keyboard-sweep-waits-for-panel-focus.patch`, on main `e9327740c`, the
driver only. Where a dialog or floating panel is open and focus is still on its trigger, wait
for focus to move, up to 5 s. A panel that never takes focus still fails. Shard 3 of 3 passes
with it, 19 of 19.

**Not found:** the 18 scenes another lane saw not opening; every scene opened here. The job's
uploaded report could not be read (its host is not allowed from this session).

## 10. Night job 3: "Execution context was destroyed" in every-question-renders (23 December 2026)

Seen on #914 and #923: one question of 508, a different one each time, on one of the four pages
the driver runs at once. The page was reloaded under the driver through the dev server's
live-reload socket. A file touched mid-run gives the message word for word; one page's socket
closed on purpose reloads that page alone, which is CI's one-in-four pattern. Not reproduced
unprovoked (40 runs on the lesson, 5 full cold-cache runs), so which of the two reloads CI saw is
not proven.

**Fix:** `slice-patches/every-question-holds-dev-server-socket.patch`, on main `c9734b4b6`: the
driver answers that socket itself, so the page cannot be reloaded through it. Full CI-mode run
passes, also with a file touched mid-run. **And** `every-question-server-log-on-failure.patch`
(a workflow change, owner's yes needed): print the server's log when the job fails.

## 11. The launch patch's second cut (23 December 2026)

Audit four: take with changes. Both in: the wait now also covers a screen that has not yet heard
the round close (it would attach as the finish commits), reading the server's room; and
`finishSentAt` is taken after the wait. With the exact rule shipped, the emulator race lost 0 of
60 trials (24 of 60 with no wait). Now on main `c9734b4b6`, sha256 `d7502b7a…`.

## 12. Two reads for the integrator (23 December 2026)

**#941's red 4/4 emulator shard is #941's own.** The failing test is
`tests/integration/callableBoundaries/answerFormKeyServerUnchanged.test.mjs` ("each callable
answers, writes and reads exactly as on the tree before the check"). #941 edits the lesson that
test stores (`answerFormKeyLesson.json`, 35 lines) and not the recorded expectation beside it, so
the stored documents' hashes differ. Passes on main twice here, fails on #941's head here as in
CI. Not a race; a re-run will fail again.

**`liveChallengeLifecycle.test.mjs` failing alone is the test's own.** It seeded three ACT
questions with no `courseId`; the server looks Algebra I questions up by `courseId`. CI is green
because 86 files share one emulator and others seed Algebra I questions. Fix:
`slice-patches/lifecycle-test-seeds-findable-questions.patch`, test only; alone 10 of 10, the
suite 702 of 702.

## 13. Landing order for one tests-and-drivers pull request (23 December 2026)

On main `5e709c6d28acea39ecb569e95f1e38ff8e7d5273`. Each patch applies **unchanged** (the sha256
is the one audited), in this order, and no two touch the same file. No recut was needed.

| # | Patch | sha256 | Tree after, applied in this order |
| --- | --- | --- | --- |
| 1 | `keyboard-sweep-waits-for-panel-focus.patch` | `dffcaed6d5f14d9f73fd399016c062c5d6b0b3b61f68c8dc988177583c940232` | `0a566bf93bf29c76916361a1275cce1cea13be8e` |
| 2 | `every-question-holds-dev-server-socket.patch` | `bade70607bb9cf0f49663dc075cfc482f141766dd1eb73bdc06ad858d8ec3540` | `5bd04eb39084c046d017eddf8ed92483ba7e9e99` |
| 3 | `launch-finish-waits-for-standings.patch` (2nd cut) | `d7502b7a390b550eb7e736729184f48626d63a9bd255e35459d5aa83c0520638` | `e4838bdc423233fa9bbf4187b646d39d960da81c` |
| 4 | `lifecycle-test-seeds-findable-questions.patch` | `0814c36295a59a0b23c3fb817444ff6c9dfd24551b6bebea21529229a5b77def` | `748d86002cf18a55dadb60adc7392be92ab4bae0` |

Stop after 3 for the three the integrator named (tree `e4838bdc4…`); 4 is the lifecycle test
fix and can ride along once audit four has judged it. On the tree after all four: the four new
platform tests and the three that pin the same files pass, and lint passes. The emulator
certifications and browser runs were done per patch on `c9734b4b6` / `e9327740c`, not again on
this tree. Not in this order: `every-question-server-log-on-failure.patch` (a workflow change,
the owner's yes).

### The same order on main `474dd9eef5ed02152dbe2b71477019801cc1e3ea` (owner's yes Q288)

The four patches still apply unchanged, same sha256s. Trees after, applied in order:
1 `4287af7f58994e2f3d6858ffd0d15f6faadcd106`, 2 `21a9a3c828073c65c31302664541c4307d94ae7e`,
3 `8606c6df7f365c80cce3f664190e63435a00f8db`, 4 `f9d5379b2824576c5e48f758b4ec315c43dc6e47`.
On the last tree: the same 81 platform tests pass, lint passes. To be opened only once audit
four has given its verdicts on 2, 3 and 4.

### All four taken by audit four; the order on main `dc8f618d28a3abd9c4eacbcfd8cffc52409ca311`

Audit four's verdict (14:40 UTC, 23 December): all four TAKE, nothing owed; its whole suite on
the four together passed (22,238 of 22,240, 2 skipped, on main `c9734b4b6`). They still apply
unchanged, same sha256s. Trees after, applied in order: 1 `520f0328074da14d902aaf228ffd72b7befb27a5`,
2 `b1316991a75e6bd92b026a7482ac564265046711`, 3 `9631f145a4f978debf079a7763559392090887a0`,
4 `a779fb569546467400a68392df2517a8cf3f815b`. On the last tree the same 81 platform tests
pass and lint passes.

## 14. The checks queue, measured (23 December 2026)

The integrator's job: why a pull request waits over an hour with eleven open, and what to
change without dropping a test. The page is `docs/audits/2026-12-23-ci-queue.md`. In short:

- The queue is the account's ceiling of **40 jobs at once**; CI was at it 57% of 49.6 hours.
  It is not the lanes (0.2% of the waiting had a free runner).
- Superseded runs, drafts, path filters and caches are already in place and working.
- One change worth making: `slice-patches/setup-playwright-packages-cache.patch`, about 24
  runner-minutes of every full run (2.8%). It changes the setup action, so the owner's yes.
- The large savings are how runs are spent, not code: each merge is a whole run of main (842
  runner-minutes, 41% of everything), and a merge made while main's run is going and followed
  by another costs nothing; nine repeat full runs of a pull request cost 8.4%.
- Tried and dropped: four test files at once in the platform-test jobs (no reliable gain here).

## Where each patch stands (23 December 2026, 01:27 UTC): six taken, one held

| Patch (`slice-patches/`) | sha256 | Audit |
| --- | --- | --- |
| `ci-repair-queue.patch` (second cut) | `f4b38c22…` | audit four: take |
| `final-repair-count.patch` (second cut) | `54b8d9e0…` | audit eleven: take, final |
| `browser-driver-page-trail.patch` | `33ebcaef…` | audit four: take |
| `browser-driver-page-trail-2.patch` | `f185ff74…` | audit four: take |
| `tests-affected-shallow-clone.patch` (second cut) | `89212a65…` | audit four: take |
| `question-clock-counts-in-full.patch` (second cut) | `a8a33341…` | audit eleven: NOT YET (no fault found in the code; held because nobody has shown a student can reach the fault on a production build) |
| `platform-tests-full-history.patch` | `dda6c5aa…` | audit four: take; owner's yes given (Q255) |
| `launch-finish-waits-for-standings.patch` (2nd cut) | `d7502b7a…` | audit four: take (second cut) |
| `keyboard-sweep-waits-for-panel-focus.patch` | `dffcaed6…` | audit four: take, nothing owed |
| `every-question-holds-dev-server-socket.patch` | `bade7060…` | audit four: take |
| `every-question-server-log-on-failure.patch` | `5d58dcd9…` | audit four: take; a workflow change, owner's yes needed |
| `lifecycle-test-seeds-findable-questions.patch` | `0814c362…` | audit four: take |
| `setup-playwright-packages-cache.patch` | `f1a34f8e…` | audit four: take; changes the setup action, owner's yes needed. After its first two runs on a runner, read one browser job's log for "restored from the cache" and put the real time on the page |

Nothing is on main. Each reaches main only as a pull request the integrator opens on the owner's
yes; the queue patch changes a workflow, and the counts patch needs a Functions deploy to count.

## 15. The night of 23 to 24 December 2026: five more patches and one resolution

Each patch has a page beside it in `slice-patches/` with its sha256, base, tree
and checks. What is below is only what the pages do not say.

| patch | what | state at 03:55 UTC, 24 December |
| --- | --- | --- |
| `stage4-resize-check-waits-for-settled-state-2` | Stage 4's resize check waits for the tool's state to stop changing, bounded | audit four: TAKE. The first cut (no `-2`) is superseded: do not take it |
| `teacher-journey-stop-names-step-and-locator` | a stopped journey in the district-id drivers names step, line, locator, picture | with audit four; lands as a tests-only pull request (Q288) |
| `district-id-job-keeps-pictures-on-failure` | one upload step on failure in the district-id job | owner said yes (Q402); waits for audit four |
| `tests-refuse-outside-connections` | the guard: no platform test reaches outside this machine | with audit four; owner asked as Q414 |
| `workflow-test-runs-load-the-guard` | the guard's flag on the five workflow steps that call `node --test` | with audit four; Q414. Stacks on the guard, never before it |
| `pr953-keyboardSweep-resolved` | not a change: the resolution of #953's one conflict with main | for whoever merges main into #953 |

Things learned that are not on a page:

- **Settling must not hide a loss.** The first settle cut read a settled state
  before the turn as well. Audit four showed that hides work lost within about
  300 ms of an edit. Only the two readings after a resize are settled; the
  reading before it stays a single read.
- **The guard's first catch.** No test in the whole suite reaches out today
  (measured). The emulator test in the accommodation-review job does: the Admin
  SDK asks the cloud metadata address, 169.254.169.254, who it is. The suite
  measurement missed it because that test is skipped without the emulator. The
  integration suites under `tests/integration` use the same SDK and very likely
  do the same; nobody has looked.
- **Here everything leaves through a proxy on 127.0.0.1.** A measurement that
  does not count that port as outside sees nothing. The guard counts it.
- **Owed, small, for a later patch** (audit four): in the journey stop test, the
  pattern that finds `findings.push` should be anchored to the start of its
  line; a commented-out push passes today. Do it with the patch that brings the
  other 22 files of `tests/browser/teacherWorkflow` onto `journeyStop.mjs`, which
  the integrator wants only after the first five have proved themselves in CI.
- **Not asked for yet:** three `package.json` scripts that workflows call run
  `node --test` themselves and so are not guarded (`test:rules`,
  `test:live-challenge`, `test:path-release`).
- **#953** is still open and now conflicts with main. Until it merges, "CI queue"
  fails at startup on main.

## 16. 24 December, 04:00 to 07:15 UTC

Main moved to `df50a21a8c9c` (nine merges). Every patch below is cut on it. Each has a page in `slice-patches/`.

| Patch | State |
| --- | --- |
| `emulator-suites-do-not-ask-cloud-metadata-4` (tests only) | Audit four: TAKE. Cuts 2 and 3 withdrawn. |
| `forced-colours-self-test-own-math-defect-2` | Audit four: TAKE. Opened as #979. |
| `colour-alone-reading-has-its-own-time-limit-2` (tests only) | First cut TAKE WITH CHANGES; second cut sent, verdict awaited. |
| `package-test-runs-load-the-guard` (package.json; Q429, Q433) | Sent. Stacks on six patches. Must land after the metadata patch. |
| `path-choice-report-test-shares-a-database` (tests only) | Sent. Low priority. |

Measured: with the guard refusing, the only place the emulator suites reached was the cloud metadata service (36 of 40 suites). With the metadata patch and the flag, all 44 scripts pass, 1,970 tests, nothing refused.

Not covered by any patch: the Firebase command-line tool itself asks the metadata service once per emulator script. The new browser script from #963 has no guard flag.

Mistakes of mine in this stretch, all told to the integrator: I stopped a process that was a live test file of a measuring run; I said the integration suites ran with plain node (they use `node --test`); I read a warning in #971's log as a test's when it may have been the tool's.

#971: one job failed on a known flaky standings repair, one was cancelled when the colour-alone step went silent. Neither touched #971's files.

