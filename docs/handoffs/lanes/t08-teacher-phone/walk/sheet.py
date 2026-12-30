import sys,math
from PIL import Image,ImageDraw
out,cols,scale=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]); fs=sys.argv[4:]
ims=[]
for f in fs:
    i=Image.open(f).convert('RGB'); i=i.resize((int(i.width*scale),int(i.height*scale)),Image.LANCZOS); ims.append((f.split('/')[-1][:-4],i))
w=max(i.width for _,i in ims)+10; h=max(i.height for _,i in ims)+22
s=Image.new('RGB',(w*cols,h*math.ceil(len(ims)/cols)),'#888'); d=ImageDraw.Draw(s)
for k,(n,i) in enumerate(ims):
    x,y=(k%cols)*w,(k//cols)*h; d.text((x+4,y+4),n[:44],fill='white'); s.paste(i,(x+4,y+18))
s.save(out,quality=85)
