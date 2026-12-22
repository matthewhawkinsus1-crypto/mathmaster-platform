# Display faults in every student-facing string of every draw.
import json,re,sys,collections
sys.path.insert(0,'scratch/review-content-quality')
PAT={'template':r'\{\{|\}\}|undefined|NaN|\[object','1x':r'(?<![\d.\w/^{(⁰¹²³⁴-⁹])1[a-z](?![a-z])(?!\w)','+ -':r'\+ ?[-−] ?\d|[-−] [-−] ?\d','x^1':r'\^\{? ?1 ?\}?(?![\d/.)])','over 1':r'(?<![\d.])\d+/1(?![\d.])','minus 0':r'[-−]0(?![.\d])','0 term':r'[+−-] 0(?![.\d])|(?<![\d.])0x','double word':r'\b(\w+) \1\b','caret':r'\w\^\d','raw latex':r'\\[a-z]+','space punct':r' [,.;](?=\s|$)','sqrt1':r'√1(?!\d)|√\(1\)','th':r'\b\d*[23]th\b|(?<!1)1th\b'}
hits=collections.defaultdict(dict)
def walk(v,p):
    if isinstance(v,str): yield p,v
    elif isinstance(v,list):
        for x in v: yield from walk(x,p)
    elif isinstance(v,dict):
        for k,x in v.items():
            if k in('match','ariaLabel','id','familyId','from','answer','accepted','acceptedAnswers','followThrough','correct','tolerance','equation'): continue
            yield from walk(x,p+'.'+k)
for l in open(sys.argv[1]):
    d=json.loads(l);q=d['q']
    for k in('prompt','answerFields','hints','solutionReview','guidedNotes','scaffold','misconceptions','directionSteps','items','categories'):
        for p,t in walk(q.get(k),k):
            plain=re.sub(r'\$[^$]*\$',' ',t)
            for n,r in PAT.items():
                s=plain if n in('raw latex','caret','x^1','space punct','double word') else t
                m=re.search(r,s)
                if m: 
                    e=hits[n].setdefault((d['lesson'],d['id'],p),[0,d['seat'],s[max(0,m.start()-40):m.end()+40]]); e[0]+=1
for n,h in hits.items():
    print('##',n,len(h)); 
    for k,v in list(h.items())[:26 if n!='caret' else 8]: print('  ',k,v)
