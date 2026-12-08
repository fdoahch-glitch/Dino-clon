// rig.mjs <name> in_prep.glb out.glb  -> esqueleto completo (cola, columna, cuello, cabeza, patas) + pesos + animaciones
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {quat} from 'gl-matrix';
import {CFG} from './configs.mjs';
import fs from 'fs';
const [,,NAME,IN,OUT]=process.argv;const C=CFG[NAME];
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc=await io.read(IN);const root=doc.getRoot();const buf=root.listBuffers()[0];
const prim=root.listMeshes()[0].listPrimitives()[0];
const P=prim.getAttribute('POSITION').getArray(),IDX=prim.getIndices().getArray();const NV=P.length/3;
const V=i=>[P[3*i],P[3*i+1],P[3*i+2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a);
// ---------- columna, cola, cuello y cabeza (refina en x=0 y centra y con el corte local) ----------
const sp=C.spine.map(([z,y])=>[0,y,z]);
// ---------- patas ----------
function track(side,z0,yTop,yBot,opt={}){ // centroide por cortes horizontales, de abajo hacia arriba
 let zt=z0,xt=null;const out=[];const zr=opt.zr||0.13;
 for(let y=yBot;y<=yTop+1e-6;y+=0.015){let s=[0,0,0],n=0;
  for(let i=0;i<NV;i++){const x=P[3*i],yy=P[3*i+1],z=P[3*i+2];if(Math.abs(yy-y)>0.01)continue;if(x*side<0.012)continue;if(Math.abs(z-zt)>zr)continue;if(xt!==null&&Math.abs(x-xt)>0.13)continue;s[0]+=x;s[1]+=yy;s[2]+=z;n++}
  if(n<4)continue;const c=mul(s,1/n);out.push(c);zt=zt*0.3+c[2]*0.7;xt=xt===null?c[0]:xt*0.3+c[0]*0.7}
 return out}
function at(list,y){let best=list[0];for(const c of list)if(Math.abs(c[1]-y)<Math.abs(best[1]-y))best=c;return best}
function leg(side,z0,hip,front){
 const col=track(side,z0,hip-0.04,0.015);
 const top=col[col.length-1],ank=at(col,hip*0.17),kn=at(col,hip*0.55);
 // dedos: los vértices más adelantados del pie
 let zmax=-9,zmin=9;for(let i=0;i<NV;i++){const x=P[3*i],y=P[3*i+1],z=P[3*i+2];if(y>0.04||x*side<0.01||Math.abs(z-ank[2])>0.16)continue;zmax=Math.max(zmax,z);zmin=Math.min(zmin,z)}
 const hipP=[top[0]*0.85,hip,top[2]];
 return {hip:hipP,knee:[kn[0],kn[1],kn[2]],ankle:[ank[0],Math.max(ank[1],0.03),ank[2]],toe:[ank[0],0.02,zmax-0.015],side,front}}
function arm(side,z0,sh){ // brazo colgante (bípedo): de la mano hacia arriba
 let ymin=9;for(let i=0;i<NV;i++){const x=P[3*i],y=P[3*i+1],z=P[3*i+2];if(x*side<0.02||Math.abs(z-z0)>0.15||y>sh)continue;ymin=Math.min(ymin,y)}
 const col=track(side,z0,sh-0.03,ymin+0.01,{zr:0.1});const top=col[col.length-1],bot=col[0];
 const el=at(col,ymin+(sh-ymin)*0.55),wr=at(col,ymin+(sh-ymin)*0.18);
 return {hip:[top[0]*0.8,sh,top[2]],knee:el,ankle:wr,toe:[bot[0],ymin+0.005,bot[2]+0.03],side,front:true,arm:true}}
const L={};
L.hindL=leg(1,C.legs.hind.z,C.legs.hind.hip,false);L.hindR=leg(-1,C.legs.hind.z,C.legs.hind.hip,false);
if(C.type==='quad'){L.frontL=leg(1,C.legs.front.z,C.legs.front.hip,true);L.frontR=leg(-1,C.legs.front.z,C.legs.front.hip,true)}
else{L.frontL=arm(1,C.arms.z,C.arms.shoulder);L.frontR=arm(-1,C.arms.z,C.arms.shoulder)}
// ---------- huesos ----------
const B=[];const bi={};
function bone(name,pos,parent,end,opts={}){const b={name,pos,parent,end,...opts};bi[name]=B.length;B.push(b);return b}
const pv=C.pelvis,ch=C.chest,hb=C.headBase,n=sp.length;
bone('Hips',sp[pv],null,sp[pv+1],{grp:'spine'});
let prev='Hips';for(let i=pv+1;i<ch;i++){bone('Spine'+(i-pv),sp[i],prev,sp[i+1],{grp:'spine'});prev='Spine'+(i-pv)}
bone('Chest',sp[ch],prev,sp[ch+1],{grp:'spine'});prev='Chest';
const necks=[];for(let i=ch+1;i<hb;i++){const nm='Neck'+(i-ch);bone(nm,sp[i],prev,sp[i+1],{grp:'neck'});necks.push(nm);prev=nm}
bone('Head',sp[hb],prev,sp[n-1],{grp:'head'});
const tails=[];prev='Hips';for(let i=pv-1;i>=1;i--){const nm='Tail'+(pv-i);bone(nm,sp[i],prev,sp[i-1],{grp:'tail'});tails.push(nm);prev=nm}
for(const [k,l] of Object.entries(L)){const par=l.front?'Chest':'Hips';const pre=(l.side>0?'L_':'R_')+(l.front?(l.arm?'Arm':'Front'):'Hind');
 const lo={grp:'limb',side:l.side,top:l.hip[1],hx:Math.abs(l.hip[0]),ky:l.knee[1]};bone(pre+'1',l.hip,par,l.knee,lo);bone(pre+'2',l.knee,pre+'1',l.ankle,lo);bone(pre+'3',l.ankle,pre+'2',l.toe,lo);l.names=[pre+'1',pre+'2',pre+'3']}
// ---------- pesos ----------
function segD(p,a,b){const ab=sub(b,a),t=Math.max(0,Math.min(1,dot(sub(p,a),ab)/Math.max(1e-9,dot(ab,ab))));return len(sub(p,add(a,mul(ab,t))))}
const NB=B.length,W=new Float32Array(NV*NB),OK=new Uint8Array(NV*NB);
for(let i=0;i<NV;i++){const p=V(i);for(let j=0;j<NB;j++){const b=B[j];let ok=1;
  if(b.grp==='limb'){if(p[0]*b.side<-0.005)ok=0;if(p[1]>b.top+0.1)ok=0;if(p[1]>b.ky&&p[0]*b.side<(C.mid||0.45)*b.hx)ok=0;if(p[0]*b.side<0.3*b.hx)ok=0}
  else if(b.grp!=='limb'){/* el cuerpo no toma la parte baja de las patas */ if(p[1]<0.6*Math.min(C.legs.hind.hip,(C.legs.front||C.legs.hind).hip)&&Math.abs(p[0])>0.03&&b.grp!=='head'&&b.grp!=='neck'&&b.grp!=='tail')ok=0}
  OK[i*NB+j]=ok;if(!ok)continue;const d=Math.max(0.006,segD(p,b.pos,b.end));W[i*NB+j]=1/(d*d*d*d)}}
// soldar vértices por posición para vecinos
const key=i=>P[3*i].toFixed(4)+','+P[3*i+1].toFixed(4)+','+P[3*i+2].toFixed(4);const kmap=new Map(),wid=new Int32Array(NV);
for(let i=0;i<NV;i++){const k=key(i);if(!kmap.has(k))kmap.set(k,kmap.size);wid[i]=kmap.get(k)}
const NW=kmap.size,nb=Array.from({length:NW},()=>new Set());
for(let t=0;t<IDX.length;t+=3){const a=wid[IDX[t]],b=wid[IDX[t+1]],c=wid[IDX[t+2]];nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b)}
function norm(Wt,rows,top4){for(let r=0;r<rows;r++){const o=r*NB;if(top4){const idx=[...Array(NB).keys()].sort((a,b)=>Wt[o+b]-Wt[o+a]);for(let k=4;k<NB;k++)Wt[o+idx[k]]=0}let s=0;for(let j=0;j<NB;j++)s+=Wt[o+j];if(s>0)for(let j=0;j<NB;j++)Wt[o+j]/=s}}
norm(W,NV,false);
// promedio por vértice soldado y suavizado
let WW=new Float32Array(NW*NB),cnt=new Float32Array(NW);for(let i=0;i<NV;i++){cnt[wid[i]]++;for(let j=0;j<NB;j++)WW[wid[i]*NB+j]+=W[i*NB+j]}
for(let w=0;w<NW;w++)for(let j=0;j<NB;j++)WW[w*NB+j]/=cnt[w];
for(let it=0;it<6;it++){const N2=new Float32Array(NW*NB);for(let w=0;w<NW;w++){const ns=[...nb[w]];for(let j=0;j<NB;j++){let s=0;for(const q of ns)s+=WW[q*NB+j];N2[w*NB+j]=0.5*WW[w*NB+j]+0.5*(ns.length?s/ns.length:WW[w*NB+j])}}WW=N2}
const WF=new Float32Array(NV*NB);for(let i=0;i<NV;i++)for(let j=0;j<NB;j++)WF[i*NB+j]=OK[i*NB+j]?WW[wid[i]*NB+j]:0;
norm(WF,NV,true);
const J=new Uint16Array(NV*4),WT=new Float32Array(NV*4);
for(let i=0;i<NV;i++){const o=i*NB;const idx=[...Array(NB).keys()].sort((a,b)=>WF[o+b]-WF[o+a]).slice(0,4);let s=0;idx.forEach((j,k)=>{J[i*4+k]=j;WT[i*4+k]=WF[o+j];s+=WF[o+j]});for(let k=0;k<4;k++)WT[i*4+k]/=s||1}
// ---------- nodos y skin ----------
const scene=root.listScenes()[0];const meshNode=root.listNodes().find(n=>n.getMesh());
const nodes=B.map(b=>doc.createNode(b.name));
B.forEach((b,j)=>{const par=b.parent?B[bi[b.parent]].pos:[0,0,0];nodes[j].setTranslation(sub(b.pos,par));if(b.parent)nodes[bi[b.parent]].addChild(nodes[j])});
const arm2=doc.createNode('Armature');arm2.addChild(nodes[0]);scene.addChild(arm2);
const ibm=new Float32Array(16*NB);B.forEach((b,j)=>{const m=[1,0,0,0,0,1,0,0,0,0,1,0,-b.pos[0],-b.pos[1],-b.pos[2],1];ibm.set(m,16*j)});
const skin=doc.createSkin('dino').setSkeleton(nodes[0]).setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(ibm).setBuffer(buf));nodes.forEach(n=>skin.addJoint(n));
meshNode.setSkin(skin);
prim.setAttribute('JOINTS_0',doc.createAccessor().setType('VEC4').setArray(J).setBuffer(buf)).setAttribute('WEIGHTS_0',doc.createAccessor().setType('VEC4').setArray(WT).setBuffer(buf));
// ---------- animaciones ----------
const R=C.run,FPS=30;const legs=Object.values(L);
const len3=(a,b)=>len(sub(a,b));
const spineB=B.filter(b=>b.grp==='spine'&&b.name!=='Hips').map(b=>b.name);
const hipH=C.legs.hind.hip;
function pose(){return {}}
function setR(po,nm,x,y,z){const r=po[nm]||(po[nm]=[0,0,0]);r[0]+=x||0;r[1]+=y||0;r[2]+=z||0}
// ciclo de carrera (amp 0..1)
function runPose(po,ph,amp,extra={}){const A=R.A*amp,K=R.K*amp,isB=C.type==='biped';
 for(const l of legs){let off;if(isB)off=l.arm?(l.side>0?Math.PI:0):(l.side>0?0:Math.PI);else off=(l.front?(l.side>0?Math.PI:0):(l.side>0?0:Math.PI));
  const f=ph+off,s=Math.sin(f),c=Math.cos(f);
  if(l.arm){setR(po,l.names[0],-0.25*s*amp-0.15);setR(po,l.names[1],-0.35-0.15*c*amp);setR(po,l.names[2],-0.2);continue}
  const sw=Math.pow(Math.max(0,c),1.3);const dir=l.front&&!isB?-1:1;
  setR(po,l.names[0],-A*s-(isB?0.1:0)+sw*0.15*amp*dir*-1);setR(po,l.names[1],dir*K*sw+ (isB?0.25*amp:0));setR(po,l.names[2],-dir*K*sw*0.75-(isB?0.2*amp:0)+0.25*Math.max(0,-s)*amp*(1-sw))}
 const b2=2*ph;setR(po,'Hips',0.025*Math.sin(b2+0.6)*amp,0.04*Math.sin(ph)*amp*(isB?1:0.6),0.03*Math.sin(ph)*amp);
 po.__y=(po.__y||0)-R.bob*Math.cos(b2)*amp;
 spineB.forEach((nm,i)=>setR(po,nm,-0.015*Math.sin(b2+0.6)*amp,-0.03*Math.sin(ph+i*0.3)*amp));
 tails.forEach((nm,i)=>setR(po,nm,R.tailP*Math.sin(b2-0.6-i*0.55)*amp-0.004*i*amp,R.tailY*Math.sin(ph-0.9-i*0.55)*amp*(0.7+0.12*i)));
 necks.forEach((nm,i)=>setR(po,nm,R.neck*Math.sin(b2-0.4-i*0.5)*amp,0.02*Math.sin(ph+0.5)*amp));
 setR(po,'Head',-R.neck*0.8*Math.sin(b2-0.2)*amp*necks.length*0.6,-0.04*Math.sin(ph+0.5)*amp)}
