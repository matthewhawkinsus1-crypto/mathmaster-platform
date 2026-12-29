# Papers for a district: drafts for the owner

> **DRAFT, 29 December 2026. Nothing here is approved, published or sent.** Written by an AI assistant that is not a lawyer. It is not legal advice.

**In short:** eight short papers. Four are what a district asks for before it signs. Four are for the first days and for a demo. Every statement is true of the program on `main` at `5196b9014aee`, or is marked **planned** or **owner**. What the live site is running, and how it is set, was not looked at.

| Paper | For | Ready to send? |
| --- | --- | --- |
| [Privacy summary](1-privacy-summary.md) | A district's privacy officer | After owner decisions 1 to 4 |
| [Data agreement](2-data-agreement-draft.md) | A district and a lawyer | **No.** A lawyer reads it first |
| [Accessibility statement](3-accessibility-statement.md) | A district's accessibility lead | After decisions 1 and 5 |
| [Security summary](4-security-summary.md) | A district's IT director | After decisions 1 and 6 to 8 |
| [Start guide: district administrator](5-start-district-administrator.md) | The person who runs the start | After decision 9 |
| [Start guide: instructional coordinator](6-start-coordinator.md) | A coordinator | After decision 1 |
| [Start guide: teacher](7-start-teacher.md) | A new teacher | After decision 1 |
| [Demo script](8-demo-script.md) | Whoever gives the demo | For the owner's own use |

[Notes](notes.md) names the file or test behind each claim. It is for the reviewer and is not sent.

## What the owner must decide

| # | Decision | Recommended |
| --- | --- | --- |
| 1 | **The contact** on every paper: a name and an address someone reads each day | One shared company address, and a named person |
| 2 | **"Other students cannot view a student's grade."** True of the grade itself. But in a class game classmates see a chosen name with a score, and when a teacher announces Class Points they see a first name, last initial, the points and the reason. Keep these? | Keep both, and say so, as the paper does |
| 3 | **"No former teacher access to student records."** The program on `main` now does this. Records of students who moved **before** it was released need a one-time correction, which is an operator's tool. Has it been run? | Confirm the release and the correction before saying it to the current district. A new district has no older records |
| 4 | **The AI company** in use on the day of signing | Name only the one that is switched on |
| 5 | **Who reviews accessibility** with a real screen reader, and when | Before a district relies on the statement |
| 6 | **A backup person** for security incidents. The 24-hour notice was approved on condition that one is named | Name one before any agreement is signed |
| 7 | **Where the database is, and which backups are on.** Neither can be read from the code | Read both from the Google console and date the answer |
| 8 | **Cyber insurance and an outside security test** | A quote before a second district |
| 9 | **Who sets up a new district.** No screen does it for a second district today | Do not promise a start date until this has been rehearsed |
| 10 | **Which agreement form.** Texas districts commonly use a standard state form | Sign the district's form. Use our draft only if it has none |

## How these fit with what was already written

These are the short versions. The long ones stay the source: `docs/security/security-overview.md`, `docs/commercial/data-map.md`, `docs/commercial/subprocessors-and-data-flows.md`, `docs/commercial/data-export-and-deletion.md` and the draft reports in `docs/accessibility/`. Some of those are older than `main`; the places found are listed at the end of the [notes](notes.md).
