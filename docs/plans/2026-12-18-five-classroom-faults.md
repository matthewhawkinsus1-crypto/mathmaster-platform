# Five classroom faults: what happens, why, and the smallest fix

Investigation only. No product code was changed on this branch. Written
2026-12-18, on `main` at 33782fbd. Branch `claude/lane-classroom-faults`.

The owner teaches with MathMaster in his own classroom and reported five
faults. For each one, this page gives:

- what really happens, with file and line;
- why it happens;
- how sure the finding is;
- the smallest fix, and what it touches (browser, server function, rules,
  data);
- whether it needs a switch;
- an "Owner decides" list, each with a suggestion.

A suggested build order, with sizes, is at the end ("Suggested build order").

**Corrected after audit three** (its read of 4c45ce74, "take with changes"):

1. Fault 2: not every override change refuses to shorten. The attendance
   extension writes the cutoff it is given. The "I'm done" design now builds
   on that, and says how the stub differs.
2. Fault 4b: MathLive has no `-+` → ∓ shortcut. The item is removed.
3. Fault 4a: a whole-string NFKC breaks grading both ways. It is replaced by
   a fold of two Unicode blocks only, plus single-character folds listed one
   by one, with must-stay-right and must-stay-wrong tests.
4. Fault 1: a second use overwrites the one use document, so the weekly limit
   would count it once. The count must read `previousUses`. Whether a second
   pass counts is now an explicit owner decision (recommended: yes).

Every reproduction is saved beside this page, in
`docs/plans/2026-12-18-five-classroom-faults/`. The scripts are saved as
`.txt` files, so no suite runs them. How to run each one is in its header.
Each script's output is saved next to it as `*.output.txt`.

The verdicts in short:

| # | Fault | Reproduced? | Cause, in one line | How sure |
| --- | --- | --- | --- | --- |
| 1 | A second Late Pass on the same assignment | **Yes** (server store, in-memory) | A deliberate design rule: "one Late Pass per assignment". It is enforced in three places. | Certain |
| 2 | No way to finish a Late Pass early | **Yes** (server store, in-memory) | The window ends only when its 24 hours run out. "One open at a time" counts it open until then. | Certain |
| 3 | Chromebook powered off, then the app will not load | **No** (cause inferred) | Most likely a half-written IndexedDB store. The start-up awaits it with no time limit, and the start-up watchdog cannot see a hang that happens after React has drawn. | Likely, not proven |
| 4a | An answer that looks right is marked wrong | **Yes**, for two mechanisms (browser + grader) | Look-alike letters (𝑥 U+1D465, ｘ U+FF58) and `\pm`, `\div`, `\mathit` reach the grader unchanged, and it does not fold them. | Certain that the mechanism exists. The owner's student is not confirmed to have hit it. |
| 4b/c | `xx` turns into ×, `+-` turns into ±, and both are hard to undo | **Yes** (real browser) | MathLive's default inline shortcuts are left on. One Backspace deletes the whole symbol, which takes both typed characters with it. | Certain |
| 5 | Classroom topics by week | Read only | A "By week" topic style already exists. It is off by default and names topics "Week of Nov 16", not "Week of Nov 16 – 20". Nothing reorders topics or moves old posts. | Certain about the code. The API's ordering is not confirmed. |

---

## 1. A second Late Pass on the same assignment

**The report:** once a Late Pass has been used on an assignment and the
assignment closes again, the student cannot use another Late Pass on it. The
owner wants a second pass on the same assignment to be possible.

### What happens (reproduced)

`latepass-repro.scratch.test.mjs.txt` runs the real server store
(`spendLatePass`) against the in-memory database from
`tests/platform/latePassStore.test.mjs`. The student uses a pass on lesson
a1. The 24 hours end. 25 hours after the first use, the student still holds
another pass:

```
check after window ended: {"allowed":false,"reason":"already-used","message":"You already used a Late Pass here."}
use after window ended: {"outcome":"alreadyUsed","replay":true}
use after undo: used previousUses: 1
```

The second use is not an error. It is answered as a double-click replay:
nothing is spent and nothing opens. The only way to use a pass a second time
is for the teacher to undo the first use.

### Why: a deliberate rule, enforced in three places

The rule is in the Late Pass plan, `docs/plans/2026-12-04-late-pass.md`:

- line 96: "4. One Late Pass per assignment. One open at a time. Four a week."
- line 284: "Two passes on one assignment? | No. One per assignment. After an
  undo it may be used again. | Two stacked windows are a 48-hour extension by
  another name."

The owner's recorded decisions (plan section 5, questions 1–9) cover "one open
at a time" and "4 a week". They do not ask about "one per assignment". That
rule came from the design and was never put to the owner as a question.

Where it is enforced:

1. **The rule itself.** `functions/shared/latePass.mjs:334`:
   `if (alreadyUsed) return fail(codes.ALREADY_USED, …)`.
   - `alreadyUsed` is `isActiveLatePassUse(existingUse)`
     (`functions/shared/latePassStore.mjs:355`).
   - A use is "active" whenever its status is `redeemed` (`:128`), so it stays
     active forever. The window having ended does not change that.
2. **The replay short-circuit.** `latePassStore.mjs:467`:
   `if (isActiveLatePassUse(existing) && !check) return { outcome: 'alreadyUsed', replay: true }`.
   - This runs before the eligibility rules. It exists to absorb a double
     click or a second tab.
   - It cannot tell a double click from a real second use a day later.
3. **The use record's id is per assignment.** `latePassUseId` (`:122`) hashes
   (student, class, assignment).
   - A second use would overwrite the same document.
   - The store already allows for that: `previousUses` (`:552`) keeps a
     summary of the earlier use. Today it is filled only after an undo.
