# Lane: the student view build

Branch `claude/lane-student-view-build`, cut from `main` at `10052c787` (#844), re-based by a merge of `main` `7001f5fb6` (#843) on 19 December. Led by the builder lead.
The student view redesign the owner approved on 14 December ("Go with all 8", "Go with all 4") and said to build ("Start the UI build").

Nothing here is deployed, nothing writes to production data, and nothing the current district sees changes.

## Where it stands (19 December)

**BUILD for slices 0, 1a, 1b and 1c** (the integrator, 19:35 UTC, six conditions; the builder lead, 19:41 UTC). Order: slice 0, then 1a alone; after 1a is delivered, wait for its audit before 1b. `NEW_STUDENT_VIEW` stays `false` in every patch. No preview build is deployed.

## Done

| What | Where |
| --- | --- |
| The three 14 December pages and their pictures, unchanged (copied byte for byte from `claude/lane-student-view-design` at `1d532044f`) | commit `2988459d`: `docs/plans/2026-12-14-student-view-design.md`, `-build-plan.md`, `-inventory.md`, `docs/design/student-view-2026-12/` |
| The design check both leads read before the build | `docs/plans/2026-12-19-student-view-build-design-check.md` |
| Conditions 1 and 2 of the integrator's BUILD: `main` `7001f5fb6` merged; #843's answer history checked on `main` (it draws nothing for a student); where `?studentView=new` is read (in the folded call, not the later file) | `docs/plans/2026-12-19-student-view-build-design-check.md`, "Third commit" at the top; sections 2 and 4 |
| The audit's seven changes, C1 to C7 (audit: TAKE WITH CHANGES, `claude/lane-builder-audit` at `928340cd`), answered on the page, with the builder lead's ruling on the switch (keep the build constant, add a device opt-in in the same fold) | `docs/plans/2026-12-19-student-view-build-design-check.md`, "Second commit" table at the top |

## In progress

Slice 0: the Grades step in `tests/browser/teacherWorkflow/studentRuntimePerformance.mjs` and today's numbers.

## Next

1. Slice 1a, alone: the switch, the one `define` line, the fold, `studentFrameSlot.jsx`, the opt-in and the link, the boundary; delivered as `slice-patches/SV-1a.patch` to the audit lane and the builder lead. Then wait.
2. 1b, then 1c, each after the one before is audited.
3. **Owed before slice 2b is briefed** (the audit's N1): how a new Grades screen replaces today's without drawing twice, with one mechanism, carrying the same byte-identity and no-remount tests.

## Needs the lead

- Nothing open: the owner answered Q23 to Q28 (19:39 UTC, every recommendation). Turning `NEW_STUDENT_VIEW` on is the owner's, asked by the integrator.
- Two integrator cuts, only if wanted (section 7): one workflow step for the switch-on browser journeys, and a pilot-class or district gate before the switch is turned on.

## How to verify

```
grep -rlE --include=*.test.mjs "docs/plans|docs/handoffs" tests/platform | xargs node --test
```

(Needs `npm ci` and `npm --prefix functions ci` first.)
