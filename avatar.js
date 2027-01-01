"use strict";
/* ============================================================
   GESTOR DE FUTEBOL — avatar.js
   "Boneco" (retrato cartoon) de cada jogador: pele, cabelo, penteado,
   barba e camisola nas cores do clube. É sempre igual para o mesmo
   jogador (sai do nome, como as notas). Nos planteis reais pode ser
   acertado à mão (plantel.js: pele, cabelo, penteado, barba).
   Carregado a seguir ao engine.js.
     avatarSVG(p, club, size, {bg})  -> string <svg>
     avatarImage(p, club, px)        -> Promise<Image> (para canvas)
     playerLook(p)                   -> {skin, hair, hs, beard, fem}
   ============================================================ */

const AV_SKIN=["#f6d7bf","#f1c7a5","#e2b08a","#c98e66","#a66d48","#7a4a2e"];
const AV_HAIR={preto:"#17110c",castanho:"#3b2516","castanho-claro":"#6b4423",ruivo:"#a8542a",loiro:"#d8b26b",grisalho:"#a3a3a3"};
const AV_STYLES_M=["curto","risca","caracois","rapado","topete","moicano","careca"];
const AV_STYLES_F=["rabo","comprido","apanhado","curto"];
const AV_BEARDS=["nenhuma","barba","curta","bigode","cavanhaque"];

function _avHash(s){ s=String(s); let h=2166136261>>>0; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function _avRng(seed){ let a=(seed>>>0)||1; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function _avPick(R,arr,w){ let r=R()*w.reduce((s,v)=>s+v,0); for(let i=0;i<arr.length;i++){ r-=w[i]; if(r<=0)return arr[i]; } return arr[arr.length-1]; }
function _avMix(a,b,t){ const h=x=>{x=String(x||"#888").replace("#","");if(x.length===3)x=x.split("").map(c=>c+c).join("");return [0,2,4].map(i=>parseInt(x.slice(i,i+2),16)||0);}; const A=h(a),B=h(b); return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join(""); }
function _avLum(c){ c=String(c||"#888").replace("#",""); if(c.length===3)c=c.split("").map(x=>x+x).join(""); const v=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)||0); return (0.299*v[0]+0.587*v[1]+0.114*v[2])/255; }

/* aspeto do jogador: gerado a partir do nome (estável) + acertos do plantel real */
function playerLook(p){
  p=p||{};
  const fem=!!p.fem, age=p.age||25, R=_avRng(_avHash((p.name||"?")+"#look"));
  const si=_avPick(R,[0,1,2,3,4,5],[20,30,20,13,10,7]);
  let hair=_avPick(R,["preto","castanho","castanho-claro","ruivo","loiro"],si>=4?[70,26,4,0,0]:[30,30,20,6,14]);
  if(!fem && age>=34 && R()<.35) hair="grisalho";
  let hs=fem?_avPick(R,AV_STYLES_F,[35,30,20,15]):_avPick(R,AV_STYLES_M,[30,20,si>=4?26:12,16,12,5,age>=30?10:2]);
  let beard="nenhuma"; if(!fem && age>=20){ const b=R(); beard=b<.22?"barba":b<.40?"curta":b<.47?"bigode":b<.53?"cavanhaque":"nenhuma"; }
  const o=p.lookOv||{};
  const skinI=(o.pele!=null&&o.pele>=1&&o.pele<=6)?o.pele-1:si;
  return { skin:AV_SKIN[skinI], skinI, hairName:(o.cabelo&&AV_HAIR[o.cabelo])?o.cabelo:hair, hair:AV_HAIR[(o.cabelo&&AV_HAIR[o.cabelo])?o.cabelo:hair],
    hs:(o.penteado&&(AV_STYLES_M.concat(AV_STYLES_F)).indexOf(o.penteado)>=0)?o.penteado:hs,
    beard:(o.barba&&AV_BEARDS.indexOf(o.barba)>=0)?o.barba:beard, fem, smile:R()<.7, grin:R()<.25 };
}

let _AV_UID=0;

/* ---------------- EQUIPAMENTOS ----------------
   GAME_DATA.equipamentos (plantel.js, por NOME EXATO do clube):
     { t:"riscas", a:"#cor", b:"#cor", m:"#mangas", cal:"#calções", mei:"#meias", alt:{ ...o mesmo, para quando as cores chocam } }
   Só o que estiver escrito muda; o resto sai das cores do clube. Sem entrada, fica o equipamento simples de sempre. */
