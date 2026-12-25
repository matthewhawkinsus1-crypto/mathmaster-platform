# An integration file's cleanup deletes only its own documents

Patch: `slice-patches/integration-cleanup-deletes-only-its-own.patch`
sha256: `1dd646bc3f5c2021c81369f8007d082f9d70137c4608e02dbdf593be4e22d340`
Base: main `e9ec364389f3812269d781e210cc9cae34202b86`
Tree after: `2566acdf15611674933317282527d1180265bdda`. Also applies on the firm base 0ebb7031917e.
Tests only. Claimed and OK'd by the integrator (Q288). Independent of my other patches.

## The fault

`tests/integration/accessMoves.test.mjs`, its last test, failed once on #996's
head (run 51713734340) with "That class no longer exists", and passed on re-run.
#996 touched nothing near it.

## Cause, found and reproduced

Not a race in that test's setup. Another file deleted its class.

The integration files run side by side in one emulator database.
`dolExtraTimeServer.test.mjs` cleans up, before and after, by deleting every
document in `classes` (and ten other collections) whose id **contains** its
prefix `d7-`. accessMoves names its classes `am` + 8 random hex + `-class-a`.
In the failed run the log shows that id was `amc2c88ad7`: so the class was
`amc2c88ad7-class-a`, which contains `d7-`, and it was deleted.

One random id in 256 ends in `d7`. So this failed about once in 256 runs of
that suite, for this file alone.

Reproduced: with accessMoves' id forced to end in `d7` (scratch only, not in
the patch) and the two files run together, 3 of 3 runs fail. With the patch,
3 of 3 pass, 24 of 24 tests.

## The change

- `tests/integration/support/ownDocuments.mjs` (new): `idIsOurs(prefix)`
  matches the prefix at the start of an id or straight after a separator
  (`15:d7-…`, `x__d7-…`), never in the middle of a word.
- `dolExtraTimeServer.test.mjs` uses it in place of "starts with or contains".
  Same eleven collections, same two cleanups.
- `tests/platform/integrationCleanupOwnDocuments.test.mjs` (new, 5 tests): the
  deleted id is not matched; every id shape that file writes still is; and no
  integration file may delete by an id that merely contains a bare prefix.

Nothing is cleaned less: in a run of that file alone I recorded every id its
old filter matched by "contains", 26 ids in 15 shapes, and all 26 are matched
by the new one.

## Checks

- Platform test 5 of 5; 128 of 128 with the other tests that read these files; lint 0.
- `dolExtraTimeServer` alone under the emulator: 8 of 8.
- Faults 7 of 7 red: "contains" back; start-only (its composite ids left
  behind); a letter counted as a separator; any prefix accepted; the old filter
  back in the file; a collection dropped from the cleanup; another file made loose.
- Not run: the whole integration suite, or any full suite.

## Left as it is

`studentAssignmentOverrides` and `teacherExtension` delete by ids containing
`:` + their prefix. A random id here has no colon, so they cannot collide this
way; the new test allows that form and forbids the bare one.

## Audit four: TAKE, nothing owed

It confirmed the 26 ids and reproduced the collision (1 of 24 fails before, 24 of 24 after).

Two things to know, neither changed in the patch:
- In my forced runs and audit four's, the test that failed was the file's first
  ("moved to another class", a TypeError), not its last as in CI. Same cause:
  the class is gone; which test meets it depends on when the other file's
  cleanup runs.
- A limit of the new test, found by audit four: it does not catch the loose
  filter written as a template, `.id.includes(\`${P}\`)`. No file does that today.
