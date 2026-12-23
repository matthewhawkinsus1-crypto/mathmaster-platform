# sheet.py out.jpg H "title|path" ... ; one row per --row
import sys; from PIL import Image, ImageDraw, ImageFont
out,H=sys.argv[1],int(sys.argv[2]); rows=[[]]
for a in sys.argv[3:]:
    if a=='--row': rows.append([]); continue
    t,p=a.split('|'); im=Image.open(p).convert('RGB'); rows[-1].append((t,im.resize((round(im.width*H/im.height),H),Image.LANCZOS)))
rows=[r for r in rows if r]; f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
W=max(sum(i.width+16 for _,i in r)+16 for r in rows); c=Image.new('RGB',(W,len(rows)*(H+40)+8),'white'); d=ImageDraw.Draw(c); y=6
for r in rows:
    x=16
    for t,i in r: d.text((x,y+4),t,'black',font=f); c.paste(i,(x,y+28)); d.rectangle((x-1,y+27,x+i.width,y+28+H),outline='#888'); x+=i.width+16
    y+=H+40
c.save(out,quality=80)
