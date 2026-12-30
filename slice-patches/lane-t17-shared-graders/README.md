# Track 17: patches

The server keeps a device's verdict: detail with the owner.

Base: `ad2e1ba374aa7a25847181ff51889fd07c052b81` on `claude/lane-after-release-set`. Apply in order with `git apply --index`.

| Patch | sha256 | Tree after | What a person sees |
| --- | --- | --- | --- |
| `01-SHOWN-VERSION-MODULE` | `0fc0f446de787cfe01cca33adcee18c17b33d2af61ba177d715238ac5791f239` | `c2ef50033a28` | nothing: a new module under `functions/shared`, loaded by nothing, and its tests |
| `02-COUNT-OF-VERDICTS-BY-KIND` | `91bae3b5462812380f4ee06125529623911397b1316e594105fd98f41679eb74` | `d6c31182bb92` | nothing: a read-only count for the owner's terminal |
| `02w-WORKFLOW-RUNS-THE-COUNT-SUITE` | `23e88574bb5c7d638595c16c33471faa51c41bc790977b18ea49c0ec57f6c532` | `9457fe290996` | nothing: WORKFLOW, the integrator's to place |

All three also apply on the tip with the whole trial list (02 to 60) on it.

**02 is run only by the owner, or the person the owner names.** It writes nothing and has no writing form. It prints kinds and counts: no name, class, lesson or answer.
`node scripts/count-device-verdicts.mjs --project <project-id> --confirm-project <project-id>`
