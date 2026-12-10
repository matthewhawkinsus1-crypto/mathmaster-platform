# The accessibility sweep (hand-run)

Two scripts that measure how accessible MathMaster's screens are, with synthetic
users and data only. They start their own local servers, refuse every request
that is not to localhost, and stop the servers when they end. Neither is a CI
check: each reports what it finds and exits 0.

```
node tests/browser/accessibility/sweep.mjs                   # every screen, about 45 minutes
node tests/browser/accessibility/sweep.mjs --core            # the main screens only
node tests/browser/accessibility/sweep.mjs --only=sign-in,teacher-new-home
node tests/browser/accessibility/sweep.mjs --group=student   # or teacher-classic, teacher-new
node tests/browser/accessibility/keyboardAndReaderChecks.mjs # keyboard tasks and what a screen reader is given
```

Both write into `tests/browser/artifacts/accessibility-sweep/` (git-ignored), or
the folder `--out=<folder>` names:

| File | What it is |
| --- | --- |
| `findings.json` | every finding of every scene, at each size and theme |
| `report.md` | the same, to read: by rule, by WCAG criterion, by screen |
| `keyboard-reader-checks.json` / `.md` | the keyboard and screen-reader checks, each with what was done and what happened |

To compare two runs (before and after a fix):

```
node tests/browser/accessibility/report.mjs --compare before/findings.json after/findings.json
```

What it opens is in `scenes.mjs` (the certification's own scenes are reused, so
the two cannot drift), and what it cannot open is `NOT_COVERED` there, printed
at the end of every report.

Chromium and Playwright are the preinstalled ones (`PLAYWRIGHT_MODULE` and
`CHROMIUM_PATH` override them, as for every driver here). Servers that are
already running can be named with `TEACHER_HARNESS_ORIGIN` and `AUDIT_ORIGIN`.

The CI ratchet is a different thing: `npm run certify:accessibility`
(`tests/browser/accessibilityCertification.mjs`) holds the certified screens at
their baseline on every pull request. This sweep is wider (both themes, the
sign-in screen, the new teacher view, every question type) and holds nothing.
