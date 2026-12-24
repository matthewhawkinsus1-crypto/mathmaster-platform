# Larger text (M and N), without groups 2 and 3

**Not needed (24 December): group 3 contains it, and the owner has said yes to all of group 3 (Q476). Kept for the record; it is not cut for later mains.**

`A11Y-M-N-LARGER-TEXT-ALONE.patch`, sha256 `26052c613b56c89445bccf9f005c35f4b2d28fb54f5829cecf4a80b23c3ea61b`, 47,496 bytes, on #954's branch after #928, commit `ae3003d92`, tree `91a552ff0ea13ee37342bb017966aa2f999ae92c` (main is to have this tree when #954 merges); tree `ffed40eb3b7b23cde018d7bfa26788f64c5fcc23`.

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
| On #928, before the last cut: accessibility cases | 30 of 30 |
| On #928: the commands of CI's "Tool tests, audits, builds and lint" job, but `npm ci` | every command exits 0 |
| On main after #954 (`45f9341d7`, same tree): accessibility cases, CI job commands, full platform suite | 30 of 30; 21 of 21 exit 0; 23,001 pass, 0 fail, 2 skipped |
| Audit | audit eight took M, and group 3 with N in it, on 24 December. It has not read this file |
