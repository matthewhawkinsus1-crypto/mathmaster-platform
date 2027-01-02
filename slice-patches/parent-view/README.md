# A parent's view: patches

**None is applied, and nothing uses them.** Two switches, `PARENT_VIEW` and `PARENT_RULES_READY`, are off.

**Base:** Monday's end tree `a709300a41d6`. Apply in this order with `git apply --index`. The sha256 of each is in `SHA256SUMS`.

| # | File | Tree after | What |
| --- | --- | --- | --- |
| 01 | `01-WHAT-A-PARENT-MAY-READ.on-monday.patch` | `f6e0587ea3ed` | The one decision: may this parent read this? The same change as the audited 01; only the lines around its table row moved. |
| 02 | `02-THE-DISTRICTS-LIST-OF-PARENTS.patch` | `b4cc665ff0d2` | The district's list, read and planned, and the students with no parent who can sign in |
| 03 | `03-A-LESSON-TO-LOOK-AT.patch` | `4b8adc3c2736` | A lesson by named fields, with its pictures drawn on the server |
| 04 | `04-WHICH-LESSONS.patch` | `505aa34b7e9b` | Which lessons and sections a parent may open |
| 05 | `05-HOW-A-PARENT-GETS-IN.patch` | `91254f663a6a` | The sign-in's decisions, and the second switch |
| 06 | `06-RECORDS-SIGN-IN-AND-LESSONS-ON-THE-SERVER.patch` | `ec21acac4fdc` | The server's part, required by no Cloud Function |

`01-WHAT-A-PARENT-MAY-READ.patch` is the same piece on its first base (`ad2e1ba374aa`, tree after `3e9fcff0f765`), as audited on 30 December.

**To break them on purpose:** `breaks/` holds the breaks for each file. Copy `breaks/` outside the checkout, take `.txt` off the names, and run from the repository root:

- `node run.mjs <file> <full path of the breaks> <tests>`
- for `store` and `store2`, `run-on-emulator.mjs` inside `npx firebase emulators:exec --only firestore`

`breaks.mjs.txt` is the older set for 01.