function crouch(po,k){ // agachado: baja el cuerpo manteniendo los pies en el suelo
 const dy=k*(C.duck||0.3)*hipH;po.__y=(po.__y||0)-dy;
 for(const l of legs){if(l.arm){setR(po,l.names[0],-0.5*k);setR(po,l.names[1],-0.5*k);continue}
  const Lh=len3(l.hip,l.knee)+len3(l.knee,l.ankle);const th=Math.acos(Math.max(0.2,Math.min(1,(Lh-dy)/Lh)));const dir=(l.front&&C.type==='quad')?-1:1;
  setR(po,l.names[0],-dir*th);setR(po,l.names[1],dir*2*th);setR(po,l.names[2],-dir*th)}
 const nd=C.neckDuck!==undefined?C.neckDuck:0.16;necks.forEach((nm,i)=>setR(po,nm,nd*k));setR(po,'Head',-nd*k*necks.length*0.55);
 setR(po,'Chest',0.06*k);tails.forEach((nm,i)=>setR(po,nm,-0.03*k))}
function idlePose(po,t,T){const w=2*Math.PI*t/T;setR(po,'Chest',0.012*Math.sin(w));po.__y=0.004*Math.sin(w);
 tails.forEach((nm,i)=>setR(po,nm,0.01*Math.sin(w-i*0.4),0.05*Math.sin(w*0.5-i*0.5)));necks.forEach((nm,i)=>setR(po,nm,0.02*Math.sin(w+0.8)));setR(po,'Head',-0.02*Math.sin(w+0.6),0.05*Math.sin(w*0.5))}
