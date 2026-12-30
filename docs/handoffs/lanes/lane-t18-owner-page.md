# Readiness lines 12, 19 and 22: what to run, what you will see, what to send back

**Nothing here has been run on the live site.** The tools were tested on made-up records only. Steps 1 and 2 change nothing. Step 3 changes records, and only you run it, on the day you decide to.

Run these in Cloud Shell, in the MathMaster folder, on the version that holds these tools. Replace the words in `< >`. Type each command on one line.

## What the three lines are

| Line | It counts | Why it matters |
| --- | --- | --- |
| 12 | Students who are in no class, or whose class was deleted | Once a second district is active, they could not sign in |
| 19 | Students whose record names a different teacher from their class's, or none | The same |
| 22 | Assignments given to no class | Once a second district is active, their automatic jobs stop unless each says whose it is and the two-district rules are on |

## Step 1. Count (changes nothing)

```
node scripts/count-readiness-records.mjs --project <project id> --confirm-project <project id> --district <district id>
```

**You will see** three blocks, one for each line. Each says how many records there are, of what kind, and which kinds the clean-up can put right. Only numbers: no name and no student number.

**Send back** all of it.

## Step 2. The dry run (changes nothing)

One command for each line:

```
node scripts/clean-up-readiness-records.mjs --line 12 --project <project id> --district <district id>
node scripts/clean-up-readiness-records.mjs --line 19 --project <project id> --district <district id>
node scripts/clean-up-readiness-records.mjs --line 22 --project <project id> --district <district id>
```

**You will see** one `WOULD CHANGE` line for each record, then the counts, then a last line with a number and a code: `WOULD CHANGE: 3 (kinds: ...). CODE: ...`.

**Send back only what is below the list**, from the word `LINE` on. For lines 12 and 19 the list itself holds student numbers: keep it to yourself.

What each would do:

| Line | It would | It would not |
| --- | --- | --- |
| 12 | Write down the class of a student who has only a period, when exactly one active class has that period. Every screen already shows them there | Guess for a deleted class, or put back a student someone took out |
| 19 | Copy the class's teacher onto the student's record. **If the record named another teacher, that teacher stops seeing the student in their list, and the class's teacher starts to** | Choose a teacher for a class that has none |
| 22 | Write the district on an old assignment, when a teacher it names is in that district, or when it was made before any other district had a record | Turn on the two-district rules. Line 22 also needs those, and they are a separate decision |

It never deletes anything. What it cannot settle is counted as "a person must look".

## Step 3. The change (yours alone, and only on the day you say yes)

Do this outside class hours. It is the same command as step 2, with more on the end. The number and the code are the ones step 2 printed.

```
node scripts/clean-up-readiness-records.mjs --line <12, 19 or 22> --project <project id> --district <district id> --execute --confirm-project <project id> --count <the number> --plan <the code> --operator "<your full name>" --out <a new folder outside MathMaster's> --i-understand-this-writes
```

To do only one kind, add `--kinds <the kind's name>` to step 2 and to step 3. For line 19, `--kinds names-no-teacher` fills in only the empty ones.

**You will see** `DONE` and how many were changed. If a record changed after step 2, it stops, or leaves that record, and says so. Run step 2 again.

**Send back** what is on the screen. **Keep the new folder, and send it to nobody:** it is the only way back, and it holds student numbers and teachers' addresses.

## To take it back

```
node scripts/undo-readiness-clean-up.mjs --from <that folder> --project <project id>
```

This too only says what it would do, with a number and a code. To do it, add the same ending as in step 3, with a second new folder. A record that someone has changed since is left as it is, and counted.
