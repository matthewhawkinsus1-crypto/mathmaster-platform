# Lane page: three documents, drafted (subprocessors, deletion certificate, security overview)

**Drafts for the owner. Not legal advice; nobody who wrote them is a lawyer.** Documents only. Nothing is approved, merged, deployed or sent, and no tool was run against any project.

Branch `claude/lane-three-documents-drafts`. Base for all three: `main` at `df50a21a8c9c63e1d60e53d56339f216e6e459f3`, still `main` at 09:13 UTC on 2026-12-24.

**The three apply in any order.** Together they give tree `e70ec7815328657edc6ad76c728560d003bb2005`.

**What was run on the three together:** the platform tests, 22,729 passed, 0 failed, 2 skipped (`# SKIP` in the tests themselves), leaving out the 11 files that name the deletion tools; `tests/tools`, 2,035 of 2,035; the 16 plain checks CI runs, lint, and `node scripts/switch-ledger.mjs --base df50a21a8c9c`, each exit 0. Not run: the build and first-load check, the browser jobs and the emulator suites; the patches change three documents and nothing else.

## Deliveries, newest first

### (c) Security overview: drafted; not to be approved yet (09:13 UTC on 2026-12-24)

**One matter: detail with the lanes lead.** The page should not be approved or sent until it is settled.

| | |
| --- | --- |
| Patch | `slice-patches/DOC-SECURITY-OVERVIEW.patch` |
| Commit | `e451506c07324b2773c625920c15f81515e682e0` |
| sha256 | `e91eb0cafbc4d2e157096901e2737b01821e506dbfb225d6aa51ee29bd33ccc7` |
| Base | `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3` |
| Tree after | `74fe3e1f299dc3f1c94af4e6e503c212e268b3c4` |
| Changes | One file: `docs/security/security-overview.md` |
| Reading copy | `docs/handoffs/lanes/three-documents-drafts/security-overview-reading-copy.md` |

- **Checked:** each claim against the tests, rules and settings on `main`, one row each in Part 4 of the reading copy; every cited line was opened. GitHub's settings (merge rule, secret scanning, push protection, nightly runs) were read on 2026-12-24.
- **Not checked:** the live system, Google's side, and the legal notes. The rules and emulator suites were read, not run here; GitHub ran them green on this same `main` (run 51521541943).

### (a) and (b), cut again for line numbers (09:13 UTC on 2026-12-24)

**Use these, not the first cuts.** Checking every citation found wrong line numbers in the first cuts of both. No sentence changed, only line numbers. The first cuts were `0e89e6f14255...` (a) and `1c1f949c74c5...` (b).

**(b) Deletion certificate**

| | |
| --- | --- |
| Patch | `slice-patches/DOC-DELETION-CERTIFICATE.patch` |
| Commit | `e451506c07324b2773c625920c15f81515e682e0` |
| sha256 | `c50baa1d7e7ddd636fedd0b20ac754b5029d95d8b76460db1048bfd5bc376fc6` |
| Base | `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3` |
| Tree after | `433d38484837c0063df2aa1d0ba839397eed6f4a` |
| Changes | One new file: `docs/commercial/deletion-certificate-DRAFT.md`. No certificate page existed on any branch; the tools print one |
| Reading copy | `docs/handoffs/lanes/three-documents-drafts/deletion-certificate-reading-copy.md` |

- **Not run:** the deletion tests start the tool, so they were read, not run. GitHub ran them green on this same `main` (run 51521541943).
- **Five faults in what the tools print today** (F1 to F5 in the reading copy), and one gap: uploaded lesson PDFs would stay in storage after a district is deleted. The feature that makes them is off everywhere.

**(a) Subprocessors page**

| | |
| --- | --- |
| Patch | `slice-patches/DOC-SUBPROCESSORS.patch` |
| Commit | `e451506c07324b2773c625920c15f81515e682e0` |
| sha256 | `93c50f8e6a21c0437542e1b5fe8c8f8fc6b6a2a752c6ed45c2c23869304e7b76` |
| Base | `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3` |
| Tree after | `3e4bb1cabcaffde149cb5b14089c4191a59700c3` |
| Changes | One file: `docs/commercial/subprocessors-and-data-flows.md` |
| Reading copy | `docs/handoffs/lanes/three-documents-drafts/subprocessors-reading-copy.md` |

- `node scripts/list-outbound-services.mjs --check` exits 0.

## Questions for the owner

| # | Question | Recommendation |
| ---: | --- | --- |
| S1 | Approve the new words of the subprocessors page? | Yes, then a lawyer reads sections 1 to 3 before a district does. |
| S2 | List OpenAI as a subprocessor in an agreement, although the program sends it no student record? | Yes. For the lawyer. |
| S3 | Take Google Gemini off the page? | Not yet: "built, off" until its code is removed. |
| S4 | Make the unused sign-in setting work, or remove it? | Promise nothing about it until someone asks. |
| S5 | Make the generated list of services again on `main`? | Yes, by the integrator. It is from 2026-12-12; the services are the same. |
| D1 | Approve the words of the deletion certificate? | Yes, then a lawyer reads it. |
| D2 | Should the tools print these words, and F1 to F5 be fixed? | Yes, by the integrator, before the first real district ends. Until then the page is filled in by hand. |
| D3 | Should the company also sign what no test can prove (the agreement's own end date, the district's permission, no legal hold, when backups expire)? | Yes, on a separate signed page. For the lawyer. |
| D4 | One full rehearsal on made-up data, copy to certificate, before the first real use? | Yes. |
| D5 | Teach the tool to delete uploaded lesson PDFs before "Create from my lesson" is turned on? | Yes. |
| D6 | Always run the step for sign-in accounts and files with the record deletion? | Yes. Without it, that section is crossed out. |
| O1 | Approve the new words of the security overview? | Not until the one matter above is settled. Then yes. |
| O2 | Keep "not verified by a test" in the copy a district reads? | Yes. |
| O3 | Write small tests for the PIN hashing, eight wrong PINs in a row, and which function holds which secret? | Yes. |
| O4 | Look in the Google console and write down the backup settings and the database's location, with the date? | Yes. |
| O5 | Give the security questionnaire and the SOC 2 page the same corrections? | Yes, in one later patch. |

## Polish notes

| where | what a visitor sees | embarrassing in a demo | who sees it | file and line | made-up data used |
| --- | --- | --- | --- | --- | --- |
| none: this lane opened no screen | | | | | |
