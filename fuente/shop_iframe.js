(function(){var C=parent.DR_CFG||{},T=C.tienda||{};
IT.forEach(function(i){var c=T[i[0]];if(c){if(c.precio!=null)i[3]=+c.precio;if(c.mundo!=null)i[5]=+c.mundo;if(c.nombre)i[2]=c.nombre;if(c.texto)i[6]=c.texto}});
var S=parent.drSkins?parent.drSkins():[];S.forEach(function(s){if(s.i>0)IT.push(["k"+s.i,"ski",s.n,s.pr,"g",0,"Aspecto de color para tu dinosaurio",s.c,s.c2])});
CAT.ski="Aspectos";})();
function hx(n){return "#"+("000000"+(n|0).toString(16)).slice(-6)}
function cu(k){return k=="c"?"🪙":k=="g"?"🌟":"🦴"}
function bal(k){var v=V();return k=="c"?(v.coins|0):k=="g"?(v.gold|0):((v.fos|0)-(v.fosSp|0))}
function skn(id){var a=P.drSkins?P.drSkins():[];return a[+id.slice(1)]}
function has(id){if(id.charAt(0)=="k"){var s=skn(id);return !!(s&&s.own)}return V().shopOwn.indexOf(id)>=0}
function wlock(it){return it[4]=="c"&&((V().story|0)-1)<(it[5]|0)}
function buy(id){var it=info(id),k=it[4];if(has(id)||bal(k)<it[3]||wlock(it))return;
 if(k=="g"){if(P.drSkinBuy&&P.drSkinBuy(+id.slice(1))&&P.drSkinSet)P.drSkinSet(+id.slice(1));sel=id;draw();return}
 if(k=="c")V().coins-=it[3];else V().fosSp=(V().fosSp|0)+it[3];
 V().shopOwn.push(id);if(P.drSyncPets)P.drSyncPets();P.drSave();if(P.drShopChanged)P.drShopChanged();sel=id;draw()}
function useSkin(id){if(P.drSkinSet&&P.drSkinSet(+id.slice(1)))draw()}
function pic(it){if(it[1]=="ski")return '<div class="img" onclick="pick(&quot;'+it[0]+'&quot;)" style="background:radial-gradient(circle at 35% 30%,'+hx(it[8])+','+hx(it[7])+' 60%,#0004);display:flex;align-items:center;justify-content:center;line-height:1"><span style="font-size:300%;filter:drop-shadow(0 2px 3px #0008)">🦖</span></div>';
 return '<div class="img" onclick="pick(&quot;'+it[0]+'&quot;)"><img alt="'+it[2]+'" src="'+((function(){try{return parent.drEdShopImg&&parent.drEdShopImg(it[0])}catch(e){return null}})()||IMG[it[0]])+'"></div>'}
function card(it){var o=has(it[0]),k=it[4],sh=bal(k)<it[3],wl=wlock(it),b;
 if(o){if(it[1]=="ski"){var s=skn(it[0]);b=s&&s.on?'<div class="own eq">✓ EN USO</div>':'<button class="buy" onclick="useSkin(&quot;'+it[0]+'&quot;)">USAR</button>'}
  else b=it[1]=="pet"&&P.drEquipPet?(P.drPetSel&&P.drPetSel()==it[0]?'<div class="own eq">✓ EQUIPADA</div>':'<button class="buy" onclick="eqp(&quot;'+it[0]+'&quot;)">EQUIPAR</button>'):'<div class="own">✓ TUYO</div>'}
 else if(wl)b='<button class="buy" disabled>🔒 Mundo '+((it[5]|0)+1)+'</button>';
 else b='<button class="buy" '+(sh?"disabled":"")+' onclick="buy(&quot;'+it[0]+'&quot;)">'+fmt(it[3])+' '+cu(k)+'</button>';
 return '<div class="it'+(sel==it[0]?" sel":"")+'" id="i_'+it[0]+'">'+pic(it)+b+'</div>'}
function setInfo(){var el=$("info"),it=sel&&info(sel);
 if(it&&it[1]==tab){var k=it[4],o=has(it[0]),h='<span><b>'+it[2]+'</b> · '+it[6];if(!o&&wlock(it))h+=' · Se abre al llegar al <b>Mundo '+((it[5]|0)+1)+'</b>';else if(!o&&bal(k)<it[3])h+=' · Te faltan <b>'+fmt(it[3]-bal(k))+' '+cu(k)+'</b>';el.innerHTML=h+'</span>';return}
 if(tab=="alm"){var r={c:0,f:0,g:0};IT.forEach(function(i){if(!has(i[0]))r[i[4]]+=i[3]});el.innerHTML='<span>Falta para completar todo: <b>'+fmt(r.c)+' 🪙</b> · <b>'+fmt(r.f)+' 🦴</b> · <b>'+fmt(r.g)+' 🌟</b></span>';return}
 var t=tot(tab),m=tab=="pie"?"Se compran con fósiles 🦴, que solo se descubren corriendo. ":tab=="ski"?"Se compran con huevos dorados 🌟 de la pista. ":"Se compran con monedas 🪙. ";
 el.innerHTML='<span>'+m+'Toca una tarjeta para ver su poder · Colección completa: <b>'+fmt(t.s)+' '+cu(tab=="pie"?"f":tab=="ski"?"g":"c")+'</b></span>'}
function draw(){$("wc").textContent="🪙 "+fmt(bal("c"));$("wf").textContent="🦴 "+fmt(bal("f"))+"  🌟 "+fmt(bal("g"));
 var T=[["pet","Mascotas"],["acc","Accesorios"],["pie","Piezas"],["ski","Aspectos"],["alm","Almacén"]];
 $("nav").innerHTML='<button class="mej" onclick="try{parent.drProgreso([&quot;mej&quot;],&quot;⚡ Mejoras permanentes&quot;)}catch(e){}">⚡ Mejoras</button>'+T.map(function(x){return '<button class="'+(tab==x[0]?"on":"")+'" onclick="tab=&quot;'+x[0]+'&quot;;sel=null;draw()">'+x[1]+'</button>'}).join("");
 $("gw").innerHTML=tab=="alm"?store():shop();layout();setInfo()}

(function(){var st=document.createElement("style");st.textContent=
"#nav{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;scrollbar-width:none;gap:6px!important;-webkit-overflow-scrolling:touch}#nav::-webkit-scrollbar{display:none}"+
"#nav button{flex:0 0 auto!important;white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important;max-width:none!important;padding-left:12px!important;padding-right:12px!important}"+
"#nav button.mej{background:linear-gradient(#ffd84b,#e99b16)!important;color:#54230d!important;border-color:#6b3410!important;text-shadow:none!important}"+
".tab{background:linear-gradient(#7a5226,#4f3315)!important;border-color:#3a230d!important;box-shadow:inset 0 0 0 3px #a8742f,inset 0 0 30px #0006!important}";
document.head.appendChild(st)})();
