import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter

def map_coordinates(img,YX,order=1,mode='constant',cval=0):
    Y,X=YX;H,W=img.shape
    x0=np.floor(X).astype(int);y0=np.floor(Y).astype(int);fx=X-x0;fy=Y-y0
    def g(yi,xi):
        ok=(xi>=0)&(xi<W)&(yi>=0)&(yi<H)
        return np.where(ok,img[np.clip(yi,0,H-1),np.clip(xi,0,W-1)],cval)
    return (g(y0,x0)*(1-fx)*(1-fy)+g(y0,x0+1)*fx*(1-fy)+g(y0+1,x0)*(1-fx)*fy+g(y0+1,x0+1)*fx*fy)
src=np.asarray(Image.open('/tmp/dr/work/rider.png').convert('RGBA')).astype(np.float32)
H,W=src.shape[:2]
jaw=[(575,262),(600,266),(640,267),(677,263),(722,258),(744,273),(741,293),(720,304),(670,313),(620,318),(586,308),(560,284),(556,268)]
m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon(jaw,fill=255)
mask=np.asarray(m.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)/255
mi=Image.new('L',(W,H),0);ImageDraw.Draw(mi).polygon([(556,262),(700,258),(726,262),(722,272),(690,282),(600,290),(556,288)],fill=255)
inner=np.asarray(mi.filter(ImageFilter.GaussianBlur(2))).astype(np.float32)/255
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def samp(img,X,Y):
    return np.stack([map_coordinates(img[...,c],[Y,X],order=1,mode='constant',cval=0) for c in range(4)],-1)
def frame(ja,ta):
    # tail warp: pixels left of x0 rotate around pivot by angle growing with distance
    x0,py=215.,415.
    s=np.clip((x0-xx)/x0,0,1)**1.6
    a=-ta*s
    c,sn=np.cos(a),np.sin(a)
    dx,dy=xx-x0,yy-py
    X=c*dx-sn*dy+x0; Y=sn*dx+c*dy+py
    base=samp(src,X,Y)
    # jaw
    hx,hy=572.,268.
    b=-math.radians(ja)
    dx,dy=xx-hx,yy-hy
    QX=math.cos(b)*dx-math.sin(b)*dy+hx; QY=math.sin(b)*dx+math.cos(b)*dy+hy
    mq=map_coordinates(mask,[QY,QX],order=1)
    jawpx=samp(src,QX,QY)
    dark=np.array([70,14,12,255],np.float32)
    vac=mask[...,None]*(1-mq[...,None])
    vi=vac*inner[...,None];vo=vac*(1-inner[...,None])
    out=base*(1-vac)+dark*vi
    out=out*(1-mq[...,None])+jawpx*mq[...,None]
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8),'RGBA')
N=20;fr=[]
for i in range(N):
    t=i/N
    ja=8*max(0,math.sin(t*2*math.pi*2))**1.2   # dos mordidas por ciclo
    ta=math.radians(7)*math.sin(t*2*math.pi)
    fr.append(frame(ja,ta))
fr[0].save('/tmp/dr/anim/rider_anim.webp',save_all=True,append_images=fr[1:],duration=90,loop=0,quality=78,method=6)
fr[5].save('/tmp/dr/anim/f5.png');fr[15].save('/tmp/dr/anim/f15.png')
