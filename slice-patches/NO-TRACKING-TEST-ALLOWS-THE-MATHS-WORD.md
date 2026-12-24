# NO-TRACKING-TEST-ALLOWS-THE-MATHS-WORD: a draft

One test file. Nothing a student or teacher sees changes, and no shipped file changes.

- **Asked for by:** the owner, in this lane's session, 24 December 2026 (Q331). A draft for audit eight's written opinion. The merge needs its own yes.
- **Base:** main `5083a3cd6aac95c48951c8bc15d2cf4bf755cd4c`, tree `ce4a24d0e01750b981138f1184aac364bfbe9bf3`. The test file is the same on the new courses' stack.
- **Patch:** `slice-patches/NO-TRACKING-TEST-ALLOWS-THE-MATHS-WORD.patch` (1 commit).
- **Head commit:** `b02d7d3b50849ead2725f0ea021243f6894a6e9a`; **tree:** `bd70cbaf6e3fff71447209beca9f7ef1d60f5b1c`.
- **sha256:** `bd5c87af4212b8807035482f3c5a964af5497acedcea75aac151c4cb2a77abb9`.

**Why.** `siteClaimsNoTracking.test.mjs` proves that no tracking code ships. It refused the bare word "amplitude", because a company of that name sells analytics. A wave has an amplitude, so the sine and cosine graphs (PRECALCULUS-F4-WAVES) fail it.

**What is still refused:** any import of it, its package names, its hosts, its script files, a script tag that names it, `window.amplitude`, a call on `amplitude`, `new Amplitude(`, and names such as `AMPLITUDE_API_KEY` or `initAmplitude`.

**What is now allowed:** the word by itself, in a sentence or as the name of a number.

**What is stricter:** the bare word is refused anywhere in `package.json`, `package-lock.json` and the two in `functions/`. The lockfiles were not read before.

**Not changed:** every other company in the list.

| Check | Result |
|---|---|
| The company's own published code: 4 packages, 222 files that name it, read as text, never run | all 222 refused |
| The six wave files | none refused |
| Each of the 8 new patterns taken out in turn, and all of them | red, 9 of 9 |
| Code planted in `src/main.jsx` and in `functions/shared`; its name planted in the four package files | red, 6 of 6 |
| Switch ledger; lint | exit 0; exit 0 |
| Full platform suite | queued; not run yet |

**Where it is weaker, plainly:** the bare word no longer raises a flag. Code that hid the company under another name, and had none of the traces above, would pass. The old test would also have missed it unless the word itself appeared.
