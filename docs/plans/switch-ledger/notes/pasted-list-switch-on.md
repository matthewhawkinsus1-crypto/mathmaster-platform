# Pasted-list rostering switched on: why each box

Lane `claude/lane-pasted-list-switch-on`, cut on `main` at `8edb98547`. One constant: `PASTED_LIST_ROSTERING` in
`src/platform/admin/pastedRosterSwitch.js` is `true` (the owner's yes to **Q108**, 2026-12-21, "build only"; recorded in
`docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`). It is meant to go out with release R2.
No file under `functions/`, no rules, no index and no screen code changes.

Boxes: (a) 1, (c) 1. None (b), none (d), none (e).

- **(a) owner-approved visible change (Q108):** the constant. The root administrator sees "Paste a list…" in Sign-in
  Access's Create student account section. Nobody else sees anything new. Held by
  `tests/platform/pastedRosterSwitch.test.mjs`: the switch is on as shipped; the button is drawn for the root
  administrator, and not for a teacher or for an administrator without root authority; switched off (a stand-in,
  `helpers/pastedRosterSwitchOff.mjs`), no button.
- **(c) no behaviour change:** the switch file's header comment.

The records of the screen itself (pull request #808) stay as they were written, under `on-main/pr808.json`.
