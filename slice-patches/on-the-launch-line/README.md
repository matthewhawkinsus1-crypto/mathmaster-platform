# Four things on the launch line (30 December 2026)

Cut on the launch line's tip `4be36a3b6` (tree `876ccf5dc8ba`). They also apply, in this order, on its next tip `7e54fc738` (tree `6ccfa2fb7f2f`), which changes nothing in `src` or `functions`. Checksums are in `SHA256SUMS`.

| In order | Patch | Tree on `4be36a3b6` | Tree on `7e54fc738` | Whose yes |
|---|---|---|---|---|
| 1 | `1-past-classes-and-sign-in-off-on-the-screens.patch` | `98f3ee8aa561` | `0e7067a14e9d` | given, Q719, with the rules in 1b live first: they are not deployed by that yes |
| 2 | `2-row-48-settling-in.patch` | `69a763e53abd` | `c9ff80b98bae` | given, Q347 and Q720 |
| 3 | `3-row-33-page-fills-the-window.patch` | `400a634b769a` | `80c785aa10cb` | given, Q347 |
| apart | `1b-RULES-ONLY-past-classes-and-sign-in-off.patch` | `92d3e09c6a1e` | `1c072427a5df` | the owner's, for a rules release |
| HELD | `HELD-new-view-is-the-standard.patch`, on top of 1 to 3 | `5c449753353d` | `9505a9a68cc7` | the owner's. Q213 said "not yet" |

1b, then 1, 2 and 3, on `7e54fc738`: tree `47bfd4d89b2c`, switch ledger exit code 0.

## What each does

**1. Joining date and sign-in off, new view only.** Home's "not finishing enough work" leaves out lessons that were due before a student joined, or in a class they were in before, or while their sign-in was off. One step for the two older patches; the eight old ledger records are gone.

**1b. Rules only.** No browser may write `pastClasses` or `signInOff` on a roster row, by an update or a new row. Only the server may, as with `classJoinedAt` today. The two new tests fail on the old rules and pass on the new.

**2. Row 48, both views.** In the live room, for the first five minutes after the bell, a student who has not started has a calm card. After that the card says "Not started" once, and its follow-up buttons are behind "More...". It holds the join with row 641's tests.

**3. Row 33, and it is not only sign-in.** Measured on a window 1366 wide:

| Page | Before | After |
|---|---|---|
| Sign-in, teachers and students | 1126 | 1366 |
| The Classic teacher view | 1126 | 1366 |
| The new teacher view | 1366 | 1366 |
| A student's pages | 1126 | 1126 |

On a 1920 window the first two go from 1126 to 1920. Above that, Classic stops at 1680 once the window is wider than 1800; sign-in keeps filling. So this patch does change Classic. The owner's yes (Q347) was for that.

**HELD. The new view is the standard.** A teacher who never chose starts on the new view. "Classic view" is one press in the account menu and is kept after a reload; so is the way back. **A teacher who tried the new view and went back to Classic starts on the new view once more**, because going back used to leave no mark. A browser that cannot save anything keeps the choice for the visit only (audit nine's finding). Three journeys that sign in through the app's own page now say that they drive Classic.

## First load, in bytes, as written and as downloaded

| | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| Launch line | 427,935 / 133,324 | 1,981,673 / 637,586 | 2,358,407 / 759,565 |
| With 1 to 3 | 427,709 / 133,256 | 1,977,327 / 636,611 | 2,354,606 / 758,780 |
| With HELD too | 427,709 / 133,256 | 1,977,327 / 636,611 | 2,354,667 / 758,814 |

HELD adds 61 bytes to teacher Home as written, 34 as downloaded; with 1 to 3 it stays under the launch line. This is the counted first load. A teacher on the new view also fetches its own files, as the note in the patch says; at the switch every teacher does.

## Rows closed

Rows 7 and 20 are closed with no patch: they are on Classic screens only, and the new view is already right.

## After the launch trial's seventeen patches

If patches 01 to 17 of `slice-patches/launch-trial-other-side/` go in first (on `dbba8e702`, tree `f8b8b1179028`), take 1b and 1 as they are, and these cuts of the other three from `after-the-trial/`:

| In order | Tree |
|---|---|
| `../1-past-classes-and-sign-in-off-on-the-screens.patch` | `dfc6dc8a410c` |
| `after-the-trial/2-row-48-settling-in.patch` | `53ac99b9b8d2` |
| `after-the-trial/3-row-33-page-fills-the-window.patch` | `29a416d8728e` |
| `after-the-trial/HELD-new-view-is-the-standard.patch` | `3b3b7aea1a69` |

The code is the same; the ledger records are joined, and one comment. On those trees: switch ledger 0 for each and in one step, lint 0, the 248 test files that read these screens pass (2,579 tests; HELD's own related tests, 1,499, pass too), and the live-room journeys pass. No full run there yet. The trial's list has grown since; ask this lane for a recut if a later patch touches these files.

## Checks on `4be36a3b6`

- **Switch ledger:** exit code 0 for each patch and in one step. **Lint:** 0. **Test names removed:** 0 in patches 1, 1b, 2 and 3; two are renamed in HELD, because the default they name is the other one now.
- **Full run with the new view as the standard:** 7 failures, none from these patches. Six are the AI provider's tests, which need a package my machine did not have; with it they pass. The seventh, `recordsWithoutDistrict`, fails on `4be36a3b6` itself and is mended on `7e54fc738`. The tool tests: 2,165 pass.
- **Browser, with 1 to 3 and again with HELD:** both polish-screens jobs (28 and 31 steps) and the new-view job (3) pass. The teacher job: 10 of 11 steps. `recoveryDraftCrossDevice` reported two math fonts my linked packages folder refused to serve; the launch line refuses the same two, and with a real packages folder the journey passes twice. The landmarks check passes with 1 to 3.
- **The journeys against the real rules, with HELD:** district switches and stored copy pass. New class fails on `4be36a3b6` too; with the trial's first patch it passes with HELD.
- **The browser harness opens Classic** for a journey that does not say, so most journeys still drive Classic with HELD on. The new view is driven by its own.
- **HELD was cut once more after those runs**, for a fault audit nine found: with storage full or blocked, the first press of "Classic view" went back to the new view. Mended, with a platform test and a browser journey that both fail without the mend. On the new cut: ledger 0, lint 0, 1,499 related tests pass, and the new-view job passes. The full run was on the cut before.
- **Rules (1b):** all rules tests pass. The rules lane read it on 30 December: take.
- **Audit nine, 30 December:** take for 1b, 1 (once the rules are live), 2 and 3. HELD: take with the change above, which waits for a second read.
- **Known and left in 3:** in Classic on a 1920 window, a wide tool open under Math Tools takes the page from 1920 to 1560. An older rule for wide tools wins there.
