# District platform: where this could go in 1, 3 and 5 years

**Date:** 2026-12-09
**For:** the owner. Written to be read without an engineering background. The decisions it leans on are in `docs/plans/2026-12-09-district-platform-decisions.md`.

## The conclusion first

1. **The design holds for everything on the list below.** One program, a profile per district, a connector for each outside system, and a district id on every record can carry many Texas districts, other states, other gradebooks, rostering, single sign-on, LMS links, a lockdown browser, white-labelling and a district that wants its own storage. Nothing has to be rebuilt.
2. **The one thing that stands between today and a second district is data isolation**, and it is the long pole: several months of careful work on live data. Everything else can be added per customer, when a customer asks.
3. **Six cheap habits, started now, keep every door open.** They cost almost nothing today and each would be expensive to retrofit:
   - a. Every record carries its district id (decided: `tx-desoto`), and server code reaches a district's data through one gate.
   - b. Nothing new is keyed by an email address or by a number an outside system issued. Outside ids are things we look up.
   - c. No district name, vendor name or state in program logic. A district's name for things is a setting.
   - d. Texas standards are content, not logic.
   - e. No secrets and no vendor code in a district's profile. A connector's contract stays small and plain.
   - f. Every collection has an owner on record (the tenancy inventory), so export and deletion can be driven by a list.
4. **Three things only the owner can start, and they take calendar time, not code:** a company-owned administrator account (Q1); the standard privacy agreement and counsel's review (Q11); and a first conversation with Respondus, ClassLink and Clever about becoming a partner, because each has an approval step measured in weeks.

## The horizon

| | What the platform is | What has to be true |
| --- | --- | --- |
| **Year 1** | The current district, plus 1 to 3 more Texas districts on the same program. Rosters by hand or by file. Google sign-in, Google Classroom, TEAMS for those who have it, a file export for those who do not. | Isolation enforced and proven with a made-up second district. Company-owned administrator. Signed privacy agreements. Export and deletion tools. |
| **Year 3** | Tens of Texas districts. Automatic rostering and single sign-on through ClassLink or Clever. A second and third gradebook. Canvas and Schoology through LTI 1.3. Respondus. A security audit report in hand. A district admin runs its own settings. | The rostering and identity connectors. Usage measured per district. A self-service admin screen. An audit (SOC 2). Spanish for family-facing text. |
| **Year 5** | Other states. A catalogue of connectors, some built by partners. White-labelled for a regional service centre or reseller. A district with its own storage or region as a priced option. | A second state's content. A public connector contract and partner review process. Branding as a setting. The district-on-its-own-project path exercised once. |

---

## Area by area

Each area says what the current design already allows, what a decision made **now** would close off, and the cheapest thing to do now so it stays open.

### 1. Many Texas districts, then other states and their standards

- **Already allowed.** A district is a profile; adding one is data, not code. The profile has a `state` and a `standardsSet` setting. Courses and standards are content.
- **Would foreclose.** Reading meaning out of a district id (`tx-…` means Texas). Texas baked into logic: a grading rule keyed to a STAAR category, a report that assumes the shape of a TEKS code, the word "TEKS" printed by program code instead of by content. One school calendar, one bell schedule and one set of grading periods for everyone (today they are single shared documents).
- **Cheapest now.** Decided (Q10, Q12): the id is a label; the state and standards set are fields. A piece of content names the standards set it is aligned to. Settings documents move to one per district (priorities, item 21). Add a check that counts Texas-specific words in program logic and may only go down, the same way the district-name guard works (queued).

### 2. Other gradebooks, SIS and rostering (OneRoster, ClassLink, Clever, Edlink)

- **Already allowed.** `gradebook` and `rostering` are connector slots. TEAMS is one filling of the first; "rosters kept by hand" is the filling of the second. Capabilities (can it clear a cell, can it take extra credit) are per district. A feature that needs a gradebook is refused cleanly for a district without one.
- **Would foreclose.**
  - Using an outside system's id as our own key. Decided against (Q5): new student accounts get an opaque id and the district's number is a field.
  - **A student belongs to exactly one class, and a class has exactly one teacher.** That is how records are shaped today. Every rostering standard sends enrolments: a student in several sections, a section with co-teachers. This is not urgent for one math class per student, but it is the largest gap between the current shape and what a roster feed delivers, and new code should stop deepening it.
  - Treating the gradebook contract as "whatever TEAMS does". A contract only shows its real shape with a second filling.
- **Cheapest now.**
  - Write the rostering connector's contract in the standard's own terms (organisations, people, classes, enrolments, terms), even while the only filling is "by hand". Then ClassLink, Clever and Edlink are three fillings of one slot, or one filling if an aggregator is used.
  - One lookup collection for outside ids, keyed by district, system and id, pointing at our record. Nothing else stores an outside id as a key.
  - Build the second gradebook connector early and make it the boring one: a file export (priorities, item 20). It costs a week and proves the contract.
  - New code asks "which classes is this student in" through one function, which today answers with one.

### 3. LMS and LTI 1.3

