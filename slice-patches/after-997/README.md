# The ten waiting patches on main after #997

Base: main `2c5031b6bc7047caecb3b5410c79b22c8d2b42b9`, tree `a1bfe0eb6799` (25 December). This replaces `after-set-a/`.

**Order:** row 459 first, then the seven that were before it, then rows 663 and 664. These nine may go in one pull request: ledger 0 over the nine together. **Test tiles is its own pull request, opened after row 459 is on main.**

| Patch, in order | sha256 | Tree after it | |
|---|---|---|---|
| `ROW-459-morning-after-a-lesson.patch` | `366f2f101755dc1b2996803ade1548ec04cb9c3ecf349d26bca4824a0dc9a6b0` | `0e14b102e1ea2210033d7d9d02706711fdb85aea` | recut |
| `ROW-405-timing-off-stays-open.patch` | `ecfbc0f61a608c4d33311fc7ac95e33917ffc2b87ca39335b39e5418d6ba34ee` | `421d32b588e0c7fac95c1c8d1f85530fff4c9b16` | as cut |
| `STANDARDS-TEXT-AFTER-FIRST-PAINT.patch` | `fa9ccfaeba19851ccb504b4e2f3375bf89d78a44750d97541d8d9ee0c52830ae` | `ad3443eb0bb2c22393678c4eb5ff866ad5278f95` | as cut |
| `ROW-236-233-connection-words.patch` | `a1d08d808afc40a1573ebebdb1a98906a64cdb5a8d176f8630dabe9e992c2a3f` | `19f3acde369d39f636ae195aa0ee8ee4a0818c5a` | as cut |
| `ROW-480-college-and-career-search.patch` | `95a267c2e2bf52a7f2c9ccc48d772e99b5d4b834970e75892ec4b671f6d3aeee` | `545f1a584ee95126ac4da0c943fb7eba3acaa45c` | as cut |
| `QUESTION-BENCH-LESSONS.patch` | `66bed292a4c756d1d5d8314b52002e5fa5b30e782761a82ae224081a270fdb8f` | `cfc77128cf27e90fea8caafd1e23bfd36c31994a` | recut |
| `EXAM-SKILL-CARDS-FIT.patch` | `3bcfaccea1650dad07d6c8d65b0fa18624a1575127532584136d6ced415512e3` | `527c8023735080ee80908ee2e8e50482b4b021f5` | as cut |
| `YOUR-SCHOOL-FIRST-SLICE.patch` | `9d0e68d012f7263710e753a72c5167490f2351b5c6232c5d626b02f806a73801` | `752423cdcff9491d144cc22a4f59c0c67c287b4a` | as cut |
| `ROWS-663-664-STANDARDS-PAGE.patch` | `0acd1e11ab193393699cc93ab92d681668693e98a4baac57a187aa8715a30b8c` | `ce44c73464d94aba4d8ac37bed9bc2df48d068ee` | recut |
| `TEST-IN-CLASS-TILES.patch` | `7ddcff9fab3b69e8f5e8ad118ee625fd129329d588c3f242eb5ccd54755b53b4` | `c0005b0172b5e2d0a08f135d80fa19aaf003c8e6` | recut |

"As cut" is the same file, byte for byte, as in `after-set-a/`. In all ten, every line added or removed under `src` and `functions` is the line audit eleven read. No product file clashed.

## The four cut again

- **Row 459:** main moved the CI steps beside its walk to the `app-urls` job; its step follows them. One ledger record keeps both sides.
- **Question bench:** git merges it; only places moved.
- **Rows 663 and 664:** it now goes in before Test tiles; its own row goes in the list of walks (`pass3BrowserDriversInCi.test.mjs`). The first cut also carried Test tiles' row there, and that test was red after nine patches; audit eleven found it, and the row is back with Test tiles.
- **Test tiles:** its CI step follows row 459's; one ledger record and the list of walks keep both sides.

## Checks

