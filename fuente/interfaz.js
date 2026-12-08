/* ===== Interfaz de menús elegible (8-dic): Actual · 3D en vivo · CSS/SVG =====
   - "Actual" (por defecto) no cambia nada.
   - "CSS/SVG" y "3D en vivo" ponen sobre cada pantalla pintada una piel responsiva a pantalla completa.
     Los botones nuevos llaman a los botones originales (misma lógica del juego).
   - Paneles con contenido vivo (perfil, accesorios, piezas, mascotas, bitácora) se muestran como
     "ventana" escalada del panel original, para no perder sus marcas, candados y números.
   - La escena 3D solo dibuja mientras se ve un menú; en carrera se detiene y su contexto WebGL se libera. */
(function(){
"use strict";
const KEY="drUIStyle",$=id=>document.getElementById(id),Q=(r,s)=>r&&r.querySelector(s);
let mode="actual";try{mode=localStorage.getItem(KEY)||"actual"}catch(e){}
if(!/^(actual|css|3d)$/.test(mode))mode="actual";
const isNew=()=>mode!=="actual";

/* ---------- arte original como blob (evita repetir data: gigantes en CSS) ---------- */
const BL=new Map();
function blobURL(src){if(!src||src.slice(0,5)!=="data:")return src||"";let u=BL.get(src);if(u)return u;
 try{const c=src.indexOf(","),mt=src.slice(5,src.indexOf(";")),b=atob(src.slice(c+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);u=URL.createObjectURL(new Blob([a],{type:mt}))}catch(e){u=src}
 BL.set(src,u);return u}
/* recorte de una imagen: r=[x,y,w,h] en % de la imagen */
function crop(src,r,cls){const d=document.createElement("div");d.className="uiCrop "+(cls||"");d.dataset.r=r.join(",");if(src)setCrop(d,src);return d}
function setCrop(d,src){const r=d.dataset.r.split(",").map(Number),u=blobURL(src);if(d.dataset.u===u)return;d.dataset.u=u;
 d.style.backgroundImage="url("+u+")";d.style.backgroundSize=(10000/r[2])+"% "+(10000/r[3])+"%";
 d.style.backgroundPosition=(r[2]>=100?0:r[0]/(100-r[2])*100)+"% "+(r[3]>=100?0:r[1]/(100-r[3])*100)+"%";
 const im=new Image();im.onload=()=>{d.style.aspectRatio=(im.naturalWidth*r[2])/(im.naturalHeight*r[3])};im.src=u}

/* ---------- estilos ---------- */
const css=document.createElement("style");css.id="drUICSS";css.textContent=`
body:not([data-ui]) .uiSkin{display:none!important}
body[data-ui] #drStage{visibility:hidden!important}
body[data-ui] #drHome>.drHBlur{display:none!important}
body[data-ui] #drHome{background:#0d3a1a!important}
body[data-ui] #drComp>img,body[data-ui] #drComp>.drCH,body[data-ui] #drRed>img,body[data-ui] #drRed>.drCH{visibility:hidden!important}
body[data-ui] .aScr>.aBlur,body[data-ui] .aFill{display:none!important}
body[data-ui] .aScr.uiFull>.aStage{visibility:hidden!important}
body[data-ui] .aScr.uiWinS>.aStage{position:absolute!important;left:0!important;top:0!important;margin:0!important;transform-origin:0 0!important;border-radius:0!important;box-shadow:none!important;z-index:3!important}
.uiSkin{position:absolute;inset:0;z-index:5;overflow:hidden;--u:min(1vw,.5dvh);font-family:'Trebuchet MS','Arial Rounded MT Bold','Roboto',system-ui,sans-serif;color:#fff;user-select:none;-webkit-user-select:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.aScr>.uiSkin{z-index:1}
.uiBg{position:absolute;inset:0;overflow:hidden;background:linear-gradient(#2e8fe0,#9bdcff 55%,#5aa43a 56%,#2f6e22)}
.uiBg>canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}
body[data-ui="3d"]:not(.ui3dFail) .uiBg>.uiSvg{display:none}
.uiSvg{position:absolute;inset:0;width:100%;height:100%}
.uiSvg svg{position:absolute;left:0;width:100%;display:block}
.uiSvg .sky{top:0;height:100%}.uiSvg .front{bottom:0;height:38%}
.uiFg{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:max(env(safe-area-inset-top),calc(var(--u)*2.5)) max(env(safe-area-inset-right),calc(var(--u)*3)) max(env(safe-area-inset-bottom),calc(var(--u)*3)) max(env(safe-area-inset-left),calc(var(--u)*3));box-sizing:border-box;gap:calc(var(--u)*2.2)}
.uiCol{width:100%;max-width:calc(var(--u)*118);display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*2.2);min-height:0}
.uiFlex{flex:1 1 0;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;position:relative}
.uiTop{width:100%;display:flex;align-items:center;justify-content:space-between;gap:calc(var(--u)*2);flex:none}
.uiCrop{background-repeat:no-repeat;max-width:100%;max-height:100%}
.uiTxt{font-weight:900;color:#ffe733;-webkit-text-stroke:calc(var(--u)*.9) #6e3508;paint-order:stroke fill;text-shadow:0 calc(var(--u)*.8) 0 #6e3508,0 calc(var(--u)*1.4) calc(var(--u)*1.5) #0007;line-height:1.02;text-align:center;letter-spacing:.01em}
/* letrero de madera con hojas */
.uiSign{position:relative;flex:none;padding:calc(var(--u)*2.2) calc(var(--u)*7) calc(var(--u)*2.6);border-radius:calc(var(--u)*5);background:linear-gradient(#b8742e,#8a4b1a 55%,#6f3a12);border:calc(var(--u)*.9) solid #4a2209;box-shadow:inset 0 calc(var(--u)*.9) 0 #e7a85d,inset 0 calc(-1*var(--u)*1.2) 0 #4f260b,0 calc(var(--u)*1.6) calc(var(--u)*2.5) #0008;text-align:center;max-width:100%;box-sizing:border-box}
.uiSign:before,.uiSign:after{content:"";position:absolute;top:50%;width:calc(var(--u)*13);height:calc(var(--u)*13);transform:translateY(-55%);background:radial-gradient(ellipse 30% 55% at 30% 50%,#6fd03a 0 60%,transparent 62%),radial-gradient(ellipse 30% 55% at 70% 40%,#3fa12a 0 60%,transparent 62%),radial-gradient(ellipse 28% 50% at 50% 70%,#2f8a22 0 60%,transparent 62%);pointer-events:none;filter:drop-shadow(0 2px 2px #0006)}
.uiSign:before{left:calc(var(--u)*-6)}.uiSign:after{right:calc(var(--u)*-6);transform:translateY(-55%) scaleX(-1)}
.uiSign .uiTxt{font-size:calc(var(--u)*8.5)}
.uiTop .uiSign{flex:0 1 auto;min-width:0;padding-left:calc(var(--u)*5);padding-right:calc(var(--u)*5)}
.uiPad{flex:none;height:calc(var(--u)*3)}
.uiSign small{display:block;color:#fff3cf;font-weight:800;font-size:calc(var(--u)*3.4);text-shadow:0 1px 0 #4a2209;margin-top:calc(var(--u)*.8)}
/* botones */
.uiB{position:relative;display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*2.2);border:calc(var(--u)*.8) solid #4a2209;border-radius:calc(var(--u)*4.5);padding:calc(var(--u)*2.4) calc(var(--u)*4);font:inherit;font-weight:900;font-size:calc(var(--u)*5.6);color:#fff;-webkit-text-stroke:calc(var(--u)*.55) #0006;paint-order:stroke fill;text-shadow:0 calc(var(--u)*.5) 0 #0006;cursor:pointer;box-shadow:inset 0 calc(var(--u)*1.2) 0 #fff6,inset 0 calc(-1*var(--u)*1.4) 0 #0004,0 calc(var(--u)*1.3) 0 #3a1a06,0 calc(var(--u)*2.4) calc(var(--u)*2.4) #0007;transition:transform .1s,filter .1s;box-sizing:border-box;line-height:1.05;text-align:center;flex:none}
.uiB:active{transform:translateY(calc(var(--u)*.9)) scale(.98);filter:brightness(1.12)}
.uiB i{font-style:normal;font-size:1.3em;-webkit-text-stroke:0;filter:drop-shadow(0 2px 1px #0006)}
.uiO{background:linear-gradient(#ffb43a,#f07a12 60%,#d25a06)}.uiG{background:linear-gradient(#8fe04a,#42a822 60%,#2c8216)}.uiBl{background:linear-gradient(#5fd0ff,#1f86e0 60%,#1665b8)}.uiP{background:linear-gradient(#d68bff,#9b3fe0 60%,#7a22c0)}.uiW{background:linear-gradient(#c98a46,#9a5a22 60%,#7a4214)}.uiS{background:linear-gradient(#bcb6a8,#8f897a 60%,#6f6a5d)}
.uiBack{width:calc(var(--u)*13);height:calc(var(--u)*13);padding:0;border-radius:50%;font-size:calc(var(--u)*7)}
.uiRound{display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*.6);background:none;border:0;padding:0;font:inherit;cursor:pointer;color:#fff}
.uiRound b{display:grid;place-items:center;width:calc(var(--u)*15);height:calc(var(--u)*15);border-radius:50%;font-size:calc(var(--u)*8);background:radial-gradient(circle at 50% 35%,#d08d45,#8a4b1a 70%);border:calc(var(--u)*.8) solid #4a2209;box-shadow:inset 0 calc(var(--u)*.8) 0 #f0b878,0 calc(var(--u)*1.2) calc(var(--u)*1.6) #0008;position:relative}
.uiRound span{font-weight:900;font-size:calc(var(--u)*3.4);padding:calc(var(--u)*.5) calc(var(--u)*2);border-radius:calc(var(--u)*3);background:linear-gradient(#9a5a22,#6f3a12);border:calc(var(--u)*.45) solid #4a2209;text-shadow:0 1px 0 #000a;white-space:nowrap}
.uiRound:active b{transform:scale(.93)}
.uiMid{container-type:size}.uiMid .uiRound b{width:min(calc(var(--u)*15),12.5cqh);height:min(calc(var(--u)*15),12.5cqh);font-size:min(calc(var(--u)*8),6.6cqh)}.uiMid .uiRound span{font-size:min(calc(var(--u)*3.4),3.3cqh)}.uiMid .uiSide{gap:min(calc(var(--u)*1.6),1.2cqh)!important}
.uiDot{position:absolute;right:-8%;top:-8%;min-width:1.5em;height:1.5em;border-radius:1em;background:#e8262b;border:2px solid #fff;font-size:calc(var(--u)*3.2);display:grid;place-items:center;font-weight:900;color:#fff;font-style:normal}
.uiPill{display:flex;align-items:center;gap:calc(var(--u)*1.5);padding:calc(var(--u)*1) calc(var(--u)*1.2) calc(var(--u)*1) calc(var(--u)*1);border-radius:99px;background:linear-gradient(#4a2a10,#2a1606);border:calc(var(--u)*.7) solid #d9a441;box-shadow:0 calc(var(--u)*.8) calc(var(--u)*1.5) #0008;font-weight:900;font-size:calc(var(--u)*5.2);cursor:pointer;color:#fff;font-family:inherit}
.uiPill .co{width:1.25em;height:1.25em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6a8,#ffc21a 45%,#c27a00);border:2px solid #8a5200;display:grid;place-items:center;font-size:.8em;color:#8a5200}
.uiPill .pl{width:1.15em;height:1.15em;border-radius:50%;background:linear-gradient(#8fe04a,#2c8216);display:grid;place-items:center;font-size:.85em;border:2px solid #1d5a0e}
.uiPanel{position:relative;border-radius:calc(var(--u)*5);padding:calc(var(--u)*4);box-sizing:border-box;background:linear-gradient(#2c8fa0,#16606e);border:calc(var(--u)*1.1) solid #4a2209;box-shadow:inset 0 0 0 calc(var(--u)*1) #c98a46,inset 0 calc(var(--u)*2) calc(var(--u)*3) #fff3,0 calc(var(--u)*2) calc(var(--u)*4) #0009;width:100%}
.uiStone{border-radius:calc(var(--u)*3.5);background:linear-gradient(#e0c79a,#b99868);border:calc(var(--u)*.7) solid #6b4a24;box-shadow:inset 0 calc(var(--u)*.8) 0 #fff6,inset 0 calc(-1*var(--u)*.8) 0 #0003;color:#5a3410;text-align:center;padding:calc(var(--u)*2.4)}
.uiHero{position:relative;height:100%;max-width:100%}
.uiHero img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
.uiHeroBox{position:relative;height:100%;width:100%;display:flex;align-items:flex-end;justify-content:center}
body[data-ui="3d"]:not(.ui3dFail) .ui3dHide{visibility:hidden}
.uiFade{-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 62%,transparent 100%);mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 62%,transparent 100%)}
.uiFadeB{-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}
.uiWinWrap{flex:1 1 0;min-height:0;width:100%;container-type:size;display:grid;place-items:center}
.uiWin{width:min(100cqw,calc(100cqh*var(--ar)));aspect-ratio:var(--ar);border-radius:calc(var(--u)*4);box-shadow:0 calc(var(--u)*2) calc(var(--u)*5) #000a}
.uiCards{display:grid;grid-template-columns:repeat(3,1fr);gap:calc(var(--u)*2.2);width:100%}
.uiCard{display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*1.4);padding:calc(var(--u)*2.4) calc(var(--u)*1.6);border-radius:calc(var(--u)*4);background:linear-gradient(#5cc23a,#2f8a1e);border:calc(var(--u)*.8) solid #4a2209;box-shadow:inset 0 calc(var(--u)*1) 0 #b6ff8a88,0 calc(var(--u)*1.5) calc(var(--u)*2.5) #0008;cursor:pointer;color:#fff;font:inherit;text-align:center}
.uiCard h4{margin:0;font-size:calc(var(--u)*4.2);font-weight:900;line-height:1.05;color:#ffe733;-webkit-text-stroke:calc(var(--u)*.5) #4a2209;paint-order:stroke fill}
.uiCard p{margin:0;font-size:calc(var(--u)*3);font-weight:800;line-height:1.15}
.uiCard .ic{font-size:calc(var(--u)*11);line-height:1}
.uiCard .go{width:100%;padding:calc(var(--u)*1.4) 0;border-radius:calc(var(--u)*2.5);background:linear-gradient(#5ee34a,#1f9a14);border:calc(var(--u)*.6) solid #0e4d08;font-size:calc(var(--u)*5)}
.uiCard:active{transform:scale(.97)}
.uiSmoke{animation:uiSmoke 7s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes uiSmoke{0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:.85}100%{transform:translate(30px,-170px) scale(2.4);opacity:0}}
.uiCloud{animation:uiCloud 60s linear infinite}
@keyframes uiCloud{from{transform:translateX(-120px)}to{transform:translateX(520px)}}
.uiFly{animation:uiFly 26s linear infinite}
@keyframes uiFly{0%{transform:translate(-80px,0)}50%{transform:translate(240px,-30px)}100%{transform:translate(520px,10px)}}
.uiFall{animation:uiFall .8s linear infinite}
@keyframes uiFall{to{stroke-dashoffset:-40}}
.uiSway{animation:uiSway 5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
@keyframes uiSway{from{transform:rotate(-2deg)}to{transform:rotate(2.5deg)}}
.uiLava{animation:uiLava 2.4s ease-in-out infinite alternate}
@keyframes uiLava{from{opacity:.65}to{opacity:1}}
@keyframes uiBob{50%{transform:translateY(-2.2%)}}
.uiBob{animation:uiBob 3.2s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.uiSmoke,.uiCloud,.uiFly,.uiFall,.uiSway,.uiLava,.uiBob{animation:none}}
/* selector en el engranaje */
#uiSelRow{margin-top:10px}#uiSelRow .r{display:flex;gap:6px}#uiSelRow button{flex:1;padding:9px 4px;border:2px solid #d5b56b;border-radius:10px;background:#31583a;color:#fffbe6;font-weight:800;font-size:13px}#uiSelRow button.on{background:linear-gradient(#ffb43a,#d25a06);border-color:#fff3b0}
#uiSelRow h3{margin:0 0 6px}
@media (orientation:landscape) and (min-aspect-ratio:4/3){.uiSkin{--u:min(.5vw,.36dvh)}.uiSvg .front{height:26%}}
`;
document.head.appendChild(css);

/* ---------- fondo SVG (modo CSS/SVG) ---------- */
function palm(x,y,s,flip){const k=flip?-1:1;let l="";const ang=[-70,-40,-12,15,42,70,100,-100];
 for(const a of ang){const r=a*Math.PI/180,dx=Math.sin(r)*60*k,dy=-Math.cos(r)*35+20;l+='<path d="M0 0 Q'+(dx*.5)+' '+(dy-25)+' '+dx+' '+dy+' Q'+(dx*.55)+' '+(dy-8)+' 0 4Z" fill="'+(a%20?"#2f8a22":"#47a92c")+'"/>'}
 return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-4 0 Q'+(8*k)+' 60 '+(-6*k)+' 150 L'+(8*k)+' 150 Q'+(20*k)+' 60 4 0Z" fill="#7a4a1e"/><g class="uiSway">'+l+'</g></g>'}
let svgN=0;
function svgBg(){const N="u"+(++svgN);const smoke=[0,1.4,2.8,4.2,5.6].map(d=>'<circle class="uiSmoke" style="animation-delay:-'+d+'s" cx="98" cy="300" r="16" fill="#cfc8c0"/>').join("");
 const clouds=[[0,120,1],[-25,190,.7],[-45,80,.8]].map((c,i)=>'<g class="uiCloud" style="animation-delay:'+c[0]+'s;animation-duration:'+(55+i*12)+'s"><g transform="translate(0 '+c[1]+') scale('+c[2]+')"><ellipse cx="0" cy="0" rx="40" ry="16" fill="#fff"/><ellipse cx="-22" cy="4" rx="26" ry="12" fill="#fff"/><ellipse cx="18" cy="-8" rx="24" ry="15" fill="#fff"/><ellipse cx="0" cy="8" rx="44" ry="8" fill="#e3f1ff"/></g></g>').join("");
 const ptero=(d,y,s)=>'<g class="uiFly" style="animation-delay:-'+d+'s"><g transform="translate(0 '+y+') scale('+s+')"><path d="M0 0 L-18 -8 L-30 -2 L-12 2 L-4 6 L6 4 L14 -2 L28 -10 L32 -4 L12 6 L4 8Z" fill="#6b3a26"/></g></g>';
 const sky='<svg class="sky" viewBox="0 0 400 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="uiSk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f74d6"/><stop offset=".45" stop-color="#6cc4ff"/><stop offset=".62" stop-color="#c9ecff"/><stop offset=".72" stop-color="#fff0c4"/></linearGradient><radialGradient id="uiSun"><stop offset="0" stop-color="#fffbe0"/><stop offset=".3" stop-color="#fff3a0" stop-opacity=".9"/><stop offset="1" stop-color="#fff3a0" stop-opacity="0"/></radialGradient><linearGradient id="uiVo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a3a1e"/><stop offset="1" stop-color="#4a2a1e"/></linearGradient><linearGradient id="uiMt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb2d8"/><stop offset="1" stop-color="#a9d3ea"/></linearGradient><linearGradient id="uiCl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c8a66"/><stop offset="1" stop-color="#4c5a3a"/></linearGradient><linearGradient id="uiGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc444"/><stop offset="1" stop-color="#3d8424"/></linearGradient></defs>'+
 '<rect width="400" height="900" fill="url(#uiSk)"/><circle cx="310" cy="190" r="120" fill="url(#uiSun)"/>'+clouds+
 '<path d="M-10 560 L40 470 L80 500 L140 420 L200 480 L250 440 L300 490 L360 430 L410 480 L410 600 L-10 600Z" fill="url(#uiMt)" opacity=".9"/>'+
 smoke+'<path d="M-20 580 L70 318 Q98 300 126 318 L230 580Z" fill="url(#uiVo)"/><path class="uiLava" d="M78 322 Q98 312 118 322 L112 360 Q104 340 100 380 Q94 345 86 365Z" fill="#ff7a1a"/><path class="uiLava" d="M86 330 L70 420 L80 418 L92 350Z M110 330 L132 440 L122 440 L104 352Z" fill="#ffb02e" opacity=".9"/>'+
 ptero(3,250,1)+ptero(14,300,.7)+ptero(20,210,.55)+
 '<path d="M150 610 L170 470 Q200 455 240 470 L250 520 L300 480 Q330 470 350 490 L370 610Z" fill="url(#uiCl)"/><path class="uiFall" d="M205 470 L205 610 M215 470 L215 610 M225 472 L225 610 M318 485 L318 610 M328 485 L328 610" stroke="#e8f7ff" stroke-width="7" stroke-dasharray="14 6" opacity=".9"/>'+
 '<path d="M-10 600 Q30 560 70 585 Q110 545 150 580 Q190 550 230 585 Q270 548 310 580 Q350 552 410 580 L410 900 L-10 900Z" fill="#2f7d2a"/><path d="M-10 650 Q60 620 120 640 Q200 615 280 645 Q340 625 410 640 L410 900 L-10 900Z" fill="url(#uiGr)"/>'+
 palm(30,600,1.05,false)+palm(372,610,1.2,true)+palm(330,640,.8,true)+palm(70,650,.75,false)+
 '<ellipse cx="200" cy="760" rx="160" ry="26" fill="#9a8a6a" opacity=".55"/></svg>';
 const fr=(x,s,c)=>'<g transform="translate('+x+' 300) scale('+s+')" class="uiSway">'+[-60,-30,0,30,60].map(a=>'<path transform="rotate('+a+')" d="M0 0 Q-14 -60 0 -120 Q14 -60 0 0Z" fill="'+c+'"/>').join("")+'</g>';
 const flower=(x,y,s,c)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+[0,72,144,216,288].map(a=>'<ellipse transform="rotate('+a+')" cx="0" cy="-12" rx="7" ry="13" fill="'+c+'"/>').join("")+'<circle r="5" fill="#ffe14a"/></g>';
 const front='<svg class="front" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice"><ellipse cx="60" cy="300" rx="70" ry="26" fill="#6d6d66"/><ellipse cx="350" cy="296" rx="60" ry="22" fill="#76766e"/>'+fr(20,1,"#2f8a22")+fr(380,1.1,"#3a9a28")+fr(70,.7,"#47a92c")+fr(330,.75,"#2f8a22")+flower(40,240,1.2,"#e8262b")+flower(360,230,1.3,"#ff8a1a")+flower(95,262,.9,"#e8262b")+flower(300,262,.8,"#ffcf1a")+'</svg>';
 const d=document.createElement("div");d.className="uiSvg";d.setAttribute("aria-hidden","true");d.innerHTML=(sky+front).replace(/id="ui(\w+)"/g,'id="ui$1'+N+'"').replace(/url\(#ui(\w+)\)/g,'url(#ui$1'+N+')');return d}

/* ---------- utilidades de pieles ---------- */
const vis=e=>!!e&&e.isConnected&&getComputedStyle(e).display!=="none";
const clickO=(root,sel)=>{const b=Q(root,sel);if(b){b.click();return true}return false};
function btn(cls,html,fn,aria){const b=document.createElement("button");b.type="button";b.className=cls;b.innerHTML=html;if(aria)b.setAttribute("aria-label",aria);b.addEventListener("click",e=>{e.stopPropagation();try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}fn()});return b}
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function sign(t,sub,size){const s=el("div","uiSign");s.innerHTML='<div class="uiTxt" style="font-size:calc(var(--u)*'+(size||8.5)+')">'+t+"</div>"+(sub?"<small>"+sub+"</small>":"");return s}
function topBar(back,right){const t=el("div","uiTop");t.appendChild(back?btn("uiB uiW uiBack","⬅",back,"Volver"):el("span"));if(right)t.appendChild(right);else t.appendChild(el("span","",'<span style="display:inline-block;width:calc(var(--u)*13)"></span>'));return t}
function skinBase(host,name){const s=el("div","uiSkin");s.dataset.s=name;const bg=el("div","uiBg");bg.appendChild(svgBg());s.appendChild(bg);const fg=el("div","uiFg");s.appendChild(fg);
 for(const ev of["pointerdown","pointerup","pointermove","touchstart","touchend"])s.addEventListener(ev,e=>e.stopPropagation());host.appendChild(s);return{s,bg,fg}}

const SK=[];/* {name,host(),build(),sync(),view,hero,win} */
const aScr=id=>()=>$(id);
const aOn=id=>()=>{const e=$(id);return!!e&&e.classList.contains("on")};

/* INICIO */
SK.push({name:"home",z:19,host:()=>$("drHome"),on:()=>{const h=$("drHome");return!!h&&h.style.display!=="none"&&vis(h)},hero3d:true,
 build(k){const H=$("drHome"),st=$("drStage"),go=d=>()=>clickO(st,'[data-dr="'+d+'"]');const{s,fg}=skinBase(H,"home");
  const coins=btn("uiPill",'<span class="co">$</span><span class="v">0</span><span class="pl">+</span>',go("coins"),"Monedas");
  const mus=btn("uiRound",'<b style="width:calc(var(--u)*12);height:calc(var(--u)*12);font-size:calc(var(--u)*6);background:radial-gradient(circle at 50% 35%,#c98bff,#7a22c0 70%)">♫</b>',go("music"),"Sonido");
  const top=el("div","uiTop");top.append(coins,mus);
  const logo=el("div","uiSign");logo.style.marginTop="calc(var(--u)*1)";logo.innerHTML='<div style="font-size:calc(var(--u)*7);line-height:1;margin-bottom:calc(var(--u)*.5)">🐾</div><div class="uiTxt" style="font-size:calc(var(--u)*15);color:#8fe04a;-webkit-text-stroke-color:#2a4a0a;text-shadow:0 calc(var(--u)*1) 0 #2a4a0a,0 calc(var(--u)*2) calc(var(--u)*2) #0008">DinoRun</div><small style="font-size:calc(var(--u)*3.3)">Inspirado en el libro<br><b style="color:#ffe733;font-size:1.2em">Huellas: Dinosaurios chilenos</b><br>de Marité Villablanca</small>';
  const mid=el("div","uiFlex uiMid");mid.style.alignItems="stretch";
  const heroBox=el("div","uiHeroBox ui3dHide uiHeroSlot");const hero=el("div","uiHero uiBob");heroBox.appendChild(hero);mid.appendChild(heroBox);
  const side=el("div");side.className="uiSide";side.style.cssText="position:absolute;right:0;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:calc(var(--u)*1.6);align-items:center";
  const R=[["perfil","🦖","Mi Perfil"],["tienda","🛒","Tienda"],["mis","📜","Misiones"],["mundos","🌎","Mundos"],["rank","🏆","Ranking"]];
  for(const r of R){const b=btn("uiRound","<b>"+r[1]+(r[0]==="mis"?'<i class="uiDot" style="display:none"></i>':"")+"</b><span>"+r[2]+"</span>",go(r[0]),r[2]);side.appendChild(b)}
  mid.appendChild(side);
  const row=el("div");row.style.cssText="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:calc(var(--u)*2);width:100%;flex:none";
  row.append(btn("uiB uiO",'<i>▶</i><span>Jugar<br>Solo</span>',go("solo")),btn("uiB uiG",'<i>📖</i><span>Modo<br>Historia</span>',go("hist")),btn("uiB uiBl",'<i>🦕</i><span>Competir</span>',go("comp")));
  [...row.children].forEach(b=>{b.style.cssText="flex-direction:column;gap:calc(var(--u)*.6);min-width:0;font-size:calc(var(--u)*5.2);padding:calc(var(--u)*2.2) calc(var(--u)*1);min-height:calc(var(--u)*22)"});
  const col=el("div","uiCol");col.style.flex="1 1 0";col.append(top,logo,mid,row);
  col.appendChild(el("div","uiPad"));fg.appendChild(col);
  k.v={coins:Q(coins,".v"),dot:Q(side,".uiDot"),hero,heroBox};k.heroSlot=heroBox},
 sync(k){const c=$("drCoinFix");if(c&&k.v.coins.textContent!==c.textContent)k.v.coins.textContent=c.textContent;
  const d=Q($("drStage"),".drMisDot"),dt=d&&getComputedStyle(d).display!=="none"?d.textContent:"";if(k.v.dot.textContent!==dt){k.v.dot.textContent=dt;k.v.dot.style.display=dt?"grid":"none"}
  if(mode==="css"){const L=[...document.querySelectorAll("#drStage .drRider")],sig=L.map(i=>i.src.length+":"+i.src.slice(-24)).join("|");
   if(k.v.sig!==sig){k.v.sig=sig;k.v.hero.innerHTML="";const b=L[0];if(b){k.v.hero.style.aspectRatio=(b.naturalWidth||760)+"/"+(b.naturalHeight||708);for(const i of L){const im=new Image();im.alt="";im.src=blobURL(i.src);k.v.hero.appendChild(im)}}}}}});

/* PERFIL (ventana sobre el panel original: avatar, nombre, estadísticas y dinos) */
SK.push({name:"perfil",z:9e9,host:aScr("aPerfil"),on:aOn("aPerfil"),win:{rect:[2.5,9.8,95,67],W:941,H:1672},
 build(k){const H=$("aPerfil"),go=d=>()=>clickO(H,'.aH[data-h="'+d+'"]');const{fg}=skinBase(H,"perfil");H.classList.add("uiWinS");
  const col=el("div","uiCol");col.style.flex="1 1 0";col.appendChild(topBar(go("back"),null));Q(col,".uiTop").insertBefore(sign("🐾 Mi Perfil"),Q(col,".uiTop").lastChild);
  const ww=el("div","uiWinWrap"),w=el("div","uiWin");ww.appendChild(w);col.appendChild(ww);k.winEl=w;
  const row=el("div");row.style.cssText="display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*3);width:100%;flex:none";
  row.append(btn("uiB uiW",'<i>🦴</i>Colección',go("cole")),btn("uiB uiS",'<i>📔</i>Bitácora',go("bita")));col.appendChild(row);
  col.appendChild(el("div","uiPad"));fg.appendChild(col)}});

/* COLECCIÓN */
SK.push({name:"cole",z:9e9,host:aScr("aColeccion"),on:aOn("aColeccion"),
 build(k){const H=$("aColeccion"),go=d=>()=>clickO(H,'.aH[data-h="'+d+'"]');const{fg}=skinBase(H,"cole");H.classList.add("uiFull");
  const col=el("div","uiCol");col.style.flex="1 1 0";const t=topBar(go("cBack"),null);col.appendChild(t);col.appendChild(sign("Mi Colección<br>de Explorador","",8));
  const box=el("div","uiFlex");box.style.cssText+=";flex-direction:column;gap:calc(var(--u)*4.5)";
  for(const r of[["cAcc","🎒","Accesorios","uiW"],["cPie","💎","Piezas especiales","uiBl"],["cMas","🦕","Mis mascotas","uiO"]]){const b=btn("uiB "+r[3],'<i style="font-size:1.9em">'+r[1]+"</i><span>"+r[2]+"</span>",go(r[0]));b.style.cssText="width:100%;justify-content:flex-start;padding:calc(var(--u)*4) calc(var(--u)*6);font-size:calc(var(--u)*7.4)";box.appendChild(b)}
  col.appendChild(box);col.appendChild(el("div","uiPad"));fg.appendChild(col)}});

/* ACCESORIOS / PIEZAS / MASCOTAS / BITÁCORA (ventana) */
function winScreen(name,id,title,sub,back,rect,W,H,foot){SK.push({name,z:9e9,host:aScr(id),on:aOn(id),win:{rect,W,H},
 build(k){const Hh=$(id);const{fg}=skinBase(Hh,name);Hh.classList.add("uiWinS");
  const col=el("div","uiCol");col.style.flex="1 1 0";const t=topBar(()=>clickO(Hh,'.aH[data-h="'+back+'"]'),null);t.insertBefore(sign(title,sub,title.length>14?6.4:8),t.lastChild);col.appendChild(t);
  const ww=el("div","uiWinWrap"),w=el("div","uiWin");ww.appendChild(w);col.appendChild(ww);k.winEl=w;
  if(foot){const f=el("div","uiSign");f.innerHTML='<div class="uiTxt" style="font-size:calc(var(--u)*4.6);color:#fff">'+foot+"</div>";f.style.padding="calc(var(--u)*2) calc(var(--u)*5)";col.appendChild(f)}
  col.appendChild(el("div","uiPad"));fg.appendChild(col)}})}
winScreen("acc","aAccesorios","🎒 Accesorios","Mi colección de explorador","sBack",[5,26.5,90,56],941,1672);
winScreen("pie","aPiezas","💎 Piezas especiales","Mi colección de explorador","sBack",[3,29.5,94,53],941,1672);
winScreen("mas","aMascotas","🦕 Mis mascotas","Mi colección de explorador","sBack",[2.5,26.5,95,52],941,1672);
winScreen("bita","aBitacora","Bitácora del Paleontólogo","Aquí anotas tus descubrimientos en Dino Run","bBack",[2,27.5,96,60.5],1536,2752,"¡Descubre, colecciona y completa tu bitácora!");

/* GAME OVER */
SK.push({name:"defeat",z:9e9,host:aScr("aDefeat"),on:aOn("aDefeat"),
 build(k){const H=$("aDefeat"),go=d=>()=>clickO(H,'.aH[data-h="'+d+'"]');const{fg}=skinBase(H,"defeat");H.classList.add("uiFull");
  const col=el("div","uiCol");col.style.cssText+=";flex:1 1 0;justify-content:center";
  const p=el("div","uiPanel");p.style.cssText+=";display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*3.4)";
  p.innerHTML='<div style="font-size:calc(var(--u)*13);margin-top:calc(var(--u)*-11);filter:drop-shadow(0 3px 3px #0008)">💀</div>';
  p.appendChild(sign("¡Game Over!","",10));
  const m=el("div","uiTxt","¡Lo siento!<br>Intenta de nuevo.");m.style.cssText="font-size:calc(var(--u)*6);color:#fff;-webkit-text-stroke-color:#0b3a44;text-shadow:0 2px 0 #0b3a44";p.appendChild(m);
  const sc=el("div","uiStone",'<div style="font-weight:900;font-size:calc(var(--u)*5)">Tu puntuación</div><div class="uiTxt v" style="font-size:calc(var(--u)*13)">0</div>');sc.style.width="88%";p.appendChild(sc);
  const b1=btn("uiB uiO",'<i>🔄</i>Volver a jugar',go("dRetry")),b2=btn("uiB uiP",'<i>➕</i><span>Revivir<br><small style="font-size:.7em">🪙 <span class="k">100</span> monedas</small></span>',go("dRev")),b3=btn("uiB uiBl",'<i>🏠</i>Menú principal',go("dHome"));
  for(const b of[b1,b2,b3]){b.style.width="92%";p.appendChild(b)}
  col.appendChild(p);fg.appendChild(col);k.v={sc:Q(sc,".v"),k:Q(b2,".k")}},
 sync(k){const a=($("drDefeatScore")||{}).textContent||"0",c=($("drReviveCost")||{}).textContent||"100";if(k.v.sc.textContent!==a)k.v.sc.textContent=a;if(k.v.k.textContent!==c)k.v.k.textContent=c}});

/* NUEVO RÉCORD */
SK.push({name:"record",z:9e9,host:aScr("aRecord"),on:aOn("aRecord"),hero3d:true,
 build(k){const H=$("aRecord"),go=d=>()=>clickO(H,'.aH[data-h="'+d+'"]');const{fg}=skinBase(H,"record");H.classList.add("uiFull");
  const col=el("div","uiCol");col.style.flex="1 1 0";const hb=el("div","uiFlex uiHeroSlot");const img=Q(H,".aStage>img");const c=crop(img&&img.src,[4,0,92,35.5],"uiFade ui3dHide");c.style.height="100%";hb.appendChild(c);col.appendChild(hb);
  col.appendChild(sign("¡Nuevo Récord!","",9));
  const sc=el("div","uiStone",'<div style="display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*3)"><span style="font-size:calc(var(--u)*12)">🏆</span><div><div style="font-weight:900;font-size:calc(var(--u)*5)">Puntaje</div><div class="uiTxt v" style="font-size:calc(var(--u)*13)">0</div></div></div>');sc.style.width="90%";col.appendChild(sc);
  const st=el("div","uiStone");st.style.cssText+=";width:90%;display:grid;grid-template-columns:repeat(3,1fr);gap:calc(var(--u)*2);font-weight:900;font-size:calc(var(--u)*4)";
  st.innerHTML=[["eggs","🥚","Huevos"],["fos","🦴","Fósiles"],["coins","🪙","Monedas"]].map(x=>'<div><div style="font-size:calc(var(--u)*7)">'+x[1]+"</div>"+x[2]+'<div class="uiTxt" data-k="'+x[0]+'" style="font-size:calc(var(--u)*7)">0</div></div>').join("");col.appendChild(st);
  const b1=btn("uiB uiO",'<i>🔄</i>Volver a jugar',go("rRetry")),b2=btn("uiB uiBl",'<i>🏠</i>Menú principal',go("rHome"));b1.style.width=b2.style.width="86%";col.append(b1,b2);col.appendChild(el("div","uiPad"));fg.appendChild(col);k.heroSlot=hb;k.v={sc:Q(sc,".v"),st}},
 sync(k){const H=$("aRecord"),g=t=>((Q(H,'.aT[data-t="'+t+'"]')||{}).textContent||"0");const v=g("score");if(k.v.sc.textContent!==v)k.v.sc.textContent=v;for(const x of["eggs","fos","coins"]){const e=Q(k.v.st,'[data-k="'+x+'"]'),y=g(x);if(e.textContent!==y)e.textContent=y}}});

/* NUEVA FICHA */
SK.push({name:"ficha",z:9e9,host:aScr("aFicha"),on:aOn("aFicha"),hero3d:true,
 build(k){const H=$("aFicha");const{fg}=skinBase(H,"ficha");H.classList.add("uiFull");
  const col=el("div","uiCol");col.style.flex="1 1 0";col.appendChild(sign("¡Nueva ficha<br>de dinosaurio!","",9));
  const hb=el("div","uiFlex uiHeroSlot");const img=Q(H,".aStage>img");const c=crop(img&&img.src,[8,20,84,54],"uiFade ui3dHide");c.style.height="100%";hb.appendChild(c);col.appendChild(hb);
  const b=btn("uiB uiO",'<i>🐾</i>Desbloquear dinosaurio',()=>clickO(H,'.aH[data-h="fGo"]'));b.style.cssText="width:92%;font-size:calc(var(--u)*6.4);padding:calc(var(--u)*4)";col.appendChild(b);
  col.appendChild(el("div","uiPad"));fg.appendChild(col);k.heroSlot=hb}});

/* COMPETIR */
SK.push({name:"comp",z:24,host:()=>$("drComp"),on:()=>{const e=$("drComp");return!!e&&e.style.display==="flex"},
 build(k){const H=$("drComp"),go=d=>()=>clickO(H,'.drCH[data-c="'+d+'"]');const{fg}=skinBase(H,"comp");
  const col=el("div","uiCol");col.style.flex="1 1 0";const t=topBar(go("back"),null);col.appendChild(t);
  const hb=el("div","uiFlex");const c=crop(($("drCompArt")||{}).src,[4,4,92,34],"uiFadeB");c.style.height="100%";hb.appendChild(c);col.appendChild(hb);
  const cards=el("div","uiCards");
  const C=[["local","🎮","Competir local","Compite en el mismo dispositivo","uiG"],["red","📶","Red local","Juega en tu red local (Wi-Fi)","uiG"],["online","🌐","Multijugador online","Juega con amigos","uiBl"]];
  for(const x of C){const b=btn("uiCard",'<h4>'+x[2]+'</h4><p>'+x[3]+'</p><div class="ic">'+x[1]+'</div><div class="go">▶</div>',go(x[0]),x[2]);if(x[0]==="online"){b.style.background="linear-gradient(#4fb0f0,#1a66b8)"}cards.appendChild(b)}
  col.appendChild(cards);const b=btn("uiB uiW",'<i>⬅</i>Volver',go("back"));b.style.width="60%";col.appendChild(b);col.appendChild(el("div","uiPad"));fg.appendChild(col);k.heroSlot=hb}});

/* MULTIJUGADOR (red local) */
SK.push({name:"red",z:24,host:()=>$("drRed"),on:()=>{const e=$("drRed");return!!e&&e.style.display==="flex"},
 build(k){const H=$("drRed"),go=d=>()=>clickO(H,'.drCH[data-r="'+d+'"]');const{fg}=skinBase(H,"red");
  const col=el("div","uiCol");col.style.flex="1 1 0";col.appendChild(topBar(go("volver"),null));
  const hb=el("div","uiFlex");const c=crop(($("drRedArt")||{}).src,[0,0,100,24],"uiFadeB");c.style.cssText+=";height:100%;border-radius:calc(var(--u)*5)";hb.appendChild(c);col.appendChild(hb);
  col.appendChild(sign("Multijugador","Elige qué quieres hacer:",10));
  const b1=btn("uiB uiO",'<i style="font-size:1.6em">🎮</i>Crear Sala',go("crear")),b2=btn("uiB uiBl",'<i style="font-size:1.6em">👥</i>Unirse a Sala',go("unir"));
  for(const b of[b1,b2]){b.style.cssText="width:94%;font-size:calc(var(--u)*8.4);padding:calc(var(--u)*5.5) calc(var(--u)*4)";col.appendChild(b)}
  const b3=btn("uiB uiW",'<i>⬅</i>Volver',go("volver"));b3.style.width="56%";col.appendChild(b3);
  col.appendChild(el("div","uiPad"));fg.appendChild(col)}});

/* ---------- ventana: coloca el panel original dentro del hueco responsivo ---------- */
function fitWin(k){const H=k.host(),st=Q(H,".aStage"),w=k.winEl;if(!st||!w)return;const[x,y,ww,hh]=k.win.rect;
 w.style.setProperty("--ar",String((k.win.W*ww)/(k.win.H*hh)));
 const r=w.getBoundingClientRect(),hr=H.getBoundingClientRect(),sw=st.offsetWidth,sh=st.offsetHeight;if(!sw||!sh||!r.width)return;
 const s=r.width/(sw*ww/100),tx=r.left-hr.left-sw*x/100*s,ty=r.top-hr.top-sh*y/100*s;
 const tf="translate("+tx.toFixed(2)+"px,"+ty.toFixed(2)+"px) scale("+s.toFixed(5)+")",cp="inset("+y+"% "+(100-x-ww)+"% "+(100-y-hh)+"% "+x+"% round "+(2.2/s).toFixed(2)+"%)";
 if(st.style.transform!==tf)st.style.transform=tf;if(st.style.clipPath!==cp){st.style.clipPath=cp;st.style.webkitClipPath=cp}}
function unWin(){for(const k of SK){if(!k.win)continue;const H=k.host(),st=H&&Q(H,".aStage");if(st){st.style.transform="";st.style.clipPath="";st.style.webkitClipPath=""}}}

/* ---------- escena 3D en vivo ---------- */
const U3={ok:null,R:null,sc:null,cam:null,alan:null,mix:null,clk:null,raf:0,slot:null,idle:0,upd:[],hero:null,camD:9,offX:0,offY:0};
function cTex(w,h,fn){const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);const T=window.THREE,t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function u3Build(){const T=window.THREE;if(!T||!window.GLTFLoaderLocal)return false;if(U3.sc)return true;
 const sc=new T.Scene();U3.sc=sc;U3.clk=new T.Clock();sc.fog=new T.Fog(0xbfe6ff,40,170);
 const cam=new T.PerspectiveCamera(42,.5,.1,600);U3.cam=cam;
 /* cielo */
 const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{},vertexShader:"varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"varying vec3 vP;void main(){float h=vP.y;vec3 top=vec3(.09,.42,.86),mid=vec3(.45,.78,1.),hor=vec3(1.,.93,.75);vec3 c=mix(hor,mid,smoothstep(-.02,.18,h));c=mix(c,top,smoothstep(.18,.75,h));vec3 sd=normalize(vec3(.5,.35,-1.));float s=max(dot(vP,sd),0.);c+=vec3(1.,.9,.6)*(pow(s,40.)*1.2+pow(s,6.)*.25);gl_FragColor=vec4(c,1.);}"});
 const sky=new T.Mesh(new T.SphereGeometry(400,32,16),skyM);sky.renderOrder=-1;sc.add(sky);
 /* luces */
 sc.add(new T.HemisphereLight(0xcfeaff,0x4a7a2a,1.35));const sun=new T.DirectionalLight(0xfff0d0,2.6);sun.position.set(12,22,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-8;sun.shadow.camera.right=8;sun.shadow.camera.top=8;sun.shadow.camera.bottom=-8;sun.shadow.camera.near=1;sun.shadow.camera.far=60;sun.shadow.bias=-.0004;sun.shadow.radius=4;sc.add(sun);
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const flat=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,flatShading:true,roughness:.9,metalness:0},o||{}));
 /* suelo con colinas */
 const gG=new T.PlaneGeometry(260,260,90,90);gG.rotateX(-Math.PI/2);const gp=gG.attributes.position,cols=[];const cA=new T.Color(0x5fae33),cB=new T.Color(0x3d8a24),cC=new T.Color(0x86c34a),tc=new T.Color();
 for(let i=0;i<gp.count;i++){const x=gp.getX(i),z=gp.getZ(i),d=Math.hypot(x,z+10);let y=Math.sin(x*.08)*Math.cos(z*.07)*1.2+Math.sin(x*.21+z*.13)*.35;if(z<-16.5&&z>-28.5)y=-.25;gp.setY(i,y-.02);const n=Math.sin(x*.7)*Math.cos(z*.6)*.5+.5;tc.copy(cA).lerp(n>.6?cC:cB,Math.abs(n-.5)*1.6);cols.push(tc.r,tc.g,tc.b)}
 gG.setAttribute("color",new T.Float32BufferAttribute(cols,3));gG.computeVertexNormals();const ground=new T.Mesh(gG,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));ground.receiveShadow=true;sc.add(ground);
 /* roca bajo Alan */
 const rk=new T.CylinderGeometry(1.7,2.1,.9,11,2);const rp=rk.attributes.position;for(let i=0;i<rp.count;i++){rp.setX(i,rp.getX(i)*rnd(.9,1.08));rp.setZ(i,rp.getZ(i)*rnd(.9,1.08));if(rp.getY(i)>.3)rp.setY(i,rp.getY(i)+rnd(-.06,.06))}rk.computeVertexNormals();
 const rock=new T.Mesh(rk,flat(0x8d8a7e));rock.position.y=.42;rock.castShadow=rock.receiveShadow=true;sc.add(rock);const moss=new T.Mesh(new T.CylinderGeometry(1.62,1.7,.08,11),flat(0x5aa83a));moss.position.y=.9;moss.receiveShadow=true;sc.add(moss);
 /* texturas */
 const leafT=cTex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle="#3b9a2a";g.beginPath();g.moveTo(0,h/2);g.quadraticCurveTo(w*.5,-h*.15,w,h/2);g.quadraticCurveTo(w*.5,h*1.15,0,h/2);g.fill();g.strokeStyle="#2a6a1c";g.lineWidth=3;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();g.strokeStyle="#6fd04a";g.lineWidth=2;for(let x=12;x<w-10;x+=12){g.beginPath();g.moveTo(x,h/2);g.lineTo(x+16,h*.12);g.moveTo(x,h/2);g.lineTo(x+16,h*.88);g.stroke()}});
 const puff=cTex(128,128,(g,w,h)=>{const r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(.6,"rgba(255,255,255,.7)");r.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=r;g.fillRect(0,0,w,h)});
 const fallT=cTex(64,256,(g,w,h)=>{g.fillStyle="#bfe8ff";g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.fillStyle="rgba(255,255,255,"+rnd(.3,.9)+")";g.fillRect(rnd(0,w),rnd(0,h),rnd(2,6),rnd(20,60))}});fallT.wrapS=fallT.wrapT=T.RepeatWrapping;
 const leafM=new T.MeshStandardMaterial({map:leafT,alphaTest:.5,side:T.DoubleSide,roughness:.8});
 /* palmeras */
 function palmT(x,z,s){const g=new T.Group();const k=rnd(-.8,.8),pts=[];for(let i=0;i<=6;i++){const t=i/6;pts.push(new T.Vector3(Math.sin(t*1.4)*k,t*6,Math.sin(t*1.1)*k*.5))}
  const cur=new T.CatmullRomCurve3(pts),tr=new T.Mesh(new T.TubeGeometry(cur,16,.22,7),flat(0x7a4f28));tr.castShadow=true;g.add(tr);const top=pts[6];
  for(let i=0;i<9;i++){const L=new T.PlaneGeometry(3.6,.9,10,1);L.translate(1.8,0,0);L.rotateX(-Math.PI/2);const lp=L.attributes.position;for(let j=0;j<lp.count;j++){const u=lp.getX(j)/3.6;lp.setY(j,u*.5-u*u*1.9)}L.computeVertexNormals();
   const m=new T.Mesh(L,leafM);m.rotation.y=i/9*Math.PI*2+rnd(-.2,.2);m.rotation.z=rnd(-.1,.25);m.position.copy(top);m.castShadow=true;g.add(m)}
  g.position.set(x,0,z);g.scale.setScalar(s);g.userData.ph=rnd(0,6);sc.add(g);U3.upd.push(t=>{g.rotation.z=Math.sin(t*.7+g.userData.ph)*.025});return g}
 /* helecho/arbusto */
 function fern(x,z,s){const g=new T.Group();for(let i=0;i<7;i++){const L=new T.PlaneGeometry(1.6,.45,6,1);L.translate(.8,0,0);L.rotateX(-Math.PI/2);const lp=L.attributes.position;for(let j=0;j<lp.count;j++){const u=lp.getX(j)/1.6;lp.setY(j,u*.9-u*u*.8)}L.computeVertexNormals();const m=new T.Mesh(L,leafM);m.rotation.y=i/7*Math.PI*2+rnd(-.2,.2);g.add(m)}g.position.set(x,0,z);g.scale.setScalar(s);sc.add(g);return g}
 function bush(x,z,s,c){const g=new T.Group();for(let i=0;i<4;i++){const b=new T.Mesh(new T.IcosahedronGeometry(rnd(.6,1),1),flat(c||[0x3f9a2a,0x2f7d22,0x56b236][i%3]));b.position.set(rnd(-.8,.8),rnd(.3,.8),rnd(-.6,.6));b.castShadow=true;g.add(b)}g.position.set(x,0,z);g.scale.setScalar(s);sc.add(g)}
 function flower(x,z,c){const g=new T.Group();for(let i=0;i<5;i++){const p=new T.Mesh(new T.SphereGeometry(.13,6,4),flat(c,{emissive:c,emissiveIntensity:.15}));p.scale.set(1,.4,1.8);p.position.set(Math.cos(i*1.26)*.16,0,Math.sin(i*1.26)*.16);p.rotation.y=-i*1.26;g.add(p)}const cc=new T.Mesh(new T.SphereGeometry(.08,6,4),flat(0xffe14a));g.add(cc);g.position.set(x,.45,z);sc.add(g)}
 /* roca */
 function stone(x,z,s){const m=new T.Mesh(new T.DodecahedronGeometry(1,0),flat(0x8a877a));m.position.set(x,s*.35,z);m.scale.set(s*rnd(.8,1.3),s*rnd(.5,.8),s);m.rotation.y=rnd(0,3);m.castShadow=m.receiveShadow=true;sc.add(m)}
 /* montañas lejanas */
 for(let i=0;i<9;i++){const h=rnd(18,34),m=new T.Mesh(new T.ConeGeometry(rnd(14,22),h,7,3),flat(0x6f9fc4));const p=m.geometry.attributes.position;for(let j=0;j<p.count;j++)if(p.getY(j)<h/2-.1){p.setX(j,p.getX(j)*rnd(.85,1.15));p.setZ(j,p.getZ(j)*rnd(.85,1.15))}m.geometry.computeVertexNormals();m.position.set(-90+i*24+rnd(-6,6),h/2-2,-110+rnd(-10,10));sc.add(m)}
 /* volcán */
 const VX=-15,VZ=-64,vH=27,vG=new T.CylinderGeometry(3.4,21,vH,14,6,true);const vp=vG.attributes.position,vc=[],c1=new T.Color(0x7a3a1e),c2=new T.Color(0x4a2a1e);for(let j=0;j<vp.count;j++){const y=vp.getY(j);if(y<vH/2-.1&&y>-vH/2+.1){vp.setX(j,vp.getX(j)*rnd(.9,1.1));vp.setZ(j,vp.getZ(j)*rnd(.9,1.1))}const t=(y+vH/2)/vH;tc.copy(c2).lerp(c1,t);vc.push(tc.r,tc.g,tc.b)}vG.setAttribute("color",new T.Float32BufferAttribute(vc,3));vG.computeVertexNormals();
 const vol=new T.Mesh(vG,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1}));vol.position.set(VX,vH/2-2,VZ);sc.add(vol);
 const lava=new T.Mesh(new T.CircleGeometry(3.3,14),new T.MeshBasicMaterial({color:0xff7a1a,fog:false}));lava.rotation.x=-Math.PI/2;lava.position.set(VX,vH-2.3,VZ);sc.add(lava);
 for(let i=0;i<4;i++){const a=rnd(-.9,.9),len=rnd(10,20),st=new T.Mesh(new T.PlaneGeometry(1.1,len),new T.MeshBasicMaterial({color:i%2?0xff9a2a:0xff6a10,fog:false,side:T.DoubleSide}));st.position.set(VX+Math.sin(a)*6.5,vH-2-len*.45,VZ+Math.cos(a)*6.5+4);st.rotation.set(-.55,a,0);sc.add(st)}
 const lavaL=new T.PointLight(0xff6a10,30,40);lavaL.position.set(VX,vH+2,VZ+4);sc.add(lavaL);
 const smokeM=[];for(let i=0;i<14;i++){const m=new T.SpriteMaterial({map:puff,color:0xb8b0aa,transparent:true,depthWrite:false,opacity:.8});const s=new T.Sprite(m);s.userData.t=i/14;sc.add(s);smokeM.push(s)}
 U3.upd.push((t,dt)=>{lava.material.color.setHSL(.06,1,.5+Math.sin(t*2)*.06);lavaL.intensity=26+Math.sin(t*3)*6;for(const s of smokeM){let u=(s.userData.t+t*.045)%1;s.position.set(VX+u*12+Math.sin(u*6+s.userData.t*9)*2,vH-1+u*26,VZ);const k=4+u*16;s.scale.set(k,k,1);s.material.opacity=Math.min(1,u*6)*(1-u)*.85}});
 /* valle: acantilado con cascadas detrás de Alan, poza y río */
 const clG=new T.BoxGeometry(60,6,5,22,4,2);const cp=clG.attributes.position,ccol=[],k1=new T.Color(0xb39a6a),k2=new T.Color(0x6e5a3a);for(let j=0;j<cp.count;j++){cp.setX(j,cp.getX(j)+rnd(-.4,.4));cp.setY(j,cp.getY(j)+rnd(-.35,.35));cp.setZ(j,cp.getZ(j)+rnd(-.7,.7)+Math.sin(cp.getX(j)*.3)*1.2);tc.copy(k2).lerp(k1,(cp.getY(j)+3)/6);ccol.push(tc.r,tc.g,tc.b)}clG.setAttribute("color",new T.Float32BufferAttribute(ccol,3));clG.computeVertexNormals();
 const cl=new T.Mesh(clG,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1}));cl.position.set(0,2.6,-31);cl.receiveShadow=true;sc.add(cl);
 const clTop=new T.Mesh(new T.BoxGeometry(61,1,7,12,1,2),flat(0x4f9a2e));clTop.position.set(0,5.8,-31.5);sc.add(clTop);
 const falls=[];for(const fx of[-9,-6.6,3,9.5]){const w=fx===3?3.2:1.8,f=new T.Mesh(new T.PlaneGeometry(w,5.8),new T.MeshBasicMaterial({map:fallT.clone(),transparent:true,opacity:.93}));f.material.map.needsUpdate=true;f.material.map.repeat.set(w/2,1);f.position.set(fx,2.9,-28.2);sc.add(f);falls.push(f)}
 const pool=new T.Mesh(new T.PlaneGeometry(64,12,1,1),new T.MeshStandardMaterial({color:0x3fb7e0,roughness:.15,metalness:.15,emissive:0x0a3a55,emissiveIntensity:.25}));pool.rotation.x=-Math.PI/2;pool.position.set(0,.12,-22.5);sc.add(pool);
 const mist=[];for(let i=0;i<12;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puff,color:0xffffff,transparent:true,depthWrite:false,opacity:.35}));s.userData.t=i/12;s.userData.x=[-9,-6.6,3,9.5][i%4];sc.add(s);mist.push(s)}
 U3.upd.push((t)=>{for(const f of falls)f.material.map.offset.y=(t*1.3)%1;for(const s of mist){const u=(s.userData.t+t*.12)%1;s.position.set(s.userData.x+Math.sin(u*5)*.6,.4+u*2.6,-26.5);s.scale.setScalar(1.6+u*3);s.material.opacity=(1-u)*.45}});
 /* jungla sobre el acantilado y colinas lejanas */
 for(let i=0;i<18;i++){const x=-24+i*2.8+rnd(-.8,.8);const b=new T.Group();for(let j=0;j<3;j++){const m=new T.Mesh(new T.IcosahedronGeometry(rnd(1.4,2.2),1),flat([0x3f9a2a,0x2f7d22,0x56b236][(i+j)%3]));m.position.set(rnd(-1,1),rnd(.5,1.5),rnd(-1.5,1));b.add(m)}b.position.set(x*1.25,6.1,-32.5);sc.add(b)}
 for(let i=0;i<7;i++){const h=rnd(7,12),m=new T.Mesh(new T.SphereGeometry(1,10,6),flat(0x3f8a3a));m.scale.set(rnd(12,18),h,8);m.position.set(-40+i*14,0,-48+rnd(-4,4));sc.add(m)}
 /* nubes */
 const clouds=[];for(let i=0;i<10;i++){const g=new T.Group();for(let j=0;j<4;j++){const s=new T.Sprite(new T.SpriteMaterial({map:puff,color:0xffffff,transparent:true,depthWrite:false,fog:false,opacity:.95}));s.position.set(j*4-6+rnd(-1,1),rnd(-1,1.5),0);s.scale.setScalar(rnd(7,11));g.add(s)}g.position.set(rnd(-120,120),rnd(34,60),rnd(-160,-90));g.userData.v=rnd(.6,1.4);sc.add(g);clouds.push(g)}
 U3.upd.push((t,dt)=>{for(const g of clouds){g.position.x+=g.userData.v*dt;if(g.position.x>140)g.position.x=-140}});
 /* vegetación */
 const PL=[[-6.5,-4,1.15],[7,-5,1.2],[-10,-9,1.3],[11,-11,1.25],[-14,-15,1.2],[15,-15,1.3],[-4,-25,1.1],[6,-26,1.2],[-12,-26,1.25],[14,-27,1.15]];for(const p of PL){const g=palmT(p[0],0,p[2]);if(p[1]<-20){g.position.y=6.2;g.position.z=p[1]-6}else g.position.z=p[1]}
 for(let i=0;i<46;i++){const x=rnd(-16,16),z=rnd(-16,4);if(Math.hypot(x,z)<2.8)continue;fern(x,z,rnd(.8,1.6))}
 for(let i=0;i<16;i++){const x=(i%2?1:-1)*rnd(4.5,18),z=rnd(-16,-2);bush(x,z,rnd(.8,1.5))}
 for(let i=0;i<26;i++){const x=rnd(-10,10),z=rnd(-8,3);if(Math.hypot(x,z)<2.6)continue;flower(x,z,[0xe8262b,0xff8a1a,0xffcf1a,0xd63fd0][i%4])}
 for(let i=0;i<14;i++){const x=rnd(-14,14),z=rnd(-14,4);if(Math.hypot(x,z)<3)continue;stone(x,z,rnd(.4,1.1))}
 /* polen / luciérnagas */
 const pg=new T.BufferGeometry(),pa=new Float32Array(240*3);for(let i=0;i<240;i++){pa[i*3]=rnd(-14,14);pa[i*3+1]=rnd(.3,7);pa[i*3+2]=rnd(-16,4)}pg.setAttribute("position",new T.BufferAttribute(pa,3));
 const pts=new T.Points(pg,new T.PointsMaterial({map:puff,color:0xfff6b0,size:.16,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sc.add(pts);U3.upd.push(t=>{pts.position.y=Math.sin(t*.5)*.3;pts.rotation.y=t*.02});
 /* modelos del juego: Alan y pterodáctilos */
 const L=new window.GLTFLoaderLocal(),b64=id=>{const e=$(id);if(!e)return null;const s=atob(e.textContent.trim()),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer};
 setTimeout(()=>{try{const buf=b64("drChi_alan");if(buf)L.parse(buf,"",g=>{const m=g.scene;m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;if(o.material&&o.material.map)o.material.map.anisotropy=8}});
   const bx=new T.Box3().setFromObject(m),h=bx.max.y-bx.min.y||1,s=2.2/h;m.scale.setScalar(s);m.position.y=.92-bx.min.y*s;m.rotation.y=.25;const w=new T.Group();w.add(m);sc.add(w);U3.alan=w;
   const mx=new T.AnimationMixer(m);const clip=g.animations.find(a=>a.name==="cheer")||g.animations[0];if(clip){const cl=clip.clone();cl.tracks=cl.tracks.filter(tr=>!/Hips?\.position|Hip\.position/i.test(tr.name));mx.clipAction(cl).play()}U3.mix=mx},e=>console.warn("UI3D alan",e))}catch(e){console.warn(e)}
  try{const pb=b64("drChi_ptero");if(pb)L.parse(pb,"",g=>{const base=g.scene;const bx=new T.Box3().setFromObject(base),sz=bx.getSize(new T.Vector3()),s=3.2/Math.max(sz.x,sz.z,.01);
   for(let i=0;i<3;i++){const m=base.clone(true);m.scale.setScalar(s*(i?0.8:1));const w=new T.Group();w.add(m);sc.add(w);const R=[9,12,7][i],Y=[11.5,14,9.5][i],Z=[-15,-20,-11][i],V=[.16,.12,.2][i],P=i*2.1;
    U3.upd.push(t=>{const a=t*V+P;w.position.set(Math.cos(a)*R,Y+Math.sin(t*1.3+i)*.8,Z+Math.sin(a)*R*.45);w.rotation.y=-a-Math.PI/2*0;w.rotation.y=Math.atan2(-Math.sin(a)*R,Math.cos(a)*R*.45)+Math.PI;w.rotation.z=Math.sin(t*2+i)*.15})}},e=>console.warn("UI3D ptero",e))}catch(e){console.warn(e)}},60);
 return true}
