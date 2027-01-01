"use strict";
/* ============================================================
   GESTOR DE FUTEBOL — momentos.js
   Ilustrações animadas (SVG) dos momentos caricatos da época:
   equipamentos cor-de-rosa, autocarro furado, cabra no treino,
   bifanas na véspera, apagão, trator no relvado, etc.
   Cada cena tem a situação ("q") e o desfecho de cada escolha ("r0","r1").
   Usa os bonecos do relato_anim.js (esqueleto + equipamento do clube).
     showMomentArt(el, art, {kit:{c1,c2}, opp:{c1,c2}, v:"q"|"r0"|"r1"})
     hydrateMomentArt(root)  -> anima todos os <div class="evart" data-art=..>
   ============================================================ */
const MM_W=360, MM_H=150;
let _MM_UID=0;
const _mmP=()=>_RA_P;
const _MM_POSES={
  cross:  {L:-2,hd:-6, a1:70, e1:110,a2:62, e2:118,h1:6, k1:-2, h2:-6, k2:-2},
  point:  {L:2, hd:4,  a1:92, e1:0,  a2:10, e2:20, h1:6, k1:-2, h2:-6, k2:-2, mouth:1},
  sit:    {L:-4,hd:0,  a1:40, e1:40, a2:30, e2:50, h1:90,k1:-90,h2:84,k2:-88,dy:14},
  sitEat: {L:0, hd:-6, a1:150,e1:40, a2:30, e2:60, h1:90,k1:-90,h2:84,k2:-88,dy:14, mouth:1},
  eat:    {L:2, hd:-6, a1:150,e1:40, a2:20, e2:40, h1:6, k1:-2, h2:-6, k2:-2, mouth:1},
  stretch:{L:-24,hd:-10,a1:170,e1:6, a2:150,e2:10, h1:14,k1:-2, h2:-14,k2:-2},
  shiver: {L:8, hd:10, a1:40, e1:130,a2:30, e2:130,h1:6, k1:-4, h2:-6, k2:-4},
  climb:  {L:0, hd:-20,a1:170,e1:20, a2:140,e2:30, h1:60,k1:-90,h2:10, k2:-40},
  throwB: {L:-10,hd:-14,a1:-120,e1:40,a2:60,e2:20, h1:20,k1:-10,h2:-20,k2:-10},
  throwF: {L:10,hd:-6, a1:150,e1:10, a2:-30,e2:20, h1:20,k1:-10,h2:-20,k2:-10}
};
function _mmPose(n){ return _MM_POSES[n]||_RA_P[n]||_RA_P.stand; }
function _mmKitOf(c1,c2,extra){ return Object.assign(_raKit(c1,c2),extra||{}); }
const _MM_STAFF=()=>_mmKitOf("#334155","#94a3b8",{hair:"#a3a3a3",hs:3,shorts:"#1e293b",socks:"#1e293b"});
const _MM_SUIT=(tie)=>_mmKitOf("#1f2937",tie||"#facc15",{shorts:"#111827",socks:"#111827"});
const _MM_PRES=(c1,c2)=>_mmKitOf(c1,c2,{hair:"#a3a3a3",hs:3,skin:"#e8b48f"});
const _MM_FARM=()=>_mmKitOf("#b91c1c","#fde68a",{shorts:"#1e3a8a",socks:"#3f3f46",hair:"#4a3020"});
const _MM_PLUMB=()=>_mmKitOf("#1d4ed8","#93c5fd",{shorts:"#1d4ed8",socks:"#1e293b"});
const _MM_ORANGE=()=>_mmKitOf("#f97316","#fde047",{shorts:"#1f2937",socks:"#1f2937"});
const _MM_PINK={c1:"#f472b6",c2:"#fdf2f8"};
const _MM_NEON={c1:"#bef264",c2:"#365314"};

/* posição de uma mão em coordenadas da cena (ignora rotação) */
function _mmHand(f,x,y,s,flip,which){ const h=which===2?f.g._hand2:f.g._hand1; if(!h)return [x,y-30*s]; return [x+(flip?-1:1)*s*h[0], y+s*h[1]]; }
function _mmBubble(x,y,txt,o){ o=o||{}; const w=Math.max(30,txt.length*(o.fs||8)*.62+14), h=(o.fs||8)+10, fill=o.fill||"#ffffff", col=o.col||"#0b1020";
  return `<g class="${o.cls||""}"><rect x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" rx="${h/2}" fill="${fill}" stroke="#0b1020" stroke-width="1.2"/>
    <path d="M${x-4+(o.tail||0)} ${y-1} L${x+(o.tail||0)} ${y+7} L${x+5+(o.tail||0)} ${y-1}Z" fill="${fill}" stroke="#0b1020" stroke-width="1.2"/><rect x="${x-6+(o.tail||0)}" y="${y-3}" width="12" height="3" fill="${fill}"/>
    <text x="${x}" y="${y-h/2+(o.fs||8)*.36}" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="${o.fs||8}" fill="${col}">${txt}</text></g>`; }

/* ---------- cenários ---------- */
function _mmBg(kind,o){
  o=o||{}; const U="m"+(++_MM_UID), c1=(o.kit&&o.kit.c1)||"#1d4ed8", c2=(o.kit&&o.kit.c2)||"#ffffff", R=_raRng(o.seed||7);
  const day=`<linearGradient id="sk${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb8ec"/><stop offset="1" stop-color="#cfeafc"/></linearGradient>`;
  const trees=()=>{ let s=`<path d="M0 62 Q60 46 120 58 T240 54 T360 58 L360 80 L0 80Z" fill="#4a7c43"/>`; for(let i=0;i<22;i++){ const x=R()*360, y=58+R()*12; s+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(5+R()*6).toFixed(1)}" fill="${R()<.5?"#2f5f2e":"#3b7339"}"/>`; } return s; };
  const grass=(y0,dark)=>`<rect y="${y0}" width="360" height="${150-y0}" fill="${dark?"#1b5e33":"#2f9e57"}"/>${[0,1,2,3,4,5].map(i=>`<rect x="${i*60}" y="${y0}" width="30" height="${150-y0}" fill="#ffffff" opacity="${dark?.03:.06}"/>`).join("")}`;
  switch(kind){
    case "pitch": return `<defs>${day}</defs><rect width="360" height="150" fill="url(#sk${U})"/><circle cx="318" cy="22" r="11" fill="#fff6c2"/><circle cx="318" cy="22" r="20" fill="#fff6c2" opacity=".3"/>
      <g fill="#fff" opacity=".9"><ellipse cx="70" cy="24" rx="20" ry="6"/><ellipse cx="82" cy="20" rx="12" ry="7"/><ellipse cx="200" cy="16" rx="16" ry="5"/></g>${trees()}
      <g stroke="#e5e7eb" stroke-width="1.6">${Array.from({length:19},(_,i)=>`<line x1="${i*20}" y1="70" x2="${i*20}" y2="82"/>`).join("")}<line x1="0" y1="73" x2="360" y2="73"/><line x1="0" y1="78" x2="360" y2="78"/></g>${grass(82)}
      <path d="M0 128 L360 128" stroke="#fff" stroke-opacity=".55" stroke-width="1.4"/>`;
    case "night": return `<defs><linearGradient id="sk${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060b18"/><stop offset="1" stop-color="#16274a"/></linearGradient>
      <radialGradient id="fl${U}"><stop offset="0" stop-color="#fff8d6" stop-opacity=".6"/><stop offset="1" stop-color="#fff8d6" stop-opacity="0"/></radialGradient></defs>
      <rect width="360" height="150" fill="url(#sk${U})"/>${Array.from({length:18},()=>`<circle cx="${(R()*360).toFixed(0)}" cy="${(R()*50).toFixed(0)}" r="${(.6+R()*.8).toFixed(1)}" fill="#fff" opacity=".7"/>`).join("")}
      <g class="lamps">${[30,330].map(x=>`<line x1="${x}" y1="14" x2="${x}" y2="82" stroke="#334155" stroke-width="2.4"/><rect class="lamp" x="${x-12}" y="6" width="24" height="12" rx="2" fill="#fffbe6"/><ellipse class="lampG" cx="${x}" cy="14" rx="50" ry="30" fill="url(#fl${U})"/>`).join("")}</g>
      <path d="M0 70 Q90 60 180 68 T360 66 L360 82 L0 82Z" fill="#0f2a1c"/>${grass(82,true)}<path d="M0 128 L360 128" stroke="#fff" stroke-opacity=".35" stroke-width="1.4"/>`;
    case "room": case "shower": {
      let s=`<rect width="360" height="112" fill="#dbe4ee"/>`;
      for(let y=0;y<112;y+=12)s+=`<line x1="0" y1="${y}" x2="360" y2="${y}" stroke="#c3cfdc" stroke-width="1"/>`;
      for(let x=0;x<360;x+=12)s+=`<line x1="${x}" y1="0" x2="${x}" y2="112" stroke="#c3cfdc" stroke-width=".6"/>`;
      if(kind==="room"){ for(let i=0;i<7;i++){ const x=8+i*50; s+=`<rect x="${x}" y="14" width="44" height="84" rx="2" fill="#94a3b8" stroke="#64748b"/><rect x="${x+4}" y="18" width="36" height="76" fill="#7c8aa0"/>
          <path d="M${x+10} 30 l6 -4 h12 l6 4 l-4 6 h-2 v22 h-18 v-22 h-2z" fill="${c1}" stroke="#0b1020" stroke-width=".8"/><rect x="${x+19}" y="30" width="6" height="2.4" fill="${c2}"/>`; }
        s+=`<rect x="0" y="98" width="360" height="9" fill="#a16207" stroke="#713f12"/>`; }
      else { [70,170,270].forEach(x=>{ s+=`<line x1="${x}" y1="0" x2="${x}" y2="22" stroke="#94a3b8" stroke-width="3"/><path d="M${x-12} 22 h24 l-4 6 h-16z" fill="#cbd5e1" stroke="#64748b"/>`; }); }
      s+=`<rect y="112" width="360" height="38" fill="#cbd5e1"/>${Array.from({length:12},(_,i)=>`<line x1="${i*30}" y1="112" x2="${i*30-20}" y2="150" stroke="#b8c4d2"/>`).join("")}`;
      return s; }
    case "road": return `<defs>${day}</defs><rect width="360" height="150" fill="url(#sk${U})"/><g fill="#fff" opacity=".9"><ellipse cx="90" cy="22" rx="22" ry="6"/><ellipse cx="260" cy="30" rx="18" ry="5"/></g>${trees()}
      <rect y="80" width="360" height="22" fill="#5b8c4f"/><rect y="100" width="360" height="36" fill="#4b5563"/><rect y="100" width="360" height="2" fill="#e5e7eb"/><rect y="134" width="360" height="2" fill="#e5e7eb"/>
      <g class="dash">${Array.from({length:10},(_,i)=>`<rect x="${i*40}" y="117" width="22" height="2.4" fill="#f8fafc"/>`).join("")}</g><rect y="136" width="360" height="14" fill="#5b8c4f"/>`;
    case "bedroom": return `<rect width="360" height="150" fill="#1e2a4a"/><rect x="40" y="18" width="70" height="56" rx="3" fill="#0b1328" stroke="#94a3b8" stroke-width="3"/><line x1="75" y1="18" x2="75" y2="74" stroke="#94a3b8" stroke-width="2"/>
      <circle cx="94" cy="36" r="8" fill="#fef3c7"/><circle cx="98" cy="33" r="7" fill="#0b1328"/>${[[52,30],[60,52],[86,62],[66,26]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1" fill="#fff"/>`).join("")}
      <rect y="112" width="360" height="38" fill="#6b4423"/>${Array.from({length:8},(_,i)=>`<line x1="0" y1="${114+i*5}" x2="360" y2="${114+i*5}" stroke="#5a381c" stroke-width=".8"/>`).join("")}
      <rect x="300" y="70" width="34" height="42" fill="#7c4a24" stroke="#3f2410"/><rect x="306" y="56" width="6" height="14" fill="#fde68a"/><path d="M302 56 h14 l-3 -8 h-8z" fill="#f59e0b"/>`;
    case "tasca": { let s=`<rect width="360" height="96" fill="#f8fafc"/>`;
      for(let y=0;y<96;y+=16)for(let x=0;x<360;x+=16){ s+=`<rect x="${x+1}" y="${y+1}" width="14" height="14" fill="#eff6ff" stroke="#1d4ed8" stroke-width=".8"/><path d="M${x+8} ${y+3} L${x+13} ${y+8} L${x+8} ${y+13} L${x+3} ${y+8}Z" fill="none" stroke="#1d4ed8" stroke-width=".9"/><circle cx="${x+8}" cy="${y+8}" r="1.6" fill="#1d4ed8"/>`; }
      s+=`<rect x="250" y="8" width="70" height="40" rx="3" fill="#111827" stroke="#374151" stroke-width="2"/><rect x="254" y="12" width="62" height="32" fill="#1f8a43"/><circle cx="285" cy="28" r="3" fill="#fff"/><line x1="285" y1="12" x2="285" y2="44" stroke="#fff" stroke-width=".8" opacity=".6"/>
        <rect x="22" y="10" width="70" height="16" rx="2" fill="#7c2d12"/><text x="57" y="21.5" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="9" fill="#fde68a">TASCA DO ZÉ</text>
        <rect y="96" width="360" height="54" fill="#8b5a2b"/>`; return s; }
    case "tv": return `<defs><radialGradient id="st${U}" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#1e293b"/><stop offset="1" stop-color="#05070d"/></radialGradient></defs><rect width="360" height="150" fill="url(#st${U})"/>
      <rect y="122" width="360" height="28" fill="#1f2937"/><path d="M0 122 L360 122" stroke="#475569"/>`;
  }
  return `<rect width="360" height="150" fill="#1e293b"/>`;
}

/* ---------- animais e objetos ---------- */
function _mmGoat(par){ const g=_raEl("g",null,par);
  g.innerHTML=`<g class="lg"><rect x="-12" y="4" width="3" height="13" rx="1.4" fill="#57534e"/><rect x="8" y="4" width="3" height="13" rx="1.4" fill="#57534e"/></g>
    <ellipse cx="0" cy="0" rx="17" ry="10" fill="#f5f5f4" stroke="#0b1020" stroke-width="1.2"/><g class="lg2"><rect x="-7" y="4" width="3" height="13" rx="1.4" fill="#78716c"/><rect x="12" y="4" width="3" height="13" rx="1.4" fill="#78716c"/></g>
    <path d="M14 -6 Q22 -16 28 -10 Q30 -2 24 2 Q18 2 14 -2Z" fill="#f5f5f4" stroke="#0b1020" stroke-width="1.2"/><path d="M19 -12 Q16 -22 22 -24 M23 -12 Q24 -21 30 -21" stroke="#78716c" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="24" cy="-7" r="1.3" fill="#0b1020"/><path d="M26 1 L25 8 L23 2Z" fill="#a8a29e"/><path d="M-17 -3 q-6 -4 -5 -10" stroke="#a8a29e" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  return {g, legs:[...g.querySelectorAll(".lg rect,.lg2 rect")]}; }
