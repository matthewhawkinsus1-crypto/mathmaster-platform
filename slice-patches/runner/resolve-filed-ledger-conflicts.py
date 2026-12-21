# Resolve the filing's modify/delete conflicts: each live src/<file>.json keeps the branch's (HEAD's) rows that
# are not already filed in on-main/ for that source file; a filed row must equal the branch's copy byte for byte.
import json, subprocess, sys, glob, os
conflicts = subprocess.check_output(['git', 'diff', '--name-only', '--diff-filter=U']).decode().split()
filed = {}
for p in glob.glob('docs/plans/switch-ledger/on-main/*.json'):
    d = json.load(open(p))
    for src, rows in (d.get('files') or {}).items():
        for r in rows: filed.setdefault(src, {})[r['key']] = (os.path.basename(p), r)
for p in conflicts:
    assert p.startswith('docs/plans/switch-ledger/src/'), p
    src = p[len('docs/plans/switch-ledger/'):].removesuffix('.json')
    lines = [l.strip().rstrip(',') for l in subprocess.check_output(['git', 'show', f'HEAD:{p}']).decode().splitlines() if l.strip().startswith('{')]
    keep, moved = [], []
    for l in lines:
        r = json.loads(l)
        if r['key'] in filed.get(src, {}):
            where, fr = filed[src][r['key']]
            assert fr == r, f'{p} {r["key"]}: the branch row differs from {where}'
            moved.append((r['key'], where))
        else: keep.append(l)
    if keep:
        open(p, 'w').write('[\n' + ',\n'.join(keep) + '\n]\n'); subprocess.check_call(['git', 'add', p])
    else:
        subprocess.check_call(['git', 'rm', '-q', p])
    print(p, 'keeps', len(keep), 'branch rows; already filed:', moved)
