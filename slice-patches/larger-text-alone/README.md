# Larger text (M and N), without groups 2 and 3

`A11Y-M-N-LARGER-TEXT-ALONE.patch`, sha256 `226826bbf6932ad022f6c8cf313cc235f4fc90e56c83b4b591b525ee33e0ed9b`, 46,146 bytes, on the tree of #928's finished merge, `445bad634391742b8f6531410eb36d2df9c73d2a` (commit `6dd58cbca`); tree `c0f9e067a2ff3bc5f25d75ea36e2f67abcb92a9b`.

**What it is.** `01-A11Y-M-LARGER-TEXT` and `02-A11Y-N-LARGER-TEXT-RECORD` of group 3, so that larger text need not wait for group 2. The changed lines in `src/`, `functions/` and `tests/` are the same as there; only ledger files are joined differently. What a student sees, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, sections M and N.

**What the owner has answered, as the lead passed it on:** yes to M (Q347), held until a clean full run and a finished audit are both written down. That is not known to cover N, which changes no screen.

**Landing rules**

- M and N in one release (audit eight). Without N, a true record of larger text would later read "Buttons were larger; the question was not".
- O, Q and R may follow later. R itself needs M, O and Q with it or before it.
- Use this patch or group 3, not both. If this one lands first, group 3 is cut again without 01 and 02.
- The new student view has larger-text rules of its own, in `studentNext.css` and `studentNextScreens.css`. With M they grow text twice (20.4 px where 16.8 is meant, audit eight). They must be gone before that view's switch is turned on. It is off.

| Check | Result |
| --- | --- |
| Ledger | exit 0 |
| Accessibility cases | 30 of 30 |
| The commands of CI's "Tool tests, audits, builds and lint" job, but `npm ci` | every command exits 0 |
| Full platform suite | running |
| Audit | audit eight took M, and group 3 with N in it, on 24 December. It has not read this file |