function _mmDog(par,ball){ const g=_raEl("g",null,par);
  g.innerHTML=`<path class="tl" d="M-18 -4 q-10 -8 -12 -16" fill="none" stroke="#8a5a34" stroke-width="4" stroke-linecap="round"/>
    ${[-12,-4,6,13].map(x=>`<rect class="lg" x="${x}" y="2" width="3.6" height="12" rx="1.6" fill="#8a5a34"/>`).join("")}
    <ellipse cx="0" cy="-2" rx="19" ry="9" fill="#a06a3c" stroke="#0b1020" stroke-width="1.1"/><circle cx="20" cy="-10" r="8" fill="#a06a3c" stroke="#0b1020" stroke-width="1.1"/>
    <path d="M15 -16 l-3 -8 7 4Z" fill="#7a4a28"/><circle cx="23" cy="-12" r="1.3" fill="#0b1020"/><circle cx="28" cy="-9" r="1.6" fill="#0b1020"/>
    ${ball?`<g transform="translate(29,-5)"><circle r="5" fill="#fff" stroke="#0b1020" stroke-width=".9"/><path d="M0 -1.6 L1.5 -.5 L.9 1.3 L-.9 1.3 L-1.5 -.5Z" fill="#0b1020"/></g>`:""}`;
  return {g, legs:[...g.querySelectorAll(".lg")], tail:g.querySelector(".tl")}; }
function _mmBallSvg(r){ r=r||4.4; return `<circle r="${r}" fill="#fff" stroke="#0b1020" stroke-width="${r*.22}"/><path d="M0 ${-r*.36} L${r*.34} ${-r*.11} L${r*.2} ${r*.3} L${-r*.2} ${r*.3} L${-r*.34} ${-r*.11}Z" fill="#0b1020"/>`; }
function _mmFloat(S,txt,o){ o=o||{}; const g=_raEl("g",null,S.fx); g.innerHTML=`<text text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="${o.fs||10}" fill="${o.fill||"#fff"}" stroke="#0b1020" stroke-width="${o.sw||2.2}" paint-order="stroke">${txt}</text>`; return g; }

/* ---------- cenas ---------- */
const _MM={};
const _mmLeg=(legs,t,sp,amp)=>legs.forEach((l,i)=>l.setAttribute("transform",`rotate(${(Math.sin(t*(sp||18)+(i%2)*Math.PI)*(amp||26)).toFixed(0)} ${(+l.getAttribute("x")+1.5).toFixed(1)} ${l.getAttribute("y")})`));

_MM.pink=(S,v)=>{
  const P=_mmPose;
  if(v==="r0"){ const ps=[0,1,2].map(i=>S.fig(_mmKitOf(_MM_PINK.c1,_MM_PINK.c2)));
    const hearts=[0,1,2,3,4,5].map(i=>_mmFloat(S,"♥",{fill:"#f472b6",fs:12}));
    const tag=_mmFloat(S,"#EQUIPAROSA",{fill:"#fdf2f8",fs:13}); tag.setAttribute("transform","translate(180,30)");
    return t=>{ ps.forEach((f,i)=>{ const j=Math.max(0,Math.sin(t*5+i*2))*10; f.set(110+i*70,140-j,1.05,[P("armsUp"),P("plane"),P("fist")][(Math.floor(t*1.5)+i)%3],i===2); });
      hearts.forEach((h,i)=>{ const u=((t*.5+i/6)%1); h.setAttribute("transform",`translate(${(60+i*48+Math.sin(t+i)*8).toFixed(0)},${(130-u*110).toFixed(0)})`); h.setAttribute("opacity",(1-u).toFixed(2)); }); }; }
  if(v==="r1"){ const r=S.fig(_MM_STAFF()), euros=[0,1,2,3,4].map(()=>_mmFloat(S,"€",{fill:"#22c55e",fs:14})), box=_raEl("g",null,S.front);
    box.innerHTML=`<rect x="-16" y="-10" width="32" height="18" rx="2" fill="#d4a373" stroke="#0b1020"/><path d="M-10 -10 l4 -6 h12 l4 6" fill="${S.kit.c1}" stroke="#0b1020" stroke-width=".8"/><text x="0" y="3" text-anchor="middle" font-family="Arial" font-weight="800" font-size="5" fill="#0b1020">NOVO</text>`;
    return t=>{ r.set(170,140,1.05,P("eat"),false); const h=_mmHand(r,170,140,1.05,false,1); box.setAttribute("transform",`translate(${h[0]+4},${h[1]-4})`);
      euros.forEach((e,i)=>{ const u=((t*.45+i/5)%1); e.setAttribute("transform",`translate(${(150+i*18+Math.sin(t*3+i)*10).toFixed(0)},${(110-u*90).toFixed(0)}) rotate(${(u*60).toFixed(0)})`); e.setAttribute("opacity",(1-u).toFixed(2)); }); }; }
  // situação: máquina de lavar a centrifugar, roupeiro em choque com a camisola rosa
  const m=_raEl("g",null,S.back); m.innerHTML=`<rect x="40" y="58" width="72" height="80" rx="6" fill="#f8fafc" stroke="#0b1020" stroke-width="1.6"/><rect x="44" y="62" width="64" height="10" rx="2" fill="#e2e8f0"/><circle cx="96" cy="67" r="3" fill="#ef4444"/><circle cx="86" cy="67" r="2" fill="#22c55e"/>
    <circle cx="76" cy="104" r="25" fill="#cbd5e1" stroke="#0b1020" stroke-width="1.6"/><clipPath id="mc${S.uid}"><circle cx="76" cy="104" r="20"/></clipPath><g clip-path="url(#mc${S.uid})"><rect x="56" y="84" width="40" height="40" fill="#fbcfe8"/><g class="spin"><path d="M60 100 q8 -10 16 0 q8 10 16 0 v8 q-8 10 -16 0 q-8 -10 -16 0z" fill="#f472b6"/><path d="M64 110 h10 v8 h-4 v-4 h-6z" fill="#dc2626"/><circle cx="84" cy="94" r="4" fill="#f9a8d4"/></g></g>
    <circle cx="76" cy="104" r="20" fill="none" stroke="#94a3b8" stroke-width="3"/><ellipse cx="68" cy="97" rx="6" ry="3" fill="#fff" opacity=".5"/>`;
  const spin=m.querySelector(".spin"), r=S.fig(_MM_STAFF()), pl=S.fig(_mmKitOf(_MM_PINK.c1,_MM_PINK.c2)), shirt=_raEl("g",null,S.front);
  shirt.innerHTML=`<path d="M-11 -8 l7 -5 h8 l7 5 l-4 6 h-3 v14 h-16 v-14 h-3z" fill="#f472b6" stroke="#0b1020" stroke-width=".9"/>`;
  const bub=_raEl("g",null,S.fx); bub.innerHTML=_mmBubble(210,48,"COR-DE-ROSA?!",{fs:9,tail:-12});
  return t=>{ spin.setAttribute("transform",`rotate(${(t*400)%360} 76 104)`); m.setAttribute("transform",`translate(${(Math.sin(t*40)*.8).toFixed(2)},0)`);
    r.set(190,140,1.05,{...P("card"),mouth:1},false); const h=_mmHand(r,190,140,1.05,false,1); shirt.setAttribute("transform",`translate(${h[0]+2},${h[1]-6}) rotate(${(Math.sin(t*3)*8).toFixed(0)})`);
    pl.set(280,140,1.05,P("hHead"),true); bub.setAttribute("opacity",(.6+Math.abs(Math.sin(t*2))*.4).toFixed(2)); };
};

_MM.goat=(S,v)=>{ const P=_mmPose;
  const cones=_raEl("g",null,S.back); cones.innerHTML=[60,110,160,210,260].map((x,i)=>`<path d="M${x} 132 l5 -12 l5 12z" fill="#f97316" stroke="#7c2d12" stroke-width=".8" transform="${i===2?"rotate(70 165 130)":""}"/>`).join("");
  if(v==="r0"){ const gt=_mmGoat(S.actors), pl=S.fig(S.kit), sc=_raEl("g",null,S.front), sign=_raEl("g",null,S.fx);
    sc.innerHTML=`<path d="M-6 -6 Q2 2 12 -4 l2 4 Q2 8 -8 -2z" fill="${S.kit.c1}" stroke="#0b1020" stroke-width=".7"/><rect x="-2" y="-2" width="4" height="9" fill="${S.kit.c2}" stroke="#0b1020" stroke-width=".6"/>`;
    sign.innerHTML=_mmBubble(180,40,"MASCOTE OFICIAL: CABRITAS!",{fs:9,fill:"#fde68a"});
    return t=>{ gt.g.setAttribute("transform",`translate(200,${(126-Math.abs(Math.sin(t*3))*2).toFixed(1)}) scale(1.15)`); _mmLeg(gt.legs,0);
      sc.setAttribute("transform","translate(222,118)"); pl.set(160,140,1.05,P("kneel"),false); }; }
  if(v==="r1"){ const gt=_mmGoat(S.actors), fm=S.fig(_MM_FARM()), rope=_raEl("path",{fill:"none",stroke:"#a16207","stroke-width":1.4},S.front);
    return t=>{ const x=120+((t*30)%300); fm.set(x+60,140,1.05,_raRun(t*8,"walkA","walkB"),false); gt.g.setAttribute("transform",`translate(${x},${(128-Math.abs(Math.sin(t*8))*1.5).toFixed(1)})`); _mmLeg(gt.legs,t,12,18);
      const h=_mmHand(fm,x+60,140,1.05,false,2); rope.setAttribute("d",`M${x+28} ${120} Q${(x+h[0])/2+10} ${130} ${h[0]} ${h[1]}`); }; }
  const gt=_mmGoat(S.actors), a=S.fig(S.kit), b=S.fig(_raKit(S.kit.c1,S.kit.c2)), c=S.fig(_MM_SUIT(S.kit.c1));
  const bub=_raEl("g",null,S.fx); bub.innerHTML=_mmBubble(70,46,"MÉÉÉÉ!",{fs:9,tail:8});
  return t=>{ const x=60+((t*70)%320), y=126-Math.abs(Math.sin(t*9))*5+Math.sin(t*2)*4; gt.g.setAttribute("transform",`translate(${x},${y.toFixed(1)})`); _mmLeg(gt.legs,t,20,30);
    a.set(x-50,142,1,_raRun(t*16),false); b.set(x-95,138,.95,_raRun(t*16+1),false); c.set(320,140,1,P("hHead"),true);
    bub.setAttribute("transform",`translate(${(x-60).toFixed(0)},${(y-128).toFixed(0)})`); };
};

