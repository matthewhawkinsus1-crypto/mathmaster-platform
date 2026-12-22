# Seeded sample of explanations: 4 per lesson (one hint, one note/tip or worked step, one feedback/common mistake, one free pick), duplicates across lessons skipped.
import json,glob,os,random,sys
src,out=sys.argv[1:3]; rng=random.Random(20261222); seen=set(); n=0; o={}
for f in sorted(glob.glob(src+'/*.json')):
    pools={'hint':[],'explain':[],'mistake':[]}
    for it in json.load(open(f)):
        q=it['question'];i=it['questionId']
        def add(p,k,t):
            if isinstance(t,str) and len(t.split())>=4 and t not in seen: pools[p].append((i,k,t))
        for k,h in enumerate(q.get('hints') or []): add('hint',f'hint {k+1}',h if isinstance(h,str) else h.get('text'))
        for s in ((q.get('guidedNotes') or {}).get('steps') or []): add('explain','note',s.get('instruction'))
        sr=q.get('solutionReview') or {}
        for k,s in enumerate(sr.get('reasoning') or []): add('explain',f'solution step {k+1}',s if isinstance(s,str) else None)
        add('mistake','common mistake',sr.get('commonError'))
        for a in q.get('answerFields') or []:
            for o_,r in (a.get('optionRationales') or {}).items() if isinstance(a.get('optionRationales'),dict) else []: add('mistake',f"option feedback for \"{o_}\" in {a['id']}",r)
        for m in q.get('misconceptions') or []: add('mistake','feedback',m.get('message'))
    L=[]
    pick=lambda p: pools[p] and L.append(rng.choice([x for x in pools[p] if x[2] not in [y[2] for y in L]] or pools[p]))
    pick('hint');pick('explain');pick('mistake');
    while len(L)<4 and any(x[2] not in [y[2] for y in L] for p in pools for x in pools[p]):
        p=rng.choice([p for p in pools if any(x[2] not in [y[2] for y in L] for x in pools[p])]); L.append(rng.choice([x for x in pools[p] if x[2] not in [y[2] for y in L]]))
    L=[x for i,x in enumerate(L) if x[2] not in [y[2] for y in L[:i]]]
    for x in L: seen.add(x[2])
    o[os.path.basename(f)[:-5]]=L;n+=len(L)
json.dump(o,open(out,'w'),ensure_ascii=False,indent=1);print(n)
