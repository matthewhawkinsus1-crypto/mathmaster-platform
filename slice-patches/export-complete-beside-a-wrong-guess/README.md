# A district's export is complete beside a wrong guess at a student ID (31 December 2026)

**Scripts and tests only. No `functions/`, no `src/`, no workflow.** Asked by
the integrator; it stands before the demo district's record.

**Patch (the second cut, the one to take):**
`export-complete-beside-a-wrong-guess-2.patch`, sha256
`20a5093e42e01cbfab3494339de852ae520346a299d80066619e21d29ee2b7ee`,
46,131 bytes.

| base | tree after |
|---|---|
| main `06614a7ee2e262f35416b854c05e9f2f1dfc14c1` | `98bdd464bc1ea6d39f096af5afff63cb4c74ebe5` |

The first cut (`export-complete-beside-a-wrong-guess.patch`, `93151b515a5b…`)
is kept beside it for the record and is **not** to be taken: audit four
found what it missed (below).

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
- **Not when it is named for one of the district's own** (audit four's
  finding on the first cut). A counter can be written with no district for
  an ID that is rostered afterwards, and it then stays until that student
  next signs in (which deletes it) or mistypes (which writes the district
  on it). Such a record is named `student_<ID>` or `googleLink_<uid>`. If
  the name after the underscore, or the whole name, is the name of a
  top-level record taken for the district (a student's `grades` record, an
  alias) or the `uid` one of them says, whatever the letters' case, the
  record may be about one of the district's people. **I kept it strict:**
  it is not taken, it has its own reason
  (`no-district-on-record-and-named-for-one-of-the-districts-own`), and the
  export is NOT COMPLETE, exactly as on main. The message says what clears
  it: that person's next sign-in, or a wrong guess for them, then export
  again. Taking it as the district's instead would be a record with no
  district taken on the strength of its name, which the export by stamp
  never does; if that is wanted for a district that has ended and whose
  students will not sign in again, it is a decision, and a small change.
- **Every other collection is as strict as it was.**
- **One list.** The export imports `EXPECTED_WITHOUT_DISTRICT`; a test holds
  that the export's code never spells a collection's name itself.

**The deletion certificate says what was left.** The purge's certificate,
both `deletion-certificate.json` (`leftAsNobodys`: collection, count, why)
and the `.md` under "Still in the database", names the records left where
they are as nobody's, how many and why. With none there is no such line.

**Three tools use this walk, not two.** The export, the purge of records,
and `scripts/lib/demoPeopleUndo.mjs` (taking demo people back), which
refuses when the walk cannot judge every record. With this patch a
stranger's guess no longer holds the undo up; a counter named for one of
the people being taken back still refuses it ("Not every record could be
judged"), as on main. The readback and the purge of accounts and files read
the manifest's `complete`.

**The list's words are wider.** `EXPECTED_WITHOUT_DISTRICT.authThrottle` now
speaks of both kinds of counter the server writes with no district: a
student ID on no roster, and a sign-in still awaiting its district. The
readiness test that quotes the sentence is changed to the new words, and
nothing else in it.

**One choice to confirm.** Under `--assume-single-district` nothing changes:
that mode takes every record of a district's collection whatever it says, so
there is no "no district on record" there, and the guess goes with the rest
as it does today. A test holds it. If "never taken for any district" is
meant to reach that mode too, it is a second, separate change: say so.

## Files

- `scripts/lib/districtExport.mjs`: the two reasons and their texts,
  `isNobodysByDesign`, `namesOneOfTheDistricts`,
  `expectedWithoutDistrictLines`, the walk's branch and its judging at the
  end (the students are known only once `grades` has been walked).
- `scripts/export-district-data.mjs`: the line it prints.
- `scripts/lib/districtPurge.mjs`: the certificate's field and line.
- `scripts/lib/districtCompleteness.mjs`: the list's sentence, widened.
- `tests/platform/districtExportBesideAWrongGuess.test.mjs` (new, 8 tests):
  the one list; complete for the demo district, the current one and a third;
  each thing that stays strict; a guess named for a rostered student in any
  case, an alias, a teacher's and a student's account is not complete and
  both deletions refuse, while one named for another district's person, an
  ID nobody has or a part of an ID is nobody's; nothing changes under the
  assumption; the readback script; the purge of records with its
  certificate; the purge of accounts and files. In both purges the guess is
  exactly as it was afterwards.
- `tests/integration/districtExportPurge/districtExportPurge.test.mjs`: one
  test more, the real scripts as an operator types them on the Firestore
  emulator: export exit 0 and "Complete", readback exit 0, purge exit 0 with
  a complete certificate that names the two guesses left; the other district
  untouched; then a guess named for one of the other district's students
  makes its export NOT COMPLETE with the words that say what clears it, and
  a grade with no district does too.
- `tests/integration/demoPeopleWriter/demoPeopleAdding.test.mjs`: in the
  undo's refusals, a stranger's guess does not hold the undo up and one
  named for one of the run's own students does.
- `tests/platform/districtReadiness.test.mjs`: the quoted sentence.

## Run (on the second cut)

- The new platform file: 8 of 8. The first cut's file on main without the
  mend: 1 of 7.
- Every `tests/platform/district*.test.mjs`, the demo people tests, the one
  opener test and `r4HidesByName`: 710 of 710.
- `npm run test:district-export-purge:emulator`: 7 of 7.
  `npm run test:demo-people-writer:emulator`: 27 of 27.
- One break planted by hand (the named-for-the-district's-own check taken
  out): the new file goes red.
- `npm run lint`: exit 0. `node scripts/switch-ledger.mjs`: exit 0.
- **Still running as this page is written, figures to follow in this file:**
  the full platform suite; the emulator suites for export and purge, the
  two-district rehearsal, the demo people writer, readiness and the
  backfill; and the demo lane's rehearsal, which is not on main, on its own
  commit `4bcc1c7fbeab` with and without this patch.

## Not run

Nothing against a real project: every database here is a fake or a `demo-`
emulator. No browser suite (no screen changes).
