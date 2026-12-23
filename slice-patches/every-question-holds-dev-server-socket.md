# every-question-holds-dev-server-socket.patch

From lane `claude/lane-ci-repair`, 23 December 2026, night job 3 from the integrator:
"every-question-renders" failing one question with "Execution context was destroyed, most
likely because of a navigation" (#914, then #923) and passing when run again. Test driver
only; no product code, no workflow. Nothing here is applied to main.

| | |
| --- | --- |
| Base commit | `c9734b4b6bbe8f636b7e0d7e190248f4752cd60f` (main) |
| Tree after | `8b796e15f22c199f94ec6ebbc68cb35362840cc0` |
| sha256 of the patch | `bade70607bb9cf0f49663dc075cfc482f141766dd1eb73bdc06ad858d8ec3540` |

```
sha256sum slice-patches/every-question-holds-dev-server-socket.patch
git checkout c9734b4b6bbe8f636b7e0d7e190248f4752cd60f
git apply --index slice-patches/every-question-holds-dev-server-socket.patch
git write-tree          # 8b796e15f22c199f94ec6ebbc68cb35362840cc0
```

## What I can show and what I cannot

**The page was reloaded under the driver, through the dev server's live-reload socket.** That
much the evidence supports. Which of the socket's two reloads it was in CI, I cannot prove:
CI kept neither the page's console nor the server's log, and I did not get the failure to
happen by itself here.

| Evidence | |
| --- | --- |
| The two CI failures | #914: `m3t2l1h-wu-1`, desktop, about 30 s into the sample. #923: `q_section-1_1_2`, phone, about 91 s in. Different questions, different devices, each ONE finding in a run of 508 questions on four pages at once. |
| What can reload the harness page | Read through: the app's own reloads all sit behind a button; the driver's only reload is in its self-test; the run writes nothing the server watches until it ends. That leaves the dev server's page script (`vite/dist/client/client.mjs`), which reloads when the server says so, and when its socket closes ("server connection lost", then it waits for the server and reloads). |
| A served file touched mid-run (the server tells every page to reload) | Main's driver: `Execution context was destroyed, most likely because of a navigation`, word for word, and findings on several pages at once. |
| One page's socket closed on purpose, 20 s into the sample | That page alone reloaded; one question failed; the other three pages went on. |
| Unprovoked | Not reproduced: 40 runs on the failing lesson, 5 full runs from an empty dependency cache (three under CPU load). No server reload was logged in any. |

One page of four is what a closed socket does, and a server's reload reaches all four, so the
closed socket fits CI better. Why a socket would close on a CI runner I do not know.

## The fix

The driver's pages take no reload from the dev server: the driver answers that socket itself
(`context.routeWebSocket`) and never connects it to the server. The page's script finds its
socket open, hears nothing, and is never told to reload or that the connection was lost. Both
reload paths go through that socket, so both are closed, whichever it was.

- `tests/browser/support/devServerSocket.mjs` (new): `isDevServerSocket` (only sockets to the
  dev server's own host) and `holdDevServerSocket`.
- `tests/browser/everyQuestionRenders.mjs`: one call, where the driver opens every page,
  before the page exists.
- `tests/platform/everyQuestionHoldsDevServerSocket.test.mjs` (new, 3 tests).

**Nothing is retried, skipped or caught.** A question that cannot be rendered is still a
finding, and so is a reload from any other source. A question needs nothing from that socket:
everything it loads comes over ordinary requests.

**What it gives up:** the driver no longer notices a dev server that reloads its pages. That
is a fact about the server, not about a question, and the companion patch
(`every-question-server-log-on-failure.patch`) prints the server's log when the job fails.

| With the fix, full CI-mode run (self-test, then 508 questions, 2,032 screens) | Result |
| --- | --- |
| Plain | passed, no finding; every self-test fault still seen |
| A served file touched 120 s in | passed, no finding (main's driver fails here) |

Counts match CI's own (508 rendered, 2,032 screens).

## Checks run, on a worktree of the base with the patch applied

| Check | Result |
| --- | --- |
| Patch applies to a pristine base | yes; tree `8b796e15f…` |
| New platform test | 3 of 3 |
| Planted faults | 10, each red: any host held, any address held, the origin ignored, the socket connected to the server, the socket closed, a bad address held; the driver not holding, holding after the page exists, holding another origin, calling a failed render "skipped" |
| Tests that name the driver (38) | all pass |
| `npm run lint` | passed |

CI installs Playwright 1.55.0; `routeWebSocket` has been there since 1.48. Run here on 1.63.0,
so not on CI's exact version. Not run: the full platform suite, a CI runner.

Other drivers on the same dev server can be reloaded the same way; only this one is changed.
