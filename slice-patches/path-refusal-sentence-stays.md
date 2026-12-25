# My Math Path's refusal sentence stays on the page

**NOT tests only. It changes two lines of a page students and teachers see.**
Cut on the integrator's word (25 December 2026); the merge is the owner's.

Two cuts of the same change:

| For | Patch | sha256 | Base | Tree after |
| --- | --- | --- | --- | --- |
| main | `path-refusal-sentence-stays.patch` | `ef40462d8085cfa7a741e2a5823dfa7a7ffccc6d0a06986d3218309a5ee8b150` | main `d2dd8fd1da661cea787ec2c509886b83987d0054` | `3ca681ce8d46d58d4a62247b590ee0ad26b79d1a` |
| on top of #1003 | `path-refusal-sentence-stays-on-1003.patch` | `079b9da7e457a4e21b3f2e4d985e3b6afa243f4258d5e567195124711bc9cda9` | #1003 head `92e4b3f322429a84106bd55ba64d5db1712b4b9e` | `37d44252362b0560523567509b41bb956481913a` |

The main cut does not apply on #1003: only the ledger record file collides
(both add lines to the same sorted list). The page, the driver, the test and
the note are the same in both cuts; the ledger record was made again there.
Take one cut, by which of the two lands first. If #1003's head moves, the
second cut may need making again.

## The fault

CI job polish-screens failed by chance on plain main (1 run in 14):
`tests/browser/teacherWorkflow/noDatabaseTextJourneys.mjs` read the student's
My Math Path while its alert "Mastery data is unavailable." was off the page.

**It is a product fault, a small one a person can notice.** The page reads the
mastery record again whenever its inputs change. Each re-read cleared the
sentence at its start and set it again when the read was refused. So the red
box left the page for as long as the read took and came back, and a screen
reader heard the alert a second time. In the test harness a read takes about
25 ms; on a real connection, as long as a read takes.

Seen on main: sentence shown at 3087 ms, gone at 3184, back at 3209.

## The change

- `src/components/student/MyMathPathApp.jsx`, `loadState`: the line that
  cleared the sentence before the read is gone; a good read clears it. Net: one
  line removed, one changed, two comment lines.
- Ledger: two hunks, box (d), a fix; note `docs/plans/switch-ledger/notes/ci-repair.md`.
- The driver: watches from before the page loads and fails on any moment
  without the sentence after it first shows. A read made after the sentence
  shows takes 150 ms, so the gap is no longer a matter of chance, and the
  student's page must make such a read or the check fails as empty. Its two
  earlier checks are unchanged.
- `tests/platform/pathRefusalSentenceStays.test.mjs` (new, 5 tests).

## One case to weigh

A teacher who moves from one student's Path to another's without the view
being closed keeps the first student's sentence until the second student's
read answers; it used to go at once. The sentence names nobody. On a student's
first load the page shows "Loading" in place of everything, as before. I did
not find whether the teacher's view can change student without closing.

## Checks

- The driver, cured page: 5 of 5 pass, 7 checks each ("read again after the
  sentence showed: 2 then 4 reads").
- The driver, main's page with the new check: 5 of 5 fail, "the sentence never
  leaves the page once shown: gone at 58 to 71 ms after it first showed".
  Before the 150 ms was added, main's page passed the new check 3 of 3: the gap
  itself comes by chance when reads answer at once. That is why the delay is there.
- Platform test 5 of 5; 533 of 533 across the 50 platform test files that read
  the page, the driver or the ledger; the ledger check exits 0; lint 0.
- On #1003: the new test and the ledger test 19 of 19, ledger check 0. The
  driver was not run there.
- Faults 9 of 9 red: the clear at the start back; a good read never clearing;
  the database's words on the page; the watch never installed; a gap not
  failing; the re-read answering at once; an empty watch passing; the old check
  dropped; the read taking no time.
- Not run: any full suite; CI's Playwright 1.55.

## Audit four: TAKE, nothing owed, both cuts

- Box (d) is right.
- The case above cannot happen today: in `StudentsRoster.jsx` a teacher changes
  student only from the list, which closes the view first, or through
  `recordToOpen`, which sets the tab to Overview. Either way the Path is closed.
  (The ledger note in the patch still says "One case to know"; it is true but
  not reachable today.)
- Keep the 150 ms: without it the old page was red in 2 of 3 of its runs.
- The driver on the #1003 cut: 3 of 3 clean, which I had not run. Main cut 3 of 3.
- When reads are answered again after two refusals, the sentence goes, as it should.
