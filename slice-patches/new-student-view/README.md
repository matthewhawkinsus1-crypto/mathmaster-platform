# The new student view, groups 5 to 9, for the launch line

**For the release of Monday 4 January 2027, cut on main: [on-main/](on-main/README.md).**

Cut on the whole after-release join, `claude/lane-after-release-set` `c24eba13a39c`, 30 December 2026. The switch `NEW_STUDENT_VIEW` stays **off**: no school sees any of this. Plain `git apply --index`, in this order.

| Order | Patch | What | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| 1 | `1-GROUP-5-GRADES.patch` | Grades, the Late Pass words, one "Hide grade" | `6bd52d49f2f6672b41e2aa75955596e84fc061dab56ee7c68d64ae08317e3a14` | `6bb56e7e5ceda4a497d1cd8ccfd20e8b5b304c73` |
| 2 | `2-GROUP-6-WAY-OUT-AND-LIVE.patch` | Late Passes, one way out, the frame under a live round, larger text once | `2ffda948bf05908deddf2b493ab74249af4002328ea12508ffe73f9e68849938` | `207aab1cce38791197efaba086077f2b50d67975` |
| 3 | `3-GROUP-7-PLACES.patch` | My Path, Recovery, Test Cycle, Tests, Rewards | `8951a2062b301f8338d3a5dc3165b9ca4316fb3b34fc877d184aee19bf549762` | `ce23705f4e80bcea73ab2d9a53e898af25ce1b52` |
| 4 | `4-GROUP-8-HOME-ON-DEMAND.patch` | Home fetched on demand, the first-load check, Live Challenge | `2fab8e6f0e12e4f2bdb239fefdb9c58c9a6805ef3165ff249e5f3a32dfb44c42` | `3fa8f7ecde4edcddc8369288c6efe6469682ba24` |
| 5 | `5-GROUP-9-NEW-HOME.patch` | The new Home, under the first-load limit; late answers on Grades | `211a9dd3b73e81d65773c2797f6bdda31a869d7535aed8a96796ea8e630080fb` | `158d8e3f517fc1b5b0753f92e7c5e69dbc0cd8f9` |
| 6 | `6-GROUP-9-LATE-ANSWERS-ON-HOME-OWNER.patch` | Late answers on Home. **The owner said yes: Q723** | `9b239e65cf1238d8dbd824cb22ba0630101ae0cf195c0c3c35df72350c1bd173` | `49554c0b01aeeea367ec6befef89ac108ca4af6d` |
| 7 | `7-WALK-FIXES.patch` | What the walks found (below) | `c24f699862d5addba23fdb02675f7ffcfd6dbaff2c84819f926743ad9743e867` | `b83684f0412040b37bc6e42923f774b64b8960ff` |
| 8 | `8-SAVED-WORDS-WHEN-CLOSED.patch` | From the question frame lane: in full screen, the save line of a closed section leaves off "You may keep working." | `f90c897d1bd894d36ff07f6ed7875dedad24c5d105f7788bf598b1b85a13a965` | `99bb62ec6e67c3f6111b5495eebec3dd22209ff8` |
| 9 | `9-CALCULATOR-PLACE-LATER.patch` | From the question frame lane: 325 bytes out of a student's first download with the switch on | `00a2a6faf38d41655f6704e3b5614ed11e2d2497a52827a07e7b5a4bbc02ffa9` | `2e8d49129485d79ba2dccb725eb65b8b3edf8a15` |
| 10 | `10-RECORDS-IF-TAKEN-TOGETHER.patch` | No code. Ledger records for all nine in ONE pull request. Leave it out if they go one by one | `cf0eec58a5dd49af8c401ac8b486e88769110b213982a451966da26d51afa6e8` | `f287cf8a34a63ccce5392640cae47e8c39a99299` |
| 11 | `11-CALCULATOR-BEFORE-THE-FRAME.patch` | From the question frame lane: on a slow connection, a graphing calculator opened early goes beside the work, not over Submit | `f252dfcfc223529432526b675f8e40dad80e6c80f608a45c372b2fe9e17f09a4` | `89dbba56f59160b0e408494416c53b48c90f885a` |
| apart | `NOT-APPLIED-SWITCH-ON.patch` | **Not to be applied without the owner's own yes** | `1c242f9be8314fd43ee1a6eb1f430c64d0034b6ce76029beba0bdaaed400f2e5` | `2aedf9a78c0437132314b40fff079790197721ad` |
| apart | `NOT-APPLIED-FOR-EVERY-STUDENT.patch` | **Not to be applied without the owner's own yes.** On top of the one above | `c229755e9fa6eb86476f51d61136e39c45bae52cea8c110fc9f366396c0b7b77` | `ac2621a44088c123c90eac5ec8b9d20848ddeaf6` |
| apart | `WAITS-N20-CALCULATOR-SHORT-SCREEN.patch` | **Waits for the owner, N20.** On the tree after 10 or 11 | `a0afddc0765bec4ccb20ce16f45a620fb3cb14f585e564a9f301bc8da8b1b6c1` | `483e49899e2fb0257f2a98949db2ee946a696478` |

