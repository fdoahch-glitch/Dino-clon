import cv2,numpy as np
from PIL import Image,ImageFilter,ImageDraw
FX={'chile':('chilesaurus',(48,306,648,696),(349,597)),'stego':('stegouros',(64,282,706,630),(356,572)),
    'arackar':('arackar',(64,282,706,630),(386,556)),'ata':('atacamatitan',(64,282,706,630),(382,559)),'gonk':('gonkoken',(64,282,706,630),(392,556))}
def scene(n,W,H,wfrac=0.86,hfrac=0.78,lift=0):
    img,clip,(fx,fy)=FX[n];clip=(clip[0]+4,clip[1]+16,clip[2]-4,clip[3]);f=Image.open(f'/tmp/nd/fx/ficha_{img}.png').convert('RGB').crop(clip)
    cw,ch=f.size;fx-=clip[0];fy-=clip[1]
    # recorte con el aspecto pedido, centrado en el pedestal
    if W/H<cw/ch: h=ch;w=round(ch*W/H)
    else: w=cw;h=round(cw*H/W)
    x0=int(min(max(0,fx-w/2),cw-w));y0=int(min(max(0,fy-h*0.72),ch-h))
    s=f.crop((x0,y0,x0+w,y0+h)).resize((W,H),Image.LANCZOS).convert('RGBA');k=W/w
    px,py=(fx-x0)*k,(fy-y0)*k+lift
    d=Image.open(f'/tmp/nd/por/{n}_t.png').convert('RGBA');sc=min(W*wfrac/d.width,H*hfrac/d.height)
    d=d.resize((round(d.width*sc),round(d.height*sc)),Image.LANCZOS)
    sh=Image.new('RGBA',(W,H),(0,0,0,0));dr=ImageDraw.Draw(sh);sw=d.width*0.6
    dr.ellipse((px-sw/2,py-H*0.03,px+sw/2,py+H*0.03),fill=(30,15,0,130));sh=sh.filter(ImageFilter.GaussianBlur(max(2,W/80)))
    s.alpha_composite(sh);s.alpha_composite(d,(round(px-d.width/2),round(py-d.height)))
    return s
ORDER=['chile','stego','arackar','ata','gonk']   # orden de fichas y bitácora (4,3,2,1,5)
# 1) miniaturas del carrusel de fichas (DR_TH7)
for i,n in enumerate(ORDER):
    th=Image.open(f'/tmp/nd/gs/th7_{i}.webp').convert('RGBA')
    sc=scene(n,208,137,0.8,0.74)
    th.alpha_composite(sc,(0,48));th.convert('RGB').save(f'/tmp/nd/art/th7_{i}.webp',quality=90)
# 2) bitácora: marco limpio del Gonkoken + escena nueva en la ventana
b=Image.open('/tmp/nd/gs/art_b.webp').convert('RGBA');B=np.array(b)
X=[136,402,664,926,1190];tpl=B[1036:1290,1190-8:1190+243].copy()
for i,(n,x) in enumerate(zip(ORDER,X)):
    if i!=4:
        # pegar marco con borde suavizado
        m=np.zeros(tpl.shape[:2],np.float32);m[6:-2,6:-6]=1;m=cv2.GaussianBlur(m,(0,0),2.5)[...,None]
        reg=B[1036:1290,x-8:x+243].astype(np.float32);B[1036:1290,x-8:x+243]=(reg*(1-m)+tpl.astype(np.float32)*m).astype(np.uint8)
    wx0,wy0,ww,wh=x+9,1065,210,215
    sc=np.array(scene(n,ww,wh,0.9,0.8));mk=np.zeros((wh,ww),np.uint8);cv2.rectangle(mk,(0,0),(ww-1,wh-1),255,-1)
    r=26;mk[:]=0;cv2.rectangle(mk,(r,0),(ww-r,wh),255,-1);cv2.rectangle(mk,(0,r),(ww,wh-r),255,-1)
    for cx,cy in [(r,r),(ww-r,r),(r,wh-r),(ww-r,wh-r)]:cv2.circle(mk,(cx,cy),r,255,-1)
    mk=cv2.GaussianBlur(mk,(0,0),1.2).astype(np.float32)[...,None]/255
    reg=B[wy0:wy0+wh,wx0:wx0+ww].astype(np.float32);B[wy0:wy0+wh,wx0:wx0+ww]=(reg*(1-mk)+sc.astype(np.float32)*mk).astype(np.uint8)
nb=Image.fromarray(B).convert('RGB');nb.save('/tmp/nd/art/b_new.png')
nb.crop((100,1000,1450,1380)).save('/tmp/nd/art/b_new_crop.png')
# 3) A.thumb (respaldo): recortes de las casillas nuevas
for i,x in enumerate(X):
    nb.crop((x-12,1036,x+243,1349)).save(f'/tmp/nd/art/thumb_{i}.webp',quality=88)
# 4) A.dino (respaldo 2,5D si no hay 3D): retrato lateral
for n in ORDER:
    d=Image.open(f'/tmp/nd/por/{n}_t.png').convert('RGBA');d.thumbnail((900,900),Image.LANCZOS);d.save(f'/tmp/nd/art/dino_{n}.webp',quality=90);print(n,d.size)
c=Image.new('RGB',(208*5,260));[c.paste(Image.open(f'/tmp/nd/art/th7_{i}.webp'),(208*i,0)) for i in range(5)];c.save('/tmp/nd/art/th7_all.png')