- **Already allowed.** `lms` is a slot; Google Classroom fills it; the platform default is none (D3). Grade passback and "publish an assignment" are the slot's operations.
- **Would foreclose.** Assuming an LMS is Classroom outside the connector (the Classroom screens and two scheduled jobs still do; item 18 gates them). Assuming a person is an email: an LTI launch identifies a student by an issuer and a subject, often with no email at all.
- **Cheapest now.** The identity lookup below serves LTI as well. When LTI is built it is one connector that fills both `lms` (assignments, grade return, roster) and `identity` (the launch signs the person in). Nothing needs building before a customer on Canvas or Schoology appears; becoming a certified tool with the standards body is a membership and a test suite, which is calendar time.

### 4. Single sign-on

- **Already allowed.** `identity` is a slot with Google and ID-and-PIN. The server already issues its own sign-in tokens for PIN sign-in, so it can do the same after any outside sign-in it has verified. That means ClassLink or Clever sign-in does not require changing the sign-in system underneath.
- **Would foreclose.** Splitting users into a separate sign-in pool per district (a feature of the paid sign-in tier): it looks tidy and makes platform staff, shared content and a person in two districts much harder. Keying anything new by email (Q7). Sending a district's sign-in secret to the browser or putting it in the profile.
- **Cheapest now.** A rule and one collection design: an identity record is keyed by district, provider and subject, and points at an account. Secrets live in the secret store and the profile holds only their names (already the rule). Do not adopt per-district sign-in pools.

### 5. Lockdown browsers (Respondus is wanted)

- **Already allowed.** A `lockdown` slot exists, empty. Secure tests have their own secure session and integrity events, which is core and works with no outside tool.
- **Would foreclose.** Wiring a lockdown check into the test code by vendor name. Trusting the browser's own word that it is locked down: the check has to be made by the server.
- **Cheapest now.** Define the slot's contract as two questions the secure test already has a place to ask: "does this district require a locked-down browser for this test?" and "is this session verifiably inside one?". With no connector the answers are "no" and "not applicable", so nothing changes. **Owner's action:** Respondus integrates through LMSs and through a partner arrangement for other platforms; the terms and the technical handshake come from them, so the conversation should start well before a district makes it a condition. (How their partner integration works is to be confirmed with them; I have not verified it.)

### 6. A connector catalogue that others could build for