const clips={};
function bake(name,dur,fn,loop=true){const N=Math.round(dur*FPS)+1,times=[];const frames=[];for(let f=0;f<N;f++){const t=f/FPS;times.push(t);frames.push(fn(loop&&f===N-1?0:t))}clips[name]={times,frames}}
bake('Idle',4,t=>{const po={};idlePose(po,t,4);return po});
bake('Neck_Look',6,t=>{const po={};idlePose(po,t,6);const u=t/6,turn=Math.sin(Math.PI*Math.min(1,Math.max(0,(u-0.15)/0.7)))*0.55*Math.sin(2*Math.PI*u*1);necks.forEach(nm=>setR(po,nm,0,turn/Math.max(1,necks.length)*0.9));setR(po,'Head',0,turn*0.5);return po});
bake('Run',R.T,t=>{const po={};runPose(po,2*Math.PI*t/R.T,1);return po});
bake('Duck',R.T,t=>{const po={};runPose(po,2*Math.PI*t/R.T,0.6);crouch(po,1);return po});
// salto: despegue -> estirado -> encogido (se queda en la última pose)
function jumpPose(po,k1,k2){for(const l of legs){if(l.arm){setR(po,l.names[0],-0.5*k2);setR(po,l.names[1],-0.6*k2);continue}const dir=(l.front&&C.type==='quad')?-1:1;
  if(l.front&&C.type==='quad'){setR(po,l.names[0],-0.45*k1-0.65*k2);setR(po,l.names[1],0.9*k2);setR(po,l.names[2],-0.3*k2+0.2*k1)}
  else{setR(po,l.names[0],0.45*k1-0.55*k2);setR(po,l.names[1],0.2*k1+1.1*k2);setR(po,l.names[2],0.35*k1-0.75*k2)}}
 setR(po,'Hips',-0.12*k1+0.04*k2);tails.forEach((nm,i)=>setR(po,nm,-0.04*k1+0.06*k2));necks.forEach(nm=>setR(po,nm,-0.06*k1-0.03*k2));setR(po,'Head',0.05*k1+0.04*k2)}
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
bake('Jump',0.6,t=>{const po={};const k1=ease(t/0.12)*(1-ease((t-0.12)/0.22)),k2=ease((t-0.12)/0.25);jumpPose(po,k1,k2);tails.forEach((nm,i)=>setR(po,nm,0.03*Math.sin(t*9-i*0.6)*k2,0.05*Math.sin(t*7-i*0.6)*k2));return po},false);
// escribir clips
const nodeBy=Object.fromEntries(B.map((b,j)=>[b.name,nodes[j]]));
for(const [name,{times,frames}] of Object.entries(clips)){const anim=doc.createAnimation(name);const tAcc=doc.createAccessor().setType('SCALAR').setArray(new Float32Array(times)).setBuffer(buf);
 const names=new Set();frames.forEach(f=>Object.keys(f).forEach(k=>{if(k!=='__y')names.add(k)}));
 // todos los huesos con rotación (evita restos al mezclar)
 for(const b of B){const out=new Float32Array(times.length*4);frames.forEach((f,i)=>{const r=f[b.name]||[0,0,0];const q=quat.create();quat.fromEuler(q,r[0]*180/Math.PI,r[1]*180/Math.PI,r[2]*180/Math.PI);out.set(q,i*4)});
  const smp=doc.createAnimationSampler().setInput(tAcc).setOutput(doc.createAccessor().setType('VEC4').setArray(out).setBuffer(buf)).setInterpolation('LINEAR');
  anim.addSampler(smp).addChannel(doc.createAnimationChannel().setTargetNode(nodeBy[b.name]).setTargetPath('rotation').setSampler(smp))}
 const tr=new Float32Array(times.length*3);const hp=B[0].pos;frames.forEach((f,i)=>tr.set([hp[0],hp[1]+(f.__y||0),hp[2]],i*3));
 const smp=doc.createAnimationSampler().setInput(tAcc).setOutput(doc.createAccessor().setType('VEC3').setArray(tr).setBuffer(buf)).setInterpolation('LINEAR');
 anim.addSampler(smp).addChannel(doc.createAnimationChannel().setTargetNode(nodes[0]).setTargetPath('translation').setSampler(smp))}
await io.write(OUT,doc);
fs.writeFileSync(OUT+'.json',JSON.stringify({bones:B.map(b=>({n:b.name,p:b.pos.map(v=>+v.toFixed(3)),par:b.parent}))},null,0));
console.log('ok',NAME,'huesos',NB,'cola',tails.length,'cuello',necks.length);
