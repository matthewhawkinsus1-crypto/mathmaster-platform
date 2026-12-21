#!/usr/bin/env python3
"""Resolve a merge of main into a branch after a switch-ledger filing (e.g. #868).

The filing moves main's rows of live ledger files (docs/plans/switch-ledger/<source>.json) into
docs/plans/switch-ledger/on-main/pr<N>.json and deletes the live file. A branch that added rows to the same
file then meets a modify/delete conflict. The convention: the live file covers only what is not yet on main.

Run from the repository root, in the middle of the merge (after `git merge` stops on conflicts):

    python3 slice-patches/runner/resolve-filed-ledger-conflicts.py

For each conflicted live ledger file that main deleted and the branch (HEAD) kept, it writes the branch's rows
that are NOT filed in on-main/ for that source file, each row byte for byte as the branch has it, and stages
the file (or removes it if no row is left). A row the branch has that IS filed must equal the filed copy
exactly, or it stops with an error and changes nothing more. Any other conflict (a source file, a ledger file
both sides changed, notes/) is left as it is and named at the end, for a person to resolve. Then run
`npm run ledger:switches`, lint and `npm run test:platform` before committing.
"""
import glob
import json
import os
import subprocess
import sys

PREFIX = 'docs/plans/switch-ledger/'


def git(*args):
    return subprocess.check_output(['git', *args]).decode()


# The conflicted paths with their two-letter status: UD = we (HEAD) modified, they (main) deleted.
status = {}
for line in git('status', '--porcelain=v1').splitlines():
    code, path = line[:2], line[3:]
    if 'U' in code or code in ('AA', 'DD'):
        status[path] = code

filed = {}
for p in glob.glob(PREFIX + 'on-main/*.json'):
    data = json.load(open(p))
    files = data.get('files') if isinstance(data, dict) else None
    if not isinstance(files, dict):
        continue
    for source, rows in files.items():
        for row in rows:
            filed.setdefault(source, {})[row['key']] = (os.path.basename(p), row)

left = []
for path, code in sorted(status.items()):
    live = path.startswith(PREFIX) and path.endswith('.json') and not path.startswith((PREFIX + 'on-main/', PREFIX + 'notes/'))
    if not live or code != 'UD':
        left.append(f'{code} {path}')
        continue
    source = path[len(PREFIX):-len('.json')]
    lines = [l.strip().rstrip(',') for l in git('show', f'HEAD:{path}').splitlines() if l.strip().startswith('{')]
    keep, dropped = [], []
    for line in lines:
        row = json.loads(line)
        if row['key'] in filed.get(source, {}):
            where, filed_row = filed[source][row['key']]
            if filed_row != row:
                sys.exit(f'STOP: {path} row {row["key"]} differs from its copy in on-main/{where}; resolve it by hand.')
            dropped.append(f'{row["key"]} (filed in {where})')
        else:
            keep.append(line)
    if keep:
        with open(path, 'w') as out:
            out.write('[\n' + ',\n'.join(keep) + '\n]\n')
        subprocess.check_call(['git', 'add', path])
    else:
        subprocess.check_call(['git', 'rm', '-q', path])
    print(f'{path}: keeps {len(keep)} of the branch\'s rows' + (f'; not repeated, already on main: {", ".join(dropped)}' if dropped else ''))

if left:
    print('\nLeft for a person (not a live ledger file the filing deleted):\n  ' + '\n  '.join(left))
    sys.exit(1)
print('\nEvery conflict resolved. Now: npm run ledger:switches, lint, npm run test:platform; then commit the merge.')
