# Polish top twenty: status

Newest first. Rows are numbered as on the polish walk (`docs/handoffs/lanes/polish-walk.md` on `claude/lane-polish-walk`). Base: main `5f52032a5`. Made-up people only, in the in-memory test school on main and on single screens drawn from made-up data (not the demo school, which is not on main); nothing from production was read or written.

## READY ON MAIN

Base: #1015's head `07714767a9ef`. Folder `slice-patches/polish-top-twenty/on-third-set/`, in this order. No server function, rule or index in either.

| Patch | sha256 | Tree | Owner's yes | Audit | CI's jobs |
| --- | --- | --- | --- | --- | --- |
| **READY:** `1-contacts-and-follow-ups.patch` | `acd0b7073d8a1a189f4cf7e5ce5eb9294c7aae967c05904528c2654ff05703c9` | `7f0996f14d38` | to build: 25 December, 16:00 UTC, group 3 (O62, O63, O65, O76, O82); to merge: to be asked | two: CONFIRMED, TAKE | green |
| Waits for its audit's word: `2-rows-34-35-36-projector-and-medal.patch` | `c384ed976a263ea7fcba03dd57dab86b821b681e1f5165ff7086c207c60f51e0` | `b3028163ced8` | 23 December, group 8 | three: asked | green |

What ran, on which tree: `on-third-set/README.md`.

## 2026-12-25, 23:57 UTC: the contacts set is READY

CLAIM: row 330, the Student Progress Brief says nowhere that it is the teacher's own and not for the family (privacy). Files: `ParentContactCenter.jsx`, `parentContactCenter.js`, their tests.

## 2026-12-25, 22:43 UTC: on the third set

The contacts set applies unchanged (`acd0b7073d8a`); rows 34 to 36 cut again for ledger records only (`c384ed976a26`). On the second set: five of six CI jobs PASS; `app-urls` red in one journey, which that set's next commit mends. Table and proof: `on-third-set/README.md`.

## 2026-12-25, 20:06 UTC: on the second joined set; a collision mended

