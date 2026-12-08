from PIL import Image,ImageFilter,ImageDraw
base=Image.open('/tmp/nd/art/p_clean.png').convert('RGBA')
order=['chile','stego','gonk','arackar','ata']
wins=[(97,222),(252,377),(406,548),(562,687),(715,842)]
foot=[1221,1221,1221,1220,1220]
maxh=[140,128,130,160,150]
for n,(x0,x1),fy,mh in zip(order,wins,foot,maxh):
    im=Image.open(f'/tmp/nd/por/{n}_t.png').convert('RGBA');w,h=im.size
    ww=x1-x0+30;sc=min(ww/w,mh/h);im=im.resize((max(1,round(w*sc)),max(1,round(h*sc))),Image.LANCZOS)
    cx=(x0+x1)/2;x=round(cx-im.width/2);y=round(fy-im.height)
    # sombra de contacto
    sh=Image.new('RGBA',base.size,(0,0,0,0));d=ImageDraw.Draw(sh);sw=im.width*0.62
    d.ellipse((cx-sw/2,fy-7,cx+sw/2,fy+6),fill=(40,22,5,120));sh=sh.filter(ImageFilter.GaussianBlur(4))
    base.alpha_composite(sh);base.alpha_composite(im,(x,y))
base.convert('RGB').save('/tmp/nd/art/p_new.png')
base.convert('RGB').crop((60,980,900,1300)).resize((1260,480)).save('/tmp/nd/art/p_new_crop.png')
# corregir el rótulo pintado "Gonkaken" -> "Gonkoken": se borra la "a" y se copia la "o"
import numpy as np,cv2
a=np.array(Image.open('/tmp/nd/art/p_new.png').convert('RGB'))
hsv=cv2.cvtColor(a,cv2.COLOR_RGB2HSV);V=hsv[...,2]/255.0
glyph=((V>0.72)|(V<0.25)).astype(np.uint8)*255
m=np.zeros(a.shape[:2],np.uint8);m[1248:1274,471:482]=glyph[1248:1274,471:482];m=cv2.dilate(m,np.ones((2,2),np.uint8))
a=cv2.inpaint(a,m,3,cv2.INPAINT_TELEA)
src=np.array(Image.open('/tmp/nd/art/p_new.png').convert('RGB'))
g=glyph[1248:1274,438:451]>0;dst=a[1248:1274,470:483];dst[g]=src[1248:1274,438:451][g];a[1248:1274,470:483]=dst
im=Image.fromarray(a);im.save('/tmp/nd/art/p_new.png')
im.crop((420,1240,530,1280)).resize((880,320),Image.NEAREST).save('/tmp/nd/art/lbl.png')
im.crop((60,980,900,1300)).resize((1260,480)).save('/tmp/nd/art/p_new_crop.png')
