# Refused before anything is touched: a proposal for the callable harness

**Date:** 2026-12-11. **For:** the lead, to assign once the wrapping is finished. **From:** the audit of text-pinned tests (`2026-12-10-text-pinned-tests-audit.md`, "The second codebase").

## The gap

A callable that refuses a caller after it has read something passes every test we have:
- The text scans ask whether the gate is there, not whether it comes first.
- The export lane's proofs compare the wrapped and unwrapped runs, and a read before the refusal is the same on both sides.

Measured:

| Where | Mutation | Result |
| --- | --- | --- |
| `functions/` | `saveClass` reads the classes, then calls `requireRootAdmin` | passes `rolePolicy` and `districtWrappedAccounts` |
| `functions-path-admin` | `getCoursePathReleaseJobV2` reads the job and its chunks, then the gate (P7) | passes the suite |
| `functions-path-admin` | `getCoursePathReleaseStatusV2` reads the release status, then the gate (P9) | passes the suite |

A read before the refusal is how a refused caller learns something: a timing, an error that names a record, or a read the caller pays for. "Authorizes before it reads" is a claim about run order, and only running the code can prove it.

## The rule

**A caller refused for their role touches nothing.** For a callable in `ADMIN_ONLY_OPERATIONS`, every caller who is not the root administrator, and for every callable the caller with no sign-in, must be refused (`permission-denied` or `unauthenticated`) with none of these touched:
- no database read;
- no database write;
- no sign-in account call;
- no network call.

A refusal by **relationship** is out of scope: a teacher of another class, or a student asking for another student's record. Such a callable has to read the class or the record to decide.

## The shape

The prototype, in scratch, for `functions-path-admin`:
- The modules a callable reaches (`lib/releaseService`, `lib/releaseStore`, `firebase-admin/firestore`) are replaced in `require.cache` by recorders that note every property read and call.
- Each callable runs with `.run(request)` as a signed-out caller, a teacher and a student.
- It asks for a refusal and an empty record.

It caught all ten gate mutations P1–P10, including P7, P9 and an `authorization.js` that refuses no one.

For `functions/`, the harness already has the pieces:

1. **Count reads** in the test database (`documentDb` in `tests/platform/helpers/wrappedFunctionsHarness.mjs`). There are four read points: a document's `get`, a query's `get`, a count's `get`, and a transaction's `get`. Writes are already in the dump after the run. Sign-in calls are already recorded by the Auth stand-in. The network is already a stand-in that refuses.
2. **Return `touched`** from `runOnce`: reads, writes, sign-in calls, network calls.
3. **Assert it in `proveIdentical`** (`wrappedFunctionsProof.mjs`): after each case, if the callable is in `ADMIN_ONLY_OPERATIONS` and the caller is not the root administrator, or the caller has no sign-in, then the outcome is `P` or `U` and `touched` is all zero.
4. **Keep an exceptions list** in the proof, each with its reason, that may only shrink: a callable whose role refusal reads first by design. It is expected to be empty for the administrator's callables; the first run says.

## The cost

- **Harness:** about 30 lines (the counter at four read points, `touched` from `runOnce`). **Proof:** about 10 lines (the rule and the exceptions list).
- **Per wrapped callable: no new case.** The nine callers are already run for every input. Of the 31 administrator-only callables, 30 are already run by the 7 proof files. `setTeamsNoticeSwitch` is not, and needs a proof entry. The four in `functions-path-admin` get the prototype's test, which the lead has assigned to this lane.
- **Run time:** none worth measuring. It is a counter on runs that already happen.
- **To prove it works:** the `saveClass` mutation above, and one of each kind (read, write, sign-in call) in a non-administrator refusal, each red.

## Not covered

- Refusals by relationship, by design.
- Callables that are not wrapped, and so not in a proof. They come in as the wrapping finishes; until then the text scan stands for them.
