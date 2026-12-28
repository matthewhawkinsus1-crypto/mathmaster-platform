# A trial only: the two district sets joined on the second settings release (`24a86641d`)

For the rules lane, to compare with its own join. Not gated beyond what is said here, not audited, not a release cut.
The cut that stands is in `../README.md`, on the first settings release.

Base of the trial: `f383e5cbca1a` merged with `24a86641d` (a merge with no conflict; tree `d9b27be30fe2`). Then
these thirteen patches with `git am` in number order. They are the patches of `../district-over-line6/` (1 to 7)
and `../before-a-second-district/` (1 to 6) with about twenty files joined by hand in R6, R5 and R7 (switch lists,
`tests/platform/helpers/wrappedFunctionsProof.mjs`, `tests/integration/districtJobs/districtJobs.test.mjs`,
`tests/platform/sharedSettingsStep3.test.mjs`, one comment in `functions/shared/districtTenancy.mjs`, one table row)
and the ledger records of that comment made again.

One assertion differs from the cut that stands, in `tests/platform/districtWrappedGrading.test.mjs` (R5): with a
second district known, a teacher with no label is refused whole, nothing written, where before each item was
refused inside the callable; the callable reads a shared settings document first. With one district known nothing
differs.

Run on it: 255 district tests at the R6 and R5 points and 265 at the end, no failure; the switch ledger per patch
and over the whole from `24a86641d`, exit 0 (the ledger-only patch is measured over the whole). NOT RUN: the full
platform suite, lint, the builds, every emulator suite.