- **Already allowed.** A connector is a described object: its slot, capabilities, operations, and the features it can carry. A registry refuses one that does not meet its slot's contract. `none` is a real filling of every slot.
- **Would foreclose.** A contract that reaches into our internals (today a connector lists the internal functions it wraps, which is fine for our own and wrong for a partner's). Running a partner's code inside our servers: once allowed it cannot be made safe. Letting a profile carry code.
- **Cheapest now.** Keep contracts small, give each a version number, and pass plain data in and out. The long-term shape for outside builders is that their system talks to ours over a documented interface, or their connector is contributed to our repository and reviewed by us. Neither needs building in year one. What matters now is not adding operations to a contract that only one vendor could ever implement.

### 7. White-labelling

- **Already allowed.** The extension build already writes a district's name, addresses and wording from its profile. The sign-in address is an alias (Q8), so a district's own web address is one more alias.
- **Would foreclose.** The product's name written into program code that districts see (emails, family messages, the extensions), and into things that are hard to rename later (sign-in consent screens, the sending address of emails).
- **Cheapest now.** A `branding` section in the profile whose defaults are today's name and colours, added when the first reseller or district asks. Until then, the rule from section c above already covers it: wording a district sees comes from settings. Do not build themes now.

### 8. A district needing its own storage or region

- **Already allowed.** The tenancy design chose "a district id on every record in one shared database" and said when to leave it: a district whose contract requires physically separate storage gets its own Google project, running the same program with the same profile. The platform already runs from one profile per deployment, so this works today.
- **Would foreclose.** Queries that deliberately span districts in ordinary code. Ids that are only unique inside one district (so two deployments could not be merged or compared). Server code that assumes there is exactly one database.
- **Cheapest now.** The server reaches district data through one gate that is handed its database (`districtScope`, built). Ids are unique across the platform (Q5). A release pipeline that can deploy to a list of projects is the eventual cost; it is not needed until the first such contract, and it should be priced into that contract.

### 9. US student privacy and audits

- **What applies, in plain terms.** FERPA: the district owns the education records and we act on its behalf, only for its purposes. COPPA: for students under 13 the school consents on parents' behalf, only for educational use. Texas law forbids an operator from selling student data, advertising to students with it or profiling them for non-school purposes, and requires reasonable security and deletion on request. Districts increasingly use the Student Data Privacy Consortium's standard agreement (Texas version). Larger districts send a security questionnaire and ask about SOC 2. **These are summaries for planning, not legal advice; counsel confirms what applies (Q11).**
- **Already allowed.** No advertising, no selling, no third-party trackers that I found. Audit logs exist for admin actions. Releases are traceable to a reviewed commit. Rules are tested.
- **Would foreclose.** Platform staff with standing access to every district (Q4 recommends against). Student data sent to an outside service that is not named in the agreement: the platform uses an AI service for teachers' assignment authoring. The module that calls it handles questions, not students, as far as I read it; that must be confirmed and written down before the first agreement is signed. Analytics or error reporting that carries student names. Logs that cannot say which district a line belongs to.
- **Cheapest now.**
  - A written list of every outside service that receives data, and what it receives (the agreement requires it).
  - AI assistance becomes a per-district switch, so a district can decline it (queued).
  - Access by platform staff is one district at a time and logged in that district (Q4).
  - Start collecting SOC 2 evidence informally: who has production access, how changes are reviewed, how incidents are handled. Most of it already exists in the release process. The audit itself is a year-3 purchase.

### 10. Data retention and export at contract end

- **Already allowed.** Every collection has an owner on record (the inventory), which is the list an export or a purge works through. One student's records can already be permanently deleted.
- **Would foreclose.** Records with no district id (they cannot be found to export or delete). District data copied into platform-wide collections. Backups with no stated lifetime, which quietly break a deletion promise.
- **Cheapest now.** Stamp the district id (the data track, now unblocked). Then two tools, both driven by the inventory and both dry-run by default: a per-district export and a per-district purge (priorities, items 25 and 26). A retention period per district is a number in its record. Decide and write down how long backups live.

### 11. Scaling and cost

- **Already allowed.** The database and the functions scale with use without re-architecture; the cost is per read, write and call. A first-load budget is enforced. The release pipeline is careful and automated.
- **Would foreclose.** Not knowing what a district costs, which makes pricing a guess. Jobs that walk every student on the platform on a timer (several scheduled jobs and a few sign-in paths scan whole collections today; that is fine for one district and grows with every district added). One district's heavy day slowing another's.
- **Cheapest now.** Once sign-ins carry the district, tag usage by district so the bill can be split (queued with item 10). Scheduled jobs run per district from the district list. The roster scans are replaced by a lookup as part of the identity work (item 15). The teacher's first load is at its ceiling; item 13 (a light settings module) is how room is made, and it comes before the browser carries the district.

### 12. What a sales conversation will ask for

| They will ask | Where it stands |
| --- | --- |
| Will you sign our data privacy agreement? | Owner's decision (Q11). |
| How is our data kept apart from other districts'? | The answer after the data track: a district id on every record, enforced in three places, tested by a made-up second district. |
| Can we get our data out, and is it deleted when we leave? | Tools queued (items 25, 26). |
| Rostering and single sign-on through ClassLink or Clever? | Slots exist; connectors are year 2 to 3. By hand or by file until then. |
| Does it work with our LMS and our gradebook? | Google Classroom and TEAMS today; a file export next; LTI later. |
| Who at your company can see our students? | Q4. |
| Security questionnaire, SOC 2, insurance? | Not yet. Start the evidence list now. |
| Accessibility statement (VPAT)? | A draft exists (`docs/accessibility/VPAT_2.5_WCAG_MathMaster.md`, with a keyboard sweep beside it); it has not been checked against the product as it is today and is not ready to hand to a district. Public schools are now held to an accessibility standard for the software they buy, so this will be asked early. The accessibility lane is building a repeatable sweep so the statement can be brought up to date from evidence; an outside review is still worth scheduling before it is signed. |
| Spanish for families and students? | English only today. Family-facing messages first; the message module already has a `languages` field. |
| Alignment to TEKS and STAAR? | Content exists; a one-page alignment document is a sales asset, not code. |
| Uptime, support hours, a status page? | Platform health is recorded internally; nothing public yet. |
| Price per student, and a pilot? | Needs cost per district (area 11) and the product/paid split (owner, Q9). |
| References? | One district. |

---

## What to build next, in order, and why

1. **The district record, then stamping the district id on new writes, behind a switch that is off** (items 6, 7). Everything in isolation, export, deletion and cost-per-district needs the id on the records. Unblocked by the decision on the id.
2. **Proof that a stamp wakes nothing** (item 8), then the backfill of old records and of sign-ins (item 9), smallest collection first. This is the only part that writes to live data; it goes slowly and with the owner's go-ahead at each step.
3. **A light settings module and room in the first load** (item 13). The browser cannot carry a district until there is room; this makes it.
4. **The browser carries the district; the server enforces it; then the rules** (items 10, 11, 12). At the end of this a second district is safe.
5. **Export and purge per district** (items 25, 26). Needed to sign an agreement honestly.
6. **Identity lookup and the sign-in address** (items 15, 16). Unblocks new-style accounts, single sign-on, LTI and rostering, and removes the whole-roster scans.
7. **A made-up second district in production** (item 22). The acceptance test for all of the above.
8. **The second gradebook connector, a file export** (item 20), and **the rostering contract in the standard's terms with a file import**. Makes the platform sellable to a district without TEAMS.
9. **Roles and the district admin's screens** (item 17). Lets a district run itself.
10. **ClassLink or Clever, then LTI 1.3, then Respondus**, in whichever order the first paying customers need.

Alongside, at any time, because they are small and independent: the Classroom gates (18), the discipline form into the profile (14), the student gradebook card gate (19), the AI-assistance switch, the Texas-words check.
