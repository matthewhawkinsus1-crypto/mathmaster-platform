# An excused student keeps their Late Pass: the patch

**A fix for the live app, with no switch, so it needs the owner's yes by number.** It is made on main and does not need the teacher settings steps.

**Today:** a student the teacher excused from a lesson can still use a Late Pass on it after it closes. The lesson counts for nothing, so the pass is spent for nothing. My Rewards already leaves excused lessons off its list; this is the other way in, from the lesson itself.

**With it:** the server refuses before a pass is spent, and says: "Your teacher excused you from this, so you do not need a pass." Passes already used stay as they are, and no grade changes.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: main `7205e19b4`) | | `3e2cb4993522dea684bded04eda8e32eee6b2082` |
| `01-excused-keeps-the-pass.patch` | `62a0322e790837770b9c43bc4a189a7908d348e81711ba2bd47bf0b702681662` | `4addf075869f130b34c1b80f546502bb809277d3` |

| Check | Result |
|---|---|
| Late Pass tests and every guard | 393 pass, 0 fail |
| Full platform suite, emulator groups | not run |
| Switch ledger; lint | 0; no error |
| First load | no page file changes |

**With step 5 of the teacher settings**, which already refuses it on open work while its switch is on: the code joins with no conflict. Two ledger files do conflict (`latePass.mjs.json`, `latePassStore.mjs.json`): keep both sides' lines.