function u3Renderer(){const T=window.THREE;if(U3.R)return U3.R;try{const R=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.domElement.className="ui3dCanvas";R.domElement.setAttribute("aria-hidden","true");U3.R=R;return R}catch(e){console.warn("UI3D",e);return null}}
function u3Dispose(){if(!U3.R)return;cancelAnimationFrame(U3.raf);U3.raf=0;try{U3.R.dispose();U3.R.forceContextLoss()}catch(e){}try{U3.R.domElement.remove()}catch(e){}U3.R=null}
function u3Frame(){U3.raf=0;const k=U3.cur;if(!k||!U3.R||mode!=="3d")return;const T=window.THREE,R=U3.R,cv=R.domElement,slot=cv.parentNode;if(!slot)return;
 const W=slot.clientWidth,H=slot.clientHeight;if(!W||!H){U3.raf=requestAnimationFrame(u3Frame);return}
 const dpr=Math.min(window.devicePixelRatio||1,3);if(R.getPixelRatio()!==dpr)R.setPixelRatio(dpr);const sz=R.getSize(new T.Vector2());if(sz.x!==W||sz.y!==H)R.setSize(W,H,false);
 const dt=Math.min(U3.clk.getDelta(),.05),t=U3.clk.elapsedTime;for(const f of U3.upd)f(t,dt);if(U3.mix)U3.mix.update(dt);
 const cam=U3.cam;cam.aspect=W/H;
 /* encuadre: con héroe, Alan cae en el hueco reservado; sin héroe, vista amplia de la selva */
 let tD,tX=0,tY=0,lookY,showA=false;const hs=k.heroSlot&&k.hero3d?k.heroSlot.getBoundingClientRect():null,cr=cv.getBoundingClientRect();
 if(hs&&hs.height>20){showA=true;const fov=cam.fov*Math.PI/180,frac=Math.min(.92,hs.height*.9/H);tD=2.35/(frac*2*Math.tan(fov/2));const hd=Math.min(tD,(2.35*W/H)/(Math.min(.95,hs.width/W)*2*Math.tan(fov/2)));tD=Math.max(tD,hd);tX=W/2-(hs.left-cr.left+hs.width/2);tY=H/2-(hs.top-cr.top+hs.height*.52);lookY=2.0}
 else{tD=16;tX=0;tY=H*.12;lookY=5}
 const e=1-Math.exp(-dt*4);U3.camD+=(tD-U3.camD)*e;U3.offX+=(tX-U3.offX)*e;U3.offY+=(tY-U3.offY)*e;
 const sw=Math.sin(t*.25)*.35;cam.position.set(sw,lookY+U3.camD*.13,U3.camD+1);cam.lookAt(sw*.4,lookY,0);cam.setViewOffset(W,H,U3.offX,U3.offY,W,H);cam.updateProjectionMatrix();
 if(U3.alan)U3.alan.visible=showA;
 R.render(U3.sc,cam);U3.raf=requestAnimationFrame(u3Frame)}
