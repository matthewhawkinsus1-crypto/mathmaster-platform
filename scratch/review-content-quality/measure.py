# Flesch-Kincaid grade and word count over every distinct help text. A math run counts as one word of one syllable.
import json,re,sys,glob,os,collections
dump,texts=sys.argv[1:3]
rows=[(r['lesson'],r['id'],('built-in ' if r['source'] in('family','generic','built','platform','tool') else 'written ')+r['kind'],r['text']) for r in json.load(open(texts)) if r['kind']!='hiddenHint']
for f in sorted(glob.glob(dump+'/*.json')):
    n=os.path.basename(f)[:-5]
    for it in json.load(open(f)):
        q=it['question'];i=it['questionId'];sr=q.get('solutionReview') or {}
        for s in sr.get('reasoning') or []:
            if isinstance(s,str): rows.append((n,i,'worked solution step',s))
        if sr.get('commonError'): rows.append((n,i,'common mistake',sr['commonError']))
        for m in q.get('misconceptions') or []: rows.append((n,i,'feedback after a miss',m.get('message') or ''))
        for a in q.get('answerFields') or []:
            for v in (a.get('optionRationales') or {}).values() if isinstance(a.get('optionRationales'),dict) else []: rows.append((n,i,'answer-choice feedback',v))
MATH=re.compile(r'\$[^$]*\$')
def words(t):
    t=MATH.sub(' M ',t)
    out=[]
    for w in re.split(r'\s+',t):
        a=re.sub(r"[^A-Za-z’'\-]",'',w).strip("-’'")
        if re.search(r'[0-9=+*/^√∛²³≤≥<>|·×−∞]',w) or (len(a)<=1 and a not in('a','I','A')): 
            if out and out[-1]=='#': continue
            if re.search(r'\w|[=<>≤≥]',w): out.append('#')
        elif a: out.append(a)
    return out
def syl(w):
    if w=='#': return 1
    n=0
    for p in w.split('-'):
        p=p.lower().replace('’','').replace("'",''); k=len(re.findall(r'[aeiouy]+',p))
        if p.endswith('e') and not p.endswith(('le','ee')) and k>1: k-=1
        if p.endswith('ed') and not p.endswith(('ted','ded')) and k>1: k-=1
        n+=max(1,k)
    return n
seen={};res=[]
for l,i,k,t in rows:
    if not t or t in seen: continue
    seen[t]=1; w=words(t); s=max(1,len([x for x in re.split(r'[.!?;:](?:\s|$)',MATH.sub('M',t)) if re.search('[A-Za-z0-9]',x)]))
    res.append(dict(lesson=l,id=i,kind=k,text=t,words=len(w),sent=s,plain=len([x for x in w if x!='#']),fk=round(.39*len(w)/s+11.8*sum(map(syl,w))/max(1,len(w))-15.59,1)))
json.dump(res,open(sys.argv[3],'w'),ensure_ascii=False)
print(len(res),'distinct texts')
by=collections.defaultdict(list)
for r in res: by[r['kind']].append(r)
for k,v in by.items():
    a=sorted(x['words'] for x in v); print(f"{k:26} n={len(v):5} median words {a[len(a)//2]:3}  90th {a[int(len(a)*.9)]:3}  max {a[-1]}")
print('\nLONGEST'); [print(r['words'],r['fk'],r['lesson'],r['id'],r['kind'],'|',r['text']) for r in sorted(res,key=lambda r:-r['words'])[:16]]
print('\nHIGHEST GRADE (at least 12 plain words)'); [print(r['fk'],r['words'],r['lesson'],r['id'],r['kind'],'|',r['text']) for r in sorted([r for r in res if r['plain']>=12],key=lambda r:-r['fk'])[:24]]
