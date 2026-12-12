# How people and AI agents reach a district: a page to decide from

**Date:** 2026-12-11. **Status:** design, **decided by the owner on 2026-12-11**: all ten recommendations in section 5 accepted as written ("Let's accept the recommendations", relayed to the lead with the owner's Allow at 12:53 UTC). Nothing here is built, and nothing changes for the current district. Decision 9 (Google Cloud data-access audit logs on for the database; the console owner role held to one account) is being done by the owner by hand.
**Asked by the owner** (2026-12-11): how staff enter a district, for both kinds of "staff": live people, and AI agents.
**Builds on, and does not reopen:** `2026-12-10-roles-and-staff-access-design.md` (the mechanism: one callable, `enterDistrict`; a short-lived sign-in for one tab; it ends by itself; the entry is written to the district's own log) and the owner's answers there: no standing access; one district at a time; visible to the district; a district may require its approval for each entry; the platform's master account becomes company-owned with a hardware key before any second district.

The ten decisions are in the table at the end. Sections 1 to 3 give the reasoning.

---

## 1. The one idea

Sort everything anyone might want to know about a district into three shelves, and give each shelf its own door.

| Shelf | What is on it | Who may open it | How |
| --- | --- | --- | --- |
| **1. District health** | No student, no family, no teacher by name. Is the district's record valid, which switches are on, is the Google Classroom link working, how many errors each function threw today, which release is running, how many classes and accounts (counts only) | Platform staff **and AI agents**, without entering | A read-only server report (the readiness report that exists today, grown a little). Every call logged |
| **2. A district's records** | Everything a district's own administrator sees: students, grades, rosters, messages | **A named person only**, inside an entry | `enterDistrict`: reason, ticket, time limit, written to the district's log before anything is shown |
| **3. Changing a district's records** | The same, with writes | A named person, inside an entry that **said beforehand** it would change things | The same entry, marked "change"; without the mark, the entry is read-only |

Most support questions ("is sync down?", "did last night's release reach them?", "why did the roster import stop?") are answered from shelf 1. That is why it is worth building: it means a person rarely needs shelf 2, and an agent never does.

**The limit of all of this, stated plainly.** These doors are in the application. Anyone who can sign in to the Google Cloud console for the project as an owner can read the database directly, whatever the application says. Today that is the owner. So the paperwork must not promise more than is true: console access is held to the company-owned hardware-key account, Google's own "data access" audit logs are switched on for the database so console reads leave a trace too, and nobody else is given that role. (Decision 9.)

---

## 2. People

### How a person gets in

1. They open the platform's own screen (not a district's), pick a district, and fill in: **the ticket** it is for, **why** in a sentence the district will read, and **read only** or **change**.
2. Who says yes depends on two things: who is asking, and what the district chose.

| | District chose "audited" | District chose "approval required" |
| --- | --- | --- |
| **The owner** | Enters at once. The district sees it in its log and gets a notice | Waits for a district administrator's yes (good for one entry, within the hour) |
| **Named staff** (later: support, trainers) | **The owner approves each entry** (a second person), then as above | The district administrator approves. The owner is told, not asked |

A second person for named staff is the cheap protection against a curious or careless employee, and it costs the owner a tap. It can be relaxed later for trusted roles; it cannot easily be added after an incident.

3. On yes, that one browser tab becomes a district administrator of that one district for at most two hours (a district may set less, never more). A coloured bar across the top says which district, why, and when it ends. Other tabs and devices are unaffected.
4. It ends by itself. The person can leave early; the district's administrator can end it at any moment.

### Scope: "support view" or "records"?

Three ways to give a narrower view than everything:

| | Option | For | Against |
| --- | --- | --- | --- |
| a | **Read-only entry by default; "change" must be asked for** (recommended) | Enforceable in one place on each side: the database rules refuse every write from a read-only entry, and the server refuses every function that writes. Cheap: one extra mark on the entry | A read-only entry still shows names |
| b | A masked view: names replaced by initials until "reveal" is pressed, each reveal logged | Feels safest | The database rules cannot hide one field of a record: the browser receives whole records. A real mask means rebuilding the support screens on server-made summaries. Weeks of work, and easy to get subtly wrong |
| c | Per-student entry: name the student in the request, see only that student | Tightest | Support often does not know which student until it looks. Most tickets are about a class or a sync |

**Recommendation: (a) now, with shelf 1 doing the work of (b).** If a district later asks for masking in its contract, (b) can be added for the two or three screens support actually uses.

### Keeping the owner's two hats apart

The owner teaches in the current district and owns the platform. The earlier decision already splits the accounts. What this adds:

- **Two different sign-ins on two different domains.** The teacher account stays the district's Google account. The platform account is on the company's domain with a hardware key, and is used for nothing else.
- **The platform account can never be a teacher anywhere.** A test and a server check: an address on the platform's list cannot be given a staff record, a class or a roster in any district.
- **The teacher account gets no platform powers** once the split is made (step 5 of the earlier design). To do platform work the owner signs in as the platform account, in a separate browser profile.
- **Entering the owner's own district is logged like any other entry.** No exception for "it's my own school": the district's log should read the same whoever the district is.

### Emergencies (break-glass)

When a district that requires approval cannot be reached and something is wrong now (a safeguarding report, a data incident, the district's sign-in broken on a test day):

- Only the company hardware-key account. Not named staff.
- A typed reason. One hour, not two. Read-only unless "change" is stated.
- Every administrator of the district is emailed at once, and the entry is shown in red in their log for good.
- A short written account is owed to the district within one school day. Break-glass entries are counted and listed in the yearly report to each district.
- The contract says in one sentence that this exists and when it may be used.

The alternative is no break-glass at all, with each district naming an after-hours contact. That is cleaner on paper and fails the first time the contact does not answer during an incident the platform is legally obliged to act on. **Recommendation: break-glass, with the limits above.**

### What the district sees

- **A live notice** while anyone is inside.
- **A list** of every entry: who, when, the ticket, the reason, read-only or change, until when, who approved, how it ended (expired, left, ended by the district, break-glass).
- **What was changed**: every change made inside an entry already writes an audit line; each line carries the entry it was made in.
- **In their export**: the list belongs to the district and leaves with it.

---

## 3. AI agents

### The draft plan, and what I would keep

The draft: one "liaison" agent per district reads only that district's support mailbox, sorts mail, drafts replies the owner sends, and writes tickets without student names. A manager collects tickets across districts; coding lanes build behind switches; a reviewer rechecks. One company API organisation with a spend cap. Agents never look up student records; a named person does, through the path in section 2.

**Keep the centre of it: agents get no door to shelf 2 or 3. Ever, in version 1.** The reason is specific. A support mailbox is written by strangers: anyone can send it anything, including text designed to instruct the agent reading it. An agent becomes dangerous when it has all three of: (1) it reads text from strangers, (2) it can reach private data, (3) it can send something out. The liaison must do (1). So it must not have (2), and a person must stand in front of (3). The draft already does both. That is the right shape, and it is why "give agents a narrow read-only student view" is the option I recommend against, however carefully audited: an audit tells you afterwards, and the mail arrives before.

### What I would change or add

1. **The mailbox itself is student data.** Teachers will write "Jayden in 3rd period can't sign in" whatever we ask. So the AI provider is processing student information the moment the liaison reads mail, and the paperwork has to say so plainly (decision 8). It also means the liaison's working notes and logs are student data and are kept and deleted on the district's terms.
2. **Tickets are forms, not prose.** "No student names" cannot rest on an agent remembering not to. A ticket that crosses from a district to the manager has fixed fields only (kind of problem, screen, steps, error code, how many affected, when, district) and **a pointer back to the mail**. No free text from the mail travels. A person who needs the detail follows the pointer into that district's mailbox. A simple program, not an agent, refuses a ticket with anything outside the form.
3. **Give agents shelf 1.** Without it the liaison can only say "we'll look into it". With it, it can draft "Classroom sync has been failing for your district since 7:40; we are on it" and attach the facts to the ticket. This is where the human path and the agent path share one mechanism: the same read-only health report, the same log, different callers. Each agent has its own name in that log (`agent: liaison, district X`), so the district's record shows what an agent looked at, exactly as it shows a person.
4. **One district's liaison cannot reach another's mail, by construction.** Separate mailbox credentials per district, held where only that liaison's run can use them; not one master credential for the whole mail domain that an agent is merely told to use carefully. And a separate workspace and key per district inside the one API organisation, so spend, logs and a kill switch are per district.
5. **Drafts are checked by a program before the owner sees them**: links only to the platform's own addresses; no attachments; no sign-in codes or passwords. The owner still sends every reply. Later, a short list of fixed replies (how to reset a password) could be sent without him, after a term of watching how often his edits were needed. Not in version 1.
6. **Coding lanes never see mail, and never hold production access.** As today: they work from the form, on a branch, behind switches; a reviewer rechecks; the owner merges and releases.
7. **A district can say no to AI reading its mail.** Then its mailbox is read by a person only. Because mailboxes and liaisons are per district, this costs nothing to offer and is a useful thing to be able to say in a sale.
8. **The agents' instructions live in the repository**, versioned and reviewed like code, so "what was the agent told to do on that day" has an answer.

### Options, side by side

| | Option | Safer? | Simpler? | Verdict |
| --- | --- | --- | --- | --- |
| A | The draft plus the changes above: agents read mail and shelf 1; people alone open shelf 2 | Yes | About the same as the draft | **Recommended** |
| B | Agents get a narrow, audited, read-only student lookup | No: the three dangerous abilities meet in one agent | No | Not in version 1. Revisit only as "a person approves each lookup, for one student, on one ticket, and the answer is a few fixed fields" |
| C | No AI on district mail; the owner reads everything | Safest | Simplest | Right for the first second district if mail is light. Does not scale; nothing in A prevents starting here |
| D | One shared support mailbox and one agent for all districts | No: one mistake crosses districts | Slightly | No |

A sensible path is **C for the first weeks of a new district, then A**, switched on per district.

### To confirm with the provider before the paperwork is signed

These are facts about the provider's terms, to read in the current contract, not to take from this page: whether API inputs are used to train models (and get it in writing for this account); how long inputs and outputs are kept, and whether zero retention is available for the models and features the agents would use (it is not available for every model or feature, so the choice of model for the liaison may be decided by this); where processing happens; and the provider's own list of subprocessors.

---

## 4. What it costs, and the order

| Piece | Size | Needs |
| --- | --- | --- |
| Shelf 1: the health report as a server function, with its log | Days. The readiness report exists as an operator tool | The lead |
| `enterDistrict` with ticket, read-only/change, owner approval for named staff, break-glass | About two weeks on top of the earlier design's step 3 | The company account (owner) before anyone uses it |
| The district's list of entries and live notice | A week | A district administrator role (earlier design, steps 1 to 2) |
| Console audit logs on; console role held to one account | An hour, in the Google Cloud console | **The owner's hands** |
| Agents: per-district mailbox and workspace, the ticket form and its checker, the draft checker | One to two weeks, none of it in the product's code | The owner's decisions 6 to 8 |
| Paperwork: name the AI provider for support mail; an "AI agents" section in the staff-access policy; the break-glass sentence in the contract | Days | The owner; a lawyer's read |

Nothing in the first three rows is visible to the current district until the owner's own account is split, which is already a decided, separate step.

---

## 5. The decisions

| # | Decision | Recommendation | If the other way |
| --- | --- | --- | --- |
| 1 | Three shelves, with district health open to staff and agents without entering | Yes | Without it every support question needs an entry, and agents are blind |
| 2 | An entry is read-only unless "change" is asked for | Yes | Every entry can write: one more thing to trust |
| 3 | Named staff need the owner's yes for each entry (districts that require approval give their own instead) | Yes, to start | Staff enter on their own word, logged. Cheaper for the owner; weaker |
| 4 | Break-glass exists, with the limits in section 2 | Yes | Each district names an after-hours contact; incidents wait for them |
| 5 | The platform account can never hold a teacher's place in any district, and entering the owner's own district is logged like any other | Yes | An exception for the home district; the log then reads differently for one customer |
| 6 | Agents never open a district's records in version 1; a named person does | Yes | Option B above |
| 7 | Tickets that leave a district are fixed forms with a pointer back, checked by a program | Yes | Free-text tickets, relying on the agent to leave names out |
| 8 | Paperwork names the AI provider as processing support mail (which contains student information), with an AI-agents section; a district may opt out of AI on its mail | Yes to both | Saying agents "see no student data" would not be true of the mailbox |
| 9 | Switch on Google's data-access audit logs for the database and hold the console owner role to the company account | Yes, now; it is independent of everything else | Console reads leave no trace |
| 10 | Start a new district on a person reading its mail (option C), then turn the liaison on | Yes | Liaison from day one |

**Decided by the owner, 2026-12-11: decisions 1 to 10, each as recommended in the table above.** Building any of it is separate work in the order of section 4; the paperwork of decision 8 still needs the provider's terms confirmed and a lawyer's read.
