# Mano de Alan saludando (Mi Perfil). Recorta la mano del arte, rellena el hueco y la hace girar en la muñeca.
import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
art=Image.open('/tmp/dr/work/perfil.webp').convert('RGBA')
X0,Y0,X1,Y1=318,322,410,446
src=np.asarray(art.crop((X0,Y0,X1,Y1))).astype(np.float32);H,W=src.shape[:2]
poly=[(342,343),(358,342),(363,371),(384,374),(390,400),(385,427),(350,430),(335,410),(338,380)]
m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon([(x-X0,y-Y0) for x,y in poly],fill=255)
hard=np.asarray(m.filter(ImageFilter.MaxFilter(5))).astype(np.float32)/255
mask=np.asarray(m.filter(ImageFilter.GaussianBlur(1.3))).astype(np.float32)/255
# relleno por difusión
fill=src.copy();hole=hard>0.01
fill[hole]=0
for _ in range(600):
    p=np.pad(fill,((1,1),(1,1),(0,0)),mode='edge')
    av=(p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/4
    fill[hole]=av[hole]
rng=np.random.default_rng(1);fill[hole,:3]+=rng.normal(0,6,(hole.sum(),3))
fill[...,3]=255
def samp(img,X,Y):
    x0=np.floor(X).astype(int);y0=np.floor(Y).astype(int);fx=(X-x0)[...,None];fy=(Y-y0)[...,None]
    def g(yi,xi):
        ok=((xi>=0)&(xi<W)&(yi>=0)&(yi<H))[...,None]
        return np.where(ok,img[np.clip(yi,0,H-1),np.clip(xi,0,W-1)],0)
    return g(y0,x0)*(1-fx)*(1-fy)+g(y0,x0+1)*fx*(1-fy)+g(y0+1,x0)*(1-fx)*fy+g(y0+1,x0+1)*fx*fy
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
hx,hy=366-X0,446-Y0
hand=np.concatenate([src[...,:3],(mask*255)[...,None]],-1)
def frame(a):
    b=math.radians(a);dx,dy=xx-hx,yy-hy
    QX=math.cos(b)*dx-math.sin(b)*dy+hx;QY=math.sin(b)*dx+math.cos(b)*dy+hy
    hp=samp(hand,QX,QY);al=hp[...,3:4]/255
    out=fill*(1-al)+np.concatenate([hp[...,:3],np.full((H,W,1),255.)],-1)*al
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8),'RGBA')
fr=[];N=30
for i in range(N):
    t=i/N
    a=14*math.sin(t*2*math.pi*3)*(1 if t<.55 else 0)*math.sin(min(t/.55,1)*math.pi)**.4
    fr.append(frame(a))
fr[0].save('/tmp/dr/build/hand_anim.webp',save_all=True,append_images=fr[1:],duration=90,loop=0,quality=85,method=6)
sheet=Image.new('RGBA',(W*4,H),'white')
for k,i in enumerate([0,2,4,7]): sheet.alpha_composite(fr[i],(k*W,0))
sheet.resize((W*8,H*2)).save('/tmp/dr/anim/hand_sheet.png')
print(X0,Y0,X1,Y1)
