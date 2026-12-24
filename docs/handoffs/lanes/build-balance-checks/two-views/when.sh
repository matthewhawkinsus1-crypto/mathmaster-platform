S=/tmp/claude-0/s/915640444664/scratchpad; while true; do n=0; for i in $(python3 - <<'Q'
import json;S='/tmp/claude-0/s/915640444664/scratchpad'
later=set(json.load(open(S+'/run/teacher-ids.json')));print(*[j['id'] for j in json.load(open(S+'/run/jobs.json')) if j['state']=='cut' and j['id'] not in later])
Q
); do [ -f $S/run/out/cut/$i/result.json ] || n=$((n+1)); done; [ $n = 0 ] && break; pgrep -f "[p]ool.py" >/dev/null || break; sleep 20; done
date -u; rm -rf $S/run/out/base/two-views; bash $S/run/job.sh base two-views; cat $S/run/out/base/two-views/result.json; cat $S/run/out/base/two-views/*.log | tail -80
