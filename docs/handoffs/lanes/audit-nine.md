# Audit nine: verdicts

Independent audit lane for the integrator. Newest first. Every number below is this lane's own unless it says otherwise.
Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

Queue: the new teacher view (`claude/lane-teacher-view-standard`), taken over from audit seven, which keeps the new student view.

## Polish notes

Raised only; none of these holds a patch unless its row says so.

| Screen | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| TEAMS → Outlook and the three other tool tabs, with the keyboard (patch C) | Pressing "Link a class on the Sync tab" opens Sync, but the keyboard's place is lost and Tab starts from the top of the page | The button goes away with its tab, and nothing takes the focus | A teacher who works by keyboard, before a class is linked |
| Families → Contacts (patch A leaves it) | "All classes · records stay connected by canonical student ID." | The system's own words, right under the new title. Track 3 mends it | Every teacher who opens Families |
| Class → Attendance, with the keyboard | After every Present, Late or Absent, the keyboard's place is lost and Tab starts from the top of the page. The classic screen does the same | Marking a class of 30 means starting over 30 times. The buttons are switched off while they save, which drops the focus | Any teacher who works by keyboard |
| Class → Attendance | One large message for each mark, three at a time, over the "Reason and earlier marks" of four students. A first mark is called "Attendance correction saved … any earned extension was reconciled" | Nothing was corrected, and the words are the system's own | Every teacher, every day |
| Grading → Gradebook on an upright iPad (P10, still at P21) | Rows 81 px high; at 1366 wide the usual row is under 60 | The tidying stops at laptop size | A teacher on an iPad |
| Grading → Gradebook at 1366 wide (after P10) | "Establishing Baseline" sits beside some names and under others | Rows of uneven height with no visible reason | Every teacher |
| Home, "Something to check" opened (P9) | "Home is showing live/system information from the lightweight roster. Full academic-history findings load only on detail screens." | It describes how the page is built, not what to do | Every teacher; first thing a visitor opens |
| Grading → Tests | "Controls require the signed-in teacher role; there is no browser-stored proctor PIN." | Internal | An instructional coordinator looking at testing |
| Grading → Mastery | "Active Texas Course Registry", "56 TEKS expectations loaded · current STAAR readiness/supporting metadata available", "Full JSON" | Internal | The same visitor |
| Plan → Assignments | "Content V1", "ONTIME" on each card | Internal labels. P4 turns them into words | Every teacher until P4 |
| Setup → Schedule, and the gradebook before a class is chosen | Headings and some text centred, the rest from the left | Two styles on one page | Every teacher |
| Top bar up to 1240 px wide (after T1), with the keyboard | From the class chooser, Tab goes down to the tabs, then back up to Find | Order on the page and order by key differ. The phone layout has done this all along | A teacher on an iPad with a keyboard |
| Phone (after P5) | Buttons at least 32 px high; an upright iPad gets no larger ones | 44 px is the usual size for a finger | A teacher on a phone or iPad |
| Setup → Math Tools (after P18) | Two titles, "Math Tools Lab" and "Math Tools Preview Bench", a tall blue banner, then the list | The tools start halfway down the page | A visitor who asks to see the tools |
| Browser extension (X1), once the new view is the default | "Grade Export (new view: TEAMS → Sync)" | The standard view will be the one in brackets | Every teacher who uses the sync |
| Classic Home, Live Class, two lessons today | "Active timers: Warm-Up · 9:35, Warm-Up · 9:35" | Nothing says which lesson each belongs to | A teacher with two lessons in one period |
| Classic Home, "Live classroom ready" | "Home is using the lightweight live roster so it does not keep every student's historical grade record in memory" | It describes how the page is built | Every teacher on Classic |
| Case review, printed, under the assignments table | "its category and weight are set in the gradebook (TEAMS)" | TEAMS is written into the sentence (`studentCaseReview.js:69`), so it prints whatever system a district uses | A coordinator or parent in another district, on paper |
| Grades → Details, each question's card | "Question 1 · freeResponse · Grade ×1" | The program's own name for a kind of question | Every teacher who opens Details |
| Setup → Math Tools on a window wider than 1560 px (after row 33) | Opening the Systems Workspace makes the whole page narrower, 1920 to 1560, and closing it widens the page again. The new view does this already; Classic joins it | An old rule that widened the page for wide tools (`App.css`, `#root:has(…"wide")`) now narrows it | A teacher on a large monitor |
| Lesson review, closed with Escape after Save | The keyboard is left on nothing and starts from the top of the page. Same before and after patch W | The place is lost | A teacher who works by keyboard |

## A kept sign-in is one in every tab: TAKE once one README sentence is corrected; and no support panel under the projected tiles: TAKE

At `d6b7eaa19`. On top of the two in the next section, in this order.

| Patch | Sum | Tree after | Verdict |
|---|---|---|---|
| `SUPPORT-PANEL-NOT-PROJECTED` (Q837) | `5a10e6a830ae` | `91dffe16debb` | TAKE |
| `KEPT-SIGN-IN-IN-EVERY-TAB` (Q838) | `729732d2b121` | `e868e39f074d` | TAKE, the README sentence below first |

- **Kept sign-in: the fault is there and the patch mends it.** With the old order put back, a second tab signs the first out and cannot load the account. With the patch both stay in, for a student and a teacher, and Log Out in one is Log Out in both.
- **Owed, in the README:** it says nobody already signed in is signed out by the change. One case is. Someone has a tab open from before the release, loaded again since they signed in; they open a second tab after it. The old tab is signed out and the new one says "MathMaster could not load your account" (4 of 4). Today those two tabs both stay in. **What heals it:** loading the old tab again, or signing in there, then loading the new one. Loading only the new one does not. It can happen only while a tab from before the release is open. A person with one tab stays in.
- **For the release:** put it out outside school hours, and tell whoever answers teachers that day those two steps.
- **Google's sign-in window:** the button still sends for Google's script, as before. The window itself cannot be opened here. Someone should sign in with Google once on the preview, before the release.
- **Not from this patch, seen on the way:** with the browser's `localStorage` completely full, the app stays at "Loading your MathMaster workspace…", with the old order too. The error is Firestore's. With 1,000 characters free it opens.
- **Support panel:** gone while the large tiles are on, in both views, on a laptop and a phone, and back after. On the old code the check fails. **A note:** a teacher's half-written note in that panel is lost when the large tiles are turned on. Read in the code, not tried.
- **First load gets smaller,** compressed: 997 bytes on sign-in, 970 on student Home, 989 on teacher Home, for the two together.
- **Ran:** the ledger from `23f5bdcca` after each; lint; 1,192 related tests; the late sign-in journey twice, and once with the old order; eight other real-rules journeys. No test name removed.
- **Not run:** a full suite, the CI browser jobs (the lane is running four), a real Chromebook.

## Log Out waits for the last answer, mended; and the integrity mark is not drawn on projected tiles: TAKE both

At `f0fef0860`. In this order, on the fourth step's end `d2941fbe7e47` (list at `0efb9ca4b`).

| Patch | Sum | Tree after | Verdict |
|---|---|---|---|
| `LOG-OUT-SAVES-THE-LAST-DRAFT-on-the-launch-line` (Q777, Q791) | `50f628aac953` | `383416eaf796` | TAKE |
| the same, on main `23f5bdcca`; one or the other, never both | `5fff6bd7ab15` | `0e00e98b0796` | TAKE |
| `INTEGRITY-MARK-NOT-PROJECTED` (Q790) | `5a647113dc7f` | `c2cdf1dce1ec` | TAKE |

- **What I asked for in Log Out is done.** At the press, the sign-in is taken out of the browser's storage and kept by the open page alone, for the last save. A page loaded again, or closed and opened in a new tab, shows the sign-in screen, for a sign-in kept on the device too. Signing in again is kept as before. With that one call taken out, the browser check fails.
- **A last save that fails is now tried again** with the lesson closed. With that taken out, a test fails.
- **The integrity mark** is gone from the Large room tiles, in both teacher views, on a laptop and a phone, and stays on the teacher's own tiles. On the old code the new check fails.
- **A suggestion of mine, taken back:** I had asked Log Out to wait for the sign-in to have left the storage. Firebase already does the two in turn; the lane showed me, and I read it there.
- **For the owner, about the first load,** compressed, by my measure: Log Out adds 75 bytes on sign-in, 285 on student Home and 310 on teacher Home; the lane has 72 and 275. That is more than the first cut's 27 and about 205. The integrity mark adds 2 at most.
- **The support panel under the projected tiles:** answered by the owner (Q837); the patch is just above.
- **Ran:** the ledger from `23f5bdcca` after each; lint; 3,299 related tests; the Log Out journey twice on the list's end and once on main; seven other real-rules journeys; the integrity check twice. No test name removed, six added.
- **Not run:** a full suite, the CI browser jobs (the lane is running three), a real Chromebook.

## Log Out waits for the answer a student has just typed (Q777): TAKE WITH CHANGES, both cuts; and it waits for the owner's yes

**Replaced by the cuts just above.**

At `8d8f79f72`. `d4ea2038a651` on main `23f5bdcca7c9`, tree `70e957d622c1`. `f542f9c7bbf0` on the list at `eb49e40c0`, tree `9272dd36de06` after 57z7, `479b064191a2` after 61. The same change in `src` in both.

**It does what it says.** On today's code the lane's new browser check fails: the answer typed just before Log Out is not on the server. With the patch it passes, once on main's cut and twice on the other, and signing out took about 0.3 to 0.4 seconds. A save that is never answered ends the wait at 2.4.

**Owed, one:**

- **The page reloaded during the wait leaves the student signed in.** With the patch, Log Out and then a reload brings the student's own Home back: 3 of 3, both 0.15 seconds after the press and, with a stuck save, a full second after. On today's code it is the sign-in screen, 3 of 3. So a student can press Log Out and still leave the account open for the next one on that Chromebook. Closing the tab and opening a new one gave the sign-in screen each time, for a student signed in by PIN. A sign-in that is kept on the device I did not try. The press should be remembered at once, so that a page opened again finishes signing out; and a browser check should hold it.

**Suggested:**

- **A last save that fails once is not tried again.** The code means to try up to three times, but the lesson's screen has closed by then and the saver has stopped. In a small test the second try came with the lesson open, and never with it closed. Make it try, or change the comment that says it does.
- The wait has no announcement for a screen reader. The other words on that screen have none either.

**For the owner, with Q777:** the first load grows, compressed, by 27 bytes on sign-in, 208 on student Home and 202 on teacher Home by my measure on the list's end; the lane has 27, 204 and 204. New words: "Saving your work…".

- **Read, and right:** the two-second limit; an edit made while a save is on its way; the student's screens are gone before the wait starts; nothing signs them in again by itself; the two changed tests are fair.
- **Ran:** the ledger on both cuts and after 61; lint; 2,687 related tests; the new journey and six other real-rules journeys on the list's end. No test name removed, five added.
- **Not run:** a full suite, the other CI browser jobs, a real Chromebook.

## Teacher view, "Classic view" is saved as a choice, then the switch on top; and the journeys that wait: TAKE all three

At `51813243f43d`, on the list at `3c48a26ae`.

| Patch | Sum | Tree after 57v | Tree after 61 | Verdict |
|---|---|---|---|---|
| 1, `CLASSIC-CHOICE-IS-SAVED` | `3c05e50c219d` | `f9c56be1122c` | `17803196a948` | TAKE; it can go on now |
| 2, `HELD-new-view-is-the-standard`, on top of 1 | `4d8191449905` | `173ab1466bab` | `97494664016d` | TAKE; its release still needs the owner's own yes |
| `REAL-RULES-WAIT-FOR-THE-SECOND-SAVE`, tests only | `5638f669c4c1` | | `a19fa4014b03` | TAKE |

- **1 changes nothing a teacher sees.** Going back to the classic view is now remembered as a choice, not as nothing. I tried five cases in a browser before and after it: never chose, new view on, new view on with a full storage, classic saved, and `?classic=1`. The same view came up each time.
- **It does its job.** With 2 on top, a teacher who had gone back to the classic view stays there, and one who never chose gets the new view. One who went back before 1 is released left no mark and will start on the new view once; the lane's notes say so.
- **Only a teacher can write it:** the "Classic view" button, the button on the "something went wrong" screen, and `?classic=1` in the address.
- **First load with 1, compressed:** sign-in the same, student Home 15 bytes less, teacher Home 6 less.
- **2 ends as the cut I took,** `c9a5531b3c55`, but for a two-line comment. It takes that cut's place wherever 1 is underneath.
- **The wait is right.** It waits 10 seconds at most, and only for a repeated draft with no good answer; a draft never saved still fails. The two journeys that fail on a refusal are the two that now wait. Both pass here, but no repeat happened in my runs, so I have not seen the wait work in a browser. The lane has: with the first save repeated and then saved, 4 of 4 runs pass; with the draft never saved, the journey fails, as it should.
- **Ran:** the ledger from `9c9f13f81` at all four ends of 1 and 2; lint with both; two faults of mine in 1 each turn a test red. No test name removed.
- **Not run by me:** the related tests again, and the CI browser jobs. The lane reports the four CI jobs green on 1, at `f9c56be1122c`.
- **Owed:** nothing. 1's ledger record says the owner's yes is "to be asked with Q770". The number is right, by the lane's account; only "to be asked" is out of date.

## Teacher view, the new view as the standard, for the list without track 3: TAKE `c9a5531b3c55`; its release still needs the owner's own yes

At `1df1c8de2de4`. Tree `0969360d22a0` after 57v, `fe20bba3803d` after 61. It replaces `d05b72e99a96`, just below.

- **What is new:** three lines, all in `tests/browser/realRules`. Two give the staff in two journeys an id, so the test school's saved "Classic view" reaches them; the third is a comment. No line of the app differs from the cut before, or from `7f9f89c876b2`.
- **I ran all eight real-rules journeys myself, after 61:** all pass. The two that failed still fail on the cut set aside, both looking for "Log Out", which the new view keeps inside its account menu.
- **Also ran:** the ledger from `9c9f13f81` on both ends, and lint after 61. The 1,733 related tests and the two teacher journeys were run on the cut before; the app code is the same.
- **Not run by me:** the four CI browser jobs. The lane reports them green on the cut before.
- **Owed:** nothing here. **`89892752d5c9`, the cut for after track 3, still lacks these three lines. Do not use it until it is cut again.**
- **The draft that was refused once: not this patch.** By the lane's runs, the same number each side, the journey can go red with or without it, because it judges before the app's second save is answered. The draft was saved in 16 of 16. I read that report and did not repeat it. Two things stay open, neither owed here: the journey should wait for that answer, with a limit; and nobody knows yet why the first save sometimes finds a draft already there.

## Teacher view, the new view as the standard, for the list without track 3: `d05b72e99a96` SET ASIDE

**Do not use this cut or `89892752d5c9`. I took both, and that word is withdrawn.** The lane then ran the real-rules journeys I had listed as not run, and two go red with either cut: `late-sign-in-answer` and `student-first-sign-in`. By the lane's account it is test set-up only: those two journeys make their staff without an id, so the test school's saved "Classic view" never reaches them. No line of the app is at fault, but the CI job would be red. I have since seen both fail. The next cut for this end is `c9a5531b3c55`, above.

What I found on the cut set aside:


At `ad0b5645a0f3`. The after-release lane placed the visitor set on its list without track 3 (`3c48a26ae`), so that end has its own cut. Use this one there, and `89892752d5c9` if track 3 is underneath.

| On | Base tree | Tree after |
|---|---|---|
| the list to 57v | `eadd2d82bc7a` | `a0b005f158f3` |
| the list to 61 | | `f80d5713ade7` |

- **It is the cut I took:** the same 13 files and lines as `7f9f89c876b2`, but for a blank line in the notes page and one joined ledger record.
- **Also read:** 57r to 57v, 58 and 61 on that list are the files I took, by sum. 59 and 60 have new sums because the lines around them moved; 59 to 61 together make exactly the changes I took.
- **Ran:** the ledger from `9c9f13f81` on both ends. After 61: lint; 1,733 related tests; the `default` and `unsaved` journeys twice, 8 passes each time; the real-rules journey for a new class.
- **Not run:** the other real-rules journeys and the CI browser jobs on this end.
- **Owed:** nothing. One open point covers both cuts: the lane saw one real-rules journey, about a student's draft, go red once with this patch on. It is repeating it with and without the patch. That count should be in before either cut goes on the line.

## Teacher view, the new view as the standard, joined after the visitor set: `89892752d5c9` SET ASIDE, see the section above

What I found on it:


Tree `560c8f467dfa`, at `e8b0c5502e`, on the same base (`d28eabf7acee`). It replaces `d2111727114e`, just below, which must not be used.

- **It is the cut I took.** Compared by program with `7f9f89c876b2`: the same 13 files, and the same added and removed lines in every one but two. Those two are a blank line in the notes page and one joined ledger record.
- **All three missing things are back:** "Classic view" works on the first press when the browser cannot save, its two tests are there, and the real-rules test school is changed.
- **Ran:** the ledger from `9c9f13f81`; lint; 1,644 related tests; the `default` and `unsaved` journeys, three times, 8 passes each time; the real-rules journey that failed on the last cut, which now passes.
- **Not run by me:** the other seven real-rules journeys and the four CI browser jobs. The lane is running them; they should be green before this goes on the line.
- **Owed:** nothing.

## Teacher view, the new view as the standard, joined after the visitor set: DO NOT TAKE this cut

`d2111727114e`, tree `131287eeba2d`, at `c997f0d6e`. The trees match: track 3's full end `9273dc6bcb06`, then A to E `d28eabf7acee`, all built from the files. But it is not `7f9f89c876b2`, the cut I took. It was joined from an earlier one, so three things I had asked for are missing:

1. **"Classic view" does nothing on the first press when the browser cannot save** (storage full or blocked). The new view stays; a second press works. Seen twice out of twice. The taken cut cures this.
2. **The two tests that hold that cure,** one platform test and the `unsaved` browser journey.
3. **The change to the real-rules test school.** Without it a CI journey goes red: `test:new-class-browser:emulator` exits 0 before this patch, 1 with it, and 0 again with the change put back.

- **The cure is small.** The missing parts of the preference file, the platform test and the test school go on this base cleanly, and the 27 tests in that test file pass. The journey, the notes page and the ledger records are left to join by hand.
- **What is there is right:** the join in `TeacherWorkspace.jsx` is one comment beside the district administrator's line, as the lane says.
- **Not run:** ledger, lint and the related tests, as the cut has to change.
- A to E stand as taken. `7f9f89c876b2` stands as taken on its own base.

## Live Challenge, a No clock game pays nothing for speed: TAKE, and it waits for the owner's yes (Q763)

**The cut to take is now `6c7c7cdb7820`, tree `f905f3683b09`, at `1b2b9eb75753`: TAKE.** It is the cut below plus the one test I suggested, and nothing else. The test passes, 13 of 13 in its file, and the fifth fault now turns it red. The ledger and lint pass. The lane reports the owner's yes to Q763; I have not seen it myself.

One thing no test holds, and it is not owed: the lobby rule's own check that the pace setting is on. It would matter only if that setting were turned off again. So the README's new "any part of the lobby rule" is still one part too wide.

`LC-NO-CLOCK-NO-SPEED-POINTS`, sum `11e27646450e`, tree `baa676ac0b9b`, at `464a117de0a9`. It goes on after the three patches below. Both sentences I asked for there are now corrected, and those three sums are unchanged.

- **It does what it says.** The server stores no speed points for a new No clock game, whatever the page sends, and saving the lobby does not bring them back. I tried it with Accuracy First and with Grand Prix: no speed points in either.
- **Games already made keep their rule.** The one exception is the one the lane names: a No clock game set to Off before the rule cannot be raised in its lobby afterwards. I found no screen that offers that.
- **Owed:** nothing before taking it.
- **Suggested, one test and one sentence.** I broke the rule five ways; four turned a server test red. The fifth did not: if the lobby rule forgot to ask whether the game has a clock, a timed game set to no speed points could not be raised again, and no test would say so. The code is right today. The README's "taking out either half of the lobby rule turns one of them red" is a little too wide.
- **For the owner:** in Grand Prix with No clock, should equally right students still be placed by who was first? Recommended: yes, leave it, because the setup says so and a race needs an order.
- **First load, compressed:** 2 bytes more on sign-in, 26 on student Home, 29 on teacher Home, by my measure. The lane has 2, 8 and 20.
- **Ran:** the ledger from `c501c212b`; lint; 1,841 related tests; the pace and careful clock server files, 15 tests; my own two games. No test name removed, four added.
- **Not run:** a full suite, a browser. Grand Prix's order by who was first I read in the code only.

## Live Challenge, three patches in one stack on `c501c212b`: TAKE all three, with two sentences to correct

At `aa0252aad8a8`. Each waits for the owner's own yes. The second replaces `d42c33d657d5`, further down this page.

| In order | Patch | Sum | Tree after | Verdict |
|---|---|---|---|---|
| 1 | Projector: whole names, whole lobby | `26a315fd21d0` | `fbcc7e869c08` | TAKE once its README is corrected |
| 2 | Three switches on | `ff32cb215bb5` | `079c1ec96870` | TAKE once its README is corrected |
| 3 | The pace words | `280584b0c8f3` | `6b59c51d060a` | TAKE |

- **1, the sentence to correct:** "As many places are named as before." In one case it is one fewer: a championship Rush beside its guide, on a 1366 by 768 laptop, names two places where it named three. Before, all three names were cut short, so the new screen is still better.
  - Larger text gains too, which the lane did not claim. At 150% on a 1920 screen, Rush names were cut and are now whole. At 150% on the laptop, a championship's names are still cut, as before.
- **2, what I owed it is done.** A game being played keeps its clock whichever way the switches go. I broke the rule three ways, and a server test failed each time. No other timed game can fall back to the old clock by mistake: the games without a pace open their rounds another way.
  - **The sentence to correct:** a game already made "keeps the rules it was made with, its clock included". A No clock game made before the switch is the exception: its speed points are measured by the new time afterwards. Nobody is shown that time.
  - Still suggested, not owed: the two server tests named in the older section.
- **3 says what is true now.** "No clock" stays inside its box at every screen and text size I tried. It takes two lines on a 1024 screen, and at 150% text on a laptop.
- **Test names:** none removed. In 2, four changed and four are new. In 3, one is new.
- **First load, compressed, all three together:** 3 bytes less on sign-in, 39 more on student Home, 34 more on teacher Home. The owner should be told of those with patch 2.
- **Ran:** the ledger after each patch; lint; 2,340 related tests; the server files for the three switches, Graph the Line and Systems Rush, 44 tests; the projector's lobby journey, 83 checks, 10 of them failing on the old code; the lane's made-up game, its setup and No clock parts. Its only findings were font files my own checkout could not serve.
- **Not run:** a full suite, the other whole games, Firefox, Safari. Nor a page opened before the release that joins a game made after it.

## Teacher view, what a visitor meets first: D mended and E added, TAKE all five in both cuts

At `6af7f45bd`, `slice-patches/on-the-launch-line/visitor/`. A, B and C are unchanged from the section below. All five still wait for the owner's yes (Q739).

| Patch | Main cut: sum, tree after | After track 3: sum, tree after |
|---|---|---|
| D, Administration's look | `5371750503bd`, `5508b71a6bb1` | `b2426ed73ffe`, `19b5eb166037` |
| E, tests only | `6f31e3460d18`, `384c3d4db62b` | `bbc8f3da2894`, `2f44600f096e` |

- **D: what I owed it is done.** In Windows high-contrast mode the chosen tab and the pressed button are filled with the system's highlight again. The `administration` journey checks it, and fails when I take the rule out.
- **E holds the two rules of C that had no test.** I broke each again, and the new journey `teams-unread` failed both times. It passed three more times running.
- **The two cuts differ only in their ledger records.**
- **Ran:** the ledger after D and after E in both cuts; the journeys `teams-unread`, `teams-unlinked` and `administration` in both, at two sizes, light and dark; lint and 2,033 related tests on the track 3 cut, which the lane had not run again there.
- **Not run:** the other journeys on the new files, the first load (the lane reports the same bytes), a full suite, any emulator, Firefox, Safari.

## Four teacher view patches, what a visitor meets first: TAKE A, B and C; D TAKE WITH CHANGES

All four change the new view only, and all wait for the owner's yes (Q739). Base: `6d31bab28` with the other side's list 01 to 32, without `18b`, tree `cf29e8ada983`. The four end trees match, and so do the two ends after 33b (`53587a6fc234`) and after 45 (`139a376b07cd`).

| Patch | Sum | Tree after it | Verdict |
|---|---|---|---|
| A, plain words | `2d29fb314b5f` | `8f1062d89ca8` | TAKE |
| B, which class | `ba94cc8aec64` | `57f5b9e8de76` | TAKE |
| C, one TEAMS card | `8c27270393f7` | `e0604c411b09` | TAKE |
| D, Administration's look | `cfbd5d523cff` | `2832e176e06f` | TAKE WITH CHANGES |

- **Owed on D: the chosen tab is lost in Windows high-contrast mode.** The app fills a chosen tab or button with the system's highlight colour (`src/theme/forcedColors.css`). D's own colours override that, so the chosen Administration tab is marked only by the colour of its words. The "Administration" button beside "Teacher View" is the same. The classic Administration and the teacher's own tabs still show the fill.
  - **Mend:** in D's style file, give those two the system's highlight colours under `@media (forced-colors: active)`. I tried this with the system's selected-item colours, and both were filled again in light and dark. It needs a check in the `administration` journey.
