// opt.mjs in.glb out.glb : texturas WebP (color 2048, normales 1024, rugosidad 1024) + mallas cuantizadas
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {quantize,prune,dedup,resample,textureCompress} from '@gltf-transform/functions';
import sharp from 'sharp';
const [,,IN,OUT,BC]=process.argv;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc=await io.read(IN);
await doc.transform(resample({tolerance:1e-4}),prune(),dedup());
const mat=doc.getRoot().listMaterials()[0];
async function enc(tex,size,q,lossless){if(!tex)return;let img=sharp(Buffer.from(tex.getImage()));const m=await img.metadata();const s=Math.min(size,m.width);
 const out=await img.resize(s,s,{kernel:'lanczos3'}).webp(lossless?{nearLossless:true,quality:q}:{quality:q,smartSubsample:true,effort:6}).toBuffer();tex.setImage(out).setMimeType('image/webp');console.log(tex.getName(),m.width,'->',s,(out.length/1024|0)+'KB')}
await enc(mat.getBaseColorTexture(),+(BC||2048),90);
await enc(mat.getNormalTexture(),1024,92);
// acabado mate de caricatura (como los dinos del juego): rugosidad 0,3+0,7·R y la mitad del metal
const mr=mat.getMetallicRoughnessTexture();
if(mr){const {data,info}=await sharp(Buffer.from(mr.getImage())).removeAlpha().raw().toBuffer({resolveWithObject:true});for(let i=0;i<data.length;i+=info.channels){data[i+1]=Math.round(77+0.7*data[i+1]);data[i+2]=Math.round(data[i+2]*0.5)}
 mr.setImage(await sharp(data,{raw:info}).png().toBuffer()).setMimeType('image/png');await enc(mr,1024,88)}
else mat.setRoughnessFactor(0.68).setMetallicFactor(0);
await doc.transform(quantize({quantizePosition:14,quantizeNormal:10,quantizeTexcoord:14,quantizeWeight:8}));
await io.write(OUT,doc);
const fs=await import('fs');console.log('ok',OUT,(fs.statSync(OUT).size/1024/1024).toFixed(2),'MB');