_MM.dance=(S,v)=>{ const P=_mmPose;
  const d=S.fig(S.kit), cam=S.fig(_raKit(S.kit.c1,S.kit.c2)), ph=_raEl("g",null,S.front), cnt=_mmFloat(S,"♥ 0",{fill:"#f472b6",fs:12}), notes=[0,1,2].map(()=>_mmFloat(S,"♪",{fill:"#fde68a",fs:14}));
  ph.innerHTML=`<rect x="-5" y="-9" width="10" height="17" rx="2" fill="#111827" stroke="#94a3b8" stroke-width=".8"/><circle class="rec" cx="0" cy="-5" r="1.6" fill="#ef4444"/>`;
  const rec=ph.querySelector(".rec");
  if(v==="r1"){ const co=S.fig(_MM_SUIT(S.kit.c1)); const bub=_raEl("g",null,S.fx); bub.innerHTML=_mmBubble(250,54,"FOCO NO JOGO!",{fs:9,tail:-6});
    return t=>{ d.set(150,140,1.05,P("hHead"),false); cam.set(70,140,1,P("stand"),false); ph.setAttribute("opacity",0); cnt.setAttribute("opacity",0); notes.forEach(n=>n.setAttribute("opacity",0));
      co.set(250,140,1.05,P("point"),true); }; }
  return t=>{ const step=Math.floor(t*2.6)%4, j=Math.abs(Math.sin(t*8.2))*6; d.set(170,140-j,1.08,[P("armsUp"),P("plane"),P("fist"),P("kRoar")][step],step%2===1,Math.sin(t*8)*4);
    cam.set(80,140,1,P("card"),false); const h=_mmHand(cam,80,140,1,false,1); ph.setAttribute("transform",`translate(${h[0]+2},${h[1]-6})`); rec.setAttribute("opacity",Math.floor(t*3)%2?1:.2);
    cnt.firstChild.textContent="♥ "+(t*4.3+1.2).toFixed(1)+"K"; cnt.setAttribute("transform","translate(290,40)");
    notes.forEach((n,i)=>{ const u=((t*.6+i/3)%1); n.setAttribute("transform",`translate(${(200+i*26+Math.sin(t*3+i)*6).toFixed(0)},${(110-u*80).toFixed(0)})`); n.setAttribute("opacity",(1-u).toFixed(2)); }); };
};

_MM.dream=(S,v)=>{ const P=_mmPose, pk=_MM_PRES("#475569","#cbd5e1");
  if(v==="r0"){ const pr=S.fig(pk,{belly:true}), balloons=[0,1,2,3].map((i)=>_raEl("g",null,S.back)), conf=[];
    balloons.forEach((b,i)=>{ b.innerHTML=`<line x1="0" y1="10" x2="${(i-1.5)*3}" y2="60" stroke="#e5e7eb" stroke-width=".7"/><ellipse cx="0" cy="0" rx="9" ry="11" fill="${[S.kit.c1,S.kit.c2,"#facc15",S.kit.c1][i]}" stroke="#0b1020" stroke-width=".8"/>`; });
    const hat=_raEl("path",{d:"M-6 0 L0 -14 L6 0Z",fill:"#facc15",stroke:"#0b1020","stroke-width":.8},S.front);
    for(let i=0;i<24;i++)conf.push({e:_raEl("rect",{width:2.4,height:4,fill:[S.kit.c1,"#facc15","#fff",S.kit.c2][i%4]},S.fx),x:Math.random()*360,y:Math.random()*150,v:20+Math.random()*25});
    return t=>{ const j=Math.abs(Math.sin(t*5))*8; pr.set(180,140-j,1.1,Math.floor(t*2)%2?P("armsUp"):P("fist"),false); const hd=pr.g._head||[0,-40]; hat.setAttribute("transform",`translate(${180+hd[0]*1.1},${140-j+hd[1]*1.1-7})`);
      balloons.forEach((b,i)=>b.setAttribute("transform",`translate(${60+i*80},${(40+Math.sin(t*1.5+i)*5).toFixed(1)})`));
      conf.forEach(c=>c.e.setAttribute("transform",`translate(${c.x.toFixed(0)},${((c.y+c.v*t)%160).toFixed(0)})`)); }; }
  if(v==="r1"){ const pr=S.fig(pk,{belly:true}), cl=_raEl("g",null,S.fx); cl.innerHTML=`<ellipse cx="0" cy="0" rx="18" ry="8" fill="#64748b"/><ellipse cx="10" cy="-4" rx="10" ry="7" fill="#64748b"/>`;
    const drops=[0,1,2,3].map(i=>_raEl("line",{stroke:"#93c5fd","stroke-width":1.2},S.fx));
    const bed=_raEl("g",null,S.back); bed.innerHTML=`<rect x="140" y="98" width="140" height="22" rx="4" fill="#cbd5e1" stroke="#0b1020"/><rect x="136" y="84" width="10" height="44" fill="#7c4a24"/>`;
    return t=>{ pr.set(200,128,1.05,P("sit"),false); pr.set(200,128,1.05,{...P("sit"),a1:70,e1:110,a2:62,e2:118},false);
      cl.setAttribute("transform",`translate(204,${(44+Math.sin(t*2)*2).toFixed(1)})`); drops.forEach((d,i)=>{ const u=((t*1.6+i/4)%1); d.setAttribute("x1",194+i*7); d.setAttribute("x2",193+i*7); d.setAttribute("y1",(52+u*30).toFixed(0)); d.setAttribute("y2",(57+u*30).toFixed(0)); d.setAttribute("opacity",(1-u).toFixed(2)); }); }; }
  const bed=_raEl("g",null,S.back); bed.innerHTML=`<rect x="120" y="96" width="170" height="26" rx="5" fill="#e2e8f0" stroke="#0b1020"/><rect x="116" y="80" width="10" height="48" rx="2" fill="#7c4a24"/><rect x="284" y="92" width="10" height="36" rx="2" fill="#7c4a24"/><ellipse cx="140" cy="94" rx="16" ry="7" fill="#fff" stroke="#94a3b8"/>`;
  const pr=S.fig(pk,{belly:true}), blanket=_raEl("path",{d:"M150 92 Q210 78 282 92 L286 112 L150 112Z",fill:S.kit.c1,stroke:"#0b1020","stroke-width":1.2},S.front);
  const zz=[0,1,2].map(i=>_mmFloat(S,"Z",{fs:9+i*3,fill:"#e0e7ff"}));
  const th=_raEl("g",null,S.fx); th.innerHTML=`<circle cx="176" cy="70" r="3" fill="#fff"/><circle cx="186" cy="58" r="5" fill="#fff"/><g transform="translate(230,34)"><ellipse rx="56" ry="26" fill="#fff" stroke="#cbd5e1"/></g>`;
  const cup=_raCup(th); const lbl=_mmFloat(S,"CAMPEÕES!",{fs:10,fill:"#f2c200"});
  return t=>{ pr.set(206,95,1,{...P("lying"),rot:-90},false,0);
    zz.forEach((z,i)=>{ const u=((t*.5+i/3)%1); z.setAttribute("transform",`translate(${(150+u*30+i*4).toFixed(0)},${(66-u*40).toFixed(0)})`); z.setAttribute("opacity",(1-u).toFixed(2)); });
    cup.setAttribute("transform",`translate(212,${(50+Math.sin(t*2)*2).toFixed(1)}) scale(1.1) rotate(${(Math.sin(t*2)*6).toFixed(0)})`); lbl.setAttribute("transform","translate(252,40)"); };
};

_MM.bus=(S,v)=>{ const P=_mmPose, c1=S.kit.c1, c2=S.kit.c2;
  const bus=_raEl("g",null,S.back); bus.innerHTML=`<g class="body"><rect x="0" y="0" width="150" height="46" rx="8" fill="${c1}" stroke="#0b1020" stroke-width="1.6"/>
    ${[0,1,2,3,4].map(i=>`<rect x="${10+i*26}" y="7" width="20" height="15" rx="2" fill="#bfdbfe" stroke="#0b1020" stroke-width=".8"/>`).join("")}
    <rect x="0" y="27" width="150" height="5" fill="${c2}"/><text x="75" y="42" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="8" fill="${_raLum(c1)>.6?"#0b1020":"#fff"}">${String(S.short||"").replace(/[<&>]/g,"")} · EQUIPA</text>
    <rect x="140" y="8" width="10" height="20" rx="2" fill="#bfdbfe" stroke="#0b1020" stroke-width=".8"/></g>
    <g class="w1"><circle cx="28" cy="48" r="9" fill="#111827"/><circle cx="28" cy="48" r="3.4" fill="#9ca3af"/></g><g class="w2"><circle cx="122" cy="48" r="9" fill="#111827"/><circle cx="122" cy="48" r="3.4" fill="#9ca3af"/></g>`;
  const body=bus.querySelector(".body"), w1=bus.querySelector(".w1");
  if(v==="r0"){ const ps=[0,1,2,3].map(()=>S.fig(_raKit(c1,c2))), bags=ps.map(()=>_raEl("rect",{width:9,height:6,rx:1.5,fill:"#111827",stroke:"#475569","stroke-width":.6},S.front));
    bus.setAttribute("transform","translate(196,78) scale(.95)"); w1.setAttribute("transform","translate(0,3) scale(1,.55) translate(0,40)");
    return t=>{ ps.forEach((f,i)=>{ const x=((t*28+i*44)%240)-30; f.set(x,146,.95,_raRun(t*9+i,"walkA","walkB"),false); const h=_mmHand(f,x,146,.95,false,2); bags[i].setAttribute("x",h[0]-4); bags[i].setAttribute("y",h[1]-1); }); }; }
  if(v==="r1"){ bus.setAttribute("transform","translate(40,78) scale(.95)"); w1.setAttribute("transform","translate(0,3) scale(1,.55) translate(0,40)");
    const tow=_raEl("g",null,S.actors); tow.innerHTML=`<rect x="0" y="10" width="70" height="30" rx="4" fill="#facc15" stroke="#0b1020" stroke-width="1.4"/><rect x="44" y="0" width="26" height="22" rx="3" fill="#facc15" stroke="#0b1020" stroke-width="1.4"/><rect x="50" y="4" width="16" height="10" fill="#bfdbfe"/>
      <path d="M8 12 L-14 -4 L-18 6" fill="none" stroke="#374151" stroke-width="2.4"/><rect class="beac" x="52" y="-5" width="10" height="5" rx="1.5" fill="#f97316"/><circle cx="16" cy="42" r="8" fill="#111827"/><circle cx="56" cy="42" r="8" fill="#111827"/>`;
    const beac=tow.querySelector(".beac"), ps=[0,1].map(()=>S.fig(_raKit(c1,c2)));
    return t=>{ const x=Math.max(214,380-t*70); tow.setAttribute("transform",`translate(${x.toFixed(0)},84)`); beac.setAttribute("fill",Math.floor(t*4)%2?"#f97316":"#fde047");
      ps.forEach((f,i)=>f.set(40+i*38,146,.95,P("sit"),false)); }; }
  bus.setAttribute("transform","translate(110,76)");
  const dr=S.fig(_mmKitOf("#e5e7eb","#1e293b",{shorts:"#1e293b",socks:"#111827",hair:"#a3a3a3"})), puffs=[0,1,2,3,4].map(()=>_raEl("circle",{fill:"#e5e7eb"},S.fx));
  const txt=_mmFloat(S,"PSSSSSHHH!",{fs:10,fill:"#fff"});
  return t=>{ const sq=.55+.45*Math.max(0,1-t*.8); w1.setAttribute("transform",`translate(0,${(48*(1-sq)).toFixed(1)}) scale(1,${sq.toFixed(2)})`);
    body.setAttribute("transform",`rotate(${(-(1-sq)*6).toFixed(2)} 150 46) translate(0,${(Math.sin(t*20)*(t<1?1:0)).toFixed(2)})`);
    puffs.forEach((p,i)=>{ const u=((t*1.2+i/5)%1); p.setAttribute("cx",(110+28-u*30-i*3).toFixed(0)); p.setAttribute("cy",(130-u*20).toFixed(0)); p.setAttribute("r",(2+u*7).toFixed(1)); p.setAttribute("opacity",(.8*(1-u)).toFixed(2)); });
    txt.setAttribute("transform",`translate(100,${(80+Math.sin(t*6)*2).toFixed(1)})`);
    dr.set(176,146,.95,P("hHead"),true); };
};

