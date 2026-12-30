"""Compares every bank and draft file two commits differ in, family by family. Reads git only; uses no other tool of the hint lanes.
   python3 only-hints-moved.py <base commit> <commit with patches 1 to 4> [<commit with patch 5>]
"""
import json, subprocess, sys
def git(*a): return subprocess.run(('git',) + a, check=True, capture_output=True, text=True).stdout
def compare(old, new, allowed):
    files = [f for f in git('diff', '--no-renames', '--name-only', old, new, '--', 'seed', 'functions', 'drafts', 'src', 'scripts').split('\n') if f]
    seen = {}
    for f in files:
        a, b = (json.loads(git('show', f'{c}:{f}')) for c in (old, new))
        A, B = a.pop('documents'), b.pop('documents')
        assert a == b and [d['id'] for d in A] == [d['id'] for d in B], f'{f}: more than its families changed'
        for x, y in zip(A, B):
            if x == y: continue
            moved = {k for k in set(x) | set(y) if x.get(k) != y.get(k)}
            assert moved == allowed, f'{f} {x["id"]}: {moved}'
            assert y['familyVersion'] == x['familyVersion'] + 1, x['id']
            if allowed >= {'prompt'}: assert y['prompt'] == x['prompt'].replace('\\hline ', ''), x['id']
            now = {k: y[k] for k in allowed}
            assert seen.setdefault(y['id'], now) == now, f'{y["id"]}: the files disagree'
    print(f'{len(files)} files, {len(seen)} families: only {" and ".join(sorted(allowed))} moved, each version by one, every copy the same')
compare(sys.argv[1], sys.argv[2], {'supportHints', 'familyVersion'})
if len(sys.argv) > 3: compare(sys.argv[2], sys.argv[3], {'prompt', 'familyVersion'})
