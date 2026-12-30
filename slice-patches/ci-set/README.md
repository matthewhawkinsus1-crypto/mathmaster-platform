# The eight test-and-check pull requests of 24 December, as one set on main

Asked by the integrator on 27 December 2026. Eight approved pull requests never
landed: #953, #973, #975, #976, #977, #979, #980, #981. Here they are as eight
patches, one per pull request, each applying on the one before, starting from
main `7205e19b49f0f362d16bf3020dc7cd93d21679dd` (tree `3e2cb4993522`).

**No product code:** nothing under `src/` or `functions/` changes. The switch
ledger measured from main over the whole set: exit 0.

Each commit's message is its pull request's title. Tests-only first; the last
three change a workflow and can be cut off after patch 05 (tree `5d8532487d59`)
for the owner's own yes.

| # | Pull request | Patch | sha256 | Tree before | Tree after |
| --- | --- | --- | --- | --- | --- |
| 1 | #981 Tests: each colour-alone reading has its own time limit | `01-pr-981.patch` | `f60cb1fee480b00b5d49439cef599417baadd145ba1f7bb71ffa3a91a679494a` | `3e2cb4993522` | `a8d8a18eb46313d8281724c221d1863a1bfa2cfa` |
| 2 | #980 Tests: emulator suites do not ask the cloud metadata address | `02-pr-980.patch` | `18e69c228faf2bb14c2d8fb2b949ca2bfb9ff858ee3e397c640ef3079c1189ab` | `a8d8a18eb463` | `eafc5a616efdfcfbe90e3253135956396d00f4cd` |
| 3 | #979 Tests: the forced-colours self-test plants a fault every browser shows | `03-pr-979.patch` | `14fcf628cd41d99df68ffa73cfa7c5cc02b919a1a9be4a896ebd66279326f782` | `eafc5a616efd` | `93db7031bb85fd859bd13084934102d0abaad58a` |
| 4 | #976 Tests: the no-tracking test lists the maths files | `04-pr-976.patch` | `c3959a65827749b19b960e1cd9868a57c5ad9ec61a31e296e7db7f2fe8c8ca10` | `93db7031bb85` | `b5982d036e7b19fe35eab241443fd5e52b8ad08f` |
| 5 | #973 Tests: moving examples and note cards show in the new student view | `05-pr-973.patch` | `1f4e95b08736dd17ff4efbb749d5ae93e87751252fb103371f64681444f9638b` | `b5982d036e7b` | `5d8532487d59626bc1a2429f831afb208a253f5f` |
| 6 | #975 A stopped teacher journey names its step and keeps a picture | `06-pr-975.patch` | `6a4f07ec35913b1cf4e34345d3143db31d1a5d2bb705b20db47a002c101616ee` | `5d8532487d59` | `1cc60b0fd1c2597384d3205a06f569287d599b61` |
| 7 | #977 Tests refuse connections off their own machine | `07-pr-977.patch` | `e97f23a6b4ecfb5d7fa9ae983726c7dfce8d1941bb75ece2809dc498979fab1c` | `1cc60b0fd1c2` | `c1d248c99f50c6d71872b657055ceb577ed83d58` |
| 8 | #953 CI repair: four checks that fail by chance, a server log on failure, and a cached install | `08-pr-953.patch` | `b089b106018db28162224770b18d9dfd61ba517de4384b76e91257899af028d9` | `c1d248c99f50` | `037ea98fa34a611a671a9a5dd497e0e9c18e99f2` |

All eight applied in turn on a clean copy of main give tree
`037ea98fa34a611a671a9a5dd497e0e9c18e99f2`.

## Clashes mended by hand

Five pull requests apply as they were cut (#981, #979, #976, #975, #953: the
same change, line for line). Three needed mending:

1. **#973** (patch 05). `tests/browser/teacherWorkflow/fakeFirestore.js` and
   `fixture.js`: main added a lesson (`?questions=formats`) at the same two
   places where #973 adds its own (`?questions=moving`). Both are kept.
2. **#980** (patch 02). Its test listed the emulator scripts that do not load
   the module by flag: main added a second browser script on 26 December
   (`test:stored-copy-browser:emulator`). It runs a driver on the same helper,
   whose first import is the module. The test now holds both scripts to the
   same proof, and each driver to loading nothing but the in-memory fixture
   before that helper. Not measured: that the new script asks nothing when run.