- **C does what it says.** I made the server refuse one class: it kept its own card with the error, and the other three were in the one card. With all four refused, all four kept their cards. Sync showed every class. A class just unlinked kept its card and its message.
- **Suggested on C, not holding it: two of its rules have no test.** I broke each in turn and every check still passed: "a class not read yet is not called unlinked", and "a card with a notice still draws". One journey where the server refuses one class would hold both.
- **Classic view:** 13 screens drawn before and after the four are the same, pixel for pixel, in light.
- **Ran:** the ledger after each patch and on both newer ends; lint; 1,831 related tests; the new view's 136 journeys; Administration's five tabs at three widths, light or dark, with no accessibility finding and nothing scrolling sideways. No test name removed. First load, compressed: 5 bytes less on sign-in and student Home, 11 less on teacher Home.
- **Not run:** a full suite, any emulator, Firefox, Safari.
- **If track 3 lands first, use the `after-track-3/` cuts at `7ee428ff7`. Same verdicts: A, B and C TAKE; D owes the same mend.** Base: track 3's full end on the launch line at `82562bd0f`, tree `aa114ec44e07`, which I rebuilt from its files.
  - Sums and trees: A `25674b4e4f3f`, `842beb8f62d8`; B, the same file, `dfb599f7c97b`; C `cc4786341a36`, `62f47c6a5d23`; D `571b12122261`, `8af887a11191`.
  - Outside the ledger, three things differ from the main cuts: A's title helper allows for a page with no root element, A keeps track 3's sentence on the line they share, and C changes track 3's `unlinked` journey to ask for the one card. All three are right.
  - Ran there: the ledger after each patch, lint, 1,909 related tests, and the six journeys nearest the change at two sizes, light and dark. Not run there: the other journeys, or the first load.

## Live Challenge, three switches on, on `4be36a3b6`: TAKE WITH CHANGES, and it waits for the owner's yes

**Replaced by the cut `ff32cb215bb5`, above.**

`d42c33d657d5`, end tree `950ad863bd28`. The careful clock, fair guessing and the pace go on. Only three constants change in the product.

- **Owed, one of two:** the README and the ledger note say that a game already made keeps its rules. That is true of the pace and of fair guessing. It is not true of the clock, which the server works out as each round opens.
  - **What I saw, on the real server code:** a Solver Race made at 20 seconds, with the release landing after its first round. That round ran 22 seconds and the next 80. At 45 seconds it went from 50 to 80. Going back has the same fault: a "More time" game ran 100 seconds where its own pace gives 115.
  - **Either mend it:** in `prepareLiveChallengeRoundOpening`, use the careful clock when the room has a pace, or when that switch is on and the pace switch is off. I tried this one line. Both cases then keep their clock, and the 40 tests I ran on the three switches pass. It needs a test each way.
  - **Or say so** in both places, and release when no class is playing.
- **The restated tests are sound.** I emptied the helper that holds the switches off and ran five of the server files about the old rules with the switches on: 22 of 59 tests fail. I read each one. Twelve state an old rule (three tries, eight taps, points per item, what an item carries). The other ten only stop because an earlier game was left unfinished. I ran seven of those on their own:
  - Extra time after the buzzer, and no extra time in a Rush, pass with the switches on.
  - Three stop on an old rule: double points, and a skipped graph.
  - Two gave no answer, because my set-up did not suit them. They are a whole Graph the Line Classic game, and the first tries written for the skill record.
- **Suggested, not holding it:** give those last two a server test with the switches on. As shipped, no server test plays either.
- **What a teacher who never chose sees:** Pace in place of seconds, longer rounds, and the closing threshold starting at Off. Rush games give two tries, the points double, and nothing is taken off.
- **Grades:** no gradebook grade is touched. Graph the Line writes to the skill record only with its own switch, which is off unless someone sets it. In a Sprint or a Rush, "name it" would then be built instead of chosen, which is harder.
- **Ran:** the ledger; lint; 2,115 related unit tests; the three server files about the switches; three Graph the Line games and the Graph Feature Rush Grand Prix in a browser, all clean. First load, compressed: 5 bytes less on sign-in and student Home, 2 more on teacher Home. The lane measured 42 and 48 more on the two Homes.
- **Not run:** a full suite, the rest of the lane's browser games, Firefox, Safari. Nor a student whose page was opened before the release and who then joins a game made after it. That page still holds the old rules.
- **For the owner:** I recommend mending the lane's points 1, 3, 4, 5 and 6 (REPORT.md) before saying yes. "10 at most" is not true, and "Answer fast" in a game with no clock will puzzle a visitor. On point 2, I would pay nothing for speed in a No clock game.

## Four teacher view patches on the launch line (`4be36a3b6`): TAKE all five, the last one still held

Folder `slice-patches/on-the-launch-line/` at `bd05a3883`. All five files match their sums and trees. The switch ledger is clean for each and in one step. On the later tip `7e54fc738`, 1b, 1, 2 and 3 end at `47bfd4d89b2c`, ledger clean.

| Patch | sha256 | End tree | Verdict |
| --- | --- | --- | --- |
| 1b, rules only: past classes and sign-in off are the server's | `e94e3c519ccf` | `92d3e09c6a1e` (alone) | TAKE |
| 1, those two on the screens | `5bf817720135` | `98f3ee8aa561` | TAKE, after 1b's rules are live |
| 2, row 48, the live room settles in | `7da88a0e5f42` | `69a763e53abd` | TAKE |
| 3, row 33, the page fills the window | `1c3842acc98d` | `400a634b769a` | TAKE |
| HELD, the new view is the standard | `7f9f89c876b2` | `5c449753353d` | TAKE, and still held for the owner's yes |

- **Owed:** nothing. The held patch's first cut (`321e6065a40b`) was TAKE WITH CHANGES: when the browser could not save the choice, the first press of "Classic view" went back to the new view. The new cut keeps the choice for the visit. Read again: only that changed, ledger, lint and 143 related unit tests clean, and its new journey clean twice. I also made a screen crash: "Back to the classic view" holds with storage working and with it full. The other numbers below are from the first cut.
- **The lane's two doubts:**
  - A teacher who went back to Classic before starts on the new view once more. One press then keeps Classic through two reloads and in a new tab. "Try the new teacher view" and `?classic=1` are kept too.
  - A student who has not started is never lost. Everyone stays in the list, the numbers are counted before the cards are calmed, and a raised hand is red from the first second.
- **What a teacher who never chose sees:** 1 to 3 change what Classic shows only as Q347 allows (the calm room, the wider page). After the held patch they start on the new view.
- **First load, compressed:** 1 to 3 take 71 bytes off sign-in, 1,007 off student Home and 831 off teacher Home. The held patch adds 3, 31 and 41.
- **Ran:**
  - 4,014 related unit tests on the held tree. One fails, `recordsWithoutDistrict`, and it fails on the base too.
  - Lint, and three builds.
  - The new view's 32 journeys at 1366 wide in light, and three of them also on a phone and in dark.
  - Eight more teacher journeys, landmarks and widths included.
  - The district and shared-device journeys on the real rules.
  - 1b's rules with my own cases, the district switch absent, off and on.
- **Twenty faults planted.** Eighteen were caught by unit or rules tests, and one, the calm colour, is checked only by the browser journey. The last changes nothing, because a student with no lesson open cannot have a hand up.
- **Not run:** a full suite, Firefox, Safari, the rest of the journeys on a phone or in dark.
- **For the owner, when the held patch comes up:** the choice of view is kept on the device, so a teacher whose Chromebook is wiped at sign-out starts on the new view every time. I recommend accepting that for now and telling teachers where "Classic view" is.

**Seen beside them, and since mended by the after-release lane (`430f229e6`, by its report): the launch line had a red check.** `test:new-class-browser:emulator` fails on `4be36a3b6` and `7e54fc738` without any of these patches, and passed on main (`7ee7fe4b1`). The student ID field no longer carries the `pattern` the journey waits for (`newClassJourney.mjs:118`). Only the test is wrong. Waiting for `input[inputmode="numeric"]:placeholder-shown` instead passes, all 17 checks, with the held patch on.

## Continue with Google, patch 3 on patch 2: TAKE

`aaf1880de533`, end tree `1df67672fa18`. Two small things I had suggested. Nothing of a trip to Google stays in the tab once the page has loaded again. And if Google does not answer within half a minute, the person reads "No connection" and gets the sign-in screen back; an answer that comes later signs nobody in.

- **Owed:** nothing. The two conditions under patch 2 now cover all three patches: the owner's steps 1 to 5 first, and one pull request.
- **Ran:** the lane's journey twice, 79 checks each, clean; 366 related unit tests; the switch ledger for all three together; lint.
- **Seven faults planted, all caught.**
- **Not run:** a full suite, Firefox, Safari, the live site. Whether Firebase Hosting's own helper names what it keeps the same way as the test one can only be seen on the live site.

## Continue with Google when pop-ups are blocked, patch 2 on patch 1: TAKE

`30e9c5dd193f`, end tree `93ee2d4444d5`. When the browser refuses Google's window, the page itself goes to Google and comes back signed in. The window stays the first way, unchanged.

- **Owed:** nothing in the code. Two conditions for release:
  - **The owner's steps 1 to 5 come first** (`docs/plans/2026-12-28-google-sign-in-without-pop-ups.md`). Until then a person whose pop-up is blocked would meet a Google error page.
  - **Patches 1 and 2 go in one pull request.** The switch ledger is clean for the two together. Measured from patch 1 alone it is not, so patch 2 on its own would need its entries made again.
- **Ran:** the lane's journey, 71 checks, clean; 417 related unit tests; switch ledger for both patches together; lint; both builds. The new code is a file of its own, loaded only when the window was refused.
- **Tried by me, not in the lane's run:** a teacher signs in by page. A student on a Classroom link comes back to that assignment with the two-hour mark set. Two trips in two tabs each bring back their own person. A trip finished later by Forward signs nobody in.
- **Ten faults planted, eight caught by unit tests.** The two missed are both in `AuthProvider.jsx`: listening for the account before the return is finished, and not showing the return's error. I did not run the browser journey against those two.
- **Suggested, not holding it:** if Google's script never answers on the way back, the page says "Finishing sign in…" with no way out; it still did after 100 seconds. Reloading should clear it, because the trip's note is already used up. A time limit would be kinder.
- **Not run:** a full suite, Firefox, Safari, the live site, Google itself.
- **Seen beside it, not from these patches:** two students signed in with PINs in two tabs of one browser. The second tab says "MathMaster could not load your account", and so does the first after a reload. Seen in the test school only; the cause is not known.

## Continue with Google says why, patch 1 on `5b8c6bb9e`: TAKE

`f9c8faa61860`, end tree `8627e80f12a4`. This replaces `95ed651eb5ea`, which was TAKE WITH CHANGES: the one number below is mended, and nothing else in the patch changed. When the browser refuses Google's window, the person is told on the sign-in screen, and the page is no longer sent to Google.

- **Owed:** nothing. The first cut left `tests/tools/runCiPlanLocally.test.mjs` expecting 6 real-browser journeys where there are now 7, which would have turned CI red. It says 7 now, and the test passes.
- **Ran:** the new journey twice, clean both times; 485 related unit tests, of which only the one above fails; switch ledger and lint clean; both builds. First load is 159 bytes smaller on teacher Home and 175 on student Home.
- **Seven faults planted, six caught.** The one missed: the sign-in form may show again for a moment while the server answers. No test holds that, before this patch or after it. Optional.
- **Not run:** a full suite, Firefox, Safari, the live site.
- **The new sentence:** the lane reports that the owner approved it as written (Q672).

## A teacher's lesson and another teacher's class, cut again on `54ecf00dc`: TAKE

Tree at the end `6a64ad838201`. It changes the same lines as the cut I took before, and joins what is on main now. One thing is owed when it meets the promoted rules; the lane and the integrator have it by message.

**On R4's head `ed4c212c7`, with a seventh patch (tests only, `150963167bdf`): TAKE.** Tree at the end `182d139b94e8`. What was owed is done, and nothing is owed now.

## District R3 and R4, joined on next main: TAKE both

Branch `claude/lane-district-r3-r4-join`, on `3e95be0f4`. This replaces the R4 verdict further down: what it owed is done.

**R3, the browser writes its district, `6a4b21a32`: TAKE.**

- **Whoever saves the day before still can.** The lane's test saves into all 17 collections with R3 off and on, over every kind of label: 216 saves were accepted before, and all still are. It fails when I take the new empty-label condition out of the rules.
- **That condition is written once,** in `browserDistrictKeyAllowed`, and holds only while the rules do not yet check districts. R3 and R4 change no rule and no server code themselves.
- **The browser sends only the district on the person's own sign-in,** or none. The one save now refused is over a record that already names some other district, or whose label is not text.
- **One line to add to its release step:** on the day, readiness line 3 shows no record of those two kinds. The server's own stamp never writes one, so the answer should be none, but nobody has to assume it.

**R4, the lists ask by district, `6506abec7`: TAKE.** Merge it only when it is about to be released, because from then on every release from main turns it on.

- **What it hides is exactly the named list:** in seven lists, a record with no label or an empty one. A sign-in with no district loses nothing.
- **The count that holds the release sees all of it:** no label, an empty one, one that is not text, and a district with no record each make line 3 NOT READY.
- **My two earlier points are done.** The browser journey passes with R2 underneath, 64 checks, and now runs in CI. The release steps ask for the count on the day, after the release, and the next day.
- **The sweep test has one gap, to mend when convenient.** A list that starts using the shared helper is caught, and so is a brand-new list. An existing list with `where('district', '==', …)` written in by hand is not: both checks stay green. No list does that today. In `r4HidesByName.test.mjs`, count that form as well as `callerDistrictWhere`.

**Both small points are closed, in `ed4c212c7b93`: TAKE.** The sweep test now finds a filter written by hand: five ways of adding one to an existing list each turn it red. Step 2 of the January order names the three kinds of record to count on R3's day, in the words line 3 prints. No product code; the ledger and lint are 0.

**Tabs left open from before each release** keep working. The older browser code, with both switches off, passes the student's lesson journey on R4's rules and server.

**Before R4's release:** both indexes finished building. Without them a student's sign-in read fails, not only a list.

**Ran:** the ledger for R3 and R4, from main and one on the other, 0; lint on both, 0; 2,391 related unit tests and 76 rules tests, no failure; four journeys with real rules and server functions, one of them again with both switches off; three journeys on the fake school; nine faults planted, eight caught (the ninth is the gap above); three builds. First load, compressed: R3 adds 543 bytes to a student's Home and 606 to a teacher's; R4 adds 193 and 174. **Not run:** the full suites, which the lane is running, and the other two real-rules journeys. The indexes were read, not tried: the emulator does not check them.

## Teacher settings, one series for the pull request, on the joined next main: TAKE

Folder `teacher-settings-on-next-main`, 01 to 06, on `26c1c1a7f`. All six sha256 values match its README, and the tree at the end is `a0937ba79950`. Nothing owed.

- **The code is what was audited.** File by file, 01 to 05 add and remove the same lines as the last cuts, but for two emulator test files: `classRules` has its own prefix, `clsrules-`, which no other file uses, and both it and `latePoints` now clear up with `startsWith`. That closes the last fix.
- **The mended test is right.** `teachingSettingsStore.test.mjs` keeps the district's sign-in line and names the one new server function. It still compares the whole list exactly.
- **The ledger records are right:** 0 after each of the six patches, measured from main.
- **06 changes no byte with the switches off,** but for the time stamp: 830 files, the same names and sizes before and after. The constant moved word for word. With all six switches on it does what it says: 1,604 bytes more than today on a student's Home instead of 2,451, and 1,788 instead of 2,913 on a teacher's.
- **The test of a class with no district is a real one.** It goes through the real server functions, and it fails when I make the server refuse such a class.

**For whoever joins it**

- That branch has moved on, to `54ecf00dc`. 04 and 06 no longer apply there with a plain `git apply`, only because two ledger files moved. With `--3way` all six apply with no conflict and the same code lines; the ledger is 0, lint is 0 and 2,567 related unit tests pass.
- If that branch reaches main before this series, the ledger must be measured again: from `26c1c1a7f` it asks for eight boxes.
- 01, 02, 03 and 05 each add a walk to the workflow. The README holds only 05 for the owner's answer. The same yes should cover all four.

**Ran:** the ledger after each patch, 0; lint, 0; 2,567 related unit tests on the series and again on the newer tip, no failure; four emulator test files with real server functions, 16 of 16; three builds with the switches as shipped, two with all on; two faults planted, both caught. **Not run:** the full suite, the other emulator groups, the browser walks again.

## An excused student's Late Pass, for main: TAKE, once two sentences are corrected

Patch `62a0322e7908` on main `7205e19b49f0`, tree after it `4addf075869f`. No switch: it acts as soon as the server is released, so it needs the owner's yes.

**Who would see it: very few, if anyone.** No screen in the app can excuse a student from a whole lesson. The server accepts it, and nothing in the site asks for it. An "Excused" mark from attendance, and a Practice Pass, are other things and do not change. I have not looked at the live data for marks set another way.

**A student with that mark and a pass, on a lesson that has closed**

| Where | Today | With it |
| --- | --- | --- |
| Review My Work | Asks first: use a Late Pass, or see the solutions | Opens the answers and solutions at once |
| The lesson's own closed page, opened from a link | Offers a Late Pass before the practice copy | The practice copy, with no offer and no reason given |
| The TEAMS card | Can list "Use a Late Pass" on it | Does not |
| My Rewards and Grades | No offer | The same |
| A confirm box already open | The pass is spent, and the work opens for 24 hours | "Your teacher excused you from this, so you do not need a pass." The pass is kept |

**A teacher** sees one difference: the "With your passes" column no longer counts a pass on that lesson for that student. A pass already used stays used, and undoing one works as before.

**To correct before the owner is asked**

- "The lesson counts for nothing" is true of the student's own Grades page, not of TEAMS. I built the TEAMS export for one student, half done, with and without the mark: 50 is sent both times.
- So "no grade changes" is not the whole of it. No stored grade moves, but this student could have raised that 50 with a pass, and no longer can.

**A question for whoever adds a screen for excusing a student:** should TEAMS leave an excused lesson out? Recommended: yes, before such a screen exists. Nothing is needed now.

**Ran:** the ledger, 0; lint, 0; 1,381 related unit tests, no failure; two faults planted, both caught. It joins step 5's code cleanly; the two ledger files conflict, as its README says. **Not run:** the full suite, the emulator groups.

## Teacher settings, the cuts of 09:45: one fix left

Step 4 `e692ff52b7a7` (tree `bfa99a2d91a7`) and step 3 `8632c92cef79` (tree `76f434dd0f13`). Step 5 and the class's own choices are the same patches.

- **Two of the three guards are green:** `gradesIndexExemptions` and `dolExtraTime`. The line added to the first one's list is right, and is the only one added.
- **`integrationCleanupOwnDocuments` still fails.** `latePoints.test.mjs` line 59 (step 4) and `classRules.test.mjs` line 44 (step 3) still clear up with `doc.id.includes(P)`. Use `startsWith`.
- **The class now travels with the student's own controls: right,** and better than what I suggested. All three places that prepare a student's lessons now have it, the one for going back to saved work too. The same controls and class give the same object, so a lesson opened from a link still counts as read. With the switch off the build differs only in its time stamp.

With that one word changed in each of the two files, all of them are TAKE.

**Ran:** the ledger, 0; lint, 0; 1,034 related unit tests, no failure, and the failing guard on its own; step 3's browser walk, 24 checks.

## Teacher settings, all four cut again: three small fixes, then TAKE

| Patch | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| Step 4 | `fc282da640b4` | `2dc9c1267aae` | CHANGES: fixes 1 and 2 |
| Step 5 | `052e36dfafe9` | `5d7d75906225` | TAKE, on step 4 mended |
| A class's own choices, 01 | `8ce074199ff4` | `931a92f4759c` | TAKE, the same lines as before |
| Step 3, 01 | `2ca111deddfd` | `a955b38a468d` | CHANGES: fixes 2 and 3 |
| Step 3, 02, its walk in the workflow | `1fe55f2863fc` | `0a6a58c4976a` | TAKE, with the owner's yes |

Everything asked for in the two sections below is closed. What is left is three guards that fail, so the full suite now running cannot end green.

1. **`gradesIndexExemptions.test.mjs`, from step 4 up, seven tests. This comes from my own advice:** I asked for the shared class filter and checked one guard, not this one. The test keeps an exact list of the places that use that filter, and says that a new one is a reviewed edit to the list. Add `{ file: 'functions/shared/latePointsReturn.mjs', clause: 'where(...studentsOfClassFilter(classId))' }`. This audit has read that place: the field is `classId`, which stays indexed. It loosens nothing.
2. **`integrationCleanupOwnDocuments.test.mjs`, from step 4 up.** Two new emulator tests, `latePoints` and `classRules`, clear up by an id that merely contains their prefix. Use `startsWith`. It failed on the first cuts too, and I missed it then.
3. **`dolExtraTime.test.mjs`, step 3.** It counts three calls of `projectStudentAssignments` in `App.jsx` and now finds one, because the new lines put braces inside two of them. Have a small function in `classRules.mjs` answer `{ controls: { ...controls, classId } }`, and spread its answer. The test stays as it is.

With the three made here: 4,986 related unit tests, no failure; the real server functions, 8 of 8; lint, 0; and the build with the switches off unchanged but for its time stamp.

**The two tests that gained lines are added to, not loosened.** `lessonRules` and `recordDistrict` compare the whole list of a lesson's rules exactly. Each gained the same four, at today's values: Recovery offered, 85, 90, three tries. A wrong value, or a fifth rule, would still fail. I read `recordDistrict` and did not run it.

**The four walks go in the job `teacher-case-review`**, limit 35 minutes. Its last four good runs took 8 to 13 minutes. The walks add 109 seconds and the start of four pages, so about 15 at most.

**For the integrator:** only step 3's walk is held apart for the owner's yes. The walks of steps 4 and 5 and of the class's own choices change the same workflow from inside their 01 patches. One question should cover all four. Recommended: yes.

**Ran:** the ledger over the whole set, 0; lint, 0; 4,102 related unit tests on the cut as sent, eight failures (points 1 and 3); the four walks, 28, 22, 8 and 24 checks; four faults planted in the new lines, four caught. **Not run:** the full suite and the other emulator groups.

## Teacher settings, step 3, Recovery, tries, the weekly Path mix and a Test's retest: CHANGES

On the class's own choices, tree `a4f3a88cb3e5`. Patch `a10574261146`, tree after it `05871094b1cd`. Off as shipped: the build differs from the one before it only in its time stamp.

**Owed**

1. **Two existing tests fail that pass on the tree before it.** `supportDeadlineParity.test.mjs` ("the student client injects its own dates…") wants `setAssignments(projectedAssignments)` at sign-in. `unlimitedAttemptsAssignment.test.mjs` ("every assignment surface resolves its policy with the assignment") wants the lesson itself handed to the policy in `liveQuestionCorrection.js`, and the same in `attemptAnalysis.js` and in the server's code. Change the code's shape and leave the tests: lay the class's rules on the lesson first, for a student inside `projectStudentAssignments`, so no road can miss them.
2. **The teacher's Recovery table turns back on for the whole class** once one student has an absence extension. The class's rules are read for a student's own copy, which holds only their entry; the teacher's copy holds everyone's. The table then treats Recovery as offered to all, and the server refuses it. Use `withClassRules` there, and test it with one student away.
3. **"Review before publishing" gives the wrong mix.** For a class with its own weekly mix, the Google Classroom review still says "80% completion and 20% quality". The grades are right; the words are not. Hand it the week's own mix.
4. **"A retest is allowed below" is also the Test's passing score.** The same number decides who passed, who gets Corrections and which retests earn a reward. The setting must say so: "This is also the Test's passing score: a student below it gets Corrections."
5. **The browser walk is in no workflow.** Steps 4 and 5 and the class's own choices each added theirs.

**Worth doing**

- A test for a Warm-Up limit in the lesson's own file. With the file's Warm-Up number ignored, every test in `classRules.test.mjs` still passes; only the exit ticket is held.
- Any absence that gives more time shows Recovery to that student, and the server then refuses it if the absence was not excused. Say why in words when it does.
- A Test file that says 70 itself is filled over, since 70 is also today's number. The review shows it, so the teacher can put it back.

**Right as built:** a lesson keeps the rules it was given with; unlimited tries never reach a Warm-Up, an exit ticket, a quiz or a Test; an excused absence still earns up to 100; a Recovery already taken keeps its limit; a week keeps the mix it began with, on the student's screen and in the grade sent; a class's limits never reach another class.

