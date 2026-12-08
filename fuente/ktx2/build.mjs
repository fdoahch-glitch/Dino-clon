// Uso: node build.mjs <carpeta www>
// Idempotente: los GLB que ya son KTX2 se dejan igual.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { ktx2 } from 'babylonpress-ktx2-encoder/gltf-transform';
import { encodeToKTX2 } from 'babylonpress-ktx2-encoder';

const www = path.resolve(process.argv[2] || '../../www');
const jsDir = path.join(www, 'js');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

async function imageDecoder(buffer) {
  const im = sharp(buffer), md = await im.metadata();
  const raw = await im.ensureAlpha().raw().toBuffer();
  return { width: md.width, height: md.height, data: new Uint8Array(raw) };
}

const cache = new Map();
async function toKtx2(b64, label) {
  if (cache.has(b64)) return cache.get(b64);
  const doc = await io.readBinary(new Uint8Array(Buffer.from(b64, 'base64')));
  const texs = doc.getRoot().listTextures();
  if (!texs.length || doc.getRoot().listExtensionsUsed().some(e => e.extensionName === 'KHR_texture_basisu')) {
    cache.set(b64, b64); return b64;
  }
  const t0 = Date.now();
  await doc.transform(ktx2({ isUASTC: true, generateMipmap: true, needSupercompression: true, imageDecoder }));
  const out = Buffer.from(await io.writeBinary(doc)).toString('base64');
  console.log(label, texs.map(t => t.getSize().join('x')).join(' '), Math.round(b64.length * 0.75 / 1024) + 'KB ->', Math.round(out.length * 0.75 / 1024) + 'KB', ((Date.now() - t0) / 1000).toFixed(0) + 's');
  cache.set(b64, out); return out;
}

