# python3 sheets.py <folder of pictures> <how many side by side> <height kept>
import sys,glob
from PIL import Image
d,per,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sorted(glob.glob(d+'/[0-9]*.png'))
for k in range(0,len(fs),per):
    ims=[Image.open(f).convert('RGB') for f in fs[k:k+per]]; ims=[i.crop((0,0,i.width,min(i.height,H))) for i in ims]
    s=Image.new('RGB',(sum(i.width for i in ims)+8*(len(ims)-1),max(i.height for i in ims)),'magenta'); x=0
    for i in ims: s.paste(i,(x,0)); x+=i.width+8
    s.save(f"{d}/sheet-{k//per+1:02d}.png")
print(len(fs))
