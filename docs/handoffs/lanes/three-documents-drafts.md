# Lane page: three documents, drafted (subprocessors, deletion certificate, security overview)

**Drafts for the owner. Not legal advice; nobody who wrote them is a lawyer.** Documents only. Nothing is approved, merged, deployed or sent, and no tool was run against any project.

Branch `claude/lane-three-documents-drafts`. Base for all three: `main` at `df50a21a8c9c63e1d60e53d56339f216e6e459f3`.

## Deliveries, newest first

### (a) Subprocessors page: ready for the owner to read (08:18 UTC on 2026-12-24)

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

## Polish notes

| where | what a visitor sees | embarrassing in a demo | who sees it | file and line | made-up data used |
| --- | --- | --- | --- | --- | --- |
| none: this lane opened no screen | | | | | |
