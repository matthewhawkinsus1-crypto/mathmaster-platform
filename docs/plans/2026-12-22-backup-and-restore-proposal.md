# Backups and restore: what to turn on

**22 December 2026. A proposal. Every step below is NOT DONE: nothing here was run against a real project, and no console was looked at.**

Companion to the [restore and deletion review](../handoffs/lanes/review-restore-deletion.md), which holds the restore procedure and the rehearsal script.

## Where this stands, from the documents

- Point-in-time recovery: recorded as on, keeping 7 days. Scheduled backups: recorded as off. **Look before acting**; the repository cannot show what is switched on.
- Already accepted (owner decision 17, 2026-12-10): daily backups kept 14 days, point-in-time recovery on, "backups expire within 30 days" in agreements, server logs kept 30 days. This page does not reopen that. It adds what that answer leaves uncovered.

## What can go wrong, and what covers it

| What happens | Point-in-time (7 days) | Daily backups (14 days) | Accounts export | Delete protection |
|---|---|---|---|---|
| A bad script or release damages records, noticed within a week | yes | yes, to the day | | |
| The same, noticed after 8 to 14 days | no | yes | | |
| The same, noticed after more than 14 days | no | no | | |
| The database is deleted by mistake | not to be relied on | yes (backups outlive the database) | | prevents it |
| Sign-in accounts are deleted by mistake | no | no | yes | no |
| A stored file is deleted by mistake | no | no | no | no (see Storage) |

## The steps, in the order to take them. All NOT DONE.

| # | Step | What it protects against | Cost, in plain words | Status |
|---|---|---|---|---|
| 1 | Look: console, Firestore, "Disaster recovery". Write down point-in-time, schedules and delete protection. | Acting on a wrong record | Nothing | NOT DONE |
| 2 | Turn on delete protection for the database. | Deleting the whole database by mistake | Nothing | NOT DONE |
| 3 | Add a daily backup schedule kept 14 days. | Damage noticed after a week | About $0.03 per GiB of database per month, for each copy kept: 14 daily copies of a 1 GiB database is about 40 cents a month | NOT DONE |
| 4 | Confirm point-in-time recovery is on. | Damage noticed within a week, to the minute | About the database's storage cost again (Google's description) | NOT DONE |
| 5 | Confirm soft delete on the storage bucket, at least 14 days (7 is Google's default). | A file deleted by mistake | Storage for deleted files while they are kept | NOT DONE |
| 6 | Weekly, and before any purge: export the sign-in accounts to a private, access-limited place; delete each export after 30 days. | Accounts deleted by mistake; teachers' accounts have no other copy | Nothing but the care of the file, which names every user | NOT DONE |
| 7 | Time one restore of a backup into a scratch project (the review's rehearsal script). | Finding out during a disaster that it does not work | A few hours; restore is billed at about $0.20 per GiB | NOT DONE |

Prices are US list figures found on 22 December 2026 and vary by region: check [the pricing page](https://cloud.google.com/firestore/pricing) for the project's location.

Commands for steps 2, 3 and 6, with `<L>` the live project. Check each against `--help` on the machine that runs it. NOT RUN.

```
gcloud firestore databases update --database='(default)' --delete-protection --project=<L>
gcloud firestore backups schedules create --database='(default)' --recurrence=daily --retention=14d --project=<L>
firebase auth:export <private-new-file>.json --format=json --project <L>
```

## The one choice this leaves you

Backups longer than 14 days. Scheduled backups can be kept up to 14 weeks.

| Option | Covers damage noticed after | What it changes |
|---|---|---|
| A. Keep the accepted answer (daily, 14 days) | up to 2 weeks | Nothing. The promise "backups expire within 30 days" holds. |
| B. A also weekly, kept 8 weeks | up to 8 weeks, to the week | A deleted student or district stays in a backup up to 8 weeks, so "within 30 days" becomes untrue: the wording, and counsel's reading of it, change first. |

Recommended: **A now**. Grades that are quietly wrong are most often noticed at a marking period's end, which argues for B, but B breaks a promise already decided. Decide it with counsel, not during set-up.

## What none of this does

- A restore brings deleted students back, and nothing records who they were (review finding 3). Until there is a list of deletions outside the database, re-applying them after a restore depends on memory.
- A Firestore backup holds no sign-in accounts and no files.
- An accounts export restores accounts with the same uid. Students' PINs are not in it: they are in the database.
- A backup restores into a **new** database, not over the live one. Moving back is the part that needs the rehearsal.

## Sources

- [Firestore backups](https://firebase.google.com/docs/firestore/backups)
- [Point-in-time recovery](https://docs.cloud.google.com/firestore/docs/pitr)
- [Firestore pricing](https://cloud.google.com/firestore/pricing)
- [Storage soft delete](https://docs.cloud.google.com/storage/docs/soft-delete)
- [Export and import of accounts](https://firebase.google.com/docs/cli/auth)
