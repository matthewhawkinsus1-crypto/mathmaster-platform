"""
THE FONTS A WORKSHEET PDF CARRIES (src/platform/resources/worksheetFonts/).

Run by hand, and only when MathLive's fonts change (worksheetPaperFonts.test.mjs
goes red then):

    python3 -m venv /tmp/fonts && /tmp/fonts/bin/pip install fonttools==4.69.1 brotli==1.2.1
    /tmp/fonts/bin/python scripts/make-worksheet-fonts.py <folder with LiberationSans-Regular.ttf and -Bold.ttf>

Liberation Sans 2.1.5 (github.com/liberationfonts) sets the words, cut down to
the letters a worksheet can hold. MathLive's own KaTeX fonts set the formulas,
turned from woff2 into the form a PDF accepts. Hints are dropped: they are for
screens. Kerning is kept: without it a line is a little wider than Arial's, and
one built-in question took a line more. Both are under the SIL Open Font License, which reserves their names,
so a changed file is given a name of ours; the copyright lines stay inside.
"""
import hashlib, io, json, pathlib, sys
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/platform/resources/worksheetFonts'
MATHLIVE = ROOT / 'node_modules/mathlive/fonts'
MATH = ['AMS-Regular', 'Main-Bold', 'Main-Regular', 'Math-BoldItalic', 'Math-Italic', 'Size1-Regular', 'Size2-Regular', 'Size3-Regular', 'Size4-Regular']
WORDS = 'U+20-7E,U+A0-17F,U+192,U+1A0-1A1,U+1AF-1B0,U+218-21B,U+2C6-2DD,U+300-323,U+370-3FF,U+400-45F,U+490-491,U+1EA0-1EF9,U+2000-206F,U+2070-209F,U+20A0-20BF,U+2100-214F,U+2150-218F,U+2190-21FF,U+2200-22FF,U+25A0-25FF'

def make(source, name, unicodes):
    options = subset.Options(hinting=False, layout_features=['kern'], legacy_kern=True, name_IDs=['*'], name_languages=['*'], notdef_outline=True, recalc_timestamp=False)
    font = subset.load_font(str(source), options)
    cut = subset.Subsetter(options)
    cut.populate(unicodes=subset.parse_unicodes(unicodes) if unicodes else font.getBestCmap().keys())
    cut.subset(font)
    font.flavor = None
    for record in font['name'].names:
        if record.nameID in (1, 3, 4, 6, 16):
            record.string = name
        elif record.nameID == 7:
            record.string = ''
    font['name'].names = [r for r in font['name'].names if r.nameID in (0, 1, 2, 3, 4, 5, 6, 13, 14, 16)]
    data = io.BytesIO(); font.save(data); return data.getvalue()

def main():
    words = pathlib.Path(sys.argv[1]); record = {}
    jobs = [(words / f'LiberationSans-{w}.ttf', f'WorksheetWords-{w}', WORDS) for w in ('Regular', 'Bold')]
    jobs += [(MATHLIVE / f'KaTeX_{m}.woff2', f'WorksheetMath{m}', None) for m in MATH]
    for source, name, unicodes in jobs:
        data = make(source, name, unicodes); (OUT / f'{name}.ttf').write_bytes(data)
        record[name] = {'from': source.name, 'fromSha256': hashlib.sha256(source.read_bytes()).hexdigest(), 'sha256': hashlib.sha256(data).hexdigest()}
    (OUT / 'sources.json').write_text(json.dumps(record, indent=2) + '\n')

main()
