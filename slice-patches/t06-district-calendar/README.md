# Track 6: closed days by district

Lane `claude/lane-t06-district-calendar`. Take ONE of the two; they are the same change.

| File | sha256 | Applies on | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| `A-CLOSED-DAYS-BY-DISTRICT.patch` | `b829fc03aaad68398cfbe5e991382bf2cd151c9c2debc8ae200a4805df792ee3` | `ad2e1ba374aa` | `e0e6a530627c` | `e5c9c63538e3` |
| `A-OVER-THE-TRIAL.patch` | `a7a546e0505ec59881b25f3181b2a5c0e1b4b9f74b4c45354186724637052f53` | the same commit with the trial's 02 to 60 in name order | `49ded93b210f` | `15b43a4fb90b` |

Apply with `git apply --index`. The two differ in one line of `vite.config.js` and two ledger records.

**What it does.** The closed days were one constant for everybody. Every reader now asks by district, behind `OWN_CALENDAR`
(`functions/shared/closedDays.mjs`), **off**. Off, the answer is the shipped days for everybody and the built site is the base's.
On, the current district (and a record or sign-in that names none) keeps the shipped days until it has its own; another
district has its own, or weekends alone; a district nobody has loaded is refused. The boxes and the reasons:
`docs/plans/switch-ledger/notes/own-closed-days.md`.

**Do not turn it on with this patch alone:** nothing loads a calendar yet, so on, every question is refused. The store is piece B.