**What a user sees change:** nothing, with 1 to 11. With the switch on, a student sees the new view on a device where it was asked for (`?studentView=new`); every other student keeps today's screens.

**8 and 9** are `49-05-K` and `50-05-L` of `claude/lane-student-view-question-frame`, the same files, renamed. Audit eight: TAKE for both, in this order after 7. **11** is `51-05-M` of the same lane, TAKE too: this form (`f252dfcfc223`) is for one pull request with 1 to 10. In a pull request of its own, take `694da5cd24e7` from that lane's branch at `13717b344d91`; the code is the same.

**The trees of the three apart are on 10.** On 11 they apply too: `f23d630592eb`, then `f99323fe0858`; the calculator `2666900515fe`.

**The trial line** (`slice-patches/launch-trial-other-side/` on `claude/lane-after-release-set`):

- On its 01 to 17, tree `f8b8b1179028`: 1 to 10 apply unchanged, tree `46fea6cba6cb`; with 11, `f9d673e09b5c`.
- **As it is now, tip `c501c212b1` with 02 to 33, tree `9335f250c7d3`:** Grab the Graph put a line beside one of patch 1's in `ciAreas.mjs`. Take `on-the-trial-line/1-GROUP-5-GRADES.patch` (sha256 `b82518dbcb0888c38094ef0806b7781462f94b783e49e0dbcd2755bd5f49ce4d`, only that place differs), tree `277e45ebda55`, then 2 to 11 as they are, tree `96caa6fb6e9e`. Ledger 0. Then the three apart: `c6339ef611f3`, on it `c74126323b3d`; the calculator, on 11, `350cee94290b`.

**Overlap:** nothing in `src/platform/notes/` or `src/platform/supports/workedExample/`, and no functions file.

## Against the cut of 26 December (`claude/lane-student-view-places`)

- The 22 patches `51` to `94` are here, one patch to a group. No line of the app was changed to fit them; four joins, in a CI file, `ciAreas.mjs` and `newStudentViewFold.test.mjs`, keep both sides. The fold test keeps the launch line's 37 arguments and its reason.
- One change inside group 5: on a 360 wide phone, in the wide font CI draws, the three grade numbers took two lines, and the check that arrives with them would have been red in CI. The labels are a pixel smaller there.
- Every ledger record is made again, all in box (b).

## 7, what the walks found

- From `claude/lane-walk-new-student-view`: 1 (a phone row says when work is due), 2 (the trail says "This assignment") and 16 (the view says "No internet connection"). 1 and 16 were joined by hand.
- **New: a page with little on it scrolled** by the height of the top bar, 57 pixels on a laptop, 117 on a phone, with nothing there. On every place. It no longer does.
- **New: on a phone, Submit was out of sight** as a My Path or Recovery question opened: at 1,037 to 1,194 pixels on an 844 tall screen, under a blank stretch. It is in sight. **Today's student view has the same fault** and is not changed (owner choice 4). Picture: `pictures/phone-submit-before-after.jpg`.