`1-contacts-and-follow-ups`, now `acd0b7073d8a` (`188b0b0d653d` cost 10 and 3 bytes; audit two's change is in): new code, because the base's own clean-up of a teacher's browser loaded the page again over words the form had just kept. Why, in that folder's README. `2-rows-34-35-36` applies unchanged. On #1013's head, before: this lane's browser checks 0 wrong, `polish-screens` PASS; the other jobs were stopped there when the base moved.

## 2026-12-25, 18:30 UTC: both cut again on the head of #1013

Records only: `c01f18eaad5c` (contacts and follow-ups) and `a9a4302e2e0c` (rows 34 to 36). The contacts set passed CI's jobs on main `ec2d0ec5700a` in the cut before, `3ee3e99925c4`, tree `c256a11dc500`: 4 of 4 asked (`teacher`, `polish-screens`, `app-urls`, `teacher-new-view`), first load 0, 0, -13; audit two: CONFIRMED, TAKE.

## 2026-12-25, 16:18 UTC: cut on main's tip; the owner's yes to O62, O63, O65, O76, O82

Read at the source: `docs/handoffs/lanes-lead.md` on `claude/lanes-lead`, "OWNER'S ANSWERS", group 3. A yes to build; the yes to merge is asked by number. All five and the four faults mended without a word changed are one set now. Eight older rows are on main already. The table of the rest: `slice-patches/polish-top-twenty/on-main/README.md`.

## 2026-12-24, 16:14 UTC: `contact-refused-elsewhere`, second cut. Audit two: TAKE once the owner says yes

sha256 `1a525ef7476e58c8da0d6fa8deb8b358c268506991cd35bb5815887a4eeac229`, same place, tree `c34c77d5966a`. **HELD (O82).** It replaces `16b72069b880`, on which audit two said NOT YET: do not take that one. Both its changes and the lanes lead's ruling on the notice are in: the notice names no student and gives no reason. Browser, both views: the base 12 wrong, the patch 0 of 18. Bytes 0, 0, 0. The question and every word are in the first-hour README.

## 2026-12-24, 15:46 UTC: `contact-refused-elsewhere`, held draft, with audit two

sha256 `16b72069b880475cee1234fee8b9dde5f32970d347720871d91e89b967b65a05`, on the firm base `0ebb70319175` on top of the contact form's three, tree `c618ea5ebd9b`. Lost work, both teacher views; claimed. **Waits for the owner's yes;** the question and every new word are in the first-hour README, with pictures at 1366 and 390. Browser: the base 8 wrong, the patch 0. Bytes 0, 0, 0. No full suite, by the lead's order.

## 2026-12-24, 15:33 UTC: the firm-base cuts confirmed; a connection that returns; a contact lost without a word

- **Audit two: the contact form's three firm-base cuts CONFIRMED.** Browser there, both views: the base alone 6 wrong, all five patches 0; double clicks 0. Bytes 0, 0, 0; all five 0, 0, -1.
- **A connection that comes back:** the contact is stored once. If the page was closed, only when MathMaster is opened again in that browser.
- **Lost work, on main, both views:** a contact the server refuses after the teacher has left the screen is gone, and nobody is told. Claim with the lanes lead; no patch published.

## 2026-12-24, 15:11 UTC: the suite is clean; the firm base `0ebb70319175` tried; the contact form's three cut again on it

**Full platform suite,** main `8397800f19fe`, the four and `contact-form-empties-at-the-press`, tree `f572de59252f`: **23,061 tests, 23,059 pass, 0 fail, 2 skipped;** `tests/tools` 2,051 of 2,051; every other step exit 0.

**On the firm base,** tree `62ee00308b54` (apply, ledger, order test, own tests):

| Patch | There |
| --- | --- |
| `mark-contacted-once`, `support-cards-one-press`, row 6 | same sha256; trees `1942fb04d390`, `70a879d05ae5`, `c57b70d94ae9` |
| Row 36 `tied-medal`; Google sign-in; AI check words; course table; Math Tools list | same sha256; trees `077374708049`, `c0943ff1f9b7`, `1386b4cc634f`, `2d2e4376fe7c`, `97374c2bbcb3` |
| **The contact form's three** | **cut again** (first-hour README, `firm-base/`): `6eb84675e965`, `220321e2bc94`, `0095829a2357`; the code lines are the same |
| Integrity box, demo words, section shares, this week for a teacher | **already in set A.** Nothing to do |
| Rows 34 and 35, row 374, row 10, reset PIN | needs a new cut, ledger records only |
| Row 159, `contact-closes-its-follow-up` | needs a new cut, code and records: set A changed lines beside theirs |

Nothing else is cut, by the lead's order.

## 2026-12-24, 14:54 UTC: main is now `0949942742b6`: every waiting patch applies; no new cuts before the firm base

Main `0949942742b644b9d49d8a0f545cdcea1683df93`, its checks not finished. Cheap check only (`git apply`, ledger, `switchLedger.test.mjs`, own tests): all 22 patches and stacks green with the same sha256. **None needs a new cut.** No build, browser or suite on it, by the lead's rule.

Trees: `mark-contacted-once` `60919bb6451a`; on it `support-cards-one-press` `111e913d6ece` and row 6 `51497b29e812`; `save-contact-once` `42eac83d2edf`; on it `contact-form-keeps-the-next-words` `ccc14dcb7dbb`; on that `contact-form-empties-at-the-press` `635b46be509e`; row 10 `a10ba2ded038`; the contact patch `95ccf7e58ade`; rows 34 to 36 together `5eff95514be5`; row 159 `b45e466dd716`; row 374 `17cd0be694ce`.

**Stopped:** older copies and rows waiting for the owner get nothing but this check. No other work is looked for.

## 2026-12-24, 14:09 UTC: `contact-form-empties-at-the-press`, second cut

sha256 `cbd7033ae5603ec012919f2c3f880738fc2fdecfb6b177a6af8c574e024f9d13`, tree on main `8397800f19fe` `ad8a8cf6c788`. **HELD, waits for the owner's yes (O76). Audit two: CONFIRMED;** its two changes are in. It replaces `f76277a103dc`: do not take that one. Browser, both views: main 4 wrong, this 0. Bytes 0, 0, 0.

**With the connection really cut,** the saved contact is in the history at once and stays after the page is loaded again, so no "Saving..." draft. Limits are in the first-hour README, with pictures at 1366 and 390.

**Running since 14:09 UTC:** the full platform suite on main `8397800f19fe`, the four that need no owner's yes and this one, records joined, tree `f572de59252f`.

**Next, after the suite:** a connection that comes back, on the emulator with the repository's own rules (`really-offline/returns.mjs`); and a contact refused after the teacher has left the screen (`failureElsewhere.mjs`), on main first. Both scripts are written and not yet run.

## 2026-12-24, 13:48 UTC: the suite is clean on the four; one family's notes can go into the next family's record

**Full platform suite,** main `45f9341d7e24`, the four that need no owner's yes, tree `2f867dc248d5`: **23,019 tests, 23,017 pass, 0 fail, 2 skipped;** `tests/tools` 2,051 of 2,051; every other step exit 0. Not run on `8397800f19fe`.

**Reproduced on main `8397800f19fe`, both views, a wrong record:** with a slow connection, a family saved while the one before is still unanswered is stored with the first family's notes and follow-up date. What is stored, the owner's question and the pictures are in the first-hour README.

**HELD, waits for the owner's yes, with audit two:** `contact-form-empties-at-the-press`, sha256 `f76277a103dc824a6febb9f84832301e438179faba7fa507f7d45d60df044b36`, on top of `contact-form-keeps-the-next-words`, tree `d8be9cafb9c2`. Main 4 wrong, the patch 0. Bytes 0, 0, 0. Nothing stored is repaired.

## 2026-12-24, 13:18 UTC: main is now `8397800f19fe` (#988): every patch unchanged

Tree `e27e20318380`; its own CI had not finished. Each patch: `git apply`, ledger, `switchLedger.test.mjs`, own tests: all green with the same sha256. #988 changes no app file of these patches. No browser and no build on this main yet.

Trees: `mark-contacted-once` `6f6c132cb1a1`; on it `support-cards-one-press` `54b304602141` and row 6 `ba229e5a350b`; `save-contact-once` `821d7b176ef6`; on it `contact-form-keeps-the-next-words` `43ac968edf55`; row 10 `2dece85c9fb0`; the contact patch `e7e2f44ff06e`; rows 34 to 36 together `debf9d926855`; row 159 `cef4da0deb17`; row 162 `dba7c0640507`; row 374 `07aa14571785`. The two older copies, rows 153 and 152/160, are left as they are.

**Audit two:** `contact-form-keeps-the-next-words`, second cut `46450bfe11c0`: CONFIRMED.

## 2026-12-24, 12:28 UTC: the contact form keeps the next family's words; the set that needs no owner's yes

Main `45f9341d7e24` (its own CI green), rig `ea9fbd901`. **New, a fault on main mended:** `contact-form-keeps-the-next-words`, sha256 `46450bfe11c04bb237daaa42d39f5ca17ead74197bc798737f39fb4b45cb2669`, on top of `save-contact-once`, tree `ad5f0b3ba27c`. Browser check `slowContact.mjs`, both views: main 2 wrong, the patch 0. Bytes 0, 0, 0. With audit two. **Take not the first cut, `cfaaa97a9e39`:** the first family's notes could go into the second family's record.

**Four patches wait for nothing of the owner's:** `mark-contacted-once`, then `support-cards-one-press`; `save-contact-once`, then `contact-form-keeps-the-next-words`. Neither pair can share a pull request. All four together: every double-click check and the slow connection 0 wrong, both views; first load 0, 0, -1.

**The full platform suite on those four,** tree `2f867dc248d5`, is running since 12:28 UTC. A first start on the earlier cut was stopped within minutes.

## 2026-12-24, 12:07 UTC: the first-hour six: full suite clean, and checked on main `45f9341d7e24`

**Full platform suite,** main `96734c77e0d3`, all six together, tree `2660b7125bd3`: **22,926 tests, 22,924 pass, 0 fail, 2 skipped** (they need an emulator); `tests/tools` 2,035 of 2,035; every other step exit 0. `save-contact-once` was in it in its first cut only.

**On main `45f9341d7e24`** (its own CI green), rig `ea9fbd901`: all six apply unchanged; their browser checks, together, both views, 0 wrong; no first load grows. Trees and bytes are in the first-hour README.

| Patch | Audit | Waits for |
| --- | --- | --- |
| `mark-contacted-once` `3ca14b47114b` | two: TAKE | CI's browser jobs |
| `support-cards-one-press` `f280d896f381`, after it | two: TAKE | CI's browser jobs |
| `save-contact-once` `e0ddd0c62c34` | two: CONFIRMED | CI's browser jobs |
| row 6, `fb8a449a61f5`, after the first | two: CONFIRMED | the owner's yes |
| row 10, `26b0d27b17d4` | three: CONFIRMED | the owner's yes |
| contact, `d0a0b423989b` | three: TAKE | the owner's yes |

**Rows 159 and 374,** new cuts `6d8cbf8fd7ad` and `24e3a52fd64f`: audit three CONFIRMED both on `45f9341d7e24`.

**Main's own, no patch:** in Parent Contacts, words typed for the next family are wiped when the answer to an earlier contact comes. Seen on main with a slow connection.

## 2026-12-24, 11:23 UTC: main is now `45f9341d7e24` (#954): two patches cut again, for the ledger record only

Tree `91a552ff0ea1`; its own CI had not finished. Each patch: `git apply`, ledger, `switchLedger.test.mjs`, own tests. No browser and no build on this main yet.

- **Unchanged, all green:** the first-hour six (row 6 and `support-cards-one-press` on top of `mark-contacted-once`); rows 34 to 36, alone and together (`8dc5b95765e3`); rows 162, 203, 423, 471, 473; and four older copies (339, 320, 143, 321).
- **Cut again, app code and tests the same lines:** row 159, `classes-before-repairs`, now `6d8cbf8fd7ad`, tree `d0311654cd4a`; row 374, `graded-means-finished`, now `24e3a52fd64f`, tree `8e83b42ee83c`.
- **Not cut again:** rows 153 and 152/160 (`no-skip-link-on-paper`, `path-coverage-words`) no longer apply, for their ledger records. They are the older copies; the polish fixes lane's `15-OLDER-GROUPS` stands for them.
- **App files here that #954 changed:** `ClassesAdmin.jsx` (159), `StudentGradeCenter.jsx` (374), `SignInAccess.jsx` (471), `PathCoverageAudit.jsx` and `index.css` (the two older copies). Also the browser check `accessibilityTeacherScreens.mjs`, which row 162 edits.
- **Audit two confirmed `save-contact-once`'s second cut,** `e0ddd0c62c34`, bytes and double click included.

## 2026-12-24, 11:11 UTC: audit two on the double clicks; `save-contact-once` cut again

- `support-cards-one-press` `f280d896f381`: **TAKE.**
- `save-contact-once`: **TAKE WITH CHANGES,** now in. sha256 `e0ddd0c62c34f58f935eb2b82d3374864cd3f426dc05b20eb42731f8af330a24`, tree `cfe4e892f3ca1a96760db206608eef2fbc794158`. **Take not `76b731996c83`:** with no connection the first save has no answer, and another contact was thrown away without a word. Own tests 4 of 4, four breaks red, ledger exit 0. **Its byte count and browser check on this cut wait for the full suite to end.**

## 2026-12-24, 11:00 UTC: the other double clicks, two patches for main

By the lead's order: reported first, then cut. Main `96734c77e0d3`, rig `ea9fbd901`. Faults on main; no word changes; nothing of the owner's to answer.

| Patch | sha256 | Tree | What it mends |
| --- | --- | --- | --- |
| `support-cards-one-press`, on top of `mark-contacted-once` | `f280d896f38185b9cd26dbc2bd39b7a3d13daf79c395f7d2752d4922bce3cad9` | `2c4e72a989a2` | a double click on the seven other card buttons; three of them also acted on the next student |
| `save-contact-once` | `76b731996c833f5a2e9138e5ade74de2fe76c5e2e6eff94a7a7a703ac643263b` | `10b9b3772c53` | two contacts saved for one |

Browser check, both views: main 7 and 5 wrong, patched 0. First load 0, 0, 0 each. Ledger exit 0. **With audit two,** by the lead's word. Landing order, and the pairs that turn the ledger red in one pull request: the first-hour README.

**The full platform suite** is running on all six first-hour patches together on this main, tree `2660b7125bd3`. A first start was stopped within minutes: its joined ledger record was not joined.

## 2026-12-24, 10:45 UTC: the first hour on main `96734c77e0d3`; the full suite is clean

**The full platform suite** on the four first-hour patches together, main `df50a21a8c9c`, tree `a9a181a3c50d`: **22,917 tests, 22,915 pass, 0 fail, 2 skipped** (they need an emulator); `tests/tools` 2,035 of 2,035; plain checks, builds, lint and ledger exit 0.

| Order | Patch, on `96734c77e0d3` | sha256 | Audit |
| --- | --- | --- | --- |
| 1 | `mark-contacted-once` | `3ca14b47114b`, unchanged | two: TAKE |
| 2 | `take-off-the-follow-up-list` (row 6), on 1 | `fb8a449a61f5`, unchanged | two: CONFIRMED, on the owner's yes |
| 3 | `gradebook-keeps-its-lesson` (row 10) | `26b0d27b17d4`, **new cut**, ledger record only | three: CONFIRMED, on the owner's yes |
| 4 | `contact-closes-its-follow-up` | `d0a0b423989b`, **new cut**, with audit three's change | three: TAKE, on the owner's yes; its full suite is running |

Browser checks on all four together, both views, rig `ea9fbd901`: 0 wrong. First load 0, 0, -14 bytes. The suite above ran with the contact patch's earlier cut; the new one has 1,081 related tests green, not the full suite. Row 13 is mended on main by #928.

**The other double clicks, on main:** seven of eight buttons act twice. "Close review", "Dismiss" and "Dismiss / legitimate" also act on the next student. The table is in the first-hour README. No patch yet: reported first, by the lead's order.

## 2026-12-24, 09:46 UTC: main is now `96734c77e0d3` (#928): seventeen patches unchanged, two to cut again

Tree `445bad634391`; its own CI had not finished. Each patch alone: `git apply`, ledger, `switchLedger.test.mjs` and its own platform tests. No browser and no build on this main yet.

- **Unchanged, all green:** the fifteen older patches; `mark-contacted-once` (tree `213fff3239b3`); row 6 on top of it (`de51f15f4d94`). Rows 34 to 36 together: `3eba8dc4810e`.
- **To cut again, for the ledger record only:** `gradebook-keeps-its-lesson` (row 10) and `contact-closes-its-follow-up`. Their code goes on as it is.
- **#928 changes two files used here:** `gradebookTabView.jsx` and `TeacherWorkspace.jsx`. #928 also mends row 13.

**Audit two:** `mark-contacted-once` `3ca14b47114b` TAKE; row 6's fourth cut `fb8a449a61f5` CONFIRMED, on the owner's yes. Both wait for the platform suite and CI's browser jobs. **They are two pull requests, the second after the first has merged:** in one, the ledger is red.

Next, when the suite under way ends: both cuts on the newest main, their bytes and browser checks, then the double click on the other cards.

## 2026-12-24, 09:40 UTC: a double click on the Parent Follow-Up card: main's fault mended, row 6 cut again on top

Base `df50a21a8c9c`, rig `ea9fbd901`. README in `slice-patches/polish-top-twenty/first-hour/`.

| Order | Patch | sha256 | Tree after it | Waits for |
| --- | --- | --- | --- | --- |
| 1 | `mark-contacted-once`, new | `3ca14b47114b42ec4c3ef4b4b85f926f5cf010a2d4dc2ae09ea2c77ed8d1e64a` | `085ef92ff7f4` | audit three. A fault on main; no new word |
| 2 | `take-off-the-follow-up-list` (row 6), fourth cut | `fb8a449a61f5390d621fc7ea9b89cf56c07ea3f763ec98bc0f020e8381312605` | `c04b5e34bff7` | audit three, then the owner's yes |
| 3 | `gradebook-keeps-its-lesson` (row 10) | `e97be90828d13467bdc4139e2157b4dff38e6eaa2add2288fc7d697cc6f8332c` | `732aecaa137a` | the owner's yes; both audits: TAKE |
| 4 | `contact-closes-its-follow-up` | `f7fbff3d1e2129c01e9a0e8a369532347dac6b55b9f3e8a03d9f285f9060d4c1` | `a9a181a3c50d` | audit three, then the owner's yes |

Rows 10 and the contact patch also stand alone on main. **Row 6 does not: it goes on patch 1.** Take no earlier cut of row 6 (`00dd47f07df9`, `a313aa46e030`, `cfeab1826ad4`).

**Checks:** the double click, both views: 2 wrong on main, 0 with the patches. Row 6, row 10 and the contact check on all four together: 0 wrong. Ledger exit 0, each against the one before it. First load of all four: 0, 0, -16 bytes.

**The full platform suite** on all four together, tree `a9a181a3c50d1862503d11ef0581ca3fcdb6da2e`, is running. Three earlier runs were stopped for new cuts and gave no counts.

## 2026-12-24, 09:24 UTC: row 6, third cut; a draft for the follow-up that stays open

Base `df50a21a8c9c`, rig `ea9fbd901`. All held, all wait for the owner's yes. README in `slice-patches/polish-top-twenty/first-hour/`.

| Patch | sha256 | Tree | Audit |
| --- | --- | --- | --- |
| `gradebook-keeps-its-lesson` (row 10) | `e97be90828d13467bdc4139e2157b4dff38e6eaa2add2288fc7d697cc6f8332c` | `0b1416bf4f53` | two and three: TAKE, on the owner's yes |
| `take-off-the-follow-up-list` (row 6), third cut | `cfeab1826ad4cb8bb56c5d4c7bfa9904b65fe9364ee589bf591a03f19eb14feb` | `940e2613e97f` | two: TAKE WITH CHANGES on the second cut; both changes are in this one |
| `contact-closes-its-follow-up`, new | `f7fbff3d1e2129c01e9a0e8a369532347dac6b55b9f3e8a03d9f285f9060d4c1` | `51e96e0ae3bc` | not read yet |

All three together: tree `c6a2da86181d96846f62b8d9ef5f662e60a615ea`; ledger exit 0; first load 0, 0, -7 bytes; the browser checks green in both views. **Do not take row 6's earlier cuts,** `00dd47f07df9` and `a313aa46e030`.

Row 6's third cut is replaced: section above.

## 2026-12-24, 09:00 UTC: row 6 cut again; the open follow-up reproduced

**Row 6, second cut:** `take-off-the-follow-up-list.patch`, sha256 `a313aa46e03074492973fa6743a983be3ab1bcd47688f95b2c256f19a8283307`, tree `c8f3c509aa2deff41089a432c3a552743fde9161`. The first cut, below, is **not to be taken**: about a week later a follow-up taken off the list would have come back as owed in the new view. Found here, before any audit answered. Rows 10 and 6 together: tree `590aac5778a04fc7c00b4f00b53c4e91e4562ea0`. Checks again: own tests 6 of 6, five breaks red, ledger exit 0, 0, 0 and -8 bytes, the browser check green in both views. No rule, index or server function changes.

**Reproduced, no patch: a contact saved for a parent follow-up leaves it open.** Both views. A teacher fills in the contact, saves it, is told it was recorded, and the follow-up is still owed. Detail in the first-hour README.

**Row 10, audit three: TAKE** once the owner says yes (`e97be90828d1`). Added to its question, at their word: the Gradebook also stays on a lesson it picked itself, so one that opens later that day is not shown until the teacher picks it or loads the page again.


## 2026-12-24, 08:46 UTC: the coordinator's first hour: two held drafts, one row already mended

Base `df50a21a8c9c`, rig `ea9fbd901`. Everything is in `slice-patches/polish-top-twenty/first-hour/` (README, patches, the check, pictures). **Both drafts wait for the owner's yes.**

| Row | What was found | Now |
| --- | --- | --- |
| 10 | Reproduced, both views | `gradebook-keeps-its-lesson.patch`, `e97be90828d1`. 0 bytes |
| 13 | Reproduced, both views and widths | **#928 already mends it**, measured. No patch |
| 6 | Reproduced on classic Home; the list is also in the new view | `take-off-the-follow-up-list.patch`, `00dd47f07df9`. -8 bytes on teacher home |

**Two rows for the integrator: findings, no patch.**

- **Row 3** ("23 need you", then nothing is waiting). Two counts share one name. The red number counts students in the live room (`NewTeacherHome.jsx:177`). "Needs you" at the foot counts reviews, follow-ups and questions (`needsYouEmptyLine`, `homeModel.js`). Each is right by its own rule. A different name for either would end it. The sentence that Home does not check who is behind is true; the teacher view lane's `teacher-home-truth` 01 is about that.
- **Row 14** ("All 9 questions" over six). `describeDeliveredRigor` (`gradeEvidence.js`) counts one for each saved try. The other sentence there, "N of M questions were adapted", has the same slip. Row 466's patch, `RECEIVED-COUNTS-QUESTIONS`, changes `AdaptationReport.jsx` only, so it does not mend this one. Its way of telling questions apart, by lesson and question number, would do here too.

**One thing seen on the way, read in the code and not reproduced:** when a contact is recorded for a parent follow-up, the workspace hands over which follow-up it answers (`TeacherWorkspace.jsx:1429`), but `recordStudentSupportEvent` does not save that. The follow-up may then stay open in the Action Center.

The full platform suite on this pair was stopped before a result: section above.

## 2026-12-24, 08:20 UTC: row 162 clean on `df50a21a8c9c`; the two load-sensitive jobs side by side

**Main `df50a21a8c9c` is green on its own CI** (run 51521541943: 102 success, 0 failed, 3 skipped, read by the lanes lead).

**Row 162, in the whole stack on `df50a21a8c9c`, tree `f5a8b6294227`, old rig, clean environment:** `browser-accessibility-math-tools-lab`, `teacher-new-view` (both its commands) and `work-view-opener-cover`: exit 0, no alarm. The patch waits on two words: the owner's on the one detail, the integrator's on the one line of `newTeacherViewParityJourneys.mjs`.

**`pass3-live-challenge-shell` beside `pass3-graph-feature-rush`, nothing else running, main `7ce89961f5ce` and the stack on it (tree `8dc0fc27bab5`), taking turns, old rig:** all twelve jobs exit 0, no alarm.

| Turn | Main: both jobs | Tap p95 (limit 150 ms) | Stack: both jobs | Tap p95 |
| --- | --- | --- | --- | --- |
| 1 | exit 0 | 47 ms | exit 0 | 55 ms |
| 2 | exit 0 | 44 ms | exit 0 | 50 ms |
| 3 | exit 0 | 58 ms | exit 0 | 55 ms |

**The two earlier reds (207 ms, and the missed-round notice) did not come back on either side, so their cause is not found.** Three turns each can miss a rare red. Nothing here points at the patches, and nothing shows main going red either.

## 2026-12-24, 06:05 UTC: main is now `df50a21a8c9c`: all fifteen patches unchanged

Main took nine merges (#956 to #959, #963, #945, #967 to #969). Its own CI had not finished. **All fifteen apply with the same sha256;** none is on main. Each alone: ledger exit 0, its own platform tests and `switchLedger.test.mjs` exit 0.

| Patch, alone on `df50a21a8c9c` | Tree |
| --- | --- |
| `administration/ai-check-plain-words` | `4d266309caa7339b3d0ddee4f0163b5623da57f8` |
| `administration/course-table-says-what-it-does` | `72896530c43db21918b722c45d14570a809ca789` |
| `administration/reset-pin-looks-off` | `df6d55516b11ee03d74363534922ba0b3f6d5a00` |
| `integrity-box-aligned` | `9b32697fce284e2a481093e78cd98f12c72f21e2` |
| `no-skip-link-on-paper` | `6f19091bb0d0a10aa94e98350c14a9f2739b5acc` |
| `projector-whole-letters` | `0dbe01eb608a5aaf2c1dd972ff4ff034b9dcff22` |
| `second-set/classes-before-repairs` | `4bd98b30968a89a0804281aa9bf9ae557d537a74` |
| `second-set/demo-plain-words` | `ffd13140d5970c9d26fcb6ae4cb31b88855c161a` |
| `second-set/graded-means-finished` | `015bc294003039878cdf97d10b4e294f8e0729a6` |
| `second-set/path-coverage-words` | `7dcfb4156b1c701aeaa93c78631f30c366b025fa` |
| `second-set/this-week-for-a-teacher` | `ebb8c56d543a53d9ab79ad1dc3c0d64e2c535f4f` |
| `section-shares-add-up` | `d2bc81ef98b0cd3b304f5fa9840d53e251a3c6ea` |
| `sign-in/google-sign-in-blocked` | `87cae95021dea525ef88f1a799dc12ee15ea45b4` |
| `third-set/math-tools-opens-on-its-list` | `10beda8c6973e69d777421eca79b2bc220dde7f8` |
| `tied-medal` | `9162e2e01e24d24d97d8074906bf0274965810e3` |

**Rows 34 to 36 together** (`projector-whole-letters`, then `tied-medal`): tree `c73746d095bb0cdd63bef9d8f251b6834ed5916d`. The whole stack: `f5a8b629422747bc6bd78be9277d2595d112b3b4`, ledger exit 0, `switchLedger.test.mjs` 14 of 14, the patches' own tests 78 of 78.

**One file shared with the merges:** row 162 and #958 both change `newTeacherViewParityJourneys.mjs`, on different lines. Main also changed the Transformations Lab, which row 162's page lists, and `LiveChallengeStudent.jsx`, which draws row 36's medal card.

**The cuts after the Live Challenge lane's landing 4:** #967 is in, so they still wait only for that landing. `LC-LANDING-4-DEMO-2-TO-9` (`633208420369`) no longer applies on this main: one ledger record of its own clashes (`LiveChallengeStudent.jsx.json`), which is that lane's to cut again. With that record joined in scratch, my cut for after it (`9ffdae141c8f`) and `tied-medal` go on unchanged, ledger exit 0, tests green.

**Main's own copies of the two edited browser checks, on the patched code** (main `60a4f37aa616`, tree `8901f64d9a85`), owed since 23 December:

| Check | Main's own copy | Why |
| --- | --- | --- |
| `accessibilityTeacherScreens.mjs`, by `browser-accessibility-ratchet` | exit 0 | By the driver, it then audits the page with no tool open, so it would check less. The edited copy chooses the tool and audits it, as before |
| `workViewOpenerCover.mjs` | **exit 1**, the seven Math Tools readings: 25 openers where the lab has 26 | It relied on the first tool opening by itself. The edited copy chooses it, exit 0 |

**Rows 34 to 36 alone, the full suite, on main `60a4f37aa616`, tree `113f846dcbc9`: clean** (06:18 UTC). Platform suite, four shards: **22,560 tests, 22,558 pass, 0 fail, 2 skipped;** `tests/tools` 2,031 of 2,031; plain checks, both builds, lint, ledger, `switchLedger.test.mjs`: exit 0. First load by content, names still: **0 bytes** on sign-in, student home and teacher home.

**Rows 34 to 36 on `df50a21a8c9c`, tree `c73746d095bb`: clean** (06:46 UTC). The four browser jobs that open the projector or the medal, one at a time, exit 0: `live-challenge-option-b/browser`, `pass3-live-challenge-shell`, `pass3-graph-feature-rush`, `pass3-graph-the-line`. This lane's own checks (`check.mjs` rows 34, 34-long, 35 and 36) are green on all three forms: on main; after landing 4 with its record joined in scratch (`8d73c1021bd8`); and after the title patch too (`c45effc35163`, on the older main). The projector reads the same with either teacher view's styles. The polish fixes lane's `projectorTitleWholeJourneys.mjs` passes on the third form, 27 checks.

**Row 162 on `df50a21a8c9c`: a false start of mine.** `teacher-new-view` and `work-view-opener-cover` ended red after two minutes: a port I had set for my own check leaked into the rig, so the app's server never came up where the drivers look, and they never ran. It says nothing about the patch. Run again from a clean environment: the section above.

## 2026-12-24, 05:25 UTC: the eight approved patches alone, and where the other copies are

The eight with the owner's yes of 23 December, alone and in this order on main `60a4f37aa616`. **None needs an unapproved patch under it.** Paths are under `slice-patches/polish-top-twenty/`. Each: applies, ledger exit 0 against the one before it and against main. On the top tree: `switchLedger.test.mjs` 14 of 14, the eight's own platform tests 38 of 38.

| Order | Row | File | sha256 | Tree after it | The other copy |
| --- | --- | --- | --- | --- | --- |
| 1 | 34, 35 | `projector-whole-letters.patch` | `985dda6bace69212caa425c9a2053b88d0c5ad504951ea91d623bedbcb64694b` | `1e92b10aa4c3ff07be385902ebe251b22a3d11de` | **none.** Only here |
| 2 | 36 | `tied-medal.patch` | `c691bf14dc09659d0f31a6a744a3cbc25d5d4283c960f22e4c7767e4ff3f7171` | `113f846dcbc9324e7750d522d72f155c3278b1f4` | **none.** Only here |
| 3 | 339 | `section-shares-add-up.patch` | `b64f3f00d9378b607304ffd361e243c3a8c4c06b3ca1e09d399167b44228182c` | `cbf49731fdc4c5fab7754760f6a4bb32f5be4433` | same lines in `15-OLDER-GROUPS` |
| 4 | 320 | `integrity-box-aligned.patch` | `19031e4bf3ac0795c67da2f67940f4d44e345b893c78d677d1d0ed8622243271` | `55a268419552edc25fd62d97979d1379f4def413` | same lines in `15-OLDER-GROUPS` |
| 5 | 153 | `no-skip-link-on-paper.patch` | `4c8cc7176ca5469f81dac0229cb95bc27e6e587f2ec37689927f4f329f4e371b` | `d3bec22c8934d2053e7833a8f2d312344c246a1b` | **another fix** in `15-OLDER-GROUPS`: hidden when printing, nothing moved on screen. Land one of the two, never both |
| 6 | 143 | `second-set/demo-plain-words.patch` | `f189fbb909dcec73d4f4071c4d95d706ec5bb4eaa35f996d20ed472e7dda3317` | `08bf901bfa598efacd3ec83aae745da96372ba16` | same lines in `15-OLDER-GROUPS` |
| 7 | 152, 160 | `second-set/path-coverage-words.patch` | `8be2387f0bdaa5ee504b2540aebecaa258b7579eb2232b5a514ba0d41a6f3b5d` | `a941a02a5feb7334402bcb6e491a4b8a403f2c9b` | same lines in `15-OLDER-GROUPS` |
| 8 | 321 | `second-set/this-week-for-a-teacher.patch` | `b8caddb4652215ee2db6c5b175c03752352f47bc17d30b64c7a52b6417e743cb` | `d2743f36c4ab0c44dd15cf139bea85b1622ba501` | same lines in `15-OLDER-GROUPS` |

**The other copies** are on `claude/lane-polish-fixes` at `ea6732e53`, in `slice-patches/if-196-stays-out/15-OLDER-GROUPS.patch` (`b7ee1ea53685`). By that lane's page: audit nine TAKE, and the full run after it is clean. It goes in after files of theirs that come before it. The older `landing/` and `landing-fourth/` are replaced; do not land them.

- **So six of the eight are already in that set, and only rows 34, 35 and 36 land from here or nowhere.** That lane left them out because the Live Challenge lane is changing those files. The Live Challenge lane does not have them: no patch on any `claude/lane-*` branch but this one holds those lines, apart from the replaced `landing/`.
- **Rows 34, 35 and 36 beside the Live Challenge lane's `LC-LANDING-4-DEMO-2-TO-9` (`633208420369`):** on main with it first, `tied-medal` applies clean; `projector-whole-letters` joins with a conflict in the ledger record only. Keep both sides.
- `projector-whole-letters` and that lane's `PROJECTOR-TITLE-WHOLE` meet on one line, the projector's title, as the polish fixes page says. That join is not made.

**The lead's ruling, 05:23 UTC: only rows 34, 35 and 36 go on from here.** My copies of rows 339, 320, 143, 152/160, 321 and 153 are **superseded by `claude/lane-polish-fixes` `15-OLDER-GROUPS` `b7ee1ea53685`; do not take both.** They are not tested again here.

**Rows 34, 35 and 36, in the order the integrator chooses:** three cuts of `projector-whole-letters`, one for each order, with `tied-medal` on top unchanged. Hashes, bases and trees: `slice-patches/polish-top-twenty/after-live-challenge/README.md`. For each pair: ledger exit 0 at every step, `switchLedger.test.mjs` 14 of 14, and every platform test that names the two screens: 423, 434 and 474, 0 fail. With the fixes taken out their own three tests are red. **Audit three has CONFIRMED all three cuts** (the two new ones at `86fb8e247`, 24 December, 05:31 UTC; it made the title join itself and reached the same base tree).

**Owed for the pair on main, tree `113f846dcbc9`,** queued: the full suite, first-load bytes, the four browser jobs that open the projector or the medal (`pass3-live-challenge-shell`, `pass3-graph-feature-rush`, `pass3-graph-the-line`, `live-challenge-option-b/browser`), one at a time, and this lane's own checks on all three forms, the projector with both teacher views' styles.

## 2026-12-24, 04:25 UTC: the full suite on main `60a4f37aa616`: clean

Whole stack, all fifteen patches, tree `ee1ba43b05ec`, alone on the machine:

| What | Result |
| --- | --- |
| Platform suite, four shards | **22,585 tests, 22,583 pass, 0 fail, 2 skipped;** exit 0 four times. The two skipped need an emulator, as on main |
| `tests/tools` | 2,031 of 2,031, exit 0 |
| Plain checks of audits-and-builds, both builds, lint, ledger | exit 0 |
| First load, by content, names still, main to stack | sign-in 135,433 to 135,480; student home 696,349 to 696,396; teacher home 807,318 to 807,365: 47 more on each, all of it row 473's `google-sign-in-blocked`. Budget exit 0 |

That tree lacks the last two additions to row 162 (five lines of its own test, one paragraph of its note). The shard that holds that test runs again on the exact tree, `7607c5cf74ad`.

**On that exact tree, done:** the shard, exit 0 (545 s); and ten browser jobs, **all exit 0:** `teacher-new-view` whole, `browser-accessibility-math-tools-lab`, `-math-tools-lab-contrast`, `-math-tools-lab-contrast-dark`, `-new-teacher-view`, `-ratchet`, `-keyboard-and-names`, `work-view-opener-cover` (row 162), `district-id` and `browser-readability` (row 471). No job of CI's opens the sign-in page itself, so row 473 rests on its own test and check.

**RUNNING since 05:19 UTC, the last two:** main's own copies of `accessibilityTeacherScreens.mjs` and `workViewOpenerCover.mjs` on the patched code; then `pass3-live-challenge-shell` beside `pass3-graph-feature-rush`, three times on main `7ce89961f5ce` and three with the stack.

**Emulator suites not run (the lead's ruling, 04:19 UTC): no function, rule, index or script changed, and no file under `tests/integration`, `tests/rules` or `functions` names a changed file.** CI on the pull request is the last word. Shown so, with `$T` the whole stack at tree `7607c5cf74ad`; both print 0:

```
git diff --name-only 60a4f37aa616 $T -- functions scripts '*.rules' '*indexes*.json' package.json | wc -l
git diff --name-only 60a4f37aa616 $T -- src tests | xargs -n1 basename | while read -r f; do git grep -lF "$f" 60a4f37aa616 -- tests/integration tests/rules tests/firestore-rules.test.mjs functions; done | wc -l
```

**Row 473 stays held and out of any landing set** (the lead): its 47 bytes are for the owner.

## 2026-12-24, 04:05 UTC: audit three on row 162: TAKE WITH ONE CHANGE, made and CONFIRMED

**Row 162, `third-set/math-tools-opens-on-its-list`:** sha256 `e5ecbe14ac0e0ae9866c4f39eda47e5f174e5f9973b9ea6f46b0bd7672367090` (was `a5ed6c6f9618`), base main `60a4f37aa616`, tree after `acccf500f4ff202d9b34de5ef099a9870ffaba66`. Five lines are added to this patch's own test, `mathToolsOpensOnItsList.test.mjs`, and to its note, as the lead asked, a proposal for the integrator: two sentences in #926's file that are no longer true once this lands. (`947ed74bae33`, pushed minutes before, lacks only the proposal.)

Audit three (`2f5c9a6cf`) accepts the changed line of `newTeacherViewParityJourneys.mjs` as it is, and ran the whole `teacher-new-view` job: clean on main alone and with the patch, 96 journeys and 72 screens each. Its change: the test drew the page without asking which view it is in, so a tool that opens by itself only when the page is **first** opened in the classic view passed. The test now draws it once in each view. Tried here: green on the patch; red on that break, which the test before this change let through; red on main's screen. Ledger exit 0, `switchLedger.test.mjs` 14 of 14.

**Audit three has CONFIRMED this hash; its TAKE carries** (`b310ef0ec`, 04:01 UTC). **Still owed for row 162:** the integrator's word on the one line, the owner's answer. The full suite now running holds the cut before this one; the shard with this test runs again on the exact tree of the stack, `7607c5cf74adca6c9f15965c56cbdbb9937a91c2`.

## 2026-12-24, 03:40 UTC: row 162's new cut, and the last browser group is done

**Row 162, `third-set/math-tools-opens-on-its-list`, second form of today:** sha256 `a5ed6c6f96183dcf606b2fd3e753db1cebacf204945082b1d8ae85e1e2f1ea59` (was `adde2fbbddea`), base main `60a4f37aa616`, tree after `57a73cc9bc56da4079bf93a22d1f2a090f623485`. **It needs the integrator's word on one line of its check, audit three's word, and the owner's answer.**

What differs from the last cut: one line of `tests/browser/teacherWorkflow/newTeacherViewParityJourneys.mjs`, and a passage of the patch's note that says "This changes a check added by #926, because row 162 changes what it waited for", with the old and new line. The screen is the same.

| Journey `switchOpen`, at 1366 and 390, light and dark | Exit |
| --- | --- |
| The cut as it is | 0 (4 of 4) |
| Break: a tool left open after the switch | 1 (4 red) |
| Break: a tool left open, and the list's sentence shown as well | 1 (4 red) |
| Break: the list's sentence missing, in both views | 1 (4 red, at the new view's step) |
| Break: the list's sentence missing in the classic view only | 1 (4 red, at the changed line) |
| Break: the other view's words staying after a switch | 1 (4 red, at Conduct, the first screen) |
| Main's own line on the patched screen | 1 (4 red) |
| The changed line on main's screen | 1 (4 red) |

Ledger exit 0; `switchLedger.test.mjs` with the platform tests that name the screen or the driver: 213 of 213.

**The 24 browser jobs on `498674247c56`** (stack tree `7fc1e433a66d`): 19 exit 0. Five red:

- `teacher-new-view`: row 162, above.
- `forced-colours/desktop`, `/phone`, `forced-colours-lab/desktop`, `/phone`: the rig's own known row in each and nothing else: `forcedColorsSelfTest.mjs`, one case, "math-fixed-colour light found nothing". The certification itself, `forcedColorsCertification.mjs`, is exit 0 in all four, and main's CI passed the four jobs on this commit. No patch touches the colour of formulas.

**RUNNING since 03:35 on main `60a4f37aa616`, whole stack with the new cut, tree `ee1ba43b05ec`:** the full suite, alone. After it: `teacher-new-view` whole, and the jobs that open the screens of rows 471 and 473.

## 2026-12-24, 02:55 UTC: one real red, and it is row 162's

**`student-teacher-journeys/teacher-new-view`: exit 1 with the stack** on main `498674247c56` (tree `7fc1e433a66d`, rig `5b720c821`, CI's fonts). **On main alone it is green** (main's own CI, run 51477178190, read here). The job is new on main since #926.

- `newTeacherViewParityJourneys.mjs`: 92 journeys pass, 4 findings, all one thing: `switchOpen`, at 1366 and 390, light and dark: "Math Tools, switched to classic: the other view's words stay". `plainDistrictWalk.mjs`: exit 0.
- **Why:** the journey leaves Math Tools open, goes back to the classic view, and waits for a tool to have opened by itself (`.mm-tools-lab-tool`). Row 162 makes the classic view open on the list, as the new view does. So the check asks for the very thing the owner's yes to row 162 changes. It is not a chance red, and no other patch is in it.
- When this was written nothing was edited. The one line (line 118, the classic half): from waiting for `.mm-tools-lab-tool` to waiting for "Choose a tool from the list to try it.", as the new half does. The other way is to leave the classic view's opening alone, and row 162 is then only the fold.
- **The lead's ruling, 02:53 UTC: the one line is changed,** made at least as strict, with breaks shown red, a plain sentence in the patch's note, and audit three on the new cut. **Row 162 needs the integrator's word on one line of its check** (the file came with #926), and the owner's answer. Until then it is not ready. The new cut: section above.

**The ledger order of the cuts of today:** `tests/platform/switchLedger.test.mjs` on the tree after each of rows 162, 321 and 471, and on both whole stacks: 14 of 14, five times.

## 2026-12-24, 02:45 UTC: main is now `60a4f37aa616`: fourteen patches unchanged, row 471 cut again

Main took #966 and #965. None of these patches is on main. **Fourteen apply with the same sha256;** each alone: ledger exit 0, its own platform tests exit 0.

**`administration/reset-pin-looks-off` (row 471) no longer applied and is cut again:** sha256 `4b275051ff927f9e581b29ef97c382b8ac6973da90d85c8e021ca0662f16653c` (was `049fb35d4272`, which audit three confirmed), tree after `b6afc9eecdbfd9a4528dec7552ee28435107c6af`. Main put two records into the same ledger file, one of them beside this one. **Only the place of the ledger record and its line number differ; code, test and note are the same, line for line.** Ledger exit 0; its test passes, and is red with the fix taken out. **Audit three has CONFIRMED it** (`1d8d85bdb`, 24 December, 02:44 UTC). It has no yes from the owner yet.

| Patch, alone on `60a4f37aa616` | Tree |
| --- | --- |
| `administration/ai-check-plain-words` | `0a3fe0c86c51285bfba2a01e85ed934d787ac115` |
| `administration/course-table-says-what-it-does` | `047653cb68def9aea596ed206a4d25118dd875ac` |
| `integrity-box-aligned` | `3de54f9ce893ad4d9536c01a06b90933db8d5a65` |
| `no-skip-link-on-paper` | `7bfd8314ca750867625fd929238bf0a488cf0304` |
| `projector-whole-letters` | `1e92b10aa4c3ff07be385902ebe251b22a3d11de` |
| `second-set/classes-before-repairs` | `d83829538729749142f1fb9ea82386c3cefdc9b3` |
| `second-set/demo-plain-words` | `9ce2873c53e6e690bbd1817f18a31d5589a95cd9` |
| `second-set/graded-means-finished` | `9de2885760daece8ffa6fc9d09396aeca60a6e59` |
| `second-set/path-coverage-words` | `bbacd020d977731b94a0535b1b3464f6e7fa54be` |
| `second-set/this-week-for-a-teacher` | `1cbc1163282337833bd57dc993870cf292f7fd9c` |
| `section-shares-add-up` | `1fe7196f215edc09ef48f37847f4bb16fd8eb11a` |
| `sign-in/google-sign-in-blocked` | `cc4c1e55160e6d4e4d4182aaf394953843957f49` |
| `third-set/math-tools-opens-on-its-list` | `f4bdac8cdc8005a3c1b781991dd0da45d51e7b6d` |
| `tied-medal` | `22b17f95f870c6053086bef463fd7d88dcf4cf6d` |

The whole stack: tree `f881474d9cf105e8af53cb629e1f440f65ea1c33`, ledger exit 0. The 44 platform test files that main changed or that name a changed sign-in file: 449 of 449 pass.

Main `498674247c56` is green by the lead's reading (run 51477178190: 102 success, 0 failed, 3 skipped). The 24 browser jobs stay on it: 16 done so far, exit 0 each. **Owed on `60a4f37aa616` after them:** the full suite once, and for row 471 and the sign-in patch (473), which open screens main changed, the browser jobs that open those screens.

## 2026-12-24, 01:40 UTC: each patch in both teacher views

Checked **both** views, classic and new, on main `498674247c56` with the whole stack (tree `7fc1e433a66d`), 1366 by 768, CI's fonts, made-up people, requests to other hosts seen refused first. Check: `slice-patches/polish-top-twenty/checks/views.mjs`. **No patch leaves its fault in the new view, and none is overridden there.** Not checked: a phone in the new view.

| Row | Patch | Views | What a teacher sees |
| --- | --- | --- | --- |
| 159 | `classes-before-repairs` | both | The same: classes first, "Create a class" 254 pixels down. Administration is a page of its own; under the new view it is wider, so the form takes one line fewer |
| 160, 152 | `path-coverage-words` | both | The same (Administration) |
| 203 | `ai-check-plain-words` | both | The same (Administration) |
| 471 | `reset-pin-looks-off` | both | The same, in Administration and in the teacher's own list (Student Access; "Accounts" in the new view) |
| 423 | `course-table-says-what-it-does` | both | The same (Class & Bell Schedule; Setup, Schedule) |
| 143 | `demo-plain-words` | both | The same (Demo Experience; Setup, Demo) |
| 321 | `this-week-for-a-teacher` | both | The same words, in the student's panel |
| 34, 35 | `projector-whole-letters` | both | The same. Drawn alone with each view's styles, not through a whole game |
| **162** | `math-tools-opens-on-its-list` | both | **The same with the patch.** Without it they differ: main's new view already opens on the list, the classic view does not. In the new view the patch adds only the fold |
| **320** | `integrity-box-aligned` | both | **Classic: the box is open. New: it is folded under "Apply or restore a 0"** until opened, as main made it; opened, it is lined up the same |
| **153** | `no-skip-link-on-paper` | both | Not printed in either. **The new view already hid the link on paper by a rule of its own,** so the patch mends the classic view. With a keyboard it stands top left in both |
| 473 | `google-sign-in-blocked` | none | The sign-in page, before either view |
| 36, 339, 374 | `tied-medal`, `section-shares-add-up`, `graded-means-finished` | none | Students' screens only |

This lane's own checks of the three new cuts and of row 159, on the same tree (`check.mjs`): all green.

**The browser list, changed.** The second group stopped at the two-hour limit with 19 of 39 done on `5083a3cd6aac`, each exit 0. The 20 left had not finished, so by the lead's rule they run once on `498674247c56` instead, and not on the older main. With them: the new `teacher-new-view`, and three that open the recut Math Tools page (`browser-accessibility-math-tools-lab`, `-new-teacher-view`, `-ratchet`). **24 jobs, RUNNING since 01:35.** The risk: the other 16 jobs of that group are last seen on `5083a3cd6aac`, and 40 of the first group on `7ce89961f5ce`.

## 2026-12-24, 01:05 UTC: main is now `498674247c56`: twelve patches unchanged, three cut again

Main took #964, #925 and #926. **None of these patches is on main.** P18, which row 162 waited for, is there now, in a newer form.

| Row | Patch, cut again | sha256 before | sha256 now | What changed in it |
| --- | --- | --- | --- | --- |
| 162 | `third-set/math-tools-opens-on-its-list` | `b3b610b65dee` | `adde2fbbddea841a91a1bd60530372569087e8eb76555f2de230b96ab11ec43f` | Goes on main alone, so its name lost "ON-TOP-OF-P18". It replaces main's newer line for the new view. One sentence of its note, and its ledger record. The screen and the tests are as before |
| 321 | `second-set/this-week-for-a-teacher` | `f58546d7bf9d` | `b8caddb4652215ee2db6c5b175c03752352f47bc17d30b64c7a52b6417e743cb` | The ledger record beside main's two, and one line of its note: main now heads this list "Planned from today's evidence", not "This week". The code and the test are as before |
| 471 | `administration/reset-pin-looks-off` | `f060207cb96b` | `049fb35d42727a03bc2f6eebdf3ce15afbb1ed861e38cd3d8bfec1967604e318` | Only the ledger record, beside main's four |

**Audit three has CONFIRMED all three second forms** (`8e1953e92`, 24 December, 02:05 UTC), its trees the same as here; row 162 seen in both teacher views. For each: applies to main, ledger exit 0, its own platform tests pass (row 162: 28 tests, row 321: 3, row 471: 1), and with the fix taken out they are red (2, 3 and 1 fail). With row 162's fold left open its test is red too.

| Patch, alone on `498674247c56` | sha256 | Tree |
| --- | --- | --- |
| `administration/ai-check-plain-words` | same | `76270c99d3baaa8d77605deb307cda584af65565` |
| `administration/course-table-says-what-it-does` | same | `ad6dcab9582eba9f319970fd0a73416164694ae4` |
| `administration/reset-pin-looks-off` | **new cut** | `4a99ba1f9a884a3051d6af9dcf0d16a18b165f9e` |
| `integrity-box-aligned` | same | `5b4ee59328c5eee85c4273a90a6a1e7859f33265` |
| `no-skip-link-on-paper` | same | `e7022faa97dfe9d3f1af0c38cfa83f2cf0837ad7` |
| `projector-whole-letters` | same | `3b3fa0d0fbf7a388a75378751780cf22bcf14ab1` |
| `second-set/classes-before-repairs` | same | `d0dbdeeaf9305f6f8c48e43c2103cb2ba301cd67` |
| `second-set/demo-plain-words` | same | `fa6e7926819add211eabdce1d772ba0f6f71d168` |
| `second-set/graded-means-finished` | same | `845a5f92baeff8cfa199167afc512420332654e1` |
| `second-set/path-coverage-words` | same | `c1d2e45c4d11f38a5ea87b53d3c15bd7f19411d6` |
| `second-set/this-week-for-a-teacher` | **new cut** | `34bba226a7420f84c35ca7111955fccfa121dce6` |
| `section-shares-add-up` | same | `83f79c4049ce49f0ecba033a3b247e651dafecc7` |
| `sign-in/google-sign-in-blocked` | same | `e1c7b960cbbf7b72b6795ccbe501f5db902c41ab` |
| `third-set/math-tools-opens-on-its-list` | **new cut** | `359329141b8d3e8202330fbc3528b6676696998b` |
| `tied-medal` | same | `6cfdb6a0256c97bb2a5e3ae50d05948d42904ed1` |

Each alone: ledger exit 0, its own changed platform tests exit 0. **The whole stack, all fifteen, now stands on main itself:** tree `7fc1e433a66dfa07acdd6660c08d619439080e50`, ledger exit 0. The 48 platform and tool test files that name a changed screen or browser check of the three: 509 of 509 pass.

**The second browser group:** see the section above. **Owed once on `498674247c56`, after it:** the platform suite, `tests/tools`, the plain checks, the emulator suites, first-load bytes, and the browser jobs that hold these patches' own checks or open a screen they change, the new ones among them. Main's own CI on this commit had not finished. The risk: a job not run again here is last seen on an older main; CI on the pull request is the last word.

**Landing file 01 of the polish fixes lane** carries row 321 at the old hash, so it meets the same ledger record there.

## 2026-12-24, 00:47 UTC: the owner's yes, read against these patches

Read at the source: `owner-decisions.md` on `claude/district-platform-phase2` (Q347, 24 December 00:37 UTC, and the entry of 23 December about 05:25 UTC, "Yes to polish 1-5 and 7-9"), and the two pages it answers, on `claude/lane-polish-walk`. A yes is to the merge, once checks are clean and an audit's TAKE stands. The integrator merges. The words "waits for the owner's yes" inside a patch's own note are older than this.

The hashes here are from before the three new cuts above. All fifteen patches of the stack, plus the held draft. The verdicts are audit three's.

| Row | Patch | sha256 | Owner's yes | Audit three |
| --- | --- | --- | --- | --- |
| **159** | `second-set/classes-before-repairs` | `55db92441fe7` | **Q347, group H** | TAKE (23 December, 14:49) |
| **162** | `third-set/math-tools-opens-on-its-list.ON-TOP-OF-P18` | `b3b610b65dee` | **Q347, group G** | CONFIRMED. Cannot land before P18 |
| 34, 35 | `projector-whole-letters` | `985dda6bace6` | 23 December, group 8 | CONFIRMED |
| 36 | `tied-medal` | `c691bf14dc09` | 23 December, group 8 | CONFIRMED |
| 339 | `section-shares-add-up` | `b64f3f00d937` | 23 December, group 8 | CONFIRMED |
| 320 | `integrity-box-aligned` | `19031e4bf3ac` | 23 December, group 2 | CONFIRMED |
| 321 | `second-set/this-week-for-a-teacher` | `f58546d7bf9d` | 23 December, group 1 | CONFIRMED |
| 143 | `second-set/demo-plain-words` | `f189fbb909dc` | 23 December, group 5 | CONFIRMED |
| 152, 160 | `second-set/path-coverage-words` | `8be2387f0bda` | 23 December, group 5 | TAKE |
| 153 | `no-skip-link-on-paper` | `4c8cc7176ca5` | 23 December, group 4. The page names the first cut, `987266f006db`; this is the corrected one | TAKE (23 December, 16:13) |
| 374 | `second-set/graded-means-finished` | `5652f4fce5b7` | **NO**: not on the owner's pages | TAKE |
| 203 | `administration/ai-check-plain-words` | `3cf5c144dbdb` | **NO**: still to answer, group 13 | CONFIRMED |
| 471 | `administration/reset-pin-looks-off` | `f060207cb96b` | **NO**: still to answer, group 19 | TAKE |
| 423 | `administration/course-table-says-what-it-does` | `08c86981a186` | **NO**: not on the owner's pages | TAKE |
| 473 | `sign-in/google-sign-in-blocked` | `b99fb430ac58` | **NO**: held, 47 bytes on each first load | none found |
| 333 | `inspector-question` | `cb11db2e2795` | **NO**: held draft, not in the stack. Another lane's patch has the row | none |

**Does the screen show what the page says?** The eight-groups page gives row 159 one line and row 162 only its number; the long list it links to says more. Against both:

- **Row 159: as the pages say, with one small thing that is on neither.** When the crash counts cannot be read, the line "No failures have been reported." is no longer shown beside the reason. Today it is shown, though nothing was counted.
- **Row 162: as the long list says, with one small thing that is on neither.** "Attempt Event Preview" is folded under "Technical details" too, with the program code.

**The lead's ruling, 24 December:** both details go to the owner. Until the owner answers, rows 159 and 162 are approved as on the page and **held for these two details**; they are not cut back out.

**What ran, rows 159 and 162** (each inside the whole stack unless "alone" is said; exit 0 unless said otherwise):

| What | Main | Tree |
| --- | --- | --- |
| Row 159 alone: applies, ledger, its own platform tests | `5083a3cd6aac` | `59699e4cdd9d` |
| Row 162 on P18's `MathToolsLab.jsx`, in the stack: applies, ledger | `5083a3cd6aac` | `2c15d3882920` |
| Full platform suite, 22,350 pass, 0 fail, 2 skipped; `tests/tools`; plain checks | `dc8f618d28a3` | `115174fa8155` |
| 41 browser jobs: 40 exit 0, one the rig's own known row | `7ce89961f5ce` | `8dc0fc27bab5` |
| The other 39 browser jobs, RUNNING: 12 exit 0 so far, no red | `5083a3cd6aac` | `2c15d3882920` |

**Owed for both:** the rest of those 39 jobs; the full suite once on the newest main. **For row 162 also:** P18 on main, and main's own copies of `accessibilityTeacherScreens.mjs` and `workViewOpenerCover.mjs` on the patched code.

**Eight of these patches are also inside the landing files of the polish fixes lane** (`slice-patches/landing/`, 01, 02, 04, 05 and 07). Seven are there at the hashes above. **File 04 holds the first cut of row 153, `987266f006db`, which CI's large-text check fails.** That lane's page says so, says "Do not land this cut", and means to write another fix. The corrected cut above is ready and has its TAKE. Each of the eight must land once only: from the landing file or from here. **Which copy lands is the integrator's to say.** The lead recommends: seven from either side, and row 153 from the corrected cut `4c8cc7176ca5`, never `987266f006db`. The five with no yes stay held; the lead lists them for the owner.

## 2026-12-23, 23:35 UTC: the first browser group is done: 40 of 41 exit 0, the other is the rig's own known row

Main `7ce89961f5ce`, stack tree `8dc0fc27bab5`, rig `5b720c821`, CI's fonts. The names are in the section on `5083a3cd6aac` below.

- **40 jobs: exit 0** (`pass3-live-challenge-shell` and `pass3-graph-feature-rush` on their second run, alone: next section).
- **`teams-family-emails`: exit 1 here, with every check in it passing.** `teamsEmailPage.mjs` and `teamsReportCardPage.mjs` end with exit 9, the rig's mark for an answer from an outside address; `teamsFailureNotices.mjs` exit 0. It is the row in the rig's `KNOWN-LOCAL-RESULTS.md`, and I checked it: both drivers answer that address themselves inside the browser (`page.route` with `fulfill`), and the job ran in a sealed network, so nothing went out. Not run on main here; the rig's row has it on main.
- **RUNNING since 23:29 UTC: the other 39 jobs,** on main `5083a3cd6aac`, still the newest, stack tree `2c15d3882920`.
- **Then, in this order:** the full suite once; main's own copies of the two edited browser checks on the patched code; and, asked by the lead, the two jobs that went red together, side by side again, three times on main and three times with the stack.

## 2026-12-23, 22:25 UTC: two reds in the browser list, both green when run alone

Main `7ce89961f5ce`, stack tree `8dc0fc27bab5`, rig `5b720c821`, CI's fonts. Main `5083a3cd6aac` is still the newest. No patch and no check was changed.

| Job and driver | With the stack, two jobs at a time | With the stack, alone | Main `7ce89961f5ce`, alone |
| --- | --- | --- | --- |
| `pass3-live-challenge-shell`, `liveChallengeShellQa.mjs` | **exit 1**, one finding: `phone-round: shell-qa-p4-s01: back mid-round 3, not told that round 2 closed while it was away` | exit 0 | exit 0 |
| `pass3-graph-feature-rush`, `graphFeatureRushGame.mjs` | **exit 1**, one finding: `tap-latency: tap feedback p95 207ms on a 4× slower CPU` (limit 150) | exit 0, p95 52 ms | exit 0, p95 54 ms |

The two jobs were running side by side when both went red. The tap time is settled: alone, the stack and main measure the same. The missed-round line is one red in two runs with the stack and none in one run of main; main was not run under the same load, so load is the likely cause, not a proven one. The notice is drawn in `LiveChallengeStudent.jsx`, which no patch changes. CI's own run on a pull request decides.

**The group of 41** has ended since: section above.

## 2026-12-23: main is now `5083a3cd6aac`: nothing recut. The browser list is split in two

**The patch files and their sha256 are unchanged,** and no patch shares a file or a ledger record with this move. Each alone: ledger exit 0, its own changed platform tests exit 0. The stack with P18's `MathToolsLab.jsx` is tree `2c15d3882920c2e090db3dc8cd9fd3b9dbc0a11f`, ledger exit 0 above the P18 commit. The two platform test files main changed or added pass on it, 15 of 15. Not run on this main: the full platform suite, the browser jobs.

| Patch, alone on `5083a3cd6aac` | Tree |
| --- | --- |
| `administration/ai-check-plain-words` | `3f18f7aa82483f078088ce0732f23be67080d473` |
| `administration/course-table-says-what-it-does` | `7e4a192623b4aae05fcea143323b438d3b4f400e` |
| `administration/reset-pin-looks-off` | `e7756f4f5989c220e0fb29fb60d4e122e82f36a9` |
| `integrity-box-aligned` | `59df598a54d69aa982ccf8ed9792db08450fc0ce` |
| `no-skip-link-on-paper` | `e65e18af14abdbd1242603ba4f25672d6656ac2c` |
| `projector-whole-letters` | `18c0edcaa30ffa3ef5751a8b5e72672e97e3eee2` |
| `second-set/classes-before-repairs` | `59699e4cdd9d19732c9c9d1a0a7269e7df05e4be` |
| `second-set/demo-plain-words` | `19d4134a2f74568a8e6de7fba88fcd194d918b34` |
| `second-set/graded-means-finished` | `18e73011c51958fbda68ca2ceb470f526797d358` |
| `second-set/path-coverage-words` | `f5c67c2cd171aded1867ce8034688e5c12058b09` |
| `second-set/this-week-for-a-teacher` | `4a8a3565f9238a09646ff636094bf1b09235bcbc` |
| `section-shares-add-up` | `30b995dd8b71f25e1e44a58e6845469dde2956fc` |
| `sign-in/google-sign-in-blocked` | `7f1f2a8c142fe52c00dceb2a65750c6162506a9f` |
| `tied-medal` | `76c69cce52a22429150b8b06108295157fcd8cf7` |

**First load, by content, names still, main `5083a3cd6aac` against the stack on it:** sign-in 135,431 to 135,478, student home 696,160 to 696,207, teacher home 807,161 to 807,208: 47 compressed bytes more on each, all of it `google-sign-in-blocked`. Budget exit 0.

**The browser list, all 80 jobs, each once** (rig `5b720c821`), split by reading what each driver starts and opens:

- **41 on `7ce89961f5ce`** (stack tree `8dc0fc27bab5`), RUNNING: they do not use the teacher test school. `browser-keyboard-sweep/chromebook-1`, `browser-keyboard-sweep/chromebook-2`, `browser-keyboard-sweep/chromebook-3`, `browser-keyboard-sweep/phone-1`, `browser-keyboard-sweep/phone-2`, `browser-keyboard-sweep/phone-3`, `certify/capabilities`, `browser`, `pass3-test-cycle-rich-tools`, `pass3-test-cycle-lifecycle`, `pass3-live-challenge-shell`, `pass3-graph-feature-rush`, `pass3-systems-rush-screens`, `pass3-graph-the-line`, `student-runtime`, `student-runtime-2`, `student-runtime-3`, `student-runtime-4`, `pass3-student-screens`, `pass3-secure-screens`, `radical-step-algebra/solves`, `radical-step-algebra/versions`, `radical-step-algebra/misses`, `radical-workshop`, `response-formats`, `accommodation-review`, `teams-family-emails`, `student`, `student-teaching`, `student-replays`, `every-question-renders`, `student-representations`, `work-view-matrix`, `certify/chromebook`, `certify/laptop`, `certify/tablet-portrait`, `certify/tablet-landscape`, `certify/iphone-portrait`, `certify/iphone-landscape`, `certify/android-narrow`, `certify/android-landscape`.
- **39 at the end, on the newest main then:** they run the app on the teacher test school, whose test data changed, or open a teacher screen that changed. `browser-accessibility-ratchet`, `browser-accessibility-contrast-and-targets`, `browser-accessibility-keyboard-and-names`, `browser-large-text/1`, `browser-large-text/2`, `browser-large-text/3`, `browser-teacher-large-text/1`, `browser-teacher-large-text/2`, `browser-teacher-large-text/3`, `browser-teacher-a11y-sweep/1`, `browser-teacher-a11y-sweep/2`, `browser-teacher-a11y-sweep/3`, `browser-focus-not-obscured`, `browser-accessibility-math-tools-lab`, `browser-accessibility-new-teacher-view`, `pass3-student-screens-2`, `teacher`, `teacher-case-review`, `teacher-drafts`, `district-id`, `honors-ccmr`, `radical-server-grading`, `submit-and-finish`, `private-controls`, `restored-draft-focus`, `step-algebra-operand`, `app-urls`, `student-grade-journeys`, `pass3-student-journeys`, `browser-readability`, `browser-accessibility-contrast-dark`, `browser-accessibility-math-tools-lab-contrast`, `browser-accessibility-math-tools-lab-contrast-dark`, `question-editor`, `forced-colours/desktop`, `forced-colours/phone`, `forced-colours-lab/desktop`, `forced-colours-lab/phone`, `work-view-opener-cover`.
- The jobs that run the real server functions are in the first group although `classModel.mjs` changed: its one new condition reads a mark (`sharesPeriod`) that only the teacher's screens set.
- `browser-accessibility-ratchet` and `-contrast-and-targets` were already running on `7ce89961f5ce`; they finish there and run again at the end.
- On `716113f5d045`, tree `0efc2e76b793`, eight jobs finished before the list moved, exit 0 each: those two, `-contrast-dark`, `-keyboard-and-names`, `browser-large-text/1` to `/3`, `browser-teacher-large-text/1`.

## 2026-12-23: main is now `7ce89961f5ce`: nothing recut, and the browser list moves here

**The patch files and their sha256 are unchanged,** and no patch touches a file main changed or its ledger record. Each alone: ledger exit 0, its own changed platform tests exit 0. The stack with P18's `MathToolsLab.jsx` is tree `8dc0fc27bab526c6add283630a133e66746e95ff`, ledger exit 0 above the P18 commit. The five platform test files main changed or added pass on it, 83 of 83. Not run on this main: the full platform suite, `tests/tools`, the browser jobs.

| Patch, alone on `7ce89961f5ce` | Tree |
| --- | --- |
| `administration/ai-check-plain-words` | `f7d8c472310c1f31290efe7ed632d1fa40910390` |
| `administration/course-table-says-what-it-does` | `1c63e5ef57adbec72c1b775588c9bacc41398557` |
| `administration/reset-pin-looks-off` | `4681a68898c6e07fcda179f84756313dc2766d16` |
| `integrity-box-aligned` | `a60c6fd6475e0d745f6d8af2839709bd4c6626cf` |
| `no-skip-link-on-paper` | `0bad161aae3cba8d87db463492a4058ce03ec121` |
| `projector-whole-letters` | `42eab30cc44e1aab65b967b2a08335099efc6e84` |
| `second-set/classes-before-repairs` | `ade4f5f19ebe9c1abccc7e781c731fa612150f5a` |
| `second-set/demo-plain-words` | `7c2d6f79d87565e40cb99bab66c81d2f3e9fe55a` |
| `second-set/graded-means-finished` | `48c7c18ec8cbd269bbae96c43c69d4825aa8d443` |
| `second-set/path-coverage-words` | `f0aea89ac41fbd5d1a0399e2f8239b404b0e80ed` |
| `second-set/this-week-for-a-teacher` | `69165cd15b3aec25208288167c5a9ce3cf3357b2` |
| `section-shares-add-up` | `b33f227fea6fac5381c7fe0389e231154746acad` |
| `sign-in/google-sign-in-blocked` | `46aac8ffe4b118f085446e3a1cfcb48873b5ea2d` |
| `tied-medal` | `febd93bbe4e5b95a78570e3e5d76161be39fe718` |

**The browser list moves to `7ce89961f5ce`** (stack tree `8dc0fc27bab5`, rig `5b720c821`), all 80 jobs, as soon as the two running on `716113f5d045` end. The lead's leave of 19:28: a job not yet started that opens the step solver, multi-relation algebra or linear intercepts, or marks a step through a server, runs once, here. A search of every job's drivers, helpers and pages, ignoring case, for step algebra, radical, multi-relation, linear intercept, `equationWorkspacePlanner` and the marking servers finds none of them in only two jobs, `pass3-systems-rush-screens` and `teams-family-emails`; those two had not started and run here with the rest. The search is wide (some jobs only share a helper that names a tool). Six jobs had finished on `716113f5d045`, exit 0 each: `browser-accessibility-ratchet`, `-contrast-and-targets`, `-contrast-dark`, `-keyboard-and-names`, `browser-large-text/1` and `/2`; the search finds step algebra in all six, so they run again. (Split again since: see the section above.)

**Owed when it ends:** the platform suite once on the whole stack, on the newest main. Main's side, by the lead's reading: CI green on `6cfea1a5890e`, run 51390600156, 101 success, 0 failed, 3 skipped.

## 2026-12-23: main is now `716113f5d045`: nothing recut

**The patch files and their sha256 are unchanged,** and no patch touches a file main changed. Each alone: ledger exit 0, its own changed platform tests exit 0. The stack with P18's `MathToolsLab.jsx` is tree `0efc2e76b793a1021d9d7c456956e0813940bb96`, ledger exit 0 above the P18 commit. Main's new `stepAlgebraOddRootPowers.test.mjs` passes on it, 8 of 8. Not run on this main: the full platform suite, the browser jobs.

| Patch, alone on `716113f5d045` | Tree |
| --- | --- |
| `administration/ai-check-plain-words` | `4cae3075b588ecaaaf7b6dcf7f0121f42ff89e5d` |
| `administration/course-table-says-what-it-does` | `81b917ac3856b29e5d127541f1be9974c04cb87b` |
| `administration/reset-pin-looks-off` | `d43f79a16e861334902c02f4efd87545085e05fc` |
| `integrity-box-aligned` | `c819743e08c9ecbe2a3e7cfc8a0acfa46c5fdef1` |
| `no-skip-link-on-paper` | `762e48180f7a2048bdfa2595f2fa96cdb6f8283f` |
| `projector-whole-letters` | `4a600f837b96ca001453579a4bafba619c129254` |
| `second-set/classes-before-repairs` | `5de82c33cfa487aa56e6f8e7277004b8f60f3d0d` |
| `second-set/demo-plain-words` | `d0524189ff5180abc518d19f4ea7ae7c9715e761` |
| `second-set/graded-means-finished` | `feff1eb17be1ad0ee3df5750eb4f9ab75203229a` |
| `second-set/path-coverage-words` | `f4df9b1a142d454482e6b09a44acaef65fab5e1a` |
| `second-set/this-week-for-a-teacher` | `ed205509f3517ca2bc107506f0d0f6421b812fb9` |
| `section-shares-add-up` | `c09edaaed8af5db4b721aa6165e33d3d421b83b2` |
| `sign-in/google-sign-in-blocked` | `6e169ea326dc21f2a59f629d246d2dae0b4fd722` |
| `tied-medal` | `bbd79600fd8e9751b745012cfbbf6840012f2aad` |

**Main's own builds, `6cfea1a5890e` against `716113f5d045`,** name and time held still, all 740 files, name hashes left out: two assets differ, `stepAlgebraEquationVerdict.js` (52,612 to 52,731 bytes) and `editorPreflightWorker.js` (3,353,938 to 3,354,637). Neither is in the first load of sign-in, student home or teacher home: 0 bytes each.

**The browser list: all 80 jobs now run on `716113f5d045`** (stack tree `0efc2e76b793`, rig `5b720c821`, no filter), RUNNING from 18:23 UTC. The lead's ruling of 18:27 names eight of the twelve finished jobs as opening a changed tool; the other four could not be placed for certain (the teacher's Math Tools screen, a preflight scene), so they run again too.

**Earlier results, evidence for their own mains only,** exit 0 each, nothing red:

- `dc8f618d28a3`, tree `115174fa8155`: `browser-large-text/1` and `/2`; also `browser-accessibility-ratchet`, `-contrast-and-targets`, `-contrast-dark`, `-keyboard-and-names`.
- `c31cb695c453`, tree `11466370c863`: those four again; `browser-large-text/3`; `browser-teacher-large-text/1` to `/3`; `browser-teacher-a11y-sweep/1` to `/3`.

## 2026-12-23: main is now `6cfea1a5890e`: nothing recut, the browser list stays on `c31cb695c453`

**The patch files and their sha256 are unchanged.** Main changed six files, none of them touched here. Each patch alone: ledger exit 0, its own changed platform tests exit 0. The stack with P18's `MathToolsLab.jsx` is tree `84a4e66b616b81a3f2b7f125f73dbf2732ecf1d7`, ledger exit 0 above the P18 commit. The three platform test files main changed pass on it, 29 of 29. Not run on this main: the full platform suite, the browser jobs.

| Patch, alone on `6cfea1a5890e` | Tree |
| --- | --- |
| `administration/ai-check-plain-words` | `de13fee20b150032adf1202514a4b9ae5d0c9c03` |
| `administration/course-table-says-what-it-does` | `7ad713150964cfc46d9838768f5db01bb5f3c9e3` |
| `administration/reset-pin-looks-off` | `030aaf7dbf8a7c5858367a0776a695dc9a23d113` |
| `integrity-box-aligned` | `9224232fc72decaaf94f549d951ee0b658208b6f` |
| `no-skip-link-on-paper` | `1d73a323ee1387655a241ee1bc18b5c33830802f` |
| `projector-whole-letters` | `479048f83f63ab048028fbe1a7d1f6d9e8e2e3cb` |
| `second-set/classes-before-repairs` | `3d70b10f6528c4117463b4ea26c401c94680ae94` |
| `second-set/demo-plain-words` | `15b18bc4fc343a7fa705054e0070b7f9b184d036` |
| `second-set/graded-means-finished` | `928701c913f29a6b76d129d931ebf7463c31b9c8` |
| `second-set/path-coverage-words` | `3c5d2a748bc8e8a952d4ad5ea226cdda4c19c6df` |
| `second-set/this-week-for-a-teacher` | `cd506fa119d2be95d2dc1cd0d3611a40bb50671d` |
| `section-shares-add-up` | `418144e8f89d52bb45f0a405fa5b714925ab817d` |
| `sign-in/google-sign-in-blocked` | `14c9e83d8c46c9760d6bd270659d99d1dfeccc93` |
| `tied-medal` | `e06928000474c0578e626a5a7e6ee31e9249c54e` |

- **The browser list is not short:** the rig, with no filter, gives 80 jobs for the whole stack, and all 80 are in the list (section below).
- **Main's side, now citable:** CI run 51364901775 on `dc8f618d28a3`, read here: 101 success, 0 failed, 3 skipped.
- **Emulator suites: none run.** No file under `tests/integration` or `tests/rules` imports or names a file these patches change (each import followed to its end), and no patch touches functions or rules.
- First load, 47 compressed bytes more: measured on `c31cb695c453`.

## 2026-12-23: main is now `c31cb695c453`: nothing recut. The full suite on `dc8f618d28a3` is green

**The patch files and their sha256 are unchanged,** and no patch touches a file main changed. Each alone: ledger exit 0, its own changed platform tests exit 0. The stack with P18's `MathToolsLab.jsx` is tree `11466370c86391e16675d2b6e6bd2f4566b4eaac`, ledger exit 0 above the P18 commit. No patch touches the server files, the Path bank, a lesson file or `fakeServer.js`.

| Patch, alone on `c31cb695c453` | Tree |
| --- | --- |
| `administration/ai-check-plain-words` | `0ec34d0ea324fa773de909a81eb4e1ab00f4e352` |
| `administration/course-table-says-what-it-does` | `edc318e9edd608d38c7cda9da8db7d607fd2e594` |
| `administration/reset-pin-looks-off` | `520f043d21aad9addbe546c2636934621ee33d0e` |
| `integrity-box-aligned` | `b474146d1627a80cf49a06a7bf94beff2d715924` |
| `no-skip-link-on-paper` | `dab2dd4d2be3650020220b85fe7aa10adea2f32c` |
| `projector-whole-letters` | `0371a71960ed191a9722a04cc9bf42816409011e` |
| `second-set/classes-before-repairs` | `59d09730d0bd591792226ed76407d2fe3d765129` |
| `second-set/demo-plain-words` | `377ca346857103db74ad059a7052560d1b2b85ae` |
| `second-set/graded-means-finished` | `2d7c83b7b60c324169f32573a92963e7987fca8a` |
| `second-set/path-coverage-words` | `819c33072c9a3d47e8e1ce5fced0110f44c38cd8` |
| `second-set/this-week-for-a-teacher` | `a8543da63a524ac36b4482e33495469b0ee8b961` |
| `section-shares-add-up` | `9c7604d602a5f20b1b0e20000b2bf4789634eb43` |
| `sign-in/google-sign-in-blocked` | `f9b99a2d888054d2988894fa9f67c29064898162` |
| `tied-medal` | `334e7a660e3ddba85a9f8dca8c16e5d619819a01` |

**The full suite, stack on `dc8f618d28a3`** (tree `115174fa81555cface9877052a41b32506408f02`), exit 0 each:

- Platform suite, alone, four shards: 5,471, 5,750, 5,557 and 5,574 tests; together 22,352: 22,350 pass, 0 fail, 2 skipped.
- `tests/tools`: 2,031 of 2,031. CI's plain checks, both builds, lint, the first-load budget.
- First load by content, names still: 47 compressed bytes more on each page, all of it `google-sign-in-blocked`.
- Not run: the emulator suites (no patch touches functions or rules).

**The browser list moved to `c31cb695c453`** at 16:56 UTC, by the lead's rule of 16:55 (a job not yet started runs once, on the newest main), and to rig `5b720c821`, which gives each job its own build caches. All 80 jobs, on two trees:

- **On `dc8f618d28a3`** (tree `115174fa8155`, rig `0464cf0ad`), exit 0 each: `browser-large-text/1` and `/2`. They draw student screens only and stand.
- **Also exit 0 there, and run again:** `browser-accessibility-ratchet`, `-contrast-and-targets`, `-contrast-dark`, `-keyboard-and-names`. They can open Administration, Path coverage, the one screen whose built file differs.
- **On `c31cb695c453`** (tree `11466370c863`, rig `5b720c821`): those four and the other 74. RUNNING. Two jobs were stopped part way by the move and start afresh.

**Ran on the stack on `c31cb695c453`,** exit 0 each: the 160 nearby platform test files (1,714 of 1,714), `switchLedger.test.mjs` (14 of 14), `tests/tools` (2,031 of 2,031), CI's plain checks, both builds, lint, the first-load budget. First load: the same 47 compressed bytes. Main's own two builds differ in one asset, `PathCoverageAudit.js` (seen here too). Not run there: the full platform suite, the emulator suites.

**Main's side:** neither `dc8f618d28a3` (run 51364901775) nor `c31cb695c453` (run 51382779513) had a finished CI run at 16:45 UTC; not cited.

## 2026-12-23: main is now `dc8f618d28a3`: nothing recut, and the browser list moves there

**The patch files and their sha256 are unchanged,** and no patch touches a file main changed. Each alone: ledger exit 0, its own changed platform tests exit 0. The stack (P18's `MathToolsLab.jsx` and all fifteen, both recuts in it) is tree `115174fa81555cface9877052a41b32506408f02`, ledger exit 0 above the P18 commit.

| Patch, alone on `dc8f618d28a3` | Tree |
| --- | --- |
| `administration/ai-check-plain-words` | `bdb7990934de21d9d743d4633ac4c81975603ed9` |
| `administration/course-table-says-what-it-does` | `86f887461766fac2deb33295845c57f82001c63f` |
| `administration/reset-pin-looks-off` | `f069b6b2de3f1e16cebd4970f82cec77f579952d` |
| `integrity-box-aligned` | `2b725603261139bc0af7020b290cb191102d7ce5` |
| `no-skip-link-on-paper` | `db279fc89067425d45699cc53649888b89f6f7b4` |
| `projector-whole-letters` | `3cec24950a2a36453a18489cf6f7a81359f1e4fc` |
| `second-set/classes-before-repairs` | `8c4b43fea56fb0f08d79be8f2fa0926c5b5cd533` |
| `second-set/demo-plain-words` | `c73285a5b9e503e625893b31bfc8fff3c639759b` |
| `second-set/graded-means-finished` | `3c8a7fd8bb8c34a55613d229902de3d5305bba35` |
| `second-set/path-coverage-words` | `ad1e091b73e76c16398a1c55928c36ce6ee39cf3` |
| `second-set/this-week-for-a-teacher` | `5b56c10a9b936bd4a670414ec74fdf72aa456ad3` |
| `section-shares-add-up` | `a45b8d9781b80536258a5609a1ebf83006ab3e3c` |
| `sign-in/google-sign-in-blocked` | `05eb841625b61df45cf3d26bcf7d40395468882f` |
| `tied-medal` | `bff84d706f35aae32408f9003c68ace4fa5f48db` |

- **The browser list on `c9734b4b6bbe` was stopped** at 15:22 UTC with 6 of 80 jobs done, all six exit 0 (the large-text jobs, in the section below). Under a quarter done, so it moves here, by the lead's rule.
- **Running here, in this order:** the full platform suite in four shards, `tests/tools`, CI's plain checks, both builds, lint, budget and first load; then all 80 browser jobs, rig `0464cf0ad`.
- **Main's side:** its CI run 51364901775 had not finished; not cited.

## 2026-12-23: the six large-text jobs, in CI's fonts: exit 0 with both recuts

CI's own jobs, by `ci.mjs`, which mounts the packages, so the math fonts are not refused there. Stack with both recuts on `c9734b4b6bbe`, tree `3652477cec5d414a92da58a553ae9359e917ab28`, rig `933dde7ac`. The withdrawn cuts alone, rig `d0076d4e5`.

| Job (`studentShellLargeText.mjs`) | Stack with the recuts | The withdrawn cut alone |
| --- | --- | --- |
| `browser-large-text/1` | exit 0 | `no-skip-link-on-paper` `987266f0`: **exit 1**, 25 failures, every one the waiting link past the left edge |
| `browser-large-text/2`, `/3` | exit 0, exit 0 | not run |
| `browser-teacher-large-text/1`, `/2` | exit 0, exit 0 | not run |
| `browser-teacher-large-text/3` | exit 0 | `classes-before-repairs` `83274c2c`: **exit 1**, the same five lines as in Inter |

**Both reds were real, so both recuts stand:** `4c8cc717` and `55db9244`. Main alone passes all six: CI run 51305968648.

**The second font fault (the lead, 14:58 UTC) was here too.** This lane's own checks ran from worktrees whose `node_modules` was a link: all 20 math font faces were refused. With a real copy all 20 load, and `checks/check.mjs` was run again on main and on the stack with both kinds of font right: every row reads exactly as in the table below. The pictures were taken with neither font right.

## 2026-12-23: the font. Every layout result below this section was drawn in Inter and is NOT COUNTED

The shared rig drew in Inter; CI draws in DejaVu Sans, which is wider (the lead, 14:12 UTC; checked here with `fc-match`). **Not counted until run again:** every browser job named below that measures text, size or place, among them the recut's exit 0 on `browser-teacher-large-text/3`, the six large-text jobs for `no-skip-link-on-paper`, and the count of folds. All 19 pictures under `slice-patches/polish-top-twenty/` are in Inter too.

**Keep their result, "drawn in Inter", because they read behaviour:** `certify/capabilities`, `pass3-test-cycle-rich-tools`, `pass3-test-cycle-lifecycle`. They ran with the old cut of `classes-before-repairs`, and run again anyway in the list below.

**This lane's own checks (`checks/check.mjs`), run again in CI's fonts,** main `c9734b4b6bbe` against the stack with the recut (tree `3652477cec5d414a92da58a553ae9359e917ab28`). No row changed colour. Two patches have no row there: `course-table-says-what-it-does` (AD-2) and `google-sign-in-blocked` (AF-14); both change words only, and CI's own jobs are their layout check:

| Row | Main | Stack |
| --- | --- | --- |
| 34 champion's name | RED: cut by 6px, room title by 2px | GREEN: 0 and 0 |
| 35 two-line title | RED: lines 26.1px apart for 35.3px letters | GREEN: 42.4px |
| 36 tied medals | RED: two lines, up to 5px outside | GREEN: one line |
| 320 integrity box | RED: labels start at 617, 608, 550, 548 | GREEN: all at 412 |
| 339 section shares | RED: 101 | GREEN: 100 |
| 153 print | RED: 2 times on 4 sheets | GREEN: 0 |
| 159, 159-crash, 159-unread | RED | GREEN |
| 17, 143, 160, 162, 321, AD-1, AD-8 | RED | GREEN |
| 34-long and 159-fold (guards: right on main, and must stay so) | GREEN | GREEN |
| 333 (held draft, not in the stack) | RED | RED |

**CI's browser jobs, all 80, started again at 14:20 UTC** with the rig at `933dde7ac`, on that stack: the six large-text jobs first.

**On main `0d0883f236ff`** no patch file changes; main changed no file they touch. Each alone: ledger exit 0, its own changed platform tests exit 0. The stack with P18 is tree `dca6acd778f917714d4d5d9336d014267ee169e5`, ledger exit 0 above the P18 commit.

**Ran on that stack, exit 0 each:** `tests/tools` (2,031 of 2,031), the same 160 nearby platform test files as on `474dd9eef5ed` (1,714 of 1,714), `switchLedger.test.mjs` (14 of 14), CI's sixteen plain checks, both builds, lint and the first-load budget. First load by content: 47 compressed bytes more on each page, all of it `google-sign-in-blocked`. Not run there: the full platform suite, the emulator suites, the browser jobs.

| Patch, alone on `0d0883f236ff` | Tree |
| --- | --- |
| `projector-whole-letters` | `7189d95fb74de5099779246c1e63c5e14b7bd2ce` |
| `tied-medal` | `b99e70630f873436838ad8e037bd7b8aff62a658` |
| `integrity-box-aligned` | `9bb46a6e51ef029d14a6814692e4e0bcccc10d2d` |
| `section-shares-add-up` | `08e0e45a57fe55d781daf825a21c3dffce254f09` |
| `no-skip-link-on-paper` | `001880a95dca52de8209aae0d67a38e662bd1df0` |
| `second-set/classes-before-repairs` | `32c38ff6e18733741b0bb2795bf8b7b6338a6dda` |
| `second-set/demo-plain-words` | `67b43b435aba96bfba87de3788dc0a331d64690d` |
| `second-set/graded-means-finished` | `bcbc60389b0383b4ac44a9fd69ecba04ff1109c2` |
| `second-set/path-coverage-words` | `cda644049a6fcb80905d4f79d73c199c9b250094` |
| `second-set/this-week-for-a-teacher` | `c8164d3b8d7eb41a73f601467beffd34089350e9` |
| `administration/ai-check-plain-words` | `5d9d3242655f4a6cc8df9090abbcf156f81730ef` |
| `administration/course-table-says-what-it-does` | `e6f9fc94851f15154a6c2a8fef32b8b019fafd14` |
| `administration/reset-pin-looks-off` | `00c12606f8c9f6d963c5a45cd289e872900726b1` |
| `sign-in/google-sign-in-blocked` | `ae337cee84d915abbe637168b4eea12b8a2d4368` |

## 2026-12-23: `classes-before-repairs` RECUT: CI's own check was red with it. And main is now `474dd9eef5ed`

**Take `55db9244`; `83274c2c` is withdrawn.** `slice-patches/polish-top-twenty/second-set/classes-before-repairs.patch`, on main `480698680928`. **Waits for the owner's yes.** sha256 `55db92441fe7bcf7bce106abf88bcc8fed6b693942d420e35fe7f0bdc5d9460a`, tree after `9cb28c578d518fcafb98ae4cc70f099ae1edd384`. Server functions touched: none.

| `browser-teacher-large-text/3` (`studentShellLargeText.mjs --check=text,targetsize --teacher --shard=3/3`) | Exit |
| --- | --- |
| Main alone, `c9734b4b6bbe` | success, cited from CI run 51305968648 |
| The stack on `c9734b4b6bbe`, old cut in it | 1 |
| The old cut alone on `480698680928` | 1, the same five lines |
| **The recut alone on `480698680928`** | **0** |

- **What was red:** in Administration, Classes & rosters, "Exactly what is sent, who can read it, and how long it is kept" read as cut off. It is a fold inside a closed fold, so nobody sees it; the check counts every fold's title. The patch had made that box the last on the page, so the unseen title was measured 189px below the end of the card (on main, 3,628px above it).
- **Other folds inside a closed fold, on teacher screens:** counted with a scratch copy of the check (not pushed) on all 73 teacher scenes, at 1366 wide, at 200% text and at 320 wide, on the stack on `480698680928` with the recut. The check meets them in two places, and neither can be cut off as it stands: "Advanced" inside Create and Assign (three Assignments scenes: the page around it clips sideways only), and four in Rewards in a student's profile (that panel scrolls). The code has seven more places these scenes do not draw. Any of them could read as cut off if its box were moved to the end of a card that hides what runs past it.
- **What changed:** the inner fold is drawn only while the outer one is open. No check was edited. The opened box is the same picture, byte for byte, with the old cut and the recut.
- **Ran on the recut:** its three unit tests, the new one red with the old code; the four browser rows of 159, one of them new (`159-fold`: red on the old cut, green on main and on the recut); ledger exit 0.

**On main `474dd9eef5ed`** every other patch file and its sha256 is unchanged. No patch here touches `src/App.jsx`, `src/app/lazyScreens.js` or `vite.config.js`. Each alone: ledger exit 0, its own changed platform tests exit 0.

| Patch, alone on `474dd9eef5ed` | Tree |
| --- | --- |
| `projector-whole-letters` | `3821f875c898d6983f63c700827166f20e73efc1` |
| `tied-medal` | `560bca268d7421cc9e7620247c0a7f860b72b199` |
| `integrity-box-aligned` | `4fb8987706c966b9ca3101d30ab42c6c49945d6f` |
| `section-shares-add-up` | `5aeefabf4cfdcee862f9b80d8bb3dd72b5a53268` |
| `no-skip-link-on-paper` | `bc48492246e83a3874f4f1b9bbe8d35460b3ad24` |
| `second-set/classes-before-repairs` (recut) | `f3c0f35bb94930c0a732649883c6ec80b92fe7df` |
| `second-set/demo-plain-words` | `244ae222af44cd1290a5f65a90c4cc7e2f135f44` |
| `second-set/graded-means-finished` | `45630ded9eadf8bd75544355cfd11841f70f15f9` |
| `second-set/path-coverage-words` | `527c58706d9f55248ff5922d01af00f0c0f56f05` |
| `second-set/this-week-for-a-teacher` | `925ad737d9380afeaae2942ec4a78ecdf804c834` |
| `administration/ai-check-plain-words` | `ec50bf42a0a97b1f0a72a73aaa17eae3c26cd02d` |
| `administration/course-table-says-what-it-does` | `89bc586c63991d202282298031c1076ec9e59ffa` |
| `administration/reset-pin-looks-off` | `9f5c6f8d52be3d5396f09c53a0917c2f32885112` |
| `sign-in/google-sign-in-blocked` | `e62bfa4b6a0b8fdd87092489db1a8b63613fb2a9` |

| Ran on the stack, tree `82854c69f69d4dffe8626df311d19b57260cc258` (P18's `MathToolsLab.jsx` and all fifteen) | Result |
| --- | --- |
| The platform tests that name a file these patches touch, those they add or edit, and `switchLedger.test.mjs`: 160 files | exit 0: 1,714 of 1,714 |
| `tests/tools/*.test.mjs` | exit 0: 2,031 of 2,031 |
| CI's plain checks (the sixteen listed in the section below), `build`, `build:firebase`, `lint`, first-load budget | exit 0 each |
| Switch ledger, above the P18 commit | exit 0 |
| First load, by content, main to stack | 47 compressed bytes more on each of the three pages, all of it `google-sign-in-blocked` |

- **Not run on this base:** the full platform suite (it ran on `c9734b4b6bbe`, with the old cut in the stack), the emulator suites and the emulator-backed browser jobs. These patches touch only `src/`, tests and pages.
- **The browser jobs on `c9734b4b6bbe`** go on, on the stack with the old cut: at 13:35 UTC 17 passed and 1 was red (the one above). **After the recut only `browser-teacher-large-text/3` has been run again**, not the others that open this page.
- **`no-skip-link-on-paper` (`4c8cc717`), all six large-text jobs:** student 1, 2, 3 and teacher 1, 2 exit 0 on the stack. Teacher 3 was red only by the five lines above.
- **Main's green run to cite is now 51305968648 on `c9734b4b6bbe`:** 101 jobs passed, 3 skipped (nightly).

## 2026-12-23: main is now `5e709c6d28ac`: nothing recut, and the full suite's results

**The patch files and their sha256 are unchanged on `5e709c6d28ac`.** It differs from `c9734b4b6bbe` in four files, and no patch here touches any of them. **CI's browser jobs are still running**, so nothing here is called ready.

| Patch, alone on `5e709c6d28ac` | Tree |
| --- | --- |
| `projector-whole-letters` | `f03a2744a80cf8d840dfaccbe974bfd9064b7282` |
| `tied-medal` | `3139f692b981b762c7b14bd381a83c6df2fb8e92` |
| `integrity-box-aligned` | `f62001ee7de428cb1e49a2447919a60d288abd55` |
| `section-shares-add-up` | `81a6853d6f5b1fb14efcebd37cbcd6e3ce55b8e6` |
| `no-skip-link-on-paper` (`4c8cc717`) | `ce805e5fb052e4011b2c3edcd5fee64f51796bd9` |
| `second-set/classes-before-repairs` | `98a647bf172e082a3f845cf67270cccc9ec3cfa9` |
| `second-set/demo-plain-words` | `aa5915a58c8f68722647d886af7778b6a5611d12` |
| `second-set/graded-means-finished` | `440935aa648d15fee2b2e84ae3172fd2f13028f1` |
| `second-set/path-coverage-words` | `53bb2c6abf5ade75f8f2cc82827816cb38321a9f` |
| `second-set/this-week-for-a-teacher` | `8feec66afb345d878f5d5518efa83df4a83d8721` |
| `administration/ai-check-plain-words` | `2c591c96ee3e4ef044124e0d2ace52d3def090da` |
| `administration/course-table-says-what-it-does` | `cefafafb65b18b139d04f8b678c845bb7c456423` |
| `administration/reset-pin-looks-off` | `8e22cd6031b834fb431b89d20fc7a36e1291368d` |
| `sign-in/google-sign-in-blocked` (held) | `07c8b93ad198b63725743cbbe268c56414ea55e5` |

Each alone: ledger exit 0, its own changed platform tests exit 0. The fifteenth, `math-tools-opens-on-its-list`, needs P18, which is not on main. The stack (P18's `MathToolsLab.jsx` and all fifteen) is tree `67e9a0eeb2e2ceb3076c1b9958761a6217cc26e5`; its diff is the same, line for line, as the one tested on `c9734b4b6bbe`.

| Ran on the stack | Base `c9734b4b6bbe` (tree `b8ece181`) | Base `5e709c6d28ac` (tree `67e9a0ee`) |
| --- | --- | --- |
| `tests/platform`, four shards | exit 0, 0, 0, 0: 22,244 tests, 22,242 passed, 0 failed, 2 skipped | not rerun |
| `tests/platform/switchLedger.test.mjs` | in the shards | exit 0: 14 of 14 |
| `tests/platform/algebra2RichReviewTools.test.mjs`, the platform test that names the file main changed | in the shards | exit 0: 7 of 7 |
| `tests/tools/*.test.mjs` | exit 0: 2,029 of 2,029 | exit 0: 2,031 of 2,031 |
| `release:path:verify` | exit 0 | exit 0 |
| Algebra seeds; path release authority; DOK metadata; challenge quality; DOK coverage | exit 0 each | exit 0 each |
| Digital SAT; ACT; TSIA2; CCMR seeds; TSIA2 seed | exit 0 each | exit 0 each |
| `validate:authoring-v5`; assignment authoring boundary; legacy assignment source; theme colors; answer acceptance | exit 0 each | exit 0 each |
| `build`; `build:firebase`; `lint` | exit 0 each | exit 0 each |
| First-load budget | `--report` only, exit 0 | exit 0, without `--report` |
| Switch ledger | exit 0 above the P18 commit | exit 0 above the P18 commit; exit 1 from main itself, because P18's change is a scratch commit with no ledger record |

- **First load, by content, main to the whole stack on `5e709c6d28ac`: 47 compressed bytes more** on sign-in, student Home and teacher Home. That equals `google-sign-in-blocked` measured alone, which is held for that reason.
- **Main's side is not cited yet.** Its CI runs are 51305968648 (`c9734b4b6bbe`) and 51319766208 (`5e709c6d28ac`); neither had finished when last looked at.
- **CI's browser jobs, base `c9734b4b6bbe`, 80 in all, at 11:46 UTC:** 2 passed (`browser-accessibility-ratchet`, `browser-accessibility-contrast-and-targets`), none red, the rest running or waiting.
- **Not run:** the emulator suites. No patch touches a server function or a rule.

## 2026-12-23: every waiting patch on the new main `c9734b4b6bbe`

**No recut needed: the patch files and their sha256 are unchanged.** Main changed none of the files they touch. Fourteen apply alone, each with ledger exit 0 and its own changed tests passing. The fifteenth, `math-tools-opens-on-its-list` (row 162), sits on P18, which is not on this main, so it is only in the stack.

| Patch, alone on `c9734b4b6bbe` | Tree |
| --- | --- |
| `projector-whole-letters` | `b5ce8f2ed41ab0b9f2d7ee2f64b7423b682bff23` |
| `tied-medal` | `7ceeab318fe140aea91378b68a84b28e5822080e` |
| `integrity-box-aligned` | `e0d91150b47b1284d9ed695ac897248c3bf8e9ef` |
| `section-shares-add-up` | `0231bcd47372599cf771ee7a0fa78afad6547b54` |
| `no-skip-link-on-paper (recut)` | `342cf0de4f8f356edfa4e7ff1e8de525cf5011eb` |
| `second-set/classes-before-repairs` | `9b95c9d0b08e78326b765e55c223d609aa814618` |
| `second-set/demo-plain-words` | `62a550eccc479d93518a03be028a56fbe6462546` |
| `second-set/graded-means-finished` | `368c137ea0afa1989b08c7c86f3ff2273c19bdd4` |
| `second-set/path-coverage-words` | `3c019cb3ce0f5cb643c6290f5e0faac2a6e4ae6a` |
| `second-set/this-week-for-a-teacher` | `a17be8e86b2c30fd6b8c209b05aecef470764e2f` |
| `administration/ai-check-plain-words` | `75ec70c489fd83ff29594bf882e54098f11b8e20` |
| `administration/course-table-says-what-it-does` | `2602133a57c9c8719b3f5f459efe49e544e4c999` |
| `administration/reset-pin-looks-off` | `6240681641aba8c6ab883321d25cd0a356f22f56` |
| `sign-in/google-sign-in-blocked` | `df15482732f95ad7e11d781a6f89a65a54f7c540` |

- **The stack:** P18's `MathToolsLab.jsx` and all fifteen, tree `b8ece1815912a85329e9e722d5058a904d51f2b5`, ledger exit 0.
- **Running on the stack, in this order:** the platform suite in four shards, `tests/tools`, CI's plain checks, then CI's 80 browser jobs. The browser run on the old main was stopped for this, with one job finished (`browser-accessibility-ratchet`, pass).
- **Main's side:** to be cited from main's own CI on this commit, run 51305968648, which had not finished at 10:20 UTC.

## 2026-12-23: `no-skip-link-on-paper` RECUT: CI's own check was red with it

**Take `4c8cc717`; `987266f0` is withdrawn.** The lead's new rule found it: `tests/browser/studentShellLargeText.mjs --check=text`, which CI runs on student and teacher screens, failed on nearly every screen with the patch. It moved the waiting link 600px off the left edge, and that check fails any words past either side. This lane had not run it, and neither the audit nor the full platform suite could show it.

`slice-patches/polish-top-twenty/no-skip-link-on-paper.patch`, on main `2e9ff54b9927`. **Waits for the owner's yes.** sha256 `4c8cc7176ca5469f81dac0229cb95bc27e6e587f2ec37689927f4f329f4e371b`, tree after `f066a149235832d6c064f39c6db26a8ef6c0d1c8`. Server functions touched: none.

- **What it does now:** the link is pinned to the screen only while a keyboard is on it. A pinned box is printed on every sheet; this one no longer is. The link waits and appears in the same places on screen as today.
- **First load, by content: 0 bytes** (the withdrawn cut added 1, so there is no byte for the owner to accept).
- **Ran:** browser check 153, now on the page as the browser prints it: main prints the words 2 times on 4 sheets, the patch 0; the keyboard link stands at 8, 8 as on main, also with the page scrolled. The large-text check on student Home, the secure exam and teacher Home and class: exit 0. Its test, red with the old rule back; ledger, lint, build and budget clean. **Not yet run on it:** the whole list of CI's checks (running now on the stack) and the full platform suite.
- **Already inside another patch:** the polish-fixes lane's landing file `04-GROUP-4-action-center-contacts-exams-print.patch` carries the withdrawn cut (that lane's README says so). It needs this one in its place.
- **Beside the others that touch `src/index.css`,** both orders: only the ledger record conflicts (keep both entries) with `05-A11Y-I-ANSWER-BOX`, `POLISH-33-PAGE-WIDTH`, `POLISH-COMBINED-SIX`; `07-A11Y-L-BOX-EDGES` and `11-A11Y-U-WARMUP-BANNER` do not apply to this main by themselves. The rest are not on this main.

## 2026-12-23: CI's browser checks on every waiting patch: RUNNING

The lanes lead's rule of 07:46 UTC: a patch is not delivered until the browser checks CI runs on its files have run, on main alone and with the patch. **This lane had not done so**, but for the lab part of `workViewOpenerCover.mjs` and one accessibility scene for row 162. Until the table is here, none of this lane's patches counts as delivered under that rule.

- **Tree:** main `2e9ff54b9927`, P18's `MathToolsLab.jsx`, and this lane's 15 waiting patches: `9b9f0849a33838b9f0dddb0d7994ac22350ddc18`. 
- **Main's side:** cited, not run here: CI's run 51261092933 on exactly `2e9ff54b9927`, a success with no failed job. A check that is red on the stack will be run on main here too.
- **The planner** (`scripts/ci-changed-areas.mjs`) would run ten of the fourteen workflows for these files, whole. The single-tool checks in them follow after the first list.
- **Now, all of it:** with the shared runner's `ci.mjs` (`claude/lane-safari-firefox-walk` at `896cbc2f7`), which runs CI's own jobs: 80 jobs, 242 commands, on the tree with the recut, `02b03e62b5e6ef343d1302580588576e45fb9cb6`. Started 10:00 UTC.
- **First pass, replaced by this one** (old tree, older runner, stopped at its two-hour limit): 26 passed, 3 red. Two were the print patch above. In three checks one screen, the secure exam's start, could not open: the older runner served its own config on port 5199, not the stubbed one CI starts. With CI's config it opens and passes.

### Existing checks these patches edit

Two of the fifteen patches edit five files; the other thirteen edit none.

| Patch | File and line | Old | New | Main's own copy on the patched code |
| --- | --- | --- | --- | --- |
| `path-coverage-words` | `tests/platform/pathReleaseV2AdminWiring.test.mjs:146` | finds the block by "Deprecated: one-shot course refresh" | "Older way: refresh one course at once" | exit 1, that one test |
| `path-coverage-words` | `tests/platform/teacherScreensAccessibility.test.mjs:149` | "Accommodation delivery by tool" | "Supports each kind of question offers" | exit 1, that one test |
| `math-tools-opens-on-its-list` | `tests/platform/accessibilityCertificationContract.test.mjs:155`, `:481`, `:484`, `:485` | a comment | the comment, and three asserts added; none removed | exit 0 |
| `math-tools-opens-on-its-list` | `tests/browser/accessibilityTeacherScreens.mjs:381` to `:397` | relies on the Lab opening its first tool | picks the Transformations Lab from the list and opens "Technical details", so the same things are audited | exit 0 on tree `8901f64d9a85`; it then has no tool open to audit |
| `math-tools-opens-on-its-list` | `tests/browser/workViewOpenerCover.mjs:222` | closes the first tool's Work View | picks that tool, then closes it | exit 1 on tree `8901f64d9a85`: "no opener to read on transformationsLab" |

## 2026-12-23: AF-14, HELD; the 11-byte recut is TAKEN BACK

`slice-patches/polish-top-twenty/sign-in/google-sign-in-blocked.patch`, on main `2e9ff54b9927`. **Waits for the owner's yes: the words and the bytes.** sha256 `b99fb430ac58d791758d7a261bdde2b0924b47eb9e2e30f7254393fc2ac31b12`, tree after `abc81bf9d547d1fd5c21e6f42e89a3157147458f`. One line in the list of sentences in `src/auth/authErrorText.js`; no code changes. Server functions touched: none.

| Today | Proposed |
| --- | --- |
| Firebase: Error (auth/internal-error). | This network may be blocking Google. Use your ID and PIN, or your email and password. |

- **First load, by content: 47 compressed bytes more** on sign-in, the student's Home and the teacher's Home (46 on top of P36). With "Use another way to sign in." it is 40.
- **The recut `b4eab056` is withdrawn.** It reached 11 bytes by taking a check out of the function, and this lane wrote that the check could never matter. That was not proved. The check stops a bare code from being shown as a sentence. Today's codes come from a fixed list in the library, none with a space in it, so the check is not reached today; but a code with a space in it would then be shown as it is. The 299 pairs had no such code. With them added, 8 of 532 pairs differ.
- **Loading the sentence only when Google fails** costs 85 to 94 bytes: the code that fetches it is on the first load.
- **Ran:** its test, red with the line removed; seen on the emulator rig, which refuses Google for real, as a teacher and as a student; ledger, lint and build clean; the full suite alone, four shards, exit 0 each: 22,166 tests, 22,164 passed, 0 failed, 2 skipped (they need the Firestore emulator).
- **Beside the first-hour lane's `sign-in-no-firebase-text` (P36, `21b79b2b`):** P36 covers half: it would say "Something went wrong. Try again.", and trying again does not help on a network that blocks Google. The two clash only in the ledger record (keep both entries); both patches' tests pass together.
- **Rarely the same code means an answer the sign-in library could not read.** The sentence would then name Google by mistake.

## 2026-12-23: the last three walks: AI check, Google sign-in, the reset

**How:** as below, on main `2e9ff54b9927`, on the emulator rig's made-up project and nothing else. "proved" first; nothing outside answered.

| Row | Where | What a person sees | Embarrassing | File | Smallest change |
| --- | --- | --- | --- | --- | --- |
| AF-14 | Sign-in, teacher or student, Continue with Google, where the network refuses Google's script | "Firebase: Error (auth/internal-error)." and no window. Seen here because the rig refuses every outside address; a school filter that refuses the same address should show the same | yes | `src/auth/authService.js` | "Google sign-in could not open on this network. Use your student ID and PIN, or tell your teacher." |
| AF-15 | Pre-production reset, after "Lock Bulk Reset for Production" | The page says the reset is locked, and under it still shows a red box "What will be permanently deleted", a phrase to type and the reset button, switched off. The live school never sees those: there only the lock is drawn | no | `src/components/admin/PreproductionReset.jsx` | Once locked, show only what the live school shows |

| Walked | What happened |
| --- | --- |
| The AI check, with no key on the server | The real server's reply is the one AD-1's recut now folds away: a command to type. With a key it needs an outside service, so that stays unwalked |
| Google sign-in, the window | Cannot open here (AF-14) |
| Google sign-in, the server's half, with the emulator's made-up accounts | A listed teacher is let in as a teacher. An unknown account is asked to link. A wrong class code is refused in plain words; the right one links the student, who is then known |
| The reset | Off until the box is ticked and the phrase typed in capitals. It removed the 9 made-up students, their sign-ins, the lesson and the class code, and kept the class, the settings and the teachers. A student whose page was open is back at sign-in after a reload |
| The production lock | Locked, and says so |

A reset matter: detail with the lanes lead.

## 2026-12-23: the last group, on accounts that have WORK in them

**How:** as below, on main `2e9ff54b9927`. "proved" first; nothing outside answered. The made-up work (3 lessons, 3 students' answers, an extension, an excusal, an extra attempt) was written straight into the emulator. **One stored time was moved back** to 14 December in the emulator, because retiring the shared copy waits for a full school day.

**Everything did what it says.** Three rows, none cut:

| Row | Where | What an administrator sees | Embarrassing | File | Smallest change |
| --- | --- | --- | --- | --- | --- |
| AF-11 | Evidence & mastery access, Check, with 5 records to update | "Not ready — finish assigning teachers of record, then run this again", in red, though it has just said that no class is without a teacher. What is needed is the button beside it, Backfill record access | yes | `src/components/admin/ClassesAdmin.jsx` | When no teacher is missing: "Not ready. Press Backfill record access." |
| AF-12 | Combine with another account, two accounts with work | The table heads break inside words: "Assignmen / t", "accoun / t" | no | `src/components/admin/CombineAccountsDialog.jsx` | A least width on the table, as AD-15 |
| AF-13 | Students' own assignment controls | Times in computer form: "Waiting for 2026-12-24 to end (2026-12-25T06:00:00.000Z)". "1 assignments would be stripped" | no | `functions/shared/overrideRetirementGate.mjs`, `src/components/admin/StudentControlsMigrationCard.jsx` | The date in words; "1 assignment" |

| Step | Written |
| --- | --- |
| Backfill record access | the class and teacher on 5 records of work; a second check finds none |
| Move extension details | an audit line only: the server had already moved them when the lesson was written |
| Class-scoped lists, then opening: on, off | one setting. The student's lessons opened as before with both on. Turning them off in the wrong order is refused, and says why |
| Student controls: copy, record, retire, strip dry run, strip, roll back, restore | each its own record. The strip took both students' controls off the lesson and kept a copy; the restore put the same four back |
| Combine two accounts that both have work | the higher grade of each lesson is kept (100 stays over 25; 25 becomes 100; a lesson only one had is copied); the retired account keeps its own; one merge record |

A save on a shared setting can be lost; detail with the lanes lead.

## 2026-12-23: what FOLLOWS a save in Administration

**How:** main `e9327740ce0d`, built, on the shared sealed rig (`41504acce`), with the real server functions and rules on local emulators, project `demo-browser-walk`. The rig said "proved" before a page opened, and nothing outside answered. One made-up teacher, one class, nine made-up students, emptied and made again before each of three runs. 1366x768. Every database record was read before and after each step. Scripts: `slice-patches/polish-top-twenty/checks/after-a-save/`.

**Ranked. None is cut:** the files are other lanes', the integrator's or the server's. Every change waits for the owner's yes.

| Row | Where | What an administrator sees | Embarrassing | File | Smallest change |
| --- | --- | --- | --- | --- | --- |
| AF-1 | Administration, any save on Classes & rosters or Accounts & sign-in | The answer appears at the top of the page, out of sight. Create a class: 2,538 px above the window. Reset PIN: 758 px. Grant a teacher: 1,716 px. Refusals too: "9 students are still in this class" is 2,564 px up, so Delete seems to do nothing | yes | `src/components/admin/ClassesAdmin.jsx`, `src/SignInAccess.jsx` | Say it in the corner notice the bell schedule already uses. Row 159 shortens the way on Classes, and does not cure it |
| AF-2 | Roster migration check, Run migration, in a school with one class | It made a class for every period nobody has: 7 empty "Algebra I" classes with no teacher. The box says a run over a migrated school changes nothing. The check before it says "Classes created 7" and "Nothing was written" together | yes | `functions/accountsFunctions.js`, the migration plan; words in `ClassesAdmin.jsx` | Make a class only for a period that has students. That is a server change. Words alone: "Classes it would create" |
| AF-3 | Revoke a teacher who has a class | The class and its students keep that teacher, and nothing says so. Edit then shows "No teacher yet", and saving is refused: "Add them under Teachers first". No screen is called Teachers | yes | `src/components/admin/ClassesAdmin.jsx`, `src/SignInAccess.jsx`, the reply in `functions/` | On Revoke, say how many classes and students they still have; mark that teacher in the class list |
| AF-4 | Archive a class that has students | Its teacher signs in and reads "No classes yet. Create a class in Administration", over a live room that still says "9 need a look". Its student reads "Nothing assigned yet" | yes | Home and the student screens: not this lane's | For the teacher: "Your class was archived by an administrator." |
| AF-5 | Create a class with a name and period that exist | A second "Geometry, Period 2" is made without a word, and the two cannot be told apart | yes | `src/components/admin/ClassesAdmin.jsx` | Ask once: "There is already a class with this name and period." |
| AF-6 | Class & Bell Schedule, both saves | Course table: "Course settings saved. Honors preflight now follows these class designations." Bell times: a start with no end, and "Meets" not ticked, is saved in green | yes | `src/app/teacher/controls/classSettingsControls.js`, `src/components/teacher/ClassScheduleSettings.jsx` | Plain words: "Saved." Beside a period with half its times: "Add an end time." |
| AF-7 | Teacher accounts, Grant teacher access | "someone@nowhere can now sign in as a teacher." A slip in typing is accepted as readily as a good address | no | `src/SignInAccess.jsx` | Refuse an address with no dot after the @ |
| AF-8 | Classes, Delete on an empty class | Gone on one click. Deactivating a student asks first; this does not | no | `src/components/admin/ClassesAdmin.jsx` | The same second click Deactivate has |
| AF-9 | Accounts, Save class with nothing changed | "was moved to Algebra I, Period 1", the class they were in, and a line in the audit log | no | `src/SignInAccess.jsx` | Keep Save class off until another class is chosen |
| AF-10 | Combine with another account | "District ID: changes from 9111366 to 9111366", "0 other assignments only on … are not touched" | no | `src/components/admin/CombineAccountsDialog.jsx` | Leave out a line that says nothing changes |

**What each step wrote to the emulator:**

| Step | Written |
| --- | --- |
| Create a class; delete an empty one | the class made, or removed; one audit line each |
| Delete a class with 9 students | nothing: refused, with the reason |
| Change the class from Period 1 to Period 4 | the class, and the period on its 9 student records |
| Move a student; remove from a class; put back | class, teacher and period on that student's record; one audit line each |
| Deactivate, reactivate a student | status on the record. Their sign-in is refused in plain words, then works again |
| Archive, restore the class | the class's status only. Students keep the class |
| Create a student; the same number again | the record and its ID entry; the second is refused |
| Reset a PIN | the PIN is removed. The student is told "Your teacher reset your PIN. Enter your class code and choose a new one.", and did |
| Edit a name; edit a district ID | those fields, and an audit line each |
| Grant, revoke, restore a teacher | the teacher's entry and sign-in. A revoked teacher is signed out and told "That account has been disabled. Ask your school administrator." |
| Combine two accounts | the retired one is switched off, out of its class and signed out; a merge record; one audit line |
| Permanently delete a student | the record and its ID entry are gone; one audit line without the name |
| Course table, Period 1 to Algebra II | one school setting. **No class and no student record changed**, which is what AD-2's sentence says |
| Bell times, Period 1 at 08:05 | one school setting |
| Crash reporting on; off and delete | one setting; one audit line each |
| Run migration | 7 classes (AF-2); one audit line |
| Backfill record access; Move extension details | an audit line only: this made-up school has no work in it |

**Not walked:** the AI check (it needs an outside service); Google sign-in; the steps of "Students' own assignment controls" after the first; the class-scoped switches; the pre-production reset; repairs on a school that has work in it; accounts combined when both have work.

Three matters about accounts went to the lead by message only.

## 2026-12-23: audit three on the last four

| Patch | Verdict | State |
| --- | --- | --- |
| `classes-before-repairs` (159), `83274c2c` | CONFIRMED | Waits for the owner's yes |
| `math-tools-opens-on-its-list` (162), `b3b610b6` | CONFIRMED | Waits for the owner's yes, and for P18 |
| `course-table-says-what-it-does` (AD-2), `08c86981` | TAKE | Waits for the owner's yes |
| `ai-check-plain-words` (AD-1), `602dee71` | TAKE WITH ONE CHANGE: with no AI key on the server, the reply is itself a command and the open box printed it | Recut: `3cf5c144dbdb07fe6280e696f5ec0ad5228a3f05a7b05dd76f712b9824c437d0`, tree `08434e1873b443174d0c15c11fc4bb6c95ae7b47`, for the difference check |

**The suite on 159 and 162 together** (main `44403d0d1fe9` with P18's file, tree `640c7c41beb1612aa18b994035319ecd0282a457`), alone, four shards, exit 0 each: 22,163 tests, 22,161 passed, 0 failed, 2 skipped (the two that run only inside the Firestore emulator).

**On main `2e9ff54b9927`:** every waiting patch of this lane but the held `inspector-question` draft applies with `git apply --3way`, ledger exit 0. No test was run again there.

**The recut:** the audit's one line, and a test that draws the page with the server's own reply (red without the line). Ledger and lint clean. On main `e9327740ce0d` with `reset-pin-looks-off` (tree `fb70f5a21916ac49f90c8eaa67a530e0e414eda3`): build clean, 0 bytes on the first load and no file changed. Browser check AD1, given the server's own no-key reply: red on main (the command is in view), green with it. The full suite on the two, alone, four shards, exit 0 each: 22,163 tests, 22,161 passed, 0 failed, 2 skipped (the two that run only inside the Firestore emulator).

## 2026-12-23: AD-8 cut, DELIVERED FOR AUDIT

`slice-patches/polish-top-twenty/administration/reset-pin-looks-off.patch`, on main `e9327740ce0d`. Waits for the owner's yes. sha256 `f060207cb96bff2a11c9043de1ec79065500556b31518f4ac17d973786a04998`, tree after `4fd4263daed2f55ae9f443a3968cb3e3cfaead5d`. One line of `src/SignInAccess.jsx` (509): "Reset PIN" is drawn faded for a student with no PIN, when it is already switched off. Server functions touched: none.

- **Ran:** its test, red with the fix removed; switch ledger, exit 0. Build and first load with the AI check recut: clean, 0 bytes. Browser check AD8: red on main (28 of 28 buttons look other than they are), green with it. The full suite with the AI check recut, alone, four shards, exit 0 each: 22,163 tests, 22,161 passed, 0 failed, 2 skipped (the two that run only inside the Firestore emulator).
- **Beside the 13 other patches in that file, both orders, `git apply --3way`:** the source never conflicts with those that apply to this main. The one clash is the ledger record `docs/plans/switch-ledger/src/SignInAccess.jsx.json`; keep both entries. Seven do not apply to this main at all, with or without this one; none of them touches this button.

## 2026-12-23: audit three on the re-cuts and row 162

| Patch | Verdict | State |
| --- | --- | --- |
| `demo-plain-words` (143), `f189fbb9` | CONFIRMED | Waits for the owner's yes |
| `this-week-for-a-teacher` (321), `f58546d7` | CONFIRMED | Waits for the owner's yes |
| `classes-before-repairs` (159), `93cd9b08` | TAKE WITH ONE CHANGE: crash counts that cannot be read are said at the top, not out of sight | Recut: `83274c2c`, CONFIRMED |
| `math-tools-opens-on-its-list` (162), `38024e87` | TAKE WITH TWO CHANGES: `workViewOpenerCover.mjs` chooses the tool; the accessibility scene opens the fold | Recut: `b3b610b6`, CONFIRMED |

This lane had missed that `workViewOpenerCover.mjs` relied on the first tool opening by itself; the audit found it. New words for the owner's yes: "Crash counts could not be read:" and the reason.

**What ran on the re-cuts.** Each patch rebuilds its tree from its base. Behind the proven block, no page asked for an outside address.

| Check | Without the change | With it |
| --- | --- | --- |
| Row 159, the read of the counts made to fail | red: the reason is 4,348 px down, and "No failures have been reported." is also said | green: 233 px down, said once |
| Row 159, classes first; a crash alert first | | green, green |
| Row 162, `workViewOpenerCover.mjs --check=cover --only=lab` | red at 1366x768: 25 openers, "no opener to read on transformationsLab" | passes at all 7 sizes, 26 openers each |
| Row 162, accessibility scene `teacher-math-tools` with the fold open | | passes on desktop and phone, 0 findings |
| New test lines | red with the fix taken out (each patch) | green |

Ledger and lint: exit 0. First load by content: row 159, 0 bytes and no file changed; row 162's change is in tests only, so it was not measured again. No other lane's patch was found in `PlatformHealth.jsx` or `workViewOpenerCover.mjs`.

**This lane's own check had a trap, now closed:** `check.mjs` given a row name it did not know ran nothing and still exited 0. It now exits 2 and says so.

## 2026-12-23: the Administration walk, second round (phone size, and the pasted list)

**How:** the in-memory test school on main `e9327740c`, as its administrator, outside hosts blocked and the block seen working first. Phone is 390x844. The pasted list is switched off on main; it was switched on in a scratch copy only, and stopped at "Confirm and create", which was not pressed. No screen is wider than the phone.

| Row | Where | What an administrator sees | Embarrassing | File | Smallest change |
| --- | --- | --- | --- | --- | --- |
| AD-15 | Paste a list, after Preview, phone | Names, IDs and headings break inside words: "Av / ery", "Bla / ke", "Distri / ct/SI / S". On a computer "Line" breaks too: "Lin / e" | yes | `src/components/admin/PastedRosterDialog.jsx` | A least width on the table; its box already scrolls sideways |
| AD-16 | Paste a list, Preview with no class chosen | Every good row turns red, "Will not be sent: Choose a class for the list", and the button reads "Create 0 accounts…" | no | the same | Keep Preview off until a class is chosen, and say so once |
| AD-17 | Paste a list, all steps | The period twice: "Algebra I — Period 1 · Period 1", as in AD-14 | no | the same | As AD-14 |
| AD-18 | Accounts & sign-in and Assignment AI health, phone; Paste a list, every size | Long paragraphs and field labels are centred; boxes beside them are not | no | `src/SignInAccess.jsx`, `AssignmentAiHealth.jsx`, `PastedRosterDialog.jsx` | `textAlign: 'left'` on the outer box of each |
| AD-19 | Accounts & sign-in, phone | 28 students make a page 16,708 px long, with teacher accounts at the end | yes | `src/SignInAccess.jsx` | AD-6 first; a shorter list is a design question |
| AD-20 | Path content coverage, phone | Code names break inside words: "regressionCa / lculator" | yes | `src/components/teacher/PathCoverageAudit.jsx` | Row 152's plain names (audited) replace the codes; not looked at on a phone with that patch |

None is cut. The pasted list belongs to the pasted-list-rostering lane, whose patch is in that file. Picture: `slice-patches/polish-top-twenty/administration/pictures/pasted-list-phone.jpg`.

**Still not walked:** anything after a real save, archive, delete, repair run or AI answer, and combining accounts: the test school has no stand-in for those server calls.

## 2026-12-23: the Administration claims, for the integrator's order

AD-5 to AD-10 and AD-14 are not cut: those two files are the integrator's and the district admins lane's. Each row has the smallest change that would do. All wait for the owner's yes.

| Row | File and line on main `e9327740c` | Today | Smallest change |
| --- | --- | --- | --- |
| AD-5 | `src/components/admin/ClassesAdmin.jsx:383` and `:501` | "under Sign-in access" | "under Accounts & sign-in", the tab's own name, in both places. Words only |
| AD-6 | `src/SignInAccess.jsx:578` | Teacher accounts after every student | Move the "Teacher accounts" section above "Student accounts" (`:383`). It is a move of one block; other lanes' patches in this file should go in first |
| AD-7 | `src/SignInAccess.jsx:291` | "Root administration is server-authorized. Manage teacher access, student accounts, permanent erasure, and the administrative audit trail here." | "Manage teacher accounts, student accounts, permanent deletion and the record of what administrators did." |
| AD-7, second line | `src/SignInAccess.jsx:296` | "the only number grade exports to TEAMS use" | "the only number grade exports use" |
| AD-7, third line | `src/SignInAccess.jsx:315` and `:325` | "district/SIS student ID", "District/SIS Student ID" | "district student ID", "District student ID" |
| AD-8 | `src/SignInAccess.jsx:509` | For a student with no PIN, "Reset PIN" is switched off but looks like a live button; only pointing at it says why | **CUT**, held: `reset-pin-looks-off`. Taken back at first, then seen again in the phone pictures |
| AD-9 | `src/SignInAccess.jsx:670` | the stored name with its underscores removed: "sis student id set" | A short list of names to words beside the table ("District ID changed", "Class archived"), and the stored name as now for any other. The stored record does not change |
| AD-10 | `src/SignInAccess.jsx:326-327` | example text in two empty boxes | Example text in two empty boxes uses invented names. **Already cut by the polish fixes lane**, see below |
| AD-14 | `src/SignInAccess.jsx:328` and `:472` | "Algebra I — Period 1 · Period 1" | Add the period only when the class's name does not already have it |

**AD-6 and AD-11** are findings for the integrator and the owner, not patches.

**AD-10, no patch from this lane.** A two-line patch was cut and is not delivered, because `slice-patches/SAMPLE-NAME-IN-CREATE-ACCOUNT.patch` on `claude/lane-polish-fixes` (`64285ae0e6814dbeb5d30abcb1dd6ee88aef217d42fd8980da42555211a21473`) changes the same two lines and three more files. Tried here on main `e9327740c`: it applies with `git apply --3way`, its 3 tests pass, and 1 of them fails when today's `SignInAccess.jsx` is put back.

## 2026-12-23: the Administration walk, first round

**How:** the in-memory test school on main `44403d0d1fe9`, as its administrator, at 1366x768, with outside hosts blocked and the block seen working first; no outside request was tried. Fifteen screens opened. **Not walked:** what follows a real save, archive, delete, repair run or AI answer, because the test school has no stand-in for those server calls; combining accounts; the pasted roster (switched off); phone size.

| Row | Where | What an administrator sees | Embarrassing | File | State |
| --- | --- | --- | --- | --- | --- |
| AD-1 | Administration, Assignment AI health, Run AI connection check | It speaks of credentials, entitlements and egress; a failed check gives a command to type into a terminal | yes | `src/components/admin/AssignmentAiHealth.jsx` | **CUT**, `ai-check-plain-words` |
| AD-2 | Class & Bell Schedule, "Course & rigor by class" | Period 3 reads Algebra I while the class of Period 3 is Algebra II. Saving a change here changes nothing for a class | yes | `src/components/teacher/ClassCourseSettings.jsx` | **CUT** (words), `course-table-says-what-it-does`. Removing the table is the owner's to say |
| AD-3 | The same table | No Grade 6, 7 or 8 to choose, though a class can be created for them | no, once AD-2 is in | `src/platform/rigor/courseProfiles.js` | Claim |
| AD-4 | Administration, Classes & rosters, the four repair boxes | "Backfill record access", "Strip dry run", "deploying the scoped rules": 2,700 pixels written for whoever runs the platform | yes | `src/components/admin/ClassesAdmin.jsx`, `StudentControlsMigrationCard.jsx` | Row 159 puts them below the classes. A page of their own is the owner's form B |
| AD-5 | Administration, Create a class, with no teacher yet | "Add a teacher under Sign-in access before assigning one." No screen has that name: the tab is "Accounts & sign-in". The same at the foot of the page | yes | `src/components/admin/ClassesAdmin.jsx` | Claim: the district admins lane has patches there |
| AD-6 | Administration, Accounts & sign-in | Teacher accounts come after every student account: about 5,900 pixels down with 28 students. A new administrator adds teachers first | yes | `src/SignInAccess.jsx` | Claim: patches from four lanes there |
| AD-7 | The same page, top | "Root administration is server-authorized", "permanent erasure", "SIS"; TEAMS named to a district that may not have it | yes | the same | Claim |
| AD-8 | The same page, a student who never set a PIN | "NO PIN YET" beside a "Reset PIN" button | no | the same | Claim: the button is off but does not look it |
| AD-9 | The same page, the audit log | Stored names in small letters: "sis student id set", "class archived" | no | the same | Claim |
| AD-10 | The same page, Create student account | The example name in the empty boxes is not an invented one. Kind: a name | yes | the same | The polish fixes lane has it |
| AD-11 | Anywhere in Administration | No page for the school or district: its name, time zone, terms or number of periods. The bell schedule is only in the teacher's menu, under Setup | yes | none | Claim: a missing page, not a polish patch |
| AD-12 | Path content coverage, below the table | "The SAT/ACT/TSIA2 action is atomic", "seed package", release names with long codes | yes | `src/components/teacher/PathCoverageAudit.jsx`, `PathReleaseV2Panel.jsx` | Claim: rows 152 and 160 cover the table only |
| AD-13 | Administration, first box | "Days are UTC." | no | `src/components/admin/PlatformHealth.jsx` | Claim: wait for row 159, which changes that file |
| AD-14 | Administration, Accounts & sign-in, the class lists | Each choice says the period twice: "Algebra I — Period 1 · Period 1" | no | `src/SignInAccess.jsx` | Claim |

**Two patches cut, DELIVERED FOR AUDIT** (`slice-patches/polish-top-twenty/administration/`, words and pictures in it), on main `44403d0d1fe9`:

| Patch | Row | sha256 | Tree after |
| --- | --- | --- | --- |
| `ai-check-plain-words.patch` | AD-1 | `3cf5c144dbdb07fe6280e696f5ec0ad5228a3f05a7b05dd76f712b9824c437d0` | `08434e1873b443174d0c15c11fc4bb6c95ae7b47` |
| `course-table-says-what-it-does.patch` | AD-2 | `08c86981a1863f02188a122bcc80b579953f6ed8cf006fbd75d04575e58a9a67` | `554fb710716e6d6c231fb9c3ef818a8c424b8b7d` |

Each new test goes red with its fix removed; ledger exit 0 for each; lint and build clean; 0 bytes on the first load. Beside `HONORS-MIX-READS-SECTIONS` (demo evidence lane), `course-table-says-what-it-does` changes other lines of the same file: both orders tried with `git apply --3way`, and only the ledger record `docs/plans/switch-ledger/src/components/teacher/ClassCourseSettings.jsx.json` conflicts (keep both entries). The full suite on the two (tree `69aaaa9bca92437f66dd3cbee0eb9827d31dc1a9`), alone, four shards, exit 0 each: 22,163 tests, 22,161 passed, 0 failed, 2 skipped (the two that run only inside the Firestore emulator; not run there this time).

**The full suite on the ten patches of the first two sets**, on main `44403d0d1fe9` (tree `25bc08ef5f5280a1a82b5e2bba0e1d5cbf44e45b`), alone, four shards, exit 0 each: 22,177 tests, 22,175 passed, 0 failed, 2 skipped (the two that run only inside the Firestore emulator).

## 2026-12-23: second set audited; two patches recut, one note changed; row 162 delivered

**Audit three on the second set:** four TAKE, `classes-before-repairs` TAKE WITH ONE CHANGE, each on the owner's yes. Recut on main `44403d0d1fe9` (new hashes in the second-set table below):

- `classes-before-repairs`: this lane had moved the crash alert out of sight, to the foot of the page. It is first on the page again, with classes under it and the other health boxes below. One word was added to the audit's change: `textAlign: 'left'` on the alert, whose text went to the centre once it stood outside its box. Browser check with one made-up failure: alert 233 px down, "Create a class" 352 px (main: 333 and 3,307).
- `demo-plain-words`: "Graded results", not "Graded assignments".
- `this-week-for-a-teacher`: only the note changed. It now tells the owner that the proposed sentence no longer names the test.

**Row 162 delivered for audit** (`third-set/`, on top of P18, on main `06dfdc16382a`): full platform suite alone, four shards, exit 0 each: 22,154 tests, 22,152 passed, 0 failed, 2 skipped (the two that run only inside the Firestore emulator).

**Done since (counts above):** the full platform suite on all ten patches of the first two sets on main `44403d0d1fe9` (tree `25bc08ef5f5280a1a82b5e2bba0e1d5cbf44e45b`). On that tree already: lint, build and first-load budget clean; +1 byte on each first load, all from `no-skip-link-on-paper`.

## Outside requests this lane made, 2026-12-23

Six plain GET requests from a test browser in this lane's container got an answer from outside addresses, while the lane was testing whether outside hosts were cut off. No sign-in, no data sent, no app page open, nothing read from the answers.

| When (UTC) | How many | Address | What it was |
| --- | --- | --- | --- |
| between 01:19 and 01:22 | 2 | `identitytoolkit.googleapis.com/v1/projects` | Two copies of the browser check ran side by side; each made one call, saw it answered, and stopped before opening a page. First told to the lead as one call; it was two |
| between 03:01:28 and 03:01:43 | 4 | `identitytoolkit.googleapis.com/v1/projects`, `firestore.googleapis.com/v1/projects/none`, `us-central1-none.cloudfunctions.net/none`, `securetoken.googleapis.com/v1/token` | One test of whether taking the proxy settings away is a block. It is not |

The `cloudfunctions` and `firestore` addresses name a project called `none`, a placeholder. **Neither is the real project's.** The other two are Google's shared addresses and named no project. The test asked only whether an answer came back, so it cannot tell whether Google or this container's own proxy gave it.

Before the lead's block rule arrived, this lane also opened pages of the in-memory test school with no block. The same screens opened again under the block tried no outside request.

**What does block here:** `--no-proxy-server` together with `--host-resolver-rules`, seen to refuse real hosts before any page opens (`slice-patches/polish-top-twenty/checks/`).

## 2026-12-23: row 162 cut (delivered since, see above); two claims from the coordinator's first hour

**Row 162**, `slice-patches/polish-top-twenty/third-set/`, on top of P18: sha256 `b3b610b65deecdd56ef49167dcd6ea0bbc4c3a881e07d7c31a46a000ed51d4c6` (was `38024e87`), tree after `05a2c6d9538fc58eea4b2eb9df7e7cb368cc16a9`. Browser check red on main, green with it; its own tests red with the fix removed; the accessibility certification's `teacher-math-tools` scene passes at both sizes; 0 bytes on the first load; ledger, lint and build clean.

**Rank 20, Find does not find pages** ("report" answers two standards about credit reports). Claim only: a page found by name must be opened by `src/app/teacher/TeacherWorkspace.jsx`, the integrator's. The rest is `src/platform/teacher/teacherSearch.js` and `src/components/teacher/TeacherQuickSearch.jsx`, where no other lane's patch was found. The lead has asked the integrator; held until answered.

**Rank 23, the empty Action Center** ("No open actions match these filters." with no filter set). Not cut: the teacher data lane has three patches in `TeacherActionCenter.jsx`, one of them on this line. Passed to that lane by the lead:

| When | Today | Proposed |
| --- | --- | --- |
| No filter chosen, nothing open | No open actions match these filters. | Nothing is waiting here right now. |
| A filter chosen, nothing found | No open actions match these filters. | the same as today |

`tests/browser/teacherWorkflow/actionCenterReopenJourneys.mjs` looks for today's sentence, to hold that it is never shown too early; it must look for the new one as well.

## 2026-12-23: all ten recut on main `06dfdc16382a`

These hashes replace every earlier one. Base of each: `06dfdc16382a`, but for the three recut since on `44403d0d1fe9`. Every patch waits for the owner's yes. Server functions touched: none.

**First set, audited** (audit three, `claude/lane-audit-three` at `104196a40`): four TAKE as they were; `no-skip-link-on-paper` TAKE WITH ONE CHANGE, made here (the ring round the keyboard link shows whole again). It adds **1 compressed byte** to each first load, which is the owner's to accept; no way round it was found. `projector-whole-letters` gained a line in its note about browsers older than 2022. The other three changed only in base.

| Patch | Rows | sha256 | Tree after |
| --- | --- | --- | --- |
| `projector-whole-letters.patch` | 34, 35 | `985dda6bace69212caa425c9a2053b88d0c5ad504951ea91d623bedbcb64694b` | `ad98479d9fb3aa972f74f80ef3967497e8e0d156` |
| `tied-medal.patch` | 36 | `c691bf14dc09659d0f31a6a744a3cbc25d5d4283c960f22e4c7767e4ff3f7171` | `978812d273da9fbf9cc7bd0b4a666bfb4eb9b79e` |
| `integrity-box-aligned.patch` | 320 | `19031e4bf3ac0795c67da2f67940f4d44e345b893c78d677d1d0ed8622243271` | `ddf42794a45be749d0043e081f4dce039cf4b2bf` |
| `section-shares-add-up.patch` | 339 | `b64f3f00d9378b607304ffd361e243c3a8c4c06b3ca1e09d399167b44228182c` | `164e3122428b73373acec718888f9a7c56074573` |
| `no-skip-link-on-paper.patch` | 153 | recut, see the top: `4c8cc7176ca5469f81dac0229cb95bc27e6e587f2ec37689927f4f329f4e371b` (was `987266f0`) | `f066a149235832d6c064f39c6db26a8ef6c0d1c8` |
| `inspector-question.patch` | 333 (held draft) | `cb11db2e27951c609597d8bfdfb8b33f635002e635db99eb94e0182b4fe1c73b` | `1be871da223b8b4edfd0610f83d1299527f8d20f` |

**Second set, delivered for audit** (`second-set/`). Words are in tables, today's beside the proposed, in each patch's note.

| Patch | Rows | sha256 | Tree after |
| --- | --- | --- | --- |
| `demo-plain-words.patch` | 143 | `f189fbb909dcec73d4f4071c4d95d706ec5bb4eaa35f996d20ed472e7dda3317` | `d503f762bce38092db9dc669c2fe654e4bc43c6c` |
| `path-coverage-words.patch` | 152, 160 | `8be2387f0bdaa5ee504b2540aebecaa258b7579eb2232b5a514ba0d41a6f3b5d` | `f23103209803d98bcb74ca5b793b044a19d6693d` |
| `this-week-for-a-teacher.patch` | 321 | `f58546d7bf9df013efc4cbbadfe6fb0a89be84d469850fc45f2454f0a4a30d97` | `65db79d092859b6e0f6c6ef23598dcca2fd8ae9d` |
| `classes-before-repairs.patch` | 159 | `83274c2c246b34c27bce01787adee536374a1606f60499d7f99127e3b2b64200` | `e75b1e8fc29f3feb12b519c9e90c9b58c48d69ea` |
| `graded-means-finished.patch` | coordinator's first hour, rank 17 | `5652f4fce5b7cf8a7bd362e40bd27914ca0d3bab70a42ec0c8ed59d27777f348` | `2c39e90a92e4fa8b534bb8142a658633e1ceb910` |

**Full platform suite, on the ten together** (tree `8b4306f1a4384a254066cdcb7792f07a9d3d1c9d`), alone, four shards, two at a time, exit 0 each: 22,169 tests, 22,167 passed, 0 failed, 2 skipped (shards 5,582 / 5,403 / 5,930 / 5,254). The two skipped run only inside the Firestore emulator (`tests/platform/retroactiveAccommodationEmulator.test.mjs`); run there on the same tree, both pass. A copy of this lane's `checks/` folder lay untracked in that worktree during the run. Not run: the rules suite, `build:firebase`, the CI browser workflows.

**What ran on the new main:** browser checks red on main and green on the ten, outside hosts blocked (row 333 stays red there, because its draft is not among the ten); each patch's own tests; switch ledger exit 0 for each; lint, build and first-load budget clean. First load by content, names held still: +1 byte on sign-in, student home and teacher home, the same for the first five as for the ten; it is all from `no-skip-link-on-paper`, and the second set adds 0.

## Earlier: five patches delivered for audit on `5f52032a5` (hashes replaced above)

**For audit:** the five below that are not `inspector-question`. **Held, a finished draft:** `inspector-question.patch` (row 333), because the integrator's Grab the Graph lane has that row now.

**Full platform suite, on all six together** (tree `b7b714efad20bd584f82c48fc95eb7ed56b5e4d7`), alone, four shards, two at a time, exit 0 each: 22,135 tests, 22,133 passed, 0 failed, 2 skipped (shards 5,393 / 5,753 / 5,481 / 5,508). The two skipped are the two real-callable tests in `tests/platform/retroactiveAccommodationEmulator.test.mjs`, which run only inside the Firestore emulator; run there on the exact five, both pass. No test skipped for want of history. It was not run again on the five.

**The exact five** (tree `924496bbbe1238b795ce773f9e8ef574cabfec39`): lint exit 0; build and first-load budget within baseline; first load by content, names held still: sign-in 0, student home 0, teacher home 0 bytes. The one first-load file they change is `index.css`.

Every patch waits for the owner's yes. Base of each: `5f52032a5`. Server functions touched: none.

| Patch (`slice-patches/polish-top-twenty/`) | Rows | sha256 | Tree after |
| --- | --- | --- | --- |
| `projector-whole-letters.patch` | 34, 35 | `ca54f9a28b9a72811ab9e99ce7d29d3654063671b926e764c5119399dcf41bb8` | `2e7b750a4d236cdf112134bedb212feec3226fea` |
| `tied-medal.patch` | 36 | `0155ab2450c8544e2bb6bfa05a5df60690a5a31fcd807ca26572b56759039657` | `58aa99b62cf20509fc9dd10e0a2315dbbc38114b` |
| `inspector-question.patch` | 333 | `512c2e0d540d01c78f28eee854c10a8d00c451ac09c305afbed2731b02645243` | `877ba0bef61370e720e3537b3476bf3bafe415c5` |
| `integrity-box-aligned.patch` | 320 | `d686ecfcbe73b403d6e76cd2fab5446d3661486bce3cc84d08cc6293728f4add` | `bd16ce4e90b83043ab24ef0158e5742528c2b064` |
| `section-shares-add-up.patch` | 339 | `9d5ea2fd1d83ad356623ce0fa64dd273a20f6779c90331d30f71b0f4d3e3a4ec` | `7815b02e8c1e6854080caae997edbf0b4a4ec347` |
| `no-skip-link-on-paper.patch` | 153 | `8672ce7d32c5b7ff33d47592f357f11aaa72f589419c666ad2991b0c2565046a` | `0eca5eaf5f49db3354ce5695df598bea2109640e` |

**Withdrawn: the row 50 patch.** Its file, `src/app/student/assignmentWorkspaceView.jsx`, is the integrator's, and this lane cut and pushed it without the go-ahead. Do not take it from this branch's history. Claim only: the seven buttons of the `aria-label="Live Teaching"` bar (lines 928 to 947 on main).

**Made-up pages only, and blocked.** The checks refuse to open a page until they have seen real Firebase hosts refused, two ways. This lane's first walks were made before that rule reached it, with no block. The same screens were opened again with it: they tried no outside request.

Browser checks: `slice-patches/polish-top-twenty/checks/check.mjs` (red on main, green with the patches). Pictures: `pictures/`, before above, after below.

## 2026-12-23: the 20 rows, and row 334

- row 334: reproduced. The integrator's lane builds it. The script: `polish-top-twenty/row-334/`.
- Seen on main, on made-up data: 137, 50, 333, 352, 320, 53, 321, 36, 35, 34, 162, 143, 159, 160, 152, 161, 165, 339, 153. Row 163 is read in the code only.
- Row 161 needs no patch: the live project already leaves that tab out. The walk saw it because a test school is not the live project, and there the tab is still shown. Reserve 153 takes its place.
- Held for an answer: 50, 352, 137, 162. Row 163 stops with the integrator.
- Reserves: 56, 342, 341.
- Left out on purpose: 351 (the content fixes lane has a patch), 37 (with the owner), 157 and 338 (their files already carry patches from several lanes).

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| AD-1. Administration, Assignment AI health, Run AI connection check | It speaks of credentials, entitlements and egress; a failed check gives a command to type into a terminal | yes | administrator | `src/components/admin/AssignmentAiHealth.jsx` | the in-memory test school |
| AD-2. Class & Bell Schedule, "Course & rigor by class" | Period 3 reads Algebra I while the class of Period 3 is Algebra II. Saving a change here changes nothing for a class | yes | administrator | `src/components/teacher/ClassCourseSettings.jsx` | the in-memory test school |
| AD-3. The same table | No Grade 6, 7 or 8 to choose, though a class can be created for them | no | administrator | `src/platform/rigor/courseProfiles.js` | the in-memory test school |
| AD-4. Administration, Classes & rosters, the four repair boxes | "Backfill record access", "Strip dry run", "deploying the scoped rules": 2,700 pixels written for whoever runs the platform | yes | administrator | `src/components/admin/ClassesAdmin.jsx`, `StudentControlsMigrationCard.jsx` | the in-memory test school |
| AD-5. Administration, Create a class, with no teacher yet | "Add a teacher under Sign-in access before assigning one." No screen has that name: the tab is "Accounts & sign-in". The same at the foot of the page | yes | administrator | `src/components/admin/ClassesAdmin.jsx` | the in-memory test school |
| AD-6. Administration, Accounts & sign-in | Teacher accounts come after every student account: about 5,900 pixels down with 28 students. A new administrator adds teachers first | yes | administrator | `src/SignInAccess.jsx` | the in-memory test school |
| AD-7. The same page, top | "Root administration is server-authorized", "permanent erasure", "SIS"; TEAMS named to a district that may not have it | yes | administrator | the same | the in-memory test school |
| AD-9. The same page, the audit log | Stored names in small letters: "sis student id set", "class archived" | no | administrator | the same | the in-memory test school |
| AD-10. The same page, Create student account | The example name in the empty boxes is not an invented one. Kind: a name | yes | administrator | the same | the in-memory test school |
| AD-11. Anywhere in Administration | No page for the school or district: its name, time zone, terms or number of periods. The bell schedule is only in the teacher's menu, under Setup | yes | administrator | none | the in-memory test school |
| AD-12. Path content coverage, below the table | "The SAT/ACT/TSIA2 action is atomic", "seed package", release names with long codes | yes | administrator | `src/components/teacher/PathCoverageAudit.jsx`, `PathReleaseV2Panel.jsx` | the in-memory test school |
| AD-13. Administration, first box | "Days are UTC." | no | administrator | `src/components/admin/PlatformHealth.jsx` | the in-memory test school |
| AD-14. Administration, Accounts & sign-in, the class lists | Each choice says the period twice: "Algebra I — Period 1 · Period 1" | no | administrator | `src/SignInAccess.jsx` | the in-memory test school |
| AD-8. Administration, Accounts & sign-in, a student with no PIN | "Reset PIN" is switched off but looks like a live button | no | administrator | `src/SignInAccess.jsx:509` | the in-memory test school |
| AD-15. Administration, Accounts & sign-in, Paste a list, Preview, phone size (switched off on main) | Names and headings break inside words: "Av / ery" | yes | administrator | `src/components/admin/PastedRosterDialog.jsx` | the in-memory test school |
| AD-16. The same, Preview with no class chosen | Every good row turns red and the button reads "Create 0 accounts…" | no | administrator | `src/components/admin/PastedRosterDialog.jsx` | the in-memory test school |
| AD-17. The same, every step | The period is said twice | no | administrator | `src/components/admin/PastedRosterDialog.jsx` | the in-memory test school |
| AD-18. Administration, Accounts & sign-in and AI health, phone size | Long paragraphs are centred | no | administrator | `src/SignInAccess.jsx, AssignmentAiHealth.jsx` | the in-memory test school |
| AD-19. Administration, Accounts & sign-in, phone size | 28 students make a page 16,708 px long | yes | administrator | `src/SignInAccess.jsx` | the in-memory test school |
| AD-20. Administration, Path content coverage, phone size | Code names break inside words | yes | administrator | `src/components/teacher/PathCoverageAudit.jsx` | the in-memory test school |
| AF-1. Administration, any save on Classes & rosters or Accounts & sign-in | The answer appears at the top of the page, out of sight. Create a class: 2,538 px above the window. Reset PIN: 758 px. Grant a teacher: 1,716 px. Refusals too: "9 students are still in this class" is 2,564 px up, so Delete seems to do nothing | yes | administrator | `src/components/admin/ClassesAdmin.jsx`, `src/SignInAccess.jsx` | the made-up school on the emulator rig |
| AF-2. Roster migration check, Run migration, in a school with one class | It made a class for every period nobody has: 7 empty "Algebra I" classes with no teacher. The box says a run over a migrated school changes nothing. The check before it says "Classes created 7" and "Nothing was written" together | yes | administrator | `functions/accountsFunctions.js`, the migration plan; words in `ClassesAdmin.jsx` | the made-up school on the emulator rig |
| AF-3. Revoke a teacher who has a class | The class and its students keep that teacher, and nothing says so. Edit then shows "No teacher yet", and saving is refused: "Add them under Teachers first". No screen is called Teachers | yes | administrator | `src/components/admin/ClassesAdmin.jsx`, `src/SignInAccess.jsx`, the reply in `functions/` | the made-up school on the emulator rig |
| AF-4. Archive a class that has students | Its teacher signs in and reads "No classes yet. Create a class in Administration", over a live room that still says "9 need a look". Its student reads "Nothing assigned yet" | yes | administrator | Home and the student screens: not this lane's | the made-up school on the emulator rig |
| AF-5. Create a class with a name and period that exist | A second "Geometry, Period 2" is made without a word, and the two cannot be told apart | yes | administrator | `src/components/admin/ClassesAdmin.jsx` | the made-up school on the emulator rig |
| AF-6. Class & Bell Schedule, both saves | Course table: "Course settings saved. Honors preflight now follows these class designations." Bell times: a start with no end, and "Meets" not ticked, is saved in green | yes | administrator | `src/app/teacher/controls/classSettingsControls.js`, `src/components/teacher/ClassScheduleSettings.jsx` | the made-up school on the emulator rig |
| AF-7. Teacher accounts, Grant teacher access | "someone@nowhere can now sign in as a teacher." A slip in typing is accepted as readily as a good address | no | administrator | `src/SignInAccess.jsx` | the made-up school on the emulator rig |
| AF-8. Classes, Delete on an empty class | Gone on one click. Deactivating a student asks first; this does not | no | administrator | `src/components/admin/ClassesAdmin.jsx` | the made-up school on the emulator rig |
| AF-9. Accounts, Save class with nothing changed | "was moved to Algebra I, Period 1", the class they were in, and a line in the audit log | no | administrator | `src/SignInAccess.jsx` | the made-up school on the emulator rig |
| AF-10. Combine with another account | "District ID: changes from 9111366 to 9111366", "0 other assignments only on … are not touched" | no | administrator | `src/components/admin/CombineAccountsDialog.jsx` | the made-up school on the emulator rig |
| AF-11. Evidence & mastery access, Check, with 5 records to update | "Not ready — finish assigning teachers of record, then run this again", in red, though it has just said that no class is without a teacher. What is needed is the button beside it, Backfill record access | yes | administrator | `src/components/admin/ClassesAdmin.jsx` | made-up work on the emulator rig |
| AF-12. Combine with another account, two accounts with work | The table heads break inside words: "Assignmen / t", "accoun / t" | no | administrator | `src/components/admin/CombineAccountsDialog.jsx` | made-up work on the emulator rig |
| AF-13. Students' own assignment controls | Times in computer form: "Waiting for 2026-12-24 to end (2026-12-25T06:00:00.000Z)". "1 assignments would be stripped" | no | administrator | `functions/shared/overrideRetirementGate.mjs`, `src/components/admin/StudentControlsMigrationCard.jsx` | made-up work on the emulator rig |
| AF-14. Sign-in, teacher or student, Continue with Google, where the network refuses Google's script | "Firebase: Error (auth/internal-error)." and no window. Seen here because the rig refuses every outside address; a school filter that refuses the same address should show the same | yes | student, teacher | `src/auth/authService.js` | made-up project on the emulator rig |
| AF-15. Pre-production reset, after "Lock Bulk Reset for Production" | The page says the reset is locked, and under it still shows a red box "What will be permanently deleted", a phrase to type and the reset button, switched off. The live school never sees those: there only the lock is drawn | no | administrator | `src/components/admin/PreproductionReset.jsx` | made-up project on the emulator rig |
