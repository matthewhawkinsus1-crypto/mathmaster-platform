import sys,glob,subprocess,pypdfium2,pypdf
for f in sorted(glob.glob(sys.argv[1]+'/*.pdf')):
  t=pypdfium2.PdfDocument(f)[0].get_textpage(); print(f.split('/')[-1].ljust(18),'pdfium',repr(t.get_text_range()),'| poppler',repr(subprocess.run(['pdftotext','-raw',f,'-'],capture_output=True,text=True).stdout.strip()),'| pypdf',repr(pypdf.PdfReader(f).pages[0].extract_text()))
