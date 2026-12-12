# Acceptable use policy

**DRAFT for the owner and counsel. Not in force. Written 2026-12-10.**

## Who this covers

Everyone who can reach MathMaster's production systems, its source code, or its administrative accounts: the owner, employees, contractors, and anyone operating an AI coding assistant on the company's behalf. (Teachers' and students' use of the product is governed by their district's own rules and the district's agreement, not by this page.)

## The rules

**Student data**
1. Student data is used only to provide the service to the student's district. Never for marketing, never sold, never shared outside the list in `docs/commercial/subprocessors-and-data-flows.md`.
2. Look only at what the task in front of you needs (see the staff access policy).
3. Never copy production data to a laptop, a personal account, a chat tool, an email, a ticket, a document or the source repository. A screenshot is a copy.
4. Never paste student data into an AI tool. This includes names, ids, work and anything from a learning-support profile.
5. Tests, demonstrations and development use made-up data only.

**Accounts and devices**
6. One person, one account. No shared sign-ins. Privileged accounts are company-owned.
7. 2-step verification on every account that can reach production, the cloud console, the source repository or company mail; a hardware key on administrator accounts.
8. Devices used for this work have a screen lock, disk encryption and current updates. A lost or stolen device is reported the same day.
9. Secrets live in Secret Manager. Never in code, a message or a document. A secret that may have been exposed is rotated and reported.

**Changes**
10. Every change to the product goes through the tested release process (`AGENTS.md`). No direct edits to the live database or the live rules except in a declared incident, recorded in the incident log.
11. A new outside service that would receive any data is not added until it is on the data-flows list and, where an agreement requires it, the districts have been told.

**Speaking up**
12. Anything that looks like an incident is reported to the security lead at once (see the incident response policy). Reporting your own mistake promptly is expected and is never punished.

**If the rules are broken**
13. Access is removed while it is looked into. Deliberate misuse of student data ends the person's work with the company and is reported to the affected district.

## What supports these rules today

- The repository forbids real student data and secrets, and the automated checks keep district names and outside services out of code unless declared.
- Tests fail when a new outside address appears in the code undeclared (`tests/platform/outboundServices.test.mjs`).
- Only a tested commit can be released, and each release records what was deployed.

## What does not yet

- Nothing technical stops a person with console access from exporting data; rules 3 and 4 rest on the person. The staff access work reduces who that can be.
- No device management. Rule 8 is a signed promise, not a checked setting.
- No yearly training record. **OWNER:** a one-hour yearly session with a dated sign-off covers this and the SOC 2 list.

## Acknowledgement

Name, role, date, signature. Renewed yearly.

*For counsel:* whether districts' agreements or Texas law require specific confidentiality undertakings or background checks from each person with access, and whether this page should be part of contractor agreements.
