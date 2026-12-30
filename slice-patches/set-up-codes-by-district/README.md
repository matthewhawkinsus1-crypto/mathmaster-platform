# Set-up codes: each district's own setting (track 7)

Base: `ad2e1ba374aa7a25847181ff51889fd07c052b81` on `claude/lane-after-release-set`, tree `e0e6a530627ce74d8b6dc4fb6a40b2bc006f3957`. Apply in number order with `git apply --index`.

| Patch | What it is | sha256 | Tree after |
| --- | --- | --- | --- |
| `01-WHETHER-A-DISTRICT-USES-SET-UP-CODES.patch` | A new file that answers whether a district uses set-up codes. Nothing loads it yet. | `f2bc65c773f3f39275bb8d3570a5a48e80a6644913e6a04423d4a68768d2a128` | `d907d1d862d98412b0b64b4c54107ed6cb4b9d0c` |
| `02-CLASS-CODE-COUNT.patch` | A mend, with no switch. Detail with the owner. | `21b3160bec77fb02382922ad0b1a399a74175c8a79b5602ddfc36645976d2278` | `4cd2dd47d92693ebc9779bd122db6187029c474b` |
| `03-SET-UP-CODES-BY-DISTRICT-OFF.patch` | The server asks the district's own setting, behind `SETUP_CODES_BY_DISTRICT`, off. | `cde40213eeb5c219be52af434e66eec720f95bacf48f48b41f6884bc62086329` | `56161b74e29a5643edadb300f821cd6fc6d2e025` |

02 also applies alone on the base (tree `d52fe697cc7b26ebad2bf302fe52374067377cb6`). 03 needs 01 and 02.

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

**With the switch on and a second district known, connecting Google differs in three ways:**

- In a district with set-up codes on, while the current district has them off, a student who has a PIN cannot connect Google with the PIN alone. Their teacher presses New set-up code, and that code connects it.
- An account locked out for wrong tries that types a code too short or too long to be one is told the code does not look right, whatever the student ID. In every other case it is told it is locked out, as now.
- A student who types another district's class code is told their ID is not on the roster, not that the code does not match.

Nothing under `src/` or `functions/shared/` changes, so the built site and its first load are the base's. `firestore.rules` does not change: no browser can read or write a district's `status` records already.

## Still to decide

How another district's setting is turned on. The Administration button reaches only the district the administrator is signed in to. This waits for the owner's answer on who may change it.

## Before the switch goes on

02 first, then the functions of 03 deployed, and the owner's yes by number.
