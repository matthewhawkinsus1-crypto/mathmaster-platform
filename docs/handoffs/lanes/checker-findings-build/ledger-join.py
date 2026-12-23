import json,subprocess,sys,re
# ledger-join.py <name> <commit with the patches, one commit each> <base commit> <file to write>. Run in a clean scratch checkout.
shape,tip,base,out=sys.argv[1:]
g=lambda *a:subprocess.check_output(['git',*a],text=True)
assert not g('status','--porcelain').strip()
g('checkout','-q',tip)
R=lambda:subprocess.run(['node','scripts/switch-ledger.mjs','--base',base],capture_output=True).returncode
before=R(); subprocess.run(['node','scripts/switch-ledger.mjs','--base',base,'--write-pending','--prune'],capture_output=True)
WHAT={
 '-const invertInequalityOperator':('A2 and B2','d',"row 11 and row 5: the second copy of the relation-reversing helper is gone (A2), and the one-letter inequality reader's comment is written again above it (B2), with no verdict changed",['thousandsCommaInEquation','solvedInequalityAnswer']),
 '-  const text = normalizeAnswer(value);':('A2 and B2','d',"row 11 and row 5: the one-letter inequality reader is written more tightly (B2) and uses the one relation-reversing table (A2), with no verdict changed",['thousandsCommaInEquation','solvedInequalityAnswer']),
 "-        const closed = constraint.operator":('B2 and B4','d',"row 5 and row M82: the compound-inequality reader is written more tightly, with no verdict changed, so nothing is added to the first load",['solvedInequalityAnswer','equationOfNumbers']),
 '+export const letterAlone':('B2, B4 and B5','d',"row 5, row M82 and point-slope: the three helpers that say a relation is solved for its letter (B2), that a power was worked out (B4) and that a point-slope bracket was multiplied out (B5)",['solvedInequalityAnswer','equationOfNumbers','pointSlopeMultipliedOut']),
 '-  if (sameLinearInequality(left, right, tolerance)) return true;':('B2, B4 and B5','d',"row 5, row M82 and point-slope: a typed answer to a solved inequality must have its letter alone (B2), an equation of numbers keyed with a power must be answered with that power (B4), and a point-slope key refuses the bracket multiplied out (B5)",['solvedInequalityAnswer','equationOfNumbers','pointSlopeMultipliedOut']),
 '-export const simplifiedPolynomialProblem':('A3 and B1','d',"row 29: one pair of brackets round a whole simplified sum (A3) or an answer of one term (B1) is taken off before the form is judged",['wholeBracketPolynomial','simplifiedPolynomialForm']),
}
owner={}
for l in g('log','--format=%H %s',base.strip()+'..'+tip).splitlines():
    owner[l.split()[0]]=re.search(r'\b([AB]\d)\b',l).group(1)
for l in g('log','--format=%H %s',g('merge-base','origin/main',tip).strip()+'..'+tip).splitlines(): owner[l.split()[0]]=re.search(r'\b([AB]\d)\b',l).group(1)
for f in g('diff','--name-only').split():
    d=json.load(open(f)); src=f[len('docs/plans/switch-ledger/'):-5]; raw=open(f).read()
    for e in d:
        if e['box'] is not None: continue
        at=e['at'].lstrip('+'); s,_,n=at.partition(','); n=int(n or 1)
        hit=[v for k,v in WHAT.items() if k in e['what']]; assert len(hit)==1,e; who,box,what,tests=hit[0]
        bl=sorted({owner.get(x.split()[0],'main') for x in g('blame','-l','-s','-L',f'{s},+{n}',tip,'--',src).splitlines()})
        names=re.findall(r'[AB]\d',who); print(shape,src,e['at'],e['key'],'said',names,'| added lines by',bl); assert set(bl)-{'main'}<=set(names)
        notes=', '.join(f'docs/plans/switch-ledger/notes/checker-findings-{x.lower()}.md' for x in names)
        old=json.dumps(e['what'],ensure_ascii=False)
        new=json.dumps(f"CHECKER-FINDINGS-{who.replace(', ',', ')} joined ({notes}): {what}. Tests: {', '.join('tests/platform/'+t+'.test.mjs' for t in tests)}.",ensure_ascii=False)
        assert raw.count(old)==1 or raw.count(e['key'])==1
        i=raw.index(e['key']); a=raw.rfind('{',0,i); b=raw.index('}',raw.index(old,a))
        seg=raw[a:b].replace(old,new).replace('null','"d"',1); raw=raw[:a]+seg+raw[b:]
    open(f,'w').write(raw); json.loads(raw)
after=R(); files=g('diff','--name-only').split(); assert all(x.startswith('docs/plans/switch-ledger/') for x in files)
open(out,'w').write(g('diff','--binary')); g('add','-A'); print(shape,'without',before,'with',after,'base tree',g('rev-parse',tip+'^{tree}').strip(),'tree',g('write-tree').strip(),files); g('reset','-q','--hard',tip)