_MM.rival=(S,v)=>{ const P=_mmPose, ok=_MM_SUIT((S.opp&&S.opp.c1)||"#7f1d1d"), me=_MM_SUIT(S.kit.c1);
  const tv=_raEl("g",null,S.back); tv.innerHTML=`<rect x="34" y="12" width="190" height="108" rx="8" fill="#0b1020" stroke="#475569" stroke-width="3"/><rect x="42" y="20" width="174" height="92" fill="#1e3a5f"/>
    <rect x="42" y="96" width="174" height="16" fill="#b91c1c"/><text x="50" y="107" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="7.6" fill="#fff">ÚLTIMA HORA · TREINADOR RIVAL PROVOCA</text><rect x="118" y="120" width="22" height="10" fill="#334155"/>`;
  const rv=S.fig(ok), mic=_raEl("g",null,S.back); mic.innerHTML=`<line x1="150" y1="98" x2="146" y2="72" stroke="#111" stroke-width="2"/><rect x="138" y="70" width="16" height="10" rx="2" fill="#0ea5e9"/>`;
  const clip=_raEl("clipPath",{id:"tvc"+S.uid},S.svg.querySelector("defs")||S.svg); _raEl("rect",{x:42,y:20,width:174,height:76},clip); rv.g.parentNode.removeChild(rv.g); const tvg=_raEl("g",{"clip-path":`url(#tvc${S.uid})`},S.back); tvg.appendChild(rv.g);
  const bub=_raEl("g",null,S.fx); bub.innerHTML=_mmBubble(184,38,v==="q"?"#@%&!! HAHAHA":"…",{fs:8,tail:-10});
  const us=S.fig(me), steam=[0,1,2].map(()=>_raEl("circle",{fill:"#f8fafc"},S.fx));
  if(v==="r0"){ const bolts=[0,1,2].map(()=>_mmFloat(S,"⚡",{fs:16,fill:"#facc15"})); const b2=_raEl("g",null,S.fx); b2.innerHTML=_mmBubble(290,40,"RESPONDEMOS EM CAMPO!",{fs:8,tail:-6});
    return t=>{ rv.set(130,140,1.25,P("hHead"),false); us.set(300,140,1.1,Math.floor(t*2)%2?P("point"):P("protest"),true); bub.setAttribute("opacity",0);
      bolts.forEach((b,i)=>{ b.setAttribute("transform",`translate(${230+i*20},${(80+Math.sin(t*9+i)*6).toFixed(0)})`); b.setAttribute("opacity",Math.floor(t*6+i)%2?1:.3); }); steam.forEach(s=>s.setAttribute("opacity",0)); }; }
  if(v==="r1"){ const wb=_raEl("g",null,S.back); wb.innerHTML=`<rect x="236" y="22" width="96" height="66" rx="3" fill="#f8fafc" stroke="#475569" stroke-width="2"/><line x1="284" y1="88" x2="276" y2="128" stroke="#475569" stroke-width="2"/><line x1="284" y1="88" x2="292" y2="128" stroke="#475569" stroke-width="2"/>
      <g stroke="#1d4ed8" stroke-width="1.6" fill="none"><circle cx="256" cy="40" r="4"/><circle cx="270" cy="66" r="4"/><path d="M300 36 l6 6 m0 -6 l-6 6 M310 62 l6 6 m0 -6 l-6 6"/><path class="arr" d="M260 44 Q284 52 302 40"/></g>`;
    bub.setAttribute("opacity",.4);
    return t=>{ rv.set(130,140,1.25,P("protest"),false); us.set(232,140,1.1,{...P("point"),a1:120,e1:10},false); steam.forEach(s=>s.setAttribute("opacity",0)); }; }
  return t=>{ rv.set(130,140,1.25,Math.floor(t*2.5)%2?P("protest"):P("kRoar"),false,Math.sin(t*6)*3); us.set(300,140,1.1,P("cross"),true);
    bub.setAttribute("transform",`translate(0,${(Math.sin(t*4)*1.5).toFixed(1)})`);
    steam.forEach((s,i)=>{ const u=((t*.9+i/3)%1); s.setAttribute("cx",(300+(i-1)*6+Math.sin(t*4+i)*3).toFixed(0)); s.setAttribute("cy",(70-u*30).toFixed(0)); s.setAttribute("r",(2+u*6).toFixed(1)); s.setAttribute("opacity",(.8*(1-u)).toFixed(2)); }); };
};

