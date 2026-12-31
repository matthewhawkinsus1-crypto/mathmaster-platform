# The nightly's stop in Remove from TEAMS at 390 says more (31 December 2026)

Asked by the integrator. Main's nightly of 31 December (run 52989503475, job
district-id, head `39c9edb0c258`) stopped in
`tests/browser/teacherWorkflow/teamsRemovalJourneys.mjs` at 390 wide with
"locator.click: Timeout 30000ms exceeded." and nothing more: the script
printed the error's first line only, and the job uploads no picture. A second
run of the job stopped at the same place. It does not happen on this lane's
machine (the merge 24 of 24, its first parent 14 of 14), which has a newer
browser than CI's and cannot fetch CI's.

These two patches change nothing that is tested. They make the next red run
say which button, and what lay over it.

Base for both: main `39c9edb0c2582c0b894734e84a6e5f164bf5177e`. Each
applies alone.

| patch | sha256 | tree after, alone |
|---|---|---|
| `1-the-script-prints-the-whole-error.patch` (tests only) | `0dd3fa66a3927dc78b97fac4e5be7ccfaca16026360bdb880f3b040a7437c34b` | `6dbed90b0ab6f4f6dffb3fe3dc842f5919deef80` |
| `2-workflow-district-id-uploads-its-pictures.patch` (a WORKFLOW change: the owner's yes) | `3d9f3a13e33d7f09bfdef96f2f3e1941c4f30c7e4d817806575d95f12f7a2538` | `b4de5d0dc53a1be8feda6d5a7deaf9be873dace7` |

**1.** At a stop the script now prints, after the line it printed before:
the whole error (Playwright's call log, which names the button and what took
the click instead), and every question or notice on the screen with where it
lies and how big it is. Nothing changes when the journey passes. Run: the
patched script at 1440 and 390 passes; with a click made to fail on purpose
(in a scratch copy, not in the patch) it printed the call log and the two
notices on the screen.

**2.** The district-id job uploads `tests/browser/artifacts` when it ends,
red or green (`if: always()`, `if-no-files-found: ignore`), as the
teams-family-emails job already does. No check is loosened, nothing is
skipped, no step is shortened. Run: `tests/platform/ci*.test.mjs` and
`workflow*.test.mjs`, 193 of 193.

Not run: no workflow run was started, cancelled or repeated by this lane.

## A third patch, tests only (added later the same day)

`3-the-callers-district-always-answers.patch`, sha256
`7ba3f847583df4b57d6dece861d85245d8890059f5d5966e10f58578c852fb0f`, base main
`39c9edb0c258`, tree after, alone, `b8182f48d37f8d2554cedd3ef17816bf43ec8ec1`.
One new file, `tests/platform/callerDistrictAlwaysAnswers.test.mjs`, nine
tests. Since the district's own settings are read, every settings read first
waits until the sign-in's district is known; a wait that never ended was
suspected for the nightly's stop and cleared. Five tests hold that each
sign-in, sign-out, change of user and failed token read ends the wait; three
write down the only ways it does not end (none the app reaches by itself);
one refuses the own settings being on while both switches that supply the
wait are off. Run: the file 9 of 9, lint 0.

## What the runs said

On GitHub the code of `39c9edb0c258` passed the district-id job 8 times and
failed twice, both failures being the one scheduled run (first attempt and
re-run). No run with patch 1 failed, so the cause of the two stops is not
known.

## Second cuts after audit ten (31 December, late)

Audit ten: patch 1 TAKE WITH CHANGES (with the page frozen the stop's screen
read never returned, so the script hung where it used to end); patch 3 TAKE,
with two things raised. These are the cuts to take; 1 and 3 above are not.

| patch | sha256 | tree after, alone, on main `39c9edb0c258` |
|---|---|---|
| `1b-the-script-prints-the-whole-error.patch` | `c697097f404a3601167c8efad243ea710851baeaf0e8e266f3c51a6d57255497` | `f838b76851388e12df65236023998ef296dcc261` |
| `3b-the-callers-district-always-answers.patch` | `ce3e17def51476ee78abdc1065325514d040751e797533ad9158f0f990c56e6e` | `819b94bb8e62f13db786602f8deb369d418a13d0` |

1b: the screen read at a stop has two seconds at most, then the report goes
on without it. 3b: one more test (a second user signing in after the first's
token was read waits for their own, and carries nothing of the first's; with
the reset taken out of the carrier it fails), and the note's count put right.
Ten tests, 10 of 10.
