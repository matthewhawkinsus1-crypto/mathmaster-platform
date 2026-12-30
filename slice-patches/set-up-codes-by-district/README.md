# Set-up codes: each district's own setting (track 7)

Base: `ad2e1ba374aa7a25847181ff51889fd07c052b81` on `claude/lane-after-release-set`, tree `e0e6a530627ce74d8b6dc4fb6a40b2bc006f3957`. Apply in number order with `git apply --index`.

| Patch | What it is | sha256 | Tree after |
| --- | --- | --- | --- |
| `01-WHETHER-A-DISTRICT-USES-SET-UP-CODES.patch` | A new file that answers whether a district uses set-up codes. Nothing loads it yet. | `6b243e60c1c807c6d103de3efb9fe9acb255c3323b7d072f703b7aa104739ddd` | `5c49c41a3ee002f3213f03a61dd26de3ad42363e` |
| `02-CLASS-CODE-COUNT.patch` | A mend, with no switch. Detail with the owner. | `6e2047fabebe74e83c8089752c4a2f0312f8a4e00441d4f78bf50e18b68843ed` | `c049f6cd2b672993366138d5a4f9023dd91b4e34` |
| `03-SET-UP-CODES-BY-DISTRICT-OFF.patch` | The server asks the district's own setting, behind `SETUP_CODES_BY_DISTRICT`, off. | `f9f7b9f7e3f944075bd7f095a532255ed4731ec920c438c98d16916895a3525c` | `3a4038dcf0f84560c8bc0d67c1b5596a45a5e187` |

02 also applies alone on the base (tree `bd19ecf8b2e0a004e10d0887a1a0460568b6eefc`). 03 needs 01 and 02.

**02 and 03 wait for the integrator's go-ahead** on `functions/accountsFunctions.js`, `functions/classroomFunctions.js` and `functions/lib/auth.js`.

## What 03 does

**Switch off, as shipped:** as before. One platform record, `platformFlags/studentSetupCodes`, answers for every district.

**Switch on:**

- The current district keeps that record and the button on the Administration screen.
- Every other district has its own record, `districts/{id}/status/studentSetupCodes`. With none, set-up codes are off there.
- Off for a district: its students use a class code, and nothing there makes a set-up code. On: as set-up codes work today.
- Turning them on or off changes only the district the administrator is signed in to.
- Turned off, a code already given out stops working at once. It works again if they are turned back on before its last day.
- While one district is known, a first sign-in goes the way it went before.

Nothing under `src/` or `functions/shared/` changes, so the built site and its first load are the base's. `firestore.rules` does not change: no browser can read or write a district's `status` records already.

## Still to decide

How another district's setting is turned on. The Administration button reaches only the district the administrator is signed in to. This waits for the owner's answer on who may change it.

## Before the switch goes on

02 first, then the functions of 03 deployed, and the owner's yes by number.
