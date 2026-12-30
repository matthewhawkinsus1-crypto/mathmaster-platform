# Pilots, sixth patch: the way to turn on the record of every answer

**The owner said yes to Q788 on 30 December 2026. The merge, and turning each switch on, still wait for the owner's yes by number.** One patch, on main `23f5bdcca7c9688419a0d0801bdf166149317472` (tree `c367b14effcb`). It needs none of the other pilot patches.

| Patch | Tree after it | sha256 |
|---|---|---|
| `0001-A-terminal-tool-for-the-switches-that-keep-every-ans.patch` | `8675e9f50288af2b21de464d7dfd7ec8029f0a58` | `12a1ce85be6468981831db3e478571ec01f62409b9782b330dc0e39149f37689` |

**What it is:** a command, `scripts/set-student-data-capture.mjs`. The code that keeps every answer is already on main; its two switches are live settings that no screen or command could change. See `docs/plans/pilot-capture-before-22-february.md`, "Keeping every answer".

**What it does:**

- Asked nothing, it prints what is on now and writes nothing.
- Asked for a change, it shows the switches before and after, and writes nothing.
- With the code that printed, a full name, a new folder for the receipt and one more typed flag, it changes **one** switch, writes one line in the audit log, and reads the setting back.
- It will not turn a switch on while new records are not given their district. Against the live project it changes nothing unless the checkout is exactly what the live functions run.

**Release:** none. No file under `functions/` or `src/` changes, so no first-load bytes. It must be merged, and the live functions released from a commit that has it, before it can change the live setting.

**Beside the fourth patch:** the day record's switch lives in the same setting, so once both are merged this command turns that on too. Nothing in either patch needs to change.

## Checks

- The real command against the database emulator: 5 of 5, in the run that already holds the other live-switch tool (22 of 22). It leaves exactly what the server function leaves: the same fields and the same audit words.
- The tests every operator tool must pass: 40 of 40. Lint: no errors.
- The full platform suite: to be run; added here when done.

No test was skipped or loosened. Two lists of operator tools name the new one.