4. **The browser's list.** `src/platform/rewards/latePassCandidates.js:27,
   40-42` drops every assignment with a `redeemed` use, so the student never
   sees it offered. The TEAMS card's step (`functions/lib/latePassSteps.js:211`)
   passes the same `existingUse` into the same decision.

### Smallest fix (server + browser, no data migration)

Treat a use as blocking only while its window is still open:

- `latePass.mjs:334`: ALREADY_USED applies only when the existing use's window
  has not ended (`windowEndsAtMs > now`).
  - Once the window has ended, the ordinary limits decide as for any other
    assignment: one open at a time, the weekly limit, passes held, solutions
    viewed, the marking period.
- `latePassStore.mjs:467`: replay only when the existing use is active **and**
  its window is still open. After the window, fall through to the decision.
- `latePassStore.mjs:540-555`: a second use overwrites the same document.
  - `previousUses` must keep the first use's facts that readers need:
    `summarizeUse` (`:574`) would also carry `creditBefore` and `reopens`.
  - `creditBefore` for the new window is taken at the new use, so "before"
    means before this window.
- **The weekly limit must read `previousUses` (audit three).**
  - `latePassUsesThisWeek` (`latePass.mjs:193`) counts one `usedAtMs` per use
    document. The store builds its `uses` list one entry per document
    (`latePassStore.mjs:498`, `usesSnap.docs.map`, through
    `latePassUseFacts`).
  - A second use overwrites the one document for the assignment. So two uses
    on one assignment in the same week would count **once** against the
    weekly limit.
  - Fix: `latePassUseFacts` (or the store, before the decision) expands each
    document into itself plus each `previousUses` entry, as
    `{ usedAtMs, windowEndsAtMs, status }`. `summarizeUse` already keeps
    `usedAt`, `windowEndsAt` and `status` (`:574-580`).
    - The gradebook's class line ("Late Passes used this marking period",
      `:845`) maps the same documents one per assignment. It needs the same
      expansion, or it under-counts uses.
    - A reversed earlier use keeps counting only while its window runs, as
      today (`usedOrStillOpen`, `:181`).
    - `latePassUsesPossible` and the TEAMS card's "with your passes" count
      read the same expanded list.
  - Test: two uses on a1 in one week, then a policy of `perWeek: 2` refuses a
    third on a2 with `week-limit`. It must go red against the uncorrected
    count.
- `latePassCandidates.js:40-42`: hide an assignment only while its window is
  open.
- The use dialog's refusal text (`UseLatePassDialog.jsx:128`) and the teacher
  rewards panel ("finished in time"): one assignment can now show two uses.
  The teacher's per-use list has to read `previousUses` as well.

What a second pass touches downstream: the same as the first. It sets
`lateDueAt` again (later only), the TEAMS sync withholds the grade during the
window, and the Classroom final checkpoint moves. No new collection and no
rules change, because the use document already belongs to the student and
class.

**Switch:** yes. This reverses a written plan rule, so it should ship behind a
class policy field (for example `latePassClassPolicies/{classId}.perAssignment`,
1 or 2, default 1) or a platform flag. That also answers "off means off" in the
switch ledger.

**Owner decides:**

- **May a second pass be used on the same assignment, and how many?**
  Always (any number), at most two, or only when the first window "did not
  get to 100"? Suggested: at most two, as a class setting.
- **Does a second pass on the same assignment count against the weekly limit
  of 4?** Recommended: **yes, each use counts**, the same as a pass on a
  different assignment. Each use spends a pass and opens a full 24 hours, so
  it should cost the same. The fix above makes the count read `previousUses`
  so this holds.
- The "a grade only goes up" guard: measured from before the first pass or
  before the second? Suggested: no decision needed, because per-question best
  credit only rises and both give the same grade.

---

## 2. One Late Pass at a time, with no way to finish early

**The report:** a student has no way to officially close out or submit an
assignment that a Late Pass reopened. If they did not reach 100 and want to
stop, they cannot open another Late Pass until the current one expires.

### What happens (reproduced)

Same scratch test, third case. While the window on a1 is open, a pass on a2 is
refused at every point in the 24 hours, and allowed one millisecond after they
end:

```
a2 at +1h: window-open
a2 at +12h: window-open
a2 at +23.9h: window-open
a2 at +24h: true
```

### Why

- **"One open at a time"** is `openLatePassUses(uses, now)`
  (`functions/shared/latePass.mjs:202`) checked against `rules.openAtOnce`,
  which defaults to 1 (`:359-362`).
  - A use counts as open while `windowEndsAtMs > now`.
  - It counts even after a teacher undo (`usedOrStillOpen`, `:181`, review
    finding S2).
- **Nothing ends a window early.** No student action exists. The teacher's
  undo deliberately does not shorten the window (`latePassStore.mjs` header,
  lines 22-29; plan Q8, lines 378-387).
  - The reason given: the student's cutoff is merged with a shared copy on
    the assignment by "the later one wins" (`studentAssignmentOverrides.mjs`
    `newerDeadline`, `:388-411`), so one write cannot promise a shorter
    cutoff.
  - That only holds while `platformFlags/assignmentOverrideStorage.sharedRetired`
    is false, i.e. while the shared copy is still mirrored
    (`studentAssignmentOverrides.mjs:80-102`).
- The plan also rules out giving a pass back for finishing early (line 336,
  "No pass returned for finishing early"). That is a different thing from
  ending the window. Finishing early as proposed below gives nothing back.
- The app has no "turn in" for ordinary work. An assignment is finished when
  its questions are answered or its cutoff passes. So "submit" here can only
  mean "end my Late Pass window now".

### Smallest fix: "I'm done with this Late Pass" (server function + browser)

A student-only callable, `finishLatePass({ assignmentId })`, that in one
transaction:

1. Reads the student's use for the assignment. Refuses unless the use is
   active and its window is open.
2. Sets the use's `windowEndsAt` to now and records `finishedEarlyAt: now`.
   - "One open at a time" reads `windowEndsAt` (`openLatePassUses`), so the
     next pass becomes possible straight away. The weekly limit is unchanged:
     it counts the use by when it started (`usedAtMs`).
3. Moves the student's `lateDueAt` back. Use `cutoffBefore` (already stored on
   the use and in the override's `latePass` marker) when it is later than
   now, otherwise now.
   - Since the cutoff before the pass was in the past (that is why the pass
     was needed), this is "now" in practice.
   - The override change kind is a new one, `latePassFinished`.
   - **There is a precedent for a change that shortens** (corrected after
     audit three). In `applyChange`
     (`functions/shared/studentAssignmentOverrides.mjs:851-871`):
     - Only `latePass` and the teacher's extension refuse to shorten
       (`:859-870`, "Never shortens a cutoff the student already has").
     - The attendance extension writes the cutoff it is given, whatever it
       is, with a new `grantedAt` (`:854-856`).
   - `latePassFinished` follows the attendance extension in writing
     `lateDueAt` as given, earlier or not. It drops the `latePass` marker,
     because `lateDueAt` no longer equals what the pass set
     (`latePassMarkerFor`, `:703-709`).
   - How the shorter cutoff survives the shared-copy merge (`newerDeadline`,
     `:388-411`) is the part that differs from the attendance extension. See
     the next point.
   - **One difference from the attendance extension: the stub.** Its
     `grantedAt` lives in the extension stub, `{ dateKey, grantedAt }`. The
     stub keeps only those two fields (`extensionStub`, `:175-183`), so no
     marker can ride on it.
     - The return check-in treats **any** stub as an absence extension
       (`src/platform/attendance/returnCheckIn.js:125-126`). That is why a
       Late Pass leaves the stub alone (`LATE_PASS` comment, `:108-111`).
     - So `latePassFinished` cannot simply borrow the stub. Two ways, and the
       build lane picks one with a test:
       - (a) Write the shortened `lateDueAt` to the private record **and**
         mirror it to the shared copy in the same transaction. The store
         already mirrors while `mirrorShared` is on (`applySharedWrites`).
         Both sides then agree, so "the later one wins" has nothing later to
         pick. The remaining risk: a tab from before the release writes the
         old, later cutoff back. The absorber turns that into a private
         write, so the window would reopen until its old end. This is
         bounded: at most the rest of the original 24 hours.
       - (b) Add a `grantedAt` field to the private record outside the stub,
         read by `newerDeadline`. This changes the merge rule every deadline
         reader shares, so it is larger and needs the override suites.
     - Suggested: (a), and when `sharedRetired` is true nothing more is
       needed.
4. Writes the staff history event, like every override change.

What it does to each place:

| Place | Effect |
| --- | --- |
| Score | None. Per-question best credit only rises. What was done stands. Nothing is lowered. |
| The pass | Spent. Nothing is given back (plan line 336). |
| MathMaster gradebook | The work is closed for this student from that moment. The grade is final. |
| TEAMS sync | The withholding reason "Active individual extension" (`functions/shared/myTeamsGrades.mjs:169`) no longer applies, so the next 30-minute sync sends the grade. Not traced line by line; it follows from the cutoff. |
| Google Classroom | The final checkpoint was scheduled for the old window's end (`pendingStudentFinalAt`, `functions/lib/classroomStudentCheckpoints.js:18,27`). Without more work, the grade goes back at that old time, up to 24 hours later. Smallest correct addition: the callable also queues the student's final passback now, through the same path the checkpoint scheduler uses. **Not built or proven: the audit should read this path.** |
| Warm-Up / exit-ticket Recovery | Recovery for this lesson ends with the window (plan line 325). Finishing early ends it too. The confirm step must say so. |

**The production flag decides how much of (a) matters.** While the shared
copy is mirrored (`sharedRetired` false), (a)'s bounded risk applies. Once it
is retired, it does not. This lane did not read the flag's live value.

**Switch:** yes, a platform flag. Off: the button does not appear and the
callable refuses.

**Owner decides:**

- **Is "I'm done" final for the student?** Suggested: yes. The teacher can
  still give an extension.
- **Allowed always, or only when the work is below 100?** Suggested: always.
  A student at 100 has no reason to press it, and it costs nothing.
- **The wording of the confirm step.** Suggested: "End your Late Pass now?
  What you finished counts. Classwork and Practice close again, and you can't
  reopen this one."
- **Google Classroom: return the grade at once on finish, or at the next
  scheduled checkpoint (up to 24 hours later)?** Suggested: at once.

---

## 3. Chromebook powered off while signed in: the platform does not load

**The report:** another student powers off a signed-in student's Chromebook.
When the student signs back in, MathMaster does not load. Chrome's "Reset
settings" and then a refresh fixes it.

### Not reproduced

A hard power-off that leaves a store half-written cannot be produced in a
headless browser. Driving the signed-in path also needs a real sign-in against
the production project (`src/firebaseApp.js` holds production's config), and
this lane does not touch production. What follows is read from the code, plus
one browser run that rules part of it out.

### What the clue says

Chrome's Reset settings disables extensions and clears cookies and site data.
For this site that means its IndexedDB, localStorage and Cache Storage. It
also signs the student out. So the store that matters is one of:

- the IndexedDB databases (Firestore's offline cache, Firebase Auth's
  `firebaseLocalStorageDb`, MathMaster's own action outbox);
- localStorage;
- an extension.

### Suspects, tested against the code

| Suspect | Finding | Verdict |
| --- | --- | --- |
| Service worker or cached app shell | **There is none.** No `serviceWorker`, workbox or `caches.open` in `src/`, `public/`, `index.html` or `vite.config.js`. `firebase.json` serves `/index.html` with `no-cache, no-store` and `/assets/**` as content-hashed and immutable (pinned by `tests/platform/hostingStartupRecovery.test.mjs`). | Ruled out |
| Stale build, "new version" reload loop | `src/platform/runtime/buildFreshness.js:13-15` never reloads on its own; it shows a notice. The only automatic reload is the chunk-failure one (`chunkLoadRecovery.js:41-45`), which a 60-second sessionStorage guard stops from looping. | Ruled out as a loop |
| Firestore offline persistence | `src/firebase.js:16-18`: `persistentLocalCache({ tabManager: persistentMultipleTabManager() })`, with no try/catch, no memory fallback, and no `clearIndexedDbPersistence` anywhere in `src`. After sign-in, the student start-up awaits `getDoc(doc(db, 'grades', studentId))` (`src/App.jsx:2293`) and more, **with no time limit**. Only a read that *fails* becomes an error screen (`App.jsx:2443-2452`); a read that never settles leaves "Loading your MathMaster workspace…" for good (`src/app/shell/SessionGate.jsx:33`). | **Prime suspect** |
| Auth persistence | `getAuth(app)` (`src/firebaseApp.js:39`) keeps the session in IndexedDB (SDK default; from knowledge of the SDK, not this repo). `AuthProvider.jsx:115-131` awaits `getIdTokenResult()`, `resolveSignedInRole()` and `getIdTokenResult(true)` with no time limit; if one never settles the screen stays on "Finishing sign in…". | Second suspect |
| MathMaster's own outbox | `src/platform/performance/durableActionOutbox.js:178-180` opens IndexedDB with `onerror` and `onupgradeneeded` but **no `onblocked` and no time limit**. Not confirmed whether start-up awaits it. | Possible |
| An extension | Reset settings disables extensions, but extensions a school installs by policy cannot be disabled. Not ruled out. | Unknown |

### Why the existing safety net misses it

`index.html:78-82` shows "MathMaster is taking too long to start" after 8
seconds, but only if `#mathmaster-boot-fallback` is still on the page. React
replaces that placeholder on its first render (`src/main.jsx:44`), so a hang
in Auth or Firestore *after* first render is never caught.

The panel's Reload button (`index.html:64-68`) also clears nothing. A reload
re-opens the same broken store, which is why only Reset settings helped.

Browser run (`hungIdb.driver.mjs.txt`, output in `hungIdb.output.txt`): every
request outside localhost was aborted, and `indexedDB.open` was replaced with
one that never answers. The **signed-out** start still reaches the sign-in
screen, and the watchdog placeholder is gone by then. That rules out a hang
before sign-in, and it shows the watchdog has stopped watching before the
signed-in path starts. The signed-in path itself was not driven.

### Smallest fix: a start-up deadline that repairs once (browser only)

1. **Measure first.** Record each start-up stage with a timestamp in the
   existing local diagnostics log (`clientDiagnostics.js`): auth restored,
   role resolved, grade record read, first screen. The next time it happens,
   the student's "copy report" then says which wait never ended. This is
   cheap and settles which store it is.
2. **A deadline.** If SessionGate is still "Finishing sign in…" or "Loading
   your MathMaster workspace…" after 20 seconds, show a panel: "MathMaster is
   stuck starting. Fix and reload". Show it automatically once per day per
   device.
3. **The repair, once.** Guarded by a localStorage stamp
   `mm:boot-repair-at` (the same pattern as `mm:chunk-reload-at`):
   - `terminate(db)` then `clearIndexedDbPersistence(db)`, which drops
     Firestore's offline cache. It is only a cache, so nothing is lost.
   - Sign out, which clears Auth's store, then reload.
   - **Do not delete the action outbox.** It can hold answers not yet sent.
     If it is the store that will not open, leave it, report it, and say so
     on the panel.
4. **Optionally, a fallback.** If the persistent cache cannot start,
   `initializeFirestore` with `memoryLocalCache()`. This needs care: the
   cache is set once per page.

**How to prove it in a browser driver.** Use the existing pattern
(`tests/browser/durableOutboxRecovery.mjs`, a plain Node + Playwright script
against the emulator harness `tests/browser/emulator/`):

- an `addInitScript` makes `indexedDB.open` hang for Firestore's database
  name only;
- sign in a seeded student;
- assert that the panel appears within the deadline, that the repair runs
  once, that the app loads after the reload, that the outbox database still
  holds a queued action, and that a second hang on the same day does not
  repair again.

**Switch:** the repair should have one (a build flag), because it signs a
student out. The measurement does not need one.

**Owner decides:**

- **May the repair sign the student out?** Their work is saved on the
  server; only the device's cache is cleared. Suggested: yes.
- **How long before the start counts as stuck?** Suggested: 20 seconds.
  School Wi-Fi in the morning can be slow, so a shorter deadline would
  "repair" a healthy start.
- **Can he capture one case before anything is built?** On the stuck screen:
  Ctrl+Shift+J, the Application tab, IndexedDB, and a screenshot of the
  databases listed. That alone would confirm which store it is. Suggested:
  yes, while the measurement step ships first.

---

## 4. Typed answers

### 4a. An answer that looks right is marked wrong; the teacher retypes it and it is right

**Where answers are normalized.** `functions/shared/answerEquivalence.mjs`:
the browser, the Teacher Path Simulator and Cloud Functions all import it
(header, lines 1-7). MathInput sends the field's raw LaTeX (`mathField.value`)
with no conversion. The chain is:

- `asEditorSpelling` (`:63-67`)
- `normalizeStructuralMathLive` (`:188-233`)
- `normalizeAnswer` (`:418-429`), which also lowercases

**Folded today (checked by running it, `normProbe.output.txt`):**

- U+2212 minus and U+2013 / U+2014 dashes → `-` (`:30`, `:194`)
- × U+00D7, `\times`, · U+00B7 and ⋅ U+22C5 → `*`
- superscript digits → `^{n}`
- zero-width and direction marks U+200B–200F, 202A–202E, 2060–206F, FEFF
  (`:193`)
- NBSP, thin space U+2009 and U+202F (removed by `\s+`)
- `\text{}`, `\mathrm{}`, `\operatorname{}`
- upper and lower case

**Not folded (each pair graded unequal):**

| Student's text | Key | Graded |
| --- | --- | --- |
| `𝑥+1` (U+1D465, mathematical italic x) | `x+1` | wrong |
| `ｘ+1` (U+FF58, full-width x) | `x+1` | wrong |
| `\mathit{x}+1` | `x+1` | wrong |
| `x\pm3` (what typing `x+-3` produces) | `x-3` | wrong, while plain `x+-3` is right |
| `6\div2` (what typing or pasting ÷ produces) | `3` | wrong |
| `f′(x)` (U+2032 prime) | `f'(x)` | wrong |
| `“x”` (smart quotes) | `x` | wrong |
| `2\times` (what typing `2xx` produces) | `2x^2` | wrong |

There is no `normalize('NFKC')` anywhere in `functions/shared`.

**These characters do reach the grader from the real input.** The browser run
`pasteProbe.driver.mjs.txt` puts text into the real `MathInput` the way an IME,
the character palette or a text paste does (`keyboard.insertText`). The field
keeps it unchanged and emits it:

```
"𝑥+1" → field "𝑥+1"     "ｘ+1" → field "ｘ+1"     "6÷2" → field "6\div2"     "“x”" → field "“x”"
```

**What it looks like.** These are screenshots of the real field, taken by
`lookAlike.driver.mjs.txt`:

| Typed `2x+1` | Inserted `2𝑥+1` | Inserted `2ｘ+1` |
| --- | --- | --- |
| ![typed](2026-12-18-five-classroom-faults/look-alike-typed.png) | ![math italic](2026-12-18-five-classroom-faults/look-alike-math-italic.png) | ![full width](2026-12-18-five-classroom-faults/look-alike-full-width.png) |

- The math-italic 𝑥 is nearly identical to a typed x, in a slightly different
  face. That matches both "it looks exactly right" and "different fonts when
  typing a variable".
- The full-width ｘ is upright and spaced out.

**How sure:** certain that the mechanism exists and reaches the grader.
**Not confirmed** that this is what the owner's student hit.

How a Chromebook would produce 𝑥 or ｘ is also not confirmed. Candidates:

- pasting from a Google Docs equation or a web page;
- a non-English input method (full-width is the default for Japanese and
  Chinese IMEs);
- the handwriting or emoji/character palette.

The stored response for one such attempt would settle it. Response Inspector
shows the student's raw text, and the character codes can be read from it.

The other candidates in the brief are already handled: U+2212, ×, NBSP and
zero-width spaces are all folded. Chromebook autocorrect does not act inside
MathLive's hidden textarea (not tested).

### 4b/4c. `xx` turns into ×, `+-` turns into ±, and they are hard to remove

**The component and its rules.** `src/MathInput.jsx` wraps MathLive's
`<math-field>`. MathLive is version 0.110.0 (`package.json`,
`node_modules/mathlive/package.json`).

MathInput never sets `inlineShortcuts` (it sets only the virtual keyboard
policy, `menuItems`, `smartFence`, `smartSuperscript` and `placeholder`,
`MathInput.jsx:518-539`). So MathLive's whole default table is on. From
`node_modules/mathlive/mathlive.mjs`:

- `:11671` `"xx": "\\times"`
- `:11672` `"+-": "\\pm"`
- `:11851` `"*": "\\cdot"`
- also `!=`, `<=`, `>=`, `oo`, `pi`, Greek names, `sqrt`, `in`, and more.

The secure test field adds `and` and `or` on top of the defaults
(`src/platform/assessment/secureAnswerEntry.js:126-135`). Its comment
acknowledges the defaults are live.

**Reproduced in a real browser** (`shortcutProbe.driver.mjs.txt`, the real
`MathInput`, physical keyboard):

```
2xx:                 2→2 | x→2x | x→2\times                     emitted "2\times"
2xx then Backspace:  … x→2\times | Backspace→2                 emitted "2"
x+-3:                x→x | +→x+ | -→x\pm | 3→x\pm3             emitted "x\pm3"
x+- then Backspace:  … -→x\pm | Backspace→x                     emitted "x"
x-+3:                emitted "x-+3"   (no shortcut for minus-then-plus)
2xx then Control+z:  … x→2\times | Control+z→2xx               emitted "2xx"
x+- then Control+z:  … -→x\pm | Control+z→x+-                  emitted "x+-"
```

**Why it is hard to undo.**

- One Backspace deletes the whole × or ± symbol. That takes **both** typed
  characters with it: the variable x the student meant, or the + they meant.
  The student has to notice and retype two characters.
- Bare MathLive does the same (`bareProbe.output.txt`). It is MathLive's
  behaviour in 0.110, not MathMaster's: its keyboard handler (`mathlive.mjs`
  around `:31618-31620`) turns Backspace into "undo the shortcut" only when
  the last undo step was the shortcut, and in this version that did not
  happen in either field.
- Ctrl+Z does restore `xx` or `+-`, in MathInput too. But students are not
  told that.
- The phone keypad's ⌫ runs `deleteBackward` (`MathInput.jsx:57`), which
  deletes the whole symbol.

**Smallest fix (browser only).** Set `inlineShortcuts` on every MathMaster
math field, keeping the defaults minus the ones that turn ordinary student
typing into a different symbol:

- **Drop:** `xx` → × (a student types a variable twice far more often than
  they mean ×; there is a × key) and `+-` → ± (± has its own key).
  - MathLive has no `-+` → ∓ default. The table has `\mp` as a command
    (`mathlive.mjs:24039`), not as a shortcut, and the probe shows `x-+3`
    stays `x-+3`. An earlier draft listed it; corrected after audit three.
- **Keep (assumed, the owner may differ):** `<=`, `>=`, `!=` (they make the
  symbol the student meant), `sqrt` and `pi`.
- **Review:** `*` → `\cdot`. It is harmless to grading (folded to `*`), but it
  changes what the student sees.
- **Put it in one place:** a shared `MATHMASTER_INLINE_SHORTCUTS` beside
  `mathliveRuntime.js`, used by `MathInput`, `CalculatorPanel` and
  `SecureMathAnswerField` (which spreads it and adds `and`/`or`).
- **Prove it** with a browser driver like `shortcutProbe`: typing `2xx` emits
  `2xx`, typing `x+-3` emits `x+-3`, `<=` still gives ≤.

**Grader-side normalization list (server and browser at once).**
`answerEquivalence.mjs` is shared, so every change here reaches the browser's
instant check, the Path Simulator and the Cloud Functions graders together.
Secure tests are graded only on the server.

**Not a whole-string NFKC** (corrected after audit three). An earlier draft
proposed `value.normalize('NFKC')`. That breaks grading both ways:

- `x²` vs `x^2` would turn wrong;
- `5²` = `52`, `2ⁿ` = `2n`, `eˣ` = `ex` and `a₁+a₂` = `a1+a2` would turn
  right;
- `½` is not folded at all.

**The fold, in `normalizeStructuralMathLive`, right after `asEditorSpelling`
(which keeps turning superscript digits into `^{n}`):**

1. **The mathematical-alphanumeric block, U+1D400–1D7FF, only.** Each
   character there becomes its plain letter or digit: 𝑥 U+1D465 → x, 𝐱 → x,
   𝟐 → 2. NFKC applied to one character of this block gives exactly that, so
   it can be the implementation, applied per character, never to the string.
   - *Reason:* these are the same letter in another typeface. They come from
     pasted equations and from the character palette, and the grader has no
     other meaning for them.
2. **The full-width block, U+FF01–FF5E, only.** Each character becomes the
   ASCII character 0xFEE0 below it: ｘ → x, ＋ → +, １ → 1.
   - *Reason:* a Japanese or Chinese input method types these instead of
     ASCII. They are the same characters at a different width.
3. **Superscripts and subscripts are left as they are.** ² and ⁻ are already
   rewritten to `^{…}` by `asEditorSpelling`. ⁿ, ˣ and ₁ stay unfolded, so
   `2ⁿ` never reads as `2n` and `a₁` never as `a1`.

**Explicit single-character folds, one by one:**

| Character | Fold to | Reason | Today |
| --- | --- | --- | --- |
| U+2212 − (and U+2013 –, U+2014 —) | `-` | The same minus. | **Already folded** (`UNICODE_MINUS`, `:30`, applied at `:194`). Nothing to add. |
| U+210E ℎ (Planck constant, the italic h) | `h` | The mathematical-alphanumeric block has a hole where italic h would be (U+1D455 is unassigned), and ℎ is used in its place. Without it, italic h alone would stay unfolded. | Not folded |
| ÷ U+00F7 and `\div` | `/` | The same division. `6÷2` against a key of `3` then grades exactly as `6/2` does today (right), and `6÷2` against `4` stays wrong. | Not folded |
| ′ U+2032 (prime) | `'` | The derivative and transformation prime (`f′(x)`, `A′`). Keys are written with `'`. | Not folded |
| ‘ ’ U+2018 / U+2019 | `'` | Smart quotes from pasted text or a Chromebook's text substitution. | Not folded |
| “ ” U+201C / U+201D | `"` | As above. | Not folded |
| `\mathit{…}`, `\mathsf{…}`, `\mathcal{…}` | their contents | Font commands, unwrapped as `\mathrm` already is (`:38-47`). | Not unwrapped |
| ± / `\pm` | **not folded** | ± has its own meaning: `answerUtils.mjs:38` reads it for "±" answer lists. With the `+-` shortcut dropped, typing `+-` gives `+-` again, which grades as before. | — |
| ½ and other vulgar fractions | **not folded here** | Out of scope. Folding ½ to `1/2` is safe but no report asks for it; a later list can take it. | — |

**Proposed tests**, in `tests/platform/typedAnswerSpellings.test.mjs` or a new
file beside it. Every row was checked with a prototype of the fold above
(`foldProbe.mjs.txt` and `singleFoldProbe.mjs.txt`, outputs beside them), in
the expression profile:

| Kind | Student | Key | Today | With the fold |
| --- | --- | --- | --- | --- |
| must become right | `𝑥+1` | `x+1` | wrong | right |
| must become right | `ｘ＋１` | `x+1` | wrong | right |
| must become right | `2𝑥` | `2x` | wrong | right |
| must become right | `𝟐𝑥` | `2x` | wrong | right |
| must become right | `ℎ+1` | `h+1` | wrong | right |
| must become right | `𝑥²` | `x^2` | wrong | right |
| must become right | `6\div2` | `3` | wrong | right |
| must become right | `x\div2` | `\frac{x}{2}` | wrong | right |
| must become right | `f′(x)` | `f'(x)` | wrong | right |
| must become right | `‘a’` | `'a'` | wrong | right |
| must stay right | `x²` | `x^2` | right | right |
| must stay right | `5²` | `25` | right | right |
| must stay right | `2x−3` | `2x-3` | right | right |
| must stay wrong | `5²` | `52` | wrong | wrong |
| must stay wrong | `2ⁿ` | `2n` | wrong | wrong |
| must stay wrong | `eˣ` | `ex` | wrong | wrong |
| must stay wrong | `a₁+a₂` | `a1+a2` | wrong | wrong |
| must stay wrong | `½` | `12` | wrong | wrong |
| must stay wrong | `x\pm3` | `x-3` | wrong | wrong |
| must stay wrong | `𝑥+1` | `x+2` | wrong | wrong |
| must stay wrong | `6\div2` | `4` | wrong | wrong |

Before the change, sweep the question banks for **keys** that contain any of
these characters. A key with ′ or 𝑥 in it would change meaning.

**Switch:** the grader change touches every typed answer on the platform, so
it needs a switch. The shortcut change is browser-only and reversible. The
owner may accept it without one, but by the ledger rule every hunk under
`src/` has a box.

**Owner decides:**

- **Which typing shortcuts stay?** Suggested: drop `xx` → × and `+-` → ±;
  keep `<=`, `>=`, `!=`, `sqrt` and `pi`.
- **Should `*` keep showing as `·`?** Suggested: yes. It grades the same, and
  it is the usual way to write multiplication.
- **Should students be told about Ctrl+Z?** For example a one-line hint
  under the field the first time a shortcut fires. Suggested: not needed
  once the two shortcuts are gone.
- **Should past attempts marked wrong only because of these characters be
  re-graded?** That is a data change and a separate job. Suggested: not
  automatically. First list the affected attempts from the stored
  responses, then decide.

---

## 5. Google Classroom topics: one per week, newest on top

**The request:** pushed assignments filed under a topic per week, named like
"Week of Nov 16 – 20", in time order with the most recent week at the top.

### What exists today

**A "By week" topic style already exists. It is off by default.**

- The setting is `src/platform/classroom/classroomTopicNaming.js`.
  - The styles are `module` (the default: the library folder, "Module 2 •
    Topic 2"), `week` ("Week of Oct 12") and `weekModule`.
- It is chosen per teacher in Classroom Manager ("Name Classroom topics",
  `src/ClassroomManagerV2.jsx:911-929`).
- It is saved in `teacherPreferences/{uid}.classroomTopicStyle`
  (`teacherTopicStyle.js`), with this browser's localStorage as a fallback.
- The automatic publish reads it too
  (`src/app/teacher/controls/classroomPublishingControls.js:44-45`).

**The owner may simply not know about it.** Choosing "By week" today gives
most of what he asked for, except the label.

**How the week is chosen** (`classroomTopicNaming.js:62-81`):

- It is the week students first see the post: its scheduled `releaseAt`,
  otherwise the moment it is published. It is never the due date, because a
  due date can move (lines 14-19).
- Weeks start on Monday, in the **teacher's browser's** time zone. The school
  zone is not used.
- The label is `Week of ${month} ${Monday's day}`, with no end day (`:73-76`).

**How the topic is used** (`functions/lib/classroom.js:653-667` `ensureTopic`):

- Every publish lists the course's topics (`:638-651`) and matches the name,
  trimmed and ignoring case.
- If none matches, it calls `topics.create({ name })`.
- `createCourseWork` sends `topicId` (`:464`).
- Topic ids are not cached; the publication record stores `topicId` and
  `topicName` (`functions/classroomFunctions.js:1588-1589`).
- The Classroom scope `classroom.topics` is already requested
  (`functions/lib/classroom.js:50`).

**Server repair and republish paths use the module name, not the week.** When
no stored `topicName` exists they fall back to the module name:
`classroomFunctions.js:2242, 2396-2397`, `classroomSectionForceEntry.js:332`,
`classroomSectionEntry.js:556`. Not traced in full.

### What the repo says about topic order, and what it does not

Recorded in the repo, unconfirmed:

- `classroomTopicNaming.js:24-25`: "Classroom shows the newest topic first, so
  the current week sits at the top of Classwork."
- `src/ClassroomManagerV2.jsx:929`, shown to the teacher: "Classroom lists the
  newest topic first."

Neither is backed by a test or a recorded API response.

The client uses only `topics.list` and `topics.create`. It never uses
`topics.patch`, `topics.delete` or any reordering. **The repo does not
record:**

- whether the order follows the topic's creation time or its `updateTime`;
- whether renaming a topic (`topics.patch`) moves it;
- whether the API can reorder topics at all. From general knowledge, not
  confirmed: the Topic resource has no position field, and the order can only
  be changed by dragging in the Classroom web page.
- whether `courseWork.patch` accepts `topicId`. MathMaster's `patchCourseWork`
  (`functions/lib/classroom.js:488-519`) sends only `dueDate`, `dueTime` and
  `gradingPeriodId`. Its comment says the patch "cannot move a post between
  topics" (`classroomTopicNaming.js:18-19`). That describes MathMaster's
  patch, not the API.

**What follows if "newest topic first" is true:**

- Weeks published in time order stay newest-on-top without any reordering.
- It breaks when an older week's topic is created after a newer one, for
  example a post published late with a `releaseAt` in an earlier week. That
  old week would then sit at the top. A fix would publish such a post into
  the current week (use the publish time, not the past `releaseAt`), so a
  topic is never created for a week older than the newest one.

### What happens to existing topics and posts

- Old "Module …" topics and the posts in them are untouched. Nothing renames,
  moves or deletes them.
- **Changing the label format mid-week creates a second topic for the same
  week** ("Week of Nov 16" and "Week of Nov 16 – 20"), because matching is by
  exact name. A fix should match either spelling of the current week.
- Posts already in Classroom stay in their topic. Moving them needs
  `courseWork.patch` with `topicId`, which is unconfirmed, as above.

### Smallest fix (browser, plus a small server change for repairs)

1. The label: `Week of Nov 16 – 20`, Monday to Friday, with an en dash and
   spaces.
   - Across a month: `Week of Nov 30 – Dec 4`.
   - Across a year: `Week of Dec 28 – Jan 1`.
   - A change to `weekOfTopicLabel`, with tests in
     `tests/platform/classroomTopicNaming.test.mjs`.
2. Weeks counted in the school's time zone (America/Chicago, the district
   default in `functions/shared/districtProfile.mjs:102`), not the browser's.
3. `ensureTopic` matches the old spelling ("Week of Nov 16") as the same week,
   so the switch-over makes no duplicates.
4. The server's repair and republish paths use the stored `topicName` (they
   do) and never fall back to the module name when the teacher chose weeks.
5. Optional: make "By week" the default for this teacher. It is his own
   preference, so no platform change is needed. He can choose it today.

**Switch:** the label change touches only teachers who chose a week style.
Every hunk under `src/` and `functions/` needs a ledger box all the same; a
flag is optional.

**Owner decides:**

- **Which days make a week?** Suggested: Monday to Friday, named for those
  days. A post published on a Saturday or Sunday goes to the week before, as
  today.
- **The exact name.** Suggested: `Week of Nov 16 – 20`, with an en dash, no
  year, and the month on both ends when the week crosses one
  (`Week of Nov 30 – Dec 4`).
- **What happens to the old "Module …" topics and the posts in them?**
  Suggested: leave them as they are. Moving old posts needs an API call this
  lane could not confirm, and it touches live student posts.
- **Which date decides the week?** Suggested: the release or publish date,
  as today. The due date moves when the teacher moves it, and a post cannot
  be moved after it.
- **Is it his own setting, or a district or class one?** Suggested: his own,
  as today. There is no district or class Classroom setting, and adding one
  is a larger change.
- **Will he check the order in one class first?** If Google does not put a
  new topic at the top, he would drag a week up by hand once. Suggested:
  yes, check before anything is built.

---

## Suggested build order

Smallest and most certain first. "Small" is about a day with its tests;
"medium" is a few days and touches more than one reader.

| Order | What | Size | Touches | Switch | Waits for |
| --- | --- | --- | --- | --- | --- |
| 1 | **4b/c: drop the `xx` and `+-` shortcuts.** One shared `inlineShortcuts` list for `MathInput`, `CalculatorPanel` and `SecureMathAnswerField`, and a browser driver like `shortcutProbe`. | Small | Browser only (`src/`) | Ledger box; a flag is optional | The owner's list of shortcuts to keep |
| 2 | **3, step 1: log each start-up stage** in the local diagnostics log, so the next stuck Chromebook says which wait never ended. | Small | Browser only | None needed (only records) | Nothing |
| 3 | **5: week topic names.** The `Week of Nov 16 – 20` label, the school time zone, the old spelling matched in `ensureTopic`, and repair paths that keep the week name. | Small | Browser (`classroomTopicNaming.js`) and one server helper (`functions/lib/classroom.js` `ensureTopic`) | Ledger box | The owner's checks in one class (order, name, week days) |
| 4 | **4a: fold look-alike characters in the grader.** The two blocks and the single folds above, with the must-stay tests. Sweep the authored keys first. | Medium (because it changes every typed answer) | `functions/shared/answerEquivalence.mjs`, shared by browser and server | Yes | The key sweep |
| 5 | **1: a second pass on the same assignment.** The rule, the replay check, the browser list, the weekly count reading `previousUses`, and the teacher's lists. | Medium | Server (`latePass.mjs`, `latePassStore.mjs`), browser (candidates, dialog, rewards panel), no data migration | Yes (a class policy field) | The owner's two decisions (how many; counted weekly) |
| 6 | **2: "I'm done with this Late Pass".** A new callable, an override change kind that shortens (option (a)), the Classroom passback at once, and a confirm step. | Medium | New server function, `studentAssignmentOverrides.mjs`, the Classroom checkpoint path, browser | Yes (a platform flag) | The live value of `sharedRetired`, and the owner's wording |
| 7 | **3, step 2: start-up deadline and one-time repair**, proven with an emulator driver that hangs Firestore's IndexedDB. | Medium | Browser only | Yes (it signs a student out) | Step 2's measurements, or the owner's screenshot, saying which store it is |

Items 5 and 6 touch the same use document and the same limits. Build them in
one lane, 5 first.

---

## What could not be done, plainly

- **Fault 3 is not reproduced.** The cause is inferred from the code. The
  signed-in start was not driven, because it needs production sign-in.
- **Fault 4a:** the mechanism is proven. Which character the owner's student
  actually typed is not known.
- **Fault 5:** Google's topic ordering, and whether `courseWork.patch` takes
  `topicId`, are not confirmed. Nothing in the repo records them, and no
  call was made to Google.
- **Fault 2:** the Classroom passback timing after finishing early is reasoned
  from the scheduler's design, not run.
- Production was not read. That includes the live value of
  `platformFlags/assignmentOverrideStorage.sharedRetired`, which decides how
  hard fault 2's shortening is.

## Files beside this page

| File | What it is |
| --- | --- |
| `latepass-repro.scratch.test.mjs.txt`, `.output.txt` | Faults 1 and 2: the real `spendLatePass` and `undoLatePassUse` on the in-memory database |
| `hungIdb.driver.mjs.txt`, `.output.txt` | Fault 3: start with an IndexedDB that never answers, everything outside localhost aborted |
| `zzShortcutProbe.html.txt`, `zzShortcutProbeMain.jsx.txt` | Fault 4: a page with the real `MathInput` and a bare `<math-field>`. Copy both to `tests/browser/` (without `.txt`) and run `npx vite --port 5199` |
| `shortcutProbe.driver.mjs.txt`, `bareProbe.driver.mjs.txt`, `.output.txt` | Faults 4b/4c: keys typed, LaTeX emitted, Backspace and Ctrl+Z |
| `pasteProbe.driver.mjs.txt`, `.output.txt` | Fault 4a: look-alike text inserted into the real field (labelled "pasted"; it uses `keyboard.insertText`) |
| `lookAlike.driver.mjs.txt`, `look-alike-*.png` | Fault 4a: screenshots |
| `normProbe.mjs.txt`, `divProbe.mjs.txt`, `.output.txt` | Fault 4a: the shared grader on each pair |
| `foldProbe.mjs.txt`, `singleFoldProbe.mjs.txt`, `.output.txt` | Fault 4a: a prototype of the proposed fold, applied before the grader, on the must-stay pairs |