const KIT_TIPOS={lisa:"Lisa",riscas:"Riscas",risquinhas:"Riscas finas",aros:"Aros (horizontais)",banda:"Banda no peito",metades:"Metades",quartos:"Quartos",faixa:"Faixa diagonal"};
function _kitDist(a,b){ const h=x=>{ x=String(x||"#888").replace("#",""); if(x.length===3)x=x.split("").map(c=>c+c).join(""); return [0,2,4].map(i=>parseInt(x.slice(i,i+2),16)||0); }; const A=h(a),B=h(b); return Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]); }
function _kitFrom(def,c1,c2){ def=def||{}; const a=def.a||c1||"#1d4ed8", b0=def.b||c2||"#ffffff", trim=_kitDist(a,b0)<70?(_avLum(a)>.55?"#151a22":"#ffffff"):b0;
  const t=KIT_TIPOS[def.t]?def.t:null; return {c1:a,c2:t?b0:trim,t,m:def.m||(t==="metades"?null:a),shorts:def.cal||(_kitDist(a,b0)<70?(_avLum(a)>.55?"#151a22":"#f3f5f8"):b0),socks:def.mei||a}; }
function clubKitDef(cl){ try{ const E=(typeof GAME_DATA!=="undefined"&&GAME_DATA)?GAME_DATA.equipamentos:null; return (E&&cl&&E[cl.name])||null; }catch(e){ return null; } }
function clubKit(cl,alt){ cl=cl||{}; const d=clubKitDef(cl);
  if(!alt)return _kitFrom(d,cl.c1,cl.c2);
  if(d&&d.alt)return _kitFrom(d.alt,cl.c1,cl.c2);
  const k=_kitFrom(d,cl.c1,cl.c2); return _kitFrom({t:k.t,a:k.c2,b:k.c1,cal:k.c1,mei:k.c2},k.c2,k.c1); }      // sem alternativo definido: cores trocadas
/* equipamentos de um jogo: a casa veste o principal; o visitante muda se as camisolas se confundirem */
function matchKits(home,away){ const H=clubKit(home); let A=clubKit(away), alt=false;
  if(_kitDist(H.c1,A.c1)<95){ const B2=clubKit(away,true); if(_kitDist(H.c1,B2.c1)>=95)A=B2; else A=_kitFrom({t:"lisa",a:_avLum(H.c1)>.5?"#111827":"#f8fafc",b:A.c1},"#f8fafc",A.c1); alt=true; }
  return {H,A,alt}; }
/* desenho do padrão dentro de um retângulo (x,y,w,h): serve a camisola, o boneco e o editor */
function kitPatternSVG(k,x,y,w,h){ if(!k||!k.t||k.t==="lisa")return ""; const b=k.c2, r=(X,Y,W,H2)=>`<rect x="${(x+X*w).toFixed(2)}" y="${(y+Y*h).toFixed(2)}" width="${(W*w).toFixed(2)}" height="${(H2*h).toFixed(2)}" fill="${b}"/>`;
  if(k.t==="riscas")return [1/7,3/7,5/7].map(u=>r(u,0,1/7,1)).join("");
  if(k.t==="risquinhas")return [.09,.25,.41,.57,.73,.89].map(u=>r(u-.025,0,.05,1)).join("");
  if(k.t==="aros")return [1/7,3/7,5/7].map(u=>r(0,u,1,1/7)).join("");
  if(k.t==="banda")return r(0,.3,1,.24);
  if(k.t==="metades")return r(.5,0,.5,1);
  if(k.t==="quartos")return r(.5,0,.5,.5)+r(0,.5,.5,.5);
  if(k.t==="faixa")return `<path d="M${x+w*.0} ${y} L${x+w*.3} ${y} L${x+w} ${y+h*.72} L${x+w} ${y+h} L${x+w*.72} ${y+h} L${x} ${y+h*.28}Z" fill="${b}"/>`;
  return ""; }
