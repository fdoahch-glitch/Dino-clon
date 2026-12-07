
/* ---------- ANALIZADOR DE RENDIMIENTO EN TIEMPO REAL ----------
   Botón 📊: la 1.ª vez empieza a registrar (FPS, tiempos de cuadro, tirones, objetos en pantalla,
   llamadas de dibujo, memoria, jefe, mundo, calidad). Se puede jugar varias partidas.
   Al tocarlo de nuevo descarga un informe (Dinorun_analisis_FECHA.txt) para enviarlo. */
(function(){
const A={on:false,t0:0,seg:[],hitches:[],partidas:0,lastState:"",frames:[],sec:null};window.drAnalisis=A;
const css=document.createElement("style");css.textContent="#drAnBtn{position:fixed;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 64px);z-index:70;border:2px solid #ffd84b;border-radius:18px;background:#173d10e6;color:#fff3c8;font:900 13px 'Trebuchet MS',sans-serif;padding:7px 11px;box-shadow:0 3px 8px #0006}#drAnBtn.rec{background:#8a1c12e6;border-color:#ffb3a8;animation:drAnP 1.2s infinite}@keyframes drAnP{50%{opacity:.7}}";document.head.appendChild(css);
const b=document.createElement("button");b.id="drAnBtn";b.textContent="📊 Analizar juego";document.body.appendChild(b);
const G=()=>window.drGet&&window.drGet();
function activos(g){const r={};let n=0;try{for(const k in g.pools){let c=0;for(const o of g.pools[k])if(o.on)c++;if(c){r[k]=c;n+=c}}}catch(e){}r._total=n;return r}
function pct(a,p){if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(s.length*p))]}
let last=0;
function tick(now){requestAnimationFrame(tick);if(!A.on){last=now;return}
 const dt=last?now-last:16;last=now;A.frames.push(dt);
 const g=G();const st=g?(g.paused?"pausa":g.state):"?";
 if(g&&st==="play"&&A.lastState!=="play")A.partidas++;A.lastState=st;
 if(dt>45&&g&&st==="play"){const ps=(window.dr2GetPerfStats&&window.dr2GetPerfStats())||{};A.hitches.push({t:+((now-A.t0)/1000).toFixed(1),ms:Math.round(dt),mundo:g.WIN+1,m:Math.floor(window.drBossAPI?window.drBossAPI.dist():0),obj:activos(g)._total,dc:ps.drawCalls,jefe:!!(window.drPteroBoss&&window.drPteroBoss.on)});if(A.hitches.length>400)A.hitches.shift()}
 if(!A.sec)A.sec=now;
 if(now-A.sec>=1000){const f=A.frames;A.frames=[];A.sec=now;if(!f.length)return;
  const ps=(window.dr2GetPerfStats&&window.dr2GetPerfStats())||{},mem=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,ob=g?activos(g):{};
  A.seg.push({t:Math.round((now-A.t0)/1000),est:st,mundo:g?g.WIN+1:0,vel:g?+(+g.speed||0).toFixed(1):0,m:Math.floor(window.drBossAPI?window.drBossAPI.dist():0),fps:f.length,ms50:+pct(f,.5).toFixed(1),ms95:+pct(f,.95).toFixed(1),msMax:Math.round(Math.max(...f)),tirones:f.filter(x=>x>45).length,
   render:ps.pixelRatio?Math.round(ps.pixelRatio*100)/100:null,dc:ps.drawCalls,tri:ps.triangles,geo:ps.geometries,tex:ps.textures,cpu:ps.cpuMs!=null?+(+ps.cpuMs).toFixed(1):null,heapMB:mem,obj:ob._total||0,det:ob,jefe:!!(window.drPteroBoss&&window.drPteroBoss.on),calidad:(()=>{try{return localStorage.getItem("drQual")||"auto"}catch(e){return"?"}})()});
  if(A.seg.length>7200)A.seg.shift();b.textContent="⏺ Grabando "+fmt(A.seg.length)+" · tocar para descargar"}}
