# Four things on the launch line (30 December 2026)

Cut on the launch line's tip `4be36a3b6` (tree `876ccf5dc8ba`). They also apply, in this order, on its next tip `7e54fc738` (tree `6ccfa2fb7f2f`), which changes nothing in `src` or `functions`. Checksums are in `SHA256SUMS`.

| In order | Patch | Tree on `4be36a3b6` | Tree on `7e54fc738` | Whose yes |
|---|---|---|---|---|
| 1 | `1-past-classes-and-sign-in-off-on-the-screens.patch` | `98f3ee8aa561` | `0e7067a14e9d` | the owner's, to merge, and only after the rules in 1b are live |
| 2 | `2-row-48-settling-in.patch` | `69a763e53abd` | `c9ff80b98bae` | given, Q347 |
| 3 | `3-row-33-page-fills-the-window.patch` | `400a634b769a` | `80c785aa10cb` | given, Q347 |
| apart | `1b-RULES-ONLY-past-classes-and-sign-in-off.patch` | `92d3e09c6a1e` | `1c072427a5df` | the owner's, for a rules release |
| HELD | `HELD-new-view-is-the-standard.patch`, on top of 1 to 3 | `024420e33fbf` | `63e6c03a686b` | the owner's. Q213 said "not yet" |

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

**HELD. The new view is the standard.** A teacher who never chose starts on the new view. "Classic view" is one press in the account menu and is kept after a reload; so is the way back. **A teacher who tried the new view and went back to Classic starts on the new view once more**, because going back used to leave no mark. Three journeys that sign in through the app's own page now say that they drive Classic.

## First load, in bytes, as written and as downloaded

| | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| Launch line | 427,935 / 133,324 | 1,981,673 / 637,586 | 2,358,407 / 759,565 |
| With 1 to 3 | 427,709 / 133,256 | 1,977,327 / 636,611 | 2,354,606 / 758,780 |
| With HELD too | 427,709 / 133,256 | 1,977,327 / 636,611 | 2,354,596 / 758,779 |

This is the counted first load. A teacher on the new view also fetches its own files, as the note in the patch says; at the switch every teacher does.

## Rows closed

Rows 7 and 20 are closed with no patch: they are on Classic screens only, and the new view is already right.

## If the launch trial's sixteen patches go in first

1b and 1 apply as they are. 2 and 3 clash in switch-ledger files only, two each; the code joins by itself. HELD also clashes in one place in `TeacherWorkspace.jsx`. Ask this lane for a recut.
