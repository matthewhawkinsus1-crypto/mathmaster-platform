# recut.sh <main> [extra patch folded into 3]: cuts 1 to 4 on a main in $S/base, joining ledger records by key; stops at any other conflict
set -euo pipefail; S=/tmp/claude-0/s/915640444664/scratchpad; D=/home/user/mathmaster-platform/slice-patches/wip/held-for-the-integrator; N=$1; X=${2:-}
cd $S/base; git reset -q --hard; git checkout -q --detach $N
for n in 1-SWITCH-AND-ARITHMETIC 2-GRADING 3-TOOL 4-CI; do
  if git apply --check --index $D/BALANCE-$n.patch 2>/dev/null; then git apply --index $D/BALANCE-$n.patch; echo "$n: same bytes"
  else git apply -3 --index $D/BALANCE-$n.patch >/dev/null 2>&1 || true
    python3 - <<'P'
import subprocess,re
for f in subprocess.check_output(['git','diff','--name-only','--diff-filter=U'],text=True).split():
  if not f.startswith('docs/plans/switch-ledger/') or not f.endswith('.json'): raise SystemExit(f'CONFLICT by hand: {f}')
  L={}
  for l in open(f):
    m=re.match(r'\{"key":"(\w+)"',l)
    if m: L[m[1]]=l.rstrip('\n').rstrip(',')
  open(f,'w').write('[\n'+',\n'.join(L[k] for k in sorted(L))+'\n]\n'); print('  joined',f)
P
    git add -A; echo "$n: re-placed"; fi
  [ $n = 3-TOOL ] && [ -n "$X" ] && { git apply --index $X; echo "  with $X"; }
  git commit -qm "The Balance, $n"
  if ! node scripts/switch-ledger.mjs --base HEAD~1 >/dev/null 2>&1; then
    node scripts/switch-ledger.mjs --base HEAD~1 --write-pending --prune >/dev/null 2>&1 || true
    python3 - <<'P'
import json,subprocess,re
for f in subprocess.check_output(['git','diff','--name-only'],text=True).split():
  old=json.loads(subprocess.check_output(['git','show','HEAD:'+f],text=True)); new=open(f).read()
  mine=[o['what'] for o in old if 'BALANCE_THAT_BREAKS' in o['what']]
  new=re.sub(r'"box":null,"what":"NEEDS A BOX[^\n]*"\}',lambda m:'"box":"b","what":'+json.dumps(mine[0],ensure_ascii=False)+'}',new); json.loads(new); open(f,'w').write(new); print('  recorded',f)
P
    git add -A; C=$(git commit-tree $(git write-tree) -p HEAD~1 -m "The Balance, $n"); git reset -q --hard $C; fi
  node scripts/switch-ledger.mjs --base HEAD~1 >/dev/null; node --test tests/platform/switchLedger.test.mjs >/dev/null
  echo "  tree $(git rev-parse HEAD^{tree}) ledger 0, switchLedger.test 0"
done
git diff --quiet HEAD; git rev-parse HEAD > $S/new.commit