requestAnimationFrame(tick);
const fmt=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
function informe(){const S=A.seg.filter(s=>s.est==="play"),all=A.seg;const fps=S.map(s=>s.fps);
 const prom=a=>a.length?+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):0;
 const buckets={};for(const s of S){const k=s.obj<10?"0-9":s.obj<20?"10-19":s.obj<30?"20-29":s.obj<45?"30-44":"45+";(buckets[k]=buckets[k]||[]).push(s.fps)}
 const porObj=Object.keys(buckets).sort().map(k=>"  objetos "+k+": "+prom(buckets[k])+" FPS promedio ("+buckets[k].length+" s)").join("\n");
 const peores=S.slice().sort((a,b)=>a.fps-b.fps).slice(0,15).map(s=>"  t="+s.t+"s mundo "+s.mundo+" "+s.m+" m: "+s.fps+" FPS, peor cuadro "+s.msMax+" ms, objetos "+s.obj+", dibujos "+s.dc+", triángulos "+s.tri+(s.jefe?" (JEFE)":"")).join("\n");
 const ua=navigator.userAgent,scr=screen.width+"x"+screen.height+" @"+devicePixelRatio;
 let txt="INFORME DE RENDIMIENTO · DINO RUN\n"+new Date().toLocaleString("es-CL")+"\nDispositivo: "+ua+"\nPantalla: "+scr+"\nDuración: "+fmt(all.length)+" ("+S.length+" s jugando, "+A.partidas+" partidas)\n\n"
  +"FPS jugando: promedio "+prom(fps)+", mínimo "+(fps.length?Math.min(...fps):0)+", máximo "+(fps.length?Math.max(...fps):0)+"\n"
  +"Segundos bajo 45 FPS: "+S.filter(s=>s.fps<45).length+" · bajo 35 FPS: "+S.filter(s=>s.fps<35).length+"\n"
  +"Tirones (>45 ms) jugando: "+A.hitches.length+"\n"
  +"Memoria JS: "+(S.length&&S[S.length-1].heapMB!=null?S[0].heapMB+" → "+S[S.length-1].heapMB+" MB":"N/D")+"\n\n"
  +"FPS según objetos activos en la pista:\n"+porObj+"\n\nLos 15 peores segundos:\n"+peores+"\n\n"
  +"DATOS COMPLETOS (JSON):\n"+JSON.stringify({seg:all,tirones:A.hitches,perf:window.dr2DeviceProfile||null,dr2:(window.dr2GetPerfStats&&window.dr2GetPerfStats())||null});
 return txt}
function descargar(){const txt=informe(),d=new Date(),nm="Dinorun_analisis_"+d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")+"_"+String(d.getHours()).padStart(2,"0")+String(d.getMinutes()).padStart(2,"0")+".txt";
 const bl=new Blob([txt],{type:"text/plain"}),u=URL.createObjectURL(bl),a=document.createElement("a");a.href=u;a.download=nm;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},4000);
 try{if(navigator.share&&navigator.canShare&&navigator.canShare({files:[new File([bl],nm,{type:"text/plain"})]}))navigator.share({files:[new File([bl],nm,{type:"text/plain"})],title:"Análisis Dino Run"}).catch(()=>{})}catch(e){}}
b.addEventListener("click",e=>{e.stopPropagation();if(!A.on){A.on=true;A.t0=performance.now();A.seg=[];A.hitches=[];A.partidas=0;A.lastState="";A.frames=[];A.sec=null;b.classList.add("rec");b.textContent="⏺ Grabando 0:00 · tocar para descargar";try{window.drToast&&window.drToast("📊 Analizando. Juega varias partidas y vuelve a tocar el botón para descargar el informe",3)}catch(_){}}
 else{A.on=false;b.classList.remove("rec");b.textContent="📊 Analizar juego";descargar()}});
["pointerdown","touchstart"].forEach(t=>b.addEventListener(t,e=>e.stopPropagation()));
})();
