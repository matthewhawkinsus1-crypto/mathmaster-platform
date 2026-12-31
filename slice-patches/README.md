# Held cuts of the coordinator reports lane

**HELD. Nothing here is on `main` or in a pull request.** Each needs the owner's yes by number.

## On main `39c9edb0c258`, 31 December 2026

| Files | sha256 | Tree | State |
|---|---|---|---|
| `on-main-39c9edb0c258/CR-1.patch` | `0ee326d0da8f` (was `7e5e36b40999`) | `3ff2e62dfe83` | Cut again on the lanes lead's word: one table row's place. With the auditor for that hunk |
| `on-main-39c9edb0c258/CR-1-VITE.patch`, on it. **Never one without the other** | `57a214d97cb0` (was `92dbce13d637`) | `556aa54f74b7` | Cut again on the lanes lead's word: two places. With the auditor for those hunks |
| Rows 742, 743 and N98, below, same bytes | | `f1e4197cd19c` | Apply; ledger 0 |
| Row 630, below, same bytes, on `18c1416ed6c2` | | `9272ed305b0c` | Applies; ledger 0 |

The rest of this page stands on the fourth set, which is not on main.

## As it stands, 28 December 2026, 01:18 UTC, on the fourth set's end tree: `f80367512598`

**Nothing here is on main.** The base is main `e621c17f0d0d` with the 82 patches of `slice-patches/fourth-set-on-main-e621c17f/` on `claude/lane-polish-fixes-assignments-library` at `762f0d3f25de`. Every file here applies there with the bytes it had. Apply with `git apply --index`, in the order given. Every row: switch ledger from the end tree exit 0, and `switchLedger.test.mjs`. For the old main see this page at `90961faf5`.

**In one pull request WITH the set,** the ledger from main also needs a file of records, no code: `EV-1` with `EV-1-VITE` then `ROW-37-RECORDS-JOIN` (tree `96ee7fe31392`, exit 0); the two second-school patches then `SECOND-SCHOOL-PAIR-RECORDS-JOIN` (tree `c0c2fd7c6337`, exit 0). Without it, those exit 1 from main, because their lines stand right beside the set's and the script reads them as one change. In a pull request of their own after the set, leave the joins out. `CR-1`, row 630 and rows 742, 743 and N98 exit 0 both ways. `EV-1C`, `SECOND-SCHOOL` alone and `READINESS` alone exit 1 from main too; no join is cut for them.

