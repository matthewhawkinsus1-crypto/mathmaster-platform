# Terminal prompt: count names left on finished Live Challenge matches (look only)

For after the release. Paste everything in the box into a terminal session in a clone of the repository.

```
Run a LOOK ONLY count on the real project. It reads and writes nothing to the database.
Rules: never add --execute, --plan, --operator or --out. Do not change, commit or push anything
in the repository. Print no name, id or key. If any step fails, stop and tell me the message.

1. Make a throwaway copy of the live commit and add the tool's two files to it:
     git fetch origin main claude/lane-review-restore-deletion
     git worktree add --detach ../match-look 7205e19b49f0
     git show 50ae0d370:slice-patches/restore-deletion-set/0002-A-repair-for-names-an-earlier-deletion-left-on-finis.patch > ../match-look.patch
     sha256sum ../match-look.patch
   It must be def17e1e65ea17f1d7c4453949089abcbfa172c8f1cfc2ae2e7ae4d6a57f9db7. Otherwise stop.
     cd ../match-look
     git apply --include='scripts/lib/matchRecognitionRepair.mjs' --include='scripts/repair-match-recognitions.mjs' ../match-look.patch
     git status --short        (exactly those two new files)
     npm ci && npm ci --prefix functions

2. No emulator variable may be set (env | grep EMULATOR_HOST prints nothing). Sign in with
   my own Google account if needed: gcloud auth application-default login

3. Ask me for the project id and the district id, then run:
     node scripts/repair-match-recognitions.mjs --project <project-id> --confirm-project <project-id> --district <district-id> --assume-current-district
   The first line must say "Backend: the LIVE project <project-id>".

4. Show me the output exactly, with what each line means.

STOP there. Do not run anything with --execute, even though the output suggests it.
Then remove ../match-look and ../match-look.patch.
```

## What each line means

| Line | Meaning |
|---|---|
| `N name(s) of deleted students on A match result(s) and B room(s).` | Names still shown for players who have been deleted. A match is stored twice (result and room), so one student in one match usually counts 2. `0` means nothing to repair. |
| `... hold such a name and have no district stamp` | Only without `--assume-current-district`. Older records carry no district label. |
| `... have no result standings to judge by` | The tool cannot tell whether anyone on them was deleted. It leaves them. |
| `... of another district` | Left alone. |
| `LOOKED ONLY. Nothing was written.` | This must be the last message. The `--execute` text after it is for a later, separate decision. |
| `Stopped: --assume-current-district: ... other district(s) have records` | A second district record exists (a test or demo district counts). Run once more without that flag; the "no district stamp" line then gives the older records' count. |

Numbers only: the tool never prints a name. When the set is on `main`, run it from the release instead and skip step 1.
