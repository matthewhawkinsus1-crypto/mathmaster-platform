import subprocess,re
S='/tmp/claude-0/s/188564860459/scratchpad/'; W=S+'X12'; M='dc8f618d28a3abd9c4eacbcfd8cffc52409ca311'; T=open(S+'n12top2').read().strip()
g=lambda *a:subprocess.check_output(['git','-C',W,*a],text=True); g('reset','-q','--hard'); 
AE='functions/shared/answerEquivalence.mjs'; RA='functions/shared/simplestRadicalFormEquivalence.mjs'
G={'rad cap':(RA,'countingCapitals(sameSimplestRadicalFormAsProducts)','sameSimplestRadicalFormAsProducts'),'rad fn':(RA,'sameSimplestRadicalFormAsRead(student, key) && agreesOnFunctionValues(student, key, (a, b) => sameSimplestRadicalFormAsRead(a, b))','sameSimplestRadicalFormAsRead(student, key)'),
'val cap':(AE,'countingCapitals(sameValueAsProducts)','sameValueAsProducts'),'val fn':(AE,'\n  && agreesOnFunctionValues(typedValue, right, (a, b) => sameValueAsRead(a, b, tolerance, options))',''),
'rel cap':(AE,'countingCapitals(samePolynomialEquationRelationAsProducts)','samePolynomialEquationRelationAsProducts'),'rel fn':(AE,' && agreesOnFunctionValues(left, right, (a, b) => samePolynomialEquationRelationAsRead(a, b, tolerance))',''),
'com cap':(AE,'countingCapitals(sameCommutativeModelEquationAsRead)','sameCommutativeModelEquationAsRead'),'rat cap':(AE,'countingCapitals(sameRationalExpressionAsRead)','sameRationalExpressionAsRead'),'non cap':(AE,'countingCapitals(sameNonnegativeRadicalExpressionAsRead)','sameNonnegativeRadicalExpressionAsRead')}
P={'A1':('factorOverDenominatorAndPointHold',['rad cap','rad fn']),'A2':('thousandsCommaInEquation',['val cap','val fn','rel cap','rel fn','rat cap','non cap']),'A4':('radicalSingleDigitRoot',['rad cap','rad fn']),'B2':('solvedInequalityAnswer',['val cap','val fn']),'B3':('equationNotItsSolution',['rel cap','rel fn','val cap','val fn']),'B4':('equationOfNumbers',['val cap','val fn']),'B5':('pointSlopeMultipliedOut',['com cap','val cap','val fn'])}
cs={re.search(r'scratch (\w\d)',l).group(1):l.split()[0] for l in g('log','--format=%H %s',M+'..'+T).splitlines()}
def new(f):
    r=subprocess.run(['node','--test','--test-reporter=tap',f'--test-name-pattern=each capital and each function value apart|swapped capital or another function value',f'tests/platform/{f}.test.mjs'],cwd=W,capture_output=True,text=True)
    n=int(re.search(r'# pass (\d+)',r.stdout).group(1)); bad=int(re.search(r'# fail (\d+)',r.stdout).group(1)); return n,bad
miss=0
for p,(f,ms) in P.items():
    g('checkout','-q','--detach',cs[p]); assert new(f)==(1,0),(p,new(f))
    for m in ms:
        file,a,b=G[m]; s=open(f'{W}/{file}').read(); assert s.count(a)==1,(m,s.count(a)); open(f'{W}/{file}','w').write(s.replace(a,b)); r=new(f); open(f'{W}/{file}','w').write(s); miss+=r[1]==0; print(p,'without',m,'RED' if r[1] else 'MISSED')
    g('checkout','-q',cs[p]+'^','--','functions','src'); r=new(f); g('reset','-q','--hard',cs[p]); miss+=r[1]==0; print(p,'without its own change','RED' if r[1] else 'MISSED')
print('missed',miss)
