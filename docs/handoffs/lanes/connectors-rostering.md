# Lane: connectors and rostering

**Branch:** `claude/lane-connectors-rostering`, stacked on `claude/district-platform-phase2`.
**Goal:** make the platform sellable to a district without TEAMS, and design rostering once, in the standard's own terms.
**This file is the lane's status.** It is updated and pushed after every step. The design, with the options weighed: `docs/plans/2026-12-10-rostering-and-gradebook-connectors.md`.

## Done

Everything below is pure code in `functions/shared`, with tests. **No screen, Cloud Function, collection, rule or browser file was added or changed, and nothing new is switched on for the current district.**

| # | What | Where | Tests |
| --- | --- | --- | --- |
| 1 | The design document: the gradebook contract for a second vendor, the rostering contract in OneRoster's terms mapped to MathMaster's records, one lookup for outside ids, how ClassLink, Clever and Edlink each fill the slot, and what was and was not checked against the published standard | `docs/plans/2026-12-10-rostering-and-gradebook-connectors.md` | |
| 2 | A second gradebook connector, `csv-export`: grade files for a district with no gradebook system. No write, no read-back, no attendance, no email, so every feature that needs one is refused for it. With the header off its file is the TEAMS import file byte for byte. | `functions/shared/gradeExportFile.mjs`, `csvText.mjs`, `districtConnectorCatalog.mjs` | `gradebookCsvExport.test.mjs` (12), `csvText.test.mjs` (7) |
| 3 | The gradebook contract, version 2: `gradeFiles` beside `gradePassback`; `gradeFile` is the one operation every gradebook connector answers the same way; TEAMS's own list of what it accepts is out of the contract; each feature is tied to the capability it rides on; `transport` is one of four words; every slot's contract has a version | `functions/shared/districtConnectors.mjs` | `gradebookContract.test.mjs` (8), `districtConnectors.test.mjs` (17, re-anchored) |
| 4 | The rostering contract, version 2, in the standard's terms; `manual` re-expressed against it; `roster-file`, which reads a OneRoster CSV bundle (1.1 or 1.2) or one simple spreadsheet and reports what would change. Report only: it writes nothing, and a profile that asks it to apply does not validate. | `functions/shared/rosterContract.mjs`, `rosterFile.mjs`, `rosterReport.mjs`, `rosterMembership.mjs` | `rosterContract.test.mjs` (14), `rosterFile.test.mjs` (13), `rosterReport.test.mjs` (32) |
| 5 | The lookup for outside ids, as a pure module: keyed by district, system, kind and id; its key is a fingerprint, so no outside id is ever in a document's path. No collection is written. | `functions/shared/outsideIds.mjs` | `outsideIds.test.mjs` (13) |
| 6 | A walkthrough of the new teacher view for a made-up district on `csv-export` with no messaging: its places, Find, Home's cards, the server's refusals, "Message a family" by email alone | | `districtWithoutTeamsWalkthrough.test.mjs` (10) |

Item 5 was built before item 4 because the comparison in item 4 uses the lookup.

**Every new test was mutation-checked**: the code was broken on purpose, one behaviour at a time, and the tests had to go red. 206 mutations, all caught on the final code (24 file export, 17 gradebook contract, 21 outside ids, 131 rostering, 13 walkthrough). Six mutations survived the first run of the rostering tests; each was a behaviour with no test, and each got one.

### Two things worth knowing that the work turned up

1. **A flaw in the first design of the roster comparison, caught by its own tests.** It matched a roster class to one of ours by its students. On a made-up school an English class "matched" the Algebra class, because the same children sit in both. Who is in a class does not say which class it is; who teaches it does. The comparison now asks the evidence of students only of a class one of our teachers teaches, and two roster classes that match one of ours equally are left undecided with their students held (design document, section 3.5).
2. **The first-load check cannot tell a change from noise at its present margin.** See "Needs the lead" below.

## In progress

Nothing. The backlog in the brief is finished.

## Next (not started; in the order I would build it)

1. **The Grade Export screen reads its file writer and its words from the district's gradebook connector.** Today the screen and the manifest in its zip say "TEAMS" and call the TEAMS writer directly, so a district on `csv-export` has a connector that can write its file and a screen that does not ask it to. Needs room in the teacher's first load first (below). The natural first half: move the manifest and the zip's naming out of the first-load module they sit in (`src/platform/gradeTransfer/gradeTransferModel.js`) into the lazily loaded package module, which makes room.
2. **A script that reads a real roster file and prints the report.** The reader and the comparison exist. What is missing is reading the district's current records, which needs the caller's district (priorities, item 29).
3. **Linking screens**: a person links an outside class to one of ours and maps an outside course to a MathMaster course. The first thing that writes lookup entries, so it brings the collection, its rules and its tenancy inventory entry.
4. **Schools as records** (decision log Q6).
5. **Applying a report**, behind the owner's go-ahead: it writes student and class records.
6. **Memberships as records**: the end of "one class per student". Nothing built here has to be redone when it happens.
7. **ClassLink, Clever or Edlink**, whichever a paying district needs first.

## How to verify

