# Lane page: three documents, drafted (subprocessors, deletion certificate, security overview)

**Drafts for the owner. Not legal advice; nobody who wrote them is a lawyer.** Documents only. Nothing is approved, merged, deployed or sent, and no tool was run against any project.

Branch `claude/lane-three-documents-drafts`. Base for all three: `main` at `df50a21a8c9c63e1d60e53d56339f216e6e459f3`.

## Deliveries, newest first

### (b) Deletion certificate: drafted, for the owner to read (08:22 UTC on 2026-12-24)

| | |
| --- | --- |
| Patch | `slice-patches/DOC-DELETION-CERTIFICATE.patch` |
| Commit | `08c2142678bb85e1458eacf37da2e22dc8610c90` |
| sha256 | `1c1f949c74c553668a9829a3e69d76f7c010f8331592b823b4245cc062ccf6ab` |
| Base | `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3` |
| Tree after | `e28833a26143732400a3dc111202fe80c8001d4d` |
| Changes | One new file: `docs/commercial/deletion-certificate-DRAFT.md`. No certificate page existed on any branch; the tools print one |
| Reading copy | `docs/handoffs/lanes/three-documents-drafts/deletion-certificate-reading-copy.md` |

- **Checked:** the patch applies to the base; every cited test and line was opened and read.
- **Not checked:** the deletion tests were read, not run (they start the tool). GitHub ran them on this same `main` and they passed: run 51521541943.
- **Five faults in what the tools print today** (F1 to F5 in the reading copy), and one gap: uploaded lesson PDFs would stay in storage after a district is deleted. The feature that makes them is off everywhere.

### (a) Subprocessors page: drafted, for the owner to read (08:18 UTC on 2026-12-24)

| | |
| --- | --- |
| Patch | `slice-patches/DOC-SUBPROCESSORS.patch` |
| Commit | `5e657323c736b05a88eb42de9acc9d938ede0a4a` |
| sha256 | `0e89e6f14255cf8af283d1926c0490ac81edfc4ffadeb89b30e7be869694181f` |
| Base | `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3` |
| Tree after | `0da9741a44ab323a112ed3950925007c1f48d093` |
| Changes | One file: `docs/commercial/subprocessors-and-data-flows.md` |
| Reading copy | `docs/handoffs/lanes/three-documents-drafts/subprocessors-reading-copy.md` |

- **Checked:** the patch applies to the base; `tests/platform/outboundServices.test.mjs` and `tests/platform/siteClaimsNoTracking.test.mjs` pass with it (13 of 13); `node scripts/list-outbound-services.mjs --check` exits 0; every cited file and line was opened.
- **Not checked:** anything live (which switches an operator has set, what the services keep). The rest of the suite was not run: the patch changes one document, which only the first of those tests reads.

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

## Polish notes

| where | what a visitor sees | embarrassing in a demo | who sees it | file and line | made-up data used |
| --- | --- | --- | --- | --- | --- |
| none: this lane opened no screen | | | | | |
