# This lane's waiting patches on main `7205e19b49f0` (26 December, after District R1)

**Every tree on the other pages of this folder is of an older main. These count.** Base: the fourth set as joined again, end tree `88e52fb3442db37673e00ba451399255ea9bb9a7` (rebuilt here from the assignments lane's 82 files at `a6d6a54bd4`, the same hash). Set D is its commits 66 to 82.

**No file changed: all five apply as they are.** Each is OWNER-GATED and has audit one's TAKE on the owner's yes.

| Order | File | sha256 | Tree alone | Tree in this order |
| --- | --- | --- | --- | --- |
| 1 | `co-teacher/A-LESSON-TWO-TEACHERS-SHARE.patch` | `3c740599bb19` | `9bb7d6851b58` | `9bb7d6851b58` |
| 2 | `new-teacher-view/NOT-READ-IS-NOT-NONE-HOME-AND-STUDENTS.patch` | `3a112228179f` | `e816f83b63e3` | `b03ceebe386b` |
| 3 | `new-teacher-view/QUESTIONS-KEPT-CLOSED-IN-CLASS.patch` | `20909417ab59` | `06df66d1637f` | `84003e31f63c` |
| 4 | `new-teacher-view/TOP-BAR-FOLLOWS-ITS-OWN-WIDTH.patch` | `dc93437f9f2e` | `517d599891b0` | `f9c5e0a5801c` |
| 5 | `new-teacher-view/GRADEBOOK-ROWS-ON-A-TABLET.patch` alone; `after-the-top-bar/…` in this order | `04cf5b94b440`; `e1e1e3bc7d15` | `9f978a41a2e0` | `e9ff76d9afeb` |

**With the settings guard first** (`4cebbb979b4f`, unchanged; tree `ed563b711ded`), file 2 is the one in `after-the-settings-guard/` (`6e7f302cd7e2`, unchanged) and the rest are the same: end tree `1caab63ed233f72cd2a1e7131a64367f50cb74bf`.

**Ledger.** From the fourth set: 0 for each alone and for all five in one step; from the guard: 0. From main in one step, the set and the first four together: 0. With the fifth as well: 1, because it stands against a line the set itself changes. That matters only if the set and these go in as **one** pull request. For that case, last of all: `new-teacher-view/LEDGER-JOIN-IF-ONE-PULL-REQUEST-WITH-THE-FOURTH-SET.patch` (`4c8d4ca76c1f897f4c3325212243768ecc24d58ac21527d851fe4d9533799668`), one ledger file, no code: then 0 from main, tree `9e11654ce38d`; with the guard, `db70fa2219a0`. As a pull request after the set it is not needed and not to be taken.

**What ran here:** all five in this order: own and near tests 4,345 of 4,345 in 412 files. With the guard first: the 192 nearest, 192 pass. (Files named `integration…` or `emulator…` are left out by this lane's own guard.) No browser job, by the lanes lead's order. First load not measured again.

**Named for the district helpers:** none of the five adds a callable, a trigger, a server write or a list. The co-teacher patch changes one sentence in `functions/functionsCommon.js`. None touches `districtTenancy.mjs`, `accountsFunctions.js`, `firestore.rules`, `src/platform/district/` or `QuestionEngine.jsx`.
