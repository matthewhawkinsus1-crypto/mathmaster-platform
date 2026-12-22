# District DOL 2 secure test: every stored version's key worked again from its own figure or table.
import json,re,collections,numpy as np
c=collections.Counter();bad=[]
n=lambda s:sorted(float(x) for x in str(s).strip('{} ').split(',')); eq=lambda a,b,t=1e-4:len(a)==len(b) and all(abs(x-y)<t for x,y in zip(a,b))
def lab(v,i):
    f=next(f for f in v['responseFields'] if f['id']==i); return next((str(o.get('label')) for o in f.get('choices') or [] if str(o.get('id'))==str(f['expected'])),str(f['expected']))
for q in json.load(open('functions/seeds/secureAssessments/algebra1_district_dol2.json'))['documents']:
    k=q['familyId'][-3:]
    for i,v in enumerate([q]+(q.get('variants') or [])):
        v={**q,**v}; E={f['id']:f['expected'] for f in v['responseFields']}; s=v.get('stimulus') or {}; g=s.get('graph') or {}; P=v['prompt']; T=[[float(str(z).replace('$','').replace(',','')) for z in r['cells']] for r in (s.get('table') or {}).get('rows',[])]
        ok=True; vis=True
        if g.get('lines'):
            a,b=g['lines'][0]['points'][:2]; m=(b['y']-a['y'])/(b['x']-a['x']); y0=a['y']-m*a['x']
        if k=='q01': ok=lab(v,'association')=='Yes' and lab(v,'causation')=='No'
        elif k=='q02':
            t=[float(x) for x in s['expressions'][0].replace('−','-').split(',')]; ok=all(abs(E['coefficient']*(j+1)+E['constant']-z)<1e-9 for j,z in enumerate(t))
        elif k=='q03': x=-y0/m; ok=eq([float(z) for z in re.findall(r'-?[\d.]+',E['xIntercept'])],[x,0]) and eq([float(z) for z in re.findall(r'-?[\d.]+',E['yIntercept'])],[0,y0]); vis=abs(x)<=g['xMax'] and g['yMin']<=y0<=g['yMax']
        elif k=='q04': ok=abs(E['yIntercept']-y0)<1e-4; vis=g['yMin']<=y0<=g['yMax']
        elif k=='q08': ok=abs(E['zero']+y0/m)<1e-4; vis=g['xMin']<=-y0/m<=g['xMax']
        elif k=='q05': a,d=[float(z) for z in re.search(r'a₁ = (-?[\d.]+) and aₙ = aₙ₋₁ [+−-]',P).groups()]+[0] if False else (float(re.search(r'a₁ = ([−-]?[\d.]+)',P)[1].replace('−','-')),float(re.sub(r'\s','',re.search(r'aₙ₋₁ ([+−-] ?[\d.]+)',P)[1]).replace('−','-'))); ok=eq([E['a2'],E['a3'],E['a4']],[a+d,a+2*d,a+3*d])
        elif k=='q06':
            p,f=[float(z) for z in re.findall(r'\$([\d.]+)',P)[:2]]; lo,hi=map(int,re.search(r'(\d+) through (\d+)',P).groups()); ok=eq(n(E['range']),[p*j+f for j in range(lo,hi+1)]) and eq([r[1] for r in T],[p*j+f for j in range(lo,hi+1)])
        elif k=='q07':
            ys=[p['y'] for x in g.get('curves',[])+g.get('lines',[]) for p in x['points']]; ok=lab(v,'variable')=='y' and eq([E['lower'],E['upper']],[min(ys),max(ys)]) and lab(v,'leftComparison')==lab(v,'rightComparison')=='≤'
        elif k=='q09': r=float(re.search(r'\$([\d.]+) per',P)[1]); h=[float(z) for z in re.search(r'durations?: ([\d, .]+)\.',P)[1].split(',')]; ok=eq(n(E['domain']),h) and eq(n(E['range']),[r*z for z in h])
        elif k=='q10':
            pt=g['curves'][0]['points']; f=np.polyfit([p['x'] for p in pt],[p['y'] for p in pt],2); z=sorted(np.roots(f).real); ok=eq(n(E['zeros']),z,1e-3); vis=all(g['xMin']<=t<=g['xMax'] for t in z)
        elif k=='q11': pt=g['curves'][0]['points']; f=np.polyfit([p['x'] for p in pt],[p['y'] for p in pt],2); ok=lab(v,'variable')=='x' and abs(E['value']+f[1]/2/f[0])<1e-2
        elif k=='q12':
            conf=[]
            for p in s['panels']:
                L=p['title'][-1]; pts=[(z['x'],z['y']) for z in p['graph']['points']] if p['kind']=='graph' and p['graph'].get('points') else [tuple(r['cells']) for r in (p.get('table') or {}).get('rows',[])]
                if not pts: pts=[tuple(map(float,z)) for z in re.findall(r'\((-?\d+), ?(-?\d+)\)',json.dumps(p))]
                d=collections.defaultdict(set); [d[x].add(y) for x,y in pts]; cf=[x for x in d if len(d[x])>1]; conf+=cf
                if not pts: ok=None; break
                ok=ok and (lab(v,L)=='Function')==(not cf)
            ok=ok and float(E['conflictInput']) in [float(x) for x in conf]; 
            if ok and len(conf)>1: c['q12 more than one conflict']+=1
        elif k=='q13':
            f=np.polyfit([r[0] for r in T],[r[1] for r in T],1); xs=[float(z) for z in re.findall(r'\$(\d+(?:\.\d+)?)',P)]; z=[np.polyval(f,x) for x in xs]; ok=eq([E['prediction1'],E['prediction2']],[round(t) for t in z],.51); c['q13 near half']+=any(abs(t%1-.5)<.02 for t in z)
        c[k+(' ok' if ok else ' BAD')]+=1; c[k+' off the graph']+=not vis
        if not ok or not vis: bad.append((k,i,P[:200],E))
print({a:b for a,b in c.items() if b}); [print(b) for b in bad[:12]]
