# The old Live Challenge records left open: one command that lists them

For the owner, or the one person the owner names. **It only reads.** It changes nothing in the database, writes no file, and has no setting that would make it. It has never been run on the real project; it was tested on made-up games only.

## What it looks for

Every Live Challenge game is one record. A game is meant to end: finished, or cancelled. The command lists the games that **never ended** and in which **nothing has happened for 12 hours**: no teacher's screen, no student joining or answering (12 hours is the app's own measure of a lobby gone stale). In October and November 2026 the server learned to end a game nobody comes back to, but it only looks after games made since, so we expect most of these to be older than that. The list will show whether they are.

## The command

In a terminal, in your copy of the repository, one line at a time:

```
git fetch origin claude/lane-t19-lobby-records
git checkout --detach FETCH_HEAD
npm --prefix functions ci
gcloud auth application-default login
node scripts/list-old-live-challenge-lobbies.mjs --project mathmaster-aleks --confirm-project mathmaster-aleks
```

If git says you have unsaved changes, stop there and tell us. The fourth line opens a browser for you to sign in to Google; skip it if you did it lately. The last takes a minute or less. Afterwards, `git checkout -` takes you back to where you were.

## What you will see

First a line saying it is on the LIVE project, then one block for each record, oldest first, and the totals. This one is made up:

```
1. Xk3pQ9vT2mLw8RzB5nYc
   Age:      96 days (made 2026-09-25; last used 2026-09-25)
   State:    lobby, never started
   Players:  3 joined, 24 invited
   Why open: the server never heard a teacher's screen in it, so it leaves it: as with a game from before the server ended games

TOTAL OLD RECORDS LEFT OPEN: 1
  never started: 1 · started, never finished: 0 · a state the app does not know: 0
Not listed: 0 open and used in the last 12 hours · 41 that ended
Every record in lobby or running, old or not: 1 (the maintenance check counts these)
Live Challenge records read: 42
```

You expect twelve. The command does not know that: if the total is not twelve, that is an answer, not a fault. No student, teacher, class or game title is shown.

If it says **Stopped**, nothing was changed and there is no list. Send us that line.

## What to send back

Everything it printed, from the first line to the last. It is safe to paste.

Cleaning up is a separate question, asked once we have seen the list. Nothing is cleaned up by this.