Both new ones have a check in a driver CI runs, seen red without the change.

**Not here:** every fix that changes today's screens (`TODAYS-SCREENS.md`).

## Switching on: the tests that hold it off

`NOT-APPLIED-SWITCH-ON.patch` turns one line and moves these five to hold it on:

1. `newStudentViewFold.test.mjs`: "NEW_STUDENT_VIEW is off as shipped, and the build folds it"
2. `studentHomeOnDemand.test.mjs`: "switch off: App.jsx's Home is today's own file, in the first load, and the build has no swap"
3. `lazyStudentScreens.test.mjs`: "once Home's prefetch has fetched its code, a screen draws at once, exactly as the screen itself"
4. `lazyStudentScreens.test.mjs`: "each screen wraps itself in its own boundary, with its retry and its way Home, and passes every prop through"
5. `switchLedger.test.mjs`: the switch's row in the list of switches

**It does not give the view to every student.** It opens only on a device that asked for it.

`NOT-APPLIED-FOR-EVERY-STUDENT.patch` goes on top and does: `?classic=1` is then the way back, one student on one device, until `?studentView=new` is opened there. Six test files hold the old default and move with it: `newStudentViewOptIn`, `newStudentViewGrades`, `studentFrameSlot`, `studentHomeOnDemand`, `studentNextScreens`, `studentNextTimeToHome`. Tried in the sealed browser: no link gives the new view, `?classic=1` today's and it stays, another student on the same device has the new one, and a teacher's page fetches none of it.

## Waiting for an answer

`WAITS-N20-CALCULATOR-SHORT-SCREEN.patch` is the student half of `NEW-VIEWS-SCHOOL-HEIGHTS`. It changes **today's calculator too**, so it is apart, after 10, and applies after the two above as well. The fixes to today's screens, each in a line: `TODAYS-SCREENS.md`.

## Two things other lanes saw in code

- **Larger text enlarged twice: no.** Group 6 took the new screens' own sizes out. Measured with and without the accommodation on Home, Assignments and Grades, laptop and phone: every size is 1.20 times, once.
- **Keyboard focus behind the task card: no.** An open question, Tab and Shift+Tab, 112 to 117 stops each: 0 covered, at 390x844 and 1366x600 with and without larger text, and at 360x640 with larger text.
- And the finding of 22 December, a secure Test that left the new view's rail open: mended on the base; a Test draws no frame.

## The walk, switched on

A scratch copy: this set with the filled made-up school (`claude/lane-demo-school-filled`, 01 to 08), at 1366x768, 1920x1080 and a 390x844 phone. It ran in a network of its own with no way out, and a real Firebase host was seen refused before any page opened. Places: Home, account and More, Assignments and its four lists, an assignment and its three tabs, a question, Grades and its lists, one grade, My Path and its five pages, Rewards, Tests. Recovery, Test Cycle, Corrections, Late Passes, a secure Test and a Live Challenge were seen in the repository's own browser checks, on a laptop and a phone. On every page walked: no accessibility finding, nothing scrolls sideways, no page error. Pictures in `pictures/`.

**It looks finished.** What is left, none of it stopping a pilot:

