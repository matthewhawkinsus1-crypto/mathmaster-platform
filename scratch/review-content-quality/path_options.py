# Path banks, every draw: two options with the same value; a key that is not one option; a "Which/What" value that disagrees with the stated answer.
import json,re,sys,random,collections
sys.path.insert(0,'scratch/review-content-quality')
from mathread import *
REL=re.compile(r'\\leq?(?![a-z])|\\geq?(?![a-z])|<=|>=|≤|≥|<|>|=|\\lt|\\gt'); N={'\\le':'<=','\\leq':'<=','\\ge':'>=','\\geq':'>=','≤':'<=','≥':'>=','\\lt':'<','\\gt':'>'}; FL={'<':'>','>':'<','<=':'>=','>=':'<=','=':'='}
def lin(e,vs):
    z={v:0. for v in vs}; b=ev(e,z); co=[ev(e,{**z,v:1.})-b for v in vs]; r={v:random.uniform(-2,2) for v in vs}
    if abs(ev(e,r)-b-sum(a*r[v] for a,v in zip(co,vs)))>1e-7: raise Bad('nl')
    return co,b
def sig(o):
    try:
        o=o.strip(); unit=''
        t=re.sub(r'\\\$|\\%|%','',o) ; t=re.sub(r'(?<=\d)\{,\}(?=\d)','',t)
        m=re.fullmatch(r'\$([^$]*)\$\s*([A-Za-z .%²³]*)',t)
        if m: t,unit=m.group(1),m.group(2)
        elif '$' in t: return None
        if '\\text' in t or '\\{' in t or '(' == t.strip()[:1] and ',' in t: return ('raw',t.replace(' ',''),unit)
        if '%' in o: unit+='%'
        vs=letters(REL.sub('+',t)); 
        r=REL.findall(t)
        if len(r)==1:
            a,b=REL.split(t); L,k=lin(f'({a})-({b})',vs); n=next(x for x in L if abs(x)>1e-9); rel=N.get(r[0],r[0]); return ('rel',tuple(vs),FL[rel] if n<0 else rel,tuple(round(x/n,7) for x in L+[k]),unit)
        if r: return None
        q=random.Random(4); return ('ex',tuple(round(complex(ev(t,{v:q.uniform(1.2,3) for v in vs})).real,7) for _ in range(2)),unit)
    except Exception: return None
c=collections.Counter(); H=collections.OrderedDict()
for l in open(sys.argv[1]):
    d=json.loads(l);q=d['q']
    for f in q.get('responseFields') or []:
        ch=f.get('choices') or (q.get('choices') if str(f.get('inputProfile')).lower()=='choice' else None)
        if not ch: continue
        c['choice boxes']+=1; lab=[str(x.get('label') or x.get('text') or '') for x in ch]; ids=[str(x.get('id',x.get('value',i))) for i,x in enumerate(ch)]
        if ids.count(str(f.get('expected')))!=1: H.setdefault((d['lesson'],d['id'],'KEY'),[0,d['variant'],d['seat'],f.get('expected'),ids])[0]+=1; continue
        key=lab[ids.index(str(f['expected']))]; g=collections.defaultdict(list)
        for x in lab:
            s=sig(x) or ('t',x.strip()); g[s].append(x); c['read' if s[0]!='t' else 'text']+=1
        for s,v in g.items():
            if len(v)>1: k='KEY HAS A TWIN' if key in v else 'two equal wrong options'; H.setdefault((d['lesson'],d['id'],k),[0,d['variant'],d['seat'],v,'key '+key,q['prompt'][:230]])[0]+=1; c[k]+=1
print(dict(c)); [print(k,v) for k,v in sorted(H.items(),key=lambda x:x[0][2])]
