import json,glob,sys,re
C,k=sys.argv[1:]; n=0; hit=[]
def sh(m,d):
    h,mi=map(int,re.match(r'(\d+):(\d\d)',m).groups()); t=h*60+mi+d; return f"{t//60%24:0{len(m.split(':')[0])}d}:{t%60:02d}"+m[len(re.match(r'\d+:\d\d',m)[0]):]
for f in sorted(glob.glob(C+'/chromium/1366x768/steps*.json')):
  rows=json.load(open(f))
  for r in rows:
    L=(r.get('layout') or {}).get('controls') or []
    if k in('names','names+2','ampm'):
      for x in L:
        m=re.search(r'\d{1,2}:\d\d( [AP]M)?',x[0])
        if m:
          new='3:07 AM' if k=='names' else sh(m[0],2) if k=='names+2' else m[0].replace('AM','#').replace('PM','AM').replace('#','PM')
          if new!=m[0]: x[0]=x[0].replace(m[0],new); n+=1; hit.append(r['part']+'/'+r['step'])
    if k=='steps' and r.get('saw'):
      s=json.dumps(r['saw']); t=re.sub(r'\d\d:\d\d','03:07',s)
      if s!=t: r['saw']=json.loads(t); n+=1; hit.append(r['part']+'/'+r['step'])
    if k=='pdf' and isinstance(r.get('saw'),dict) and r['saw'].get('bytes'): r['saw']['bytes']=40; n+=1; hit.append(r['part']+'/'+r['step'])
  json.dump(rows,open(f.replace('/chromium/','/firefox/'),'w'))
print('PLANTED',k,n,'in steps',len(set(hit)))