**Ran:** the ledger over the whole set, 0; lint, 0; 3,736 related unit tests, three failures (the two above, and step 4's); the real server functions, 2 of 2; the browser walk twice, 24 checks each; eight faults planted, seven caught; my own cases for points 2 and 3. **Not run:** the full suite and the other emulator groups.

## Teacher settings, steps 4 and 5 cut again, and a class's own choices: CHANGES, CHANGES, TAKE

On main `7205e19b49f0` with step 2. All three are off as shipped: the build with them differs from step 2's only in the time stamped into it.

| Patch | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| Step 4, points off for late days | `87b0e6140fe5` | `cce0a13782c0` | CHANGES, one fix |
| Step 5, what a Late Pass does | `240765445f28` | `4eca4d019389` | CHANGES, one fix |
| A class's own choices, part 01 | `0aec3721751e` | `a4f3a88cb3e5` | TAKE, once steps 4 and 5 are cut again under it |

**Step 4, owed**

1. **An existing test fails:** `singleClassGuard.test.mjs`, "no new query of the student records filters by classId". The new `functions/shared/latePointsReturn.mjs` asks for a class's students directly. Use `.where(...studentsOfClassFilter(classId))` from `functions/shared/rosterMembership.mjs`. With that line the guard passes, and so do the six late points tests against the real server functions. It fails on every tree from step 4 up, so the full suite now running will show it.

The six points below, and the integrator's ruling, are closed. Time given afterwards is counted again by all four roads, part or whole, and never takes more. The words are true for partly right work. Both operator scripts are right. A due date moved later runs through a server job that reads what is stored now, so a repeat or a late arrival ends the same.

**Step 5, owed**

1. **A second pass can take away what the first gave.** A class allows two passes on one lesson. The first was for Practice. The teacher then changes the choice to Classwork, and the student uses the second. Practice handed in on Friday, one day after the first pass ended, was 1 day late; after the second pass it is 5. The student's record keeps one date for "the other section", taken without asking which section. In `decideLatePassUse`, ask `onTimeUntil` for each section with its role, and keep the date for each. Add that case as a test.

**Step 5, worth doing**

- A student who is excused from a lesson can still spend a pass on it, and gets nothing for it. Main has this for closed lessons; the new full credit road adds it for open ones. Refuse it.
- "Gives full credit" alone does nothing in a lesson with no late points, open or closed. The note under the choice says full credit "matters in lessons where late days cost points". Say plainly: "In other lessons a pass then does nothing."

**Turn steps 4 and 5 on together.** With 4 alone, the settings page says a Late Pass never costs points, and an answer already marked late keeps its late points after a pass.

**What I looked at in step 5:** a pass beside late points, extra time in a plan, an excusal, a teacher's extension, a second pass, ending early and undoing. A Test never takes a pass. A section left out keeps its own close on the server and on the screen, and its answers are judged by it. A class that chose nothing gets today's pass exactly. The changed line in `lateArrivals.test.mjs` is right: it names the section's close, and holds as much as before.

**A class's own choices:** only the teacher of record saves, checked on the server; one class changes and no other; each district copy is changed from its own content. Part 02 stays held.

**Ran:** the ledger over the whole set, 0; lint, 0; 3,907 related unit tests, one failure (above) and two skipped; the late points tests against the real server functions, 6 of 6; three browser walks twice each (28, 22 and 8 checks); 19 faults planted, 18 caught, and the other changes no result; and my own cases for each number above. First load with the three switches and step 2's on: 651 bytes more on a student's Home, 632 on a teacher's. **Not run:** the full suite and the other emulator groups.

## Teacher settings, step 4, points off for late days: CHANGES

On step 2's end tree `9ca5d69e4a72`, off by `LATE_POINTS`. `01-late-points.patch`, sha256 `246678702106`, tree `4568681ec167`. All match.

**Off, it is today's:** the builds with and without the patch differ only in the time stamped into them. **On,** the marking is sound: a day is a school date, holidays never count, nothing earned on time is lowered, and a lesson given before the switch never changes. The faults are around it.

**Owed**

1. **Time given afterwards is all or nothing, and two kinds are missed.** Three days late, then an extension covering two of them: the answer still loses three days. Given beforehand, it would lose one. An answer sent in by itself at the close is compared by the close, not by when the student worked, so its points can stay when they should come off. A class due date moved later, and extra time added to a student's plan later, return nothing at all, though the setting says extra time never costs points. Fix: keep the time the lateness was counted from in `latePoints`; when time is given, count the days again from the new date, write the smaller number, and take the field off at 0, never more than before. Call it for an extension, an absence, a class due date moved later and a plan's extra time.
2. **The words do not match the number.** A student reads "takes 10 points off a late answer. It never goes below 50." The rule takes a percent of what the answer earned: an answer worth 60, five days late, gets 30. Say: "Each school day late, an answer keeps 10% less of the credit it earned. It always keeps at least 50% of that credit." The same in the setting's own help line ("loses this many points").
3. **The operator's re-grade script passes over late answers.** An old key marked an answer wrong and it is right now: on time, it is raised to 100; late, the script says "not right now". In `scripts/lib/upwardRegrade.mjs`, compare the new score with what a right answer keeps after late points, not with 100. In `scripts/lib/classroomRegradePlan.mjs`, put the old score through `scoreAfterLate` too: today every late right answer is listed as "lower", 100 to 80, with no key changed. With both lines changed, the late answer is raised to 80 and the unchanged one reads "same"; the 95 tests of the two scripts pass.
4. **Nothing tests that giving time returns the points.** I took the call out of the teacher's extension and out of the absence extension, and the patch's tests stayed green. Add an emulator case for each.
5. **Four files of another piece of work are in the patch,** 620 lines and a picture under `slice-patches/warmup-opens-at-zero/`. Take them out.
6. **First load: yes, most of it can load later.** This step adds 977 bytes to each Home. The rest of the 1.9 and 2.4 KB is step 1's settings page. 820 of the 977 are `AssignmentNotice`, split into a file of its own because `LateWords.jsx` imports it. Pass it in instead (`Notice={AssignmentNotice}` from `assignmentWorkspaceView.jsx`) and the 977 becomes 475. Built and measured here, not walked in a browser.

**Before the switch is turned on:** the server trusts a time the device sends. The integrator has ruled: this step uses the rule main already has for late arrivals, shared, not copied. The detail went to the lane by message.

**Worth knowing, not owed:** "60% partial credit so far" stands beside "1 day late: 54% credit" on a partly right answer. School days, holidays and the time zone are the one calendar the platform has, so another district would be counted by ours. The lane's rule stands: once an answer is marked late, the switch is not turned off, since the page would show 100 and the server 80. Step 5 is built on point 1's code and will need cutting again.

**Ran:** the ledger over the whole set, 0; lint, 0; 3,197 related unit tests; the late points walk three times, laptop and phone; builds with the switches off and on; ten faults planted, eight caught (the other two are point 4); and my own cases for each number above. **Not run:** the full suite and the emulator groups; I read the lane's results for those.

## The browser's two district switches: R3 TAKE, R4 CHANGES

On main `7205e19b49f0`, branch `claude/lane-district-r3-r4-join`, read as commits. The three trees match.

| Part | Commit | Tree | Verdict |
| --- | --- | --- | --- |
| R3, the browser writes its district on what it makes | `d06db5e02` | `79b7c9b19997` | TAKE |
| R4, the role-wide lists ask by district | `e8d89870d` | `f50e862681a9` | CHANGES |
| The five commits after them | `1f0032324` | `8fadafe0c73c` | CHANGES, with R4 |

**Owed, before R4 merges**

1. **The new browser journey fails once R2 is under it.** Alone, the branch passes. Joined with R2 at `84bce4e4e` (the merge is clean), `test:district-switches-browser:emulator` ends with 2 failures out of 64 checks. R2 now keeps another district's people off the administrator's lists, and the journey still expects them there. In `tests/browser/realRules/districtSwitchesJourney.mjs`, make `KNOWN_FROM_THE_SERVER` empty (`{}`), and correct the header comment and the closing line. In the R4 note, correct the paragraph "What it found and does not mend". With `{}`, all 64 pass here.
2. **Merge R4 apart from R3, and only when the records are ready.** Once R4 is on main, every release from main turns it on. A lesson with no district then leaves the student's list and the teacher's list with no message, and it can still come due. So first: R2 released, the backfill done, readiness line 3 READY for `assignments`, `classes`, `grades` and `studentAssignmentOverrides`, and both indexes built. R3 has no such condition.

**Worth doing, not owed:** no workflow runs that journey, so nothing in CI would have shown point 1. The test for new writes misses one that names its collection as plain text where the code has a constant for it; main has the same gap.

**What I looked for**

- **Writes and lists.** I listed every one again and opened those that do not ask the switch. The writes without a district are records under a roster row or shared settings. No new role-wide list.
- **A sign-in with no district.** It sees every lesson, as today, and nothing waits. When the label arrives, later lists and writes use it. A lesson it creates has no district for a moment; with R2 on, the server adds it.
- **A slow or cut network.** A refused read of the sign-in leaves nothing waiting. A read that hangs holds the page at loading, as main does, since main reads the same sign-in first.
- **A record with no district.** The lesson leaves both lists. Work already started on it is still read by its id.
- **The harness that stamps the fake school.** It stamps only records the harness puts in. The app's own writes are not stamped, so a miss still shows.
- **The way back.** With both switches off, and with R3 alone, the real app's lesson journey passes. No browser save removes the district from a lesson, class, roster row or student control. Before R4 goes on again, read line 3 again.

**Ran:** the ledger over the whole set, alone and joined with R2, 0; lint, 0; the first-load budget, within its baseline; 204 related unit tests; 20 rules tests, and the list and write inventories; three journeys three times each; the switches journey alone, joined, and joined with the fix; 12 faults planted, 11 caught (the twelfth is the plain-text name above). With both switches off, the build differs from main's by 113 bytes in one file, before compression. **Not run:** the full suite and the whole rules group.

## Teacher settings, step 2, cut again: TAKE both

On main `7205e19b49f0`, off by `LESSON_RULES`. They take the place of the cut below.

| File | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| 01, the server, tests and documents | `4a0c7ac41c5d` | `df72f270c8f8` | TAKE |
| 02, the rules line, unchanged | `17c15f52c6d8` | `9ca5d69e4a72` | TAKE |

**Owed:** nothing. I read the difference between the two cuts whole: it is the fix I asked for, the three smaller points, and their tests. All six orders of giving, taking off and giving again now end with the rules of the first giving.

**Ran:** the ledger, 0; lint, 0; 51 related unit tests; 15 emulator tests; six faults planted in the new lines, five caught. The sixth changes no end result: the event for the taking off puts the same thing right. **Not run:** the full suite and the rules group on this tree, which the lane is running. Turning the switch on is its own question for the owner, some days after the release.

## Teacher settings, step 2, the rules on the lesson: CHANGES, one fix

On main `7205e19b49f0`. Both files are off by `LESSON_RULES`. Off, they harm nobody; the fix is owed before the switch can be turned on, and so before step 4.

| File | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| 01, the server, tests and documents | `79ff6c508c95` | `52052e3c22b3` | CHANGES |
| 02, the rules line | `17c15f52c6d8` | `b5e9be5f2ab6` | TAKE |

**The fault (switch on).** A teacher whose class has a rule gives a lesson to it, takes it off within moments, and gives it again. If the server handles the first giving after the taking off, the lesson gets today's rules for good, not the class's. No message says so. Seen on the emulator in four orders: 1-2-3 with the first handled late, 2-1-3 with the lesson off or on again, and 2-3-1. If the class's rule was chosen between the taking off and the giving again, orders 3-2-1 and 3-1-2 do the opposite: the new rule lands on work done under today's.

**The fix** (`functions/shared/lessonRulesStore.mjs`), tried here: every order I ran then ends the same way.

1. A class's copy may be replaced by one with an earlier `givenAt`: the earliest giving wins.
2. Do not skip a class the lesson has since been taken off.
3. When the earlier giving had today's rules and a later copy is there, write today's over it.
4. Tests for these orders. One line of "nothing is written for…" (a class taken off since) changes with it.

**Smaller, in the same cut:**

- A class id the database refuses (`.`, `..`, `__x__`) makes the whole event fail and be tried again, so the lesson's other classes get no rules either. Leave such ids out, as `documentId` in `teachingSettingsStore.mjs` does.
- No test notices if `retry: true` is taken off the trigger.
- The page says a copy leaves the rules behind. With the switch on, a browser tab opened before this release cannot duplicate a lesson that has rules: the save is refused until the page is refreshed. Say so under "Order of release", and leave some days between the release and the switch.

**What held:** off, the trigger ends before it asks for the database, though it does run once more on each save of a lesson; the site differs by the 21 bytes the lane names. On: two classes at once, the same event twice at once, a late event after a changed rule, a lesson that is gone, one with a Test. Fourteen kinds of browser save of a lesson with rules, by the teacher of each of its six classes in turn: none drops the field, and none is refused by the new line. Every server save of a lesson names its fields; the two places that copy a lesson leave the rules behind.

**Ran:** the ledger, 0; lint, 0; both builds; 225 related unit tests; 15 emulator tests; the rules test the patch changes; 16 faults planted, 15 caught. **Not run:** the full suites, the backfill emulator files and the journeys (no screen changes).

## Four from Live Challenge on the second joined set: TAKE all four

On `92c7fee40ce2`. They take the place of the cuts below made for #1013.

| File | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| 8, what counts as a harder question for Mastered | `208655baea42` | `510cd99d3760` | TAKE |
| 9, held Quiz and Test results and the skill record | `67c334803c71` | `1d1f0efbc35a` | TAKE |
| 11, both on, a test only | `eb9889927008` | `9d86afbcf461` | TAKE |
| The check on Practice History's list, a test only | `0c561e1223aa` | `40d55aaa1e92` | TAKE |

**Owed:** nothing. The set has since moved to `692792e8d1e6`, eleven test files; the four go on there unchanged and these verdicts stand there. The lane says the owner said yes to file 9's few bytes on Home (Q552).

**Ran:** the ledger from the set, 0 after each; lint, build, first load, 0; 1,340 related unit tests, one red, which is the set's own and is green at `692792e8d1e6`; 8 rules tests; 26 emulator tests. **Not run:** the full suite, polish-screens and question-editor, which are the lane's to end.

## A teacher's lesson and another teacher's class, six on main `c87620a6588f`: TAKE

End tree `bb10bdd77e41`. Nothing is owed. The detail is with the lane by message.

## A teacher's lesson and another teacher's class, on the joined set, #1013: TAKE

The one line owed, in a test, is mended. End tree `29415b99c132`. The detail is with the lane by message.

## Two from polish fixes on the joined set, #1013: TAKE both

On #1013's head `6a770f227557`, which holds that lane's other four. They take the place of the two cuts below.

| Patch | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| NOT-SENT-YET | `c05df88b6084` | `544f092deccd` | TAKE |
| PRACTICE-NOT-CHECKED | `8e473babdff8` | `cb1e949614a7` | TAKE |

**Owed:** nothing. The note I asked for is complete. One product line was joined by hand and is right: the new sentence stays on the screen for a student who has the less cluttered page. **They land after #1013 has merged.**

**Ran:** the ledger over #1013, 0; lint, build, first load, 0; 1,027 related unit tests; both journeys. **Not run:** the full suite and polish-screens on this tree, which the lane is running. The owner's yes is still needed for each merge, and for the label "Not checked".

## Three from Live Challenge on the joined set, #1013: TAKE all three

On #1013's `3ddc815015ae`. All eleven of the lane's files were rebuilt in order and every hash and tree matches; files 1 to 7 and 10 are audit eleven's.

| File | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| 8, what counts as a harder question for Mastered | `8592c907c3c4` | `6d29868e53c4` | TAKE |
| 9, held Quiz and Test results and the skill record | `a009bd7576cc` | `dbeddba7066b` | TAKE |
| 11, both on, a test only | `16772bc555aa` | `a0b5b002868f` | TAKE |

**Owed:** nothing. #1013 has since moved to `6a770f227557`, one line in one test; the files go on there unchanged and these verdicts stand there.

**For the owner:** file 9, with its switch off, adds 125 bytes to a student's Home and 209 to a teacher's, as the lane measured. I know no clean way to nothing, and recommend yes.

**Ran:** the ledger from #1013 after each of the three, 0; lint, build, first load, 0; 1,839 related unit tests; 8 rules tests; 26 emulator tests, and 17 more on #1013's newest head. **Not run:** the full suite, polish-screens and question-editor, which are the lane's to end.

## My Math Path says when it could not check which practice is ready, PRACTICE-NOT-CHECKED `6f2b3abb8fef`: TAKE

From polish fixes, on #1003's head `4aef67535806`; tree after it `39766ec746af`. On main `6542e086487e` with #1003 merged and that lane's five others: `6e00f116080a`. I did not audit #1003 itself.

**What a student sees, only when the check fails:** "We could not check which practice is ready. Open this page again." Before, it said the practice was being prepared. Nothing can be started until the check works, as before.

**It must land after #1003 has merged.** From main without #1003 the switch ledger over the whole set exits 1, because both change one line; with #1003 merged it exits 0.

**For the owner:** a skill's short label on the map says "Not checked" in place of "Coming soon" when the check failed. I recommend yes.

**Ran, on the tree of all six:** lint, build, first load, 0; 3,228 related unit tests; the lane's journey twice; six faults of mine, all caught; leaving the page and coming back does check again. **Not run:** the full suite and polish-screens, which are the lane's to end.

## A change that waits for the internet says so, NOT-SENT-YET `25f47045f8a0`: code TAKE

From polish fixes, on main `6542e086487e` with that lane's four below; tree after it `2b73d4b0d292`. The lane says the owner approved the words (Q531); the merge waits for the owner's yes.

**What a teacher sees:** with no internet, a class, settings, attendance or library control says "Not sent yet. It will be sent when the internet is back. Keep this page open." What is saved does not change.

**Owed, the note only:** its list of what is left as it is does not name the parent contact log or Live Class's request to show a student's work. With no internet these two still say nothing. No new audit if only the note changes.

**Ran:** the ledger from main over the five in one step, 0; lint, build, first load, 0; 2,853 related unit tests; the lane's journey 3 of 3; three attendance marks made with no internet, on a laptop and a phone: one notice, then three saved; six faults of mine, all caught. **Not run:** the full suite and polish-screens, which are the lane's to end.

## Two from Live Challenge cut again for main `ec2d0ec5700a`: TAKE both

They go on after files 1 to 7 of that lane's ready list, which are audit eleven's. All nine sha256s and trees match. Both stay switched off.

| File | Verdict | What differs from the cut I took |
| --- | --- | --- |
| `8-MASTERED` `26f9d33ae07b` | **TAKE** | One test's fingerprint of main. I made it again on main's own code: the same, `85063411808c` |
| `9-HELD-RESULTS-WAIT` `6369d0732f38` (held Quiz and Test results and the skill record) | **TAKE** | One import line, one name in a test |

**Nothing is owed now.** The test of the two switches together that I asked for is file 11, `e9864b271cbb`, a test only: **TAKE**. It goes red with each of two faults of mine. The lane says it has done the browser look at a student's My Math Path before and after a release, at laptop and phone size; I have not seen it myself.

**Ran:** the ledger from main in one step, 0, and 0 after each of the nine files; lint, build, first load, four plain checks, 0; 2,101 related tests; the emulator and rules tests of both; the two switches together, on the page's code and through the real server functions. **Not run:** the full suite and the lane's three browser jobs, which are still to end.

## Four from polish fixes on main `ec2d0ec5700a`, fourth cut: math signs, unanswered questions, refused settings, bell schedule

Applied in order; the trees match, end tree `74ecfbd78bc0`. Each waits for the owner's own yes.

| Patch | Verdict | Owed |
| --- | --- | --- |
| MATH-SIGNS-IN-WORDS `cda053e95450` | **TAKE** | Nothing. The first cut, `9a93e21a2e31`, left `\%` as code on 20 of 3,583 bank prompts; now none |
| MASTERY-LEAVES-OUT-UNANSWERED `d2a62e52a7bf` | **TAKE** | Nothing. The sentence is true of both numbers in the matrix |
| REFUSED-SETTINGS-IN-WORDS `850aa27aa2a3` | **TAKE** | Nothing. The cut I took before it, `decac7f47f42`, broke one of main's tests (`feedbackReleaseHold.test.mjs`), and I missed it: that test does not name the file it reads in a way my search found. The lane found it. Only that test differs, and it now checks more. The first cut, `dc4b0c4b2fa2`, left the raw error text when several assignments are archived at once; mended |
| BELL-SCHEDULE-SAYS-NOT-SAVED `617be66eabce` | **TAKE** | Nothing |

**Corrected in the third cut, notes only:** both notes said that with no internet the pop-up says "Can't reach MathMaster". Where the screen writes to the database directly (course settings, marking periods, attendance marks, support notes, the bell schedule), the write waits and does not fail, so nothing is said. The notes now say so. The lane has claimed the waiting save as its next row.

**Ran:** the ledger from main over the four in one step, 0; 787 related unit tests on this cut; on the second, whose code is the same: lint, build, first load, 0; 637 related unit tests; three browser journeys; seven faults of mine, all caught. **Not run:** the full suite, the emulator suites, polish-screens (the lane's own run is still to end).

## Two accessibility patches cut again for main `d2dd8fd1da66`: TAKE both

`claude/lane-accessibility-fixes` at `5b96b62412aa`, `slice-patches/after-group-3/`, on groups 2 and 3 as cut there (tree `abac1df446a6`, which I get too; audit eight reads those two groups).

| Patch | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| `A11Y-W-ASSIGN-FROM-LIBRARY` | `68d6505c2f75` | `50da826d810c` | **TAKE.** Only blob names differ from `5d256f4012ef` |
| `A11Y-GROUP-1-FIX-NEW-VIEW-SCREENS` | `3484fbed2c6c` | `ec6839da7693` | **TAKE.** Every added and removed line outside the ledger is as in `d6b134733968`; the join in `TeacherWorkspace.jsx` keeps main's `teacherClassControls` |

**Owed:** nothing. **Ran:** the ledger from main exits 0 after each of the four; 812 tests that read `TeacherWorkspace.jsx` or that the two patches change; no test name or workflow job lost. **Not run:** browser checks and the full suite; the lane is running its own.

## Holding Enter on an attendance button, for #995, `2df652e0e404`: TAKE

One commit on #995's head `502724be6c69`; tree after it `9b1c61229f94`. It mends a fault of set A, which I took without seeing it: the attendance buttons kept the keyboard while a mark saved, so a held Enter saved a new record after every save.

**Owed:** nothing.

**Ran:** without the change, a three-second hold saves 30 records, in the live room and on Attendance History, on a laptop and a phone (8 findings). With it, one, in two runs of two. With the line taken off Attendance History alone, 4 findings. 1,114 tests that read attendance, lint, build and first load exit 0; the ledger exits 0 against main. No test name or workflow job lost.

**The lane's list is right.** Set A changes `disabled` to `aria-disabled` in those two panels only. I also looked for places where set A moves the keyboard itself: the one, the late answers panel, moves it to the message and already ignores a held Enter. None in files 5 to 11 or the live tile.

**Not run:** the full suite.

## The fix for #995, `9bc34d67ea82`: TAKE

One commit on #995's head `95a8dae798bf`; tree after it `1a21e25d386c`. Tests and one workflow only; nothing under `src` or `functions`.

**No real fault is hidden.** On the main that #995 starts from, a weekly card for a skill with no published practice showed a Start, and the press was always refused by the same check. Set A takes that button away and says the practice is being prepared. The school in the test harness publishes no practice, so the check found no Start at all. The week with nothing published is still read, by `weeklyPathReadySkills`, and a test fails if that check leaves CI.

**Owed:** nothing.

**Ran:**
- `myMathPathLandmarks`: 8 failures before the patch, clean after, four runs of four.
- The My Math Path screen: axe, contrast in light and dark, forced colors, large text, target size, covered focus. The accessible-names check and the dark theme's whole application part. All clean, no baseline touched.
- The workflow: every step of the old job is in one of the two new ones, unchanged; every other job is the same.
- The 20 steps that had not passed in the canceled job: all pass here. With the times of that run added, `app-urls` needs about 17 minutes of its 25, and `polish-screens` about 17 of its 30.
- 667 related tests, lint 0, ledger 0, no test name removed. Four planted faults, all red.

**Not run:** the full suite. The minutes mix that run's times with this machine's, so CI's own may differ.

**A note, not owed:** if the list of published practice cannot be read (a dropped connection), every card says "Practice for this skill is being prepared. Your teacher can see when it is ready." Before set A the press gave an answer just as wrong. The next visit reads the list again.

## A teacher's lesson and another teacher's class: a fourth patch on those three, `207a8b750187`, TAKE

On main `bbd2fce5a9fd` with the three below; tree after it `cc94c04d324b`. The first cut, `c10534cd5c2f`, owed one style and two ledger records; this one has them, and nothing is owed. It waits for the owner's yes to new words. The detail is with the lane by message.

## A teacher's lesson and another teacher's class: a third patch on those two, `f39481f65022`, TAKE

Tree after all three `44c6d926546a`. Two of the three changes owed below are made and hold. The third waits for the owner's answer; the detail is by message.

## A teacher's lesson and another teacher's class: two more patches, `9ddd1291e2d3` and `e8427fced4cc`, TAKE WITH CHANGES

From the last-three-switches lane, on tree `62ee00308b54`; tree after both `e5c34dac6f78`. Three changes are owed; the detail is with the lane by message.

## A teacher's lesson and another teacher's class: five commits, TAKE

**On main `bbd2fce5a9fd`:** the five apply unchanged, end tree `29aa7e16994d`. **Found there:** the switch ledger, measured from main over all five in one step, exits 1 (6 hunks with no box, 28 records gone). Measured one commit at a time, as I did before, it exits 0. The TAKE of the code stands; the records are the lane's to mend. A sixth patch, `18c4f97aa417` (tree `3b1f3a4c6636`, ledger files only), mends them, and the one-step check exits 0: **TAKE for all six, nothing owed.** The lane's full run is still to end. The three patches of the two entries above this one also apply unchanged, end tree `d73bdcb8bb94`, and that ledger exits 0 in one step.

From the last-three-switches lane, on tree `62ee00308b54`; tree after them `665b268097be`. The first four were TAKE WITH CHANGES; the fifth makes both changes. The detail is with the lane by message.

## Held Quiz and Test results and the skill record, second cut: `68f87d925d68`, TAKE

From the Live Challenge lane, on tree `62ee00308b54`; tree after it `8c980bc739f7`. It replaces `654e93fe915d` below. Switched off. The detail is with the lane by message.

## Held Quiz and Test results and the skill record: `654e93fe915d`, TAKE WITH CHANGES

From the Live Challenge lane. Tree on `62ee00308b54`: `cf554b3baf5b`. Two changes are owed; the detail is with the lane by message. No full run was made here, by the integrator's rule 8.

## Two patches on the main to come after set A, tree `62ee00308b54`: TAKE both

I built that tree here and got the integrator's.

| Patch | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| `A11Y-GROUP-1-FIX-NEW-VIEW-SCREENS` (F23, a class chosen while a page opens), cut again | `d6b134733968` | `7cb02b0717f6` | **TAKE.** The owner said yes (Q487) |
| `LIVE-TILE-MATH`, a live tile shows maths as maths | `be740ea3d46d` | `1a9f8f31eb0c` | **TAKE.** The full run this waited for ended clean, by the lane's report: exit 0; 23,280 tests, 23,278 pass, 0 fail, 2 skipped. The owner said yes (Q347) |

- **F23:** every program and test line is as in `5a9ea08d3ae4`, below. One ledger record was joined, both sides kept.
- **Live tile:** the three joins keep both sides. Its browser check passes 2 of 2 here. Three faults of mine each turn a test red, among them a tile line that no longer wraps. Lint, build, first load and four plain checks exit 0; no workflow job lost.
- **Raised only:** over the 10,276 distinct prompts in the repository's JSON files, cut as a tile cuts them, 6,357 had formula code before and 191 still show a command, such as `x\ge0` or a degree sign.
- No test name is removed in either. Files 5 to 11, W, F23 and the live tile stack on that tree in this order: `96e992f7014d`, `2bd940ca52f6`, `444789deb16a`, `27547d2096a5`; ledger exit 0 across them.
- **Set A's seven removed test names,** counted at the integrator's request: each was rewritten for changed behaviour, or went with the card or stamp it read. The TAKE stands. The held-feedback test compared less than the whole screen; the screen itself is right. The lane's `HELD-SCREEN-IS-THE-SAME` (`e171181cd66f`, one line of test, tree `660a9ec0ae49`, or `810f11e34085` after files 5 to 11) mends it: **TAKE.** Two leaks I planted turn it red.

## Polish files 5 to 11, with the owner's words: TAKE

`claude/lane-polish-fixes` at `890023bf0`, `slice-patches/after-A/B-FILES-5-TO-11.patch`, sha256 `ef8d3cc98643`, seven commits after set A. It replaces set B (`dfdcc6c54d2a`), 8 (`48d28bc7f750`) and 9 (`00efe44a4a0d`), which no longer land.

| On tree | Tree after it |
| --- | --- |
| `c8c7f3daa0b0`, where I ran it | `52da60412482` |
| `3641bbfb520f`, set A in the integrator's new order | `fbc3dc9ba0c5` |

- **What changed since I took 5 to 9:** file 7 says "Of the 9 assigned, ..." and file 8 "The 4 questions answered so far were delivered exactly as authored.", the owner's words. 5, 6 and 9 have no change in code. New: 10, "the official gradebook"; 11, the list at the foot of the new Home is "Waiting for you". The record of the owner's yes is on `docs/commercial/owner-decisions.md` (Q467, Q474, Q477, Q478, Q481; the lane names Q460 to Q462 for the rest).
- **Ran:** sha256 and tree match; ledger exit 0 after each of the seven and across them; lint, build, first load and four plain checks exit 0; no workflow job lost; no test name removed. Four faults of mine each turn a test red.
- **Browser checks, all pass:** 108 journeys comparing the two teacher views, 40 through the case review, its printed pages, the gradebook table, and "no recent work".
- **The full platform suite:** exit 0; 23,258 tests, 23,256 pass, 0 fail, 2 skipped. **Owed: nothing.**

**In the new order,** the base `3641bbfb520f` is what I get too. On it, this file, then patch W (`c4d68c29dd99`), then the three patches of the entry below (`45a9a34e7be4`) apply unchanged, ledger exit 0. The accessibility patch F23 does not, once #955, #960 and #962 are in: one ledger record needs a join, no program line.

## #988 is on main, and the next two give the trees named

Main is `8397800f1`, tree `e27e20318380`, as computed before the merge. With #990 (head `462e535f0`) it is `adf6ade0f360`; with #991 (head `8efe38d80`) after that, `970b418ca9c1`. I merged them here and got the same trees. The three patches below and the accessibility patch F23 were cut on the main before; each still applies with nothing to join, on this main and on `970b418ca9c1`. That is a check that they apply, not a new test run.

## Held Quiz and Test results and the skill record: three patches, TAKE

On main `45f9341d7` (tree `91a552ff0ea1`), from `claude/lane-live-challenge-game-design`, in this order. They land switched off. Detail goes by message.

| sha256 | Tree after it |
| --- | --- |
| `b836d3bf1cfa` | `976bec699f89` |
| `0b23601ae45b` | `b5daef40e065` |
| `952c53f0f496` | `353aabc12674` |

**Ran:** the three sha256 and trees match; switch ledger, lint, build, first load and four plain checks exit 0; the built app is the same as main's, all 797 files; the full platform suite exit 0, 23,035 tests, 23,033 pass, 0 fail, 2 skipped. **Not run:** browser journeys, since the built app does not change.

## Accessibility: a class chosen while a page opens (F23, both views): TAKE; cut again, above

`slice-patches/after-group-3/A11Y-GROUP-1-FIX-NEW-VIEW-SCREENS.patch`, sha256 `5a9ea08d3ae4`, on main `45f9341d7` (tree `91a552ff0ea1`), giving tree `cae8af81a327`. It replaces `ac8ee0d23220`, which missed the Gradebook, `7ca65322cee2`, whose new test failed by chance, and `9e459ccb4226`, one line of test earlier. **TAKE.**

Two lines of program. The class a teacher picks on a page now goes to the page that is still opening: from Points & passes, Class grid and Attendance in the new view, and from the Gradebook's "Which class?" in both views. So **today's view changes too**, and the ledger row says so. The program is the same as in `7ca65322cee2`.

**The test is mended.** F23-gradebook-today had failed in 3 of my first 5 runs with the program right. It now looks inside "Which class?" by the exact name, and all three cases hold back only the TEAMS page, from before the first page opens.

**It needs the owner's yes,** with today's view named in the question. Leaving the student list alone (`TeacherWorkspace.jsx:1351`) is right: it sets a class only when a student's record is opened.

**Ran on this cut:** sha256 and tree match; ledger and lint exit 0; the three cases together, 8 runs of 8 pass; with the program's lines taken out, all three fail. **On `9e459ccb4226`:** all 27 accessibility cases pass. **On `7ca65322cee2`, the same program:** build, first load and colors exit 0; the two views compared, 96 journeys, no finding. **The full platform suite is the lane's run, not mine:** exit 0; 23,002 tests, 23,000 pass, 0 fail, 2 skipped, with W on top and the program as here; only the one browser test file changed after it. The two files together give tree `d95ff79b1044` here too. **Nothing else is owed.**

## Polish set A, cut for the main it lands on: TAKE, and sets A and B, 8, 9 and W pass a full run together

| Patch | sha256 | On tree | Tree after it |
| --- | --- | --- | --- |
| `slice-patches/after-962/A-FILES-1-TO-4.patch`, at `709591a66` | `52e2d22c9925` | `2ce0d630789f` | `6cb11930929d` |

The integrator's order ahead of set A is #954, #988, #990, `LATE-ANSWER-MOVES` (`7d2f2210507c`), `HOME-SAYS-LATE-ANSWERS-WAIT` (`7453e1fca5ec`), #955, #960, #962. This file replaces every earlier set A (`2f4f294b8803`, `761c6054bc69`, `87c952e4fd9a`). **If the main it lands on has another tree, it needs another look.**

- **I built that main myself** from the pull requests, the three join patches and the two late-answer patches, and got the same tree at each step I could compare. On it, set A, set B, 8, 9 and patch W apply in order, with the lane's trees, ledger exit 0 each time.
- **I merged the old set A into it with git and compared.** Outside the ledger records the new cut differs from git's own merge only where git stopped, in five source files, and in one line of one browser check, which follows new wording. Both sides are kept in all five. In the proctor monitor, set A's buttons now show by #954's rules, and Submit shows exactly when it did. "Assigned in MathMaster" now comes after "Published", like the other notices.
- **When the Home patch was put ahead of it,** set A's program and test lines did not change. Both change `NewTeacherHome.jsx` and `homeModel.js`, in different places. That Home patch is a fourth cut; audit seven reads it, not me.
- **Ran on the cut before this one** (`0bb41a1a240a`): lint, build, first load and four plain checks exit 0; no workflow job lost.
- **Browser checks, all of them pass** on `07b80a7735ff`, sets A and B, 8, 9 and W together: 17 journeys, among them the 108 that compare the new and classic teacher views, the case review, its printed pages, the proctor monitor and the gradebook table; and all 29 accessibility cases. Lint, build, first load and four plain checks exit 0 there too.
- **The full platform suite on the same tree:** exit 0; 23,258 tests, 23,256 pass, 0 fail, 2 skipped. **Owed on set A: nothing.** Set B, 8, 9 and W still wait for the owner's yes.
- **The trees after #988's added line.** #988 gained one line in `tests/browser/classRewardsQaClientStub.js`, a browser test's stand-in, after I built these. I built them again with it: main before set A `fe80a054c4ce`, A `c8c7f3daa0b0`, B `f69bcb52526f`, 8 `9911336d7033`, 9 `09e521dae821`, W `a11f736ea809`. The lane gets the same five. Ledger exit 0 from that main to W. The last tree differs from the one I ran in full by that line only. No new cut is needed.

## #928 is on main, and it is the tree I audited

Main is now `96734c77e`, tree `445bad634391`: byte for byte the one I ran in full. On it, polish sets A and B, patches 8 and 9, and accessibility patch W apply in that order, give the trees named below, and pass the ledger at each step. The others still wait for the owner's yes. Set A was ready to go in on that main; the integrator has since put seven others ahead of it, see above.

## Two more polish patches, 8 and 9, on top of set B: TAKE both, each with the owner's yes

Folder `slice-patches/after-928/next-two/` at `c133e9ac7`.

| Patch | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| `8-GIVEN-QUESTIONS-COUNTED-ONCE` | `48d28bc7f750` | `ae4735062309` | TAKE, with the owner's yes |
| `9-CASE-REVIEW-PAGES-SAY-WHOSE` | `00efe44a4a0d` | `b8ef29eb7860` | TAKE, with the owner's yes |

**Owed: nothing in the code.** Both are in the full run above, which passes.

- **8:** Grades → Details said "All 9 questions" over six cards, because each try was counted. It now says six. No score or stored record changes. Two events with one place in the lesson are one question on that page, so a question replaced after an edit still matches the cards. Recovery records would have been counted twice, but they are kept elsewhere and never reach this count.
- **9:** each printed page of a case review now has the title, the student's name and ID, and "Page 2 of 5". I tried to break out of the line with quotes, backslashes, a closing style tag, a line break, an emoji and Arabic: all stay inside it. A 66-letter name fits on one line beside the title. The build puts the new dark-theme rule on its own, so a browser that cannot read it still prints as before.
- **For the owner, on 9:** the student's ID is now on every sheet, not only the first. That is the point of it, and it also means that every sheet identifies the student.

**Ran:** ledger exit 0 for 8, for 9 and for both; no workflow job lost; lint, build, first load and colors exit 0; 122 related tests pass; the printing check 9, the gradebook check 11, the support report's printing check 10, the case review check 40 on its second run (the first ran out of the time I gave it, with one finding at 1024 px that did not come back). I looked at the pages it prints. **Faults of mine:** five, each caught by the browser check or the unit test.

## The polish files as two pull requests: TAKE both

Folder `slice-patches/after-928/land/` at `4499340fb`. These replace the seven files below for landing.

| Patch | sha256 | On tree | Tree after it | Verdict |
| --- | --- | --- | --- | --- |
| A, files 1 to 4 | `2f4f294b8803` | `445bad634391` | `e7b2076c871a` | TAKE |
| B, files 5 to 7 | `dfdcc6c54d2a` | A's | `619e9be18d8c` | TAKE; it waits for the owner's yes on 5, 6 and 7, and on two wordings in 7 |

**Owed: nothing.** The program and the tests are byte for byte the seven files I read. Only three switch-ledger records differ, the three named below, and each now holds one box for the joined line. Every box is still "visible, for the owner's yes".

**Ran:** the ledger exits 0 for A, for B on A, and for both together, also with patch W on top. No workflow job lost. All 94 tests in the files that use the ledger pass. My full run on the seven files (23,087 tests, 0 fail) was on the same program and test lines, so I did not repeat it.

## Accessibility: "Assign to class" and the keyboard (patch W), new cut on #928: TAKE, with the owner's yes

| Patch | sha256 | Base | Tree with it |
| --- | --- | --- | --- |
| `slice-patches/after-group-3/A11Y-W-ASSIGN-FROM-LIBRARY.patch`, at `339629474` | `5d256f4012ef` | tree `445bad634391` (main `df50a21a8c9c` with #928) | `34b441a29629` |

**What it does.** "Assign to class" in the Library takes the keyboard to the lesson's dates and classes. When that form closes, the keyboard goes to the lesson's menu, or its group's heading. New in this cut: with a class selected, the lesson and its group leave the list, so the keyboard goes to the heading "Assignments".

**Owed: nothing in the code.** Two things are still to come: the lane's full platform run, and the owner's yes, as it changes the usual view.

**What the lane's cases leave out, I tried.** Save Dates with no class chosen, with and without a class selected at the top, and in the new view with none; Cancel in the new view with a class selected; Cancel at 390 px; Cancel by mouse. The keyboard lands on the group's heading or on "Assignments" each time; I tried four of these without the patch, and it was on nothing each time. Saving with a class chosen opens the lesson review, and the keyboard goes into the review, as before.

**Ran:** ledger, lint, build, first load and two plain checks exit 0; no workflow job lost; all 29 accessibility cases pass. **Faults of mine:** three, all caught. It joins polish files 1 to 7 without a conflict. **My full platform run with W on top of the seven** (tree `feb6161483fd`): 23,087 tests, 23,085 pass, 0 fail, 2 skipped, exit 0.

**Not this patch:** closing the lesson review with Escape still leaves the keyboard on nothing. It is in the notes above.

## The polish sets on top of #928, third cut, files 1 to 7: nothing owed in the code

Folder `slice-patches/after-928/` at `6653d79dc` (files 5 to 7 in `next/`), in order on tree `445bad634391`. This is the cut to land. The two sections below hold what I read and why.

| File | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| 1 | `229047360e35` | `809a06c17773` | TAKE |
| 2 | `fce171b7d88e` | `7fabe6356599` | TAKE |
| 3 | `c5d469684185` | `a3c62af4cfc3` | TAKE. The lane reports the owner's yes (Q458) |
| 4 | `4172ae4c73cd` | `9d182d49fe1e` | TAKE. The lane reports the owner's yes (Q458) |
| 5 | `c5558595ea48` | `1ecd94dd7e5f` | TAKE; the merge waits for the owner's yes |
| 6 | `aef79ba766b0` | `7ca46e60200e` | TAKE; the merge waits for the owner's yes |
| 7 | `b81f02241e48` | `e1edfef2ee49` | TAKE; two wordings are with the owner. If they change, there is a new file 7 for me to read |

**What changed:** one line, in `demoPathNamedJourneys.mjs`, the one I asked for. Only file 1's bytes are new, and the trees after files 1 to 4 and after 7 differ from the ones I read by that line alone.

**Ran:** ledger exit 0 on each file; no workflow job lost. On the last tree, the four checks mended or added since the first cut pass.

**My full platform run on files 1 to 3 together** (the first cut's last tree, `cc5045b7f85a`): 23,079 tests, 23,077 pass, 0 fail, 2 skipped, exit 0. This cut's tree after file 3 differs from it by three lines, each in a browser check that I have run by itself. That meets the condition I had set on files 1 and 2.

**How to land these seven files as they are** (the two pull requests above settle this; I found it late, and it was mine to find sooner): file 1 in one pull request, file 2 in the next, then 3 to 7 together or apart, each opened on the one before once it is on main. The switch ledger passes that way. **Files 1 and 2 in one pull request fail it, and so does file 3 with file 2.** The later file changes a line the earlier one recorded: `PacingControls.jsx` and `TeacherQuestionReviewPanel.jsx` (1 with 2), `StudentLearningProfileView.jsx` (2 with 3). To land those together, the lane must write the three records again. This is bookkeeping; the code is not in question.

**My full platform run on all seven files together** (`e1edfef2ee49`): 23,087 tests, 23,085 pass, 0 fail, 2 skipped, exit 0. Nothing more is owed to me on files 1 to 6, or on file 7 as it stands.

## Three more polish patches, on file 4 below: TAKE all three; each merge waits for the owner's yes

Folder `slice-patches/after-928/next/` at `271488df6`, in order on tree `0007d11f4a0c`.

| File | sha256 | Tree after it | What changes |
| --- | --- | --- | --- |
| `5-FOUNDATION-GAPS-NOT-SHOWN` | `c5558595ea48` | `08add433d3e1` | "Foundation gaps 0" leaves the student's Learning Profile and the Path Simulator |
| `6-TIMELINE-WAITS-FOR-THE-DAY` | `aef79ba766b0` | `6fa88fadeaae` | The case review no longer lists a lesson as assigned before it opens |
| `7-CASE-FACTS-SAY-WHAT-IS-OPEN` | `b81f02241e48` | `0b1d4d97b141` | "Of these, 6 are still open and 1 is not open yet" follows the count of assigned work |

**File 5's claim is true.** I read every place that builds a student's profile or week, on the screens, in the simulator and on the server. None passes a number for foundation gaps, so the tile was always 0.

**File 7's words are true.** A lesson counts as open until its final cutoff for that student, late days included. After that it is missing or closed, and is not counted as open.

**Ran, on the last tree:** ledger exit 0 on each file; no workflow job lost; lint, build, first load and four plain checks exit 0; 564 related tests pass; all 40 case review journeys and file 5's browser check pass. **Faults of mine:** seven, all caught; one of them only by the browser check.

**Raised, not owed:** when some work is completed, "completed 2. Of these, 2 are still open" can be read as two of the completed ones. "Of the 5 assigned, 2 are still open" could not. The owner may like to know while the other wording is with them.

**Not run:** the full platform suite.

## The polish sets on top of #928, second cut: one line owed in file 1

Folder `slice-patches/after-928/` at `453c9027c`, on tree `445bad634391` (main `df50a21a8c9c` with #928). These replace the first cut there and the older cuts in the next section.

| File | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| `1-THE-TWELVE` | `020ef78f1da6` | `8ca65835cfde` | TAKE WITH CHANGES, below |
| `2-THE-LATER-SET` | `fce171b7d88e` | `e0d8ccae1541` | TAKE, once a full run ends clean. The lane reports the owner's yes for file 20 (Q441) |
| `3-PATH-CLAIMS-NO-RECENT-WORK` | `c5d469684185` | `70a8f47d4f72` | TAKE; the merge waits for the owner's yes |
| `4-NOT-REACHED-IS-NOT-REVIEW`, new | `4172ae4c73cd` | `0007d11f4a0c` | TAKE; the merge waits for the owner's yes |

**Owed, file 1:** `demoPathNamedJourneys.mjs` fails with #928 in, every time. The app is right. #928 keeps the screen before in place until the new one is ready, so the check presses "Students" in the side navigation before the demo is there. Taking the button from the demo's own navigation mends it; with that change it passes here.

**Since the first cut** two lines changed, both in browser checks: `gradebookTableJourneys.mjs`, which I had asked for, and `publishedComesFirstJourneys.mjs`, which the lane found. Both pass here now.

**The four product joins with #928 are right.** I merged the four files myself, word by word. `gradebookTabView.jsx`, the one with long lines changed on both sides, comes out the same as the lane's. The other three differ only where the lane says.

**File 4.** My Math Path called a skill "Review" even when the class had not come to it. It now reads "Extra practice" on the week's card, at the head of the practice, on its last page, and on the student's profile. Which skills are chosen, their order and grades do not change, and nothing on the server does. **Faults of mine:** five, all caught by its tests or its browser check. **Raised, not owed:** `clearWeeklyAlternative` puts a swapped skill back but keeps the swapped-in label. The app does not use it that way today.

**Ran:** ledger exit 0 on each file; no workflow job lost. On the first cut's last tree, which has the same product code as file 3's: lint, build, first load and five plain checks exit 0; 574 changed tests pass; #928's accessibility check passes 24 of 24.

**The sets' changed teacher browser checks, on the first cut's last tree: all 71 run.** 67 pass. `assignmentChromeJourneys.mjs` needs a second page server and passes with one. The other three are the check owed above and the two already mended.

**The full platform suite** on the first cut's last tree ended clean; the numbers are with the third cut, above. I ran no lint, build or full suite on file 4's tree alone.

## The polish sets, cut on main `df50a21a8c9c`: replaced by the cut above; file 1 here has a failing check

Folder `slice-patches/main-df50a21a8/` at `f54208782`. They go on in this order.

| File | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| `1-THE-TWELVE` | `2ce9da979b91` | `c8decc857e47` | TAKE, once the lane's full run on this tree ends clean |
| `2-THE-LATER-SET` (13, 15 to 20) | `0c2fb3b4a92f` | `1f1fe818c867` | TAKE, on the same condition. File 20 inside it also waits for the owner's yes |
| `3-PATH-CLAIMS-NO-RECENT-WORK`, new | `09c022881645` | `251ada459cb6` | TAKE. Its three sentences are the owner's; the merge itself waits for the owner's yes |

**The joins.** I compared every added and removed line in files 1 and 2 with the cuts I had passed. Outside the ledger records, three files differ: `workspaceAssignmentActions.js`, `ClassesAdmin.jsx` and `ProctorLiveMonitor.jsx`. All three are joins the lane named, and each reads right. Notices about Google Classroom keep main's words and come after "Published"; the missing import is there; the proctor buttons keep main's rules for which one shows.

**Anything that joined silently?** I looked for names the patches use that only the older queue supplied. Nothing in the product is left without its source.

**File 3.** My Math Path told a brand-new student how their "recent work" went. It now says "Extra practice with a skill from your course." The swap list and the teacher's page are mended the same way. Which skills are chosen, their order and grades do not change. A week already made keeps its old sentence. **Faults of mine:** each old sentence put back in turn; all three caught.

**Ran, on each of the three trees:** ledger against the one before, lint, build, first load within baseline, colour check: all exit 0. No workflow job lost. All 563 tests in the test files the sets change pass on the last tree. File 3's own browser check passes.

**A correction, mine.** I first wrote here that eight more browser checks passed. That was wrong: my script printed 0 whatever the check did. One of the eight, `publishedComesFirstJourneys.mjs` in file 1, fails on this cut. I found the same mistake in earlier work and ran the ledger again for polish batches ten, twelve and thirteen, #958 and the older merges: all exit 0. Some old browser runs for #925 and #926 had also failed unseen, from how I had set them up as far as I can tell. I have now run those five checks again on main with #928, and all pass: support evidence 22, case review 35, the new view's parity journeys 96, the main teacher journeys, and the Test Cycle on 12 device and stage pairs.

**Beside the other two patches waiting on this main.** With On Track, only three ledger records conflict. With #928, file 1 conflicts only in two ledger records; with files 2 and 3 on as well, product code conflicts too, in `LoginScreen.jsx`, `gradebookTabView.jsx`, `GradebookAssignmentBar.jsx` and `LessonPreflightModal.jsx`. Whichever lands second needs a new cut, and I read those joins.

**Not run by me:** the full platform suite on these trees, and the other browser checks. The lane is running both.

## The accessibility lane's finished merge of #928, after #958: TAKE

| File | sha256 | Base | Tree with it | Verdict |
| --- | --- | --- | --- | --- |
| `slice-patches/after-group-3/FINISHED-MERGE-928-AFTER-958.patch`, at `4ef126640` | `a357de9205a7` | #958's pushed branch, `660aea7dd4ea` | `e8dc70d42374` | TAKE. Owed: nothing |

**My full platform run on that tree:** 22,581 tests, 22,579 pass, 0 fail, 2 skipped, exit 0.

With the graphing calculator patch (`85092c2c0569`, #969) in as well, the tree is `45b6c5572fa3`, as the lane says. I did not run the suite on that one.

**Read:** across its 44 files, every added and removed line is the same as in the merge I passed on `498674247c56`. In `src/App.jsx` the two patches touch different places. Ledger exit 0; no workflow job lost.

**The earlier cut** (`855e701f4c4a`) on main `60a4f37aa616`, without #958, gives `25922faa61f2`. TAKE, if the order changes.

## The accessibility lane's merge of #928 on main `df50a21a8c9c`: TAKE

| File | sha256 | Tree with it |
| --- | --- | --- |
| `slice-patches/after-group-3/FINISHED-MERGE-928-ON-MAIN-df50a21a8.patch` | `a357de9205a7` | `445bad634391` |

These are the bytes I passed on #958's branch. The eight merges since #958 change 468 files, and none is among this patch's 44.

**Do they work together? Ran on this tree:** ledger, lint and build exit 0; first load within baseline; five plain checks exit 0; no workflow job lost; the accessibility cases pass 24 of 24; the held-Recovery, plain-district and main teacher journeys pass.

**My full platform run on this tree:** 22,897 tests, 22,895 pass, 0 fail, 2 skipped, exit 0. That was the one condition. Owed: nothing.

## "On Track", fourth cut: TAKE

| File | sha256 | Base | Tree with it |
| --- | --- | --- | --- |
| `ON-TRACK-NOTHING-DONE-4`, at `f1da188d` | `a3bdeba9f67f` | #958's pushed branch, `660aea7dd4ea` | `a4c2230e0ec1` |

**What changed from the third cut,** and nothing else: in Weekly Path, a student who has done some of the week's sessions but not all reads "In progress". "On Track" is said once all are done. An overdue week still reads "Needs Follow-Up", and a label the student's profile gave for its own reason still stands.

**Owed: nothing.** The comment in `WeeklyPathControls.jsx` that names `weeklyPathGoal.js` should name `weeklyProgressWords.js`. It is not worth a new cut.

**Ran:** ledger, lint and build exit 0; first load within baseline; its 12 tests and its browser check pass. **Faults of mine:** three in the new rule, all caught by its tests.

**Raised, not owed:** the browser check has no student whose week is partly done. With "In progress" taken out of the code it still passes. Only the unit tests hold it.

**Beside the polish files:** the product code joins by itself. Three ledger records conflict besides the three named below (`TeacherWorkspace.jsx.json`, `StudentsRoster.jsx.json`, `WeeklyPathControls.jsx.json`), so whichever lands second needs a new cut.

**On main `df50a21a8c9c`,** which now holds #958, it goes on without a change: tree `fbb1b563864b`, ledger exit 0.

**Not run by me to the end:** the full platform suite. I stopped mine at the point main moved, with no failure so far, to run #928's first. The lane reports 24,620 platform and tool tests on the old base, 0 failures.

## Polish file 20, "Teacher review" clear of Submit: TAKE, with the owner's yes

| File | sha256 | Base tree | Tree with it |
| --- | --- | --- | --- |
| `20-TEACHER-REVIEW-CLEARS-SUBMIT` | `737d3970b0e3` | `013d58ef38be` (after file 19, without 18) | `f0509149af1f`; with 18 in, `c425f8d51dc5` |

**What changes,** only in a teacher's View as Student: the "Teacher review" button moves up where it would lie on Submit or the number keypad, and its panel fits the screen. No student file is touched, and first load stays within baseline.

**It does not measure without end.** I counted at four screen sizes: three measurements while the page opened, then none in three seconds at rest, with the panel closed or open. Moving the button changes a style, which the observer does not watch.

**The keypad:** the button covers no key at 390x844, or with the phone on its side (844x390 and 667x375), which the lane's check does not try. It returns to its corner when the keypad closes.

**Ran:** ledger, lint, colour check and build exit 0; its unit tests pass; no workflow job lost; its browser check passes at all eight sizes, 56 checks. **Faults of mine:** the keypad left out and the observer removed both turn it red.

**Raised, not owed:**
- Removing the scroll listener turns nothing red.
- If the text grows while the page is open and nothing else changes, the button lies on Submit until the next scroll or resize (390x844). I grew the text by script, not with the app's own control.
- With the keypad open on a phone held sideways, the button lies partly on the control that opens Work View.

**Not run by me:** the full platform suite on this tree. The lane's is to come, with files 16 to 20 all in.

## Polish fixes, files 18 and 19

`claude/lane-polish-fixes`, `slice-patches/if-196-stays-out/`. Both start from file 17's tree, `1cd5b9dff69b`.

| File | sha256 | Tree with it | Verdict |
| --- | --- | --- | --- |
| `18-REFUSED-CONTROLS-IN-WORDS`, second cut | `61b7c7da6907` | `f81d3d09795a` | TAKE. The lane reports the owner's yes |
| `19-TEACHER-ACCOUNTS-WORDS` | `4e0b914f4023` | `013d58ef38be`; after file 18, `48d89e105e52` | TAKE |

**File 18, second cut.** The first cut (`0a0095035233`) told a teacher to check the Wi-Fi when the server failed without a message. The second makes the one change I asked for, with a test, and nothing else. Taking the change out turns that test red. Nothing is owed.

**Raised, not owed:** one more attempt for a single student can still show the server's bare word, from `dolAttemptGrantClient.js:108`. So can archiving, pausing, marking periods, attendance and course settings, which this file does not claim to cover.

**File 19:** the words are the owner's. They are true today. "Only the root administrator sees every student" will need another look when a district administrator is first named: the rules already let one read every student of the district.

**Ran, with both in:** ledger, lint, colour check and build exit 0; first load within baseline; no workflow job lost; three browser journeys pass on the first cut, and file 18's again on the second. With four of the changed lines put back to the old words, both files' checks fail as they should.

**Not run by me:** the full platform suite with both in. The lane's is to come, on `48d89e105e52`: files 13 and 15 to 19, the set it means to land.

## Polish fixes, four files without row 196: TAKE, and a new cut is needed on the main of the day

`claude/lane-polish-fixes`, `slice-patches/if-196-stays-out/`. The owner chose the other lane's Weekly Path words, so row 196 is out. These replace the eighteen-patch file below, `landing-fourth/15`, and the eight files in `slice-patches/landing/`.

| File | sha256 | Base tree | Tree with it | Verdict |
| --- | --- | --- | --- | --- |
| `13-SEVENTEEN-APPROVED-PATCHES` | `63a0d48ad3d6` | `aee02a257dd3` | `b382c548a8ed` | TAKE |
| `15-OLDER-GROUPS` | `b7ee1ea53685` | `b382c548a8ed` | `0039f157f1c9` | TAKE |
| `16-RIGHT-ANSWER-NO-STAMP` | `1c8fae4228cd` | `0039f157f1c9` | `1cca690d1291` | TAKE |
| `17-DELETION-IN-THE-CHECK` | `49963a7b368d` | `1cca690d1291` | `1cd5b9dff69b` | TAKE |

**Owed before landing:** the set starts from a tree without #966. In a trial merge of its end tree with #958's pushed branch, which holds #966, the product code joins by itself and three ledger records conflict (`SignInAccess.jsx.json`, `TeacherHome.jsx.json`, `saveStatusModel.js.json`). I will read only the joins.

**A limit on "ledger exit 0" here:** it is true of each file against the one before it, which is all I ran. The lane found that files 13 and 15 together, against the tree they start from, exit 1: two lines both change have no record. The landing cut needs a ledger-only commit for them. The product code does not change.

**File 13** differs from the cut I passed only by row 196 leaving and one colour: the printed title now takes the page's own ink. The first cut failed `npm run audit:theme-colors`, and I had not run that check. The lane found it.

**File 15** holds the same lines as the audited older groups, apart from what its README names. The four files joined by hand each keep both sides. Rows 34 to 36 and 147 are out. The "Skip to main content" link was tried in a browser: hidden on paper, unmoved on screen, and it comes into view when the keyboard reaches it.

**File 16, what a student sees:** no large word over a right answer. Coming back to that question, a small green "Correct". Nothing is told where results are held.

**Ran:** ledger exit 0 and no workflow job lost for each file. On file 15's tree with row 196 still in: lint, build and first load exit 0, and seven browser checks pass. On the last tree: six plain checks (theme colours, answer acceptance, authoring boundary, legacy source, accessibility, dark mode) exit 0 and the submit-and-finish journey passes.

**Faults of mine:** seven of eight turn a test red. The one that does not is putting back the old words "(provisional pacing)" in Class pacing. Not owed.

**Ran after that, on file 16's tree:** the large-text walk, which had caught the first skip-link fix, passes every check. The platform tests these files change: 522 of 522.

**File 17** is tests only. Its journey passes at three widths, and with the corner notice silenced for a deletion alone, exactly its three new checks fail.

**Not run by me:** the full platform suite and the tool tests on these trees. The lane reports both clean on `0039f157f1c9` and on file 16's `1cca690d1291` (22,868 and 2,047 tests each time, 0 failures, 2 skipped).

## Guides for leaders and families, fourth cut: TAKE

`8876375055fe` at `ccb7d9a0d`, tree `a9e2ba5dd6a1` on `498674247c56`; on main `60a4f37aa616`, `4bd997f19ecf`. It makes the three changes owed below and nothing else. Its test passes 14 of 14 on that main. I did not repeat the lane's two planted cuts or its full run (22,561 pass, 0 fail). Owed: nothing.

## Eighteen approved patches in one file: TAKE, when the lane's full run is clean

**Replaced** by the three files above.

`claude/lane-polish-fixes` at `5e338f5c9`, `slice-patches/landing-third/13-EIGHTEEN-APPROVED-PATCHES.patch`.

| sha256 | Base tree | Tree with it | Verdict |
| --- | --- | --- | --- |
| `3b22f0cb602a` | `aee02a257dd3` | `c3601852678e` | TAKE, after #958, #954, #934, #960, #962, row 405 and the twelve landing files, and with the lane's full platform and tool runs at 0 failures |

**One decision is needed first about a neighbour.** This file and the "On Track" patch below both rewrite Weekly Path's Engagement column, and they do not agree:

| A student who has done | This file (row 196) | "On Track" (Q323, Q328) |
| --- | --- | --- |
| 0 of 4, week still open | Not started yet | Not started |
| 1 of 4 | In progress | On Track |
| No sessions set | — | No goal this week |
| The sessions could not be read | — | Unavailable |

Whichever lands second conflicts in five files and needs a new cut. Someone must say which words win. The "On Track" patch also mends two other places (the learning profile, and Domain readiness), and those are needed either way.

**The joins are right.** I rebuilt the base from the lanes' own recipes: every tree on the way matches the published one. Apart from the ledger and the workflow lists, every added and removed line is the same as in the eighteen patches as audited, except the two places in Grade Export the lane names. There, TEAMS sync on gives the approved words and sync off keeps "Final grades as CSV files".

**Pairs that are fine alone and wrong together:** I looked for others in the product code and found none inside this file. The clash above is with a patch outside it.

**Ran on the end tree:** ledger, lint, build and first load exit 0; the workflow file reads as YAML and loses no job; the platform tests it changes, 260 of 260; its 19 browser checks, all pass in GitHub's fonts. Of seven faults of mine, five turn a platform test red and the other two turn its browser checks red.

**Not run by me:** the full platform suite, the tool tests and the five walks on this tree.

## The accessibility lane's finished merge of #928, on main `498674247c56`: TAKE

Main now holds #901, #964, #925 and #926. Its tree is `74a92766b67d`, the one this page gave for that point.

| File | sha256 | Tree on `498674247c56` | Verdict |
| --- | --- | --- | --- |
| `slice-patches/after-group-3/FINISHED-MERGE-928-ON-MAIN-498674247.patch`, at `53b7ee22f` | `855e701f4c4a` | `c2a032c0dfef` | TAKE |

**Read:** outside `preflightSteps.js`, the product code adds and removes the same lines as the join I read before (`c272fbcd840d`). In that file every blocker of the Details step that points at a box carries both its rule and its box, and the two box names that differ from the rule (`dueAt`, `releaseAt`) are right. No ledger row of main is lost or changed.

**The two test changes loosen nothing:** the held-Recovery journey counts a row's header cell along with the others, because each student's name is now a header; the plain-district walk waits for the screen to open, and has a new finding for one that never does.

**Ran on the merged tree:** ledger, lint, build and the first-load check exit 0; the changed workflow file reads as YAML and loses no job; the accessibility cases pass, 24 of 24; the held-Recovery journey passes its 450 checks, as main does; the plain-district walk (72 screens), `setupGuard`, `studentName` and `colleagueClass` pass. The full platform run: 22,549 tests, 22,547 pass, 0 fail, 2 skipped.

**#958's pushed branch** (`f0532101d841`) has tree `272a602a8726`, the one this page passed, so that verdict stands: TAKE.

**Owed:** nothing. Points and passes is not in it, as the lane says; it waits for the owner.

## Public pages lane, the guides for leaders and families, third cut: TAKE WITH CHANGES

`claude/lane-public-pages` at `aef7ca032f05`. Documents and one test; no product code.

| Patch | sha256 | Tree on `bf7f15a47688` | On main `498674247c56` | Verdict |
| --- | --- | --- | --- | --- |
| `COMMERCIAL-GUIDES` | `b5305d808488` | `72fdebaf2433` | `708c24d3ae40` | TAKE WITH CHANGES |

**Owed, two lines and one check:**

1. `docs/handoffs/lanes/commercial-guides.md`, line 74, still says no email address is in any of the files. The company contact address now is.
2. The same page, line 14, still says the sentence about classmates is left out until the owner chooses its words.
3. The Spanish page's half of the new sentence is not held. With "el maestro elige…" cut out, or "Otros estudiantes no pueden abrir…" cut out, the test still passes. English is held whole; hold Spanish whole too.

**The new sentence is true of the product:** the rules open a student's grades only to that student, their teacher and an administrator, and the teacher chooses what name the game's shared screen shows (game names unless changed).

**I read only what changed** since the cut I took. That the owner said yes to all fourteen is the lane's report; I have not seen it myself.

**Ran:** the guides' test passes 14 of 14 on the base and on today's main; ledger exit 0; every file and line the proof tables name exists on today's main. Of seven faults of mine, five are caught: another address, the address twice, the address on the family page, a changed address, and the English sentence cut short. The two that are not are item 3.

## "On Track", third cut: replaced by the fourth, above

`claude/lane-last-three-switches` at `0b161e9f`, `slice-patches/on-track-nothing-done/ON-TRACK-NOTHING-DONE-3.patch`.

| sha256 | Base tree | Tree with it | Verdict |
| --- | --- | --- | --- |
| `bb2ff3a55dd3` | `272a602a8726` | `266582525892` | TAKE |

**No new cut is needed if #958 lands next.** The lane's ledger check fails against today's main, but #958's pushed branch (`f0532101d841`) already has this patch's exact base tree. I applied the patch on that branch: same end tree, ledger exit 0. If anything else lands before it, check the tree again.

**It clashes with row 196** in the eighteen-patch file above: both rewrite the Engagement column, in different words. The words must be settled before either lands. Landing this one early also changes every later tree in the queue.

**Both changes I asked for are made.** One wrong answer in a domain now reads "Not enough evidence yet". When this week's sessions cannot be read, all three cells say "Unavailable" and one sentence says why; while they are being read, all three say "…". A week with nothing to do reads "No goal this week".

**In the browser**, which the lane had not done: its own journey passes (eight students: read refused, answered, on its way). I also watched every change to the cells as the tab opens, at 1366 and 390 wide. They go from "…" to the answer or to "Unavailable", with no false "Unavailable" first and no sideways scroll. I did not drive changing the class while the tab is open.

**Full platform run on its tree, since then:** 22,581 tests, 22,579 pass, 0 fail, 2 skipped. **The words are settled:** the owner chose this patch's, plus "In progress" for a week partly done. A fourth cut is coming, and this third one should not land.

**Ran:** lint and ledger exit 0; its 12 tests pass. Of seven faults of mine, six are caught; the seventh is a colour only. The full platform run is below.

**Raised:** the teacher's first load grows by 8 bytes as downloaded (the lane's figure), which is the owner's rule to waive. A comment in `WeeklyPathControls.jsx` names the wrong file for `weeklyProgressState`; it is in `weeklyProgressWords.js`.

## Last three switches lane, "Check delivered rigor" can be pressed: TAKE WITH CHANGES

`claude/lane-last-three-switches` at `dd6247c2083f`; `slice-patches/check-delivered-rigor/`. There is no switch: every teacher sees it, in both views.

| Patch | sha256 | Tree on `716113f5d045` | On main `5083a3cd6aac` | After #964, #925, #926, #958 | Verdict |
| --- | --- | --- | --- | --- | --- |
| `CHECK-DELIVERED-RIGOR` | `ff9f7345fb6b` | `b3a123688eb1` | `8e56e12a225a` | `0bb80266510b` | TAKE WITH CHANGES |

**Owed:**

1. **A failed read is told as "nothing on record".** With every read failing, a class that has a history shows "No delivered question is on record for this class yet, so there is nothing to compare." No other message appears, and the button to try again is gone. It reads the same when only the one student who has a history fails. The handler puts an empty list in place of a failed read. That was harmless while an empty answer said nothing; the new sentence makes it untrue. If any read failed, say so and keep the button. The database can also answer an offline query from an empty cache without an error, so that case needs a look (from its documented behaviour; I did not run it).
2. **A test for that.** My planted fault in how the handler treats a failed read went through the patch's unit test unseen.

**For the owner:** the line and button now stand on Classes for everyone, and one sentence is new.

**What the lane asked me to try:**

- **Read before the press:** nothing. The lane's own check passes here too.
- **A press while reading:** the button is off; two quick presses made 8 reads for 8 students.
- **A class changed during a read:** the first class's answer is never shown under the second. The second class's button reads "Reading delivery history…" and is off until the first class's read ends, and that answer is then thrown away.
- **A class with no student:** nothing is offered (by its unit test, which catches the fault when planted).
- **A student in two classes:** a student record names one class, so I could not make one.

**Raised only:** after a press by keyboard the place on the page is lost, because the button is switched off and then removed. The button is 30 px high on a phone.

**Ran on main plus the patch:** ledger, lint and build exit 0; 147 related tests pass, 0 fail; no first-load file changes size; no sideways scrolling at 1366, 834, 768 (with dark asked for) and 390 wide, or in the new view at 1366. **Not run by me:** the full suite (the lane's: 24,494 pass, 0 fail, 4 skipped), the emulator suites.

## Last three switches lane, a pacing calendar for each district: TAKE

`claude/lane-last-three-switches` at `a9615987ab77`; `slice-patches/pacing-calendar-by-district/`. The switch it answers to (`BROWSER_CARRIES_DISTRICT`) stays off.

| Patch | sha256 | Tree on `716113f5d045` | On main `5083a3cd6aac` | After #964, #925, #926, #958 | Verdict |
| --- | --- | --- | --- | --- | --- |
| `PACING-CALENDAR-BY-DISTRICT` | `d19016e5314f` | `f3139750c609` | `86ddfd122cb5` | `3500e79ce996` | TAKE |

It applies as it is in all three places.

- **The replaced guard is no weaker.** The old one refused two names in `AuthProvider.jsx`. The new one still refuses the switch's module and its helpers, and lets the constant in once, in one statement written out in full. I planted a static import, a second line inside the statement, the set held after the screens draw, and the switch's module brought in through the new file: all red. The constant under a name joined from two pieces is not caught; the old guard would not have caught it either.
- **The honest weak point the lane names is real, and small.** Whatever `sessionPacingCalendar.js` runs is now reachable from sign-in with the switch on. Its one import is pinned; a line that runs when the file loads is not (planted, not caught).
- **Nothing changes today.** With the switch off the build has as many files as main's, the sign-in entry file is the same, and neither the constant nor the new file is in it. The Path and the server's week plan are identical to main's for eight courses, a day every two weeks from August to June, with and without a saved position (576 cases of each).
- **Driven with the switch on**, which the lane had not done: the real sign-in in a browser, both views, at 1366 and 390 wide. A teacher with no district named, or with the current one, sees the calendar as today. A teacher of another district sees the owner's sentence and no 2026-27 date.

**Before the switch is ever turned on** (none of this holds the patch):

1. If the one small file cannot be fetched at sign-in, the person is signed out and reads "Failed to fetch dynamically imported module" and a web address. A dropped connection or a new release in the middle of a sign-in would do it. A missing calendar should not stop a sign-in.
2. In a district with no calendar, the server makes no week plan until a teacher saves a position, so it has no plan to hold a student's shorter week against. The Pacing screen says "No setup is required" just above the new sentence. Courses with no calendar already work this way.
3. School holidays still come from one district's 2026-27 calendar for everyone (Live Class, asking for help, class time).

**Ran on main plus the patch:** ledger, lint and build exit 0; a build with the switch on exits 0; 1,574 related tests pass, 0 fail. **Not run by me:** the full suite (the lane's: 24,498 pass, 0 fail, 4 skipped), the emulator suites, a student's screen with the switch on.

## "On Track" is not said of a student who has done nothing: TAKE WITH CHANGES

`claude/lane-last-three-switches` at `9a880f03d11c`, `slice-patches/on-track-nothing-done/ON-TRACK-NOTHING-DONE.patch`, sha256 `1a33bcef8079`, tree `e46bc037bb0c` on main `716113f5d045`. No switch: every teacher sees it. The lane reports the owner's yes (Q323).

**Owed**

1. **Weekly Path says "Not started" when it does not know.** With the class's progress refused by the server, every student reads 0, 0% and "Not started", and nothing on the screen says the read failed. I drove it. From the code, the same word shows while progress is still loading, beside a grade of "…". A student who finished all four sessions would read "Not started". The column should say so only once this class's progress has been read; until then "…", and after a failure that it could not be read.
2. **"No evidence yet" is untrue on Students, Domain readiness.** A domain is listed only when the student has answered something in it. I gave the mastery engine a student with one question, answered wrong: score 0, "No evidence yet". With two wrong it says "Developing". "Not enough evidence yet" is true in each case. The owner approved the words, so the change goes back to the owner.
3. **A cut for after #925.** The patch goes onto main after #901 and the wording pull request, and stops at #925 in `StudentsRoster.jsx` and its ledger list.

**Raised:** a student with no goal this week (0 of 0) still reads "On Track" in the same column. The patch keeps this on purpose; its title says otherwise.

**Right as it is:** an overdue week and a week with work done read as before; no reader of the learning profile turns "no label" into a word or an alert.

**Ran:** ledger and lint exit 0; 1,134 related tests pass, 0 fail; three faults of mine, all caught; Weekly Path in the browser, with progress read and refused. **Not run:** the full suite (the lane: 24,492 pass, 0 fail, 4 skipped), the build, the first load.

## The new Home says when late answers wait: TAKE, with the owner's yes

**Third cut:** `claude/lane-blank-submit`, `slice-patches/HOME-SAYS-LATE-ANSWERS-WAIT.patch`, sha256 `7451f549ce1f`. New view only. It goes on after #958.

| On | Tree |
| --- | --- |
| the join it was cut on (`ac983cf65b58`) | `8e0d266900a4` |
| the join on main `716113f5d045` (`19ab1854d9b6`) | `b05291caa8fa` |
| the join that is landing now (`272a602a8726`) | `16c54f44f0c5` |

- **What a teacher sees:** one row, first under "Needs you", when late answers wait; and the Grading card counts them.
- **The last finding is mended.** With Period 1 chosen and the late answers in Period 3, the card said "Late answers: 2" and opened a page that listed none. The card now opens all classes, and three tests hold the exact new target.
- **For the owner:** the card opens all classes for reviews and student questions too, and pressing it clears the class chosen at the top. The lane's words say both.
- **Mended before:** `3228468649c4` said "No review, question or retest waiting" above the row; `a6258fc11f8c` had the card that opened one class.
- **Right as it is:** the count is To review's own; nothing is asked during class; no student is named; a failed read is said, with "Try again".

**Ran, on `16c54f44f0c5`:** ledger exit 0 (on all three bases); lint, build exit 0; 641 related tests pass, 0 fail; the late-answer and held journeys with CI's fonts at 1366, 834, 768 and 390 wide, light and dark: 16 pass, 0 findings. With the card and the row put back to one class, the journey and the tests fail. **By the lane, on `8e0d266900a4`:** full suite 22,548 pass, 0 fail, 2 skipped; the parity file 100 of 100. I did not repeat those.

## Layout checks and fonts: polish layout results wait for a rerun

This machine draws Inter, which is narrower than the font CI draws, so words that clip in CI can fit here. The polish lane reports the same for its own walks, and is running them again with `tests/browser/support/ciFonts.conf`.

- **My verdicts on the polish patches stand for what they do.** Their layout at each width does not count, mine or the lane's, until that rerun is in. This includes ONE-NEXT-BUTTON and PATH-WRONG-CHOICE-NO-TICK.
- **The landing set has been rerun** with CI's fonts (below), with 0 findings.

## The six polish patches: TAKE all six, with new cuts of 7, 46 and the combined one

Each changes the usual view, so each also needs the owner's yes.

| Patch | sha256 | Verdict |
| --- | --- | --- |
| 20 side menu | `8ce75d2ea93d` | **TAKE** |
| 22 small podium | `dfb79f83efc4` | **TAKE** |
| 33 page width | `7611b7ad67c4` | **TAKE** |
| 48 settling in | `a10db263d9ab` | **TAKE** |
| 7 page heading, second cut | `6024cf57df5c` | **TAKE** |
| 46 second lesson, second cut | `193c299740b7` | **TAKE** |
| All six together, second cut | `581d70035780` | **TAKE** |

- **The second cuts** (on main `e9327740c`: `9e57ad7e3a30`, `f80ae78ade69`, `e6c900d37f6a`; on `2e9ff54b9`: `397cb5f22e8a`, `e50c833d9151`, `3b07c361890e`) replace `5c00ec449574`, `2f184f63b411` and `fc92d8d0935d`. I compared each with the first cut line by line: only the two corrections below and their ledger records changed. 46 draws the same elements as before; no test was changed for it.
- **Ran on the second cuts, on `2e9ff54b9`:** ledger exit 0 on each; lint, build exit 0 on the six together; the guide tests and every test the patches change: 54, 15 and 69 pass, 0 fail. The teacher guides (`e348c3dc6d78`) go on top of the six, and their 22 tests pass. The lane's full suite on the six: 22,173 pass, 0 fail, 2 skipped; I did not repeat it.
- **Why the first cuts were not taken:** my full suite on the six together, on main `5f52032a5`: 22,138 pass, **1 fail**, 2 skipped. The failure is `teacherGuideNames.test.mjs`. It reached main with the teacher guides, after these patches were cut, and checks that every name a guide says is on the screen it names.
- **Patch 7, first cut,** moved the menu's names to `teacherTabLabels.js`; the guides' list still pointed at `TeacherSidebar.jsx`. Seven names were not found.
- **Patch 46, first cut,** drew "Earlier lessons" in a way the check no longer saw as a control. One name was not found.
- **After #901, #925, #926 and #928:** the combined patch stops in one product file, `TeacherSidebar.jsx`, as the lane's page says, besides four ledger records and `fixture.js`. 7 alone stops at two ledger records; 46 alone at one and `fixture.js`. It needs a new cut on that main.
- **Patch 48** is a judgement for the owner: "Not started" stays calm for the first 5 minutes of class, and before class too.
- **If #928 is in first,** use the lane's `row-20-with-928` diff `54e2b48539a9` for patch 20.
- **Passed earlier:** ledger, lint, build, first load unchanged, browser journeys and screen pictures, on main and on top of #926 with #928. My earlier related tests did not include this check, because the base I used was older.

## The STAAR walk waits for its question: TAKE

`claude/lane-accessibility-fixes` at `1fd142d4c`, `slice-patches/staar-walk/STAAR-WALK-WAITS-FOR-ITS-QUESTION.patch`, sha256 `0fae14defaa9`, tree `ffd3ca4583bf` on main `c9734b4b6`. One browser check, two lines, no product code, so no owner's yes.

- **The fault is real.** Five walks side by side on main: "question 4 draws a plane" failed four times, in three of the five walks. The walk took question 3's graph for question 4's. It can turn CI red on any pull request.
- **The fix is right.** Five walks with it: 279 checks pass in each, 0 fail. Nothing it checks is dropped: with question 4's graph taken away, it still fails.
- **Also:** ledger and lint exit 0. It applies on main `5e709c6d2` and after the four pull requests.

## The landing order on main `c9734b4b6bbe`: #901, #925, #926 and #928 TAKE, in that order, once CI's full run passes on each

**Newest: #901 is on main (`5083a3cd6aac`, tree `ce4a24d0e017`, the one agreed). The next three heads are pushed, and I confirm them:**

| Order | Head | Tree |
| --- | --- | --- |
| #964, the wording pull request | `1c57276be9a9` | `e4d9041d44ce` |
| #925 | `4d98568f4bc8` | `0b89255fea6d` |
| #926, with the roster fix | `5b741a6d9f5f` | `74a92766b67d` |
| #958, not pushed yet | | `272a602a8726` |

- I fetched each head and merged them onto main in this order: no conflict, the same trees, ledger exit 0 at each step, and also with each head read against today's main.
- Each head contains the one before, so they must land in this order, by merge commits and not by squash. #958 waits until #926 is on main.
- **TAKE each once its full CI run passes.** The titles of #925 and #926 still begin with "HOLD".

**Before that, main `7ce89961f5ce` (#951 is in):**

| Our four first, then #958 | Tree | #958 first | Tree |
| --- | --- | --- | --- |
| #901 (`9e624b78bb60`) | `ce4a24d0e017` | #958 (`8070abae66d5`) | `0a818b98b0c5` |
| the wording pull request | `e4d9041d44ce` | #901 | `10c431d3289a` |
| #925 | `0b89255fea6d` | the wording pull request | `498dd5144843` |
| #926 | `74a92766b67d` | #925 | `83afd95612e6` |
| #958 | `272a602a8726` | #926 | `10b2ebfb8038` |

- Each is the step on `716113f5d045` below carried to the new main; nothing stops, and the diffs are the same. #951 and the five pull requests have no file in common, and `firestore.rules` is unchanged. **The verdicts stand.**
- #901 onto this main is git's own merge, with no diff needed.
- **Ran:** ledger exit 0 at each of the ten steps; on `272a602a8726` lint and build exit 0, and 1,513 related tests pass, 0 fail, #951's own among them. No browser walk was repeated: no screen of the set changed.

**Before that, main `716113f5d045` (#949 is in), when #958 (`8070abae66d5`) joined the set:**

| Our four first, then #958 | Tree | #958 first | Tree |
| --- | --- | --- | --- |
| #901 (`9e624b78bb60`) | `e5071da8307f` | #958 | `3a0319a015bd` |
| the wording pull request | `7ed1c811ae6d` | #901, with `2242a2e8eb9d` | `5ef05328beeb` |
| #925, with `02ab7d522360` | `33720451221e` | the wording pull request | `536c8eb6ff96` |
| #926, with `39c601287589` | `964c60d1acb7` | #925, with `02ab7d522360` | `ce64ee590904` |
| #958, with `574f59f48f4e` | `19ab1854d9b6` | #926, with `05e4eae7ad76` | `1b90c71b71d5` |

- **The join with #958 is right.** I rebuilt both orders on `6cfea1a5890e` and got the teacher view lane's trees (`ac983cf65b58`, `4c79ccecf867`), then carried them here with no stop. #949 changes none of our files, and not `firestore.rules`.
- **Read:** To review keeps both new sections, in the order Integrity reviews, Held Recoveries, late answers, Questions. The browser harness learns the call #958 adds. The two last trees differ only in the ledger records of one comment.
- **Ran on `e00d34eab1a6`:** ledger exit 0 at each of the ten steps; lint and build exit 0 on the last. With the fonts CI draws: `newTeacherViewParity` 96 journeys, 0 findings; `plainDistrictWalk` 72 screens, 0 findings; `colleagueClass` passes. On `ac983cf65b58`: 778 related tests pass, 0 fail.
- **Faults of mine, each caught by the "held" journey:** late answers put after Questions; no class passed to the list; a harness call that lists nothing.
- **The two last trees are the second cut of the join.** They replace `e00d34eab1a6` and `873f890beca9`. One line of the browser harness changed, with its comment: the harness refused the root administrator where the server (`requireClassTeacher`) lets them through. I rebuilt both. No product code changed, so the runs above stand; on `19ab1854d9b6` ledger and lint exit 0, and the held journey and `colleagueClass` pass again with CI's fonts. The teacher view lane has all ten trees the same.
- **Full suite, by the lane,** on `ac983cf65b58` (the join on the main before, without that line): 24,576 pass, 0 fail, 2 skipped. I did not repeat it. I read only the join; #958 itself was audited by another lane.

**Before that, main `c31cb695c453` (#948 and #941 are in):**

| Step | Tree |
| --- | --- |
| #901 (`9e624b78bb60`) | `19bbfef0b7b0` |
| then the wording pull request | `37fdb1c9ebe5` |
| then #925 | `cc953a3ec665` |
| then #926, with the roster fix | `1e853bb3abd5` |

- Each is the step on `dc8f618d28a3` below carried to the new main; nothing stops, and #901 is also git's own merge. The joins and their two diffs are unchanged.
- The two new merges change none of the files listed for the waiting pull requests, and not `firestore.rules`. **The verdicts stand.**
- **Ran:** ledger exit 0 at each step; on the last, lint and build exit 0 and 858 related tests pass, 0 fail. No full suite and no browser journey on these trees.

- **Once #952 is merged** (`c49a70ca53db`; main then has tree `7b4bc0b76074`), the four are `1fa00a636cce`, `60e66bde2625`, `132790d089cc` and `8eaef71c3c09`. It shares one file with #901, `singleClassGuard.test.mjs`; git joins it, and it passes on all four. Ledger exit 0 at each step; on the last, lint and build exit 0 and 235 related tests pass. The verdicts stand. The teacher view lane has the same four. I have not audited #952.

**Before that, main `dc8f618d28a3` (#936 and #946 in). Void as trees:**

| Step | Tree | What stops | Checks |
| --- | --- | --- | --- |
| #901 (`9e624b78bb60`) | `c673ee2c70a7` | nothing | ledger exit 0 |
| then the wording pull request (the goals lane's three and `TEACHER-READS-THE-WEEK`) | `18f5a53a9f0a` | nothing | ledger exit 0 |
| then #925 | `f1329a8111b0` | the same seven files, same diff `02ab7d522360` | ledger exit 0 |
| then #926, with the roster fix | `f0f6cc0cbcee` | as before, and `inertFirebase.mjs` | ledger, lint and build exit 0; 1,186 related tests pass, 0 fail; `setupGuard`, `colleagueClass` and `accessibilityTeacherStudentDetailTabs` pass |

- **All four are the teacher view lane's trees too.** #926 I built twice: with the lane's `926-after-925-with-roster-fix.diff` (`39c601287589`), and by my own join. Both give the same tree.
- **To use that diff:** first take the landed copy of all 18 files it names, not only those where git stops, and remove `homeModel.js.json`, which is new.
- **The verdicts stand.** The two merges change none of the files listed for the waiting pull requests, and not `firestore.rules`.
- **The lane's full suite** on #926's tree before this move (`e49e371a3427`): 24,374 pass, 0 fail, 2 skipped. On `f0f6cc0cbcee`: 24,425 pass, 0 fail, 2 skipped, and five journeys pass. I have not run a full suite on it.
- **#928** waits for its own lane's join.

**Before that, main `0d0883f236ff` (#942 and #944 in). Void as trees:**

| Step | Tree | What stops | Checks |
| --- | --- | --- | --- |
| main into #901, pushed as `9e624b78bb60` | `0c5738755ddc` | the workflow and four ledger records | ledger, lint and build exit 0; 3,358 related tests pass, 0 fail; `setupGuard` and `colleagueClass` pass |
| then #925 | `428034421af7` | also `studentNameJourneys.mjs` | the teacher view lane's join, `925-conflicts-after-901.diff` `02ab7d522360`; ledger, lint and build exit 0; 264 related tests pass, 0 fail; journeys N5 and N6 pass |
| then #926, with the roster fix | `e49e371a3427` | also `LessonPreflightModal.jsx` (two imports, keep both), `fakeFunctions.js` (two functions, keep both) and `fixture.js` | built by the teacher view lane and by me apart, the same tree; ledger, lint and build exit 0; 927 related tests pass, 0 fail; `setupGuard` and `colleagueClass` pass. The lane's full suite: 24,374 pass, 0 fail, 2 skipped |
| then #928, with its patches and a new record | new tree to come (was `6fc733e08e6a`) | also `preflightSteps.js`, see below | ledger, lint and build exit 0; 1,329 related tests pass, 0 fail; `setupGuard` and `studentName` pass |

- **How to join:** in the workflow keep both sides' steps, the pull request's first, except for #926: there the landed step goes first, because #926 opens a new job at that place and the step would fall into it; in a ledger record keep every key from both sides, sorted by key.
- **My first tree for #925, `54fcb433f199`, is void.** Main and #925 each added a journey called N5 to `studentNameJourneys.mjs`, and I had kept both under that name. The lane's join calls #925's N6. No program code differs. The checks in the #928 row were run on the older tree.
- **#928 needs its lane.** In `preflightSteps.js`, #928 and #944 each gave `blocker` a third argument, one for the box and one for the rule. Keeping one side loses the other. Each blocker must carry both. My join does that to work out the tree; the accessibility lane should cut its own. Its five ledger records for that file need new keys.
- **Both halves are held by a check.** `accessibilityFixes.mjs` passes 24 of 24 on the last tree. Its F15b fails when #928's half is taken out, and `setupReviewStandingBlockers` fails when #944's is.
- **#901 and #944 agree.** Both change saving a lesson's setup. #944 compares classes without regard to order, so #901 keeping the first class first is not read as a change.
- **Not run:** a full suite on these trees. CI's full run is still the condition for each.

**When main moves again, my TAKE stands without new trees if** the merge changes none of the files listed for the pull requests still waiting (`audit-nine-files-of-the-four.txt`), and does not change `firestore.rules`. If only the journeys workflow or ledger records under `docs/plans/switch-ledger/` are shared, join them as above; the TAKE stands if the ledger exits 0. Anything else shared comes back to me, even when git stops at nothing.

**Replaced by the lines above:** main `480698680928` (it also holds #943 and #902): after #901, as pushed, `ce5c8691cc16`; then #925 `5228a8229fc5`; then #926 `fb0b385ee6d2`; then #928 `0a926e2152fb`. Nothing stops in git, no file is shared, and the ledger exits 0 at each step. On the last one lint exits 0 and 1,703 related tests pass, 0 fail; my full suite on it exited 0: 22,281 pass, 0 fail, 2 skipped.

- **#902 and #901 agree.** #902's rule lets only the teacher of a lesson's first class change which classes have it. #901 keeps the first class first when a teacher unticks and ticks it again, and says why a save was refused. The other three add no assignment saves.
- **Raised:** #902's rules should not go live before #901's app code. Without it, a teacher whose save is refused is not told why.

**Replaced by the lines above:** main `5e709c6d28ac`, with #940, four files that none of the four pull requests touch. #901's pushed join (`8de344754a92`) has the tree below, and need not be joined again. The trees to expect are the confirmed ones plus exactly those four files, ledger exit 0 at each step: after #901 `8ebaa942188a`, then #925 `617d7ba55ae9`, then #926 `d13e79ebac1d`, then #928 `13d12254167b`. 301 tests around #901 and #940 pass on the last one, 0 fail.

Main now also holds #922, #923, #930 to #933, #937 and #939. The teacher view lane made the four joins again (`327f7e118`, `slice-patches/pr-926-merges/README.md`). I did not repeat its steps: I merged the new main into my own four audited trees. All four come out the same as the lane's.

| Step | Tree | Against the step before | Ledger |
| --- | --- | --- | --- |
| main into #901 | `c45706868fa9` | 40 files | exit 0 |
| then #925 | `bea343c6192d` | 98 files | exit 0 |
| then #926, with the roster fix | `e7078116e83d` | 137 files | exit 0 |
| then #928, with its three patches and its record | `3f1b0f74da7e` | 44 files | exit 0 |

- **#928's record:** `on-main-c9734b4b6/TeacherWorkspace.jsx.json`, sha256 `5dd5f3cc5c8b`. Without it the tree is `808a8f6be0f4`, as the lane says.
- **The one new stop is right.** #901 and #923 both add import lines at one place in `LessonPreflightModal.jsx`. All three lines stay, #901's two first.
- **Ran:** lint exit 0 on all four. On the last tree: build exit 0; 1,555 tests around the changed files pass, 0 fail; `colleagueClass`, `newTeacherViewParity` (96 journeys), `plainDistrictWalk` (72 screens) and the main `journeys` pass.
- **The lane's full suite has passed** on the last tree: 22,274 pass, 0 fail, 2 skipped.
- **Not run by me:** the full suite on these trees. On the older main mine passed.

## The goals lane's three patches: TAKE each, in one pull request

`claude/lane-goal-setting-build`, `slice-patches/given-week/`. The owner said yes (Q302). Audit two had already said TAKE on each (`docs/handoffs/lanes/audit-two.md`, "The given week, and two wording patches"). The checks below are my own. Trees are on main `dc8f618d28a3`, one on top of the other.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `WEEKLY-PATH-TEACHER-SEES-THE-GIVEN-WEEK` | `05bde29887c0` | `a30f210003a8` | TAKE |
| `TEACHER-IS-NOT-GREETED-AS-THE-STUDENT` | `127cb922e6fe` | `e9058beb946f` | TAKE, after the first |
| `PLANNED-IS-NOT-THE-GIVEN-WEEK` | `4521595a27e2` | `1ed85c9bfc63` | TAKE |

- **The fault is real.** For a student with two of three given sessions done, main tells the teacher "0 of 4 sessions complete", grade 0. With the patch the teacher reads "2 of 3" and 67.33, as the student does. When the server refuses, no count is shown.
- **What a student sees is unchanged.** Every new line needs the teacher's read-only view. No grade, save or server code changes, and no new question is asked of the server.
- **Privacy:** the server answers only the class's teacher of record, or the root administrator, as before. The view is drawn afresh for each student, so one student's week cannot stay on screen for the next.
- **Red on main:** the new tests and the walk's new checks fail on main's program code (four tests, two checks at each size).
- **Nothing loosened:** one line of `weeklyPathSwapWiring.test.mjs` is replaced by two stricter ones; the walk only gains checks; the two helpers refuse as before when no answer is made up.
- **Faults of mine:** seven, all caught: a classmate's week, another week's, a count while unknown, the student's box hidden while loading, the student's greeting lost, the teacher greeted, the plan called "This week".
- **Ran:** lint and build exit 0 on the three; 1,571 related tests pass, 0 fail; the walk passes at both sizes. No full suite on these three alone; the teacher view lane's passed on `f0f6cc0cbcee`, which holds them.
- **Ledger:** exit 0 against main at each step. The second patch rewrites two of the first's records, so against the first alone it exits 1. That is why they belong in one pull request.
- **Raised, holds nothing:** a student the server does not count in the class (a disabled account, or no class) still reads "0 of 4", as on main. Audit two found this too.

## A teacher reads a student's week: TAKE, with the owner's yes, after the goals lane's patches

`claude/lane-teacher-view-standard` at `2084558fa`; `slice-patches/teacher-reads-the-week/`.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `GOALS-THREE-on-the-four` | `48e5d4679bd8` | `c864febec431` | the join is right |
| `TEACHER-READS-THE-WEEK` | `75f311d7a4fc` | `9f36871a1db5` | TAKE |

Both trees are on main `5e709c6d28ac` with the four pull requests in it, and are as the lane printed them.

- **The goals join, read against the three originals:** the program code is the goals lane's, line for line. Only `fakeFunctions.js` and `inertFirebase.mjs` differ, and each keeps what both sides added. The goals patches themselves are in the section above.
- **The two borrowed grade sentences are safe.** The teacher's words are cut from the student's by a pattern, so a rewording in the grading module could break them without a sound. I reworded each in turn and the patch's own test failed both times.
- **Not offering the teacher the swap is right:** the pick would be saved nowhere.
- **Nothing graded, saved or sent changes.** The student's words stay as they are; the walk opens the student's page and holds them.
- **Ran:** every product line read; ledger exit 0 at each step; lint and build exit 0; 709 related tests pass, 0 fail; `accessibilityTeacherStudentDetailTabs` passes at both sizes.
- **Faults of mine:** five, all caught: the two rewordings, the student given the teacher's words, the swap offered to the teacher, a closed week called open.
- **On today's stack** (main `0d0883f236ff` with the four, `6fc733e08e6a`): both apply as they are, giving `222af3a6d7ee` and `baf5b1e036a1`; ledger exit 0; 411 related tests pass, 0 fail.
- **Not run by me:** a full suite (the lane's: 24,318 pass, 0 fail), first load, the new view's own drawing.

## Polish lane, batch thirteen (three patches): TAKE all three, with the owner's yes. `GRADES-OPENS-ON-WORK` needs a new cut after #925

`claude/lane-polish-fixes` at `ab3914ee2`; `slice-patches/`. Each alone on main `c9734b4b6bbe`; every sha256 and tree is as the lane printed it.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `ONE-NEXT-BUTTON` | `a9a29c5a2d55` | `017edc852c82` | TAKE |
| `PATH-WRONG-CHOICE-NO-TICK`, second cut | `5e6aa941a7da` | `b3e8179ed74c` | TAKE |
| the same, first cut | `320c954ec279` | `5b11e08c59c2` | void |
| `GRADES-OPENS-ON-WORK` | `9ee8cc3736f6` | `a091f19fb9dd` | TAKE |

- **The six changed test files are fair.** They held the big card, which is gone. Four now ask for exactly one way on, or for none in the results. The held-results test now reads the whole rendered screen instead of one phrase. The sixth only finds the end of a style rule by another mark.
- **The bar's button has the same rule as the card had**, so no closed question loses its way on. Enter still goes on.
- **For the owner to know:** the card also carried "Shortcut: press Enter again to continue." and the name of the next question. Both go, as the lane's note says.
- **The cross never says more than the server did.** It shows only for the answer the server read, goes when the student picks another, and an answer that never reached the server is not marked. The result is cleared before a new question opens.
- **Nothing graded or saved changes** in any of the three. `GRADES-OPENS-ON-WORK` changes only which lesson is open first.
- **Ran:** every product line read; ledger exit 0 on each; the three joined on `c9734b4b6bbe` (`06bb9d7a8106` in my scratch copy): lint and build exit 0, 2,352 related tests pass, 0 fail. The lane's three walks pass (34, 44 and 10 checks), and so do `submitAndFinish`, `closedQuestionEnter` and `workBarPrimaryLabel`.
- **Faults of mine:** five, all caught: the button's words differ for a right answer while results are held; a second Next button; the cross stays on a new choice; a right part marked wrong because the whole was; Grades opens on a lesson nobody began.
- **After the four pull requests:** the first two stop at ledger records at most. `GRADES-OPENS-ON-WORK` stops in `TeacherWorkspace.jsx` from #925 on, and also in `GradebookAssignmentBar.jsx` after #928.
- **My full suite** on the lane's landing set with these three on top (`8c99b3e7dcfe`): 22,276 pass, **1 fail**, 2 skipped. The failure is `touchSurvivesScreenshots.test.mjs`. It passes on main, on the landing set and with each of the other two patches alone, and fails with `PATH-WRONG-CHOICE-NO-TICK` alone.
- **Met in the second cut** (`claude/lane-polish-fixes` at `9a641b8c7`): only that browser check differs. Ledger and lint exit 0, `touchSurvivesScreenshots` passes, and the check passes with its 44 checks. I have not run the full suite again; the lane's, on main `0d0883f236ff` with its batches five to seventeen (`fe1fadceb08c`): 22,365 pass, 0 fail, 2 skipped.
- **What was owed on the first cut:** `pathMarkedChoiceJourneys.mjs` line 73 takes a full-page picture on a phone, which takes the phone's touch away for the checks after it. Use `screenshotKeepingTouch` from `tests/browser/support/touchEmulation.mjs`. The program code needs no change. I first wrote TAKE on this patch without having run that test.
- **Not run by me:** first load, a screen reader, a real server.

**Corrected 23 December: the first cut below must not land.** I passed it without reading its workflow file with a YAML parser. File 7 names a step "Sessions per week: each button says its own number". The colon and space make `student-teacher-journeys.yml` unreadable, so none of its browser checks would have run. The polish lane found the fault and mended it in its fourth cut (`claude/lane-polish-fixes` at `2af7145c8`).

- **The fourth cut, this check only:** on main `5083a3cd6aac` all eight sha256 and trees are as printed, ending at `99ec65708efb`; ledger exit 0 at each; after each file every workflow file parses and no job is lost against main. Audit eight has the rest of that cut.
- **Everything else I have audited:** I parsed the workflow files of all 133 trees I hold. The only two that fail are this first cut and the same cut with batch thirteen on top. The next pull requests to land (#964, #925, #926, and #958 with its join) parse and lose no job.
- **From now on** I run this check on every patch that touches `.github/workflows`.

**The landing files for batches five to twelve, first cut** (`slice-patches/landing-five-to-twelve/`): applied in order on `c9734b4b6bbe`, all eight sha256 and trees are as printed, ending at `40ed712c5f5b`, with ledger exit 0 at each. Files 1, 2, 4, 6 and 8 hold exactly the patches I audited, second cuts included; outside `docs/` nothing differs. I did not compare files 3, 5 and 7, which hold patches I did not audit. The lane's full suite on the last tree: 22,273 pass, 0 fail, 2 skipped. The files need new cuts where the lane's README says, once the four pull requests have landed.

## Polish lane, batch twelve (six patches): TAKE all six, with the owner's yes

`claude/lane-polish-fixes` at `57c44f7ef`, and `805b1df9b` for the second cut of `FAILURE-NOTICES-TITLED-ONCE`; `slice-patches/`. Each alone on main `2e9ff54b9`; every sha256 and tree is as the lane printed it.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `QUESTION-ARROWS-IN-SECTION` | `3213d91e5aa6` | `8f6761b50d55` | TAKE |
| `PACING-PREVIEW-IN-WORDS` | `17c1855303f4` | `8e479055d5ed` | TAKE |
| `FAILURE-NOTICES-TITLED-ONCE`, second cut | `40e2513b2fd5` | `da491988ded0` | TAKE |
| the same, first cut | `4fe8d0ac55cc` | `6c5758b3aa32` | void |
| `GRADES-TABLE-FITS` | `050f2a63625b` | `273004cff195` | TAKE |
| `COMBINE-SAME-NUMBER` | `690b15a16819` | `c0c2b2538836` | TAKE |
| `REPAIR-ANSWER-BESIDE-BUTTON` | `cce791e14a73` | `6da18414bb50` | TAKE |

**Second cut of `FAILURE-NOTICES-TITLED-ONCE`: the point below is met.** In the new view only, the inner headings are now level 3 and the inner title is not drawn; the part keeps its name. axe reports nothing on that screen. Today's view keeps its title and levels, and the check fails when I take them away. Ledger and lint exit 0; 85 related tests pass, 0 fail.

**What I asked for on the first cut:** the headings must not skip a level. With the second title gone they go from level 2 to level 4. axe then reports one `heading-order` finding on that screen; with main's headings it reports none. That rule is advice in our own accessibility list, not a WCAG failure, but the patch adds it to a clean screen. The check should hold the order too.

- **Nothing graded or saved changes.** The arrows only stop offering a move that Save already undid. The combine and repair patches change where or how a line is said, not what is sent.
- **Ran:** every product line read; ledger exit 0 on each and on the six joined (`9aecb51448e2` in my scratch copy); lint exit 0; 823 related tests pass, 0 fail; the six browser checks pass.
- **Faults of mine:** six, one in each patch, all caught. A seventh, "provisional pacing" shown on every row, was not caught; the patch keeps that rule as main has it, so nothing is owed.
- **After #928:** five stop at nothing. The first cut of `FAILURE-NOTICES-TITLED-ONCE` stopped at one ledger record.
- **My full suite has passed** on all 26 polish patches I have audited in batches five, six, eight, ten and twelve, joined on `2e9ff54b9` (`b208d25562b8`, ledger exit 0): 22,197 pass, 0 fail, 2 skipped. It holds the first cut of `FAILURE-NOTICES-TITLED-ONCE`; the lane's run on `909b84592e92` holds the second and is still going.
- **Not run by me:** first load, the shared walks, a screen reader, combining two accounts against a real server.

## Polish lane, batch ten (six patches): TAKE all six, with the owner's yes

**The lane's full suite has passed** on batches seven to eleven together, with the second cut of `ATTENDANCE-KEEPS-PLACE` (tree `43d47ba90ebd`, on main `2e9ff54b9`): 22,204 pass, 0 fail, 2 skipped. The student large-text walk passed on batches seven to ten. On batches seven to eleven the teacher-screen sweep, the accessibility check and the teacher large-text walk passed. Forced colours is still running.

`claude/lane-polish-fixes` at `68f5a163b`, and `0218925d5` for the second cut of `ATTENDANCE-KEEPS-PLACE`; `slice-patches/`. Each alone on main `2e9ff54b9`; every sha256 and tree is as the lane printed it.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `ATTENDANCE-KEEPS-PLACE`, second cut | `befb89474e92` | `80880280eb40` | TAKE |
| the same, first cut | `bef0d6a11554` | `5d5b842f56af` | void |
| `ATTENDANCE-BY-LAST-NAME` | `c4bb0c877291` | `0012e706e747` | TAKE |
| `CLASSES-SAID-ONCE` | `dc7913f753a2` | `25f56676766a` | TAKE |
| `CLASS-MEMBERSHIP-IS-TEXT` | `153ea5df0b39` | `d3847a30ea9a` | TAKE |
| `FIND-KEY-FOR-THIS-COMPUTER` | `2063f3c0522a` | `4042fe345f5e` | TAKE |
| `PERIOD-ONCE-IN-CHOICES` | `5de0397ab532` | `8a46c31e2c99` | TAKE |

**Second cut of `ATTENDANCE-KEEPS-PLACE`: both points below are met.** The check now presses three times during a save and expects one mark, and Attendance History fades its buttons. I took out each guard and the fade in turn: the check failed each time. Ledger and lint exit 0; 153 related tests pass, 0 fail.

**What I asked for on the first cut:**

1. **A test for a second press.** The browser used to refuse one while a mark was saving; now one line of ours does. With that line taken out, two more presses saved three marks instead of one, in the live room and in Attendance History, and the lane's check still passed. The patch itself is right: with its line in, both save one mark, as main does.
2. **A sign that the mark is saving, in Attendance History.** Main greys the words while it saves. With the patch nothing changes on the button. The live room still fades to 0.55; the same would do.

- **Nothing graded changes.** The marks saved are the same on each path I ran.
- **Periods:** a class name hides its period only when it already holds it. Administration offers only "Period 1" to "Period 8", so one cannot hide inside another.
- **Ran:** every product line read; ledger exit 0 on each and on the six joined (`aff31699f8ae` in my scratch copy); lint exit 0; 1,413 related tests pass, 0 fail; the six browser checks pass. These joined runs used the first cut. With batches five, six and eight as well: `453f4d90a47f`, ledger exit 0.
- **Faults of mine:** five. Two were caught, both on the period. Two were the missing test above. The last left Attendance History unsorted, and the check passed, because the sample class already comes in last-name order. It does catch the old first-name order, so nothing is owed.
- **After #928:** `ATTENDANCE-BY-LAST-NAME` stops in both attendance files and needs a new cut there. `CLASSES-SAID-ONCE` goes in clean. The other four stop only at ledger records.
- **Not run by me:** the full suite and the shared walks (the lane's, above), first load, the new view, a screen reader, any browser but Chromium.

## Polish lane, batches five and six (ten patches): TAKE all ten, with the owner's yes. Two need a new cut after #928

`claude/lane-polish-fixes` at `fcf79b5ce`, `slice-patches/`. The trees on `e9327740c` are the lane's; I also put each on `2e9ff54b9`.

| Patch | sha256 | On `e9327740c` | On `2e9ff54b9` |
| --- | --- | --- | --- |
| `UPGRADE-SAYS-IT-ONCE` | `c20f2efde84a` | `c84d53f6edd4` | `c75bffb2170d` |
| `NOTICES-ABOVE-THE-BUTTONS` | `524258a3a257` | `6f59f3ae8ae3` | `fb12cb374251` |
| `PUBLISHED-COMES-FIRST` | `5dbab76735c3` | `65aac54ef436` | `dec9b8c8906b` |
| `MATRIX-TOO-FEW` | `900f03616025` | `a9e01e0d0f75` | `8a04f163593b` |
| `HOME-BEFORE-FIRST-CLASS` | `8459e0e5ec7f` | `64164bc48c45` | `5bf6e22a9471` |
| `TOOLS-LIST-STAYS-PUT` | `9021b0ce57ca` | `7b5e2c89e9da` | `fb90fce8bd19` |
| `DEMO-PATH-NAMED` | `5eef9f58acd0` | `17744838c595` | `10f75295ea26` |
| `UPGRADE-NAMES-THE-QUESTION` | `d55d617b1e38` | `8626838e9a42` | `b7c133368009` |
| `ACCOUNTS-TAB-NAMED` | `8683e4d17f6e` | `ad322fab312f` | `a8e186ea38a0` |
| `NO-DATABASE-TEXT` | `99dbf60ede8b` | `68f80f844c85` | `e6a352e25066` |

- **After #901, #925, #926 and #928:** `PUBLISHED-COMES-FIRST` stops in `TeacherWorkspace.jsx` and `HOME-BEFORE-FIRST-CLASS` in `TeacherHome.jsx`. Both need a new cut there, and I will read it. `UPGRADE-SAYS-IT-ONCE`, `NOTICES-ABOVE-THE-BUTTONS` and `MATRIX-TOO-FEW` stop only at a ledger record. The other five go in clean. Of batch eight, only `NewTeacherHome.jsx` (`LEFT-THE-LESSON`) stops in a product file.
- **The two changed tests are fair.** The upgrade test still holds that a failed refresh is never told as a failed save. The demo test now holds the sentence that says the demo runs only in this browser.
- **Nothing graded or saved changes.** `NO-DATABASE-TEXT` is the one a real student meets: a plain sentence in place of the database's own words. `DEMO-PATH-NAMED` touches the student's session screen, but only the demo sends the name it reads.
- **Ran:** every product line read; ledger exit 0 on each and on all ten joined (`398e861a0396` in my scratch copy), lint exit 0 on the ten joined; 2,057 related tests pass, 0 fail; all ten browser checks pass; the large-text walk on the teacher's Home passes. With batch eight's four as well: `b33e5bcefb33`, ledger exit 0.
- **Faults of mine:** six, all caught.
- **Full suite:** passed, the lane's (22,271 pass, 0 fail, 2 skipped, on a tree that also holds other patches) and mine, on all my polish patches joined (above).
- **Not run by me:** first load, a screen reader.

## Polish lane, batch eight (four patches): TAKE all four, with the owner's yes, once the lane's full suite has passed

**The lane's full suite has passed** on batches seven, eight and nine together (tree `d3d7c27cdc2d`): 22,192 pass, 0 fail, 2 skipped. Its shared walks are still running; forced colours passed.

`claude/lane-polish-fixes` at `ae46d04b6`, `slice-patches/`. Each on main `2e9ff54b9`.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `WEEKLY-COUNT-AS-SET` | `cd4a1d7caaa2` | `a6b73b1cfc28` | **TAKE** |
| `LEFT-THE-LESSON` | `21897d53da5c` | `5ab0bc009962` | **TAKE** |
| `ADMIN-ANSWER-IN-SIGHT` | `9221de0f0fc0` | `903e96c1bd9a` | **TAKE** |
| `ONE-COLOUR-MENU` | `043c7e945ad7` | `01784fa64f5f` | **TAKE** |

- **For the owner, weekly count:** this one touches a grade. A class set to 5 or 6 sessions now gets a week, and that week is graded out of 5 or 6. Before, those students could not start one. A week already set does not change, and neither does the server or the grade rule. Students may already read this settings page under today's rules.
- **Weekly count, the case the lane had not tested:** I ran the same planner with the student's settings and with the server's, asking for 6 sessions with 1 to 40 skills open. Both gave the same number every time, also with college readiness or intervention mode on. I used one course and a student with no history.
- **Left the lesson:** visits to one lesson add up without counting a question twice, because each visit counts only its own finished questions.
- **Admin answer:** no message shown in the corner holds a PIN or a password.
- **Raised only:**
  - A student who only tried a question, without getting it right or running out of tries, still reads "Not started" after leaving. The patch's note says "answered nothing", which is not quite that.
  - "No assignment open" is longer than "Not started", so a long name is cut shorter on the laptop ("Oakley G…").
  - By reading: a student's Home still asks for 4 sessions until the student first opens My Math Path that week.
- **Ran:** every hunk read; trees, ledger and lint exit 0 on each. All four joined, `be8a86b02678` in my scratch copy: lint exit 0, 1,587 related tests pass, 0 fail; the four browser checks, the large-text walk on three student pages, and the accessibility run on those and Administration, all exit 0.
- **Faults of mine:** five, all caught (one by the platform test only, not by the browser check).
- **Joining:** each patch adds a line at the same place in `student-teacher-journeys.yml` and `pass3BrowserDriversInCi.test.mjs`; keep every line.
- **Not run by me:** the full suite, first load, a screen reader.

## Three patches from our own accessibility report: TAKE all three, in the cuts named here

`claude/lane-accessibility-fixes` at `0601b641a`, `slice-patches/report-gaps/`.

| Patch | sha256 | On main `e9327740c` | Verdict |
| --- | --- | --- | --- |
| `A11Y-REPORT-GAPS`, second cut | `465365946652` | `e2e560ab5854` | **TAKE**, with the owner's yes |
| `A11Y-CERTIFY-SIGN-IN`, second cut | `c549086bb10b` | `f32a0cac358b` | **TAKE** |
| `A11Y-LESSON-NOTES-PDF-TEXT`, fourth cut | `bd630bf6358f` | `0109c881c310` | **TAKE**, with the owner's yes |
| the same, third cut | `cb65c1e72ae1` | `07c2dc97c269` | void: it fails the platform suite |

- **The fourth PDF cut, and what I missed.** The third cut, which I had passed, fails `outboundServices.test.mjs`: the PDF's title record names `purl.org`, and every outside address in the code must be on a list. The lane's full suite found it; my related tests did not include that file. I reproduced it: 8 pass and 1 fail on the third cut, 9 pass on the fourth. The one change adds `purl.org` to the names that are never contacted, which is right: it is a fixed label in the file. All three together on `2e9ff54b9`: `375a38cb4f9f`; lint exit 0, and ledger exit 0 on the PDF patch.
- **My full suite has passed** on all three together, `375a38cb4f9f`: 22,171 pass, 0 fail, 2 skipped. The lane's own passes too, on `73d1e44c145d`: 22,165 pass, 0 fail, 2 skipped. On main `c9734b4b6` the three give `3ec101158824`, with no full suite on that tree.
- **The cuts before that** added three tests that audit eight asked for, and changed nothing a person meets: only test files differ from `8a124668ba27` and `5e705836ee25`. All three together: `65f6ee1f9c93` on `2e9ff54b9`, `21b8ab38f6ea` on `e9327740c`; ledger and lint exit 0, 34 changed tests pass, both browser checks pass, and two faults of mine were caught by the new tests.
- **The second cuts of sign-in and the PDF** replace `da0a73f7a9cc` and `fafba95c3dce`, and fix both faults below. I read every line that changed. All three together on `2e9ff54b9`: `1ba53f0976e3`; ledger exit 0 on each, lint exit 0; 267 tests around the two new cuts pass, 0 fail, with no page server running. The PDF's browser check passes, `pdffonts` now shows the font as in the file, and accents and an emoji read back whole.
- **Sign-in, what was wrong in the first cut:** `accessibilityCertificationContract.test.mjs` now imports `studentShellLargeText.mjs`. That file is a script: importing it starts a browser and its whole walk. With no page server running the test file dies: 0 pass, 1 fail; on plain main, 26 pass. CI's platform job would go red. It can look fine on a machine where the server on port 5188 is up. Read that file as text, as the other tests that name it do, or let it run only when started directly.
- **Sign-in, what is right:** the six states pass axe and the Tab walk on laptop and phone, and the large-text run.
- **PDF, what was wrong in the first cut:** the hidden text uses a font, `MathMasterText`, that is named but not included; `pdffonts` shows it as not embedded. As I know the PDF standard, this encoding (`Identity-H`) must not be used with a font left out, and Acrobat may warn about a missing font when a teacher or student opens the notes. I have no Acrobat here and did not see the warning. Include a small empty font, as scanning programs do, or have a person open the file in Acrobat first.
- **PDF, what is right:** its browser check passes. Notes with accents, an emoji, an empty formula and broken formulas are all made without an error, and pypdf reads them in strict mode.
- **PDF, raised only:** the file always says its language is English, so Spanish notes would be read with an English voice.
- **Report gaps:** every hunk read. Nothing saved, sent or graded changes. The area model names in words only the cells already edged in red. The three browser cases pass.
- **Ran on the first cuts:** trees, all three together `33ce40e2d62c` on `2e9ff54b9`, ledger on each, lint; 1,195 related tests pass, and the 1 failure is the one above.
- **Faults of mine:** five, all caught.
- **After the four pull requests:** the first two go in clean. Report gaps stops at the accessibility workflow and two ledger records; keep both sides.
- **Not run by me:** first load, a screen reader.

## Older, replaced by the section on `c9734b4b6bbe` above. The landing order on main `2e9ff54b9`: #901, #925, #926 and #928 TAKE, in that order, once CI's full run passes on each

I built the whole stack myself, main into each pull request and then landed, in the integrator's order. #929, now on main, brings five files and merges cleanly everywhere.

| Landed so far | Tree | Git stops at | Ledger |
| --- | --- | --- | --- |
| #901 | `b41ea6b087eb` | the record of `App.jsx` | exit 0 |
| then #925 | `3966c590e1eb` | three records, `student-teacher-journeys.yml` | exit 0 |
| then #926, with the lane's roster fix | `c1f607676c97` | five records, the workflow, `fixture.js` | exit 0 |
| then #928, with its fix, the join, the held-Recovery fix and the plain-district walk | `76d9eea9c6ac` | five records | **exit 1 as merged**, 0 once three records are written again |

- **No product file stops git** for #901, #925 and #926. **#928 depends on how it is merged.** I started from the join made for #926, and nothing stopped. Merging main into #928 the plain way, the lane met three stops in `TeacherWorkspace.jsx`: take main's lines, and change only `selectTeacherTab` to `openTeacherTab`.
- **The roster fix must go in with #926**, because #901 is in first.
- **#928's records, now written by the lane:** `TeacherWorkspace.jsx.json`, sha256 `6f66d9f7bcd6`. The tree is then **`7b0b29e1d829`**: ledger exit 0, none gone, none without a box. It differs from mine only in that one ledger file; without it both trees are `262b702ef716`. So my runs on mine count for it.
- **Ran on the third and fourth trees:** lint, build exit 0; the changed platform tests, 290 and 301 pass, 0 fail.
- **Ran on #925 after #901, on the main before:** 5,973 related tests pass, 0 fail, and ten browser journeys pass.
- **The lane made the first three on its own:** the same trees, `b41ea6b087eb`, `3966c590e1eb` and `c1f607676c97`.
- **Browser journeys, on the main before** (#929 changes one server file and nothing on a screen): on #925 after #901, twelve journeys and the accessibility check of seven teacher screens pass; on #926 alone, seven pass, among them the new view against the usual one and the district with every option off.
- **Why CI's run is a condition:** my own full suites on the third and fourth trees are still running. And `secureExamNavigation` on #925 stops here on two checks, on plain main too, because this browser cannot be resized in full screen. CI can.
- **#926 goes in only with the roster fix** (`after-901/new-home-roster-fix.diff`), and its new-view changes need the owner's yes, as before.
- **Browser journeys on the fourth tree:** eight, all exit 0 (parity, plain district, colleague's class, full student record, held Recovery, student name, the main journeys, case review). **#928: TAKE**, last of the four, with its fix `caef2a3e43ea`, the held-Recovery fix `edf04e354ca5`, the plain-district walk `2799cb745783` and the record above, when the merge gives tree `7b0b29e1d829`. My full suite on that code (all of it but the one ledger file): 22,222 pass, 0 fail, 2 skipped. On #901, #925 and #926 alone (tree `c1f607676c97`) the full suite gives the same: 22,222 pass, 0 fail, 2 skipped. The counts match because #928 adds no platform test; it edits one.

## Six polish patches read as unaudited: TAKE all six

The integrator has no page by audit one either, so I read these from the start. The owner has said yes to groups 1, 2 and 4, which hold them.

| Patch | sha256 | On main `5f52032a5` | On main `2e9ff54b9` | Verdict |
| --- | --- | --- | --- | --- |
| `TEKS-ROW-4-BOTH` | `3b7352689032` | `d62a3ed851c5` | `3bbd234374e6` | **TAKE** |
| `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO` | `2224b5674932` | `862fd33d73df` | `45609a4d0cb4` | **TAKE** |
| `STUDENTS-LIST-READS-CLEAR` | `88a3fce2bf8c` | `d708fe3a0d3f` | `e92b122ebe9a` | **TAKE** |
| `SECURE-EXAMS-BUTTONS` | `7dee2ee6295e` | `743e00d6980f` | `6ccf820df227` | **TAKE**, but it must be cut again after finding 57 |
| `RESPONSE-HISTORY-TIMES` | `991bfbd534cf` | `60377409757b` | `11dc6483ab86` | **TAKE** |
| `ACTION-CENTER-TABLE` | `5cc2b7d3df14` | `d056954032c8` | `1322d92ca91f` | **TAKE** |

- **`ACTION-CENTER-TABLE`** came last and I ran it alone: ledger and lint exit 0, 217 related tests pass, three faults of mine all caught. It changes spacing, borders and list styles only. I had already looked at it on screen in the landing set. The counts below are for the other five.
- **Every hunk read.** No call to the server, no write, no export, no score and no student screen changes. Each button does what it did.
- **Ran:** each patch's ledger on today's main, exit 0. All five together: ledger, lint, build exit 0; their tests and every test that names these screens, 337 pass, 0 fail.
- **Looked at** Students, TEKS & Mastery and Secure Exams at laptop size, light and dark, and at phone size: no sideways scroll, no errors, no bare browser button left. In the monitor, Submit stands apart in red.
- **Faults of mine:** seven, five caught. Not caught: Pause wired to Submit (older code, which no patch here changes), and TEKS Pathway starting on another course's standard (the rule is tested, its use on the screen is not). Neither is owed.
- **Not run by me:** the full suite on the five (the lane reports 22,125 pass, 0 fail, on an older main, with `ACTION-CENTER-TABLE` and `TEKS-ROW-4-BOTH` among its seven), first load, and the response history on screen.
- **Raised only:** a class working on another course's standards now opens on "0 question records" until the teacher presses that course. In the test school the Algebra II class does exactly this.
- **After the four pull requests:** the first three stop at one ledger record each, the fifth at nothing. `SECURE-EXAMS-BUTTONS` stops in `ProctorLiveMonitor.jsx` once 57 is in.

## Landing set of the polish fixes lane (eight files): file 04 DO NOT TAKE; the other seven equal their patches

**A fault found by the lane, which I repeated.** `no-skip-link-on-paper` (`987266f006db`, in file 04) hides the "Skip to main content" link 600 px to the left instead of above the page. The large-text walk, which CI runs, then fails: on the student's Home alone, exit 1 with the patch and exit 0 on plain main. Audit three took that patch; I had only checked that file 04 equals its patches. The lane will add one print rule instead and cut file 04 again. A full platform suite does not run this walk, so the new set needs `studentShellLargeText.mjs` as well.

What follows was written before that.

`claude/lane-polish-fixes` at `1c4b0fd3c`, `slice-patches/landing/`, on main `e9327740c` with #937 (tree `a22517f78a15`). My question here was only whether each file is what the other audits took. I did not audit the 36 patches again.

- **Checksums and trees:** all eight files match, and each gives the lane's tree in order, ending at `f412fa9b2ff1`.
- **Each file equals its patches.** I found all 36 by checksum on their own lanes' branches, put each group together again myself, and compared. Outside the ledger records, seven files are the same. File 04 differs in one place, the line below.
- **The line joined by hand is right** (`TeacherActionCenter.jsx`). It has the new spacing, the lesson's name and the new empty words. On screen at 1366 light and 390 dark: three rows, each with its lesson, no sideways scroll, no errors.
- **Rows 12 and 340** differ from the audited cuts `1aeaba4d5d9b` and `3876bcf5b039` only in one ledger file each.
- **File 05:** the workflow and `pass3BrowserDriversInCi.test.mjs` hold both sides.
- **Whose verdicts:** 30 of the 36 trace to the pages of audits two, three and eight, counting the two re-cuts. The other six (`3b7352689032`, `2224b5674932`, `88a3fce2bf8c`, `7dee2ee6295e`, `991bfbd534cf`, `5cc2b7d3df14`; I first missed the last, which audit three used only as a base) rest on the lane's record that audit one took them; I found no page by audit one. Of the first five, four are unchanged since that commit; `991bfbd534cf` gained two test lines after it, which audit one had asked for.
- **Ran on the last tree:** ledger, lint exit 0; the 49 changed platform test files with the teacher guide, functions and manifest tests, 379 pass, 0 fail; `actionCenterReopenJourneys` and `gradebookTableJourneys` pass.
- **Not checked by me:** the full suite (the lane's is running), the first-load figures, #937 itself, and the contents of file 08, which are audit eight's.

**What this set does to patches still waiting:**

| Waiting | Stops at, outside the ledger |
| --- | --- |
| #926 | `TeacherAnalyticsDashboard.jsx` |
| #928 joined with #926 | the same, `gradebookTabView.jsx`, `LessonPreflightModal.jsx` |
| Finding 57 (proctor Submit asks first) | `ProctorLiveMonitor.jsx`: file 04 moves the same button, so 57 must be cut again |
| #925 | the workflow and two test files |
| #901, the six polish patches | nothing |
| Findings 56 and 58, the commercial guides | nothing, and no ledger record either |

**Settled since:** #901, #925, #926 and #928 land before this set, and finding 57 before file 04, which the lane then cuts again. The six patches without a page now have my verdict, above.

## Three teacher faults from the first-hour review (grades 6 to 8 tools lane): TAKE all three

| Finding | sha256 | On main `5f52032a5` | Merged into main `e9327740c` | Verdict |
| --- | --- | --- | --- | --- |
| 57, "Submit" on the proctor monitor asks first | `a80467e34cf6` | `308229e09c71` | `8e91a3daa3a5` | **TAKE**, with the owner's yes to the words |
| 56, "+ Points" names the student in the new view | `f7b096d60c7b` | `38cb3e6e941e` | `aecf707527fa` | **TAKE** |
| 58, emptying the TEAMS section asks before unlinking | `ae8a848b577c` | `bbe52bb9f58d` | `9fc09d74bfcc` | **TAKE**, with the owner's yes to the words |

57 and 58 change the usual view too: one more question before something is ended or unlinked. The words are on the lane's page, `docs/handoffs/lanes/grades-6-8-tools.md`. 56 changes only the new teacher view.

- **What the code does:** each question comes before the same call as before. Submit, unlinking and giving points send what they always sent; the student's name stays on the screen.
- **57 tells the truth about results.** I asked the server code for a practice test, a held practice test and a course Test: each sends the monitor what the sentence depends on, and the sentence matches the server's own release rule.
- **Ran on each:** sha256, tree, ledger, lint, build, exit 0; first load 0 bytes more; the lane's browser walk. I looked at the pictures at laptop and phone size: the windows fit.
- **`secureResults` runs cleanly here** with 57 in: 350 pass, 0 fail. The lane's 40 findings were its machine.
- **Faults of mine:** six; four caught by unit tests. Not caught, not owed: the server no longer sending the release setting, and 58 naming what was typed instead of what is linked (no unit test sees it; the walk checks that sentence, but I did not run it on this fault).
- **Full suite:** the lane's own on each, 0 fail. Mine is queued on all three together with #926.

**When they meet the other pull requests:**

- **With #926:** 56 and 58 each stop at one ledger record; keep both sides. All three in, tree `8a33119dfad5`: ledger and lint exit 0, 935 related tests pass.
- **With #925:** 57 stops in `student-teacher-journeys.yml`, 56 in `studentNameJourneys.mjs`. Keep both sides, but #925 and 56 both call their new journey **N5**. Whichever lands second becomes N6.

**Raised only:** a class linked to two TEAMS sections can still lose one without a question, if the teacher deletes just that one and saves.

## Plain-district walk, for the join of #928 with #926: TAKE

| Patch | sha256 | Goes on | Tree | Verdict |
| --- | --- | --- | --- | --- |
| A11Y-GROUP-1-PLAIN-WALK-ON-926 | `2799cb745783` | the join with the held-Recovery patch, `5b1f6b4fe1fd` | `c181d17d2ffa` | **TAKE**, in the finished merge |

A change to one browser check, no product code. #928 keeps the last screen on the page while the next one opens. The old walk read the last screen's words as the new screen's.

- **The old walk passed when it should not.** I made Path Simulator never arrive: the old walk said 72 screens, no findings. The new one reports "never opened" in all three walks.
- **The old walk failed when it should not.** In one run on this busy machine it called Live Challenge "blank" twice, as the lane saw. In another it passed.
- **The new walk:** three clean runs under load, and one with Path Simulator slowed by 3 seconds; 72 screens and no findings each time, with its own 12-second limit.
- **Ran:** sha256, tree, lint exit 0. The full suite was not run again: no platform test reads this file.
- **#928 with its fix alone:** the lane reports its full suite, 22,107 pass, 0 fail, 2 skipped.

## #901, #925 and #926 on main `e9327740c`: replaced by the landing order above

I made every merge again from the real heads (#901 `42522b455`, #925 `9daec8848`, #926 `f22aa60c6`).

| Merge | My tree | Same as the lane's | Ledger | Lint, build |
| --- | --- | --- | --- | --- |
| main into #901 | `3d2ae7830b55` | yes | exit 0 | exit 0 |
| main into #925 | `a4c395506f23` | yes | exit 0 | exit 0 |
| main into #926 | `4d15bdab9091` | yes | exit 0 | exit 0 |
| #901 lands, then into #925 | `dece82eb19a5` | yes | exit 0 | exit 0 |
| #925 lands, then into #901 | `b13f35dab93d` | yes | exit 0 | not run; the product code is the same as the row above |

- **`src/App.jsx`** is the only product file changed by main and by #901 or #925. I read all three sets of changes; none touches another's lines.
- The last two trees differ only in the order of two steps in `student-teacher-journeys.yml`.
- **Related tests, 0 fail on each:** #901 4,104, #925 5,446, #926 2,396, #925 after #901 5,973.

## Commercial guides (COMMERCIAL-GUIDES), second cut: TAKE

| Cut | sha256 | On main | Tree | Verdict |
| --- | --- | --- | --- | --- |
| Second | `5f588e4008d5` | `e9327740c` | `53448357e2c6` | **TAKE**. My full suite: 22,171 pass, 0 fail, 2 skipped |
| First | `41e15537b87a` | `e9327740c` | `c6065c28adcc` | Take with changes; replaced |

A rubric map, a leader guide, a family page in English and Spanish, five pictures and one test. No product code. All four pages are marked as drafts, not published. I read every sentence of the first cut against the code, and every changed line of the second.

**What I asked for, all done:**

1. Leader guide, day 4, said unanswered questions "are not counted as wrong" beside a picture where 1 of 6 answered shows as 17%. It now says Overall counts them as zero so far.
2. The family page's list of what is kept left out conduct notes, absence dates, family contacts, scratch work and time spent. Both languages now name them.
3. The pages disagreed about who runs MathMaster. Both now say "the MathMaster administrator account".
4. "Changes it makes are logged" was too wide. It now says some are and some are not.
5. Leaders were told to ask a teacher for a student's Grades page, which I found no way for a teacher to open. Now only the student is asked.
6. The test failed on the six polish patches together. It now passes 14 of 14 there. (The patch behind it is number 7, which moves the menu's names; I first wrote 20, which was my mistake.)

**For the owner, before anyone is given a page:** the words for who runs MathMaster, and how much the family page lists as kept. Both are on `guides-sentences-for-the-owner.md`.

- **Ran on the second cut:** sha256 and tree; ledger and lint exit 0; the new test 14 of 14, also on #926 joined with #928, and on #926 with the teacher guides.
- **Faults of mine:** nine; seven caught, among them three the first cut missed. Two not caught, not owed: a teacher allowed to create accounts (the existing role test catches it), and a word taken out of the Spanish list only, which a fluent reader has to catch.
- **Privacy:** no real person, school, district, email or phone number in the new files. The pictures show only the demo school's invented people.
- **Order:** when the STAAR wording patch lands, this test fails on M17 and L9 by design. Whoever merges second must change the two sentences in the same merge.
- **Not checked:** state documents, whether the Spanish reads well, the standards counts of 10 December, and an administrator sign-in. Build not run: nothing it reads changes.

## Teacher guides (TG-B2: help button, panel, search), cut again two ways: TAKE one of them

| Cut | sha256 | Before | After | Verdict |
| --- | --- | --- | --- | --- |
| On main `44403d0d1` | `e348c3dc6d78` | main | `faef64a80b63` | **TAKE**, if it goes in before #926 |
| On main with #926 | `e333b287e51a` | `fa9e13d4a546` | `66a308ab6c7a` | **TAKE**, if it goes in after #926 |

Use one, not both. Both change exactly the same lines of product code. The switch stays off, so nobody sees anything yet; turning it on is a separate decision.

- **Switch off:** with the same build stamp, 0 of 784 built files differ on main and 0 of 788 with #926.
- **Ran on both:** ledger, lint, build, exit 0; every teacher and guide platform test, 956 and 994 pass, 0 fail; with the switch on, the panel's browser check (1366 and 390 px, light and dark, by keyboard) and the walk of all 10 guides in both views.
- **Privacy:** the search runs in the browser. I read it: nothing typed is sent or stored.
- **Faults of mine:** guides fetched too early, the keyboard lost on closing, help covering the screen, and typed words stored: each caught. One gap, not owed: words stored under one name and then overwritten are missed, because the check looks only at the end.
- **The guide walk sometimes fails on a busy machine**, with #926 and on main alike: "DOL reopened" stays on screen about 5 seconds and the walk can start looking after it has gone. The DOL did reopen. Not owed; CI does not run it.
- **Not run:** the full platform suite on either cut.

## #926 on main `44403d0d1`

I rebuilt every row of the lane's list and each tree is the same: main into #926 `fa9e13d4a546`; after #923 `d993ebc0226a`; after #925 `3bc2f01c4f12`; after #901 and #923, with the roster fix, `fa09dba1dff9`. After #901 alone was not finished with the fix here; audit seven has that one. The lane is running the full suite on the first. The roster fix is needed whenever #901 is in: without it the new Home stops naming a student who is on no class roster.

## #928 with its fix, and joined with #926: TAKE, with the corrected test

| What | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| #928 as it stood (`14ba2d47c`) | | | **DO NOT TAKE alone.** In the new view, Weekly Path and Pacing never opened |
| The fix, third cut, on #928 | `caef2a3e43ea` | `fa9939dbbca8` | **TAKE** |
| The held-Recovery journey, corrected | `edf04e354ca5` | `31d9ddd3e21a` on the fix | **TAKE, together with the fix** |
| The join on #926 (`f22aa60c6`) | `c272fbcd840d` | `4d9b05fb27a0`; with the corrected journey `5b1f6b4fe1fd` | **TAKE** as the way to join them |

- **The fault:** the raised hand's effect ran for ever while a teacher's screen was opening, so the screen never came. It now gets one lasting empty object. Students keep what they had.
- **The test:** `recoveryHoldJourneys.mjs` counts the gradebook's columns, and #928 made the student's name a row header, so it read one column too far. The grades on screen were right. CI runs it, so #928 would have gone red.
- **Full platform suite on the join:** 22,148 pass, 0 fail, 2 skipped.
- **Browser, on the join:** accessibility cases 24 of 24; parity at four sizes, light and dark, 185 pass with 7 findings, all the size limits already in the polish notes; menus, landmarks, plain walk and widths; seven teacher journeys; held Recovery at 1366 and 390, 298 checks. The product code is the same in both join trees.
- **Not run by me:** the full suite on #928 with the fix alone; the lane is running it.
- When #926 lands, the join is made again on that main and I look at it again.

## #901 and #923 on main `44403d0d1`: the merges can be made this way

| Merge | Tree | Verdict |
| --- | --- | --- |
| main into #923 (`bac61c04a`) | `327233e9ddee`, now the pull request's own head `978199603` | **TAKE** |
| main into #901 (`b73bf72a2`) | `7765751fef71` | **TAKE** |
| the second one, after the first has landed, either order | `114e95b8b7b4` | **TAKE** |

All rebuilt by me. Ledger, lint, build and first load exit 0 on each. On the two together, #901's journeys C1 to C12 and #923's three pass. **Full platform suite on the two together** (`114e95b8b7b4`): 22,186 pass, 0 fail, 2 skipped. Not run: the full suite on either one alone.
If git's order of the three import lines differs, the tree is `665a0933f989` instead; that is only the order of the lines.

## #926 with #918, #923 and #925, and #901 with #923: the merges can be made this way

These are verdicts on how the merges are made, not full audits of those pull requests. They are rehearsals: when one lands, make the merge again on that exact main.

| Merge | Tree on main `5f52032a5` | Verdict |
| --- | --- | --- |
| #926 after #918 (`ca3c72083`) | `a10d3dc73db5` | **TAKE** |
| #926 after #923 (`bac61c04a`) | `8a4ce08cdaa6` | **TAKE** |
| #926 after #925 (`9daec8848`) | `53b87f8ed84b` | **TAKE.** The lane's tree differs because #925 moved by one commit |
| #901 with #923 | `a2bb28ff85d4`, either order | **TAKE.** Audit seven ran the full suite: 22,154 tests, 0 failed, 2 skipped |

- **Rebuilt by me.** The files git stops at read exactly as in the lane's diffs, and no line that either side added is lost.
- **Ran on each #926 merge:** ledger, lint, build, all exit 0; the platform tests either side changes, 112, 205 and 274 pass, 0 fail; the new view's parity journeys at 1366 and 390 px, light, 48 pass, 0 findings.
- **#923's own journeys** (moving explanations, planes, classwork notes) pass on the merge.
- **#925's own journeys** pass on the merge, eight of them, with the main teacher journeys and the plain walk of 72 screens. "Open full student record" opens the record in both views.
- **Not run:** the full platform suite on the three #926 merges; dark, 834 and 768 px.
- Main has since moved to `06dfdc163`. All of these still merge there without a conflict; nothing was run on it.
- #926 with #901 is audit seven's.

## Accessibility: "Assign to class" and the keyboard (patch W)

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| W | `d06748929048` | `dc606cab3940`, on the join `4d9b05fb27a0` | **void on main `c9734b4b6`: #922 changed the same screen. The new cut is above.** It was TAKE, with the owner's yes: it changes the usual view |

Opening a lesson's dates and classes from the Library now takes the keyboard there, and Cancel brings it back beside the lesson. When it is opened from a lesson's own menu, the keyboard stays with that menu's button.

- **For the owner:** on a phone, Cancel after opening from the lesson's own menu scrolls the page back up to the lesson, about 570 px. The page did not move before. The lane's notes say so.
- **Ran on this cut:** both views, by keyboard and by mouse, at 1366 and 390 px, light and dark; ledger, lint, build, first load, all exit 0. The accessibility cases passed 24 of 24 on the cut before this one; the lane says W's code is the same.
- **Faults of mine on the first cut:** "never moves the keyboard" and "never gives it back" were caught. Three about the lesson's own menu were not, so I asked for a case; the lane added two and reports all three now turn red. I did not repeat that.
- **Not run:** the full platform suite with W.

## P12 to P25 and the new default flip (`683f08743`): the whole stack can go in; the flip stays held

**The full platform suite passed on P24:** 22,131 tests, 22,129 pass, 0 fail, 2 skipped, exit 0. "TAKE" means nothing is owed and nothing I ran found a fault in the patch as it stands at P24.
Take P1 to P24 together, in order, then X1. P25 can follow or wait: nothing before it needs it. Stopping part way leaves known faults: P7 needs P13, P18 and P20 need P21, and **P16 to P22 fail a platform test without P23**.

| Patch | sha256 | Tree on main `4d3a1e29f` | Verdict |
| --- | --- | --- | --- |
| P1 to P11 | below | P11: `a924d8310b78` | **TAKE.** What P2, P3, P7 and P8 owed is settled by P13, P19 and P21 |
| P12 no TEAMS words | `e202a76b62a2` | `be59b3e6a046` | **TAKE** |
| P13 both sections | `d1827f060f8c` | `74a1ad71dd53` | **TAKE** |
| P14 Home fetch | `90d838730b34` | `c244441980a8` | **TAKE** |
| P15 CI journeys | `b192eaf693ee` | `d7dbb0002058` | **TAKE** |
| P16 first hour | `704bcdd94847` | `cb72f8b68531` | **TAKE, only with P23** |
| P17 no classes | `65291dc2b851` | `2b9dd5e4778d` | **TAKE** |
| P18 Math Tools | `07973e339358` | `eb9dba0d8001` | **TAKE, only with P21** |
| P19 owed items | `dd2da31ecff6` | `e755641aec5e` | **TAKE** |
| P20 titles | `8ab53b9bc67a` | `0e8dae499f9a` | **TAKE, only with P21** |
| P21 switch | `82a0b7767fd8` | `e13d28d3662d` | **TAKE** |
| P22 TEKS in the lesson review | `5ea6c3d5f575` | not alone, see below | **TAKE** |
| P23 less motion | `96758682e8f0` | `106005001ccb` | **TAKE** |
| P24 no-class words | `8cb4e06a3333` | `8f90336eda7a` | **TAKE** |
| P25 no vendor names | `9b26066bc07f` | `cfd0ad52b4d9` | **TAKE.** The owner's yes is recorded |
| T1 upright iPad | `a47601c9bcbe` | `689f47591a89`, alone | **TAKE.** After P1, leave out its `teacherNext.css.json` and cut that ledger file again |
| X1 extension words | `4cc822a9ca43` | `cfd86ce8367c`, alone | **TAKE** |
| Default flip | `e9d8ad4cb8ae` | `c732cc680b91`, after P25 | **HELD.** The owner's answer is not yet (Q213) |

Every sha256 matches the lane's list. On the lane's own base the trees from P21 on match its notes.
P16 to P20 change what a teacher in the new view sees. Q213 says such patches may go in, that the new view is not the default yet, and that the merge is still asked by number.

- **Correction: I first wrote "take P1 to P21".** That stack fails one platform test: "Opening…" (P16) is an animation with no rule for people who ask for less motion. The lane's full suite found it; I had missed it when reading P16. P21 fails the test, main passes it, and P23 passes it.
- **P22 and main touch the same ledger file**, `LessonPreflightModal.jsx.json`. The code applies by itself. I kept both sides' records, four and four, and the ledger check passes; the P23 tree above is with that.
- **P22** lists the TEKS stored on each question in the lesson review, in the new view only. The journey passed at 1366, 834 and 390, light and dark, and checks that Classic shows neither. At 768 the journey itself fails: the review goes to one step at a time at 820 px, the journey expects 600. With that number changed it passes. Not owed: CI does not run that size.
- **On newer mains.** `32a5b9bb4` with P1 to P24, T1 and X1 together: full platform suite passed, 22,140 pass, 0 fail, 2 skipped.
  `3c11bfcef`, with P25 as well: one more ledger file conflicts, `LiveClassMonitor.jsx.json`; keep both sides' records (two and one). The code merges by itself. Lint, build, first load and 147 related tests pass there. The ledger check still asks for T1's three records, as expected until they are cut again. Full platform suite passed there: 22,145 pass, 0 fail, 2 skipped. Browser journeys there: parity at four sizes, light and dark, 184 passed, 8 findings, all known and only at the two upright-iPad sizes (gradebook rows 81 px; Home 2.08 screens at 768; the TEKS journey's own step at 768). A district without TEAMS: 72 screens, 0 findings. Tablet widths: 0 findings. Seven of the existing teacher journey files: all exit 0.
  Main has since moved to `870b3d781`; its three merges share no file with the stack. Nothing was run there.
- **P25 changes the usual view, on purpose.** Five sentences stop naming TEAMS or Google Classroom, for every teacher in both views: two in Student Access, one each in Math Tools, Path Simulator and the Practice Pass limit. The owner agreed: Q213 in `docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`, 2026-12-22.
  Against P24, 21 of 24 classic screens at 1366 light are identical and the other three differ in those sentences only; the Practice Pass sentence was checked by reading. The walk through a district without TEAMS no longer has its list of allowed sentences, so it is stricter: 72 screens, 0 findings. District ID journeys pass; 1,321 related tests pass; ledger, lint, build and first load exit 0. First load, P24 to P25, as written and as sent, file names normalised: sign-in 0 and +1 byte, student home 0 and +1, teacher home -8 and 0. One byte is the measure's own noise; the lane has 0, 0 and -2 as sent. The parity journeys ran with P25 on main, below.
- **P24** stops the one-class and TEAMS screens saying that no class exists when the list could not be read. New view only. It also adds four of the tests suggested here; I planted those four faults and each is red.
- **Found and fixed in P21.** After switching views with a screen open, Classic kept the new titles, and its Math Tools opened no tool. On P21 I switched on the same screens again: Conduct and Tests are right both ways, and Classic's Math Tools opens a tool.
- **A teacher who has not opted in.** P21 against main at 834 light, P20 at 1366 light and 390 dark, 24 classic screens each. Same words and layout on all. Grade Export and Mastery differ by a few faint pixels at the edge of letters (111 and 11 at 1366). Two invisible labels from P10 differ in the page's code. Read counts differed once on one screen; main against itself does that too.
- **First load:** sign-in 133.7 KB and student home 691.0 KB, unchanged; teacher home 802.0 KB, 802.1 before.
- **Upright iPad, raised, not owed:** gradebook rows are 81 px high at 768 and 834. In class, Home is 2.26 and 2.06 screens tall; with T1, 2.08 at 768 and within two at 834.
- **The plain-district walk allows 12 seconds for a page.** On a server just started, on a busy machine, its first page took longer and it stopped with nothing walked; warm, it passed. In CI it runs second, on a warm server. Raised only.
- **Tests suggested, not owed.** The code is right; nothing I ran notices if it breaks: Classic given the new routes list (P6); "replaced by a newer one" lost (P4); the questions list staying shut when questions cannot be read (P14).

### If the new view becomes the default (as re-cut)

- **Home costs more to download:** from the production build of the earlier cut (same product lines), the teacher's own files as sent are 113,580 bytes in Classic and 130,714 in the new view, **17,134 more**. The lane measured 17,468 and says its target is not met. P14 took 27,440 off.
- **Reads, 7 classes:** the same live lists; 619 reads against 613; 7 TEAMS sync calls Classic does not make. The classic Home is no longer fetched.
- **Ways back:** Classic view in the account menu, kept after a reload, passed at 1366, 834 and 390, light and dark. Three faults planted in the saved choice, all red. Who changes is as listed further down.

### What ran on this round

- Ledger, lint, build, first load: exit 0 on P12 to P24 and every cut of the flip.
- **P24, laptop and phone, light and dark: all the parity journeys, 96 passed, 0 findings.** A district without TEAMS: 72 screens, 0 findings.
- Parity journeys on P21, four sizes, light and dark: 160 passed, 8 findings, all the two upright-iPad ones above. With T1 at 834 and 768: 78 passed, 6 findings, the same two.
- A district without TEAMS on P21: 72 screens, 0 findings. Tablet widths with T1: 13 widths, 0 findings.
- Keyboard only on P21 with T1: 1366 light, 834 light, 390 dark: exit 0.
- The 29 existing teacher journey files, at P11: all exit 0. Not repeated on P21.
- Planted faults: the five attendance ones that passed before are red. P21: four view-switch faults red in its journey, the exported-lesson one red in its unit test.
- P23: the new view, review and reduced-motion tests, 442 of 442; the journeys for P16, P21 and P22 again at four sizes, 22 passed and the two 768 ones above. Five faults planted in P22 and P23, all red.
- **Full platform suite:** passed on P24, counts above. The two skipped are server tests that skip themselves here. The lane reports the same on the flip, which contains P24: 22,118 tests, 0 fail, 2 skipped. My P21 and P23 runs were stopped by me, for the next patch, after 7,551 and 2,891 passes; the P21 one had not reached the failing test. The lane reports its own complete run on P20: 22,113 tests, 2 skipped, and one failure, the one P23 fixes. My P7 run was stopped by a time limit after 21,907 passes and no failure, and my P20 run was stopped by me, for P21, after 3,965. Audit seven reports a complete run of P1 to P7 with X1 and the student patches: 18 failures, none from the teacher patches.
- **Not run:** a comparison of writes for the return check-in, Keep, Shorten, routes and Library (read only: the same functions as Classic); the accessibility sweep, which the lane reports clean on P23 and not run on P24.

## The new teacher view (`claude/lane-teacher-view-standard` at `f0c07e00f`): first round, kept as the record

What P2, P3, P7 and P8 owed here is settled in the round above.

**The full platform suite has not finished on any of these.** "TAKE" below means nothing is owed and nothing I ran failed; merge once a full suite passes.

| Patch | sha256 | Tree on main `53cb8403c` | Verdict | Owed |
| --- | --- | --- | --- | --- |
| T1 upright iPad | `a47601c9bcbe` | `34346d6059e0`, alone | **TAKE, first** | Nothing. P1's ledger file must be cut again after it |
| P1 parity | `2c9b3127d91c` | `3f636b9a35ee`, alone | **TAKE** | Nothing |
| P2 attendance | `985579f57ff2` | `d4c54330ab59` | **TAKE WITH CHANGES** | Tests for what it saves (below) |
| P3 class settings | `2a1d9598e716` | `edc068cff991` | **TAKE WITH CHANGES** | Four settings are missing from "every" setting |
| P4 plan | `13cd8edbd0d5` | `843601f6218c` | **TAKE** after P3 | Nothing |
| P5 phone | `67065f9c32b2` | `46c3ea4bdb58` | **TAKE** after P4 | Nothing |
| P6 routes | `720f5599dbef` | `e2c9e64a280c` | **TAKE** after P5 | Nothing |
| P7 files | `18b28be85371` | `94824114717d` | **TAKE WITH CHANGES** | Can say "In TEAMS" when some students' grades have no place there |
| P8 held Recoveries | `cf16d3cd6a75` | `fcdda0d71c4f` | **TAKE WITH CHANGES** | Home says "Nothing waiting" while one waits |
| P9 who and why | `9ebf810a838a` | `e20a8e56710b` | **TAKE** after P8 | Nothing |
| P10 tidy | `c2877c9b56d4` | `a62d6696ce8b` | **TAKE** after P9 | Nothing |
| P11 full load (test data) | `d486c94a7c27` | `d886ba271a76` | **TAKE** after P10 | Nothing |
| X1 extension words | `4cc822a9ca43` | `37dd81c44942`, alone | **TAKE** | Nothing |
| Default flip | `69f0786f8bd2` | `6374071ed88a`, after P11 | **HELD** | The owner's yes; not before T1 and the Home fetch patch are in |

Every sha256 matches the lane's list. On the lane's own base `c874fbe1d` every tree matches its README. P1 to P11 and the flip are one stack.

- **Owed, P2: tests.** I made each of these wrong on purpose, and both the unit tests and the attendance journey still passed: a mark for a past day saved under today; "Shorten it" keeping the extension; "Not excused" saved as excused; "Checked in" saved as dismissed; the typed reason thrown away.
  The code is right today. These decide who gets extra time, so they need holding. A silent failed save and a lost earlier mark did go red.
- **Suggested, P2:** a reason typed before pressing Absent and then Excused is saved with the Absent, and the Excused that counts has none.
- **Owed, P3:** the list says it is every per-class setting. Missing: what a used Practice Pass gives in TEAMS, automatic weekly publishing to Google Classroom, which lessons the sync sends, and the long-game notices switch. Add them or do not say "every".
- **Owed, P7:** a class can be linked to two TEAMS sections. If the lesson exists in only one, or in one since unlinked, the lesson leaves "To export" and says "In TEAMS", so the other section's students are missed. I ran the rule on that case and it answers yes. It must hold for every linked section with a grade, with a test.
  Also from the code: what it reads is written when the TEAMS assignment is made, which is before any grade is in it. "In TEAMS" can be early.
- **Owed, P7: two test gaps.** A lesson already exported being relabelled stays green everywhere. The `files` journey can read its first count before the list is ready: it failed twice that way ("25 of 0 to export") with the screen correct, and passed on repeats. Fix that before it is a CI job.
- **Owed, P8:** with one Recovery held, To review lists it and Home's Grading card says "Nothing waiting". Seen in the browser. The card is meant to count what that screen shows.
- **T1 does what it says.** On main, every screen from 761 to 860 px wide starts 558 px down, and up to 1180 px some tabs are out of sight: 95 findings at 13 widths. With T1: none. The jump to a heading clears the taller bar (93 px, 116 allowed).
- **A teacher who has not opted in sees no change.** All 24 classic screens, main against patch, same pixels: P7 at 1366 light and 390 dark, P11 at 1366 light, T1 at 834 light. The page's code also matches, except two invisible labels in P10. The few differences in read or call counts between runs were timing: they went away on repeats.
  One cost: from P6, a classic teacher who opens the TEAMS gradebook also downloads the new view's styles (28 KB written, 5.5 KB sent). Nothing looks different.
- **Added to the first load? Nothing:** sign-in 133.7 KB, student home 691.0 KB, teacher home 802.0 KB, before and after. Built files that differ: 24 from main to P7, and 12 from P7 to P11, all teacher screens or build stamps. T1 changes one, the new view's styles; X1 changes none of the site.
- **Same writes and calls, attendance.** Present, Late and a past-day Late are identical in both views. Excused on a student not yet absent writes an extra plain Absent first; it does not change a deadline or a grade.

### If the new view becomes the default

- **Who changes:** every teacher who never chose, on every device; anyone who once went back to Classic, one time, because that was never recorded; and anyone whose browser blocks storage. The choice is kept per device.
- **Ways back:** the account menu's Classic view (kept after a reload), `?classic=1` in the address (now kept too), and the button shown if the new view breaks. All four faults I planted in these went red.
- **What Home fetches, 7 classes and 165 students:** the same live lists, plus one TEAMS sync call for each class (7) that Classic does not make; 619 reads against 613. It still downloads the classic Home (27 KB sent) without drawing it, which the lane is removing.

### What ran

- Main `53cb8403c`, each patch in order: ledger, lint, build, first-load check. All exit 0, none unexplained. The ledger's own test: 14 of 14 on the flip, T1 and X1.
- The new view's unit tests: 118 of 118 at P7, 140 at P11 and 141 with the flip (with the attention-list tests). T1's related tests: 642 of 642.
- The parity journeys at P11: 1366x768, 834x1112, 768x1024 and 390x844, light and dark: 103 passed, 10 findings. Eight are the two upright sizes: Home over two screens tall, and P10's rows. With T1, Home is right at 834 and 2.08 screens at 768; the rows remain. The other two are timing: the `files` count above, and a message measured while fading in.
- Keyboard only at P11, 1366 light: 10 screens, every stop named, visible and marked, except that my check saw no mark on the attendance date the first time; on a second look it has one. No student in any address.
- Planted faults, unit tests: 26 of 41 red. The 15 green were tried again in the journeys where one covers them; red there: P5's small controls, P8's "Open work", P9's names shown unasked. Beyond what is owed, green and optional: P1 "no recent session" shown while still reading; P6's short list and P7's group shown in Classic too; P8's count shown while loading; P9's shorter classic list and its weekly path link.
- The flip's own journey at 1366, 834 and 390 light: passed at each.
- X1: 31 of 31; one of two faults red.
- Keyboard only with T1, 834 dark and 390 dark: 10 screens each, passed.
- **Not run:** P1 to P6 each with a full suite; a comparison of writes for the return check-in, Keep and Shorten (same functions as Classic, by reading), routes and Library.
