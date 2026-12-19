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

## In progress

Nothing. Waiting for the leads' reading of the design check.

## Next

1. The builder's audit lane reads the design check; its findings are answered on the page.
2. The integrator answers BUILD or the changes it needs, on its own board.
3. Then slice 0 (measure), then slice 1a (the switch and the fold), as section 8 of the page says.

## Needs the lead

- The five owner questions in section 9 of the page, question 1 (who sees the view once it is on) first.
- Two integrator cuts, only if wanted (section 7): one workflow step for the switch-on browser journeys, and a pilot-class or district gate before the switch is turned on.

## How to verify

```
grep -rlE --include=*.test.mjs "docs/plans|docs/handoffs" tests/platform | xargs node --test
```

(Needs `npm ci` and `npm --prefix functions ci` first.)
