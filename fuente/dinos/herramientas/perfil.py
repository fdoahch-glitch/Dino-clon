import cv2,numpy as np
from PIL import Image
p=np.array(Image.open('/tmp/nd/gs/art_p.webp').convert('RGB')).astype(np.float32)
H,W=p.shape[:2]
u8=p.astype(np.uint8);hsv=cv2.cvtColor(u8,cv2.COLOR_RGB2HSV).astype(np.float32)
h,s,v=hsv[...,0]*2,hsv[...,1]/255,hsv[...,2]/255
wall=(h>=26)&(h<=58)&(s>0.42)&(v>0.70)
grey=(s<0.17)&(v>0.42)
# ventanas (x0,x1,ytop,ybot), esquinas redondeadas
wins=[(97,222,1077,1200),(252,377,1077,1200),(406,548,1078,1200),(562,687,1075,1200),(715,842,1075,1200)]
M=np.zeros((H,W),np.uint8)
for (x0,x1,y0,y1) in wins:
    r=int((x1-x0)*0.28)
    cv2.rectangle(M,(x0+r,y0),(x1-r,y1),255,-1);cv2.rectangle(M,(x0,y0+r),(x1,y1),255,-1)
    cv2.circle(M,(x0+r,y0+r),r,255,-1);cv2.circle(M,(x1-r,y0+r),r,255,-1)
M=cv2.erode(M,np.ones((5,5),np.uint8))
# desbordes: solo lo que no es pared/pedestal
over=[(612,1045,680,1082),(80,1095,105,1175),(120,1060,215,1082),(300,1170,380,1245),(395,1090,412,1170),(840,1100,880,1200)]
for (x0,y0,x1,y1) in over:
    z=(~(wall|grey)&~((h>60)&(h<175)&(s>0.25)))[y0:y1,x0:x1];M[y0:y1,x0:x1]|=np.where(z,255,0).astype(np.uint8)
poly=np.array([(688,1010),(706,1005),(724,1010),(733,1030),(755,1075),(764,1112),(732,1112),(716,1062),(706,1042),(688,1042)],np.int32)
pm=np.zeros((H,W),np.uint8);cv2.fillPoly(pm,[poly],255);pm&=np.where((h>60)&(h<175)&(s>0.25),0,255).astype(np.uint8);M|=pm
for (x0,x1,y0,y1) in wins:
    z=(~grey)[1196:1218,x0:x1];M[1196:1218,x0:x1]|=np.where(z,255,0).astype(np.uint8)
# pies sobre los pedestales
for (x0,x1,y0,y1) in wins:
    y0p,y1p=1188,1236;z=(((s>0.2)|(v<0.38))&~wall)[y0p:y1p,x0-10:x1+10]
    M[y0p:y1p,x0-10:x1+10]|=np.where(z,255,0).astype(np.uint8)
M[:1003,:]=0;M[1003:1062,230:688]=0  # tabla del título intacta
M=cv2.dilate(M,np.ones((3,3),np.uint8))
# relleno armónico (Laplace) multiescala
def harmonic(img,mask):
    out=img.copy();m=mask>0
    # inicial: inpaint telea
    out=cv2.inpaint(img.astype(np.uint8),mask,9,cv2.INPAINT_TELEA).astype(np.float32)
    k=np.array([[0,.25,0],[.25,0,.25],[0,.25,0]],np.float32)
    for it in range(1500):
        f=cv2.filter2D(out,-1,k,borderType=cv2.BORDER_REPLICATE);out[m]=f[m]
    return out
out=harmonic(p,M)
# textura sutil del papel pintado: ruido suave para que no se vea plástico
rng=np.random.default_rng(3);nz=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),1.2)*3.0
out[M>0]+=nz[M>0][:,None]
out=np.clip(out,0,255).astype(np.uint8)
cv2.imwrite('/tmp/nd/art/p_mask.png',M)
Image.fromarray(out).save('/tmp/nd/art/p_clean.png')
Image.fromarray(out).crop((60,980,900,1300)).save('/tmp/nd/art/p_clean_crop.png')
