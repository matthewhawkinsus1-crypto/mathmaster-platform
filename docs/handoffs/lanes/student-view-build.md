# Lane: the student view build

Branch `claude/lane-student-view-build`, cut from `main` at `10052c787` (#844). Led by the builder lead.
The student view redesign the owner approved on 14 December ("Go with all 8", "Go with all 4") and said to build ("Start the UI build").

Nothing here is deployed, nothing writes to production data, and nothing the current district sees changes.

## Where it stands (19 December)

**Phase 1, design only. No code.** The build waits for the builder lead's BUILD, which needs the integrator's BUILD on its board (`docs/handoffs/two-leads.md` on `claude/district-platform-phase2`).

## Done

| What | Where |
| --- | --- |
| The three 14 December pages and their pictures, unchanged (copied byte for byte from `claude/lane-student-view-design` at `1d532044f`) | commit `2988459d`: `docs/plans/2026-12-14-student-view-design.md`, `-build-plan.md`, `-inventory.md`, `docs/design/student-view-2026-12/` |
| The design check both leads read before the build | `docs/plans/2026-12-19-student-view-build-design-check.md` |
| The audit's seven changes, C1 to C7 (audit: TAKE WITH CHANGES, `claude/lane-builder-audit` at `928340cd`), answered on the page, with the builder lead's ruling on the switch (keep the build constant, add a device opt-in in the same fold) | `docs/plans/2026-12-19-student-view-build-design-check.md`, "Second commit" table at the top |

## In progress

Nothing. The audit's second read of `18743aef` is TAKE for slices 1a, 1b and 1c (builder lead's message, 19 December); the builder lead has written DESIGN READY for slices 0 and 1a to 1c on its board. **Waiting for BUILD** from the builder lead, which needs the integrator's answer. No code, slice 0 included, until then.

## Next

1. The integrator answers BUILD or the changes it needs, on its own board. The builder lead asks it there for the district or class gate.
2. On BUILD: slice 0 (measure), then slice 1a (the switch, the fold, the device opt-in and the boundary), as section 8 of the page says.
3. **Owed before slice 2b is briefed** (the audit's N1): how a new Grades screen replaces today's without drawing twice, with one mechanism, carrying the same byte-identity and no-remount tests.

## Needs the lead

- The six owner questions in section 9 of the page, question 1 (who sees the view once it is on) first.
- Two integrator cuts, only if wanted (section 7): one workflow step for the switch-on browser journeys, and a pilot-class or district gate before the switch is turned on.

## How to verify

```
grep -rlE --include=*.test.mjs "docs/plans|docs/handoffs" tests/platform | xargs node --test
```

(Needs `npm ci` and `npm --prefix functions ci` first.)
