# Place 7: one series of nine patches

Cut on `3ddc815015ae` (tree `5093e2820604`), in number order, with `git apply --index`. All audited: TAKE.

**One step is by command**, right after patch 5 and in the same commit:

```
git rm teacher-import-jsons/algebra2-honors-module2/L1_Operations_on_Polynomials.json teacher-import-jsons/algebra2-honors-module2/L2_Dividing_Polynomials.json
```

On `6a770f227557` (one more line in another test) the same nine end at tree `10dee7526bae`.

| Patch | sha256 | Tree after it | The owner's yes | Audit |
| --- | --- | --- | --- | --- |
| `1-BLANK-SUBMIT-SPENDS-NO-TRY` | `dc9577adc3169436177991dd229ef4fb6248eb15c57448a34a4036b001f8f92a` | `cfbeb4e7ffcb1b814cac2139d4447628ea01a86a` | Q522 | ten |
| `2-GREYED-SUBMIT-IS-REACHABLE` | `ffa3c2a27a19f4c4bccd746bca61be1585e15a59eacb32198478c5bb4f6b6521` | `87e353a42f9a46f1c1eea480e54c8332ee33fbcb` | Q522 | ten |
| `3-LATE-ANSWERS-ON-LISTS` | `2568e60614381f8c788c64fe83cb667cdccc0808b5ff4588e2cbb326388a5809` | `a2e7fd705a298a5a449697e3519a740417e3d203` | Q527 | seven |
| `4-PRACTICE-WHILE-LATE-ANSWERS-WAIT` | `20de1b3083bc1c13e1073b0ac7a26c19ee6969bf6a2acad5bbd6ed1749dae30c` | `a5ae8ea1eebf146f651717d8ec33d2235d97a149` | Q527 | seven |
| `5-OWN-LESSON-QUESTIONS` | `d04f6b792e33b54173a8a93570980b684df631c94009eb5c44466ee197c467d0` | `d3e158d386b3e980396cdf0fb003bdccc6e4087c` | Q528 | six |
| `6-OWN-LESSON-EXAMPLES` | `9d6ec33b4125ca9c4e26b610616ec6afa6bece158ebff9e6b57a7050b035b950` | `ceba0f2738743f66cb6c206aa96e7e3cc30d7dc8` | Q528, Q538 | six |
| `7-BLANK-ATTEMPTS-COUNT` | `659c7c9a2fa49fc25e03e490c600cc70310f688b33f7b0c9c286cd8dfe5c3a34` | `85f08ac0b06d6c72b0ad25d17f7a1121a4fb27bb` | Q529 | ten |
| `8-TEST-BLANK-IS-UNANSWERED` | `f1135f2619024949fb98abdac076e22ecd7be0314d913705d5a3a6c4cde9c0ef` | `6978ad74a80fa095bbf46d5d09933c6d20f552bb` | Q529 | ten |
| `9-TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE` | `77c484642e074ed0b9678e70811f9dd21b671627c4dadf66c5a902fecf7f8c4e` | `e4590f66af8836da5a301194c78d5ced07c8171f` | Q539 | ten |

The switch ledger is measured over the whole series in one step: exit 0, with patch 9 and without it. The records of 3 and 4,
and of 1 and 8, are joined, so the series goes in together. Functions go out with or before Hosting. For Q529, running the
count on real data and turning the switch on are separate yeses.

## What is new against the cuts audited before

- **1:** Plane Space has its rule for an empty answer, the one its own lane wrote. `blankRules.mjs` holds it; a browser build
  with the switch off drops it. Two Plane Space browser drivers read the closed Submit.
- **5 and 6:** `lessonLinksPreflight` and `worksheetPrintsNoAnswer` count lesson files, and read our own test lessons too, with
  their minimums unchanged. Four examples in `lessonPolynomials` are replaced with our own.
- Everything else is ledger records.

## Checks, on the end tree

- Every platform and tool test file a part changes: 974 of 974. All of `tests/tools`: 2,165 of 2,165. Before the last test
  lines changed, the 439 nearest platform files: 5,280 of 5,281; the one was `lessonLinksPreflight`, fixed since.
- CI job `polish-screens`: 58 of 58. Two needed a second run, because the first gave them no server address.
- Emulator: callable 153, late answers and Warm-Up 151, the changed suites with Plane Space 43, lesson import 6, the count 2.
- Browser: the four Plane Space drivers.
- Tests lost: none. 25,760 names before, 25,809 after; some reworded.
- No full platform suite was run.

| First load, bytes downloaded | Base | After 2 | After 4 | After 6 | After 8 | After 9 |
| --- | --- | --- | --- | --- | --- | --- |
| Sign in | 137,472 | 137,481 | 137,481 | 137,479 | 137,485 | 137,479 |
| Student Home | 666,499 | 665,602 | 665,880 | 665,872 | 665,874 | 665,885 |
| Teacher Home | 783,509 | 782,620 | 782,898 | 782,873 | 782,899 | 782,901 |

The whole series is 614 bytes less on student Home and 608 less on teacher Home. Late answers alone (3 and 4) is 278 more on
each; the owner's yes said about 0.25 KB, and named 249 and 246.
