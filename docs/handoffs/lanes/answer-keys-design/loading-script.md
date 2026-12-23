# Loading secure Test questions into the closed database

**Draft. The script does not exist yet.** This is how its README will read. It waits for the integrator's go-ahead by file. The two test files that hold it to this page are `tests/platform/closedExamItemsLoader.test.mjs` and `tests/platform/closedExamBank.test.mjs`; they are red until it is built.

`scripts/load-closed-exam-items.mjs` puts new secure Test questions into the closed database, so they never have to be in this public repository.

- **It is a dry run unless you say otherwise.** A dry run reads the project and writes nothing.
- **It is all or nothing.** If one question fails a check, nothing in the file is loaded.
- **It never prints a question or an answer**, not even in an error.
- **It cannot write to the live project.** Loading there has not been approved. For now it writes only to an emulator on your own computer.

## Before you start

Your file of questions must be:

- **outside every git folder**, not only this repository's. A file inside one can be committed by accident.
- **private to you:** `chmod 600 <file>`, in a folder only you can open.
- **read by a person.** The script checks that the server can mark each answer. It cannot tell whether the answer is right.

The file looks like this. `documents` holds the question designs, in the same shape as the secure bank files under `functions/seeds/`, each with its versions.

```
{ "kind": "closed-exam-items", "schemaVersion": 1, "documents": [ ... ] }
```

Give every design a new id. An id that is already used anywhere is refused.

## 1. The dry run

```
node scripts/load-closed-exam-items.mjs --input <private file> \
     --project <project-id> --confirm-project <project-id> --district <district-id>
```

It prints:

```
DRY RUN. Nothing was written.
Project <project-id>, district <district-id>
2 designs, 96 versions
  fixture_closed_crates   A.5A   DOK 1   48 versions   passed
  fixture_closed_kites    A.5A   DOK 1   48 versions   already loaded
To create: 1.  Already loaded: 1.  Refused: 0.
PLAN FINGERPRINT <64 characters>
```

Read the counts. Keep the fingerprint: it stands for exactly this file, project and district.

## 2. The load

```
node scripts/load-closed-exam-items.mjs <the same four flags> --execute \
     --plan <fingerprint> --operator "<your full name>" --confirm "<the sentence the dry run gives you>"
```

- It creates the new designs and adds one line to the audit log, with counts only.
- It never changes or deletes a design that is already there.
- If it is cut off, run the same dry run again. What was loaded shows as "already loaded", and the new fingerprint covers the rest.

A loaded design does nothing by itself. A Test uses it only when the Test names its id and the server's switch is on. The switch ships off.

## What it refuses

A refusal names the design, the version's position and one of these reasons.

| Reason | What it means |
| --- | --- |
| `id-repeated` | Two designs in the file share an id |
| `id-in-open-bank` | The My Math Path bank already uses this id |
| `id-in-repository` | A bank file in this repository already uses this id |
| `id-holds-other-content` | The closed database has this id with different content |
| `version-already-published` | This version is already public in this repository, under any id |
| `not-approved` | The design is not marked active and validated |
| `too-few-versions` | Fewer than 40 different versions |
| `too-big` | Too large to store as one record |
| `server-cannot-mark` | The server could not issue it, mark it, or clear its tool for a secure Test |
| `own-answer-refused` | The real grader does not accept the version's own answer, or accepts an empty one |
| `answer-shown` | The answer is in something the student would be sent |
| `answer-in-hint` | The answer is in a hint |
| `placeholder-left` | A blank such as `{{name}}` was never filled in |

It also refuses to start when a flag is missing, when the file is inside a git folder or can be read by others, when the fingerprint no longer matches, and when `--execute` names a live project.

## Tests

The tests use made-up questions (`tests/platform/fixtures/closedExamItems.mjs`). **Never put a real question, or new numbers for a real Test, in a test, a page or a message in this repository.**
