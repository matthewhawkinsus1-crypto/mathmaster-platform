# union-ledger.py <file>...: for a conflicted switch-ledger record, keep both sides' entries: both sides' entries, exact duplicates dropped, written as the ledger tool's formatRecordFile writes (sorted by key, one entry per line: scripts/lib/switchLedgerRecords.mjs:57).
import json,subprocess,sys
for f in sys.argv[1:]:
    get=lambda stage: json.loads(subprocess.run(['git','show',f':{stage}:{f}'],capture_output=True,text=True,check=True).stdout)
    ours,theirs=get(2),get(3)
    keys={e['key'] for e in ours}
    clash=[e['key'] for e in theirs if e['key'] in keys and e not in ours]
    out=sorted(ours+[e for e in theirs if e not in ours],key=lambda e:e['key'])
    line=lambda e: json.dumps({'key':e['key'],'at':e['at'],'box':e.get('box'),'what':e['what']},separators=(',',':'),ensure_ascii=False)
    open(f,'w').write('[\n'+',\n'.join(line(e) for e in out)+'\n]\n')
    print(f, 'ours',len(ours),'theirs',len(theirs),'kept',len(out),'same key, different entry:',clash)