| Patch | sha256 | Tree after it | State |
| --- | --- | --- | --- |
| `LEARNING-PROFILE-FITS-A-PHONE` (row 508) | `361d9b948e39b307378ddf03ab71a982eb447f630114d0a89b2c809b2b0acfce` | in the end tree | **In the fourth set** (its files 0040, 0041 and 0050): not to be landed from here |
| `DOK-NUMBER-ON-ONE-LINE` | `33c8543595dd74d19ad82a85bf1bbae6cd99173a3adab1ed787a687e057647d9` | in the end tree | **In the fourth set** (its files 0040, 0041 and 0050): not to be landed from here |
| `EV-1`, first | `ca06dcfe95cc9a67a6afd90e55d81af599b26e685b446ca8ba3d3093191fe276` | `10c86757074b` | **HELD until EV-2 lands with it** (the lanes lead, 27 December, 04:02 UTC; EV-2 is built on the integrator's side). Row 37, switched off, with `EV-1-VITE`. **Cut again** after audit three confirmed `c63b8bafaa7e`: the three exam cards are written another way, so that a test of the set's passes. Both builds are the same byte for byte. Audit three: CONFIRMED, 26 December, 15:15 UTC. **READY** |
| `EV-1-VITE`, on `EV-1` | `4982cfe205d6a689c863de8ee193e21cc807c8d641e237bb46e83f02227ed0b1` | `a2c54d786c35` | Audit three: CONFIRMED, same bytes |
| `EV-1C`, on both | `b363870270e27c090a24d805a963355a5a4d9a1bdd5d59178230cbd30f45fcee` | `e83624bc68f4` | Audit three: CONFIRMED, same bytes. OWNER-GATED (O23 b) |
| `CR-1`, alone | `7e5e36b40999e3d02c7964ef2b03d3e79743ea40de848986aad903cce8f5e8b4` | `ebe81e242a93` | Switched off. Audit three: CONFIRMED, same bytes |
| `CR-1-VITE`, on `CR-1` | `92dbce13d6374cc65471b1d9a94f0f8b9cba5b9f835bb16971e59c4dc633da69` | `c0fbfbf1ad3f` | The same |
| `SECOND-SCHOOL-TRUE-WORDS`, alone | `a4977d88016bb3d155c9b3c0904cec869ccaebf87a6e25b3bafd3f2bcef4ea7e` | `e6b93472afdf` | OWNER-GATED (N31). **Cut again:** same lines, one function line beside the set's new one. Audit one: the TAKE stands on this cut, on the owner's yes |
| `READINESS-FITS-A-MIDDLE-SCHOOL`, alone | `dbe1886702113e097e92095db841c522eb54f493f243ca5bdd2353a6b995190c` | `9a970b9fe97b` | OWNER-GATED (N32). **Cut again by hand:** the set changed the words inside the same three cards. Audit one: the TAKE stands on this cut, on the owner's yes. Both second-school patches together: `5bfaa17599fd` |
| `DEMO-STUDENTS-ON-A-PHONE` (row 742), alone | `09ae18d5d17259117e21859d43667f6b63738cb9c79e1b58e559fafa14bf53e8` | `3104820d168b` | OWNER-GATED (N69). Same bytes. Audit one: TAKE on the owner's yes |
| `SUPPORTS-HISTORY-WORDS` (row 743), alone | `30ff7866a0dcf14dbe87a118d967370c04b4a3a81ea5c731c3fe0f0ebe8fc5a0` | `eb62f885cdc8` | OWNER-GATED (N70). Same bytes. Audit one: TAKE on the owner's yes |
| `SEARCH-BOX-WITH-LARGE-TEXT` (row N98), alone | `9936680eb450ec4b0ba47a82dec286dc3e8d4c55a77fba7baba08fd361258e26` | `3c98fe9a69de` | OWNER-GATED. Same bytes as on main. Audit one: TAKE on the owner's yes. These three together: `44d641a876c9` |
| `READINESS-GROUP-NOT-WORKED-OUT` (row 630), on the coordinator walk's `READINESS-BASELINE-SAID-ONCE` `18c1416ed6c2` | `0872affcc0545d5c60c3c0e3b2f2f3cb196a4731482a2ff0f3eab5f1d7c77f45` | `81128fc1887c` | New. OWNER-GATED: seen today, no switch. Audit one: TAKE on the owner's yes |

**On bare main `e621c17f0d0d`, same bytes, ledger from main 0:** `CR-1` `9940859bc741`, with `CR-1-VITE` `712ae990ecde`; row 742 `a61de087a40a`; row 743 `fdbfbc35d917`; row N98 `e279d3299b00`; those three `a7b91e3bd8e1`; row 630 on `READINESS-BASELINE-SAID-ONCE` `e3fd1b9d1aa5`. `EV-1`, `EV-1-VITE`, `EV-1C` and the two second-school patches go after the set only.

**Where two meet:** `DEMO-STUDENTS-ON-A-PHONE` and either `SECOND-SCHOOL-TRUE-WORDS` or `CR-1` add records to one ledger file, `DemoExperience.jsx.json`; the second to land keeps both sides' records. `READINESS-FITS-A-MIDDLE-SCHOOL` and `EV-1` change the same three cards in `DistrictAnalyticsView.jsx`; whichever lands second is joined by hand, by this lane. `READINESS-FITS-A-MIDDLE-SCHOOL` also meets the two patches of row 630's pair in `TeacherAnalyticsDashboard.jsx` and its ledger file; this lane joins that too. The coordinator walk's `MASTERY-BAND-NEEDS-WORK` and `SECOND-SCHOOL-TRUE-WORDS` change the same place in `TexasStandardsDashboard.jsx`; the second to land is cut again (audit one).

`EV-1-VITE` must land with `EV-1`, and `CR-1-VITE` with `CR-1`. `EV-1` goes on top of row 508, because row 508 now does for everyone the layout `EV-1` used to do behind its switch.

**The owner's question, O35:** "On a phone, may a student's Learning Profile fit the screen, with DOK and its number on one line?" **Yes, 25 December, 16:00 UTC.**

The results of these cuts are on the [status page](../docs/handoffs/lanes/coordinator-reports-design.md). What follows was run on the earlier cuts, of the same product lines.

### Row 508: a student's Learning Profile fits a phone

**It has no switch: a teacher sees it as soon as it is merged.** Today the Depth of Knowledge table keeps 640 pixels, so on a phone every card of the profile runs off the right side once a student has counted work.

- **One product file:** `src/components/teacher/StudentLearningProfileView.jsx`. The cards keep to the screen; the table is as narrow as its words allow; what is still too wide scrolls inside its own card. That box is a new stop for the Tab key, with the spoken name "Depth of knowledge".
- **Seen in both teacher views,** in the full record and in the panel a student's name opens. The same fault and the same fix in both. On a Chromebook, 1366 by 768, at the usual text size, before and after are the same pixel for pixel.
- **Server functions to deploy: none.** No rule, index or stored record.
- **First load:** 0 bytes on sign-in, Student Home and Teacher Home, by content with names held still.
- **Ledger note** in the patch: `docs/plans/switch-ledger/notes/learning-profile-fits-a-phone.md`, box (d), a fix with no switch.
- **Pictures, before and after:** [phone, classic view](pictures/row-508-classic-phone-before-after.jpg), [phone, new view](pictures/row-508-new-view-phone-before-after.jpg), [Chromebook](pictures/row-508-classic-chromebook-before-after.jpg).
- **For CI, the integrator's to add:** a line in `.github/` for `tests/browser/learningProfileFitsPhone.mjs`. No CI job runs it yet.
- **It meets `STUDENT-PROFILE-WORDS`** (another lane) only in the ledger file of the same screen. Whichever lands second needs that record joined.

### `DOK` and its number stay on one line

Asked for by the lanes lead after row 508's audit. **No switch, and it needs row 508 under it.** On a phone "DOK 1" broke after "DOK". Now the two stay together and the word after them goes down a line.

- **One product file, two lines:** `StudentLearningProfileView.jsx`. No word changes. No server function, rule or index. First load 0 bytes.
- **The table is as wide as before.** A first form of one line grew the first column by 32 pixels and pushed the last column out of sight on a 390 phone. It is not used.
- **Both teacher views,** full record and panel. On a Chromebook at the usual text size, before and after are the same pixel for pixel in both. At 200% text only the classic view's panel changes.
- [Before and after, phone, classic view](pictures/dok-number-phone-before-after.jpg). Ledger note in the patch, box (d).
- **What ran, on `96734c77e0d3` (CI green):** full platform suite, 22,901 tests: 22,899 pass, 0 fail, 2 skipped; lint; `learningProfileFitsPhone.mjs`, 188 checks, exit 0, and 13 red with the old line back (rig `ea9fbd901`). Each of its four parts taken out turns the platform test red.
- **Not run for it:** CI's browser jobs, the emulator suites, Safari, Firefox.

### On `45f9341d7e24`, all four

Platform tests of these patches and the ledger order test: 41 pass. Both browser checks exit 0, no alarm, rig `ea9fbd901`. First load with row 508 and `DOK-NUMBER`, 0 bytes. `CR-1` and `CR-1-VITE` switched off change no byte of the site.

### What ran for row 508 and CR-1

| What | On | Result |
| --- | --- | --- |
| Full platform suite, row 508 alone | `498674247c56` | 22,552 tests: 22,550 pass, 0 fail, 2 skipped |
| Full platform suite, `CR-1` with `CR-1-VITE` | `498674247c56` | 22,572: 22,570 pass, 0 fail, 2 skipped |
| Full platform suite, the three | `498674247c56` | 22,575: 22,573 pass, 0 fail, 2 skipped |
| `tests/tools`, CI's plain checks, lint, builds; 481 rules tests; the three | `498674247c56` | exit 0 each |
| CI's 16 teacher and accessibility browser jobs, `CR-1` switched on; old rig | `498674247c56` | 16 pass |
| The 12 accessibility jobs of those, with a student who has counted work, so that the table is on screen; old rig | `df50a21a8c9c` | 12 pass |
| The other 42 emulator suites, the three | `df50a21a8c9c` | 42 exit 0; 1,413 tests pass, 0 fail |
| `learningProfileFitsPhone.mjs`, 168 checks; old rig | both | exit 0. On `main` without the fix 35 fail; without each of its three parts 10, 24 and 4 |
| `sampleDistrictFits.mjs`; old rig | both | exit 0 |
| Platform tests of these patches, and the ledger order test | `df50a21a8c9c` | 40 pass |
| The built site, `CR-1` and `CR-1-VITE` switched off | both | no byte changed |

**Not run:** the full platform suite and the 16 jobs again on `df50a21a8c9c` (by the lanes lead's ruling of 05:56: its nine merges touch no file of these patches); Safari and Firefox.

---

# History, before 24 December: EV-1, EV-1C and CR-1

**HELD. Nothing here is on `main` or in a pull request.** The owner accepted EV1 to EV4 and CR1 on 23 December 2026. That is a yes to build, not to merge or to turn anything on.

**For `main` at `dc8f618d28a3`** (tree `b37019eb21590450b7625f5476b7ff85884978aa`). Apply with `git apply --index`.

| Patch | sha256 | Tree after it | Since the cuts audit three confirmed on `c9734b4b6bbe` |
| --- | --- | --- | --- |
| `EV-1` | `36a0fefdb5e9e1677a79ec9a4130f4fc8d5d6dca2e2bfa9e8bba6fbd85759d30` | `0372be3a97dee50d7c4cc506f81d4f958e7cf662` | **Changed**, fifth cut, below |
| `EV-1-VITE`, on `EV-1` | `fe997039248ad9598c721a3a0add3d8aa099784acdd03ab42ba97ae63930d6ce` | `99f161b2dcba7fc943e96d13fd0c73070e1308c3` | Moved only: import lines changed place in `vite.config.js` |
| `EV-1C`, on `EV-1` | `1d096b288aa3d69cf01f0f42e3bac1aa08f006e8488d7905b91064ebc7100ba2` | `b3a16e5ce221aad790ca97639bf3c40dc29733de` | Same bytes |
| `CR-1` | `fc6886e5d53a99a938a042755b39c34b1b448410504d3397505869638d83fde3` | `499dd230cbbd612c29c0f58a1884b45cadb502a4` | Moved beside a changed row in the register of switches, and the tighter test the audit asked for is in. **Then changed again**, below |
| `CR-1-VITE`, on `CR-1` | `e8536a47ae077122ae0647abf125ee801ec8e265ddbab32deaa0e71b7711e010` | `d4a1ccb65007a6611840d57a3025a6a4e5045f1d` | Moved only, as `EV-1-VITE` |

All five together: `dd1331261c6427b6a4c7053b3f76e904ed245c65`, in the order above.

**Fonts.** CI draws most teacher screens in Liberation Sans and `system-ui` text in DejaVu Sans; these containers drew both in Inter until the lanes lead's ruling of 14:12 UTC. What follows was run again in CI's fonts on `0d0883f236ff`, with the shared rig at `933dde7ac`. Pictures drawn in CI's fonts: the two of the learning profile, [the District tab](pictures/cr-1-district-chromebook.jpg) and [the tab on a phone at 200% text, before and after](pictures/cr-1-district-large-text-phone.jpg) (the "after" retaken on 24 December, on `df50a21a8c9c`). **Every other picture here is drawn in Inter.**

**`CR-1` changed, 23 December. The last cut turned one test of the full suite red (a plain screenshot in a touch context, in my own browser check). This cut mends that and stands the six bars on one line. The full suite passes on it, and audit three confirmed it, held off, at 17:02 UTC.** At 200% text on a phone, which I had not tried before, the six-week chart, the campus table and the words in the day cards ran past their space; on a Chromebook at 200%, "Wednesday" did. Now the chart is two rows of three, the day cards widen with the text, long words break, and the campus table scrolls in its own box. At the usual text size it looks as it did. Held by `tests/browser/sampleDistrictFits.mjs`: nine sizes, both teacher views, light and dark; exit 0 on this cut, exit 1 on the last one and with each of the five changes taken out. **No CI job runs it yet.**

**`EV-1` in CI's fonts:** `lessonWorkProfile.mjs` exit 0 on this cut and 1 on the second cut; `contrastReview.mjs` on the learning profile exit 0, light and dark, on `main` alone, switched off and switched on; the new line is 5.74 to 1 in light and 9.37 in dark. Switched off, the page's four pictures are the same files as `main`'s.

**Fifth cut of `EV-1`, 23 December. Audit three confirmed it on `0d0883f236ff`, held off, at 14:00 UTC.** The scroll box around the Depth of Knowledge table is drawn only when there is a table in it. Before, a student with no counted work had a box around one line of words: a stop for the keyboard 20 pixels tall, under the 24 the target-size check asks for. `browser-teacher-large-text/1` went red on it with the switch on; on this cut it passes (run on `474dd9eef5ed`). A unit test holds it, red with the change taken out. The browser check now reaches the box with the Tab key, as the audit suggested, and is red if the box leaves the Tab order.

On `0d0883f236ff`: the switch ledger and `switchLedger.test.mjs`, exit 0 for each patch and all five; 57 tests of mine and near them pass; switched off, the build is `main`'s byte for byte, 784 files; first load switched on, sign-in 0, Student Home +15 bytes, Teacher Home 22 fewer. 

**All five as they stand, on `dc8f618d28a3`, switches off** (tree `dd1331261c64`), each exit 0: full suite, 22,367 tests, 22,365 passed, 0 failed, 2 skipped (grade tests on `main` that need the emulator); `tests/tools`, 2,031 passed; CI's 20 other plain checks; rules, 481 passed; the build byte for byte `main`'s. The other emulator suites last ran on `c9734b4b6bbe`, all passing; no server file is in these patches.

**On the newest `main`, `c31cb695c453`,** all five apply unchanged: tree `ba0ada04a988421f958703cb3e2ed72e6148cbd7`. **Running there:** the plain checks, then CI's browser jobs with the switches on and off, then the full suite.

**Fourth cut of `EV-1`, 23 December:** the third cut below, moved to this `main`, with one browser check added: `tests/browser/lessonWorkProfile.mjs`. A server of its own has the switch on. It opens the learning profile at 390 and 360 wide, at 360 with 200% text, and at 1366 by 768 at both text sizes: no card or line passes the edge; the Depth of Knowledge table keeps its 640 pixels and **scrolls inside its card**, by the arrow keys too; the new sentence is there. Exit 0 on this cut, exit 1 on the second cut and with each half of the layout fix taken out. **No CI job runs it yet:** that needs a line in `.github/`, the integrator's.

**Third cut of `EV-1` only, 23 December, on the lanes lead's ruling of 09:57 UTC. Audit three confirmed it, switched off, at 10:41 UTC; and the fourth cut, with `EV-1-VITE`, at 11:07 UTC.**

| What changed, all behind `EV-1`'s switch | Why | Test |
| --- | --- | --- |
| The learning profile and the level badge's hover text: "19 answers counted, on 2 standards. A level needs answers on 3." The words are in a new file, `whatALevelNeeds.js` | They read "19 of 12 usable pieces of evidence". Lessons counted make that common | `lessonWorkScreens.test.mjs`: none, below, at and above the need, and no standard; never "X of Y" |
| The learning profile's cards shrink to a phone, and its Depth of Knowledge table scrolls in its own box | That table appears once work is counted. It is 640 pixels wide and stretched every card off a 390-pixel phone. `contrastReview.mjs` went red on it | The same file, and `contrastReview.mjs`: red before, exit 0 now |

Two existing screens' files are touched for it: `StudentPerformanceBadge.jsx` (already in `EV-1`) and `StudentLearningProfileView.jsx` (new in this cut). A profile that brings no sentence (the student panel, until `EV-2`) reads "Not enough is counted yet."

- **21 changes taken out one at a time: each turned a test red.** Lint and the switch ledger, exit 0.
- **Switched off, the build is `main`'s byte for byte**, 784 files, on `c9734b4b6bbe`. Pictures of the page switched off and of `main` alone (taken on `2e9ff54b9927`) are the same file, on a phone and at 1366 by 768, light and dark.
- **First load, switched on:** sign-in 0, Student Home +15 bytes, Teacher Home 22 fewer, on `c9734b4b6bbe` (+6 and 31 fewer on `2e9ff54b9927`: the same content, in a longer list of file names). A first try added 241 bytes to Teacher Home and is not in this cut.
- **On screen, switched on,** Chromium, the test school, Students, Open, Learning Profile, at 390 by 844 and 1366 by 768: the new line reads 5.74 to 1 in light and 9.37 in dark, and stays inside its card. Pictures: [phone, before and after](pictures/ev-1-no-level-phone.jpg), [at 1366 by 768](pictures/ev-1-no-level-chromebook.jpg).
- **The fourth cut, all five on `main` `c9734b4b6bbe`, switches off** (tree `eaaedb573184`), each exit 0:
  - full suite: 22,260 tests, 22,258 passed, 0 failed, 2 skipped (grade tests on `main` that need the emulator);
  - `tests/tools`: 2,029 passed, 0 failed; CI's 20 other plain checks;
  - rules tests: 453 passed, 0 failed; the 41 other emulator suites: 1,317 passed, 0 failed.
- **CI's browser jobs on the fourth cut, switches on:** 8 of 43 finished, 7 passed; the red is the one the fifth cut fixes. Stopped there, because that cut is withdrawn.

**Second cut, 23 December, after audit three (page at `claude/lane-audit-three`).** `EV-1` and `CR-1` changed; `EV-1C` and both `-VITE` files are the same bytes as before.

| What changed | Why | Test |
| --- | --- | --- |
| `EV-1`, `StudentsRoster.jsx`, `pathLabel`: always the levels My Math Path uses. The line is `main`'s again | With the switch on, a student who missed everything read "Scaffold / repair" over a Path still establishing a baseline. A teacher would think support had started | `lessonWorkLeavesPathAlone.test.mjs`: the words are the same on and off, on the list, Overview and the Path tab |
| `CR-1`, `SampleDistrictView.jsx`: with one campus chosen, no "All campuses" row or column | It showed that campus's own figure: 82% where the district's is 79% | `sampleDistrictView.test.mjs` |

Each test goes red with its change taken out. Both switches off, the build is still `main`'s byte for byte, 784 files; first load with all switched on is 0, +6 and -8 bytes, as before.

**Each `-VITE` patch must land with its main patch.** It is apart only so that the rest can be read without `vite.config.js`, which is the integrator's. Without it the switch is still off and the screens behave as today, but the build is not `main`'s byte for byte, because nothing folds the new code away.

**No server function, rule, index or stored record in any of them.** Server functions to deploy: none.

## EV-1: teachers' screens count today's lessons

Switch `LESSON_WORK_ON_TEACHER_SCREENS`, off. What a teacher sees with it on is in the [ledger note](../docs/plans/switch-ledger/notes/lesson-work-on-teacher-screens.md) the patch adds.

**It changes fewer files than my list of 23 December.** `WeeklyPathControls.jsx`, `WeeklyPathGradePanel.jsx` and `TeacherAnalyticsDashboard.jsx` need no change: EV-2 can hand them the counted levels from the teacher workspace and the gradebook. A new prop on them would also have changed the switched-off build.

**Until EV-2, four places stay as today even with the switch on:** the levels and groups on Analytics, Weekly Path, the Gradebook's badges and the student panel. The switch should not be turned on before EV-2. The three exam cards on Analytics do go blank with EV-1.

**CCMR Readiness is not in it.** That is `EV-1C`, below.

**The join with `TEKS-COUNTS-SUBMITTED-WORK`:** one line, `studentAsTeksDashboardReads` in `src/platform/mastery/lessonEvidenceProfiles.js`. If both land, that line must hand the student through `teksDashboardStudents`. Until it does, Demand & Complexity and Students would count a question a student has only started, and Item Analysis would not.

**The student panel will disagree with the list until EV-2:** a student can read "On Level" on Students and "Establishing Baseline" in the panel. That is why the switch waits.

**It changes one shared test helper I did not write**, `tests/platform/helpers/rerenderingHookShim.mjs`: it gains `use()`. Nothing in it is taken away.

### For the owner: what should the page say beside the plan?

With the switch on, a student can read "Below Level" above a week planned at the middle difficulty, on one page. That follows from your EV3 answer: My Math Path does not count lessons. But the page does not say why. **Recommendation:** one line under the week's plan, for teachers only: "This week is planned from My Math Path's own work, not from lessons." Not built.

### For the owner

**How many exam-style answers should fill an exam card (SAT, ACT, TSIA2)?** Your ruling was "until exam-style questions are answered". This build keeps the three cards blank for every class. If one answer were enough, the ACT card would go back to 100% on track after a single question, because its figure is worked out from lesson work, not from the exam-style answers. **Recommendation:** keep them blank until the figure itself is worked out from exam-style answers, then set the number.

## EV-1C: the course column of CCMR Readiness

Its own small patch, by the lanes lead's ruling, so that the owner can say yes or no to it alone. Same switch, off. **The owner has not been asked yet.**

With the switch on, "Course mastery" shows a figure for a student with finished lessons, where today it shows a dash. In the made-up class, all 30 have one. Nothing else on the screen changes. [Picture](pictures/ev-1c-ccmr.jpg).

**Tell the owner this when asking:** 9 of those 30 read "Establishing Baseline" on Students, which means too little work for a level, and yet have a figure here, one of them 93%. The column has never had a least amount of work; it only shows now because it now has figures. **Recommendation:** say yes to the column, and show a dash there until a student has a level. I have not built that dash.

**With the demo evidence lane's `CCMR-COUNTS-LESSON-EXAM-QUESTIONS`** (sha256 `8f80f5aca99a`): either can land first. Best: `EV-1`, `EV-1C`, then theirs. Whichever is second is joined by hand in one place in `TexasStandardsDashboard.jsx`: keep their `assignments=` line and this patch's `profilesByStudentId=` line. The ledger file for that screen is two lists joined. I joined them that way in scratch, and both patches' tests passed: 34 of 34.

What ran: one new test, shown red with the change taken out; the switch ledger and lint, exit 0; the switched-off build, the same as `main`'s byte for byte, 784 files; switched on, the same first load as EV-1. The full suite with it is still to run.

## CR-1: a sample district report in the free demonstration

Switch `SAMPLE_DISTRICT_VIEW`, off. Slice 1 only. A fifth tab, District, in Demo Experience. It reads a made-up district written in the code, no student record, and stores nothing. CR2 to CR7 are not built.

**Where it differs from the drawing:** no Print button; no link to the questions students met; weeks are labelled by how long ago they were; each district total is the sum of the printed campus figures.

`CR-1-VITE` also changes the made-up school's test build (`tests/browser/teacherWorkflow/vite.config.mjs`), so that it can be started with the tab on: `SAMPLE_DISTRICT_VIEW=on`. The production test build takes the same setting from it.

## What ran

**The second cut (before the change to `EV-1` above), all five patches together, on `main` `e9327740ce0d` (tree `d26ab74d090a`):**

| What | Result |
| --- | --- |
| Full platform suite | Exit 0: 22,199 tests, 22,197 passed, 0 failed, 2 skipped |
| Security rules tests, `test:rules` | Exit 0: 453 passed, 0 failed, 0 skipped |
| The 41 other emulator suites (every `test:` command that starts the emulators) | Each exit 0: 1,307 passed, 0 failed, 0 skipped |
| CI's browser checks | Stopped after 4 of 40 jobs to start again on a newer cut: 3 passed, 1 red, explained above |

The two skipped are the same two grade tests as below. The fourth cut's totals are above.

**Edited checks: none.** No existing test's expected value changes. `EV-1` adds React's `use()` to the stand-in at `tests/platform/helpers/rerenderingHookShim.mjs:90`, and `CR-1-VITE` adds an off-by-default setting at `tests/browser/teacherWorkflow/vite.config.mjs:59`. With `main`'s own copy of both on the patched code, the 14 test files that load the stand-in gave exit 1: 142 of 147 passed, and the 5 red are new tests of `EV-1`'s own that need `use()`.

**From here down, the totals are for the first cut, `EV-1` and `CR-1` only.**

**Full platform suite, `npm run test:platform`'s own command, on both cuts together:** passed on the exact final tree (`6ca2f9631e00`): 22,196 tests, 22,194 passed, 0 failed, 2 skipped. The two skipped are grade tests on `main` that need the database emulator; neither is mine.

The first full run found two failures, 22,191 of 22,195 passing:

- **A real miss of mine, fixed:** neither switch had its row in the register of switches (`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`). Each patch now adds its own.
- **Not the change:** `testsAffected.test.mjs` needs more history than this container's clone held. It failed the same way on `main` itself. The clone now holds the history.

**The browser found a fault the tests could not, fixed:** in the District tab one table ran under the next card and another hid its figures, because the dashboard gives every table a least width. Both tables now have a whole row. A test holds it.

| What | Result |
| --- | --- |
| New tests, EV-1 | 15, and 1 for its build line |
| New tests, CR-1 | 21, and 2 for its build lines |
| Each new test shown red with its change taken out | Yes: 19 changes for EV-1, 31 for CR-1, and the build lines |
| `npm run lint` | Exit 0 on each. The first cut of EV-1 had one error, fixed |
| Switch ledger check | Exit 0 on each |
| In Chromium at 1366 by 768, both switches on | Students, a student's panel, Demand & Complexity, Analytics and the District tab: no page error. The District tab also at 1920 by 1080 and 390 by 844: nothing outside its card. On a phone the standards table scrolls sideways |

**How the screens were reached:** the shared sealed rig, the made-up school from the demo branch at `f5ce37f7e` with both cuts on it, opened as its teacher in today's teacher view, then the menu. Class: Algebra II, Period 3, 30 made-up students. Demand & Complexity now shows 60, 638 and 133 answers at DOK 1, 2 and 3; before, none. On Students, 16 read On Level, 5 Below Level and 9 Establishing Baseline.

**Both teacher views, light and dark:** Students, a student's panel, Demand & Complexity, CCMR Readiness, Analytics and the District tab, at 1366 by 768, with all three switched on. No page error, nothing wider than the page, and no text under the 4.5 to 1 contrast line on any of them. (Today's view in light was the check above; CCMR Readiness was not in it.) The new view is wider, so the District tab's tables have more room: [light](pictures/cr-1-district-new-view.jpg), [dark](pictures/cr-1-district-new-view-dark.jpg).

**The repository's browser journeys, switches off, first cut with `EV-1C`:** 49 of 59 passed; the run then reached its time limit. The run on the second cut replaces it.

**Pictures:** [Students](pictures/ev-1-students.jpg), [Demand & Complexity](pictures/ev-1-demand.jpg), [Analytics](pictures/ev-1-analytics.jpg), [District tab](pictures/cr-1-district.jpg).

**What did not run:** Firefox and WebKit, a screen reader, and the two skipped grade tests.

## First load, by content, with file names held still

| | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| Both switches off (as shipped) | 0 | 0 | 0 |
| EV-1 on, fourth cut | 0 | +15 bytes | -22 bytes |
| CR-1 on | 0 | 0 | 0 |

Compressed bytes. Each switched-off build was compared with `main`'s: 784 files, **the same byte for byte, names and all**, for each switch. The first-load budget check exits 0.

## Order with the other work on these files

Each pair was applied both ways round on `e9327740ce0d`. Every held patch below also adds the same switch-ledger file for the screen it changes, so whichever lands second must join two lists; those are not counted as conflicts here. Work that adds a switch may also add a row beside one of mine in the register of switches: keep both rows.

| Other work | EV-1 beside it, either order |
| --- | --- |
| `STUDENT-PROFILE-WORDS` (`5f67eff6e391`, polish fixes, teacher data; waits for the owner's yes) | **Clash, either way round, on `5083a3cd6aac`:** both change the box a student without a level gets, in `StudentLearningProfileView.jsx`. Whichever lands second is cut again. If theirs is first, `EV-1` switched off keeps their words. Checked with `EV-1` `36a0fefdb5e9` |
| #926 | Code joins cleanly. It also changes `TexasStandardsDashboard.jsx`, `TeacherAnalyticsDashboard.jsx` and `TeacherWorkspace.jsx` |
| #925 | One line by hand in `StudentsRoster.jsx`: the React import; keep both names. It also changes `TeacherWorkspace.jsx` |
| Demo evidence: `TEKS-COUNTS-SUBMITTED-WORK` | Code joins cleanly, then change the one line above |
| Demo evidence: `CCMR-COUNTS-LESSON-EXAM-QUESTIONS` | Code joins cleanly |
| Teacher data: `NOT-ENOUGH-WORK-YET-WORDS` | Code joins cleanly, but it renames "Establishing Baseline", which `lessonWorkScreens.test.mjs` pins on three lines. Those move, with that reason written beside them |
| Teacher data: `STUDENTS-INTRO-WORDS`, `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO`, `TEKS-OPENS-ON-CLASS-COURSE`, `TEKS-ROW-4-BOTH`, `TEKS-SCREEN-BUTTONS` | Code joins cleanly |
| Teacher data: `STUDENTS-LIST-READS-CLEAR` | By hand in `StudentsRoster.jsx`: the path label and the table line |
| Teacher data: `ANALYTICS-FITS-THE-CLASS`, `ANALYTICS-WORDS` | By hand in `DistrictAnalyticsView.jsx`: the line with the cards. With the switch on, the blank cards win |
| Teacher data: `TEKS-WORDS` | By hand in `TexasStandardsDashboard.jsx`: two additions in one place; keep both |
| Goal setting: `WEEKLY-PATH-PRACTICE-EXISTS` | Code joins cleanly |
| Goal setting: `E3` | Does not apply to this `main` alone, so not shown |

The two `-VITE` patches: #923 joins cleanly with both (it and `EV-1` each add a row to the register of switches in one place: keep both). #871 and #872 join cleanly in `vite.config.js`; in the made-up school's test build both they and `CR-1-VITE` add a `define`, so keep both lines. #766 does not apply to this `main` alone, so not shown.

**After #925 and #926 land I will cut EV-1 again.** EV-2 waits for every open pull request that changes `TeacherWorkspace.jsx` or `gradebookTabView.jsx`: #901, #923, #925, #926, #928 and #766.