/* ---- novos momentos ---- */
_MM.coldwater=(S,v)=>{ const P=_mmPose;
  const drops=Array.from({length:30},(_,i)=>({e:_raEl("line",{stroke:"#7dd3fc","stroke-width":1.1,"stroke-linecap":"round"},S.fx),x:[70,170,270][i%3]+(Math.random()-.5)*18,o:Math.random()}));
  const ice=_raEl("g",null,S.back); ice.innerHTML=[70,170,270].map(x=>`<path d="M${x-8} 28 l2 7 l2 -7 l2 9 l2 -9 l2 6 l2 -6z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width=".6"/>`).join("");
  const tint=_raEl("rect",{width:360,height:150,fill:"#38bdf8",opacity:.12},S.fx);
  if(v==="r1"){ const pb=S.fig(_MM_PLUMB()), boiler=_raEl("g",null,S.back), steam=[0,1,2,3].map(()=>_raEl("circle",{fill:"#fff"},S.fx)), pl=S.fig(S.kit);
    boiler.innerHTML=`<rect x="300" y="40" width="40" height="70" rx="4" fill="#e5e7eb" stroke="#475569" stroke-width="1.4"/><circle cx="320" cy="62" r="8" fill="#f97316"/><path d="M320 56 q4 4 0 10 q-4 -4 0 -10" fill="#fde047"/>`;
    const wr=_raEl("path",{d:"M0 0 l10 0 l3 -3 l2 2 l-3 3 l2 2 l-2 2 l-3 -3",stroke:"#6b7280","stroke-width":2.2,fill:"none"},S.front);
    tint.setAttribute("fill","#fb923c"); tint.setAttribute("opacity",.08); ice.setAttribute("opacity",0);
    return t=>{ pb.set(280,140,1.05,{...P("point"),a1:100+Math.sin(t*8)*20},true); const h=_mmHand(pb,280,140,1.05,true,1); wr.setAttribute("transform",`translate(${h[0]-10},${h[1]}) rotate(${(Math.sin(t*8)*30).toFixed(0)})`);
      pl.set(160,140,1.05,P("armsUp"),false);
      drops.forEach(d=>d.e.setAttribute("opacity",0)); steam.forEach((s,i)=>{ const u=((t*.6+i/4)%1); s.setAttribute("cx",(140+i*20+Math.sin(t+i)*6).toFixed(0)); s.setAttribute("cy",(60-u*40).toFixed(0)); s.setAttribute("r",(4+u*10).toFixed(1)); s.setAttribute("opacity",(.6*(1-u)).toFixed(2)); }); }; }
  const a=S.fig(S.kit), b=S.fig(_raKit(S.kit.c1,S.kit.c2)), txt=_mmFloat(S,v==="r0"?"FORÇA!":"BRRRR!",{fs:14,fill:v==="r0"?"#fde047":"#e0f2fe"});
  return t=>{ const sh=v==="r0"?0:Math.sin(t*60)*1.4;
    a.set(70+sh,140,1.05,v==="r0"?P("fist"):P("shiver"),false); b.set(170-sh,140,1.05,v==="r0"?P("armsUp"):P("shiver"),true);
    drops.forEach(d=>{ const u=((t*1.8+d.o)%1); d.e.setAttribute("x1",d.x.toFixed(1)); d.e.setAttribute("x2",(d.x-.5).toFixed(1)); d.e.setAttribute("y1",(30+u*100).toFixed(0)); d.e.setAttribute("y2",(36+u*100).toFixed(0)); d.e.setAttribute("opacity",(.9*(1-u*.6)).toFixed(2)); });
    txt.setAttribute("transform",`translate(${(250+Math.sin(t*30)*1.5).toFixed(1)},70) scale(${(1+Math.sin(t*6)*.06).toFixed(3)})`); };
};
_MM.sprinkler=(S,v)=>{ const P=_mmPose, sp=[70,180,290];
  const jets=sp.map(x=>{ const g=_raEl("g",null,S.fx); const arr=Array.from({length:12},()=>_raEl("circle",{r:1.3,fill:"#bae6fd"},g)); _raEl("rect",{x:x-3,y:128,width:6,height:5,fill:"#374151"},S.back); return {x,arr,g}; });
  const on=v!=="r1";
  if(v==="r1"){ const gk=S.fig(_MM_ORANGE()), co=S.fig(_MM_SUIT(S.kit.c1)); const bub=_raEl("g",null,S.fx); bub.innerHTML=_mmBubble(250,54,"QUEM LIGOU ISTO?!",{fs:8.5,tail:-10});
    const pud=_raEl("g",null,S.back); pud.innerHTML=[60,170,280].map(x=>`<ellipse cx="${x}" cy="138" rx="24" ry="4" fill="#60a5fa" opacity=".45"/>`).join("");
    return t=>{ jets.forEach(j=>j.arr.forEach(c=>c.setAttribute("opacity",0))); gk.set(150,142,1.05,P("hHead"),false); co.set(250,142,1.05,P("point"),true); }; }
  const ps=[0,1,2].map(()=>S.fig(_raKit(S.kit.c1,S.kit.c2))); const umb=_raEl("path",{d:"M-14 0 Q0 -14 14 0Z M0 0 v14",fill:"#ef4444",stroke:"#0b1020","stroke-width":1},S.front); const co=S.fig(_MM_SUIT(S.kit.c1));
  return t=>{ jets.forEach((j,k)=>{ const ang=Math.sin(t*1.6+k)*0.9; j.arr.forEach((c,i)=>{ const u=((t*1.4+i/12)%1), a=-Math.PI/2+ang; c.setAttribute("cx",(j.x+Math.cos(a)*u*60+ (i%2?6:-6)*u).toFixed(1)); c.setAttribute("cy",(128+Math.sin(a)*u*60+u*u*70).toFixed(1)); c.setAttribute("opacity",(on?(1-u):0).toFixed(2)); }); });
    if(v==="r0") ps.forEach((f,i)=>{ const x=((t*60+i*110)%420)-30; f.set(x,142,1,P("slide"),false); });
    else ps.forEach((f,i)=>{ const x=320-((t*55+i*100)%380); f.set(x,142,1,_raRun(t*16+i),true); });
    co.set(330,142,1,P("stand"),true); const h=_mmHand(co,330,142,1,true,1); umb.setAttribute("transform",`translate(${h[0]},${h[1]-12})`); umb.setAttribute("opacity",v==="r0"?0:1); };
};
_MM.dogball=(S,v)=>{ const P=_mmPose;
  if(v==="r0"){ const dg=_mmDog(S.actors,true), pl=S.fig(S.kit), band=_raEl("path",{d:"M-6 -4 L6 -4 L0 6Z",fill:S.kit.c1,stroke:"#0b1020","stroke-width":.7},S.front); const hearts=[0,1,2].map(()=>_mmFloat(S,"♥",{fill:"#f472b6",fs:11}));
    return t=>{ dg.g.setAttribute("transform","translate(200,128) scale(1.1)"); dg.tail.setAttribute("transform",`rotate(${(Math.sin(t*20)*20).toFixed(0)} -18 -4)`); band.setAttribute("transform","translate(222,124)");
      pl.set(160,142,1.05,P("kneel"),false); hearts.forEach((h,i)=>{ const u=((t*.5+i/3)%1); h.setAttribute("transform",`translate(${190+i*14},${(110-u*50).toFixed(0)})`); h.setAttribute("opacity",(1-u).toFixed(2)); }); }; }
  if(v==="r1"){ const net=_raEl("g",null,S.actors); net.innerHTML=`<path d="M-24 0 Q0 26 24 0Z" fill="none" stroke="#0b1020" stroke-width="1"/>`+[[-14,-4],[-4,-6],[6,-4],[16,-2],[-8,4],[4,4],[12,6],[-16,6]].map(p=>`<g transform="translate(${p[0]},${p[1]})">${_mmBallSvg(5)}</g>`).join("");
    const pl=S.fig(S.kit), b=_raEl("g",null,S.front); b.innerHTML=_mmBallSvg(4.4);
    return t=>{ net.setAttribute("transform","translate(110,128)"); pl.set(220,142,1.05,P("stand"),false); const u=Math.abs(Math.sin(t*3)); b.setAttribute("transform",`translate(234,${(132-u*30).toFixed(1)}) rotate(${(t*300)%360})`); }; }
  const dg=_mmDog(S.actors,true), ps=[0,1,2].map(()=>S.fig(_raKit(S.kit.c1,S.kit.c2))), bub=_raEl("g",null,S.fx); bub.innerHTML=_mmBubble(0,0,"A BOLA DO JOGO!",{fs:8});
  return t=>{ const x=((t*80)%420)-20, y=130-Math.abs(Math.sin(t*12))*4; dg.g.setAttribute("transform",`translate(${x.toFixed(0)},${y.toFixed(1)})`); _mmLeg(dg.legs,t,24,28); dg.tail.setAttribute("transform",`rotate(${(Math.sin(t*24)*16).toFixed(0)} -18 -4)`);
    ps.forEach((f,i)=>f.set(x-50-i*34,144,1,_raRun(t*17+i),false)); bub.setAttribute("transform",`translate(${(x-90).toFixed(0)},92)`); };
};
_MM.bifanas=(S,v)=>{ const P=_mmPose;
  const ps=[0,1,2].map(i=>S.fig(_raKit(S.kit.c1,S.kit.c2))), table=_raEl("g",null,S.front), buns=ps.map(()=>_raEl("g",null,S.front)), steam=[0,1,2].map(()=>_raEl("path",{fill:"none",stroke:"#fff","stroke-width":1.4,"stroke-linecap":"round"},S.fx));
  table.innerHTML=`<rect x="40" y="104" width="280" height="10" rx="2" fill="#a16207" stroke="#713f12"/><rect x="40" y="114" width="280" height="36" fill="#854d0e"/><path d="M40 114 h280" stroke="#fff" stroke-dasharray="6 6" stroke-width="3" opacity=".25"/>
    <ellipse cx="180" cy="102" rx="44" ry="5" fill="#f8fafc" stroke="#94a3b8"/>${[[-26,0],[-9,0],[8,0],[25,0],[-17,-6],[0,-6],[17,-6],[-8,-12],[9,-12]].map(p=>`<g transform="translate(${180+p[0]},${98+p[1]})"><ellipse rx="8" ry="4.4" fill="#e0b070" stroke="#92400e" stroke-width=".7"/><path d="M-7 0 q7 2 14 0" stroke="#7c2d12" stroke-width="1.6" fill="none"/></g>`).join("")}
    <rect x="236" y="86" width="7" height="16" rx="2" fill="#facc15" stroke="#0b1020" stroke-width=".7"/><rect x="248" y="88" width="7" height="14" rx="2" fill="#dc2626" stroke="#0b1020" stroke-width=".7"/>`;
  buns.forEach(b=>b.innerHTML=`<ellipse rx="6" ry="3.4" fill="#e0b070" stroke="#92400e" stroke-width=".7"/><path d="M-5 0 q5 2 10 0" stroke="#7c2d12" stroke-width="1.4" fill="none"/>`);
  const ow=S.fig(_mmKitOf("#f8fafc","#ef4444",{shorts:"#111827",socks:"#111827",hair:"#2a1d14"}),{belly:true}), tray=_raEl("rect",{width:24,height:3,rx:1,fill:"#94a3b8"},S.front);
  if(v==="r1"){ const bub=_raEl("g",null,S.fx); bub.innerHTML=_mmBubble(180,40,"OBRIGADO… FICA PARA DEPOIS DO JOGO!",{fs:7.6});
    table.setAttribute("transform","translate(0,30)");
    return t=>{ ps.forEach((f,i)=>{ const x=((t*40+i*60)%300)+20; f.set(x,132,.95,_raRun(t*14+i),false); buns[i].setAttribute("opacity",0); }); ow.set(320,132,1,P("hHead"),true); tray.setAttribute("opacity",0);
      steam.forEach((s,i)=>{ const u=((t*.7+i/3)%1); s.setAttribute("d",`M${168+i*12} ${92-u*30} q4 -4 0 -8 q-4 -4 0 -8`); s.setAttribute("opacity",(.7*(1-u)).toFixed(2)); }); }; }
  return t=>{ ps.forEach((f,i)=>{ const x=110+i*70, bob=Math.abs(Math.sin(t*4+i))*2; f.set(x,120-bob,1,(Math.floor(t*1.5+i)%2)?P("eat"):P("fist"),i===2); const h=_mmHand(f,x,120-bob,1,i===2,1); buns[i].setAttribute("transform",`translate(${h[0]},${h[1]-2})`); });
    ow.set(330,132,1,P("eat"),true); const h=_mmHand(ow,330,132,1,true,1); tray.setAttribute("x",h[0]-12); tray.setAttribute("y",h[1]-3);
    steam.forEach((s,i)=>{ const u=((t*.7+i/3)%1); s.setAttribute("d",`M${168+i*12} ${92-u*30} q4 -4 0 -8 q-4 -4 0 -8`); s.setAttribute("opacity",(.7*(1-u)).toFixed(2)); }); };
};
_MM.blackout=(S,v)=>{ const P=_mmPose, lamps=[...S.svg.querySelectorAll(".lamp,.lampG")], dark=_raEl("rect",{width:360,height:150,fill:"#000"},S.fx);
  const ps=[0,1,2,3].map(()=>S.fig(_raKit(S.kit.c1,S.kit.c2))), beams=[0,1,2].map(()=>_raEl("path",{fill:"#fef9c3",opacity:.0},S.fx));
  if(v==="r1"){ return t=>{ lamps.forEach(l=>l.setAttribute("opacity",.1)); dark.setAttribute("opacity",.55); ps.forEach((f,i)=>{ const x=((t*24+i*50)%300)+20; f.set(x,142,.95,_raRun(t*9+i,"walkA","walkB"),true); }); beams.forEach(b=>b.setAttribute("opacity",0)); }; }
  const pum=_mmFloat(S,"PUM!",{fs:12,fill:"#fde047"});
  return t=>{ const lc=t%4; const off=v==="r0"?true:(lc>1.2); const flick=!off&&lc>.8&&Math.random()<.5;
    lamps.forEach(l=>l.setAttribute("opacity",off||flick?.08:1)); dark.setAttribute("opacity",off?.62:(flick?.4:0));
    ps.forEach((f,i)=>{ if(v==="r0"){ const x=((t*40+i*90)%400)-20; f.set(x,142,.95,_raRun(t*14+i),false); } else { const x=60+i*80+Math.sin(t*2+i)*14; f.set(x,142,.95,off?(i===1&&lc>2.2?P("faceDn"):P("hHead")):P("stand"),i%2===1); } });
    beams.forEach((b,i)=>{ if(!off){ b.setAttribute("opacity",0); return; } const x=80+i*100+Math.sin(t*1.4+i*2)*40; b.setAttribute("d",`M${x} 120 L${x-26} 150 L${x+26} 150Z`); b.setAttribute("opacity",.35); });
    pum.setAttribute("opacity",(v!=="r0"&&off&&lc>2.2&&lc<3)?1:0); pum.setAttribute("transform","translate(150,110)"); };
};
_MM.presplay=(S,v)=>{ const P=_mmPose, pr=S.fig(_MM_PRES(S.kit.c1,S.kit.c2),{belly:true}), ball=_raEl("g",null,S.front); ball.innerHTML=_mmBallSvg(4.4);
  const ps=[0,1].map(()=>S.fig(_raKit(S.kit.c1,S.kit.c2))); const stars=[0,1,2].map(()=>_mmFloat(S,"★",{fs:9,fill:"#facc15"}));
  if(v==="r1"){ const bench=_raEl("g",null,S.back); bench.innerHTML=`<rect x="140" y="112" width="90" height="6" fill="#a16207" stroke="#713f12"/><rect x="146" y="118" width="4" height="22" fill="#713f12"/><rect x="220" y="118" width="4" height="22" fill="#713f12"/>`;
    const cl=_raEl("g",null,S.fx); cl.innerHTML=`<ellipse cx="0" cy="0" rx="16" ry="7" fill="#64748b"/><ellipse cx="9" cy="-4" rx="9" ry="6" fill="#64748b"/>`;
    return t=>{ pr.set(186,140,1.05,{...P("sit"),a1:70,e1:110,a2:62,e2:118},false); cl.setAttribute("transform",`translate(190,${(58+Math.sin(t*2)*2).toFixed(1)})`); ball.setAttribute("opacity",0); stars.forEach(s=>s.setAttribute("opacity",0));
      ps.forEach((f,i)=>f.set(60+i*40,142,1,P("stand"),false)); }; }
  if(v==="r0"){ return t=>{ const lc=t%4;
      if(lc<1) pr.set(150,140,1.1,_raRun(t*10),false); else if(lc<1.4) pr.set(160,140,1.1,P("kick"),false); else pr.set(165,140,1.1,P("lying"),false,0);
      const bu=_raSeg(lc,1.1,3.5); ball.setAttribute("transform",`translate(${(178+bu*40).toFixed(0)},${(136).toFixed(0)}) rotate(${(bu*200).toFixed(0)})`);
      stars.forEach((s,i)=>{ const a=t*5+i*2.1; s.setAttribute("transform",`translate(${(150+Math.cos(a)*12).toFixed(1)},${(122+Math.sin(a)*4).toFixed(1)})`); s.setAttribute("opacity",lc>1.6?1:0); });
      ps.forEach((f,i)=>f.set(270+i*40,142,1,lc>1.6?P("armsUp"):P("stand"),true)); }; }
  const bub=_raEl("g",null,S.fx); bub.innerHTML=_mmBubble(150,42,"SÓ 5 MINUTINHOS!",{fs:9,tail:6});
  return t=>{ const st=Math.floor(t*1.2)%3; pr.set(150,140,1.1,[P("stretch"),P("crouch"),P("armsUp")][st],st===1); ball.setAttribute("transform","translate(186,136)"); stars.forEach(s=>s.setAttribute("opacity",0));
    ps.forEach((f,i)=>f.set(270+i*40,142,1,i?P("hHead"):P("cross"),true)); };
};
_MM.bibs=(S,v)=>{ const P=_mmPose, bag=_raEl("g",null,S.back);
  bag.innerHTML=`<path d="M0 0 Q30 -14 60 0 L56 24 L4 24Z" fill="#78350f" stroke="#0b1020" stroke-width="1.2"/><path d="M8 -2 Q30 -18 52 -2" fill="none" stroke="#a16207" stroke-width="2.4"/><path d="M10 0 Q30 8 50 0" fill="#1f1205"/>`;
  if(v==="r0"){ const ps=[0,1,2,3].map(()=>S.fig(_raKit(_MM_NEON.c1,_MM_NEON.c2))); bag.setAttribute("opacity",0); const tag=_mmFloat(S,"MODO COLETE!",{fs:13,fill:"#bef264"}); tag.setAttribute("transform","translate(180,34)");
    return t=>ps.forEach((f,i)=>{ const j=Math.max(0,Math.sin(t*5+i*1.6))*9; f.set(70+i*70,142-j,1.05,i%2?P("armsUp"):P("fist"),i>1); }); }
  if(v==="r1"){ const o=(S.opp&&S.opp.c1)?S.opp:{c1:"#1d4ed8",c2:"#ffffff"}; const a=S.fig(_raKit(o.c1,o.c2)), b=S.fig(_raKit(o.c1,o.c2)), c=S.fig(_raKit(o.c1,o.c2)); bag.setAttribute("opacity",0);
    const bub=_raEl("g",null,S.fx); bub.innerHTML=_mmBubble(180,40,"EMPRESTADAS PELO ADVERSÁRIO",{fs:8});
    return t=>{ a.set(140,142,1.05,P("hug"),false); b.set(176,142,1.05,P("hug"),true); c.set(270,142,1.05,P("protest"),true); }; }
  bag.setAttribute("transform","translate(150,116)");
  const fl=[0,1].map(()=>_mmFloat(S,"·",{fs:16,fill:"#111"})), rp=S.fig(_MM_STAFF()), ps=[0,1].map(()=>S.fig(_raKit(S.kit.c1,S.kit.c2)));
  const bub=_raEl("g",null,S.fx); bub.innerHTML=_mmBubble(110,46,"O SACO… FICOU EM CASA!",{fs:8,tail:6});
  return t=>{ rp.set(110,142,1.05,P("hHead"),false); ps.forEach((f,i)=>f.set(250+i*44,142,1.05,P("protest"),true)); fl.forEach((f,i)=>f.setAttribute("transform",`translate(${(180+Math.sin(t*5+i*2)*16).toFixed(0)},${(106+Math.cos(t*6+i)*6).toFixed(0)})`)); };
};
_MM.cake=(S,v)=>{ const P=_mmPose, rp=S.fig(_MM_STAFF()), cake=_raEl("g",null,S.front), banner=_raEl("g",null,S.back), conf=[];
  const big=v!=="r1";
  cake.innerHTML=big?`<rect x="-30" y="-14" width="60" height="16" rx="3" fill="#fbcfe8" stroke="#0b1020" stroke-width="1"/><rect x="-22" y="-26" width="44" height="13" rx="3" fill="#fce7f3" stroke="#0b1020" stroke-width="1"/><path d="M-30 -10 q5 4 10 0 q5 4 10 0 q5 4 10 0 q5 4 10 0 q5 4 10 0 q5 4 10 0" stroke="${S.kit.c1}" stroke-width="2" fill="none"/>${[-15,-5,5,15].map(x=>`<rect x="${x-1.2}" y="-36" width="2.4" height="10" fill="#60a5fa"/><path class="fl" d="M${x} -42 q3 3 0 6 q-3 -3 0 -6" fill="#f59e0b"/>`).join("")}`
    :`<rect x="-8" y="-10" width="16" height="10" rx="2" fill="#d4a373" stroke="#0b1020" stroke-width=".8"/><path d="M-8 -10 q8 -8 16 0" fill="#fbcfe8" stroke="#0b1020" stroke-width=".8"/><rect x="-1" y="-20" width="2" height="8" fill="#60a5fa"/><path class="fl" d="M0 -25 q2.4 2.4 0 5 q-2.4 -2.4 0 -5" fill="#f59e0b"/>`;
  const fls=[...cake.querySelectorAll(".fl")];
  banner.innerHTML=`<path d="M40 14 Q180 34 320 14" stroke="#64748b" fill="none"/>${"PARABÉNS SR. ZÉ!".split("").map((ch,i,a)=>{ const x=52+i*(256/a.length); return `<g transform="translate(${x},${(18+Math.sin(i/a.length*Math.PI)*12).toFixed(0)})"><path d="M0 0 h14 l-7 16z" fill="${[S.kit.c1,"#facc15",S.kit.c2][i%3]}" stroke="#0b1020" stroke-width=".5"/><text x="7" y="9" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="7" fill="${_raLum([S.kit.c1,"#facc15",S.kit.c2][i%3])>.6?"#0b1020":"#fff"}">${ch}</text></g>`; }).join("")}`;
  const ps=[0,1,2].map(()=>S.fig(_raKit(S.kit.c1,S.kit.c2)));
  if(big)for(let i=0;i<22;i++)conf.push({e:_raEl("rect",{width:2.4,height:4,fill:[S.kit.c1,"#facc15","#fff"][i%3]},S.fx),x:Math.random()*360,y:Math.random()*150,v:20+Math.random()*30});
  const notes=[0,1].map(()=>_mmFloat(S,"♪",{fs:13,fill:"#fde68a"}));
  const tbl=_raEl("g",null,S.back); tbl.innerHTML=`<rect x="214" y="108" width="72" height="6" rx="1" fill="#f8fafc" stroke="#94a3b8"/><rect x="222" y="114" width="4" height="26" fill="#94a3b8"/><rect x="274" y="114" width="4" height="26" fill="#94a3b8"/>`;
  return t=>{ rp.set(170,140,1.05,big?P("armsUp"):P("protest"),false); cake.setAttribute("transform",`translate(250,${big?108:108})`); fls.forEach((f,i)=>f.setAttribute("transform",`scale(${(1+Math.sin(t*14+i)*.15).toFixed(2)})`));
    ps.forEach((f,i)=>{ const x=[70,115,325][i]; f.set(x,142,1,(Math.floor(t*2+i)%2)?P("armsUp"):P("fist"),x>180); });
    conf.forEach(c=>c.e.setAttribute("transform",`translate(${c.x.toFixed(0)},${((c.y+c.v*t)%160).toFixed(0)})`));
    notes.forEach((n,i)=>{ const u=((t*.6+i/2)%1); n.setAttribute("transform",`translate(${(110+i*150+Math.sin(t*3)*5).toFixed(0)},${(100-u*60).toFixed(0)})`); n.setAttribute("opacity",(1-u).toFixed(2)); }); };
};
_MM.tractor=(S,v)=>{ const P=_mmPose, tr=_raEl("g",null,S.actors), tracks=_raEl("path",{fill:"none",stroke:"#6b4f2a","stroke-width":7,opacity:.55,"stroke-dasharray":"4 3"},S.back);
  tr.innerHTML=`<g class="trb"><rect x="-6" y="-26" width="40" height="18" rx="3" fill="#15803d" stroke="#0b1020" stroke-width="1.2"/><rect x="-6" y="-46" width="22" height="22" rx="2" fill="#15803d" stroke="#0b1020" stroke-width="1.2"/><rect x="-2" y="-42" width="14" height="10" fill="#bfdbfe"/><rect x="26" y="-36" width="4" height="12" fill="#374151"/></g>
    <circle cx="2" cy="-6" r="13" fill="#111827"/><circle cx="2" cy="-6" r="5" fill="#facc15"/><circle cx="30" cy="-4" r="7" fill="#111827"/><circle cx="30" cy="-4" r="2.6" fill="#facc15"/>
    <g class="drv" transform="translate(6,-44)"><circle r="4" fill="#e8b48f" stroke="#0b1020" stroke-width=".6"/><path d="M-5 -2 h10 l-2 -3 h-6z" fill="#a16207"/></g>`;
  const smoke=[0,1,2,3].map(()=>_raEl("circle",{fill:"#6b7280"},S.fx));
  if(v==="r1"){ const car=_raEl("g",null,S.actors); car.innerHTML=`<rect x="0" y="-18" width="58" height="16" rx="5" fill="#f8fafc" stroke="#0b1020" stroke-width="1.2"/><rect x="12" y="-28" width="30" height="12" rx="3" fill="#f8fafc" stroke="#0b1020"/><rect x="0" y="-11" width="58" height="4" fill="#15803d"/><rect class="lb" x="22" y="-32" width="14" height="4" rx="1.5" fill="#3b82f6"/><circle cx="12" cy="-2" r="6" fill="#111827"/><circle cx="46" cy="-2" r="6" fill="#111827"/><text x="29" y="-19" text-anchor="middle" font-family="Arial Black" font-weight="900" font-size="5.5" fill="#15803d">GNR</text>`;
    const lb=car.querySelector(".lb");
    return t=>{ tr.setAttribute("transform","translate(150,140)"); tracks.setAttribute("d","M0 138 L150 138"); car.setAttribute("transform",`translate(${Math.max(240,380-t*80).toFixed(0)},142)`); lb.setAttribute("fill",Math.floor(t*5)%2?"#3b82f6":"#ef4444"); smoke.forEach(s=>s.setAttribute("opacity",0)); }; }
  const ps=[0,1].map(()=>S.fig(_raKit(S.kit.c1,S.kit.c2))), mow=v==="r0"?_raEl("g",null,S.actors):null, stripes=v==="r0"?_raEl("rect",{y:120,height:24,fill:"#86efac",opacity:.45},S.back):null;
  if(mow)mow.innerHTML=`<rect x="-36" y="-12" width="26" height="10" rx="2" fill="#dc2626" stroke="#0b1020"/><line x1="-10" y1="-8" x2="-6" y2="-8" stroke="#111" stroke-width="2"/>`;
  return t=>{ const x=((t*45)%440)-40; tr.setAttribute("transform",`translate(${x.toFixed(0)},${(140-Math.abs(Math.sin(t*10))*1).toFixed(1)})`); tracks.setAttribute("d",`M-40 137 L${(x-6).toFixed(0)} 137`);
    if(mow)mow.setAttribute("transform",`translate(${x.toFixed(0)},140)`); if(stripes){ stripes.setAttribute("x",-40); stripes.setAttribute("width",Math.max(0,x-10)); tracks.setAttribute("opacity",0); }
    smoke.forEach((s,i)=>{ const u=((t*1.2+i/4)%1); s.setAttribute("cx",(x+28-u*14).toFixed(0)); s.setAttribute("cy",(102-u*26).toFixed(0)); s.setAttribute("r",(2+u*6).toFixed(1)); s.setAttribute("opacity",(.6*(1-u)).toFixed(2)); });
    ps.forEach((f,i)=>f.set(240+i*50,142,1,v==="r0"?P("fist"):P("hHead"),true)); };
};
_MM.tree=(S,v)=>{ const P=_mmPose, tree=_raEl("g",null,S.back);
  tree.innerHTML=`<rect x="262" y="50" width="20" height="92" fill="#7c4a24" stroke="#3f2410"/><path d="M272 70 L248 50 M272 86 L298 64" stroke="#7c4a24" stroke-width="6" stroke-linecap="round"/>
    <circle cx="250" cy="38" r="26" fill="#2f6f2e"/><circle cx="290" cy="34" r="28" fill="#3b7d39"/><circle cx="272" cy="16" r="24" fill="#2f6f2e"/><circle cx="306" cy="58" r="18" fill="#3b7d39"/><circle cx="238" cy="58" r="16" fill="#3b7d39"/>
    <g transform="translate(262,44)">${_mmBallSvg(5)}</g><path d="M290 46 l9 -3 l2 5 l-9 3z" fill="#111827"/>`;
  if(v==="r0"){ const cl=S.fig(S.kit), ps=[0,1].map(()=>S.fig(_raKit(S.kit.c1,S.kit.c2)));
    return t=>{ const up=Math.min(1,(t%4)/2.6); cl.set(262,142-up*70,1,P("climb"),false,-8); ps.forEach((f,i)=>f.set(150+i*50,142,1,Math.floor(t*2+i)%2?P("armsUp"):P("fist"),false)); }; }
  if(v==="r1"){ const co=S.fig(_MM_SUIT(S.kit.c1)), b=_raEl("g",null,S.front); b.innerHTML=_mmBallSvg(4.4); const ps=[0,1].map(()=>S.fig(_raKit(S.kit.c1,S.kit.c2)));
    return t=>{ co.set(150,142,1.05,P("card"),false); const h=_mmHand(co,150,142,1.05,false,1); b.setAttribute("transform",`translate(${h[0]},${h[1]-4})`); ps.forEach((f,i)=>{ const x=((t*50+i*120)%330); f.set(x,144,1,_raRun(t*15+i),false); }); }; }
  const ps=[0,1,2].map(()=>S.fig(_raKit(S.kit.c1,S.kit.c2))), boots=[0,1,2].map(()=>_raEl("path",{d:"M-5 -2 h6 v-4 h3 v6 h2 v3 h-11z",fill:"#111827",stroke:"#e5e7eb","stroke-width":.4},S.fx));
  return t=>{ ps.forEach((f,i)=>{ const ph=(t*.9+i/3)%1; f.set(120+i*42,142,1,ph<.35?P("throwB"):P("throwF"),false); const u=_raSeg(ph,.35,1);
      boots[i].setAttribute("transform",`translate(${(130+i*42+u*(130-i*30)).toFixed(0)},${(110-Math.sin(u*Math.PI)*90+u*20).toFixed(0)}) rotate(${(u*720).toFixed(0)})`); boots[i].setAttribute("opacity",u>0&&u<1?1:0); }); };
};

