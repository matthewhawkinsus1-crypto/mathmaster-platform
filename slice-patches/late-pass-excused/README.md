# An excused student keeps their Late Pass: the patch

**Held back: not being asked for now.** No screen in the app excuses a student from a whole lesson today. When one is built, one rule has to cover the pass, the student's Grades page and every export together; this patch covers the pass alone. It is made on main, has no switch, and does not need the teacher settings steps.

**Today:** a student the teacher excused from a lesson can still use a Late Pass on it after it closes. On the student's own Grades page the lesson counts for nothing. The grade sent to TEAMS is still sent, and a pass can still raise it. My Rewards already leaves excused lessons off its list; this is the other way in, from the lesson itself.

**With it:** the server refuses before a pass is spent, and says: "Your teacher excused you from this, so you do not need a pass." Passes already used stay as they are. No stored grade moves, but a student who could have raised that TEAMS grade with a pass no longer can.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: main `7205e19b4`) | | `3e2cb4993522dea684bded04eda8e32eee6b2082` |
| `01-excused-keeps-the-pass.patch` | `2c7168255d95e6c1e6d205e9528819e229d1718d472472c896c2dfacb1327228` | `ae01dae274279d4db692c72f67c99d6f2673a868` |

| Check | Result |
|---|---|
| Late Pass tests and every guard | 393 pass, 0 fail |
| Full platform suite, emulator groups | not run |
| Switch ledger; lint | 0; no error |
| First load | no page file changes |

**With step 5 of the teacher settings**, which already refuses it on open work while its switch is on: the code joins with no conflict. Two ledger files do conflict (`latePass.mjs.json`, `latePassStore.mjs.json`): keep both sides' lines.
