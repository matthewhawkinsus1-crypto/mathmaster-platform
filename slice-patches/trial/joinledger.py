"""Three-way join of a clashing ledger list, by key: ours, plus what theirs added or changed, less what theirs removed."""
import json, subprocess, sys
run = lambda *a: subprocess.run(['git', *a], capture_output=True, text=True)
def rows(stage, path):
    r = run('show', f':{stage}:{path}')
    return {e['key']: e for e in json.loads(r.stdout)} if r.returncode == 0 else {}
bad = run('diff', '--name-only', '--diff-filter=U').stdout.split()
other = [p for p in bad if not (p.startswith('docs/plans/switch-ledger/') and p.endswith('.json'))]
if other: sys.exit('not a ledger list: ' + ' '.join(other))
for path in bad:
    base, ours, theirs = (rows(n, path) for n in (1, 2, 3))
    out = {k: v for k, v in ours.items() if not (k in base and k not in theirs)}
    for k, v in theirs.items():
        if k not in base: out.setdefault(k, v)
        elif v != base[k] and k in ours:
            if ours[k] != base[k] and ours[k] != v: sys.exit(f'both changed {k} in {path}')
            out[k] = v
    open(path, 'w').write('[\n' + ',\n'.join(json.dumps(out[k], ensure_ascii=False, separators=(',', ':')) for k in sorted(out)) + '\n]\n')
    subprocess.run(['git', 'add', path], check=True)