function u3Run(k){if(U3.ok===false)return false;if(!u3Build()){U3.ok=false;return false}const R=u3Renderer();if(!R){U3.ok=false;document.body.classList.add("ui3dFail");return false}U3.ok=true;
 const slot=Q(k.s,".uiBg");if(R.domElement.parentNode!==slot)slot.insertBefore(R.domElement,slot.firstChild);U3.cur=k;if(!U3.raf){U3.clk.getDelta();U3.raf=requestAnimationFrame(u3Frame)}return true}
function u3Stop(){if(U3.raf){cancelAnimationFrame(U3.raf);U3.raf=0}U3.cur=null}

/* ---------- ciclo: construir pieles, sincronizar, mover la escena 3D ---------- */
function ensure(k){if(k.s)return true;const H=k.host();if(!H)return false;try{k.build(k);k.s=Q(H,'.uiSkin[data-s="'+k.name+'"]')}catch(e){console.warn("UI skin",k.name,e);k.s=null;return false}return!!k.s}
const FLO=["drAnBtn","drLockBox","drAlanBtn"];
function reserve(k){const H=innerHeight;let need=0;for(const id of FLO){const e=$(id);if(!e||!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.height<4||r.top<H*.6||getComputedStyle(e).visibility==="hidden")continue;const tp=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!tp||!(e===tp||e.contains(tp)))continue;need=Math.max(need,H-r.top+6)}
 const p=Q(k.s,".uiPad");if(!p)return;const fg=Q(k.s,".uiFg"),pb=parseFloat(getComputedStyle(fg).paddingBottom)||0,v=Math.max(0,need-pb)+"px";if(p.style.height!==v)p.style.height=need?v:""}
