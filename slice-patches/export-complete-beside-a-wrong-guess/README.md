# A district's export is complete beside a wrong guess at a student ID (31 December 2026)

**Scripts and tests only. No `functions/`, no `src/`, no workflow.** Asked by
the integrator; it stands before the demo district's record.

**Patch:** `export-complete-beside-a-wrong-guess.patch`, sha256
`93151b515a5b7bb7d8d8084a2da90fa5ee444005cea9e2419c95ea86ec8c4fb2`,
27,489 bytes.

| base | tree after |
|---|---|
| main `06614a7ee2e262f35416b854c05e9f2f1dfc14c1` | `1bea49846071acf6783dcfa3aa048801b838e017` |

## The fault, reproduced on main

When somebody types a student ID that is on no roster, the server counts the
wrong guess in `authThrottle` with no district, on purpose: nothing says
which district a mistyped ID belongs to (ruling R5-PRE). Readiness and the
backfill already know this from one list,
`scripts/lib/districtCompleteness.mjs` `EXPECTED_WITHOUT_DISTRICT`.
`scripts/lib/districtExport.mjs` did not: such a record was "no district on
record", which always makes an export by stamp NOT COMPLETE, so
`verify-district-export.mjs` exits 1 and both deletions refuse.

It reproduces. The new test file, run on main `06614a7ee2e2` unchanged but
for the file itself: 6 of its 7 tests fail (the seventh holds what must not
change, and passes before and after). The accounts tool says it in its own
words: "The export says it is not complete: authThrottle: 1 record(s). The
record does not say which district it belongs to, and the export was not
told to assume one district."

## The mend

On the pattern of `isSharedForTheDemo` in the same file, and for any
district:

- A document of a top-level collection that `EXPECTED_WITHOUT_DISTRICT`
  names, that carries no district and holds nothing under it, is **never
  taken** into an export by stamp, so **never deleted** (the purge deletes
  only what the export's walk finds).
- It is **counted apart**: its own reason in the manifest's `skipped`,
  `no-district-on-record-by-design`, with the count, the meaning (`why`) and
  the list's own sentence for that collection (`detail`). The export script
  prints one line for it.
- The export is **complete beside it only while it carries no district.**
  "No district" is what the count of the same list calls none: the field
  absent, null or an empty text. A throttle record that names a district is
  judged as every record is (its own district takes it; another district's
  is left). One whose district is blank text or no text, one with records
  under it, and records under one that is gone stay "no district on record":
  NOT COMPLETE, as before.
- **Every other collection is as strict as it was.**
- **One list.** The export imports `EXPECTED_WITHOUT_DISTRICT`; a test holds
  that the export's code never spells a collection's name itself.

No change to the deletion tools or the readback: they read the manifest's
`complete` and walk the database with the same walk, so they follow.

**One choice to confirm.** Under `--assume-single-district` nothing changes:
that mode takes every record of a district's collection whatever it says, so
there is no "no district on record" there, and the guess goes with the rest
as it does today. A test holds it. If "never taken for any district" is
meant to reach that mode too, it is a second, separate change: say so.

## Files

- `scripts/lib/districtExport.mjs`: the reason, its text, `isNobodysByDesign`,
  `expectedWithoutDistrictLines`, one branch in the walk.
- `scripts/export-district-data.mjs`: the line it prints.
- `tests/platform/districtExportBesideAWrongGuess.test.mjs` (new, 7 tests):
  the one list; complete for the demo district, the current one and a third;
  each thing that stays strict; nothing changes under the assumption; the
  readback script; the purge of records; the purge of accounts and files. In
  both purges the guess is exactly as it was afterwards.
- `tests/integration/districtExportPurge/districtExportPurge.test.mjs`: one
  test more, the real scripts as an operator types them on the Firestore
  emulator: export exit 0 and "Complete", readback exit 0, purge exit 0 with
  a complete certificate, two guesses and the other district untouched; then
  a grade with no district still makes the next export NOT COMPLETE, and the
  message does not name `authThrottle`.

## Run

- The new platform file: 7 of 7. On main without the mend: 1 of 7.
- Every `tests/platform/district*.test.mjs`, the demo people tests, the one
  opener test and `r4HidesByName`: 709 of 709 (before the emulator test was
  added; the suite below is on the final cut).
- `npm run test:district-export-purge:emulator`: 7 of 7.
- `npm run lint`: exit 0. `node scripts/switch-ledger.mjs`: exit 0.
- **Still running as this page is written, figures to follow in this file:**
  the full platform suite; the emulator suites for export and purge, the
  two-district rehearsal, the demo people writer, readiness and the
  backfill; and the demo lane's rehearsal, which is not on main, on its own
  commit `4bcc1c7fbeab` with and without this patch.

## Not run

Nothing against a real project: every database here is a fake or a `demo-`
emulator. No browser suite (no screen changes).