/* ---------- API ---------- */
const _MM_BG={pink:"room",goat:"pitch",dance:"room",dream:"bedroom",bus:"road",rival:"tv",coldwater:"shower",sprinkler:"pitch",dogball:"pitch",bifanas:"tasca",blackout:"night",presplay:"pitch",bibs:"pitch",cake:"room",tractor:"pitch",tree:"pitch"};
function momentArtExists(art){ return !!_MM[art]; }
/* arte de um evento (campo art, ou pelo título em gravações antigas) */
function momentArtFor(e){ if(!e)return null; if(e.art&&_MM[e.art])return e.art; const t=String(e.title||"").toLowerCase();
  const map=[[/cor-de-rosa/,"pink"],[/invas[aã]o no relvado|cabra/,"goat"],[/viral/,"dance"],[/sonho do presidente/,"dream"],[/autocarro/,"bus"],[/provoca[cç][aã]o/,"rival"]];
  for(const [re,a] of map) if(re.test(t)) return a; return null; }
function showMomentArt(el,art,o){
  o=o||{}; if(!el||!_MM[art]||typeof _raFigure!=="function")return false;
  const run=(el._mmRun=(el._mmRun||0)+1), uid=++_MM_UID;
  if(typeof _raReg==="function"){ _raReg(o.opp); _raReg(o.kit); }
  const kit=_raKit((o.kit&&o.kit.c1)||"#1d4ed8",(o.kit&&o.kit.c2)||"#ffffff");
  el.innerHTML=`<svg viewBox="0 0 ${MM_W} ${MM_H}" xmlns="${_RA_NS}" style="display:block;width:100%;height:auto"><defs></defs>
    <g class="bg">${_mmBg(_MM_BG[art]||"pitch",{kit,seed:uid})}</g><g class="back"></g><g class="actors"></g><g class="front"></g><g class="fx"></g></svg>`;
  const svg=el.querySelector("svg");
  const S={svg, uid, kit, opp:o.opp||null, short:o.short||"", back:svg.querySelector(".back"), actors:svg.querySelector(".actors"), front:svg.querySelector(".front"), fx:svg.querySelector(".fx")};
  S.fig=(k,op)=>_raFigure(S.actors,k,op);
  let frame; try{ frame=_MM[art](S,o.v||"q"); frame(0.6); }catch(e){ el.innerHTML=""; return false; }
  if(typeof animOn==="function"&&!animOn()){ try{ frame(1.6); }catch(e){} return true; }
  let t0=null; const step=ts=>{ if(el._mmRun!==run||!el.isConnected)return; if(t0==null)t0=ts; try{ frame((ts-t0)/1000+.6); }catch(e){ return; } requestAnimationFrame(step); };
  requestAnimationFrame(step); return true;
}
/* ---------------- INTERVALO (balneário) ----------------
   showHalfTime(el,{kit,tie,line,gk,diff,slots,form,env,club,crest}) → {tone(t,resultado), form(nome,slots)}
   O ambiente depende do resultado; a palestra muda a postura do mister e a reação da equipa. */
