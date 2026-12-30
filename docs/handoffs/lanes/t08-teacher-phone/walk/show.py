import json,sys
for f in sys.argv[1:]:
  for l in open(f):
    if not l.startswith('{'): print(l[:200]); continue
    r=json.loads(l)
    if 'error' in r: print('ERR',r['view'],r['screen'],r['error']); continue
    print(f"{r['view']} {r['screen']:30} scr {r['screens']:5} side {r['sideways']} at {r.get('scrolledTo')} w {r['contentWidth']} ctl {r['controls']} <32 {r['small']} <44 {r['under44']} past {r['past']} cut {r['cut']} tiny {r['tinyText']} small {r['smallNames'][:3]}")
    for s in r['slides']: print('     slide',s['what'][:40],s['shows'],'/',s['of'],'colsOff',s['colsOff'],'ctlOff',s['controlsOff'][:3])
