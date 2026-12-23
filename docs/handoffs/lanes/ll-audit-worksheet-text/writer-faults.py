# python3 writer-faults.py, beside a folder "t" that is a checkout of the writer: plants each fault, runs the two test files, puts the file back.
import subprocess
W='t/src/platform/resources/worksheetPaperWriter.js'; F='t/src/platform/resources/worksheetPaperFont.js'
M=[
('words invisible',W,"`q ${painted} BT /${font}","`q ${painted} BT 3 Tr /${font}"),
('words white',W,"const painted = `${seeThrough(color.alpha, false)}${numbers(...color.rgb)} rg`","const painted = `1 1 1 rg`"),
('alpha ignored for words',W,"${seeThrough(color.alpha, false)}${numbers(...color.rgb)} rg`;\n    if","${numbers(...color.rgb)} rg`;\n    if"),
('letter positions ignored',W,"if (Math.abs(off) > 4)","if (false)"),
('spacing dropped',W,"${number(spacing * unit)} Tc","0 Tc"),
('spacing not counted in place',W,"/ 1000 + spacing;","/ 1000;"),
('alt text dropped',W,"node.alt ? `/Alt ${phrase(node.alt)}` : ''","''"),
('formula read twice',W,"node.said ? '' : node.words","node.words"),
('furniture read aloud',W,"if (!node) commands.push('/Artifact BMC');","if (!node) commands.push('/P <</MCID 0>> BDC');"),
('student in properties',W,"/Producer ${phrase('MathMaster')}","/Producer ${phrase('MathMaster')}/Author ${phrase('x')}"),
('dates break sameness',W,"/Producer ${phrase('MathMaster')}","/Producer ${phrase('MathMaster'+Math.random())}"),
('stencil colour lost',W,"const picture = `q ${painted} ","const picture = `q "),
('stencil misplaced',W,"((top - height) / scale) * unit","((top + height) / scale) * unit"),
('stencil upside: decode',W,"/Decode[1 0]","/Decode[0 1]"),
('blank stencil accepted',W,"if (!bits.some((byte) => byte !== 0) && text.trim())","if (false)"),
('clip not applied',W,"W n ${back","n ${back"),
('clip not undone',W,"${back.map((value) => String(Number(value.toFixed(8)))).join(' ')} cm ",""),
('arc sweep wrong',W,"(large === sweep ? -1 : 1)","1"),
('arc flags run together',W,"command === 'A' ? rest.replace","false ? rest.replace"),
('smooth curve pull',W,"'CS'.includes(before) ? [2 * x - pullX, 2 * y - pullY]","false ? []"),
('relative path',W,"next[index] + (relative ? from[0] : 0)","next[index]"),
('close loses start',W,"[x, y] = [startX, startY]; before = 'Z'","before = 'Z'"),
('even-odd lost',W,"const even = evenOdd && fill ? '*' : '';","const even = '';"),
('see-through fill lost',W,"${seeThrough(fill.alpha, false)}",""),
('width of W table',W,"/W[1[","/W[2["),
('ascent of accents',F,"const keep = withParts(wanted);","const keep = new Set([0, ...wanted]);"),
('one glyph off',F,"letters.set(code, (glyph + shift) & 0xFFFF)","letters.set(code, (glyph + shift + 1) & 0xFFFF)"),
('one glyph off, format 12',F,"view.getUint32(from + 8) + code - first","view.getUint32(from + 8) + code - first + 1"),
('widths wrong',F,"* 1000) / unitsPerEm,\n    box","* 900) / unitsPerEm,\n    box"),
('offsets short',F,"setInt16(50, 1)","setInt16(50, 0)"),
('tree order',W,"link(parent).kids.push(node)","link(parent).kids.unshift(node)"),
('parent tree wrong',W,"holders.map((node) => `${node.object} 0 R`)","holders.map(() => `${root.object} 0 R`)"),
('photo page drops',W,"/Page Do Q","Q"),
('roundedBox radius',W,"const k = r * (1 - CURVE)","const k = r * CURVE"),
('dash lost',W,"dash?.length ?","false ?"),
('reads: letter map',W,"<${hex16(letter)}>`);","<${hex16('x')}>`);"),
]
def test(): return subprocess.run('node --test tests/platform/worksheetPaper*.test.mjs',shell=True,cwd='t',capture_output=True).returncode
assert test()==0
for n,f,a,b in M:
    s=open(f).read()
    if s.count(a)<1: print('NOT FOUND',n); continue
    open(f,'w').write(s.replace(a,b,1)); r=test(); open(f,'w').write(s); print('red ' if r else 'GREEN',n)