```
node --test tests/platform/gradebookCsvExport.test.mjs tests/platform/gradebookContract.test.mjs \
  tests/platform/csvText.test.mjs tests/platform/outsideIds.test.mjs tests/platform/rosterContract.test.mjs \
  tests/platform/rosterFile.test.mjs tests/platform/rosterReport.test.mjs \
  tests/platform/districtWithoutTeamsWalkthrough.test.mjs tests/platform/districtConnectors.test.mjs
```

To see a roster report in sentences, from a made-up school's files:

```
node -e "
import('./tests/platform/helpers/rosterFixtures.mjs').then(async (f) => {
  const { readRosterFiles } = await import('./functions/shared/rosterFile.mjs');
  const { planRosterReport, describeRosterReport } = await import('./functions/shared/rosterReport.mjs');
  const read = readRosterFiles({ files: f.oneRosterBundle(f.northMiddleSchool()), system: 'made-up-sis' });
  const report = planRosterReport({ snapshot: read.snapshot, problems: read.problems, records: f.northMiddleSchoolRecords(), district: 'made-up-district', today: '2026-12-10' });
  console.log(describeRosterReport(report).join('\n'));
});"
```

**That the browser's first load is unchanged**, exactly and not within noise: build this branch and the base with the build's stamp held fixed, and compare every built file.

```
export VITE_MATHMASTER_GIT_SHA=000000000000 VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z
npm run build && (cd dist && find . -type f | sort | xargs sha256sum) > /tmp/branch.sha
# the same on claude/district-platform-phase2, into /tmp/base.sha
cmp /tmp/branch.sha /tmp/base.sha
```

Gate results are at the end of this file.

## Needs the lead

1. **The first-load check is a coin toss on the base branch, and it is not this lane's doing.** A plain `npm run build` stamps the time of the build and the commit into the bundle. File names carry a fingerprint of their contents, the first load lists those names, so every build's first load differs by a few bytes from the last, and any change to any lazily loaded file moves it by tens of bytes.
   - The limit for `teacherHome` is 828,676 bytes (baseline 820,484 plus the 8,192 allowance).
   - **The base branch itself fails the check today.** `claude/district-platform-phase2` at `2ea8ec78`, built three times on this machine with no change: 828,689, 828,719, 828,683. Its previous head (`57734fe4`) measured 828,666 once, 10 bytes under.
   - This branch at `d4d28478`, built five times with no change between builds: 828,686, 828,719, 828,712, 828,681, 828,714.
   - With the stamp held fixed, the base and this branch both measure 828,586, the same every time, and every one of the 775 built files is byte for byte the same on the two.
   - A one-line change to a lazily loaded file (Grade Export's packaging), adding nothing to any first load, measured 828,624 with the stamp fixed: 38 bytes "larger", spread over 20 first-load files by 1 to 10 bytes each. All of it is file names changing. That change was taken back out.
   - The lead's brief records that `build:firebase` "reads 23 bytes over on the same tree". That is this, not that build.
   - **Recommendation:** (a) make real room (the brief's item 6; one candidate is moving the Grade Export manifest and zip naming out of `gradeTransferModel.js`, which is in the teacher's first load and is only used by a lazily loaded screen); and (b) have the check build with a fixed stamp, so the same code always measures the same and a real change can be seen.
   - **What this lane did about it:** changed no browser file at all, and proved it (above). It did not make room itself: that is the lead's item, and two sessions moving code out of the first load at once would collide.
2. **The gradebook contract changed shape** (version 2). `operations.defaultCapabilities` is gone from the slot; nothing called it. If the lead's branch has code in flight that calls `districtConnector('gradebook').operations.defaultCapabilities()`, it should call `districtTeamsCapabilities(section)` (`teamsSyncServer.mjs`) instead, which is what the operation did.
3. **A feature that depends on a slot must now say which capability it rides on** (`CONNECTOR_SLOTS[slot].needs`). A new gradebook or messaging feature added on another lane fails the catalog at load until it is listed there. The message names the slot and the field.
4. **Not built, and the lead should know before promising it:** a district on `csv-export` still gets a Grade Export screen that says "TEAMS" (Next, item 1).

## Needs the owner

Each has a recommendation; none blocks the work. The design document, section 7, has the reasoning.

| | Question | Recommendation in one line |
| --- | --- | --- |
| 1 | **Privacy.** May a grade file ever carry a student's name? | No, as today: the district's student number and the grade only. Adding a name column for one district is one entry in a list if the answer changes. |
| 2 | **Commercial, and calendar time.** Partner conversations with ClassLink, Clever and Edlink. | Start all three now; build none until a district asks. Ask each what a district must approve, what it costs, how long certification takes. ClassLink's developer pages could not be read on 2026-12-10, so everything about ClassLink in the design is unverified. |
| 3 | **Commercial.** Does a new district get the file export without asking? | Yes, once the Grade Export screen takes its words from the connector. Until then a new district's profile names `csv-export` explicitly. The platform default is unchanged. |
| 4 | **Go-ahead, later.** Turning a roster report into changes. | Not yet, and only for classes a person has linked. It writes student and class records. |
