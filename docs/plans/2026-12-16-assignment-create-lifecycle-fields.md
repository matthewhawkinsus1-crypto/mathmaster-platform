# Proposal: a browser cannot create an assignment that already carries lifecycle fields

Parked for a later rules slice (the audit's note, 2026-12-16; not in M). No code yet. This page says what the change is, why it breaks nothing, and the tests it must ship with.

## The gap

`firestore.rules`, `match /assignments/{assignmentId}`:
- **update** refuses a browser change to any of `serverOwnedAssignmentFields()`, unless the caller is the root administrator.
- **create** checks only `studentOverrides`, the shared per-student fields and the district key. So a teacher's browser can create an assignment that is already archived or unpublished, with a made-up `archivedBy`, `unpublishedBy` or `lifecycleHistory`. Afterwards no browser can correct those fields, because update refuses them.

The fields are set only by `manageAssignmentLifecycle` (the server, which keeps the audit row) or by no one.

## The change

In `firestore.rules` and `firestore.rules.district-draft`, the assignment **create** rule gains one condition:

```
function lifecycleAssignmentFields() {
  return ['archived', 'archivedAt', 'archivedBy',
          'unpublished', 'unpublishedAt', 'unpublishedBy',
          'lifecycleHistory'];
}
allow create: if (teacher()
  && !request.resource.data.keys().hasAny(['studentOverrides'])
  && (rootAdmin() || !request.resource.data.keys().hasAny(lifecycleAssignmentFields()))
  && (!sharedStudentControlsRetired() || perStudentSharedFieldsAbsent())) && browserDistrictKeyAllowed();
```

- It refuses the key's **presence**, so `archived: false` is refused too. No browser create writes it today; see below.
- **Never `recoveryContent`.** Pre-Flight's Recovery bindings ride the create, so refusing it would break publishing. The same holds for `assessmentPolicy`, `testBlueprint`, `secureTestReference` and `testAvailability`, which a Test Cycle sets at creation. That is why this is a list of its own, not `serverOwnedAssignmentFields()`.
- **The root administrator stays exempt**, as on update, for repair. This is the lead's call. The alternative is to refuse everyone and do repairs through the server.

## Why it breaks nothing (read on `main` 9865dcece)

- **Publish** (`handleCreateAssignment`, `workspaceAssignmentActions.js`): its payload, `assignmentPayloadBase` plus the destination's fields, holds none of the seven.
- **Duplicate** (same file, about line 1300) destructures all seven out of the source before it writes the copy, together with `recoveryContent`, `assessmentPolicyHistory` and `district`.
- The only `archived: false` written in `src/` goes to other collections: incomplete drafts (`incompleteAssignmentDraft.js`), marking periods and grading periods.
- No rules test, isolation seed or fixture creates an assignment with any of the seven: `grep` over `tests/rules` finds none.
- Server writes use the Admin SDK and do not pass through the rules.
- **Nothing visible changes for today's district.** It takes effect when the owner deploys the rules.

## Tests it ships with

1. **A new rules test, `tests/rules/assignmentCreateLifecycleFields.test.mjs`:**
   - a teacher's create carrying each of the seven fields alone is refused. That is seven cases, including `archived: false` and `unpublished: false`;
   - the same create without the field is allowed;
   - a create carrying `recoveryContent` is allowed, so it is never refused;
   - a create from Duplicate's real copy builder, made from a source with all seven fields set, is allowed;
   - a create from publish's real payload builder is allowed;
   - the root administrator's create with the fields follows the choice above.
2. **The draft's tests:** `districtRulesDraftManifest` (the draft's statement changes with the real one) and `districtRulesCheckCoverage` (every allow still accounted for).
3. **The isolation tables**, `districtIsolationMatrix.expected.json` and the enforced table, are regenerated with the flag off and on. The expected diff is none: their seeds carry none of the fields.
4. **The permissions table** (`docs/plans/2026-12-10-rules-permissions-sorted.md`) is regenerated for the create statement.
5. **Mutations, each of which must turn a test red:**
   - the new condition removed, which test 1's refusals catch;
   - `recoveryContent` added to the list, which test 1's allowed case catches;
   - one field dropped from the list, which its own refusal case catches.

## Open, for the audit

`assessmentPolicyHistory`, `testAvailabilityHistory` and `audienceHistory` are server-written histories too. Duplicate strips the first. Whether a browser create should carry any of them is not answered here. It needs a read of the Test Cycle create path first.