- Ledger 0 and lint 0 on each of the ten. Each file, applied to its base, gives its tree.
- The related tests pass after every one of the ten, not only at the top: 1,886 after row 459, 1,906 after nine, 1,913 after ten (`c0005b0172b5`), 0 fail.
- Walks pass: morningAfter 52, testInClass 72, leftTheLesson 12, standardsPage 20, liveTileMath 18, questionBench 64.
- Test names lost: 0. One test in the standards' wording patch is rewritten under its own name, as audited before.
- Teacher Home's first load, file names out: row 459 adds 268 bytes (the owner's limit is 282). Student Home: 4 bytes.
- Not run: a full suite on this base (no product code was recut), and the "Your school" walk.

## Joined to teacher Home 01 to 08 (prepared; #999 waits for that main)

Base: the teacher view lane's tree after Home 08, `0e3b30ac59f6`. All nine on it: tree `aa1471d16336`. `NINE-ON-HOME-01-08.patch` (sha256 starts `281e91030a73`) is the whole difference and gives that tree. Test tiles goes on top unchanged: tree `c4e5bed1af72`, ledger 0.

Merging that tree into #999 clashes in three files; both sides are kept in each:

- `src/components/teacher/next/NewTeacherHome.jsx`: two neighbouring lines of the settings Home is given. Our side adds `gradingPeriodSettings`, Home 01 adds `needsAttentionWeeklyLine`; take the first line from #999 and the second from main.
- Ledger records of `NewTeacherHome.jsx` and `TeacherWorkspace.jsx`.

Checked on the joined tree: ledger 0, lint 0, 2,184 related tests pass; walks morningAfter 52, leftTheLesson 12, standardsPage 20, studentName 7, and the two Homes compared, 108 journeys. The product lines are those of #999, none changed. If Home lands with its `09` ledger file, or anything else lands first, the tree differs and the join is made again.

## The red check on #999 (25 December): chance, not one of the nine

`tests/integration/testCycleFewerItems.test.mjs` asks that nothing sent to a student names an accommodation: `/fewer|reduc|accommodat|excus|support plan|skipp/i` over the whole payload, random session id included. In that run the id was `9pi`**`sKiPP`**`xlrZsNWgMv5o`. It is the only match in all four logged inputs; with the id taken out there is none. 688 and 689 follow from it: 688 checks the same id, and 689 needs the Test that 688 did not finish.

- The same file passes on #999's tree here (exit 0).
- On plain main `2c5031b6b`, with none of these patches: every exam session given an id starting `9pisKiPPxlrZsNWgMv`: the same three fail (and a fourth, whose session has such an id only because all do). With `sKaPP` in its place: 9 of 9 pass.
- Rate: about 1 in 447,000 for each random id of 20 letters and digits.
- A fix, not made here: leave the values of the session ids out of the check, and keep every other word in it.

## The CI job `polish-screens` (25 December, 08:41 to 09:20 UTC)

CI skipped it on #999, so its 54 walks were run here: 54 of 54 pass on the nine (`ce44c73464d9`), and 54 of 54 on Test tiles (`c0005b0172b5`), with its own two walks as well (morningAfter, testInClass). Not run: CI's other journey jobs.

## #999 joined to main `470f01536` (25 December): the real join

Main has teacher Home 01 to 08 and #1000 (three tests-only repairs, the "skipp" check among them); tree `5c33df1349b0`.

- **`JOINED-999.bundle`** (sha256 starts `03a7ea8aa700`), ref `joined-999`: commit `18901e21044d91230209ae2d31d53b264a543e15`, tree `03b4897354a5cd07681229e4a08320d88ba8341f`. Parents: #999's head `0ea69e82bf52` and main `470f01536`. By hand: the one settings line in `NewTeacherHome.jsx`, both settings kept; two ledger records keep both sides. Every added or removed line under `src` and `functions` is #999's own.
- **`TEST-IN-CLASS-TILES-ON-JOINED-999.patch`** (sha256 starts `5b1d8cd63025`): on top, tree `84ecd22acf8f`. The older file no longer applies, because its surroundings moved; the product lines are the same. Use this one.
- Ledger 0 and lint 0 on the join, ledger 0 on Test tiles; 2,679 related tests pass on the join, 2,686 with Test tiles, 0 fail; no test name lost.
- polish-screens on the join: 54 of 54 walks pass (10:58 to 11:16 UTC). Audit eleven: TAKE for the join and for Test tiles on it. #999's branch is at the join.