function tick(){if(!isNew()){if(U3.R){u3Stop();u3Dispose()}return}
 const G=window.drGet&&window.drGet();let top=null;
 for(const k of SK){if(!ensure(k))continue;let on=false;try{on=k.on()}catch(e){}if(!on)continue;if(!top||k.z>=top.z)top=k;try{k.sync&&k.sync(k)}catch(e){}try{reserve(k)}catch(e){}if(k.win)fitWin(k)}
 if(mode==="3d"&&top&&!(G&&G.state==="play"&&!top)){U3.idle=0;if(U3.cur!==top||!U3.raf)u3Run(top)}
 else if(U3.R){u3Stop();if(++U3.idle>8)u3Dispose()}}
let iv=0;function startLoop(){if(iv)return;iv=setInterval(tick,250)}
function setMode(m){mode=m;try{localStorage.setItem(KEY,m)}catch(e){}if(m==="actual"){delete document.body.dataset.ui;unWin();u3Stop();u3Dispose();if(iv){clearInterval(iv);iv=0}}else{document.body.dataset.ui=m;document.body.classList.remove("ui3dFail");U3.ok=U3.ok===false?null:U3.ok;startLoop();tick()}
 document.querySelectorAll("#uiSelRow button").forEach(b=>b.classList.toggle("on",b.dataset.m===m))}
window.drSetUIStyle=setMode;window.drUIStyle=()=>mode;
addEventListener("resize",()=>{if(isNew())setTimeout(tick,60)});

/* selector en ⚙ (visible sin abrir Avanzado) */
const si=setInterval(()=>{const q=$("drQGroup");if(!q)return;clearInterval(si);if($("uiSelRow"))return;const g=el("div","");g.id="uiSelRow";
 g.innerHTML='<h3>🎨 Interfaz de menús</h3><div class="r"><button type="button" data-m="actual">Actual</button><button type="button" data-m="3d">3D en vivo</button><button type="button" data-m="css">CSS/SVG</button></div><span class="dr2Sub">Prueba las interfaces nuevas a pantalla completa. "Actual" deja todo como antes.</span>';
 g.addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(b)setMode(b.dataset.m)});q.appendChild(g);setMode(mode)},400);
if(isNew()){const w=setInterval(()=>{if(!document.body)return;clearInterval(w);setMode(mode)},100)}
})();
