// prep.mjs in.glb out.glb yawDeg  -> una sola malla sin esqueleto, cabeza hacia +Z, pies en y=0, alto 1
// Si hay varias primitivas (Atacama), arma un atlas 2048² de color y de normales.
import {NodeIO,Document} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import sharp from 'sharp';
import {mat4,vec3,mat3} from 'gl-matrix';
const [,,IN,OUT,YAW]=process.argv;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const src=await io.read(IN);const R=src.getRoot();
const prims=[];
for(const n of R.listNodes()){const m=n.getMesh();if(!m)continue;const W=n.getWorldMatrix();for(const p of m.listPrimitives())prims.push({p,W})}
const yaw=(+YAW)*Math.PI/180;const RY=mat4.fromYRotation(mat4.create(),yaw);
let P=[],N=[],UV=[],IDX=[],parts=[];
for(const {p,W} of prims){const M=mat4.multiply(mat4.create(),RY,W);const NM=mat3.normalFromMat4(mat3.create(),M);
 const pos=p.getAttribute('POSITION').getArray(),nor=p.getAttribute('NORMAL').getArray(),uv=p.getAttribute('TEXCOORD_0').getArray();
 const base=P.length/3,v=vec3.create();
 for(let i=0;i<pos.length;i+=3){vec3.transformMat4(v,[pos[i],pos[i+1],pos[i+2]],M);P.push(v[0],v[1],v[2]);vec3.transformMat3(v,[nor[i],nor[i+1],nor[i+2]],NM);vec3.normalize(v,v);N.push(v[0],v[1],v[2])}
 const uvStart=UV.length;for(let i=0;i<uv.length;i++)UV.push(uv[i]);
 const ind=p.getIndices().getArray();for(const k of ind)IDX.push(k+base);
 parts.push({mat:p.getMaterial(),uvStart,uvEnd:UV.length});
}
// normalizar
let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],P[i+k]);mx[k]=Math.max(mx[k],P[i+k])}
const h=mx[1]-mn[1],cx=(mn[0]+mx[0])/2,cz=(mn[2]+mx[2])/2;
for(let i=0;i<P.length;i+=3){P[i]=(P[i]-cx)/h;P[i+1]=(P[i+1]-mn[1])/h;P[i+2]=(P[i+2]-cz)/h}
const doc=new Document();const buf=doc.createBuffer();
const mat0=parts[0].mat;const mat=doc.createMaterial('dino').setDoubleSided(false)
 .setMetallicFactor(mat0.getMetallicFactor()).setRoughnessFactor(mat0.getRoughnessFactor());
async function texOf(t){return t?{img:Buffer.from(t.getImage()),mime:t.getMimeType()}:null}
if(parts.length===1){
 const cp=async(t)=>{if(!t)return null;return doc.createTexture(t.getName()).setImage(t.getImage()).setMimeType(t.getMimeType())};
 mat.setBaseColorTexture(await cp(mat0.getBaseColorTexture()));
 const nt=await cp(mat0.getNormalTexture());if(nt)mat.setNormalTexture(nt).setNormalScale(mat0.getNormalScale());
 const mr=await cp(mat0.getMetallicRoughnessTexture());if(mr)mat.setMetallicRoughnessTexture(mr);
}else{
 // atlas
 const S=2048,PAD=6;
 const info=[];for(const pt of parts){const t=pt.mat.getBaseColorTexture();const meta=await sharp(Buffer.from(t.getImage())).metadata();info.push({w:meta.width,h:meta.height,pt})}
 function pack(s){const items=info.map((o,i)=>({i,w:Math.max(16,Math.round(o.w*s)),h:Math.max(16,Math.round(o.h*s))})).sort((a,b)=>b.h-a.h);let x=0,y=0,sh=0;const out=[];
  for(const it of items){const W=it.w+2*PAD,H=it.h+2*PAD;if(x+W>S){x=0;y+=sh;sh=0}if(y+H>S)return null;out[it.i]={x:x+PAD,y:y+PAD,w:it.w,h:it.h};x+=W;sh=Math.max(sh,H)}return out}
 let lo=0.1,hi=1,best=null;for(let k=0;k<20;k++){const m=(lo+hi)/2,r=pack(m);if(r){best=r;lo=m}else hi=m}
 console.log('atlas scale',lo.toFixed(3));
 async function build(get){const comps=[];for(let i=0;i<info.length;i++){const t=get(info[i].pt.mat);const L=best[i];
   const img=await sharp(Buffer.from(t.getImage())).resize(L.w,L.h,{fit:'fill'}).extend({top:PAD,bottom:PAD,left:PAD,right:PAD,extendWith:'copy'}).png().toBuffer();
   comps.push({input:img,left:L.x-PAD,top:L.y-PAD})}
  return sharp({create:{width:S,height:S,channels:3,background:{r:128,g:128,b:255}}}).composite(comps).png().toBuffer()}
 const bc=await build(m=>m.getBaseColorTexture());const nm=await build(m=>m.getNormalTexture());
 mat.setBaseColorTexture(doc.createTexture('atlas_color').setImage(bc).setMimeType('image/png'));
 mat.setNormalTexture(doc.createTexture('atlas_normal').setImage(nm).setMimeType('image/png'));
 for(let i=0;i<info.length;i++){const L=best[i],pt=info[i].pt;for(let k=pt.uvStart;k<pt.uvEnd;k+=2){UV[k]=(L.x+UV[k]*L.w)/S;UV[k+1]=(L.y+UV[k+1]*L.h)/S}}
}
const acc=(a,type,T)=>doc.createAccessor().setType(type).setArray(new T(a)).setBuffer(buf);
const prim=doc.createPrimitive().setAttribute('POSITION',acc(P,'VEC3',Float32Array)).setAttribute('NORMAL',acc(N,'VEC3',Float32Array)).setAttribute('TEXCOORD_0',acc(UV,'VEC2',Float32Array)).setIndices(acc(IDX,'SCALAR',Uint32Array)).setMaterial(mat);
const mesh=doc.createMesh('dino').addPrimitive(prim);const node=doc.createNode('dino_mesh').setMesh(mesh);
doc.createScene('s').addChild(node);
await io.write(OUT,doc);
console.log('ok',OUT,'verts',P.length/3,'tris',IDX.length/3,'dims L',((mx[2]-mn[2])/h).toFixed(3),'W',((mx[0]-mn[0])/h).toFixed(3));
