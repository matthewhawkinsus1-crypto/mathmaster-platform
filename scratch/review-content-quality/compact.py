# Read only. JSON dump -> compact readable text, noise keys dropped, a question already seen in another lesson referenced once.
import json,glob,sys,os,hashlib
src,out=sys.argv[1],sys.argv[2]
os.makedirs(out,exist_ok=True)
NOISE=set('''sectionTitle questionWeightBasis questionWeight sectionId familyId activityRole familyVersion workflowProvenance dok difficultyBand
studentActions questionId type ccmrFamilyRole assessedConstruct questionSetId sectionRole variantPolicy masteryKey evidenceTag evidenceTags calculatorPolicy
ccmrAuthenticLanguage ccmrSource assessmentItemFormat constructionPolicy requiredCards validSchemes recipe assessmentContext'''.split())
DROP=set()
def show(v,ind,lines,key):
    pad='  '*ind
    if isinstance(v,dict):
        v={k:x for k,x in v.items() if k not in NOISE and k not in DROP}
        flat=json.dumps(v,ensure_ascii=False)
        if len(flat)<260: lines.append(f'{pad}{key}: {flat}'); return
        lines.append(f'{pad}{key}:')
        for k,x in v.items():
            if k in NOISE: continue
            show(x,ind+1,lines,k)
    elif isinstance(v,list):
        flat=json.dumps(v,ensure_ascii=False)
        if len(flat)<260: lines.append(f'{pad}{key}: {flat}'); return
        lines.append(f'{pad}{key}:')
        for i,x in enumerate(v): show(x,ind+1,lines,f'[{i}]')
    else: lines.append(f'{pad}{key}: {v}')
DROP={'inputContract','requiredSymbols','inputProfile','answerFormat','showTheStep'} if len(sys.argv)<4 else set()
seen={};tot=0;dup=0
for f in sorted(glob.glob(src+'/*.json')):
    name=os.path.basename(f)[:-5]; L=[]
    for it in json.load(open(f)):
        q=it['question']; 
        sig=hashlib.md5(json.dumps({k:v for k,v in q.items() if k not in NOISE and k not in('alignments','standard')},sort_keys=True).encode()).hexdigest()
        # teks
        al=q.get('alignments') or []
        teks=','.join(dict.fromkeys(str(a.get('code') or a.get('standard') or a.get('standardCode') or a) for a in al if isinstance(a,dict))) 
        L.append(f"\n=== {it['questionId']} | {it['surface']} | {it['section']} | teks {q.get('standard','')} [{teks}] | {q.get('activityRole')}{' | FAMILY' if q.get('familyInstance') else ''}")
        if sig in seen: L.append('SAME AS '+seen[sig]); dup+=1; continue
        seen[sig]=name+'/'+it['questionId']
        for k in ['prompt']+[k for k in q if k!='prompt']:
            if k in NOISE or k in('alignments','standard','familyInstance') or k not in q: continue
            show(q[k],0,L,k)
    t='\n'.join(L); tot+=len(t)
    open(f'{out}/{name}.txt','w').write(t); print(len(t),name)
print(tot,dup)