const _HT_P={
  up:    {L:-3,hd:-3, a1:44, e1:42, a2:30, e2:52, h1:88,k1:-88,h2:80,k2:-82,dy:14},
  drink: {L:-7,hd:-14,a1:128,e1:38, a2:30, e2:52, h1:88,k1:-88,h2:80,k2:-82,dy:14},
  lean:  {L:24,hd:-10,a1:30, e1:62, a2:22, e2:70, h1:84,k1:-88,h2:78,k2:-84,dy:14},
  sad:   {L:36,hd:34, a1:28, e1:66, a2:20, e2:72, h1:84,k1:-88,h2:78,k2:-84,dy:14},
  hands: {L:34,hd:26, a1:62, e1:112,a2:54, e2:118,h1:84,k1:-88,h2:78,k2:-84,dy:14},
  clapA: {L:-2,hd:-6, a1:62, e1:34, a2:38, e2:54, h1:88,k1:-88,h2:80,k2:-82,dy:14,mouth:1},
  clapB: {L:-2,hd:-6, a1:50, e1:48, a2:50, e2:46, h1:88,k1:-88,h2:80,k2:-82,dy:14,mouth:1},
  calm:  {L:3, hd:2,  a1:58, e1:30, a2:44, e2:38, h1:6, k1:-2, h2:-6, k2:-2, mouth:1},
  calm2: {L:3, hd:2,  a1:46, e1:34, a2:34, e2:42, h1:6, k1:-2, h2:-6, k2:-2},
  rage:  {L:14,hd:-4, a1:98, e1:2,  a2:-58,e2:50, h1:20,k1:-12,h2:-20,k2:-6, mouth:1},
  rage2: {L:-6,hd:-12,a1:150,e1:30, a2:140,e2:36, h1:8, k1:-4, h2:-8, k2:-4, mouth:1},
  think: {L:4, hd:12, a1:44, e1:118,a2:34, e2:92, h1:5, k1:-2, h2:-5, k2:-2},
  hips:  {L:0, hd:2,  a1:-32,e1:78, a2:-36,e2:80, h1:6, k1:-2, h2:-6, k2:-2},
  low:   {L:12,hd:30, a1:6,  e1:10, a2:-4, e2:10, h1:4, k1:-4, h2:-5, k2:-3}
};
const _HT_TALK={      // o que o mister diz: [a ganhar, empatado, a perder]
  Confiante:["Assim, sim! Continuem!","Somos melhores!","Ainda damos a volta!"],
  Exigente:["Ainda não está ganho!","Quero muito mais!","Assim não chega!"],
  Calmo:["Cabeça fria, malta.","Calma, vai aparecer.","Calma, há tempo."],
  Motivador:["Mais 45 assim!","Vamos a eles!","Ninguém desiste!"]};
const _HT_REACT={bom:["VAMOS!","BORA!","É NOSSO!"],neutro:["Está bem, mister.","Entendido."],mau:["...","Pois..."]};
function _htFig(layer,kit,L,o){ o=o||{}; const k=Object.assign({},kit);
  if(L){ k.skin=L.skin; k.hair=L.hs==="careca"?L.skin:L.hair; k.hs=L.hs==="caracois"?2:(L.hs==="topete"||L.hs==="moicano")?1:(L.hs==="rapado"||L.hs==="careca")?3:0; }
  if(o.mud){ k.shorts=_raMix(k.shorts,"#7a5a36",.35); k.socks=_raMix(k.socks,"#6b4a2b",.6); }
  const f=_raFigure(layer,k,o.opts);
  if(L&&L.fem&&L.hs!=="curto"){ const p=_raEl("path",{d:L.hs==="comprido"?"M-5.5 -3 Q-10 4 -7 11 L-3.6 9 Q-5 3 -3.5 -1Z":"M-5.6 -2.4 Q-12 -1 -10.5 7 Q-8 4 -5 1.4Z",fill:k.hair,stroke:"#0b1020","stroke-width":.7}); f.P.hd.insertBefore(p,f.P.hd.firstChild); }
  if(L&&(L.beard==="barba"||L.beard==="curta"))f.P.hd.insertBefore(_raEl("path",{d:"M-1.6 2 Q-.6 6.6 3 6 Q6.2 5 6.3 1.6 L4.6 1.8 Q2.400 2.600 1 1.4Z",fill:k.hair,opacity:L.beard==="barba"?.95:.6}),f.P.mo);
  if(o.suit){ f.P.bd1.setAttribute("opacity",0); f.P.cf1.setAttribute("opacity",0); [f.P.th1,f.P.th2].forEach((p,i)=>p[1].setAttribute("stroke",i?_raMix(k.shorts,"#000000",.28):k.shorts)); [f.P.fa1,f.P.fa2].forEach((p,i)=>p[1].setAttribute("stroke",i?_raMix(k.c1,"#000000",.28):k.c1)); }
  return f; }
