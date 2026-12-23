# every emulator suite of CI's full-platform-suite.yml, one at a time, sealed. allemu.sh <tree> <out>
S=/tmp/claude-0/s/915640444664/scratchpad; mkdir -p $2; cd $S/$1; : > $2/rc
for s in $(python3 -c "
import yaml,re
d=yaml.safe_load(open('.github/workflows/full-platform-suite.yml'));seen=[]
for j in d['jobs'].values():
  for s in j.get('steps',[]):
    for m in re.findall(r'npm run ([\w:-]+)',str(s.get('run',''))):
      if (':emulator' in m or m in('test:rules','test:challenge-finish','test:secure-exam-auto-finalize')) and m not in seen: seen.append(m)
print(' '.join(seen))"); do bash $S/run/sealed-run.sh $1 npm run $s > $2/$(echo $s | tr : _).log 2>&1; echo "$? $s $(grep -hE '^# (tests|pass|fail)' $2/$(echo $s | tr : _).log | tr '\n' ' ')" >> $2/rc; done; echo end >> $2/rc