3. **#977** (patch 07). Main gained a guard of its own on 25 December
   (`scripts/lib/testNetworkGuard.mjs`). With #977 as cut, that guard's test
   failed 8 of 11: #977's guard answered first, with another error code.
   - `outsideConnectionsGuard.mjs`: where main's guard is already loaded, this
     one notes the attempt and hands the refusal to it. Code under test meets
     one error (`ETESTNETWORK`) whichever guards are loaded; the test that
     tried still fails. A proxy on this machine is still refused here, since
     main's guard would let it through.
   - `testNetworkGuard.test.mjs` (main's test): its children start with main's
     guard alone, as its cases are written. Its last case but one, which runs
     the suite's own script, now also holds that the test which reached
     outside did not pass. No assertion removed.
   - `outsideConnectionsGuard.test.mjs`: "this very run is guarded" expects
     main's code when main's guard is below and holds that the attempt was
     noted; two new tests of both guards loaded together.

## Does each reason still hold on today's main?

None is dropped. All eight still hold.

| Pull request | What it is for | On today's main |
| --- | --- | --- |
| #981 | A colour-alone reading that stalls ends at its own 5-minute limit, named, in place of the job's whole limit | Holds. Main has not touched the driver since. |
| #980 | Emulator suites do not ask the cloud metadata address | Holds. Main has not touched the two files; one script was added (mended above). |
| #979 | The forced-colours self-test plants a fault every browser shows | Holds. Main has not touched the self-test. |
| #976 | The no-tracking test is stronger for packages, and lists maths files by hand | Holds. Main's test passes an aliased Amplitude package and a nested one in a lockfile; the new test fails both. |
| #973 | A browser check that moving examples and note cards show in the new student view | Holds: 76 of 76 on the end tree. No workflow runs it yet (a separate proposal, as its pull request says). |
| #975 | A stopped teacher journey names its step; the district-id job keeps its pictures on failure | Holds. Main changed one of the five journeys once, not where it stops. |
| #977 | A test that reaches off its own machine fails | **Partly cured, the main point still holds.** Since 25 December main refuses the connection in the platform suite. But the test passes: a test that swallows a failed connection to another machine exits 0 on main, with one line in its output. With #977 it fails, by name. #977 also still adds: name lookups, DNS queries and UDP refused; a proxy counted as outside; and the five test runs that workflows start outside the suite's script. |
| #953 | Four checks that fail by chance; the queue workflow; a server log on failure; a cached install | Holds. The queue workflow still fails to start on main: 100 of its last 100 runs, 22 to 26 December, "startup failure". Main has not touched the four mended checks. Whether the four chance failures still occur was not observed: none showed in main's last 12 runs, and they were rare. |

## Minutes on each GitHub job

| Pull request | Job | Effect |
| --- | --- | --- |
| #981 | theme-certification's colour-alone step | None on a healthy run. A stalled reading costs at most 5 minutes. |
| #980 | Every emulator job | Not measured on GitHub. Here each request to the metadata address is refused at once, so I claim nothing. |
| #979 | The forced-colours self-test | Not measured. It reads one more planted page. |
| #976 | Platform tests | Under a second. |
| #973 | None | No job runs it. About 2 minutes by hand. |
| #975 | district-id | None on a passing run. On a failed one, an upload of the screenshots. |
| #977 | Platform tests and five single test steps | Not measurable here: the suite took about the same with and without (first run 24,835 tests, second the same count). |
| #953 | Every job that sets up (90 of them) | **Saves about 14 s a job, about 21 runner-minutes a full run** (below). |
| #953 | Platform tests, four shards | Adds about 8 s a shard for the whole history (its own measure), so `testsAffected.test.mjs` is no longer skipped. |
| #953 | every-question-renders | None on a passing run; prints the server's log on a failed one. |
| #953 | The queue workflow | One short job on each push to main, where today 100 of 100 runs fail to start. |

### How much #953's cache saves

The time of the step "Run ./.github/actions/setup", over the 90 jobs that all
four runs share:

| Run | Median | Sum over the 90 jobs |
| --- | --- | --- |
| main `7205e19b49` (26 December) | 38 s | 51.7 min |
| main `407ea33669` (26 December) | 39 s | 53.5 min |
| #953 `46f167b90a` (24 December) | 21 s | 32.5 min |
| #953 `297c662c6d` (23 December) | 20 s | 30.1 min |

About 21 runner-minutes less per full run: 14 seconds a job on average, 18
at the median. Limits: two runs on each side, on different days and runners; the first
run after it lands, and after any change to the lockfile, finds no cache and
saves nothing; the jobs run side by side, so the wall-clock time of a run
falls by seconds, not minutes.

## Each guard proved with a planted fault

For every commit, each file it mends was put back as it stood before, one at a
time, and the commit's own tests run: red every time.

- #981: `colourAloneCues.mjs`: red.
- #980: `realRulesSchool.mjs`, `emulatorTransactions.mjs`: red (with the mended test).
- #979: `forcedColorsSelfTest.mjs`: red.
- #976 changes only its test, so the faults were planted in the app. Both the
  old and new test catch a file that loads the library, the bare maths word, a
  call to `window.amplitude.track`, the script's address, and a direct
  dependency. Only the new one catches an alias in `package.json` and a nested
  entry in `functions/package-lock.json`.
- #973: with the note cards switched off in its lesson, the driver exits 1;
  restored, 76 of 76.
- #975: the workflow and each of the five journeys: red, six of six.
- #977: each of five workflows, the suite's script and three helpers: red,
  nine of nine. In the mend: the refusal not handed over, red; handed over
  without noting, red; handed over when main's guard is absent, red; a proxy
  handed over, red (it was green until the two tests of both guards were
  added).
- #953: the setup action, two workflows, the queue workflow, two scripts, two
  drivers, the simulated student and three integration tests: red, twelve of twelve.

## Runs

- **Whole platform suite, four parts side by side, twice.**
  First, on the set before the #977 and #980 mends: 24,835 tests, 15 failed in
  four files. Eight were the guard clash and one #980's test (both mended
  above). Six were mine, not the set's: my installed server dependencies were
  older than main's (`@anthropic-ai/sdk` missing); with main's installed they pass.
  Second, on tree `1e014233bac0` (the end tree less the two tests added last
  to `outsideConnectionsGuard.test.mjs`): **24,835 tests, 0 failed, 2 skipped**
  (two real-callable tests that skip themselves). That file and main's guard
  test on the end tree, through the suite's script: 52 of 52.