/* equipamento completo visto de frente (camisola, calções e meias) */
function kitSVG(k,height){ const O="#0b1020", U="kt"+(++_AV_UID), H=height||60, body="M17 7 L24 4 Q30 9 36 4 L43 7 L44 50 L16 50Z", sl=k.m||k.c1, sr=k.m||k.c2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 92" height="${H}" width="${(H*60/92).toFixed(1)}" aria-hidden="true"><defs><clipPath id="${U}"><path d="${body}"/></clipPath></defs>
    <path d="M17 7 L4 19 L11 29 L17 23Z" fill="${sl}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/><path d="M43 7 L56 19 L49 29 L43 23Z" fill="${sr}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="${body}" fill="${k.c1}"/><g clip-path="url(#${U})">${k.t?kitPatternSVG(k,16,4,28,46):`<rect x="28" y="4" width="4" height="46" fill="${k.c2}"/>`}</g><path d="${body}" fill="none" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M24 4 Q30 9 36 4" fill="none" stroke="${k.c2}" stroke-width="2.4"/>
    <path d="M17 52 L43 52 L45 69 L32 69 L30 60 L28 69 L15 69Z" fill="${k.shorts}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>
    <rect x="18" y="73" width="8" height="16" rx="2" fill="${k.socks}" stroke="${O}" stroke-width="1.4"/><rect x="34" y="73" width="8" height="16" rx="2" fill="${k.socks}" stroke="${O}" stroke-width="1.4"/><path d="M18 76.500 h8 M34 76.500 h8" stroke="${k.c2}" stroke-width="2"/></svg>`.replace(/\.500/g,".5"); }
/* cabeça (cara, cabelo, barba) no referencial 100x100 do retrato; devolve {back, head}
   mouth: "smile" | "grin" | "flat" | "sad" | "open" (por omissão, a do jogador) */
function avatarHeadParts(L, mouthKind){
  const O="#0b1020", sk=L.skin, skD=_avMix(sk,"#000",.18), hc=L.hair;
  let back="", front="", beard="";
  const hp=d=>`<path d="${d}" fill="${hc}" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>`;
  switch(L.hs){
    case "risca": front=hp("M30 47 C27 25 40 17 52 18 C65 19 73 28 70 47 C68 38 64 33 57 31 C49 34 40 33 33 39 Z")+`<path d="M57 31 C55 26 54 22 53 19" stroke="${_avMix(hc,"#000",.35)}" stroke-width="1" fill="none"/>`; break;
    case "caracois": front=[[34,30,7],[42,22,7.5],[51,19,8],[60,22,7.5],[67,30,7],[30,40,5.5],[70,40,5.5],[46,28,6],[56,28,6]].map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="${hc}" stroke="${O}" stroke-width="1"/>`).join(""); break;
    case "rapado": front=`<path d="M31 44 C30 27 42 21 50 21 C59 21 70 27 69 44 C66 36 60 32 50 32 C40 32 34 36 31 44Z" fill="${hc}" opacity=".55"/>`; break;
    case "topete": front=hp("M31 44 C30 27 42 21 50 21 C59 21 70 27 69 44 C66 36 60 32 50 32 C40 32 34 36 31 44Z")+hp("M37 30 C41 14 62 11 68 24 C60 21 50 23 40 33Z"); break;
    case "moicano": front=`<path d="M31 44 C30 27 42 21 50 21 C59 21 70 27 69 44 C66 36 60 32 50 32 C40 32 34 36 31 44Z" fill="${hc}" opacity=".32"/>`+hp("M44 33 C43 22 46 12 50 10 C54 12 57 22 56 33 Z"); break;
    case "careca": front=`<path d="M31 47 C30 43 32 40 34 39 L35 50Z M69 47 C70 43 68 40 66 39 L65 50Z" fill="${hc}" opacity=".8"/><ellipse cx="44" cy="27" rx="6" ry="2.6" fill="#ffffff" opacity=".28"/>`; break;
    case "rabo": back=`<path d="M64 30 C80 30 82 52 74 66 C72 56 70 46 64 40Z" fill="${hc}" stroke="${O}" stroke-width="1.2"/>`;
      front=hp("M30 46 C27 24 41 17 50 17 C61 17 73 24 70 46 C66 34 58 29 50 29 C42 29 34 34 30 46Z"); break;
    case "comprido": back=hp("M27 46 C24 22 40 14 50 14 C61 14 77 22 73 46 L76 78 C70 81 65 78 63 73 L62 52 L38 52 L37 73 C35 78 30 81 24 78 Z");
      front=hp("M30 44 C28 25 41 18 50 18 C61 18 72 25 70 44 C68 34 60 30 54 30 C50 36 40 37 30 44Z"); break;
    case "apanhado": back=`<circle cx="50" cy="13" r="8" fill="${hc}" stroke="${O}" stroke-width="1.2"/>`;
      front=hp("M30 46 C27 24 41 18 50 18 C61 18 73 24 70 46 C66 34 58 30 50 30 C42 30 34 34 30 46Z"); break;
    default: front=hp("M31 44 C30 26 42 20 50 20 C60 20 70 26 69 44 C66 36 60 31 50 31 C40 31 34 36 31 44Z");
  }
  const bc=L.beard;
  if(bc==="barba") beard=`<path d="M32 50 C32 63 42 72 50 72 C58 72 68 63 68 50 L65 52 C63 60 57 64 50 64 C43 64 37 60 35 52 Z" fill="${hc}" stroke="${O}" stroke-width="1"/><path d="M42 60 Q50 56 58 60 Q50 62 42 60Z" fill="${hc}"/>`;
  else if(bc==="curta") beard=`<path d="M32 50 C32 63 42 72 50 72 C58 72 68 63 68 50 L65 52 C63 60 57 64 50 64 C43 64 37 60 35 52 Z" fill="${hc}" opacity=".38"/><path d="M42 60 Q50 57 58 60 Q50 61.5 42 60Z" fill="${hc}" opacity=".5"/>`;
  else if(bc==="bigode") beard=`<path d="M42 60.5 Q50 55.5 58 60.5 Q50 62.5 42 60.5Z" fill="${hc}" stroke="${O}" stroke-width=".8"/>`;
  else if(bc==="cavanhaque") beard=`<path d="M45 66 Q50 74 55 66 Q50 68 45 66Z" fill="${hc}" stroke="${O}" stroke-width=".8"/><path d="M43 60.5 Q50 57 57 60.5 Q50 62 43 60.5Z" fill="${hc}" opacity=".8"/>`;
  const mk=mouthKind||(L.grin?"grin":(L.smile?"smile":"flat"));
  const mouth = mk==="grin"?`<path d="M43 62 Q50 69 57 62 Z" fill="#ffffff" stroke="#5b1a1a" stroke-width="1.4" stroke-linejoin="round"/>`
    : mk==="open"?`<ellipse class="cw-mouth" cx="50" cy="63.5" rx="4.2" ry="3" fill="#5b1a1a"/>`
    : mk==="sad"?`<path d="M44 65 Q50 60.5 56 65" fill="none" stroke="#5b1a1a" stroke-width="1.7" stroke-linecap="round"/>`
    : mk==="smile"?`<path d="M44 62 Q50 66.5 56 62" fill="none" stroke="#5b1a1a" stroke-width="1.7" stroke-linecap="round"/>`
    : `<path d="M45 63 L55 63" stroke="#5b1a1a" stroke-width="1.7" stroke-linecap="round"/>`;
  const brow=L.fem?1.4:2.2, bcol=hc==="#a3a3a3"?"#777":hc;
  const brows = mk==="sad"?`<path d="M38.5 41.5 Q43 43 47 44.5" fill="none" stroke="${bcol}" stroke-width="${brow}" stroke-linecap="round"/><path d="M53 44.5 Q57 43 61.5 41.5" fill="none" stroke="${bcol}" stroke-width="${brow}" stroke-linecap="round"/>`
    : `<path d="M38.5 43 Q43 40.5 47 42.6" fill="none" stroke="${bcol}" stroke-width="${brow}" stroke-linecap="round"/><path d="M53 42.6 Q57 40.5 61.5 43" fill="none" stroke="${bcol}" stroke-width="${brow}" stroke-linecap="round"/>`;
  const lashes=L.fem?`<path d="M39.5 45.5 L38 44 M60.5 45.5 L62 44" stroke="${O}" stroke-width="1" stroke-linecap="round"/>`:"";
  const head=`<ellipse cx="31.5" cy="49" rx="3.6" ry="5.2" fill="${sk}" stroke="${O}" stroke-width="1.1"/><ellipse cx="68.5" cy="49" rx="3.6" ry="5.2" fill="${sk}" stroke="${O}" stroke-width="1.1"/>
    <path d="M32 40 C32 23 68 23 68 40 L68 50 C68 63 58 71 50 71 C42 71 32 63 32 50 Z" fill="${sk}" stroke="${O}" stroke-width="1.4"/>
    ${L.fem||L.skinI<=1?`<ellipse cx="39" cy="56" rx="3.6" ry="2" fill="#f87171" opacity=".22"/><ellipse cx="61" cy="56" rx="3.6" ry="2" fill="#f87171" opacity=".22"/>`:""}
    ${beard}
    <ellipse cx="43" cy="48" rx="3.4" ry="2.6" fill="#ffffff"/><ellipse cx="57" cy="48" rx="3.4" ry="2.6" fill="#ffffff"/>
    <circle cx="43.6" cy="48.3" r="1.75" fill="${O}"/><circle cx="57.6" cy="48.3" r="1.75" fill="${O}"/><circle cx="44.2" cy="47.6" r=".55" fill="#fff"/><circle cx="58.2" cy="47.6" r=".55" fill="#fff"/>
    ${lashes}${brows}
    <path d="M50.5 50 Q53 56 49 57.4" fill="none" stroke="${skD}" stroke-width="1.5" stroke-linecap="round"/>
    ${mouth}${front}`;
  return {back, head, skD};
}
function avatarSVG(p, club, size, opts){
  opts=opts||{}; size=size||48;
  const L=playerLook(p), kt=clubKit(club||{c1:"#1d4ed8",c2:"#ffffff"}), c1=kt.c1, c2r=kt.c2;      // camisola do clube (riscas, faixa, mangas…)
  const c2=(Math.abs(_avLum(c1)-_avLum(c2r))<.12)?(_avLum(c1)>.55?"#111827":"#ffffff"):c2r;
  const O="#0b1020", sk=L.skin, U="av"+(++_AV_UID);
  const bg=opts.bg===false?"":`<defs><radialGradient id="${U}" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="${_avMix(c1,"#ffffff",.35)}"/><stop offset="1" stop-color="${_avMix(c1,"#0b1020",.45)}"/></radialGradient>
    <clipPath id="${U}c"><circle cx="50" cy="50" r="50"/></clipPath></defs><circle cx="50" cy="50" r="50" fill="url(#${U})"/>`;
  const H=avatarHeadParts(L, opts.mouth);
  const body = opts.suit ? `
    <path d="M8 104 C10 82 25 75 38 73 L62 73 C75 75 90 82 92 104 Z" fill="#1f2937" stroke="${O}" stroke-width="1.6"/>
    <path d="M40 73 L50 90 L60 73Z" fill="#f8fafc" stroke="${O}" stroke-width="1"/>
    <path d="M48 76 L52 76 L53.5 96 L50 100 L46.5 96Z" fill="${opts.suit}" stroke="${O}" stroke-width=".8"/>
    <path d="M38 73 L46 92 L40 104 M62 73 L54 92 L60 104" fill="none" stroke="#111827" stroke-width="2.2"/>`
    : `
    <path d="M8 104 C10 82 25 75 38 73 L62 73 C75 75 90 82 92 104 Z" fill="${c1}"/>
    ${kt.t?`<defs><clipPath id="${U}k"><path d="M8 104 C10 82 25 75 38 73 L62 73 C75 75 90 82 92 104 Z"/></clipPath></defs><g clip-path="url(#${U}k)">${kitPatternSVG(kt,21,73,58,kt.t==="banda"||kt.t==="aros"?62:46)}<path d="M0 104 L0 70 L25 70 L20 104Z" fill="${kt.m||kt.c1}"/><path d="M100 104 L100 70 L75 70 L80 104Z" fill="${kt.m||kt.c2}"/></g><path d="M24 78 L20 104 M76 78 L80 104" stroke="${O}" stroke-width="1" opacity=".55"/>`:`<path d="M20 81 L16 104 M80 81 L84 104" stroke="${c2}" stroke-width="3" opacity=".9"/>`}
    <path d="M8 104 C10 82 25 75 38 73 L62 73 C75 75 90 82 92 104 Z" fill="none" stroke="${O}" stroke-width="1.6"/>`;
  const neck = `<rect x="43" y="58" width="14" height="18" rx="3" fill="${sk}" stroke="${O}" stroke-width="1.2"/>
    <path d="M43 64 Q50 69 57 64 L57 60 L43 60Z" fill="${H.skD}" opacity=".55"/>`;
  const collar = opts.suit ? "" : `<path d="M39 73 L50 86 L61 73" fill="${sk}" stroke="${O}" stroke-width="1.2"/>
    <path d="M38 73 L50 87 L62 73" fill="none" stroke="${c2}" stroke-width="3.6" stroke-linejoin="round"/>`;
  const inner=`${H.back}${body}${neck}${collar}${H.head}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" class="avatar" aria-hidden="true">${bg}<g${bg?` clip-path="url(#${U}c)"`:""}>${inner}</g></svg>`;
}

/* imagem para desenhar em canvas (cartões partilháveis) */
function avatarImage(p, club, px){
  return new Promise(res=>{ try{
    const svg=avatarSVG(p,club,px||400,{bg:true}); const im=new Image();
    im.onload=()=>res(im); im.onerror=()=>res(null);
    im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
  }catch(e){ res(null); } });
}

if(typeof module!=="undefined" && module.exports){ module.exports={ playerLook, avatarSVG, avatarHeadParts, avatarImage, AV_SKIN, AV_HAIR, AV_STYLES_M, AV_STYLES_F, AV_BEARDS, KIT_TIPOS, clubKit, matchKits, kitSVG }; }