// 1) GLB de fichas/dinos: js/drChi_*.js  (s.textContent="<base64>")
for (const f of fs.readdirSync(jsDir).filter(n => /^drChi_.*\.js$/.test(n))) {
  const p = path.join(jsDir, f); let s = fs.readFileSync(p, 'utf8');
  const m = s.match(/s\.textContent="([A-Za-z0-9+/=]+)"/);
  if (!m) continue;
  const o = await toKtx2(m[1], f);
  if (o !== m[1]) fs.writeFileSync(p, s.replace(m[1], () => o));
}
// 2) GLB como data URI dentro de bloque2.js (hielo, huevo, alien, arco, pterodáctilo…)
{
  const p = path.join(jsDir, 'bloque2.js'); let s = fs.readFileSync(p, 'utf8');
  const re = /data:model\/gltf-binary;base64,([A-Za-z0-9+/=]+)/g;
  const found = [...s.matchAll(re)]; let i = 0;
  const outs = [];
  for (const m of found) outs.push(await toKtx2(m[1], 'bloque2#' + (i++)));
  let k = 0;
  s = s.replace(re, () => 'data:model/gltf-binary;base64,' + outs[k++]);
  fs.writeFileSync(p, s);
}
// 2b) Texturas sueltas (WebP en objetos JS) -> "ktx2:<base64>"  [GKD, CHD: "t" color y "n" normales; REXD: "t":[color,ao,normal,ojos]]
async function webpToKtx2(b64, { normal = false, srgb = true } = {}) {
  const out = await encodeToKTX2(new Uint8Array(Buffer.from(b64, 'base64')),
    { isUASTC: true, generateMipmap: true, needSupercompression: true, isNormalMap: normal, isPerceptual: srgb, imageDecoder });
  return 'ktx2:' + Buffer.from(out).toString('base64');
}
{
  const p = path.join(jsDir, 'bloque2.js'); let s = fs.readFileSync(p, 'utf8');
  const WEBP = 'data:image/webp;base64,';
  const grab = async (obj, key, opt, from = 0) => {          // reemplaza "key":"data:image/webp..." dentro de const obj={...
    const a = s.indexOf('const ' + obj + '={'); if (a < 0) throw new Error('falta ' + obj);
    const k = s.indexOf('"' + key + '":"' + WEBP, a); if (k < 0) return;
    const st = k + key.length + 4 + WEBP.length, en = s.indexOf('"', st);
    const r = await webpToKtx2(s.slice(st, en), opt);
    s = s.slice(0, k) + '"' + key + '":"' + r + s.slice(en); console.log(obj + '.' + key, '->', Math.round(r.length * 0.75 / 1024) + 'KB');
  };
  if (s.includes('const GKD={') && s.includes('"t":"' + WEBP)) {
    await grab('GKD', 't', { srgb: true }); await grab('GKD', 'n', { normal: true, srgb: false });
    await grab('CHD', 't', { srgb: true }); await grab('CHD', 'n', { normal: true, srgb: false });
  }
  const ra = s.indexOf('const REXD={');
  const tk = s.indexOf('"t":[', ra);
  if (ra >= 0 && tk >= 0 && s.startsWith(WEBP, tk + 6)) {
    const en = s.indexOf(']', tk), arr = JSON.parse(s.slice(tk + 4, en + 1));
    const opts = [{ srgb: true }, { srgb: false }, { normal: true, srgb: false }, { srgb: true }];
    const res = []; for (let i = 0; i < arr.length; i++) res.push(await webpToKtx2(arr[i].slice(WEBP.length), opts[i]));
    s = s.slice(0, tk + 4) + JSON.stringify(res) + s.slice(en + 1); console.log('REXD.t ->', res.map(x => Math.round(x.length * 0.75 / 1024) + 'KB').join(' '));
  }
  // cargadores de esas texturas
  const mkOld = 'const im=new Image;im.onload=()=>{t.image=im;t.needsUpdate=true};im.src=src;return t};D3._t=mk(D3.t)';
  const mkNew = 'if(src.slice(0,5)==="ktx2:"){const c=new T.CompressedTexture([],4,4);c.image=null;c.anisotropy=8;c.colorSpace=lin?T.LinearSRGBColorSpace:T.SRGBColorSpace;const K=window.drGetKTX2&&window.drGetKTX2();const bin=atob(src.slice(5)),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);if(K)K.parse(u8.buffer,r=>{c.mipmaps=r.mipmaps;c.image=r.image;c.format=r.format;c.type=r.type;c.minFilter=r.minFilter;c.magFilter=r.magFilter;c.generateMipmaps=false;c.needsUpdate=true},e=>console.warn("KTX2",e));return c}const im=new Image;im.onload=()=>{t.image=im;t.needsUpdate=true};im.src=src;return t};D3._t=mk(D3.t)';
  if (s.includes(mkOld)) s = s.replace(mkOld, () => mkNew);
  const ldOld = 'const ld=(i,fn)=>{const im=new Image;im.onload=()=>{const t=new T.Texture(im);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;fn(t)};im.src=REXD.t[i]};';
  const ldNew = 'const ld=(i,fn)=>{const src=REXD.t[i];if(src.slice(0,5)==="ktx2:"){const K=window.drGetKTX2&&window.drGetKTX2();if(!K)return;const bin=atob(src.slice(5)),u8=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u8[k]=bin.charCodeAt(k);K.parse(u8.buffer,t=>{t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;fn(t)},e=>console.warn("KTX2",e));return}const im=new Image;im.onload=()=>{const t=new T.Texture(im);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;fn(t)};im.src=src};';
  if (s.includes(ldOld)) s = s.replace(ldOld, () => ldNew);
  fs.writeFileSync(p, s);
}
// 3) Cargador KTX2 + transcodificador Basis (misma copia de three 0.186)
const jsm = path.resolve('node_modules/three/examples/jsm');
const dst = path.join(www, 'three', 'ktx2');
for (const rel of ['loaders/KTX2Loader.js', 'utils/WorkerPool.js', 'libs/ktx-parse.module.js', 'libs/zstddec.module.js', 'math/ColorSpaces.js']) {
  fs.mkdirSync(path.dirname(path.join(dst, 'jsm', rel)), { recursive: true });
  fs.copyFileSync(path.join(jsm, rel), path.join(dst, 'jsm', rel));
}
fs.mkdirSync(path.join(dst, 'basis'), { recursive: true });
for (const f of ['basis_transcoder.js', 'basis_transcoder.wasm']) fs.copyFileSync(path.join(jsm, 'libs/basis', f), path.join(dst, 'basis', f));
fs.writeFileSync(path.join(dst, 'drKtx2.js'),
`import { KTX2Loader } from './jsm/loaders/KTX2Loader.js';
class DR_KTX2Loader extends KTX2Loader {
  constructor(m) { super(m); this.setTranscoderPath(new URL('./basis/', import.meta.url).href); this.setWorkerLimit(2); }
}
window.DR_KTX2Loader = DR_KTX2Loader;
`);
// 4) index.html: cargar el módulo antes de bloque2
const ip = path.join(www, 'index.html'); let h = fs.readFileSync(ip, 'utf8');
const tag = '<script type="module" src="three/ktx2/drKtx2.js"></script>\n';
if (!h.includes('three/ktx2/drKtx2.js')) {
  const anchor = '<script type="module" src="js/bloque2.js"></script>';
  if (!h.includes(anchor)) throw new Error('no encuentro bloque2 en index.html');
  h = h.replace(anchor, () => tag + anchor); fs.writeFileSync(ip, h);
}
console.log('listo');