function _htRoom(o,U){ const k=o.kit, old=(o.env&&o.env.tier||0)>=2, W=360, esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const wall=old?"#d9d3c3":"#dfe7ef", tile=old?"#c4bca8":"#c6d2de", dado=_raMix(k.c1,old?"#8a8272":"#ffffff",old?.35:.12);
  let s=`<defs><linearGradient id="hf${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${old?"#8d8577":"#9aa9b8"}"/><stop offset="1" stop-color="${old?"#6f685c":"#748394"}"/></linearGradient><radialGradient id="hl${U}"><stop offset="0" stop-color="#fff7d1" stop-opacity=".75"/><stop offset="1" stop-color="#fff7d1" stop-opacity="0"/></radialGradient><clipPath id="hs${U}"><path d="M17 7 L24 4 Q30 9 36 4 L43 7 L44 42 L16 42Z"/></clipPath></defs>
    <rect width="${W}" height="122" fill="${wall}"/>`;
  for(let y=78;y<122;y+=11)for(let x=(((y-78)/11)%2?-9:0);x<W;x+=18)s+=`<rect x="${x}" y="${y}" width="18" height="11" fill="${wall}" stroke="${tile}" stroke-width=".7"/>`;
  s+=`<ellipse class="htl" cx="120" cy="30" rx="150" ry="80" fill="url(#hl${U})"/><rect y="10" width="${W}" height="17" fill="${dado}"/><rect y="27" width="${W}" height="1.500" fill="${k.c2}" opacity=".8"/><text x="${o.crest?36:12}" y="22.400" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="10" letter-spacing=".6" fill="${_raLum(dado)>.58?"#0b1020":"#ffffff"}">${esc(String(o.club||"").toUpperCase().slice(0,24))}</text>`;
  if(o.crest)s+=`<circle cx="20" cy="19" r="13" fill="#ffffff" stroke="#0b1020" stroke-width=".8"/><image href="${esc(o.crest)}" x="10.500" y="9.500" width="19" height="19" preserveAspectRatio="xMidYMid meet"/>`;
  if(old)s+=`<path d="M214 44 l5 9 l-4 7 l6 10" stroke="#9c937f" stroke-width="1" fill="none"/><path d="M4 52 q10 4 8 14 q-6 6 -8 4z" fill="#b9ae93" opacity=".7"/>`;
  // cabides com as camisolas
  s+=`<rect x="6" y="38" width="212" height="4" rx="1" fill="#8a5a2b" stroke="#5b3a18" stroke-width=".6"/>`;
  for(let i=0;i<6;i++){ const x=24+i*35; s+=`<path d="M${x} 42 v4" stroke="#475569" stroke-width="1.6"/>${i===2||i===5?`<path d="M${x-7} 46 h14 l2 27 h-18z" fill="${i===2?"#f8fafc":"#1f2937"}" stroke="#0b1020" stroke-width=".8"/><path d="M${x-8} 68 h16" stroke="${k.c1}" stroke-width="2"/>`:`<g transform="translate(${x-18.600},43.500) scale(.62)"><path d="M17 7 L4 19 L11 29 L17 23Z" fill="${k.slv}" stroke="#0b1020" stroke-width="1.500"/><path d="M43 7 L56 19 L49 29 L43 23Z" fill="${k.slv2}" stroke="#0b1020" stroke-width="1.500"/><path d="M17 7 L24 4 Q30 9 36 4 L43 7 L44 42 L16 42Z" fill="${k.c1}"/><g clip-path="url(#hs${U})">${k.t?kitPatternSVG({t:k.t,c2:k.b},16,4,28,38):""}</g><path d="M17 7 L24 4 Q30 9 36 4 L43 7 L44 42 L16 42Z" fill="none" stroke="#0b1020" stroke-width="1.500"/></g>`}`; }
  // quadro tático, relógio e porta
  s+=`<rect x="243" y="35" width="108" height="66" rx="2" fill="#ffffff" stroke="#64748b" stroke-width="2.400"/><g stroke="#94a3b8" stroke-width=".9" fill="none"><rect x="249" y="41" width="96" height="50"/><path d="M297 41 V91"/><circle cx="297" cy="66" r="8"/><path d="M249 53 h12 v26 h-12 M345 53 h-12 v26 h12"/></g><rect x="255" y="96" width="14" height="2.400" rx="1" fill="#ef4444"/><rect x="273" y="96" width="14" height="2.400" rx="1" fill="#1d4ed8"/>
    <circle cx="229" cy="47" r="8.500" fill="#ffffff" stroke="#1f2937" stroke-width="1.800"/><path class="htm" d="M229 47 V41" stroke="#111827" stroke-width="1.200" stroke-linecap="round"/><path d="M229 47 L232.500 49" stroke="#111827" stroke-width="1.500" stroke-linecap="round"/>`;
  // chão e banco
  s+=`<rect y="122" width="${W}" height="54" fill="url(#hf${U})"/><rect y="119.500" width="${W}" height="3.500" fill="${old?"#8a8272":"#7d8ea0"}"/>${Array.from({length:13},(_,i)=>`<path d="M${i*32-10} 123 L${i*42-76} 176" stroke="#000000" opacity=".1"/>`).join("")}<path d="M0 138 H360 M0 157 H360" stroke="#000000" opacity=".08"/>
    <g stroke="#3f2a12" stroke-width=".9"><path d="M14 130 v13 M112 130 v13 M214 130 v13" stroke="#475569" stroke-width="3.400"/><rect x="5" y="124" width="216" height="6.500" rx="1.500" fill="#b07a3c"/></g>`;
  s+=old?`<g class="bulb"><path d="M120 0 V9" stroke="#1f2937" stroke-width="1.200"/><circle cx="120" cy="12" r="3.600" fill="#fff3b0" stroke="#a16207" stroke-width=".8"/></g>`:`<rect x="70" y="0" width="100" height="4" rx="1.500" fill="#fffdf0" stroke="#94a3b8" stroke-width=".8"/><rect x="250" y="0" width="80" height="4" rx="1.500" fill="#fffdf0" stroke="#94a3b8" stroke-width=".8"/>`;
  return s.replace(/(\.\d)00/g,"$1"); }
function showHalfTime(el,o){
  const NOP={tone(){},form(){}}; if(!el||typeof _raFigure!=="function")return NOP;
  try{
  o=o||{}; const U=++_MM_UID, env=o.env||{}, diff=o.diff||0, sit=diff>0?0:diff<0?2:1, mud=env.clima==="chuva"||env.key==="mud"||env.key==="sand", old=(env.tier||0)>=2;
  if(typeof _raReg==="function")_raReg(o.kit);
  const ck=o.kit||{c1:"#1d4ed8",c2:"#ffffff"}, kit=_raKit(ck.c1,ck.c2), line=(o.line||[]).slice(0,9);
  el.innerHTML=`<svg viewBox="0 0 360 176" xmlns="${_RA_NS}" style="display:block;width:100%;height:auto;border-radius:12px" role="img" aria-label="Balneário ao intervalo"><g>${_htRoom(Object.assign({},o,{kit}),U)}</g><g class="tac"></g><g class="actors"></g><g class="front"></g><g class="fx"></g></svg>`;
  const svg=el.querySelector("svg"), q=c=>svg.querySelector(c), A=q(".actors"), FR=q(".front"), FX=q(".fx"), TAC=q(".tac"), minute=q(".htm"), bulb=q(".bulb"), glow=q(".htl");
  // quadro tático: as bolinhas mudam de sítio quando a tática muda
  const dots=[]; for(let i=0;i<11;i++)dots.push({e:_raEl("circle",{r:2.5,fill:i?"#ef4444":"#f59e0b",stroke:"#7f1d1d","stroke-width":.6},TAC),x:297,y:66,tx:297,ty:66});
  const arrows=_raEl("path",{d:"M300 54 q10 -8 20 -3 m-4 -3 l4 3 l-3.500 3.200 M302 80 q12 7 22 1 m-4.500 -1.500 l4.500 1.500 l-2.500 4",stroke:"#1d4ed8","stroke-width":1.3,fill:"none","stroke-linecap":"round"},TAC);
  const setForm=(sl,now)=>{ (sl||[]).slice(0,11).forEach((p,i)=>{ const d=dots[i]; d.tx=250.5+(92-p.y)/82*84; d.ty=43+p.x/100*46; if(now){ d.x=d.tx; d.y=d.ty; } }); };
  setForm(o.slots,true);
  // equipa: 6 no banco, 2 de pé junto ao quadro
  const P=[]; const look=p=>(p&&typeof playerLook==="function")?playerLook(p):null;
  const gkKit=_raKeeperKit([kit.c1],5), shadow=(x,y)=>_raEl("ellipse",{cx:x,cy:y,rx:10,ry:2.4,fill:"#000",opacity:.25},A);
  const N=Math.min(8,Math.max(line.length,8));
  for(let i=0;i<N;i++){ const pl=line[i], bench=i<6, x=bench?17+i*33:(i===6?318:342), y=bench?144:(i===6?147:152), s=.94;
    shadow(bench?x+12:x,y+1); const f=_htFig(A,(i===0&&pl&&o.gk!==false)?gkKit:_raKit(ck.c1,ck.c2),look(pl),{mud});
    P.push({f,x,y,s,bench,flip:!bench,ph:i*1.7,cur:null,jump:i*.43,i}); }
  // toalha na cabeça e garrafas
  const towel=_raEl("path",{d:"M-7.400 2 Q-8.500 -8 0 -8.400 Q8 -8 7.200 -1 L8 7 L3.500 4 L2.500 -2 L-3 -2.500 L-4.500 8 L-9 9Z",fill:"#f8fafc",stroke:"#0b1020","stroke-width":.9,opacity:0}); if(P[3])P[3].f.P.hd.appendChild(towel);
  const bottle=(l)=>{ const g=_raEl("g",null,l); _raEl("rect",{x:-2,y:-10,width:4,height:9,rx:1.2,fill:"#7dd3fc",stroke:"#0b1020","stroke-width":.7},g); _raEl("rect",{x:-1.2,y:-12,width:2.4,height:2.2,fill:"#1d4ed8"},g); return g; };
  const sips=[1,4].filter(i=>P[i]).map(i=>({p:P[i],e:bottle(A)}));
  const kickB=bottle(FR), still=[bottle(FR),bottle(FR)]; still[0].setAttribute("transform","translate(150,160)"); still[1].setAttribute("transform","translate(157,161)");
  const bag=_raEl("g",{transform:"translate(20,166)"},FR); _raEl("path",{d:"M-14 0 Q-16 -12 -8 -13 H14 Q21 -12 19 0Z",fill:kit.c1,stroke:"#0b1020","stroke-width":1.1},bag); _raEl("path",{d:"M-6 -13 Q3 -22 11 -13 M-13 -6 H18",stroke:kit.c2,"stroke-width":1.6,fill:"none"},bag);
  const boots=_raEl("g",{transform:"translate(66,166)"},FR); boots.innerHTML='<path d="M0 0 v-5 h4 l2 3 h5 v2z" fill="#111827" stroke="#0b1020" stroke-width=".7"/><path d="M14 1 v-5 h4 l2 3 h5 v2z" fill="#111827" stroke="#0b1020" stroke-width=".7"/><path d="M0 .6 h11 M14 1.600 h11" stroke="#f2c200" stroke-width="1"/>';
  // balde a apanhar a pinga, nos balneários velhos ou com chuva
  let drip=null; if(old||env.clima==="chuva"){ const b=_raEl("g",{transform:"translate(232,128)"},A); b.innerHTML='<path d="M-6 0 H6 L4.600 11 H-4.600Z" fill="#60a5fa" stroke="#0b1020" stroke-width=".9"/><ellipse cx="0" cy="0" rx="6" ry="1.600" fill="#bfdbfe" stroke="#0b1020" stroke-width=".7"/>'; drip=_raEl("ellipse",{rx:1,ry:1.8,fill:"#38bdf8"},A); }
  // mister
  const cl=(typeof _coachLook==="function")?_coachLook():null, cShadow=_raEl("ellipse",{cy:163,rx:12,ry:2.8,fill:"#000",opacity:.28},FR);
  const C={f:_htFig(FR,_MM_SUIT(ck.c1),cl,{suit:true}),x:262,y:163,cur:null,flip:true};
  const blush=_raEl("circle",{r:6.6,fill:"#ef4444",opacity:0}); C.f.P.hd.insertBefore(blush,C.f.P.hd.children[2]||null);
  const fxA=_raEl("g",{opacity:0,stroke:"#ef4444","stroke-width":1.8,"stroke-linecap":"round"},FX); fxA.innerHTML='<path d="M0 -12 V-18 M9 -9 L14 -14 M-9 -9 L-14 -14"/>';
  const bubC=_raEl("g",{opacity:0},FX), bubT=_raEl("g",{opacity:0},FX);
  const say=(g,x,y,t,op)=>{ op=Object.assign({fs:11},op||{}); const w=Math.max(30,t.length*op.fs*.62+14); g.innerHTML=_mmBubble(_raClamp(x,w/2+3,357-w/2),y,t,Object.assign({tail:_raClamp(x-_raClamp(x,w/2+3,357-w/2),-w/2+12,w/2-12)},op)); };
  let T=0, tone=null, res=null, t0=0, last=null, reactSaid=false;
  const pickOf=a=>a[Math.floor(Math.random()*a.length)], M=(a,b,u)=>_raMixPose(a,b,u), H=_HT_P, R=_RA_P, MP=_MM_POSES, sw=(t,v,ph)=>(Math.sin(t*v+(ph||0))+1)/2;
  const TALK=2.9;
  function teamPose(p,t){ const k=p.i, tt=tone?t-t0:0, j=sw(t,1.8,p.ph);
    if(!tone||tt<.35){ if(!p.bench)return sit===0?M(R.stand,H.hips,j*.4+.6):sit===2?(k===6?H.hips:H.low):MP.cross;
      if(sit===0)return k%3===1?M(H.up,H.drink,_raClamp(Math.sin(t*1.1+p.ph)*3,0,1)):M(H.up,H.lean,j*.3);
      if(sit===2)return k===3?H.sad:k%3===1?M(H.lean,H.drink,_raClamp(Math.sin(t*.9+p.ph)*3,0,1)):k%2?H.hands:M(H.sad,H.lean,j*.25);
      return k%3===1?M(H.lean,H.drink,_raClamp(Math.sin(t+p.ph)*3,0,1)):M(H.lean,H.up,j*.5); }
    if(tt<TALK){ if(!p.bench)return tone==="Exigente"?M(R.stand,H.low,.35):MP.cross;      // a ouvir
      if(tone==="Exigente")return tt<1.1?H.up:M(H.up,H.lean,.4); if(tone==="Calmo")return M(H.lean,H.up,.35+j*.3); return M(H.up,H.lean,j*.25); }
    if(res==="bom"){ if(!p.bench)return M(R.armsUp,R.fist,sw(t,9,p.ph)); return k%3===2?M(H.clapA,H.clapB,sw(t,16)):M(R.armsUp,R.fist,sw(t,9,p.ph)); }
    if(res==="mau"){ if(!p.bench)return k===6?H.low:MP.cross; return k%2?H.hands:H.sad; }
    return p.bench?(k%2?M(H.clapA,H.clapB,sw(t,13,p.ph)):M(H.up,H.lean,j*.3)):M(R.stand,{L:2,hd:14,a1:8,e1:12,a2:-8,e2:12,h1:4,k1:-2,h2:-4,k2:-2},sw(t,5)); }
  function coachPose(t){ const tt=tone?t-t0:0;
    if(!tone){ const c=t%9, walk=(c>3&&c<4.6)||(c>7.4); C.tx=c>3&&c<7.400?238:262; C.tflip=c<3?false:true; return walk?M(R.walkA,R.walkB,sw(t,7)):sit===2?H.hips:H.think; }
    C.tflip=true; C.tx=tone==="Motivador"||tone==="Exigente"?238:246;
    if(tt<TALK){ if(tone==="Exigente")return tt<.55?R.kickBk:tt<.9?R.kick:M(H.rage,H.rage2,sw(t,9)>.5?1:0);
      if(tone==="Calmo")return M(H.calm,H.calm2,sw(t,3.2)); if(tone==="Motivador")return M(R.fist,MP.point,sw(t,7)); return tt<1.5?M(MP.point,H.calm,sw(t,5)):M(MP.cross,MP.point,sw(t,2.5)); }
    return res==="bom"?M(R.fist,R.armsUp,sw(t,6)):res==="mau"?(tt%5<2.5?R.hHead:H.hips):MP.cross; }
  function frame(t,snap){ const dt=last==null?0:_raClamp(t-last,0,.1); last=t; T=t; const a=snap||last==null?1:1-Math.exp(-dt*9), tt=tone?t-t0:0, jumpOn=tone&&tt>=TALK&&res==="bom";
    if(tone&&tt>=TALK&&!reactSaid){ reactSaid=true; say(bubT,res==="mau"?118:104,70,pickOf(_HT_REACT[res]||_HT_REACT.neutro),res==="bom"?{fs:14,fill:"#f2c200"}:{}); }
    P.forEach(p=>{ const tg=teamPose(p,t); p.cur=p.cur?M(p.cur,tg,a):M(tg,tg,0); p.cur.mouth=tg.mouth;
      const up=p.bench?_raClamp(1-(p.cur.dy||0)/14,0,1):0, hop=jumpOn&&(p.cur.dy||0)<3?Math.abs(Math.sin(t*6.5+p.jump))*5:0; p.f.set(p.x+up*13,p.y+up*3-hop,p.s,p.cur,p.flip); });
    towel.setAttribute("opacity",(sit===2&&!tone)||res==="mau"&&tt>=TALK?1:0);
    sips.forEach(s=>{ const on=(s.p.cur.a1>95&&s.p.cur.a1<135&&s.p.cur.h1>70); const h=_mmHand(s.p.f,s.p.x,s.p.y,s.p.s,s.p.flip); s.e.setAttribute("transform",on?`translate(${h[0].toFixed(1)},${h[1].toFixed(1)}) rotate(-112) translate(0,5)`:`translate(${s.p.x+22},${s.p.y+3})`); });
    const cp=coachPose(t); C.cur=C.cur?M(C.cur,cp,tone==="Exigente"?Math.min(1,a*1.7):a):M(cp,cp,0); C.cur.mouth=tone&&tt<TALK?(Math.sin(t*15)>-.2?1:0):cp.mouth; C.flip=C.tflip; C.x+=_raClamp(C.tx-C.x,-26*dt,26*dt); if(snap)C.x=C.tx;
    const ch=tone==="Motivador"&&tt<TALK?Math.abs(Math.sin(t*6))*3:0; C.f.set(C.x,C.y-ch,1.08,C.cur,C.flip); cShadow.setAttribute("cx",C.x);
    const ang=tone==="Exigente"&&tt<TALK+.5?_raClamp(tt*2,0,1):0; blush.setAttribute("opacity",(ang*.38).toFixed(2));
    fxA.setAttribute("opacity",ang&&tt<TALK&&Math.sin(t*16)>-.3?1:0); fxA.setAttribute("transform",`translate(${C.x-3},${C.y-70})`);
    bubC.setAttribute("opacity",tone&&tt>.25&&tt<TALK+.2?1:0); bubT.setAttribute("opacity",tone&&tt>=TALK&&tt<TALK+3.2?1:0);
    // a garrafa que paga as favas
    if(tone==="Exigente"&&tt>.6){ const u=_raClamp((tt-.6)/.8,0,1); kickB.setAttribute("transform",`translate(${(222-u*128).toFixed(1)},${(166-Math.sin(u*Math.PI)*34).toFixed(1)}) rotate(${(-u*810).toFixed(0)})`); } else kickB.setAttribute("transform","translate(222,166)");
    const shake=ang&&tt>.6&&tt<1.1?Math.sin(t*60)*1.2:0; svg.firstElementChild.setAttribute("transform",`translate(${shake.toFixed(2)},0)`);
    dots.forEach(d=>{ d.x+=(d.tx-d.x)*a; d.y+=(d.ty-d.y)*a; d.e.setAttribute("cx",d.x.toFixed(1)); d.e.setAttribute("cy",d.y.toFixed(1)); });
    arrows.setAttribute("opacity",(.55+.45*Math.sin(t*2)).toFixed(2));
    if(minute)minute.setAttribute("transform",`rotate(${(t*12%360).toFixed(1)} 229 47)`);
    if(bulb){ const b=Math.sin(t*1.3)*5; bulb.setAttribute("transform",`rotate(${b.toFixed(2)} 120 0)`); glow.setAttribute("opacity",Math.sin(t*2.3)>.985?.45:1); }
    if(drip){ const u=(t%1.9)/1.9; drip.setAttribute("cx",232); drip.setAttribute("cy",(u<.45?60+u*6:62+Math.pow((u-.45)/.55,2)*64).toFixed(1)); drip.setAttribute("opacity",u>.98||u<.1?0:.9); }
  }
  const still1=typeof animOn==="function"&&!animOn(); frame(0,true);
  if(!still1){ let s0=null; const step=ts=>{ if(s0!=null&&!el.isConnected)return; if(s0==null)s0=ts; try{ frame((ts-s0)/1000); }catch(e){ return; } requestAnimationFrame(step); }; requestAnimationFrame(step); }
  return {
    tone(t,r){ tone=_HT_TALK[t]?t:"Calmo"; res=r||"neutro"; t0=T; reactSaid=false; say(bubC,tone==="Motivador"||tone==="Exigente"?232:240,82,_HT_TALK[tone][sit],tone==="Exigente"?{fill:"#fecaca"}:{}); if(still1){ t0=T-TALK-.5; frame(T,true); } },
    form(sl){ setForm(sl); if(still1)frame(T,true); } };
  }catch(e){ el.innerHTML=""; return NOP; }
}
function hydrateMomentArt(root){
  (root||document).querySelectorAll(".evart[data-art]").forEach(el=>{ if(el._mmKey===el.dataset.art+"|"+(el.dataset.v||"q"))return; el._mmKey=el.dataset.art+"|"+(el.dataset.v||"q");
    let kit=null,opp=null,short=""; try{ const c=me(); kit=clubKit(c); short=c.short; const rc=(typeof rivalOf==="function"&&typeof clubByGid==="function")?clubByGid(rivalOf(c.gid)):null; if(rc)opp=clubKit(rc); }catch(e){}
    showMomentArt(el,el.dataset.art,{kit,opp,short,v:el.dataset.v||"q"}); });
}
if(typeof module!=="undefined" && module.exports){ module.exports={ showMomentArt, hydrateMomentArt, momentArtExists, momentArtFor }; }
