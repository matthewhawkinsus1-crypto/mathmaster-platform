# NO-TRACKING-TEST-LISTS-THE-MATHS-FILES

One test file. Nothing a student or teacher sees changes, and no shipped file changes. It replaces the draft NO-TRACKING-TEST-ALLOWS-THE-MATHS-WORD, which audit eight said not to take: that draft let the word through in every file.

- **Asked for by:** the owner, in this lane's session, 24 December 2026 (Q331): a draft. Recut the way audit eight named. The merge needs its own yes.
- **Base:** main `498674247c569b94e9da6727ccc016f237c7aba6`, tree `74a92766b67d2017054c57452a3e8820ce5b85d5`. The test file is the same on the new courses' stack.
- **Patch:** `slice-patches/NO-TRACKING-TEST-LISTS-THE-MATHS-FILES.patch` (1 commit).
- **Head commit:** `b1ee70d9ff7dd3da6343c698109d977c9c6bd09b`; **tree:** `b5e6119c5e2d91aaebf277da57ac5666004ab9b9`.
- **sha256:** `b225eccd240aa29170a527331623b009f702ae382e041a4d59c3c9bf8c2f4eb7`.

1. **The word "amplitude" stays refused in every shipped file**, exactly as today, unless the file is in `MATHS_FILES`, a list written by hand with a reason for each.
2. **The list is empty in this patch.** By itself the patch lets nothing new through. PRECALCULUS-F4-WAVES adds its five files, and its audit sees them.
3. **A listed file may say the word, and nothing more.** It is refused if it has any other company's code, any trace of this company, or any way to send or load something: `window`, `document`, `navigator`, `fetch`, a script, an image, an address, `import(`, `import.meta`.
4. **A listed file must be shipped, use the word and have a reason,** so the list cannot go stale.
5. **Stricter than today:** the word is refused anywhere in both `package.json` files and both lockfiles.

| Check | Result |
|---|---|
| Audit eight's traces, and mine: refused in an ordinary file and in a listed one | yes, all |
| Planted in `src/main.jsx`: the company's snippet; `const { amplitude } = window`; the bare word | red, 3 of 3 |
| Planted in a listed file: the snippet, `fetch`, another company, `amplitude.track` passed on | red, 4 of 4 |
| A listed file that is missing, or does not use the word; a maths file not on the list | red, 3 of 3 |
| Each pattern taken out in turn | red, every one |
| The company's own published code, 214 code files from 4 packages, read as text, treated as if listed | all refused |
| The five wave files, treated as listed | all pass |
| Switch ledger; lint | exit 0; exit 0 |
| Full platform suite | 22,553 tests: 22,551 pass, 0 fail, 2 skipped (two halves, 11,142 and 11,411), at the head commit above |

**What it cannot see**, as before: `.json` files, folders named `vendor`, and code in an unlisted file that never writes the company's name.
