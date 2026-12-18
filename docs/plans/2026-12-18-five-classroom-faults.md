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
- the decisions that belong to the owner.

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

**The owner's decisions:**

- Allow a second pass on the same assignment: always, at most two, or only
  when the first window "did not get to 100"?
- Should the second window keep the "a grade only goes up" guard against the
  grade from before the first pass, or before the second? The guard is the
  same either way, because per-question best credit only rises.
- Do both uses count toward the weekly limit of 4? (Today every use does.)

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
   - "One open at a time" and the weekly-limit readers already read
     `windowEndsAt`, so the next pass becomes possible straight away.
3. Moves the student's `lateDueAt` back. Use `cutoffBefore` (already stored on
   the use and in the override's `latePass` marker) when it is later than
   now, otherwise now.
   - Since the cutoff before the pass was in the past (that is why the pass
     was needed), this is "now" in practice.
   - The override change kind is a new one, `latePassFinished`. It needs
     `planStudentOverrideChange` to accept a cutoff that moves earlier, for
     this kind only. Today every change kind refuses to shorten.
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

**The blocker for shortening:** while the shared copy is mirrored, an older
tab can write the later cutoff back, and the merge keeps the later one.

- Either ship this only when `sharedRetired` is true (check the flag's live
  value in production; this lane did not read production),
- or record the finish on the private record with a grant time, so that
  `newerDeadline` picks it as the newer decision. It already prefers the side
  with the newer `extension.grantedAt` (`:394-401`).

**Switch:** yes, a platform flag. Off: the button does not appear and the
callable refuses.

**The owner's decisions:**

- Is the student's "I'm done" final, with no undo by the student? (Suggested:
  final. The teacher can still give an extension.)
- Should finishing early be allowed only when they are not at 100, or always?
- The wording of the confirm step, for example: "End your Late Pass now? What
  you finished counts. Classwork and Practice close again, and you can't
  reopen this one."
- Classroom: return the grade immediately on finish, or at the next scheduled
  checkpoint?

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

**The owner's decisions:**

- Is it acceptable for the repair to sign the student out? Their work is
  saved on the server; only the device's cache is cleared.
- The deadline: 20 seconds suggested. School Wi-Fi in the morning can be
  slow, so too short a deadline repairs a healthy start.
- Can he capture one case before the fix? On the stuck screen: Ctrl+Shift+J,
  the Application tab, IndexedDB, a screenshot of the databases listed. That
  alone would confirm the store.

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
  they mean ×; there is a × key), `+-` → ± (± has its own key), and `-+` → ∓.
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
Secure tests are graded only on the server. Add to `normalizeStructuralMathLive`:

1. `value.normalize('NFKC')`, before everything else. It folds full-width
   letters, digits and operators (ｘ＋１ → x+1) and the mathematical
   alphanumeric letters (𝑥 U+1D465 → x, and the whole U+1D400–1D7FF block).
   - **Check before relying on it:** NFKC also turns superscript ² into a
     plain 2. That would make `x²` read as `x2`, so the superscript rewrite
     (`asEditorSpelling`) must run first.
   - NFKC also maps U+2032 ′ to itself, not to `'`.
2. `\mathit{…}`, `\mathsf{…}`, `\mathcal{…}`: unwrap, as `\mathrm` already is.
3. `\div` and ÷ → `/`.
4. ′ U+2032 → `'`. Smart quotes ‘ ’ “ ” → `'` and `"`.
5. `\pm` alone: **not** folded to `+-`. ± has a meaning (`answerUtils.mjs:38`
   uses it for "±" answer lists). With the `+-` shortcut dropped, a student
   who types `+-` gets `+-` again, which grades as before.

Each needs a pair test in `tests/platform/typedAnswerSpellings.test.mjs` (or a
new file next to it), and a check that no authored key changes meaning. A
sweep of the question banks for keys containing these characters should come
first.

**Switch:** the grader change touches every typed answer on the platform, so
it needs a switch. The shortcut change is browser-only and reversible. The
owner may accept it without one, but by the ledger rule every hunk under
`src/` has a box.

**The owner's decisions:**

- Which shortcuts to keep. `<=`, `>=` and `!=` are useful. Does he want `*`
  to show as `·`?
- Should students be told about Ctrl+Z, for example a one-line hint under the
  field the first time a shortcut fires?
- Re-grading: should past attempts marked wrong only because of these
  characters be re-graded? That is a data change, a separate job, and his
  call.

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

**The owner's decisions:**

- **Week boundaries:** Monday to Friday (suggested), or Sunday to Saturday?
  Does a post published on Saturday or Sunday go to the week just ended or
  the next one? (Today: Monday-start, so Sunday belongs to the week before.)
- **The format:** exactly `Week of Nov 16 – 20`? With the en dash? With the
  year in January?
- **Old topics:** leave the "Module …" topics as they are (suggested), or try
  moving old posts into week topics (needs the API confirmed, and touches
  live student posts)?
- **Which date decides the week:** the release or publish date (today), or
  the due date (moves when the due date moves)?
- **Scope:** his own preference (today: per teacher), or a district or class
  setting? There is no per-district or per-class Classroom setting today.
- **Order:** if Google does not put a new topic first, he may need to drag a
  week up by hand once. Can he check this in one class before anything is
  built?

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
