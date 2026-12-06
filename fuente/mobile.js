
/* ---------- MÓVIL (vertical): botones flotantes, monedas y aviso ---------- */
(function(){const st=document.createElement("style");st.textContent=`
@media not ((min-width:900px) and (min-aspect-ratio:6/5)){
 #drTestBadge{font-size:11px;padding:3px 9px;top:calc(env(safe-area-inset-top,0px) + 4px)}
 body:not(.drHomeOn) #drLockBox{display:none!important}
}`;document.head.appendChild(st)})();
function mobFix(){const stg=$("drStage");const pc=isPC();
 const g=$("dr2Gear"),t=$("drTestBtn"),b=$("drTestBadge");
 if(b)b.textContent=pc?"🧪 MODO PRUEBA · todo desbloqueado para hacer pruebas":"🧪 MODO PRUEBA";
 if(!stg)return;const r=stg.getBoundingClientRect();const home=document.body.classList.contains("drHomeOn")&&!document.querySelector(".aScr.on");
 [[g,0],[t,1]].forEach(([e,i])=>{if(!e)return;
  if(pc||!home||!r.height){e.style.removeProperty("top");e.style.removeProperty("left");e.style.removeProperty("right");e.style.removeProperty("width");e.style.removeProperty("height");return}
  const s=Math.max(36,Math.min(44,r.width*.1));
  e.style.setProperty("left",(r.left+8)+"px","important");e.style.setProperty("right","auto","important");
  e.style.setProperty("top",(r.top+r.height*.30+i*(s+8))+"px","important");
  e.style.setProperty("width",s+"px","important");e.style.setProperty("height",s+"px","important")});
}
setInterval(mobFix,400);addEventListener("resize",mobFix);
/* contador de monedas: achicar el número hasta que quepa en su casilla (PC y móvil) */
function coinFit(){const c=$("drCoinFix");if(!c||!c.clientWidth)return;let fs=parseFloat(getComputedStyle(c).fontSize)||16;let n=0;
 while(c.scrollWidth>c.clientWidth*0.92&&fs>8&&n++<30){fs*=.92;c.style.setProperty("font-size",fs+"px","important")}}
setInterval(coinFit,700);