1. **On a phone, a notice covers the top of the page for some seconds** (the open Warm-Up on Home, Assignments and Grades; Recovery over a Live Challenge's title). The open Warm-Up is said three times at once: the notice, the time in the top bar, and the bar with Start.
2. **An open question has two full-screen buttons on a laptop,** one in the top corner and one in the question's bar. They do the same.
3. **On a 1920 screen the places are not one width.** Grades fills the window; Home, Assignments and an assignment stop at about 1,200.
4. **One thing, several names.** "Exit ticket", "Exit ticket (DOL)", "Exit tkt" and, on Rewards, "DOL". "Not Started" on Grades is "To do" on Assignments. The way back from Corrections says "My assignment", from a Recovery "Assignment".
5. **My Path is the plainest place.** Today's cards, a second heading ("Welcome back, …!"), another font on its tabs and buttons, and one British spelling, "What the colours mean".
6. **"Hide grade" has a monkey emoji** where every other icon is drawn.
7. On a phone with larger text, the arrow of the keypad's "move out" key is cut off. Today's keypad.

Not judged: "My answers" (the made-up school has no server for it, so it shows its own "could not be loaded" words), and My Path's practice, which that school has none of.

## Owner choices, with a recommendation

**All seven are answered, 30 December, Q741 to Q745, as recommended below.** The pilot on chosen devices comes first; for every student stays a later yes. What was built for them: `SECOND-SET.md`.

1. **Launch for every student** (`NOT-APPLIED-FOR-EVERY-STUDENT`, after the switch), with `?classic=1` as the way back. *Yes, but after a pilot on chosen devices.*
2. **The iPhone Home Screen icon and its tip** (slice 7): not built, and would show with the switch off too. *Leave it out of launch.*
3. **My Path, Tests, Rewards, Test Cycle and Live Challenge keep today's cards** inside the new frame. *Launch as they are.*
4. **Submit out of sight on a phone, in today's student view too** (My Path and Recovery). *Yes, mend it there as well: it is what students have now.*
5. **The notice over the top of a phone's page** (1 above): do not show the Warm-Up notice in the new view, where the bar already says it. *Yes.*
6. **Two full-screen buttons** (2 above): keep the one in the corner. *Yes.*
7. **The calculator on a short Chromebook window, in today's view too** (N20). *Yes.*

Answered: late answers on Home, patch 6, **yes, Q723**.

## Checks

**Audit six, 30 December: TAKE, 1 to 11.** The three apart are sound for what they say; each still needs the owner's yes.

- **Off means off:** the built files are the same as the line's, all of them, after 1 to 7 one by one, after 10, after 11, and on the trial line's first seventeen.
- **Ledger** 0 for each patch from the one before (11 is counted with 1 to 10), and for the set from the line. **Lint** 0 errors. **Theme colors:** nothing of this set.
- **Whole platform suite** after 10: 25,656 tests, 25,653 pass, 2 skipped, 1 fails. That one, `recordsWithoutDistrict.test.mjs`, fails on the base without this set, and is mended on the line at `5e8730b0c7`. **Tools:** 2,165 of 2,165. `build` and `build:firebase` pass. With the switch-on patch: the same, that one and no other.
- **Browser checks, in CI's fonts, in a network with no way out:** Frame 130, Grades 139, Places, Screens, Question 302, bar text, secure Test 209, and the calculator's for N20. All pass.
- **First-load bytes** (`slice-patches/first-load-bytes/measure.mjs`, gzip):

| | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| Switch off | 0 | 0 | 0 |
| Switch on | +306 | +330 | -29,831 |
| Of that, patch 6 | 0 | +53 | +1 |
| Trial line's first 17, off | 0 | 0 | 0 |
| Trial line's first 17, on | +122 | -566 | -30,368 |
| Trial line with 02 to 33, off | 0 | 0 | 0 |
| Trial line with 02 to 33, on | +122 | -566 | -30,366 |

  With the switch on the first-load budget check passes, student Home 34.3 KB under its limit. **Measure with the script as it stands after patch 4:** before it, the count leaves out the new view's own Home and reads 30 KB too low. **Q723 was put as about 40 bytes; here it is 53.**
- **Whole platform suite, the rest:** the trial line at `c501c212b1` with 02 to 33 and then 1 to 11: 25,786 tests, 25,784 pass, 2 skipped, none fails; tools 2,165 of 2,165; lint, `build` and `build:firebase` pass; the off build is the same as that line's, every file. After 11 on the base, with `FOR-EVERY-STUDENT`, and with N20: `recordsWithoutDistrict.test.mjs` as above and no other; lint and `build` pass.
- **Not run by CI:** `tests/browser/newStudentViewScreens.mjs`, and no test notices when a driver leaves CI (audit six). It was so before this set.