- Lint: exit 0. Switch ledger over the set: exit 0.
- #973's driver on the end tree: 76 of 76.
- The CI job polish-screens on the end tree, here, each half on a harness
  started cold: 28 of 28 and 31 of 31.
- Not run: any workflow on GitHub; the emulator suites; the other browser
  jobs; CI's Playwright 1.55.

## For whoever lands it

- #953 changes how the queue workflow is triggered (a push to main in place of
  the blocked event), by the owner's ruling of 22 December recorded in its
  pull request. It is the one change here that acts on other runs: it cancels
  the unfinished runs of closed pull requests.
- Not in this set, and still owed if wanted: `package-test-runs-load-the-guard-2.patch`
  (the 47 package scripts load #977's guard), which goes after #977 and #980.

## After the audit (27 December, afternoon)

Audit seven: TAKE, all eight (every sha256 and tree reproduced). It found one
fault in 07, and asked for the tools suite: 2,165 of 2,165 under the guard
flag on the end tree. Two patches follow, each on the one before, on end tree
`037ea98fa34a611a671a9a5dd497e0e9c18e99f2`. Neither changes a workflow or any
file under `src/` or `functions/`.

| # | file | sha256 | tree after |
|---|------|--------|------------|
| 9 | `09-guard-order.patch` | `db0f03796e12f5122ba1e4007260cd4a8505bcfee1e87f08f56b7948cb093cb1` | `dc96ea62a77b9b29d82ffd0ddbed5831475b316a` |
| 10 | `10-emulator-browser-scripts-by-rule.patch` | `a3127654be04901b0dd7ef4f9305380369db9c37601f757bc6b801970324a1e2` | `7c4ba5cc43bf11129ef62aca31e312651269edf6` |

**09, the fault audit seven found in 07.** The hand-over to main's guard worked
only when main's guard was loaded first. Loaded after #977's (a file that
imports the Cloud Functions harness, run with the flag), main's guard stood in
front, refused, and never called #977's: nothing was noted and the test
passed. CI has no such run today; the package-scripts patch would have opened
one. Now #977's guard imports main's guard itself, first, so main's is below
it in every order. What follows from that: a refused TCP connection always
carries main's error (`ETESTNETWORK`), where #977's guard alone used to give
its own (`EOUTSIDECONNECTION`); three of #977's own tests expected the old code
and now expect main's. DNS, UDP and a proxy on this machine are still refused
by #977's guard in its own words. The header also says a Worker started from a
string of code loads neither guard (audit seven's small point).
Tests: five orders of loading (main's first; #977's first; #977's alone; #977's
first and the file imports the Cloud Functions harness, which is the audit's
case; a helper imports #977's and the file then imports main's), each must
show main's error, main's line, the test that tried failed and the next test
passed. Planted faults, 4 of 4 red: main's guard no longer imported; the
refusal not handed over; a proxy handed over; handed over without the note.
09 must land before `package-test-runs-load-the-guard-2.patch`.

**10, found on the next main.** #980's test (as mended in 02) kept a list of
the emulator scripts that run a browser driver with plain node: two names.
The next main has five, so the test went red there, and would again with each
one added. It now holds every such script by rule: the script runs one
real-rules browser driver and nothing else; the driver loads the helper that
sets the switch; and it scanned what the driver loads before that helper for the
Admin SDK. CORRECTED after audit seven: that scan is not sound, and the
sentence that stood here ("the test fails if it comes to") was not true. It
reads single-quoted paths only, and misses the SDK reached through a
double-quoted require, an import for effect, `await import`, a path required
through `functions/package.json`, or another package; seven such plants stayed
green. Patch 11 takes the scan out. Planted faults against 10's rule, 6 of the
7 I listed are of the rule and red; the seventh was of the scan.

Run on tree `dc96ea62a77b` (with 09): whole platform suite in four parts,
24,841 tests, 0 failed, 2 skipped; tools suite 2,165 of 2,165. With 10: its
file 8 of 8, lint 0, switch ledger 0 over all ten. Not run after 10: the whole
suite (10 changes one test file and nothing it tests).

## On the next main, and on the R3/R4 branch

**Next main** (`claude/lane-after-release-set`, `54ecf00dcbd106149eb47736d9353b26097b3d36`,
tree `ed3346ee1ea3`): all ten apply unchanged, no clash.

| after | tree |
|-------|------|
| 01 | `b8b3187279eb` |
| 05 (tests-only end) | `b026c9830262` |
| 08 | `21b55b0a2667` |
| 09 | `7be24907a66a` |
| 10 | `e40c085483c55901ead3e765bf3a866567763cb2` |

There, on the end tree: the platform test files the set adds or changes, 322
tests, 0 failed, 2 skipped (without 10: 1 failed, the list of names); tools
suite 2,165 of 2,165; lint 0. Not run there: the whole platform suite, any
browser driver.

**R3/R4 branch** (`6e843e9a82286c124556fb05d1368ea4ba273896`): nine apply
unchanged; 05 clashes in one place in
`tests/browser/teacherWorkflow/fakeFirestore.js`. That branch turned

    if (inspectorScenario) inspectorScenario.addResponseInspectorScenario({ fixture, now: Date.now() });

into a block that also stamps the district again. The mend, whichever lands
second: keep that branch's block whole, and put #973's one line after it:

    if (lessonFixtures?.classworkNotes) fixture['assignments/a-today'].classworkNotes = lessonFixtures.classworkNotes;

`05-pr-973-on-r3r4.patch` is 05 cut that way (sha256
`ecf3b0ebfe8956cdea0081c6727e9f965101b4e8e567512cfe92e88a209a0b3b`): on that
branch after 01 to 04 (tree `f2fd66f5777957694371b81e70edc4aedc0c2fa1`) it
gives `ce4e44d029b49f035c03ea184930ed4e651b0d88`; its changed lines are the
same as 05's. All ten there end at `eaa1905cfd698a207df7f1beae2b6f39502cbf25`.
Nothing was run on that branch: applies only.

## The owner's yes

Audit seven found no owner's yes for #953's Playwright cache or its server log
on failure. The integrator has put those, and #975's step, to the owner as
Q636: nothing of 06 to 08 lands before his answer.

## After the second audit

Audit seven: 09 TAKE, nothing owed; 10 TAKE for what it protects, the scan to
be dropped or mended (above). One more patch, on 10's tree `7c4ba5cc43bf`:

| # | file | sha256 | tree after |
|---|------|--------|------------|
| 11 | `11-switch-is-read-when-asked.patch` | `43668f761f387db36879007a43322175e79475cbaa9baffffcd0835305704003` | `a89c5d5085df2b0fda995dd8b09adb103c6c8dc4` |

**11.** One test file. The scan and its own test go. In their place, audit
seven's measurement as a test: the SDK reads the switch when it asks, not
when it is loaded, so the order of loading is not what protects a driver.
The test loads the Admin SDK, sets the switch afterwards and asks: nobody is
asked. With the switch never set, both metadata addresses are asked (and
refused by the suite's guard), which shows the measurement can see an asking.
The rule stays: one driver per script and nothing else; the driver loads the
helper; the helper's first import is the module. And the driver may not name
the Admin SDK itself, which 10 had let go (audit seven's third plant).
Planted faults 6 of 6 red. Its file 8 of 8, alone and through the suite's
script; lint 0; ledger 0 over all eleven. The whole suite not run again.

On the next main all eleven end at `a50f34838cc9c8abd9675f94fc36bbb2c2f64335`
(its file 8 of 8 there); on the R3/R4 branch, with the recut 05, at
`2fdbf603aac68663295c3995296c2ae07246d7e9` (applies only).

Audit seven on 11: TAKE, nothing owed (its file run 40 times, 40 passed; three faults planted on the next main, each red). 09, 10 and 11 go to the integrator together.

## Two load-sensitive reds on plain main (27 December, evening)

By the integrator's word: find the cause before touching the test.

**12, the Work View matrix: the check read too early. Not a fault in the product.**
`12-work-view-matrix-waits-for-the-step.patch`, sha256
`5e0fc46ff82605ce86675b2b3c4ec8caf7fc6cab7b89c3fd4bd573456061a9d0`. It touches
no file of 01 to 11. Trees: on main `7205e19b49f0` by itself
`e6153852a53ba19d3885dbd3f2a933c737e76f89`, after 01 to 11
`753b996ec67ba68b658dd7887211ba6387c379a3`; on the next main `54ecf00dc` by
itself `d09797189059b8ffb83ec53919dd7a6e3f7210e9`, after 01 to 11
`fd1243a52e357f7dda26680b982c8df17a7653e4`.

The cause, measured. The algebra board plays a balanced step for 620 ms and
only then writes the new equation (`StepByStepAlgebraCore.jsx`, `commitMove`).
The driver waited 350 ms after "Keep as written" and 300 ms more, then read
"the mathematics before Work View closes": 30 ms to spare. Under load (six
runs at once, six processes burning a core each) the first reading was the
step still being played, `2x+5 = 19` with the simplification box up, and the
reading after closing was the committed `2x+1+5 = 1+19`. 12 of 12 runs red on
main that way. With Work View left open and nothing pressed, the same board
reached the same equation by itself (3 of 3 of the runs that read early): so
closing changes nothing, and a student who closes Work View mid-step still
gets the step.

The mend: the balance scene's edit is finished when the board says so (the
stated equation has moved on from the one before the edit, and the step's own
box is gone), up to 20 s; after that the rules judge what is on the screen as
before. Nothing is compared less: the reading before the close, the close and
the reading after are untouched, and a platform test holds that order.

Proof. The balance scene, all five devices, 30 runs under that load: 30 green
(before: 12 of 12 red). The whole matrix six at once under the load: 6 of 6.
Planted in the product (the tool remounted when Work View closes, so the
student's step is lost): red on all four devices that open Work View, "closing
Work View changed the mathematics". Planted in the driver, against the new
platform test, 4 of 4 red: the wait taken out; the wait ending with the box
still up; the wait not asking that the equation moved; the first reading moved
to after the close. Lint 0, ledger 0. Not run: the workflow on GitHub, the
whole platform suite (one driver and one test file changed; that test file 5
of 5).

Audit seven on 12: TAKE. It closed Work View 0 to 640 ms after "Keep as
written", with a slow save, reduced motion and Escape: the same equation as
when left open, saved once, every time. It found one wrong sentence (14
below), and beside it a fault on main that is not this set's: LEAVING THE
QUESTION within the 620 ms, with a device draft, saves the step but not the
draft, and the step can then be saved twice. It told the integrator.

**13, the secure Test: two readings made too early. Not a fault in the product.**
`13-secure-test-driver-reads-settled.patch`, sha256
`0a2e63bd97187d4b0045309dd1009393da7e146b86a302688aa49e7200f2026a`. Two files:
the driver and a new platform test.

Cause one, "integrity events 1 against 0". In the headless shell that CI
runs, the browser's leave-page question (a typed address during a Test) ends
full screen. That is one `fullscreen_exit` in each view, every run, landing a
few hundredths of a second after the question. The driver read the count at
once: sometimes one view had it and the other not yet, with either view the
higher. The reporting lane's recorder run shows it in all eight views, 1.5 s
later 1 and 1. (I could not make it red for 56 comparisons because my runs
used the full Chromium, where that question leaves full screen alone.)

Cause two, "the saved words are today's" while paused by the teacher. Each
Back shows a notice for ten seconds (corrected: I had written five) whose
second line has the word "saved".
On a busy machine it was still up in one view and gone in the other. 6 of 12
unmended runs red here under load, with the headless shell.

The mend. The count is read once two readings a second apart agree. Each
look at a state first waits for passing notices to go (up to 20 s), then
reads every word on the page as before. No comparison is removed. One check
is added: a view the tries took out of full screen has at least one event.

Proof, headless shell, four burners and three Work View matrices looping
beside: 30 runs at 390 wide, 30 green (unmended 6 of 12). Whole driver once
in each browser kind, 201 of 201. Planted in the product, one at a time: one
view counts leaving full screen twice, red; one view does not count it, red
(both the comparison and the new check); one view's notice never goes, red;
one view's event lands 700 ms late, green, as it should be (that is the
race, and no fault). Against the platform test, 4 of 4 red: the count read at
once; the notice not waited out; the words read from the Test only; the
comparison taken out. Lint 0.

For the owner to know, not a fault of this change and the same in both
views: a student who types an address during a secure Test and answers
"stay" has one integrity event counted, because the browser's question ends
full screen. Three of those pause the Test.

**14, after the audit of 12.**
`14-work-view-matrix-names-a-step-never-committed.patch`, sha256
`3ec653b1ab4b856496e4e628f1b3389183dcc7b94cf7a2688c2204bad2f88262`, on 12.
12's comment said a step the board never commits "still fails 'changed
nothing the student can see'". Audit seven planted it: it does not (the open
simplification box counts as a change), and the run went red only by a
crash. Now the wait's answer is read: the scene fails by name, "the board
never committed the step", straight after the edit. Planted (the board's
timer made endless): red with those words on the four devices that open Work
View. Balance scene under load with it: 12 of 12. Its platform test 5 of 5.

Trees, each on the one before:

| on | after 12 | after 13 | after 14 |
|----|----------|----------|----------|
| main `7205e19b49f0`, 12 to 14 by themselves | `e6153852a53b` | `6f05dfb5db8b` | `e62d38a52a00f2ee036c8e3ed990aa28824841f8` |
| main, after 01 to 11 | `753b996ec67b` | | `f1d5f922407a17f09df1bbc2d728db9eb38d380d` |
| next main `54ecf00dc`, by themselves | `d09797189059` | `805bf9ba4d50` | `610755f16ae67ab0424afde763825a36f4a9e23f` |
| next main, after 01 to 11 | `fd1243a52e35` | | `30c6f6eeb6ab1d00e591abda761e3eb294356ead` |

Not run for 12 to 14: any workflow on GitHub, the whole platform suite, CI's
own Playwright version (here 1.63).

Audit seven on 13 and 14: TAKE both, no conditions. It made the first cause
certain (one view's event 700 ms late: unmended red on the count and on the
saved words, mended green), and found that an event later than the settle
gives a red further on, not a false green. Three small points, taken up in:

**15.** `15-secure-test-notice-words-compared.patch`, sha256
`e0afbf760ca4e270468203778c24354077b3996cd9e1773774e769610ad192f8`, on 14. The secure Test's driver and its platform
test. (1) The notice a Back leaves is read while it is certainly up, straight
after the Backs, and its words compared between the views: before, a notice
with other words in one view was green, mended or not (the audit planted
"Nothing is saved at all."; with 15 that is red). (2) The full-screen check
asks nothing of a Test the browser never put in full screen. (3) The comment
says ten seconds. Whole driver 209 of 209 in each browser kind; 12 of 12
under mixed load at 390 in the headless shell; platform test 2 of 2; lint 0.
Planted in the product for (1): red, "the notice a Back leaves has today's words".

Trees after 15: main `7205e19b49f0`, 12 to 15 by themselves
`d07db177f4401b474ea17434a28ed7b53c7ad3f0`, after 01 to 15
`9ff64e9b6d70c19d323f87ce6d3fdb60fdc930d2`; next main `54ecf00dc`, by
themselves `8b1681fdbac2bd8cd71e8af8c11d6f09b88394eb`, after 01 to 15
`362963b9690db96ca8217792f2f252074453b8fa`.

Audit seven on 15: TAKE, nothing owed (four plants in the product: other words red, no notice red, a Test that never takes full screen green as it should be, leaving full screen counted in neither view red). 12 to 15 go to the integrator together.

## A join to mend by hand (audit seven's note, 27 December evening)

The polish fixes lane's `STEP-KEPT-AS-THE-STUDENT-LEAVES.patch` (c674d882aba7,
audited TAKE) renames the board's 620 ms timer from `window.setTimeout` to
`settleStep`. Patch 12's platform test pins the old name
(`tests/platform/workViewMatrixFindings.test.mjs`, the assertion on
`StepByStepAlgebraCore.jsx`'s timer). With both in, that one test is red.
Whichever lands second changes `window\.setTimeout\(` to `settleStep\(` in
that one line. Audit seven tried it: the file then passes 5 of 5 and the whole
Work View matrix passes on main with 12 to 15 and that patch.

**16, for that join, by the integrator's word (the test set lands first, the
step-kept patch second).** `16-after-step-kept-the-timer-by-its-new-name.patch`,
sha256 `663371e6521ed5088975be3b9883e1e72bdeb57f2f5548d869355a670f107ab4`. One line of
`tests/platform/workViewMatrixFindings.test.mjs`. It applies only AFTER
`STEP-KEPT-AS-THE-STUDENT-LEAVES.patch` (sha256 c674d882aba7…, on
claude/lane-polish-fixes at 67c68aaad2ec) on a tree holding 12 to 15, and is
required with that patch: without it the file is 4 of 5, with it 5 of 5. Not
part of the test pull request.
Trees after 16: main `7205e19b49f0` with 12 to 15 and the step-kept patch,
`d862c7c662421d74f7b69658b78e5f73d7d1e7e6` (before 16: `7eb6510f09dd`); with
01 to 15 and the step-kept patch, `f51b2a72335ad1637bbe470a43ed39955170e891`.

## 28 December: one more early read, and the platform tests' time limit

**17, the question driver's log-out in full screen: the check read too early.**
`17-log-out-check-waits-for-full-screen-to-end.patch`, sha256
`4e7128cff6e231c164c2ac7ca47f267231a7aa83c0bcbbfd22038bb734aed6e8`. The driver
`tests/browser/newStudentViewQuestion.mjs` and a new platform test. Tests only.
"On a laptop in full screen, it logs out and leaves nothing of the question
behind" read as soon as the question was gone; the browser ends full screen a
moment later (22 to 23 ms, measured by the R3/R4 lane). In CI's headless shell
it is red on main here too, on the first run. Now the question, full screen
and the question's layout are all waited for, ten seconds at most, and then
all three are read and held as before: nothing compared less. Proof, headless
shell: 30 of 30 under load (six at once, six burners); the whole driver 289
of 289; planted in the product (log-out no longer ends full screen): red,
with the same words; three plants against the platform test red (the old
wait; full screen no longer held; the laptop never put in full screen).
Lint 0. Trees: main `7205e19b49f0` alone `a33d984725ab837566362baca1b18d163528b780`,
after 01 to 15 `5fe3e8a6879fc3f2d024647bd90c0d7ff5435cb9`; next main
`54ecf00dc` alone `027760a31b89a1fa0961109be2ff287434ce112b`, after 01 to 15
`38815411d298685e83a6d72a68db05fe769488a5`.

Audit seven on 17: TAKE. It tried whether a student is ever left in full
screen after logging out: no; it ended 43 to 133 ms after the question went,
at up to 20 times slower, from a question and from Home.

**18, A WORKFLOW CHANGE, for the owner's yes by number: the platform tests'
limit, 25 minutes to 40.** (Recut after the audit: the number stands, my
reason for it was wrong. The first cut, c88bc737186c, is replaced.)
`18-platform-tests-time-limit-40.patch`, sha256
`df4b194948d7a383806a2dd0fadcace8bdbca12187a642a16d43c52609a409bd`. One line
of `.github/workflows/full-platform-suite.yml` (and its comment), and a new
platform test. Trees: main alone `07e3590e08f7f5b44795bfc34af7d7d0f0912615`,
after 01 to 15 and 17 `f83a0f8b4812707a4725887ea3921e2f53de2c65`; next main
alone `fbb86eb688f8706e0b14ac83d1952d6dad3daa57`, after 01 to 15 and 17
`3eb79b9342c47ea12a5fec339219bdfbc2a25672`.

What happened. On pull request 1024 (run 52179525043) the third quarter of
the platform tests was cancelled at its 25-minute limit with every test so
far passing; the re-run passed in 22.8. No test hung (the audit agrees: the
log's last quiet spell was 106 s, and three longer ones came before it).

The cause, CORRECTED: I wrote "a slow runner". It was not. Audit seven added
up each file's test time from the four logs: on that tree the third quarter
held about 44 minutes of test time, the others 24, 24 and 20. Node deals the
test files to the parts in name order, so every file added moves the later
ones to another part, and by chance the slow files fell together. On other
trees of the same day a different part was the heavy one. So the spread I
measured (a part took 10.2 to 23.2 minutes over the day's runs, the cancelled
one over 25) is the deal changing with each merge, not the runners; and any
merge can deal them badly again.

The two mends, and what each costs.

| | runner minutes on a run that passes | on a run that really hangs | what else changes |
|---|---|---|---|
| limit 25 to 40 (this patch) | none | up to 15 more, once, for the part that hangs | one number |
| five parts instead of four (not cut) | about 1 more each run (a fifth job's checkout, setup and install: 50 to 60 s) | none | job names "(n/5)", the matrix, the tests that pin four |

I recommend the limit, and so does the audit. Five parts would help more on
this tree than I first wrote (the audit's estimate: about 14 minutes on the
clock for the heaviest, not 22), but that is luck as well: the next file
added deals them again, and it costs a runner-minute on every run. The real
cure is a split by measured time, so that no part is heavy by chance: a later
job, not this patch. Nothing CI runs is shortened or skipped by any of these.

The test holds: four parts, each run by the suite's script; one limit on the
job, at least half as much again as the slowest part seen (25.2 minutes, the
cancelled one, so 38 or more) and no more than an hour; no shorter limit on
the step. Planted, red: the limit at 25, at 37, at 61, and none; and on the
first cut a part dropped and a ten-minute limit on the step. Lint 0. Not run:
the workflow itself.

Audit seven on the recut 18: TAKE. It still needs the owner's yes, as a workflow change.

## 30 December: the same race red on main twice; rates on three commits

Main's work-view-matrix failed on `69f365799b5a` and `23f5bdcca7c9` after
passing on `7ee7fe4b1ead`: scene balance-algebra, "closing Work View changed
the mathematics". It is the race patches 12 and 14 mend, and they are not on
main. The driver is the same file on all three commits (blob `e709d308b`).

The balance scene alone, 20 runs on each commit at once, under the same load
(four burners, four runs together), in the browser kind CI uses:

| commit | driver | red of 20 |
|---|---|---|
| `7ee7fe4b1ead` (green on GitHub) | as on main | 8 |
| `69f365799b5a` (red) | as on main | 11 |
| `23f5bdcca7c9` (red) | as on main | 13 |
| `23f5bdcca7c9` | with patches 12 and 14 | 0 |

Every red is the same two lines and nothing else. The commit that passed on
GitHub fails here as often as the two that did not, within chance (8, 11, 13
of 20): the mends between them did not change what the scene draws. Patches
12 and 14 apply unchanged on `23f5bdcca7c9`: tree after the two
`994f0948711532b2a37898dcefb6dd132ec7a494`.

## 30 December: a patch from the teacher view lane that goes with this set

Not cut here. The integrator asked the teacher view lane to send it to this list: it goes with the CI test set opened after R7 is out (Q288), beside 12 and 14.

| Patch | Where | sha256 | Tree | Audit |
|---|---|---|---|---|
| `REAL-RULES-WAIT-FOR-THE-SECOND-SAVE.patch`, tests only | branch `claude/lane-teacher-view-standard`, `slice-patches/on-the-launch-line/real-rules-wait/` | `5638f669c4c10fcbccaa3e7022744df1f26787e5067813c35010afa55d59e090` | on main `23f5bdcca7c9` after 12 and 14 (`994f09487115`): `e5e4f47dbb7a` | audit nine: TAKE (its page, `docs/handoffs/lanes/audit-nine.md` on `claude/lane-audit-nine`) |

What it mends, in its lane's words: the job `real-rules-browser` can go red by chance. When a lesson draft's save is answered "already exists", it is sent again after a pause of up to about 1.3 s, and two journeys could judge inside that pause. They now wait first, 10 s at most, and only for such a draft; one that is never saved is still red.

Checked here: the sum, and the tree after 12 and 14 (both as stated). It touches five files, all under `tests/`. Not run here: its tests or its browser journeys; those figures are its lane's and audit nine's.
