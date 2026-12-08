"use strict";
/* ============================================================
   GESTOR DE FUTEBOL — relato_anim.js  (v2: ilustração cartoon)
   Animações (SVG + JS) dos desfechos do relato ao vivo e o ecrã do GOLO.
   Carregado a seguir ao relato.js (antes do ui.js).

   Uso a partir do ui.js:
     showRelatoAnim(container, kind, branch, corDoClube, {kit:{c1,c2}, opp:{c1,c2}})
     showRelatoAnimType(container, type, corDoClube, opts)
     showGoalScene(container, {kit:{c1,c2}, name, minute, score, user, own})
   - kind/branch são os mesmos do relato.js (mapEvent).
   - Respeita animOn() (interruptor de animações + "reduzir movimento"):
     com as animações desligadas não mostra nada (como antes).
   - Jogadores desenhados com "esqueleto" (ângulos de anca/joelho/ombro/cotovelo)
     e equipamento nas cores do clube; estádio com bancada, holofotes e placards.
   ============================================================ */

/* mapeia (kind,branch) -> tipo de animação */
function relatoAnimType(kind, branch){
  if(kind==="red")    return (branch==="yellowonly") ? null : "red";
  if(kind==="injury") return "injury";
  if(branch==="goal"){
    if(kind==="penalty")  return "pk_goal";
    if(kind==="freekick") return "fk_goal";
    if(kind==="header")   return "header_goal";
    if(kind==="own")      return "own_goal";
    if(kind==="latedrama")return "late_goal";
    if(kind==="solo")     return "solo_goal";
    if(kind==="counter")  return "counter_goal";
    return "goal";
  }
  if(branch==="disallowed"||branch==="mistake") return "offside";
  if(branch==="cleared") return "block";
  if(branch==="save" && kind==="header") return "punch";
  if(branch==="save" || branch==="wall") return (kind==="penalty") ? "pk_save" : "save";
  if(branch==="post") return "post";
  if(branch==="out" || branch==="miss") return "out";
  return null; // golo anulado, 2º amarelo, etc. → sem animação
}

/* folclore (frases sem desfecho): escolhe animação pela frase. null = só texto */
function relatoFolcloreAnim(lines){
  const t=(Array.isArray(lines)?lines.join(" "):String(lines||"")).toLowerCase();
  if(/\bc[ãa]o\b|cachorr/.test(t)) return "dog";
  if(/galinha/.test(t)) return "chicken";
  if(/pato/.test(t)) return "duck";
  if(/gaivota|pombo/.test(t)) return "bird";
  return null;
}

/* ---------------- CSS (injetado uma vez) ---------------- */
const _RA_CSS = `
.gfra{position:relative;width:100%;max-width:360px;margin:0 auto;border-radius:12px;overflow:hidden;
  background:#0b1428;border:1px solid rgba(255,255,255,.10);box-shadow:0 6px 18px rgba(0,0,0,.35)}
.gfra svg{display:block;width:100%;height:auto}
.gscene{position:absolute;left:8px;right:8px;top:40px;z-index:7;pointer-events:none;border-radius:14px;overflow:hidden;
  box-shadow:0 14px 34px rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.14);opacity:0;transform:scale(.92);
  transition:opacity .22s ease,transform .3s cubic-bezier(.2,1.4,.4,1)}
.gscene.on{opacity:1;transform:scale(1)}
.gscene svg{display:block;width:100%;height:auto}
`;
function _raEnsureCSS(){
  if(typeof document==="undefined")return;
  if(document.getElementById("gfraCSS2"))return;
  const s=document.createElement("style"); s.id="gfraCSS2"; s.textContent=_RA_CSS;
  document.head.appendChild(s);
}

/* ---------------- utilitários ---------------- */
const _RA_NS="http://www.w3.org/2000/svg";
function _raHex(h){ h=String(h||"#888888").replace("#",""); if(h.length===3)h=h.split("").map(c=>c+c).join(""); return [parseInt(h.slice(0,2),16)||0,parseInt(h.slice(2,4),16)||0,parseInt(h.slice(4,6),16)||0]; }
function _raMix(a,b,t){ const A=_raHex(a),B=_raHex(b); return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join(""); }
function _raLum(h){ const c=_raHex(h); return (0.299*c[0]+0.587*c[1]+0.114*c[2])/255; }
function _raDist(a,b){ const A=_raHex(a),B=_raHex(b); return Math.sqrt((A[0]-B[0])**2+(A[1]-B[1])**2+(A[2]-B[2])**2); }
function _raRng(seed){ let s=(seed>>>0)||1; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
const _raClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const _raLerp=(a,b,u)=>a+(b-a)*u;
const _raSeg=(t,a,b)=>_raClamp((t-a)/(b-a),0,1);
const _raEase=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
const _raOut=u=>1-Math.pow(1-u,3);
const _raBez=(p0,p1,p2,u)=>[(1-u)*(1-u)*p0[0]+2*(1-u)*u*p1[0]+u*u*p2[0],(1-u)*(1-u)*p0[1]+2*(1-u)*u*p1[1]+u*u*p2[1]];
function _raEl(tag,attrs,parent){ const e=document.createElementNS(_RA_NS,tag); if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]); if(parent)parent.appendChild(e); return e; }

const _RA_SKIN=["#f3d2b8","#f1c7a5","#e0ac83","#c98e66","#a66d48","#7a4a2e"];
const _RA_HAIR=["#1b130e","#3b2516","#6b4423","#2a1d14","#c9a066","#0e0e0e"];
/* equipamento a partir das cores do clube */
function _raKit(c1,c2,seed){
  c1=c1||"#1d4ed8"; c2=c2||"#ffffff";
  let shorts=c2; if(_raDist(c1,c2)<70) shorts=_raLum(c1)>0.55?"#151a22":"#f3f5f8";
  let trim=c2; if(_raDist(c1,c2)<70) trim=_raLum(c1)>0.55?"#151a22":"#ffffff";
  const R=_raRng(seed||Math.floor(Math.random()*1e9));
  return {c1, c2:trim, shorts, socks:c1, skin:_RA_SKIN[Math.floor(R()*_RA_SKIN.length)], hair:_RA_HAIR[Math.floor(R()*_RA_HAIR.length)], hs:Math.floor(R()*4)};
}
function _raKeeperKit(avoid,seed){
  const cands=["#a3e635","#f97316","#22d3ee","#facc15","#e879f9","#111827"];
  let best=cands[0],bd=-1; cands.forEach(c=>{ const d=Math.min(...avoid.map(a=>_raDist(a||"#000",c))); if(d>bd){bd=d;best=c;} });
  const k=_raKit(best,_raLum(best)>0.55?"#111827":"#ffffff",seed); k.gloves=_raLum(best)>0.6?"#111827":"#f8fafc"; return k;
}
const _RA_REF=()=>Object.assign(_raKit("#111827","#facc15",7),{shorts:"#111827",socks:"#111827"});
const _RA_MEDIC=()=>Object.assign(_raKit("#f8fafc","#ef4444",11),{shorts:"#1e293b",socks:"#1e293b"});
const _RA_STEWARD=()=>Object.assign(_raKit("#f97316","#fde047",23),{shorts:"#1f2937",socks:"#1f2937"});

/* ---------------- poses (graus) ----------------
   Membros: 0 = para baixo, + = para a frente (para onde o jogador olha), 180 = para cima.
   e/k = cotovelo/joelho relativos ao segmento de cima (joelho natural < 0).
   L = inclinação do tronco (+ para a frente), hd = cabeça, dy = descer/subir a anca. */
const _RA_P={
  stand:  {L:2, hd:0,  a1:8,  e1:12, a2:-8, e2:12, h1:4,  k1:-2,  h2:-4, k2:-2},
  runA:   {L:14,hd:-4, a1:-45,e1:80, a2:50, e2:70, h1:45, k1:-40, h2:-30,k2:-85},
  runB:   {L:14,hd:-4, a1:50, e1:70, a2:-45,e2:80, h1:-30,k1:-85, h2:45, k2:-40},
  kickBk: {L:-2,hd:6,  a1:-60,e1:30, a2:75, e2:20, h1:-50,k1:-85, h2:10, k2:-8},
  kick:   {L:-16,hd:8, a1:-75,e1:20, a2:85, e2:10, h1:88, k1:-6,  h2:-4, k2:-6},
  follow: {L:-6,hd:4,  a1:-40,e1:30, a2:60, e2:20, h1:55, k1:-20, h2:-6, k2:-8},
  header: {L:10,hd:28, a1:70, e1:50, a2:-50,e2:60, h1:25, k1:-85, h2:-10,k2:-75},
  armsUp: {L:-8,hd:-18,a1:168,e1:8,  a2:152,e2:14, h1:6,  k1:-2,  h2:-6, k2:-2, mouth:1},
  fist:   {L:-4,hd:-12,a1:150,e1:40, a2:30, e2:60, h1:10, k1:-6,  h2:-8, k2:-4, mouth:1},
  plane:  {L:14,hd:-6, a1:92, e1:4,  a2:-92,e2:4,  h1:40, k1:-45, h2:-30,k2:-80, mouth:1},
  planeB: {L:14,hd:-6, a1:92, e1:4,  a2:-92,e2:4,  h1:-30,k1:-80, h2:40, k2:-45, mouth:1},
  slide:  {L:-22,hd:-22,a1:148,e1:6, a2:128,e2:10, h1:2,  k1:-94, h2:-6, k2:-90, dy:14, mouth:1},
  hHead:  {L:-4,hd:-8, a1:160,e1:150,a2:150,e2:156,h1:5,  k1:-2,  h2:-5, k2:-2},
  crouch: {L:42,hd:18, a1:35, e1:55, a2:28, e2:60, h1:40, k1:-62, h2:30, k2:-58, dy:5},
  protest:{L:0, hd:-6, a1:72, e1:30, a2:-52,e2:40, h1:5,  k1:-2,  h2:-5, k2:-2, mouth:1},
  walkA:  {L:4, hd:0,  a1:-22,e1:25, a2:22, e2:25, h1:22, k1:-14, h2:-16,k2:-26},
  walkB:  {L:4, hd:0,  a1:22, e1:25, a2:-22,e2:25, h1:-16,k1:-26, h2:22, k2:-14},
  card:   {L:-3,hd:-14,a1:176,e1:0,  a2:12, e2:20, h1:4,  k1:-2,  h2:-4, k2:-2},
  whistle:{L:0, hd:0,  a1:135,e1:148,a2:10, e2:20, h1:4,  k1:-2,  h2:-4, k2:-2},
  lying:  {L:0, hd:-10,a1:55, e1:120,a2:70, e2:110,h1:55, k1:-105,h2:12, k2:-10, rot:-90},
  kReady: {L:20,hd:-14,a1:55, e1:60, a2:42, e2:62, h1:26, k1:-48, h2:-16,k2:-46, dy:4},
  kDive:  {L:0, hd:0,  a1:178,e1:0,  a2:170,e2:2,  h1:10, k1:-12, h2:-14,k2:-16},
  kRoar:  {L:-6,hd:-16,a1:120,e1:-10,a2:-120,e2:10,h1:14, k1:-4,  h2:-14,k2:-4, mouth:1},
  wall:   {L:0, hd:-12,a1:12, e1:112,a2:12, e2:108,h1:8,  k1:-30, h2:-8, k2:-30},
  tackle: {L:-10,hd:10,a1:-130,e1:0, a2:110,e2:10, h1:92, k1:2,   h2:-30,k2:-70, rot:-58},
  faceDn: {L:0, hd:10, a1:170,e1:10, a2:160,e2:20, h1:4,  k1:-10, h2:-6, k2:-14, rot:86},
  kneel:  {L:12,hd:16, a1:70, e1:40, a2:40, e2:70, h1:88, k1:-88, h2:2,  k2:-92, dy:8},
  hug:    {L:6, hd:4,  a1:100,e1:60, a2:90, e2:70, h1:10, k1:-8,  h2:-10,k2:-8, mouth:1}
};
const _RA_KEYS=["L","hd","a1","e1","a2","e2","h1","k1","h2","k2","dy","rot"];
function _raMixPose(p,q,u){ const o={}; _RA_KEYS.forEach(k=>o[k]=_raLerp(p[k]||0,q[k]||0,u)); o.mouth=(u<.5?p:q).mouth; return o; }
function _raRun(phase,a,b){ const u=(Math.sin(phase)+1)/2; return _raMixPose(_RA_P[a||"runA"],_RA_P[b||"runB"],u); }

/* ---------------- jogador (esqueleto) ---------------- */
function _raFigure(parent,kit,opts){
  opts=opts||{};
  const g=_raEl("g",null,parent), OL="#0b1020", dk=c=>_raMix(c,"#000000",.28);
  const seg=(col,w)=>{ const o=_raEl("line",{stroke:OL,"stroke-width":w+1.8,"stroke-linecap":"round"},g); const f=_raEl("line",{stroke:col,"stroke-width":w,"stroke-linecap":"round"},g); return [o,f]; };
  const P={};
  // perna e braço de trás (mais escuros)
  P.th2=seg(dk(kit.skin),6.2); P.sh2=seg(dk(kit.socks),5.4); P.bt2=seg("#111111",4.2);
  P.ua2=seg(dk(kit.c1),5); P.fa2=seg(dk(kit.skin),4.1); P.hn2=_raEl("circle",{r:2.6,fill:kit.gloves?dk(kit.gloves):dk(kit.skin),stroke:OL,"stroke-width":.9},g);
  // tronco
  P.to=seg(kit.c1,opts.belly?17:12.5); P.st=_raEl("line",{stroke:kit.c2,"stroke-width":2.6,"stroke-linecap":"round",opacity:.95},g);
  P.sp2=seg(kit.shorts,7.4); P.sp1=seg(kit.shorts,7.4);
  // perna da frente
  P.th1=seg(kit.skin,6.2); P.sh1=seg(kit.socks,5.4); P.bd1=_raEl("line",{stroke:kit.c2,"stroke-width":5.4,"stroke-linecap":"butt",opacity:.9},g); P.bt1=seg("#111111",4.2);
  P.sp1b=seg(kit.shorts,7.4);
  // pescoço + cabeça
  P.nk=_raEl("line",{stroke:kit.skin,"stroke-width":4.4,"stroke-linecap":"round"},g);
  P.hd=_raEl("g",null,g);
  _raEl("circle",{r:6.6,fill:kit.skin,stroke:OL,"stroke-width":1.2},P.hd);
  _raEl("circle",{cx:-1.4,cy:.6,r:1.5,fill:dk(kit.skin)},P.hd);  // orelha
  const hs=kit.hs||0, hc=kit.hair;
  if(hs===0)_raEl("path",{d:"M-6.6 -0.6 A6.6 6.6 0 0 1 6.4 -1.8 L3.5 -3.4 L-1 -2.6 L-5 -0.2Z",fill:hc},P.hd);
  else if(hs===1)_raEl("path",{d:"M-6.8 1 A6.8 6.8 0 0 1 6.6 -2.2 Q2 -5.4 -2 -3 Q-4.6 -1.6 -6.8 1Z",fill:hc},P.hd);
  else if(hs===2){ [[-4,-4],[-1,-6],[2.6,-5.6],[5,-3],[-5.8,-1]].forEach(c=>_raEl("circle",{cx:c[0],cy:c[1],r:2.6,fill:hc},P.hd)); }
  else _raEl("path",{d:"M-6.4 -1.8 A6.6 6.6 0 0 1 6.2 -2.4 L6 -1.4 A6.2 6.2 0 0 0 -6.2 -.8Z",fill:hc},P.hd);
  _raEl("circle",{cx:3.6,cy:-.4,r:1.05,fill:OL},P.hd);                  // olho
  _raEl("path",{d:"M2.4 -2.4 L5 -2.9",stroke:OL,"stroke-width":.9,"stroke-linecap":"round"},P.hd);
  P.mo=_raEl("ellipse",{cx:4.4,cy:3,rx:1.4,ry:1.1,fill:"#5b1a1a",opacity:0},P.hd);
  // braço da frente
  P.ua1=seg(kit.c1,5); P.cf1=_raEl("line",{stroke:kit.c2,"stroke-width":5,"stroke-linecap":"butt",opacity:.9},g); P.fa1=seg(kit.skin,4.1);
  P.hn1=_raEl("circle",{r:kit.gloves?3.2:2.6,fill:kit.gloves||kit.skin,stroke:OL,"stroke-width":.9},g);
  if(kit.gloves)P.hn2.setAttribute("r",3.2);
  if(opts.card){ const cc=opts.card===true?"#ef4444":opts.card; P.card=_raEl("rect",{x:-3,y:-11,width:7,height:10,rx:1,fill:cc,stroke:_raMix(cc,"#000",.45),"stroke-width":.8},g); P.cardGlow=_raEl("circle",{r:12,fill:cc,opacity:0},g); g.insertBefore(P.cardGlow,P.card); }
  if(opts.flag){ P.card=_raEl("g",null,g); _raEl("line",{x1:0,y1:2,x2:0,y2:-16,stroke:"#111","stroke-width":1.1},P.card); _raEl("rect",{x:0,y:-16,width:9,height:7,fill:"#facc15",stroke:"#111","stroke-width":.6},P.card); _raEl("rect",{x:0,y:-16,width:4.5,height:3.5,fill:"#ef4444"},P.card); _raEl("rect",{x:4.5,y:-12.5,width:4.5,height:3.5,fill:"#ef4444"},P.card); P.cardGlow=_raEl("circle",{r:1,opacity:0},g); }
  if(opts.bag){ P.bag=_raEl("rect",{x:-4,y:0,width:9,height:7,rx:1.4,fill:"#ef4444",stroke:OL,"stroke-width":.9},g); _raEl("path",{d:"M0.5 1.5v4M-1.5 3.5h4",stroke:"#fff","stroke-width":1.3},g); }
  const ln=(pr,a,b)=>{ for(const e of pr){ e.setAttribute("x1",a[0].toFixed(2)); e.setAttribute("y1",a[1].toFixed(2)); e.setAttribute("x2",b[0].toFixed(2)); e.setAttribute("y2",b[1].toFixed(2)); } };
  const D=Math.PI/180, dir=a=>[Math.sin(a*D),Math.cos(a*D)], add=(p,d,l)=>[p[0]+d[0]*l,p[1]+d[1]*l];
  function set(x,y,s,pose,flip,extraRot){
    const p=pose||_RA_P.stand, f=flip?-1:1, rot=(p.rot||0)+(extraRot||0);
    g.setAttribute("transform",`translate(${x.toFixed(2)},${y.toFixed(2)}) scale(${(f*s).toFixed(3)},${s.toFixed(3)}) rotate(${rot.toFixed(1)})`);
    const H=[0,-29+(p.dy||0)], up=[Math.sin(p.L*D),-Math.cos(p.L*D)];
    const S=[H[0]+up[0]*18,H[1]+up[1]*18], N=[H[0]+up[0]*21.5,H[1]+up[1]*21.5];
    const hdA=(p.L+p.hd), HC=[N[0]+Math.sin(hdA*D)*6.2,N[1]-Math.cos(hdA*D)*6.2];
    const tb=[H[0]+up[0]*1.5,H[1]+up[1]*1.5], tt=[H[0]+up[0]*15.5,H[1]+up[1]*15.5];
    ln(P.to,tb,tt); P.st.setAttribute("x1",tb[0]+1.6);P.st.setAttribute("y1",tb[1]);P.st.setAttribute("x2",tt[0]+1.6);P.st.setAttribute("y2",tt[1]);
    // pernas
    const K1=add(H,dir(p.h1),14), F1=add(K1,dir(p.h1+p.k1),13.2), T1=add(F1,dir(p.h1+p.k1+90),5.2);
    const K2=add(H,dir(p.h2),14), F2=add(K2,dir(p.h2+p.k2),13.2), T2=add(F2,dir(p.h2+p.k2+90),5.2);
    ln(P.th1,H,K1); ln(P.sh1,K1,F1); ln(P.bt1,F1,T1); ln(P.th2,H,K2); ln(P.sh2,K2,F2); ln(P.bt2,F2,T2);
    const bd=add(K1,dir(p.h1+p.k1),2.2), bd2=add(K1,dir(p.h1+p.k1),4.2); P.bd1.setAttribute("x1",bd[0]);P.bd1.setAttribute("y1",bd[1]);P.bd1.setAttribute("x2",bd2[0]);P.bd1.setAttribute("y2",bd2[1]);
    ln(P.sp1,H,add(H,dir(p.h1),5.5)); ln(P.sp1b,H,add(H,dir(p.h1),5.5)); ln(P.sp2,H,add(H,dir(p.h2),5.5));
    // braços
    const E1=add(S,dir(p.a1),10.5), W1=add(E1,dir(p.a1+p.e1),9.6), E2=add(S,dir(p.a2),10.5), W2=add(E2,dir(p.a2+p.e2),9.6);
    ln(P.ua1,S,E1); ln(P.fa1,E1,W1); ln(P.ua2,S,E2); ln(P.fa2,E2,W2);
    const cf=add(S,dir(p.a1),5.6), cf2=add(S,dir(p.a1),7.2); P.cf1.setAttribute("x1",cf[0]);P.cf1.setAttribute("y1",cf[1]);P.cf1.setAttribute("x2",cf2[0]);P.cf1.setAttribute("y2",cf2[1]);
    P.hn1.setAttribute("cx",W1[0]);P.hn1.setAttribute("cy",W1[1]);P.hn2.setAttribute("cx",W2[0]);P.hn2.setAttribute("cy",W2[1]);
    P.nk.setAttribute("x1",S[0]);P.nk.setAttribute("y1",S[1]);P.nk.setAttribute("x2",N[0]);P.nk.setAttribute("y2",N[1]);
    P.hd.setAttribute("transform",`translate(${HC[0].toFixed(2)},${HC[1].toFixed(2)}) rotate(${hdA.toFixed(1)})`);
    P.mo.setAttribute("opacity",p.mouth?1:0);
    if(P.card){ P.card.setAttribute("transform",`translate(${W1[0]},${W1[1]}) rotate(${(-p.a1-p.e1+180).toFixed(1)})`); P.cardGlow.setAttribute("cx",W1[0]); P.cardGlow.setAttribute("cy",W1[1]-6); }
    if(P.bag){ const bg=P.bag.parentNode; }
    g._hand2=W2; g._hand1=W1; g._head=HC; g._foot1=F1;
    if(P.bag){ P.bag.setAttribute("transform",`translate(${W2[0]-0.5},${W2[1]})`); P.bag.nextSibling.setAttribute("transform",`translate(${W2[0]-0.5},${W2[1]})`); }
  }
  return {g,set,P,kit};
}

/* ---------------- bola (com gomos, sombra e rasto) ---------------- */
function _raBall(parent){
  const sh=_raEl("ellipse",{rx:4,ry:1.3,fill:"#000",opacity:.32},parent);
  const trail=[0,1,2].map(i=>_raEl("circle",{r:3,fill:"#ffffff",opacity:0},parent));
  const g=_raEl("g",null,parent);
  _raEl("circle",{r:4.4,fill:"#ffffff",stroke:"#0b1020","stroke-width":1},g);
  const spin=_raEl("g",null,g);
  _raEl("path",{d:"M0 -1.6 L1.5 -.5 L.95 1.3 L-.95 1.3 L-1.5 -.5Z",fill:"#0b1020"},spin);
  [[0,-4.1],[3.9,-1.3],[2.4,3.4],[-2.4,3.4],[-3.9,-1.3]].forEach(p=>_raEl("circle",{cx:p[0],cy:p[1],r:1.15,fill:"#0b1020"},spin));
  const hist=[];
  let vis=true;
  return {
    set(x,y,r,groundY,rot){ r=r||4.4; const s=r/4.4;
      g.setAttribute("transform",`translate(${x.toFixed(2)},${y.toFixed(2)}) scale(${s.toFixed(3)})`); spin.setAttribute("transform",`rotate(${(rot||0).toFixed(0)})`);
      const gy=groundY==null?y+r:groundY, h=Math.max(0,gy-y-r); sh.setAttribute("cx",x); sh.setAttribute("cy",gy); sh.setAttribute("rx",(r*1.05*(1-Math.min(h,40)/90)).toFixed(2)); sh.setAttribute("opacity",(0.32*(1-Math.min(h,60)/80)).toFixed(2));
      hist.unshift([x,y,r]); if(hist.length>12)hist.pop();
    },
    trail(on){ trail.forEach((c,i)=>{ const p=hist[(i+1)*3]; if(on&&p){ c.setAttribute("cx",p[0]);c.setAttribute("cy",p[1]);c.setAttribute("r",(p[2]*(0.9-i*0.18)).toFixed(2));c.setAttribute("opacity",(0.32-i*0.09).toFixed(2)); } else c.setAttribute("opacity",0); }); },
    show(v){ if(v===vis)return; vis=v; [g,sh].forEach(e=>e.setAttribute("visibility",v?"visible":"hidden")); if(!v)trail.forEach(c=>c.setAttribute("opacity",0)); },
    g
  };
}

/* ---------------- estádio (cenário estático) ---------------- */
const _RA_GOAL={x1:152,x2:282,top:66,gy:118};   // baliza (vista de frente, ao fundo)
function _raDepth(y){ return _raClamp(0.62+(y-118)/32*0.33,0.5,1.08); }
let _RA_UID=0;
/* ambiente do jogo (st.pitch + escalão): céu, bancada, piso e chuva */
function _raEnv(env){
  env=env||{};
  const night=env.night!=null?!!env.night:true, clima=env.clima||"sol", key=env.key||"relva";
  const crowd=env.crowd!=null?env.crowd:0.6, tier=env.tier!=null?env.tier:1;
  const ground = (tier>=2 && crowd<0.42) ? "muro" : (crowd<0.5||tier>=2) ? "pequena" : "grande";
  return {night, clima, key, crowd, tier, ground, rain:clima==="chuva"};
}
const _RA_LOCAIS=["CAFÉ CENTRAL","TALHO SILVA","PADARIA ROSA","AUTO REPARAÇÕES","FARMÁCIA NOVA","SNACK-BAR O AMIGO","MÓVEIS DO MINHO","MERCEARIA DA PRAÇA"];
function _raSkySVG(E,U,W,H){
  if(E.night) return `<linearGradient id="raSky${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d1d"/><stop offset="1" stop-color="#14284d"/></linearGradient>`;
  if(E.rain) return `<linearGradient id="raSky${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5563"/><stop offset="1" stop-color="#8b96a5"/></linearGradient>`;
  if(E.clima==="nublado") return `<linearGradient id="raSky${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f8ea3"/><stop offset="1" stop-color="#c7d0db"/></linearGradient>`;
  return `<linearGradient id="raSky${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b8fd9"/><stop offset="1" stop-color="#a9d8f5"/></linearGradient>`;
}
function _raClouds(E,R,W,y0){ if(E.night)return ""; const n=E.clima==="sol"?2:5, col=E.rain?"#6b7280":(E.clima==="nublado"?"#e5e7eb":"#ffffff");
  let s=""; for(let i=0;i<n;i++){ const x=R()*W, y=y0+R()*10, k=.7+R()*.8; s+=`<g opacity="${E.clima==="sol"?.85:.9}" fill="${col}"><ellipse cx="${x}" cy="${y}" rx="${16*k}" ry="${5*k}"/><ellipse cx="${x+8*k}" cy="${y-3*k}" rx="${10*k}" ry="${6*k}"/><ellipse cx="${x-9*k}" cy="${y-1*k}" rx="${8*k}" ry="${4.5*k}"/></g>`; }
  return s; }
function _raStageSVG(kitA,kitB,opts){
  opts=opts||{}; const R=_raRng(opts.seed||17), G=_RA_GOAL, U="r"+(++_RA_UID), E=_raEnv(opts.env);
  const pal=[kitA.c1,kitA.c1,kitA.c2,kitB.c1,"#e9edf4","#334155","#94a3b8",kitA.c1];
  const person=(x,y,r,c,sk,arm)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}"/><circle cx="${x.toFixed(1)}" cy="${(y-r*1.05).toFixed(1)}" r="${(r*.62).toFixed(2)}" fill="${sk}"/>${arm?`<line x1="${(x+r*.7).toFixed(1)}" y1="${(y-r*.2).toFixed(1)}" x2="${(x+r*1.3).toFixed(1)}" y2="${(y-r*2).toFixed(1)}" stroke="${sk}" stroke-width="${(r*.5).toFixed(2)}" stroke-linecap="round"/>`:""}`;
  let back="", crowd="", boards="";
  if(E.ground==="grande"||E.ground==="pequena"){
    const big=E.ground==="grande", top=big?22:40, rows=big?[[27,1.45,4.3],[34,1.6,4.6],[41,1.75,4.9],[48,1.9,5.2],[55,2.05,5.5],[62,2.2,5.8]]:[[46,1.7,4.8],[53,1.95,5.3],[61,2.2,5.8]];
    const skip=big?Math.max(.06,.9-E.crowd*1.25):Math.max(.25,1-E.crowd*1.35);
    if(!big) back+=`<g opacity=".9">${_raHills(R)}</g>`;
    back+=`<path d="M0 ${top} L300 ${top} L300 74 L0 74Z" fill="url(#raStand${U})"/>`+rows.map(rw=>`<line x1="0" y1="${rw[0]+2.4}" x2="300" y2="${rw[0]+2.4}" stroke="#0b1120" stroke-width=".8" opacity=".7"/>`).join("");
    if(!big) back+=`<path d="M0 ${top} L300 ${top}" stroke="#94a3b8" stroke-width="1.2"/><g fill="#475569">${[30,90,150,210,270].map(x=>`<rect x="${x-1}" y="${top-12}" width="2" height="12"/>`).join("")}</g><path d="M0 ${top-12} L300 ${top-12}" stroke="#64748b" stroke-width="2.4"/>`;
    rows.forEach((rw,i)=>{ let r=`<g class="crow">`; for(let x=4+R()*3;x<298;x+=rw[2]+R()*1.4){ if(R()<skip)continue; r+=person(x,rw[0]+R()*1.2,rw[1],pal[Math.floor(R()*pal.length)],_RA_SKIN[Math.floor(R()*6)],false); } crowd+=r+"</g>"; });
    boards=`<rect x="0" y="73" width="300" height="2" fill="#0a0f1a"/><rect x="0" y="75" width="300" height="12" fill="#0b1324"/><rect x="0" y="75" width="300" height="1" fill="#26324d"/>
      <g class="boards"><text class="bdN" x="150" y="84.4" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="7.4" letter-spacing="1.6" fill="#34d399">GESTOR DE FUTEBOL · GESTORFUTEBOL.PT · GESTOR DE FUTEBOL</text>
      <text class="bdG" x="150" y="84.4" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="7.4" letter-spacing="1.6" fill="${_raLum(kitA.c1)<0.18?"#f2c200":kitA.c1}" visibility="hidden">GOLO! · GOLO! · GOLO! · GOLO! · GOLO!</text></g>`;
  } else {
    // campo pequeno: muro, rede, árvores e casas, meia dúzia de adeptos encostados ao muro
    back+=_raHills(R)+_raVillage(R,E);
    let c=`<g class="crow">`; const n=6+Math.round(E.crowd*22);
    for(let i=0;i<n;i++){ const x=8+R()*284; c+=person(x,66+R()*2,2.6,pal[Math.floor(R()*pal.length)],_RA_SKIN[Math.floor(R()*6)],R()<.2); }
    if(E.rain){ const x=60+R()*180; c+=`<path d="M${x-7} 58 Q${x} 50 ${x+7} 58Z" fill="#1f2937"/><line x1="${x}" y1="58" x2="${x}" y2="66" stroke="#1f2937" stroke-width=".8"/>`; }
    crowd=c+"</g>";
    const L=_RA_LOCAIS.slice().sort(()=>R()-.5);
    boards=`<rect x="0" y="70" width="300" height="17" fill="#d6d3cb"/><rect x="0" y="70" width="300" height="1.6" fill="#a8a29e"/>
      ${[[6,L[0],"#b91c1c"],[78,L[1],"#1d4ed8"],[152,L[2],"#15803d"],[226,L[3],"#a16207"]].map(b=>`<rect x="${b[0]}" y="72.5" width="68" height="12" rx="1" fill="${b[2]}"/><text x="${b[0]+34}" y="80.8" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="5.6" fill="#fff">${b[1]}</text>`).join("")}
      <g class="boards"></g>`;
  }
  // piso
  let pitch="";
  const bandsY=[[86,96],[96,107],[107,119],[119,133],[133,149],[149,166]];
  if(E.key==="sand"){ pitch=bandsY.map((b,i)=>`<rect x="0" y="${b[0]}" width="300" height="${b[1]-b[0]+.5}" fill="${i%2?"#b88a52":"#a97c47"}"/>`).join("");
    for(let i=0;i<26;i++)pitch+=`<ellipse cx="${(R()*300).toFixed(0)}" cy="${(88+R()*76).toFixed(0)}" rx="${(4+R()*14).toFixed(1)}" ry="${(1+R()*3).toFixed(1)}" fill="${R()<.5?"#c79a5b":"#8f6a39"}" opacity=".45"/>`;
    for(let i=0;i<6;i++)pitch+=`<ellipse cx="${(R()*300).toFixed(0)}" cy="${(90+R()*70).toFixed(0)}" rx="${(3+R()*5).toFixed(1)}" ry="${(1+R()*2).toFixed(1)}" fill="#5f7a3a" opacity=".45"/>`; }
  else { const g1=E.key==="relva_gasta"?"#4f7a3a":E.key==="mud"?"#3f5f2e":"#1d7a3c", g2=E.key==="relva_gasta"?"#5a8742":E.key==="mud"?"#47693a":"#228645";
    pitch=bandsY.map((b,i)=>`<rect x="0" y="${b[0]}" width="300" height="${b[1]-b[0]+.5}" fill="${i%2?g2:g1}"/>`).join("");
    if(E.key==="relva_gasta"){ [[215,122,40,6],[150,140,26,5],[226,146,18,4]].forEach(z=>{ for(let i=0;i<4;i++)pitch+=`<ellipse cx="${(z[0]+(R()-.5)*z[2]).toFixed(0)}" cy="${(z[1]+(R()-.5)*z[3]*2).toFixed(0)}" rx="${(z[2]*.35+R()*8).toFixed(1)}" ry="${(z[3]*.6+R()*2).toFixed(1)}" fill="#7a5a33" opacity=".38"/>`; }); }
    if(E.key==="mud"){ for(let i=0;i<14;i++)pitch+=`<ellipse cx="${(R()*300).toFixed(0)}" cy="${(90+R()*74).toFixed(0)}" rx="${(6+R()*16).toFixed(1)}" ry="${(1.5+R()*3.5).toFixed(1)}" fill="${R()<.6?"#5a4a2c":"#3e3320"}" opacity=".55"/>`;
      for(let i=0;i<5;i++)pitch+=`<ellipse cx="${(R()*300).toFixed(0)}" cy="${(100+R()*60).toFixed(0)}" rx="${(5+R()*9).toFixed(1)}" ry="${(1+R()*2).toFixed(1)}" fill="#6b8fb8" opacity=".45"/>`; } }
  const lineOp=E.key==="sand"?.35:.62;
  const flood=E.night?`<ellipse cx="24" cy="10" rx="46" ry="26" fill="url(#raFlood${U})"/><ellipse cx="276" cy="10" rx="46" ry="26" fill="url(#raFlood${U})"/>`:(!E.rain&&E.clima==="sol"?`<circle cx="250" cy="14" r="8" fill="#fff7c2" opacity=".9"/><circle cx="250" cy="14" r="16" fill="#fff7c2" opacity=".25"/>`:"");
  const towers=E.ground!=="muro"?`<g stroke="#2b3650" stroke-width="1.4"><line x1="24" y1="10" x2="24" y2="30"/><line x1="276" y1="10" x2="276" y2="30"/></g>
    <g fill="${E.night?"#fffbe6":"#cbd5e1"}">${[0,1,2].map(i=>[0,1,2,3].map(j=>`<rect x="${15+j*4.6}" y="${4+i*3.2}" width="3.6" height="2.4" rx=".5"/><rect x="${267+j*4.6}" y="${4+i*3.2}" width="3.6" height="2.4" rx=".5"/>`).join("")).join("")}</g>`:"";
  const mesh=`<pattern id="raMesh${U}" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0L5 5M5 0L0 5" stroke="#ffffff" stroke-width=".45" opacity=".5"/></pattern>`;
  const shade=E.night?`<rect x="0" y="86" width="300" height="79" fill="#0a1430" opacity=".18"/>`:(E.rain||E.clima==="nublado"?`<rect x="0" y="86" width="300" height="79" fill="#475569" opacity=".12"/>`:"");
  return `<svg viewBox="0 0 300 165" xmlns="${_RA_NS}">
  <defs>${mesh}${_raSkySVG(E,U)}
    <radialGradient id="raFlood${U}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff8d6" stop-opacity=".55"/><stop offset="1" stop-color="#fff8d6" stop-opacity="0"/></radialGradient>
    <radialGradient id="raPitchLight${U}" cx="50%" cy="0%" r="80%"><stop offset="0" stop-color="#ffffff" stop-opacity=".10"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <linearGradient id="raStand${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${E.night?"#1a2338":"#3b4458"}"/><stop offset="1" stop-color="${E.night?"#0f1626":"#252c3b"}"/></linearGradient>
  </defs>
  <rect width="300" height="165" fill="url(#raSky${U})"/>
  ${_raClouds(E,R,300,8)}${flood}${towers}
  ${back}
  <g class="crowd">${crowd}</g>
  ${boards}
  <g class="pitch">${pitch}<rect x="0" y="86" width="300" height="79" fill="url(#raPitchLight${U})"/>${shade}
    <g class="boxlines" stroke="#ffffff" stroke-opacity="${lineOp}" stroke-width="1.3" fill="none">
      <line x1="96" y1="${G.gy}" x2="300" y2="${G.gy}"/>
      <path d="M176 ${G.gy} L170 131 L291 131 L295 ${G.gy}"/>
      <path d="M118 ${G.gy} L88 162"/>
    </g><circle class="pspot" cx="226" cy="146" r="1.6" fill="#fff" opacity=".7"/></g>
  <g class="raysB"></g>
  <g class="goal">
    <path d="M${G.x1+9} ${G.top-6} L${G.x2+9} ${G.top-6} L${G.x2+9} ${G.gy-6} L${G.x2} ${G.gy} L${G.x2} ${G.top} L${G.x1} ${G.top} Z" fill="url(#raMesh${U})" opacity=".9"/>
    <rect x="${G.x1}" y="${G.top}" width="${G.x2-G.x1}" height="${G.gy-G.top}" fill="url(#raMesh${U})" opacity=".55"/>
    <g stroke="#cbd5e1" stroke-width="1" opacity=".75"><line x1="${G.x1}" y1="${G.top}" x2="${G.x1+9}" y2="${G.top-6}"/><line x1="${G.x2}" y1="${G.top}" x2="${G.x2+9}" y2="${G.top-6}"/><line x1="${G.x1+9}" y1="${G.top-6}" x2="${G.x2+9}" y2="${G.top-6}"/><line x1="${G.x2+9}" y1="${G.top-6}" x2="${G.x2+9}" y2="${G.gy-6}"/></g>
    <ellipse class="bulge" cx="0" cy="0" rx="13" ry="10" fill="url(#raMesh${U})" stroke="#ffffff" stroke-opacity=".6" stroke-width=".8" opacity="0"/>
  </g>
  <g class="actors"></g>
  <g class="front"></g>
  <g class="posts"><path d="M${G.x1} ${G.gy} L${G.x1} ${G.top} L${G.x2} ${G.top} L${G.x2} ${G.gy}" fill="none" stroke="#0b1020" stroke-width="4.6" stroke-linejoin="round"/>
    <path class="postW" d="M${G.x1} ${G.gy} L${G.x1} ${G.top} L${G.x2} ${G.top} L${G.x2} ${G.gy}" fill="none" stroke="#f8fafc" stroke-width="3" stroke-linejoin="round"/></g>
  <g class="rain"></g>
  <g class="fx"></g>
  <rect class="flash" width="300" height="165" fill="#ffffff" opacity="0" pointer-events="none"/>
</svg>`;
}
/* colinas com árvores (campos pequenos) */
function _raHills(R){ let s=`<path d="M0 52 Q40 30 90 44 T180 40 T300 46 L300 74 L0 74Z" fill="#3f6b3a" opacity=".85"/><path d="M0 60 Q60 46 130 56 T300 54 L300 74 L0 74Z" fill="#2f5530"/>`;
  for(let i=0;i<16;i++){ const x=R()*300, y=48+R()*14, r=3+R()*4; s+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${R()<.5?"#2d5a2c":"#36693a"}"/>`; } return s; }
function _raVillage(R,E){ let s=""; for(let i=0;i<5;i++){ const x=20+i*58+R()*20, w=16+R()*10, h=9+R()*7, y=64-h;
  s+=`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${R()<.5?"#f1ede4":"#e7dccb"}"/><path d="M${(x-2).toFixed(0)} ${y.toFixed(0)} L${(x+w/2).toFixed(0)} ${(y-6).toFixed(0)} L${(x+w+2).toFixed(0)} ${y.toFixed(0)}Z" fill="#b45309"/><rect x="${(x+3).toFixed(0)}" y="${(y+3).toFixed(0)}" width="3" height="3" fill="${E.night?"#fde68a":"#64748b"}"/>`; }
  return s+`<path d="M0 64 L300 64" stroke="#9ca3af" stroke-width=".8"/>`; }

/* ---------------- motor de cena ---------------- */
function _raScene(container,type,opts){
  opts=opts||{};
  const kitA=opts.kit?_raKit(opts.kit.c1,opts.kit.c2):_raKit(opts.color||"#f2c200","#ffffff");
  const kitB=opts.opp?_raKit(opts.opp.c1,opts.opp.c2):_raKit(_raDist(kitA.c1,"#f8fafc")>140?"#f8fafc":"#1e3a8a",_raDist(kitA.c1,"#f8fafc")>140?"#1e3a8a":"#f8fafc");
  const kitK=_raKeeperKit([kitA.c1,kitB.c1]);
  container.innerHTML=`<div class="gfra">${_raStageSVG(kitA,kitB,{seed:Math.floor(Math.random()*1e6),env:opts.env})}</div>`;
  const svg=container.querySelector("svg"), q=s=>svg.querySelector(s);
  const S={svg, kitA,kitB,kitK, data:opts.data||{}, actors:q(".actors"), front:q(".front"), fx:q(".fx"), flash:q(".flash"), bulge:q(".bulge"),
    rows:[...svg.querySelectorAll(".crow")], bdN:q(".bdN"), bdG:q(".bdG"), raysB:q(".raysB"), postW:q(".postW"), posts:q(".posts"), rainG:q(".rain"), env:_raEnv(opts.env)};
  if(S.env.rain){ const R=_raRng(3); S._drops=Array.from({length:46},()=>({e:_raEl("line",{stroke:"#dbeafe","stroke-width":.7,"stroke-linecap":"round",opacity:.55},S.rainG),x:R()*330,y:R()*165,v:150+R()*70})); }
  S.tick=t=>{ if(S._drops)S._drops.forEach(d=>{ const y=(d.y+d.v*t)%175-8, x=d.x-((d.y+d.v*t)%175)*.25; d.e.setAttribute("x1",x.toFixed(1)); d.e.setAttribute("y1",y.toFixed(1)); d.e.setAttribute("x2",(x-2).toFixed(1)); d.e.setAttribute("y2",(y+7).toFixed(1)); }); };
  S.fig=(kit,o,layer)=>_raFigure(layer||S.actors,kit,o);
  S.noGoal=()=>["goal","posts","boxlines","pspot","raysB"].forEach(c=>{ const e=svg.querySelector("."+c); if(e)e.setAttribute("display","none"); });   // cenas junto à linha lateral
  S.ball=(layer)=>_raBall(layer||S.front);
  /* efeitos comuns */
  let conf=null, rays=null, scored=-1;
  S.goalFx=(t,t0,hit)=>{                          // golo: flash, rede, bancada, placard, confete
    if(t<t0){ return; }
    const u=t-t0;
    S.flash.setAttribute("opacity",(u<.08?u/.08*.55:Math.max(0,.55-(u-.08)*1.6)).toFixed(2));
    if(hit){ const b=_raSeg(u,0,.18), e=_raSeg(u,.18,.7); S.bulge.setAttribute("cx",hit[0]+3*b); S.bulge.setAttribute("cy",hit[1]-1); S.bulge.setAttribute("opacity",(b*(1-e)).toFixed(2)); S.bulge.setAttribute("rx",(8+8*b).toFixed(1)); S.bulge.setAttribute("ry",(6+5*b).toFixed(1)); }
    S.rows.forEach((r,i)=>r.setAttribute("transform",`translate(0,${(-Math.abs(Math.sin(u*11+i*.9))*2.6*Math.min(1,u*4)).toFixed(2)})`));
    const blink=Math.floor(u*6)%2===0; if(S.bdN&&S.bdG){ S.bdN.setAttribute("visibility","hidden"); S.bdG.setAttribute("visibility",blink?"visible":"hidden"); S.bdG.setAttribute("transform",`translate(${(-(u*30)%60).toFixed(1)},0)`); }
    if(!rays){ rays=[]; for(let i=0;i<10;i++){ const p=_raEl("path",{d:"M0 0 L120 -9 L120 9Z",fill:S.kitA.c1,opacity:0},S.raysB); rays.push(p);} }
    rays.forEach((p,i)=>{ p.setAttribute("transform",`translate(${(hit?hit[0]:217)},${(hit?hit[1]:90)}) rotate(${(i*36+u*40).toFixed(1)})`); p.setAttribute("opacity",(Math.min(1,u*5)*0.16*(1-_raSeg(u,1.2,1.7))).toFixed(3)); });
    if(!conf){ conf=[]; const cols=[S.kitA.c1,S.kitA.c2,"#f2c200","#ffffff"], R=_raRng(5);
      for(let i=0;i<34;i++){ conf.push({e:_raEl("rect",{width:2.6,height:4.2,rx:.6,fill:cols[i%cols.length]},S.fx),x:30+R()*240,y:-10-R()*40,vx:(R()-.5)*30,vy:20+R()*30,r:R()*360,vr:(R()-.5)*600}); } }
    conf.forEach(c=>{ const tt=u; c.e.setAttribute("transform",`translate(${(c.x+c.vx*tt).toFixed(1)},${(c.y+c.vy*tt+30*tt*tt).toFixed(1)}) rotate(${(c.r+c.vr*tt).toFixed(0)})`); });
  };
  S.ohh=(t,t0)=>{ if(t<t0)return; const u=t-t0; S.rows.forEach((r,i)=>r.setAttribute("transform",`translate(0,${(-Math.sin(Math.min(Math.PI,u*4))*1.6).toFixed(2)})`)); };
  return S;
}

/* trajetória de remate: da bola nos pés até um ponto da baliza */
function _raShotPath(from,to,lift){ const mid=[(from[0]+to[0])/2,Math.min(from[1],to[1])-(lift||22)]; return u=>_raBez(from,mid,to,u); }

/* ---------------- cenas ---------------- */
const _RA_SCENES={};
const G_=_RA_GOAL;

/* remate genérico (golo / defesa / poste / fora), parametrizado */
function _raShotScene(S,o){
  const sh=S.fig(S.kitA), kp=S.fig(S.kitK), ball=S.ball();
  const gy=150, sx0=o.sx0||18, sxK=o.sxK||104, tK=o.tK||.72;
  const foot=[sxK+13,gy-2];
  const kx=o.kx||217, ky=G_.gy, ks=_raDepth(ky);
  const tgt=o.tgt||[262,82];
  const path=_raShotPath(foot,tgt,o.lift||26), dur=o.dur||.38;
  const diveDir=o.diveDir!=null?o.diveDir:(tgt[0]>kx?-1:1);    // -1 = mergulha para a esquerda
  return t=>{
    // rematador
    if(t<tK-.12){ const u=_raSeg(t,0,tK-.12); sh.set(_raLerp(sx0,sxK,_raEase(u)),gy,.95,_raRun(t*17),false); }
    else if(t<tK){ sh.set(sxK,gy,.95,_raMixPose(_RA_P.runA,_RA_P.kickBk,_raSeg(t,tK-.12,tK-.04)),false); }
    else if(t<tK+.16){ sh.set(sxK+3,gy,.95,_raMixPose(_RA_P.kickBk,_RA_P.kick,_raOut(_raSeg(t,tK-.02,tK+.08))),false); }
    else o.after?o.after(sh,t,sxK+3,gy):sh.set(sxK+3,gy,.95,_raMixPose(_RA_P.kick,_RA_P.stand,_raSeg(t,tK+.16,tK+.5)),false);
    // guarda-redes
    if(t<tK) kp.set(kx+Math.sin(t*6)*2,ky,ks,_RA_P.kReady,true);
    else { const u=_raOut(_raSeg(t,tK+.02,tK+.02+(o.kDiveT||.3))), lx=(o.kReach||30)*u*diveDir;
      if(o.keeper)o.keeper(kp,t,kx,ky,ks,u,diveDir); else kp.set(kx+lx,ky-8*Math.sin(u*Math.PI*.9),ks,_raMixPose(_RA_P.kReady,_RA_P.kDive,u),true,-diveDir*80*u); }
    // bola
    if(t<tK){ ball.set(foot[0]-((tK-t)*30),gy-4.4,4.4,gy,0); ball.trail(false); }
    else if(t<tK+dur){ const u=_raSeg(t,tK,tK+dur), p=path(u); const r=_raLerp(4.4,4.4*_raDepth(G_.gy),u); ball.set(p[0],p[1],r,_raLerp(gy,G_.gy,u),t*900); ball.trail(true); }
    else { ball.trail(false); if(o.ballAfter)o.ballAfter(ball,t-(tK+dur),tgt); else { const p=path(1); ball.set(p[0],Math.min(G_.gy-3,p[1]+(t-tK-dur)*40),3,G_.gy,0); } }
    if(o.fx)o.fx(t,tK+dur);
  };
}

_RA_SCENES.goal=S=>{ const tgt=[258+Math.random()*12,78+Math.random()*10];
  return _raShotScene(S,{tgt, after:(sh,t,x,y)=>{ if(t<1.25)sh.set(x,y,.95,_raMixPose(_RA_P.kick,_RA_P.stand,_raSeg(t,.88,1.2)),false);
      else { const u=_raSeg(t,1.25,2.5); sh.set(x-u*40,y-Math.abs(Math.sin(t*9))*3,.95,_raMixPose(_RA_P.runB,_RA_P.armsUp,_raSeg(t,1.25,1.45)),true); } },
    fx:(t,tg)=>S.goalFx(t,tg,tgt) }); };

_RA_SCENES.save=S=>{ const tgt=[248+Math.random()*16,84+Math.random()*10]; let parried=false;
  return _raShotScene(S,{tgt, dur:.34, kReach:34, diveDir:-1,
    keeper:(kp,t,kx,ky,ks,u,dd)=>{ kp.set(kx+34*u,ky-10*Math.sin(u*Math.PI*.9)+ (u>=1?_raSeg(t,1.5,1.7)*4:0),ks,_raMixPose(_RA_P.kReady,_RA_P.kDive,u),true,80*u+(u>=1?_raSeg(t,1.3,1.6)*10:0)); },
    ballAfter:(b,u,tgt)=>{ const p=_raBez(tgt,[tgt[0]+30,tgt[1]-40],[310,40],_raClamp(u/.55,0,1)); b.set(p[0],p[1],3,G_.gy,u*900); b.trail(u<.4); },
    after:(sh,t,x,y)=>sh.set(x,y,.95,_raMixPose(_RA_P.kick,_RA_P.hHead,_raSeg(t,1.1,1.4)),false),
    fx:(t,tg)=>{ S.ohh(t,tg); if(t>tg&&t<tg+.12)S.flash.setAttribute("opacity",.25); else S.flash.setAttribute("opacity",0); } }); };

_RA_SCENES.post=S=>{ const tgt=[G_.x2-1,92];
  return _raShotScene(S,{tgt, dur:.36, kReach:20,
    ballAfter:(b,u,tgt)=>{ const p=_raBez(tgt,[220,60],[120,150],_raClamp(u/.8,0,1)); b.set(p[0],p[1],_raLerp(3,4.2,_raClamp(u/.8,0,1)),_raLerp(G_.gy,150,_raClamp(u/.8,0,1)),u*-700); b.trail(u<.3); },
    after:(sh,t,x,y)=>sh.set(x,y,.95,_raMixPose(_RA_P.kick,_RA_P.hHead,_raSeg(t,1.15,1.4)),false),
    fx:(t,tg)=>{ S.ohh(t,tg); const u=t-tg; if(u>0&&u<.5){ S.posts.setAttribute("transform",`translate(${(Math.sin(u*90)*1.6*(1-u/.5)).toFixed(2)},0)`); if(!S._clang){ S._clang=_raEl("circle",{cx:G_.x2,cy:92,r:4,fill:"none",stroke:"#facc15","stroke-width":2.2},S.fx); } S._clang.setAttribute("r",(4+u*44).toFixed(1)); S._clang.setAttribute("opacity",(1-u/.5).toFixed(2)); } else if(u>=.5){ S.posts.removeAttribute("transform"); if(S._clang)S._clang.setAttribute("opacity",0);} } }); };

_RA_SCENES.out=S=>{ const tgt=[250+Math.random()*30,38];
  return _raShotScene(S,{tgt, dur:.42, lift:40, kReach:14,
    ballAfter:(b,u)=>{ b.set(tgt[0]+u*90,tgt[1]-u*80,2.6,G_.gy,u*500); b.trail(false); },
    after:(sh,t,x,y)=>{ const p=t<1.35?_raMixPose(_RA_P.kick,_RA_P.hHead,_raSeg(t,1.05,1.3)):_raMixPose(_RA_P.hHead,_RA_P.crouch,_raSeg(t,1.9,2.2)); sh.set(x,y,.95,p,false); },
    fx:(t,tg)=>S.ohh(t,tg) }); };

_RA_SCENES.pk_goal=S=>{ const tk=S.fig(S.kitA), kp=S.fig(S.kitK), ball=S.ball(); const spot=[214,146], side=Math.random()<.5?-1:1, tgt=[side<0?170:268,side<0?100:86], kx=217;
  const path=_raShotPath([spot[0],spot[1]-4.4],tgt,10);
  return t=>{ const tK=.85;
    if(t<.3)tk.set(150,152,1,_RA_P.stand,false);
    else if(t<tK-.1){ const u=_raSeg(t,.3,tK-.1); tk.set(_raLerp(150,spot[0]-16,u),152,1,_raRun(t*15),false); }
    else if(t<tK+.15) tk.set(spot[0]-14,152,1,_raMixPose(_RA_P.kickBk,_RA_P.kick,_raOut(_raSeg(t,tK-.06,tK+.06))),false);
    else if(t<1.45) tk.set(spot[0]-14,152,1,_RA_P.follow,false);
    else { const u=_raSeg(t,1.45,2.5); tk.set(spot[0]-14-u*70,152,1,u<.35?_raRun(t*16):_RA_P.slide,true); }
    if(t<tK) kp.set(kx+Math.sin(t*9)*3,G_.gy,_raDepth(G_.gy),_RA_P.kReady,true);
    else { const u=_raOut(_raSeg(t,tK,tK+.3)); kp.set(kx-side*32*u,G_.gy-8*Math.sin(u*2.8),_raDepth(G_.gy),_raMixPose(_RA_P.kReady,_RA_P.kDive,u),true,side*80*u); }
    if(t<tK){ ball.set(spot[0],spot[1]-4.4,4.4,spot[1],0); }
    else if(t<tK+.3){ const u=_raSeg(t,tK,tK+.3), p=path(u); ball.set(p[0],p[1],_raLerp(4.4,3,u),_raLerp(spot[1],G_.gy,u),t*900); ball.trail(true); }
    else { ball.trail(false); ball.set(tgt[0],Math.min(G_.gy-3,tgt[1]+(t-tK-.3)*40),3,G_.gy,0); }
    S.goalFx(t,tK+.3,tgt);
  }; };

_RA_SCENES.pk_save=S=>{ const tk=S.fig(S.kitA), kp=S.fig(S.kitK), ball=S.ball(); const spot=[214,146], side=Math.random()<.5?-1:1, tgt=[side<0?178:258,100], kx=217;
  const path=_raShotPath([spot[0],spot[1]-4.4],tgt,8);
  return t=>{ const tK=.95;
    if(t<.35)tk.set(150,152,1,_RA_P.stand,false);
    else if(t<tK-.1){ const u=_raSeg(t,.35,tK-.1); tk.set(_raLerp(150,spot[0]-16,u),152,1,_raRun(t*15),false); }
    else if(t<1.3) tk.set(spot[0]-14,152,1,_raMixPose(_RA_P.kickBk,_RA_P.kick,_raOut(_raSeg(t,tK-.06,tK+.06))),false);
    else tk.set(spot[0]-14,152,1,_raMixPose(_RA_P.kick,_RA_P.crouch,_raSeg(t,1.3,1.6)),false);
    if(t<tK) kp.set(kx+Math.sin(t*9)*3,G_.gy,_raDepth(G_.gy),_RA_P.kReady,true);
    else if(t<1.7){ const u=_raOut(_raSeg(t,tK,tK+.28)); kp.set(kx+side*30*u,G_.gy-8*Math.sin(u*2.8),_raDepth(G_.gy),_raMixPose(_RA_P.kReady,_RA_P.kDive,u),true,-side*80*u); }
    else { const u=_raSeg(t,1.7,2.1); kp.set(kx+side*30*(1-u*.4),G_.gy,_raDepth(G_.gy),_raMixPose(_RA_P.kDive,_RA_P.kRoar,u),side>0,0); }
    if(t<tK) ball.set(spot[0],spot[1]-4.4,4.4,spot[1],0);
    else if(t<tK+.28){ const u=_raSeg(t,tK,tK+.28), p=path(u); ball.set(p[0],p[1],_raLerp(4.4,3.2,u),_raLerp(spot[1],G_.gy,u),t*900); ball.trail(true); }
    else { const u=_raSeg(t,tK+.28,tK+.9), p=_raBez(tgt,[tgt[0]+side*20,tgt[1]+10],[tgt[0]+side*60,150],u); ball.set(p[0],p[1],_raLerp(3.2,4,u),_raLerp(G_.gy,150,u),t*-600); ball.trail(u<.4); }
    S.ohh(t,tK+.28); if(t>tK+.28&&t<tK+.36)S.flash.setAttribute("opacity",.22); else S.flash.setAttribute("opacity",0);
  }; };

_RA_SCENES.fk_goal=S=>{ const tk=S.fig(S.kitA), kp=S.fig(S.kitK), ball=S.ball(); const w=[0,1,2].map(()=>S.fig(S.kitB));
  const spot=[78,148], tgt=[270,78], kx=226, path=u=>_raBez([spot[0],spot[1]-4],[170,18],tgt,u);
  return t=>{ const tK=.75;
    if(t<tK-.3) tk.set(30+_raSeg(t,0,.25)*0,150,1,_RA_P.stand,false);
    if(t>=tK-.3&&t<tK-.06){ const u=_raSeg(t,tK-.3,tK-.06); tk.set(_raLerp(30,spot[0]-16,u),150,1,_raRun(t*15),false); }
    else if(t>=tK-.06&&t<1.4) tk.set(spot[0]-14,150,1,_raMixPose(_RA_P.kickBk,_RA_P.kick,_raOut(_raSeg(t,tK-.06,tK+.06))),false);
    else if(t>=1.4){ const u=_raSeg(t,1.4,2.5); tk.set(spot[0]-14-u*50,150,1,u<.2?_raRun(t*16):_RA_P.armsUp,true); }
    const jump=Math.sin(_raSeg(t,tK+.02,tK+.42)*Math.PI)*11;
    w.forEach((f,i)=>f.set(150+i*15,132-jump*(t>tK?1:0),_raDepth(132),t>tK&&t<tK+.45?_RA_P.wall:_RA_P.wall,true));
    if(t<tK+.2) kp.set(kx,G_.gy,_raDepth(G_.gy),_RA_P.kReady,true);
    else { const u=_raOut(_raSeg(t,tK+.2,tK+.5)); kp.set(kx+26*u,G_.gy-9*Math.sin(u*2.8),_raDepth(G_.gy),_raMixPose(_RA_P.kReady,_RA_P.kDive,u),true,80*u); }
    if(t<tK) ball.set(spot[0],spot[1]-4.2,4.4,spot[1],0);
    else if(t<tK+.42){ const u=_raSeg(t,tK,tK+.42), p=path(u); ball.set(p[0],p[1],_raLerp(4.4,3,u),_raLerp(spot[1],G_.gy,u),t*1100); ball.trail(true); }
    else { ball.trail(false); ball.set(tgt[0],Math.min(G_.gy-3,tgt[1]+(t-tK-.42)*40),3,G_.gy,0); }
    S.goalFx(t,tK+.42,tgt);
  }; };

_RA_SCENES.header_goal=S=>{ const st=S.fig(S.kitA), kp=S.fig(S.kitK), df=S.fig(S.kitB), ball=S.ball(); const meet=[150,92], tgt=[256,98], kx=222;
  return t=>{ const tH=.85;
    if(t<.55){ const u=_raSeg(t,0,.55); st.set(_raLerp(40,138,_raEase(u)),148,.95,_raRun(t*17),false); }
    else if(t<1.35){ const u=_raSeg(t,.55,1.15), j=Math.sin(u*Math.PI)*26; st.set(138+u*8,148-j,.95,_raMixPose(_RA_P.runA,_RA_P.header,_raSeg(t,.55,.78)),false); }
    else { const u=_raSeg(t,1.35,2.5); st.set(146-u*40,148-Math.abs(Math.sin(t*9))*3,.95,u<.15?_RA_P.stand:_RA_P.fist,true); }
    const dj=Math.sin(_raSeg(t,.7,1.2)*Math.PI)*12; df.set(176,140-dj,_raDepth(140),dj>2?_RA_P.header:_RA_P.kReady,true);
    if(t<tH+.05) kp.set(kx,G_.gy,_raDepth(G_.gy),_RA_P.kReady,true);
    else { const u=_raOut(_raSeg(t,tH+.05,tH+.35)); kp.set(kx-24*u,G_.gy-6*Math.sin(u*2.8),_raDepth(G_.gy),_raMixPose(_RA_P.kReady,_RA_P.kDive,u),true,-80*u); }
    if(t<tH){ const u=_raSeg(t,0,tH), p=_raBez([-8,40],[80,6],meet,u); ball.set(p[0],p[1],4.2,_raLerp(150,140,u),t*800); ball.trail(t>.2); }
    else if(t<tH+.3){ const u=_raSeg(t,tH,tH+.3); ball.set(_raLerp(meet[0],tgt[0],u),_raLerp(meet[1],tgt[1],u),_raLerp(4.2,3,u),_raLerp(140,G_.gy,u),t*900); ball.trail(true); }
    else { ball.trail(false); ball.set(tgt[0],Math.min(G_.gy-3,tgt[1]+(t-tH-.3)*40),3,G_.gy,0); }
    S.goalFx(t,tH+.3,tgt);
  }; };

_RA_SCENES.solo_goal=S=>{ const st=S.fig(S.kitA), kp=S.fig(S.kitK), df=S.fig(S.kitB), ball=S.ball(); const tgt=[264,90];
  return t=>{ const tK=.95;
    if(t<tK-.1){ const u=_raSeg(t,0,tK-.1), x=_raLerp(6,150,u), y=150-Math.sin(u*Math.PI*1.4)*5; st.set(x,y,.95,_raRun(t*18),false); st._x=x; st._y=y; }
    else if(t<1.45) st.set(150,150,.95,_raMixPose(_RA_P.kickBk,_RA_P.kick,_raOut(_raSeg(t,tK-.06,tK+.06))),false);
    else { const u=_raSeg(t,1.45,2.5); st.set(150-u*60,150-Math.abs(Math.sin(t*8))*2,.95,_raRun(t*14,"plane","planeB"),true); }
    // defesa que tenta o carrinho e falha
    if(t<.45) df.set(118,138,_raDepth(138),_raRun(t*14),true);
    else if(t<.85){ const u=_raOut(_raSeg(t,.45,.75)); df.set(118-u*30,140,_raDepth(140),_raMixPose(_RA_P.runA,_RA_P.tackle,u),true); }
    else df.set(88,140,_raDepth(140),_RA_P.tackle,true);
    // guarda-redes sai ao encontro
    if(t<tK) kp.set(_raLerp(222,206,_raSeg(t,.5,tK)),_raLerp(G_.gy,124,_raSeg(t,.5,tK)),_raDepth(_raLerp(G_.gy,124,_raSeg(t,.5,tK))),_RA_P.kReady,true);
    else { const u=_raOut(_raSeg(t,tK,tK+.3)); kp.set(206-22*u,124,_raDepth(124),_raMixPose(_RA_P.kReady,_RA_P.kDive,u),true,-80*u); }
    if(t<tK){ const fx=(st._x||6)+12+Math.abs(Math.sin(t*9))*6; ball.set(fx,(st._y||150)-4.4,4.4,(st._y||150),t*700); ball.trail(false); }
    else if(t<tK+.28){ const u=_raSeg(t,tK,tK+.28); ball.set(_raLerp(166,tgt[0],u),_raLerp(146,tgt[1],u)-Math.sin(u*Math.PI)*12,_raLerp(4.4,3,u),_raLerp(150,G_.gy,u),t*900); ball.trail(true); }
    else { ball.trail(false); ball.set(tgt[0],Math.min(G_.gy-3,tgt[1]+(t-tK-.28)*40),3,G_.gy,0); }
    S.goalFx(t,tK+.28,tgt);
  }; };

_RA_SCENES.counter_goal=S=>{ const a=S.fig(S.kitA), b=S.fig(Object.assign({},S.kitA,_raKit(S.kitA.c1,S.kitA.c2))), kp=S.fig(S.kitK), ball=S.ball(); const tgt=[260,84];
  const speed=[0,1,2,3].map(i=>_raEl("line",{stroke:"#ffffff","stroke-width":1.2,"stroke-linecap":"round",opacity:0},S.fx));
  return t=>{ const tP=.45, tK=.9;
    const ax=_raLerp(-10,92,_raSeg(t,0,.9)), bx=_raLerp(20,150,_raSeg(t,0,tK-.08));
    if(t<1.3) a.set(ax,138,_raDepth(138),_raRun(t*18),false); else a.set(92+_raSeg(t,1.3,2.2)*40,138,_raDepth(138),_RA_P.armsUp,false);
    if(t<tK-.08) b.set(bx,152,1,_raRun(t*18+1),false);
    else if(t<1.4) b.set(150,152,1,_raMixPose(_RA_P.kickBk,_RA_P.kick,_raOut(_raSeg(t,tK-.06,tK+.06))),false);
    else { const u=_raSeg(t,1.4,2.5); b.set(150-u*36,152,1,u<.2?_raRun(t*16):_RA_P.slide,true); }
    speed.forEach((l,i)=>{ const on=t<tK; const y=120+i*9, x=(t<.9?ax:bx)-8-i*3; l.setAttribute("x1",x-24);l.setAttribute("x2",x-6);l.setAttribute("y1",y);l.setAttribute("y2",y);l.setAttribute("opacity",on?(.45-i*.08):0); });
    if(t<tK) kp.set(218,G_.gy,_raDepth(G_.gy),_RA_P.kReady,true);
    else { const u=_raOut(_raSeg(t,tK,tK+.3)); kp.set(218-20*u,G_.gy-6*Math.sin(u*2.8),_raDepth(G_.gy),_raMixPose(_RA_P.kReady,_RA_P.kDive,u),true,-80*u); }
    if(t<tP){ ball.set(ax+12,134,3.6,138,t*700); ball.trail(false); }
    else if(t<tP+.28){ const u=_raSeg(t,tP,tP+.28); ball.set(_raLerp(ax+12,bx+30,u),_raLerp(134,147,u),_raLerp(3.6,4.4,u),_raLerp(138,151,u),t*900); ball.trail(true); }
    else if(t<tK){ ball.set(bx+13,147,4.4,151,t*700); ball.trail(false); }
    else if(t<tK+.3){ const u=_raSeg(t,tK,tK+.3); ball.set(_raLerp(165,tgt[0],u),_raLerp(147,tgt[1],u)-Math.sin(u*Math.PI)*14,_raLerp(4.4,3,u),_raLerp(151,G_.gy,u),t*900); ball.trail(true); }
    else { ball.trail(false); ball.set(tgt[0],Math.min(G_.gy-3,tgt[1]+(t-tK-.3)*40),3,G_.gy,0); }
    S.goalFx(t,tK+.3,tgt);
  }; };

_RA_SCENES.late_goal=S=>{ const base=_RA_SCENES.goal(S);
  // placard eletrónico do 4º árbitro com o tempo de compensação
  const g=_raEl("g",null,S.fx), add=1+Math.floor(Math.random()*6);
  _raEl("rect",{x:8,y:96,width:48,height:28,rx:4,fill:"#0b1020",stroke:"#334155","stroke-width":1.2},g);
  _raEl("rect",{x:28,y:124,width:8,height:22,fill:"#1f2937"},g);
  const tx=_raEl("text",{x:32,y:116,"text-anchor":"middle","font-family":"Arial Black,Arial,sans-serif","font-weight":900,"font-size":15,fill:"#22c55e"},g); tx.textContent="+"+add+"'";
  const lbl=_raEl("text",{x:32,y:104,"text-anchor":"middle","font-family":"Arial,sans-serif","font-weight":700,"font-size":5.4,fill:"#94a3b8"},g); lbl.textContent="COMPENSAÇÃO";
  return t=>{ base(t); g.setAttribute("transform",`translate(0,${(Math.sin(t*16)*(t<1.2?1.2:0)).toFixed(2)})`); tx.setAttribute("fill",Math.floor(t*5)%2?"#22c55e":"#facc15"); }; };

_RA_SCENES.own_goal=S=>{ const df=S.fig(S.kitB), kp=S.fig(S.kitK), at=S.fig(S.kitA), ball=S.ball(); const hit=[214,126], tgt=[246,104];
  return t=>{ const tH=.85;
    if(t<tH){ const u=_raSeg(t,0,tH); df.set(_raLerp(160,206,u),136,_raDepth(136),_raRun(t*16),true); }
    else if(t<1.2) df.set(206,136,_raDepth(136),_raMixPose(_RA_P.runA,_RA_P.kick,_raSeg(t,tH-.05,tH+.08)),true);
    else df.set(206,136,_raDepth(136),_raMixPose(_RA_P.kick,_RA_P.hHead,_raSeg(t,1.2,1.45)),false);
    kp.set(234,G_.gy,_raDepth(G_.gy),t<tH+.08?_RA_P.kReady:_RA_P.hHead,true);
    if(t<1.2) at.set(_raLerp(70,120,_raSeg(t,0,1)),150,.95,_raRun(t*16),false); else at.set(120-_raSeg(t,1.2,2.4)*30,150-Math.abs(Math.sin(t*9))*3,.95,_RA_P.armsUp,true);
    if(t<tH){ const u=_raSeg(t,0,tH), p=_raBez([20,146],[110,120],hit,u); ball.set(p[0],p[1],_raLerp(4.4,3.8,u),_raLerp(150,136,u),t*900); ball.trail(t>.3); }
    else if(t<tH+.22){ const u=_raSeg(t,tH,tH+.22); ball.set(_raLerp(hit[0],tgt[0],u),_raLerp(hit[1],tgt[1],u),_raLerp(3.8,3,u),_raLerp(136,G_.gy,u),t*-900); ball.trail(true); }
    else { ball.trail(false); ball.set(tgt[0],Math.min(G_.gy-3,tgt[1]+(t-tH-.22)*40),3,G_.gy,0); }
    S.goalFx(t,tH+.22,tgt);
    if(t>1.25){ if(!S._og){ S._og=_raEl("text",{x:206,y:92,"text-anchor":"middle","font-family":"Arial Black,Arial,sans-serif","font-weight":900,"font-size":9,fill:"#fca5a5",stroke:"#0b1020","stroke-width":2.2,"paint-order":"stroke"},S.fx); S._og.textContent="OH NÃO!"; } S._og.setAttribute("opacity",Math.min(1,(t-1.25)*4)); }
  }; };

_RA_SCENES.red=S=>{ const rf=S.fig(_RA_REF(),{card:true}), pl=S.fig(S.kitA), mates=S.fig(S.kitA);
  return t=>{
    if(t<.35) rf.set(_raLerp(220,184,_raSeg(t,0,.35)),146,.95,_raRun(t*14),true);
    else if(t<.7) rf.set(184,146,.95,_raMixPose(_RA_P.stand,_RA_P.whistle,_raSeg(t,.35,.5)),true);
    else rf.set(184,146,.95,_raMixPose(_RA_P.whistle,_RA_P.card,_raOut(_raSeg(t,.7,.9))),true);
    rf.P.card.setAttribute("opacity",t>.75?1:0); rf.P.cardGlow.setAttribute("opacity",t>.85?(0.22+Math.sin(t*12)*.12).toFixed(2):0);
    if(t<1.5) pl.set(140,148,.95,t<.9?_RA_P.stand:_raMixPose(_RA_P.stand,_RA_P.protest,_raSeg(t,.9,1.1)),false);
    else { const u=_raSeg(t,1.5,2.6); pl.set(140-u*80,148,.95,_raRun(t*10,"walkA","walkB"),true); }
    mates.set(96,138,_raDepth(138),t<1?_RA_P.stand:_RA_P.hHead,false);
    S.ohh(t,.85);
  }; };

_RA_SCENES.injury=S=>{ const pl=S.fig(S.kitA), md=S.fig(_RA_MEDIC(),{bag:true}), rf=S.fig(_RA_REF());
  const cross=_raEl("g",null,S.fx); _raEl("rect",{x:-9,y:-9,width:18,height:18,rx:4,fill:"#ffffff",stroke:"#0b1020","stroke-width":1},cross); _raEl("path",{d:"M0 -5.5V5.5M-5.5 0H5.5",stroke:"#ef4444","stroke-width":3.4,"stroke-linecap":"round"},cross);
  return t=>{
    pl.set(120,150,.95,_RA_P.lying,false,Math.sin(t*14)*(t<1.4?1.6:.6));
    if(t<1.3){ const u=_raSeg(t,.25,1.3); md.set(_raLerp(320,150,u),148,.95,_raRun(t*15),true); }
    else md.set(150,148,.95,_RA_P.kneel,true);
    rf.set(196,140,_raDepth(140),t<.6?_RA_P.whistle:_raMixPose(_RA_P.whistle,_RA_P.protest,_raSeg(t,.6,.8)),true);
    cross.setAttribute("transform",`translate(118,${(104+Math.sin(t*5)*2).toFixed(1)}) scale(${(1+Math.sin(t*7)*.08).toFixed(3)})`);
  }; };

/* ---- novas cenas: amarelo, fora de jogo, substituição, canto, murro do GR, bloqueio ---- */
_RA_SCENES.yellow=S=>{ const rf=S.fig(_RA_REF(),{card:"#facc15"}), pl=S.fig(S.kitA), vt=S.fig(S.kitB);
  return t=>{
    if(t<.35) rf.set(_raLerp(222,186,_raSeg(t,0,.35)),146,.95,_raRun(t*14),true);
    else rf.set(186,146,.95,t<.6?_raMixPose(_RA_P.stand,_RA_P.whistle,_raSeg(t,.35,.5)):_raMixPose(_RA_P.whistle,_RA_P.card,_raOut(_raSeg(t,.6,.8))),true);
    rf.P.card.setAttribute("opacity",t>.65?1:0); rf.P.cardGlow.setAttribute("opacity",t>.75?(0.2+Math.sin(t*12)*.1).toFixed(2):0);
    pl.set(142,148,.95,t<.8?_RA_P.stand:(t<1.6?_raMixPose(_RA_P.stand,_RA_P.protest,_raSeg(t,.8,1)):_raMixPose(_RA_P.protest,_RA_P.hHead,_raSeg(t,1.6,1.9))),false);
    vt.set(100,140,_raDepth(140),_RA_P.lying,false,Math.sin(t*12)*1.5);
  }; };
_RA_SCENES.offside=S=>{ const st=S.fig(S.kitA), kp=S.fig(S.kitK), ln=S.fig(_RA_REF(),{flag:true}), ball=S.ball(); const tgt=[250,96];
  return t=>{ const tK=.7;
    if(t<tK-.1){ st.set(_raLerp(70,140,_raSeg(t,0,tK-.1)),148,.95,_raRun(t*17),false); }
    else if(t<1.2) st.set(140,148,.95,_raMixPose(_RA_P.kickBk,_RA_P.kick,_raOut(_raSeg(t,tK-.06,tK+.06))),false);
    else if(t<1.65) st.set(140-_raSeg(t,1.2,1.65)*20,148,.95,_RA_P.armsUp,true);
    else st.set(120,148,.95,_raMixPose(_RA_P.armsUp,_RA_P.hHead,_raSeg(t,1.65,1.9)),true);
    kp.set(218,G_.gy,_raDepth(G_.gy),t<tK?_RA_P.kReady:_raMixPose(_RA_P.kReady,_RA_P.kDive,_raOut(_raSeg(t,tK,tK+.3))),true,t<tK?0:-80*_raOut(_raSeg(t,tK,tK+.3)));
    ln.set(36,160,1.04,t<1.25?_RA_P.stand:_raMixPose(_RA_P.stand,_RA_P.card,_raOut(_raSeg(t,1.25,1.45))),false);
    ln.P.card.setAttribute("opacity",1);
    if(t<tK) ball.set(152,144,4.4,148,0);
    else if(t<tK+.32){ const u=_raSeg(t,tK,tK+.32); ball.set(_raLerp(152,tgt[0],u),_raLerp(144,tgt[1],u)-Math.sin(u*Math.PI)*10,_raLerp(4.4,3,u),_raLerp(148,G_.gy,u),t*900); ball.trail(true); }
    else { ball.trail(false); ball.set(tgt[0],Math.min(G_.gy-3,tgt[1]+(t-tK-.32)*40),3,G_.gy,0); }
    S.ohh(t,tK+.32);
    if(t>1.35){ if(!S._fj){ S._fj=_raEl("g",null,S.fx); _raEl("rect",{x:92,y:92,width:116,height:20,rx:5,fill:"#0b1020",stroke:"#facc15","stroke-width":1.4},S._fj); const tx=_raEl("text",{x:150,y:106,"text-anchor":"middle","font-family":"Arial Black,Arial,sans-serif","font-weight":900,"font-size":10,fill:"#facc15"},S._fj); tx.textContent="GOLO ANULADO"; }
      S._fj.setAttribute("opacity",Math.min(1,(t-1.35)*5)); }
  }; };
_RA_SCENES.sub=S=>{ S.noGoal();
  /* Substituição junto ao banco (~5 s). data: {in, out, angry, prop:"bottle"|"cooler"}
     normal: quem sai e quem entra cumprimentam-se; quem sai vai sentar-se no banco.
     zangado: sai a esbracejar, recusa o cumprimento e dá um pontapé na garrafa/geleira. */
  const d=S.data||{}, angry=!!d.angry, prop=d.prop==="cooler"?"cooler":"bottle";
  S.dur=angry?5.8:5.2;
  const pg=S.svg.querySelector(".pitch"); _raEl("line",{x1:0,y1:156,x2:300,y2:156,stroke:"#ffffff","stroke-opacity":.7,"stroke-width":1.6},pg);
  const dug=_raEl("g",null,pg); dug.innerHTML=`<path d="M196 98 Q246 88 296 98 L296 102 Q246 92 196 102Z" fill="#cbd5e1" stroke="#0b1020" stroke-width="1"/><rect x="200" y="100" width="92" height="30" fill="#bfdbfe" opacity=".28" stroke="#94a3b8" stroke-width="1"/><rect x="204" y="118" width="84" height="5" rx="1" fill="#1f2937"/>`;
  const SIT={L:-4,hd:0,a1:30,e1:40,a2:25,e2:50,h1:90,k1:-90,h2:84,k2:-88,dy:14};
  [214,236,258].forEach((x,i)=>_raFigure(dug,_raKit(S.kitA.c1,S.kitA.c2)).set(x,130,.62,SIT,i%2===0));
  _raEl("rect",{x:196,y:128,width:100,height:2,fill:"#0b1020",opacity:.4},dug);
  const of=S.fig(_RA_REF()), pout=S.fig(S.kitA), pin=S.fig(_raKit(S.kitA.c1,S.kitA.c2));
  // placa do 4.º árbitro
  const g=_raEl("g",null,S.front);
  _raEl("rect",{x:-24,y:-34,width:48,height:30,rx:3,fill:"#0b1020",stroke:"#334155","stroke-width":1.2},g);
  _raEl("path",{d:"M-20 -26 l4 -4 4 4z",fill:"#22c55e"},g); _raEl("path",{d:"M-20 -14 l4 4 4 -4z",fill:"#ef4444"},g);
  const tIn=_raEl("text",{x:-10,y:-23,"font-family":"Arial,sans-serif","font-weight":800,"font-size":6.4,fill:"#22c55e"},g); tIn.textContent=String(d.in||"ENTRA").slice(0,11).toUpperCase();
  const tOut=_raEl("text",{x:-10,y:-10,"font-family":"Arial,sans-serif","font-weight":800,"font-size":6.4,fill:"#ef4444"},g); tOut.textContent=String(d.out||"SAI").slice(0,11).toUpperCase();
  // garrafa de água / geleira junto ao banco
  const PX=206, PY=150, pr=_raEl("g",null,S.actors), bits=[];
  if(prop==="bottle"){ pr.innerHTML=`<rect x="-3" y="-12" width="6" height="12" rx="1.6" fill="#38bdf8" stroke="#0b1020" stroke-width=".8"/><rect x="-2" y="-15" width="4" height="3.4" rx="1" fill="#f8fafc" stroke="#0b1020" stroke-width=".6"/><rect x="-3" y="-8" width="6" height="3" fill="#f8fafc" opacity=".8"/>`;
    for(let i=0;i<7;i++)bits.push({e:_raEl("circle",{r:1.1,fill:"#7dd3fc",opacity:0},S.fx),vx:20+Math.random()*50,vy:-30-Math.random()*40}); }
  else { pr.innerHTML=`<rect x="-11" y="-12" width="22" height="12" rx="2" fill="#2563eb" stroke="#0b1020" stroke-width=".9"/><rect x="-9" y="-9" width="18" height="2" fill="#93c5fd"/>`;
    const lid=_raEl("rect",{x:-12,y:-3,width:24,height:4,rx:1.5,fill:"#f8fafc",stroke:"#0b1020","stroke-width":.8},S.fx); bits.push({e:lid,lid:true,vx:30,vy:-70});
    for(let i=0;i<6;i++){ const ice=i<4; bits.push({e:_raEl("rect",{x:-1.6,y:-1.6,width:ice?3.2:3,height:ice?3.2:5,rx:ice?.6:1,fill:ice?"#e0f2fe":["#ef4444","#facc15"][i%2],stroke:"#0b1020","stroke-width":.4,opacity:0},S.fx),vx:-10+Math.random()*70,vy:-40-Math.random()*40}); } }
  const bub=_raEl("g",null,S.fx); if(angry){ bub.innerHTML=`<rect x="-30" y="-12" width="60" height="13" rx="6.5" fill="#fff" stroke="#0b1020" stroke-width="1"/><path d="M-4 1 L0 7 L4 1Z" fill="#fff" stroke="#0b1020" stroke-width="1"/><rect x="-5" y="-1" width="10" height="2.4" fill="#fff"/><text x="0" y="-2.6" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="7" fill="#b91c1c">PORQUÊ EU?!</text>`; }
  const pum=_raEl("text",{"text-anchor":"middle","font-family":"Arial Black,Arial,sans-serif","font-weight":900,"font-size":11,fill:"#facc15",stroke:"#0b1020","stroke-width":2.2,"paint-order":"stroke",opacity:0},S.fx); pum.textContent=prop==="bottle"?"PUM!":"CRASH!";
  const armsOf=(base,arms)=>Object.assign({},base,{a1:arms.a1,e1:arms.e1,a2:arms.a2,e2:arms.e2,mouth:1});
  const FLAIL=[{a1:150,e1:40,a2:-130,e2:30},{a1:110,e1:80,a2:120,e2:70},{a1:-60,e1:20,a2:160,e2:20}];
  const HIGH={L:2,hd:-6,a1:158,e1:6,a2:10,e2:20,h1:6,k1:-2,h2:-6,k2:-2,mouth:1};
  const tKick=4.0;
  return t=>{
    // 4.º árbitro com a placa no ar
    of.set(150,150,1,_RA_P.card,false);
    const up=_raOut(_raSeg(t,.15,.9)); g.setAttribute("transform",`translate(${150+4},${(150-50-12*up).toFixed(1)}) scale(1.7)`); g.setAttribute("opacity",Math.min(1,t*3).toFixed(2));
    // quem entra: aquece junto ao banco, chega à linha, entra a correr no campo
    if(t<.6) pin.set(250,152,1,(Math.floor(t*4)%2?_RA_P.fist:_RA_P.stand),true);
    else if(t<2.4) pin.set(_raLerp(250,170,_raEase(_raSeg(t,.6,2.4))),152,1,_raRun(t*8,"walkA","walkB"),true);
    else if(t<3.1) pin.set(170,152,1,HIGH,true);
    else { const u=_raSeg(t,3.1,4.9); pin.set(_raLerp(170,-24,u),_raLerp(152,140,u),_raLerp(1,.86,u),_raRun(t*15),true); }
    // quem sai
    if(!angry){
      if(t<2.6){ const u=_raEase(_raSeg(t,.3,2.6)); pout.set(_raLerp(28,128,u),_raLerp(138,150,u),_raLerp(.86,1,u),_raRun(t*8,"walkA","walkB"),false); }
      else if(t<3.1) pout.set(128,150,1,HIGH,false);
      else if(t<4.6){ const u=_raEase(_raSeg(t,3.1,4.6)); pout.set(_raLerp(128,280,u),_raLerp(150,130,u),_raLerp(1,.62,u),_raRun(t*8,"walkA","walkB"),false); }
      else pout.set(280,130,.62,SIT,false);
      pr.setAttribute("transform",`translate(${PX},${PY})`);
    } else {
      const fl=FLAIL[Math.floor(t*3)%3];
      if(t<2.6){ const u=_raEase(_raSeg(t,.3,2.6)); pout.set(_raLerp(28,124,u),_raLerp(138,150,u),_raLerp(.86,1,u),armsOf(_raRun(t*9,"walkA","walkB"),fl),false); }
      else if(t<3.2) pout.set(_raLerp(124,140,_raSeg(t,2.6,3.2)),150,1,armsOf(_raRun(t*9,"walkA","walkB"),{a1:70,e1:110,a2:62,e2:118}),false);   // passa de braços cruzados, sem cumprimentar
      else if(t<tKick-.12){ const u=_raSeg(t,3.2,tKick-.12); pout.set(_raLerp(140,PX-14,u),150,1,armsOf(_raRun(t*10,"walkA","walkB"),fl),false); }
      else if(t<tKick+.35) pout.set(PX-13,150,1,_raMixPose(_RA_P.kickBk,_RA_P.kick,_raOut(_raSeg(t,tKick-.1,tKick+.06))),false);
      else { const u=_raSeg(t,tKick+.35,5.8); pout.set(_raLerp(PX-12,330,u),150,1,armsOf(_raRun(t*10,"walkA","walkB"),FLAIL[Math.floor(t*4)%3]),false); }
      bub.setAttribute("transform",`translate(${(pout.g._head?0:0)+_raLerp(28,124,_raEase(_raSeg(t,.3,2.6)))},${(_raLerp(138,150,_raEase(_raSeg(t,.3,2.6)))-58).toFixed(1)})`);
      bub.setAttribute("opacity",(t>1.2&&t<3.3)?1:0);
      // pontapé: a garrafa/geleira voa
      const k=t-tKick;
      if(k<0) pr.setAttribute("transform",`translate(${PX},${PY})`);
      else if(prop==="bottle"){ const u=Math.min(k,1.6); pr.setAttribute("transform",`translate(${(PX+u*80).toFixed(1)},${(PY-u*70+u*u*55).toFixed(1)}) rotate(${(u*900).toFixed(0)})`); pr.setAttribute("opacity",u<1.5?1:0); }
      else pr.setAttribute("transform",`translate(${(PX+Math.min(k,.2)*30).toFixed(1)},${PY}) rotate(${(Math.min(k,.25)*60).toFixed(0)})`);
      bits.forEach(b=>{ if(k<0){ b.e.setAttribute("opacity",b.lid?1:0); if(b.lid)b.e.setAttribute("transform",`translate(${PX},${PY-12})`); return; }
        const u=Math.min(k,1.4); b.e.setAttribute("opacity",(u<1.3?1:0)); b.e.setAttribute("transform",`translate(${(PX+b.vx*u).toFixed(1)},${(PY-12+b.vy*u+70*u*u).toFixed(1)}) rotate(${(u*500).toFixed(0)})`); });
      pum.setAttribute("opacity",(k>0&&k<.7)?1:0); pum.setAttribute("transform",`translate(${PX+4},${(PY-26-Math.max(0,k)*14).toFixed(1)})`);
    }
  }; };
_RA_SCENES.corner=S=>{ const tk=S.fig(S.kitA), at=S.fig(S.kitA), at2=S.fig(_raKit(S.kitA.c1,S.kitA.c2)), df=S.fig(S.kitB), df2=S.fig(_raKit(S.kitB.c1,S.kitB.c2)), kp=S.fig(S.kitK), ball=S.ball();
  const flag=_raEl("g",null,S.actors); _raEl("line",{x1:292,y1:132,x2:292,y2:114,stroke:"#f8fafc","stroke-width":1.2},flag); _raEl("path",{d:"M292 114 l8 3 -8 3z",fill:"#facc15"},flag);
  const hit=[204,92], out=[60,30];
  return t=>{ const tK=.55;
    tk.set(_raLerp(296,284,_raSeg(t,0,tK)),146,.95,t<tK-.1?_raRun(t*14):_raMixPose(_RA_P.kickBk,_RA_P.kick,_raOut(_raSeg(t,tK-.08,tK+.05))),true);
    const j=Math.sin(_raSeg(t,1.05,1.45)*Math.PI)*16, j2=Math.sin(_raSeg(t,1.0,1.4)*Math.PI)*12;
    df.set(206,134-j,_raDepth(134),j>3?_RA_P.header:_RA_P.kReady,true); at.set(192,136-j2*.8,_raDepth(136),j2>3?_RA_P.header:_raRun(t*6),false);
    df2.set(232,128,_raDepth(128),_RA_P.kReady,true); at2.set(168,130,_raDepth(130),_raRun(t*8),false);
    kp.set(226,G_.gy,_raDepth(G_.gy),_RA_P.kReady,true);
    if(t<tK) ball.set(290,144,4.2,146,0);
    else if(t<1.3){ const u=_raSeg(t,tK,1.3), p=_raBez([290,144],[270,30],hit,u); ball.set(p[0],p[1],_raLerp(4.2,3.6,u),_raLerp(146,134,u),t*800); ball.trail(true); }
    else { const u=_raSeg(t,1.3,2.2), p=_raBez(hit,[140,40],out,u); ball.set(p[0],p[1],3.8,_raLerp(134,150,u),t*-800); ball.trail(u<.5); }
    S.ohh(t,1.3);
  }; };
_RA_SCENES.punch=S=>{ const kp=S.fig(S.kitK), at=S.fig(S.kitA), ball=S.ball(); const meet=[196,76];
  return t=>{ const tM=.95;
    at.set(_raLerp(120,170,_raSeg(t,0,.8)),140-Math.sin(_raSeg(t,.7,1.15)*Math.PI)*10,_raDepth(140),t<.7?_raRun(t*16):_RA_P.header,false);
    if(t<.55) kp.set(220,G_.gy,_raDepth(G_.gy),_RA_P.kReady,true);
    else { const u=_raSeg(t,.55,tM), j=Math.sin(Math.min(1,u)*Math.PI*.5)*24; kp.set(_raLerp(220,200,u),G_.gy+4-j*(t<1.3?1:Math.max(0,1-(t-1.3)*3)),_raDepth(124),t<1.3?_raMixPose(_RA_P.kReady,_RA_P.fist,u):_RA_P.kRoar,true); }
    if(t<tM){ const u=_raSeg(t,0,tM), p=_raBez([-8,44],[90,8],meet,u); ball.set(p[0],p[1],3.8,_raLerp(150,124,u),t*800); ball.trail(t>.2); }
    else { const u=_raSeg(t,tM,tM+.7), p=_raBez(meet,[150,10],[40,-10],u); ball.set(p[0],p[1],3.8,130,t*-900); ball.trail(u<.6);
      if(!S._pow){ S._pow=_raEl("text",{x:meet[0]-6,y:meet[1]-10,"text-anchor":"middle","font-family":"Arial Black,Arial,sans-serif","font-weight":900,"font-size":11,fill:"#facc15",stroke:"#0b1020","stroke-width":2.4,"paint-order":"stroke"},S.fx); S._pow.textContent="POW!"; }
      S._pow.setAttribute("opacity",Math.max(0,1-u*1.6).toFixed(2)); S._pow.setAttribute("transform",`translate(0,${(-u*10).toFixed(1)})`); }
    S.ohh(t,tM);
  }; };
_RA_SCENES.block=S=>{ const df=S.fig(S.kitB); let hitT=0;
  return _raShotScene(S,{tgt:[152,134], dur:.14, lift:4, kReach:6,
    ballAfter:(b,u)=>{ const p=_raBez([150,132],[110,60],[30,20],_raClamp(u/.7,0,1)); b.set(p[0],p[1],4,150,u*-900); b.trail(u<.4); },
    after:(sh,t,x,y)=>{ sh.set(x,y,.95,_raMixPose(_RA_P.kick,_RA_P.hHead,_raSeg(t,1.0,1.3)),false);
      const u=_raOut(_raSeg(t,.55,.85)); df.set(_raLerp(176,146,u),146,.98,_raMixPose(_RA_P.runA,_RA_P.tackle,u),true); },
    fx:(t,tg)=>{ if(t<.72){ const u=_raOut(_raSeg(t,.5,.72)); df.set(_raLerp(176,150,u),146,.98,_raMixPose(_RA_P.runA,_RA_P.tackle,u),true); } S.ohh(t,tg); } }); };

/* folclore */
_RA_SCENES.dog=S=>{ const st=S.fig(_RA_STEWARD()), pl=S.fig(S.kitA); const g=_raEl("g",null,S.actors);
  g.innerHTML=`<g class="dT"><path d="M0 2 q-14 -6 -20 -14" fill="none" stroke="#8a5a34" stroke-width="6" stroke-linecap="round"/></g>
    <ellipse cx="14" cy="6" rx="22" ry="11" fill="#a06a3c" stroke="#0b1020" stroke-width="1.2"/><circle cx="36" cy="-2" r="10" fill="#a06a3c" stroke="#0b1020" stroke-width="1.2"/>
    <path d="M30 -10 l-3 -9 8 5 Z" fill="#8a5a34"/><circle cx="41" cy="-3" r="1.7" fill="#0b1020"/><path d="M46 0 l7 -1 -6 4 Z" fill="#0b1020"/>
    ${[2,12,22,30].map((x,i)=>`<rect class="dL${i%2}" x="${x}" y="14" width="5" height="15" rx="2" fill="#8a5a34"/>`).join("")}`;
  const legs=[...g.querySelectorAll("rect")], tail=g.querySelector(".dT");
  return t=>{ const x=_raLerp(-60,340,t/2.8); g.setAttribute("transform",`translate(${x.toFixed(1)},${(118-Math.abs(Math.sin(t*14))*3).toFixed(1)}) scale(.62)`);
    legs.forEach((l,i)=>l.setAttribute("transform",`rotate(${(Math.sin(t*28+(i%2)*Math.PI)*24).toFixed(0)} ${l.getAttribute("x")} 14)`)); tail.setAttribute("transform",`rotate(${(Math.sin(t*30)*16).toFixed(0)})`);
    st.set(x-70,150,.95,_raRun(t*16),false); pl.set(220,140,_raDepth(140),t<1?_RA_P.stand:_RA_P.hHead,true); }; };
_RA_SCENES.chicken=S=>{ const pl=S.fig(S.kitA); const g=_raEl("g",null,S.actors);
  g.innerHTML=`<path d="M-2 3 q-10 -3 -14 3 q9 2 14 -3Z" fill="#e7ddc7"/><ellipse cx="0" cy="4" rx="15" ry="11" fill="#f6f0e2" stroke="#0b1020" stroke-width="1.5"/>
    <circle cx="11" cy="-6" r="7" fill="#f6f0e2" stroke="#0b1020" stroke-width="1.5"/><path d="M8 -12 q3 -5 6 -1 q3 -4 4 1" fill="#ef4444"/><path d="M17 -6 l7 1 -6 3 Z" fill="#f2a200"/><circle cx="13" cy="-7" r="1.3" fill="#0b1020"/>
    <line x1="-3" y1="14" x2="-3" y2="22" stroke="#f2a200" stroke-width="2"/><line x1="5" y1="14" x2="5" y2="22" stroke="#f2a200" stroke-width="2"/>`;
  return t=>{ const x=_raLerp(-30,320,t/2.8); g.setAttribute("transform",`translate(${x.toFixed(1)},${(128-Math.abs(Math.sin(t*16))*2).toFixed(1)}) scale(.75) rotate(${(Math.sin(t*20)*6).toFixed(0)})`);
    if(t<1.2) pl.set(_raLerp(20,x-28,_raSeg(t,.2,1.2)),150,.95,_raRun(t*16),false);
    else if(t<1.6) pl.set(x-30,150,.95,_RA_P.tackle,false); else pl.set(x-30-(t-1.6)*10,150,.95,_RA_P.faceDn,false); }; };
_RA_SCENES.duck=S=>{ const pl=S.fig(S.kitA); const g=_raEl("g",null,S.actors);
  _raEl("ellipse",{cx:200,cy:136,rx:46,ry:9,fill:"#2a6cc9",opacity:.55},S.actors).parentNode.insertBefore(S.actors.lastChild,g);
  const rip=_raEl("ellipse",{cx:200,cy:136,rx:30,ry:6,fill:"none",stroke:"#7fb3ff","stroke-width":1.6},S.actors);
  g.innerHTML=`<path d="M-20 4 q-10 -6 -18 -2 q9 4 18 2Z" fill="#e6e6e2"/><ellipse cx="0" cy="8" rx="22" ry="13" fill="#f2f2f0" stroke="#0b1020" stroke-width="1.5"/>
    <circle cx="18" cy="-4" r="9" fill="#f2f2f0" stroke="#0b1020" stroke-width="1.5"/><path d="M25 -4 l9 1 -8 4 Z" fill="#f2a200"/><circle cx="20" cy="-6" r="1.4" fill="#0b1020"/>`;
  S.actors.appendChild(g);
  return t=>{ g.setAttribute("transform",`translate(200,${(122-Math.abs(Math.sin(t*4))*2).toFixed(1)}) scale(.6)`); const u=(t%1.6)/1.6; rip.setAttribute("rx",(20+u*30).toFixed(1)); rip.setAttribute("ry",(4+u*5).toFixed(1)); rip.setAttribute("opacity",(0.7*(1-u)).toFixed(2));
    pl.set(120,150,.95,t<1.2?_RA_P.stand:_RA_P.hHead,false); }; };
_RA_SCENES.bird=S=>{ const kp=S.fig(S.kitK), ball=S.ball(); const g=_raEl("g",null,S.front);
  g.innerHTML=`<ellipse cx="0" cy="0" rx="9" ry="6" fill="#cbd5e1" stroke="#0b1020" stroke-width="1"/><circle cx="8" cy="-4" r="4" fill="#cbd5e1" stroke="#0b1020" stroke-width="1"/><path d="M11 -4 l5 -1 -4 3 Z" fill="#f2c200"/><circle cx="8.6" cy="-4.6" r="1" fill="#0b1020"/><path class="w" d="M-4 -1 q-8 -6 -12 1 q7 2 12 -1Z" fill="#94a3b8"/>`;
  const wing=g.querySelector(".w");
  return t=>{ g.setAttribute("transform",`translate(214,${(G_.top-6-Math.abs(Math.sin(t*3))*1.5).toFixed(1)})`); wing.setAttribute("transform",`rotate(${(Math.sin(t*(t>1.6?30:3))*(t>1.6?30:8)).toFixed(0)})`);
    kp.set(214,G_.gy,_raDepth(G_.gy),t<1.4?_RA_P.stand:_RA_P.whistle,true); if(t>1.6){ g.setAttribute("transform",`translate(${(214+(t-1.6)*90).toFixed(1)},${(G_.top-6-(t-1.6)*50).toFixed(1)})`); }
    ball.set(_raLerp(20,180,_raSeg(t,0,2.8)),146,4.4,150,t*500); }; };

/* ---------------- API pública ---------------- */
function relatoAnimSVG(type){ return _RA_SCENES[type]?type:""; }   // compatibilidade: indica se o tipo existe
function showRelatoAnimType(container, type, color, opts){
  opts = opts || {};
  if(!container) return false;
  if(typeof animOn==="function" && !animOn()){ container.hidden=true; container.innerHTML=""; return false; }
  if(!type || !_RA_SCENES[type]){ container.hidden=true; container.innerHTML=""; return false; }
  _raEnsureCSS();
  const run=(container._raRun=(container._raRun||0)+1);
  let frame;
  let SC=null;
  try{ const S=_raScene(container,type,{color, kit:opts.kit, opp:opts.opp, env:opts.env, data:opts.data}); SC=S; const f0=_RA_SCENES[type](S); frame=t=>{ f0(t); if(S.tick)S.tick(t); }; }
  catch(e){ container.hidden=true; container.innerHTML=""; return false; }
  container.hidden=false;
  const dur=(SC&&SC.dur)||2.8; let t0=null;
  const step=ts=>{ if(container._raRun!==run||!container.isConnected)return; if(t0==null)t0=ts; const t=Math.min((ts-t0)/1000,dur);
    try{ frame(t); }catch(e){ return; } if(t<dur)requestAnimationFrame(step); };
  frame(0); requestAnimationFrame(step);
  const hold = opts.hold || Math.round(dur*1000+150);
  if(container._raT) clearTimeout(container._raT);
  container._raT = setTimeout(()=>{ if(container._raRun===run){ container.hidden=true; container.innerHTML=""; } }, hold);
  return true;
}
/* Mostra a animação de um desfecho (kind,branch). Devolve true se mostrou algo. */
function showRelatoAnim(container, kind, branch, color, opts){
  return showRelatoAnimType(container, relatoAnimType(kind, branch), color, opts);
}

/* ---------------- ECRÃ DO GOLO ----------------
   Cartão grande por cima do marcador: o marcador a festejar (várias coreografias),
   bancada aos saltos nas cores do clube, raios de luz e "GOLO!" a saltar letra a letra. */
const _RA_CELEBS=["slide","plane","jump","flip","roar","point"];
function showGoalScene(host, o){
  o=o||{}; if(!host)return false;
  if(typeof animOn==="function" && !animOn())return false;
  _raEnsureCSS();
  let box=host.querySelector(".gscene"); if(box)box.remove();
  box=document.createElement("div"); box.className="gscene"; host.appendChild(box);
  const kit=_raKit(o.kit&&o.kit.c1,o.kit&&o.kit.c2), mate=_raKit(kit.c1,kit.c2), W=360, H=170;
  const c1=kit.c1, glow=_raLum(c1)<0.16?"#f2c200":c1, user=o.user!==false, U="g"+(++_RA_UID);
  const R=_raRng(Math.floor(Math.random()*1e6));
  const E=_raEnv(o.env), small=E.ground==="muro", skipP=E.ground==="grande"?0:(small?.7:.35);
  let crowd=""; (small?[[52,3.2,7.8]]:[[16,2.3,6],[26,2.6,6.6],[37,2.9,7.2],[49,3.2,7.8]]).forEach((rw,i)=>{ crowd+=`<g class="gr">`;
    for(let x=2+R()*4;x<W;x+=rw[2]+R()*2){ if(R()<skipP)continue; const col=R()<.55?kit.c1:(R()<.6?kit.c2:"#e9edf4"), sk=_RA_SKIN[Math.floor(R()*6)], arm=R()<.5;
      crowd+=`<g><circle cx="${x.toFixed(1)}" cy="${rw[0]}" r="${rw[1]}" fill="${col}"/><circle cx="${x.toFixed(1)}" cy="${(rw[0]-rw[1]*1.1).toFixed(1)}" r="${(rw[1]*.62).toFixed(2)}" fill="${sk}"/>${arm?`<line x1="${(x+rw[1]*.8).toFixed(1)}" y1="${rw[0]-1}" x2="${(x+rw[1]*1.6).toFixed(1)}" y2="${(rw[0]-rw[1]*2.4).toFixed(1)}" stroke="${sk}" stroke-width="${(rw[1]*.55).toFixed(2)}" stroke-linecap="round"/>`:""}</g>`; }
    crowd+="</g>"; });
  const scarf=`<g class="scarf">${Array.from({length:12},(_,i)=>`<rect x="${i*30}" y="0" width="15" height="7" fill="${i%2?kit.c1:kit.c2}"/>`).join("")}</g>`;
  const letters="GOLO!".split(""), lx=[178,213,248,283,316];
  box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" xmlns="${_RA_NS}">
    <defs><radialGradient id="gsBg${U}" cx="30%" cy="60%" r="80%"><stop offset="0" stop-color="${_raMix(glow,"#0b1020",.25)}"/><stop offset=".55" stop-color="${_raMix(glow,"#0b1020",.75)}"/><stop offset="1" stop-color="#070b14"/></radialGradient>
      <linearGradient id="gsTxt${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7c2"/><stop offset=".55" stop-color="#f2c200"/><stop offset="1" stop-color="#d97706"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#gsBg${U})"/>
    <g class="rays"></g>
    ${small?`<rect width="${W}" height="64" fill="${E.night?"#0b1428":(E.rain?"#6b7280":"#8cc4ef")}" opacity=".85"/><g transform="scale(1.2,1)" opacity=".9">${_raHills(_raRng(9))}</g>`:`<rect y="0" width="${W}" height="60" fill="#0b1020" opacity=".55"/>`}
    <g class="crowd">${crowd}</g>
    ${small?`<rect y="56" width="${W}" height="9" fill="#d6d3cb"/><rect y="56" width="${W}" height="1.4" fill="#a8a29e"/>`:""}
    <g class="scarfs" transform="translate(0,56)" ${small?'visibility="hidden"':""}>${scarf}</g>
    <rect y="63" width="${W}" height="2" fill="#0b1020"/>
    <rect y="132" width="${W}" height="38" fill="#1d7a3c"/><rect y="132" width="${W}" height="2" fill="#ffffff" opacity=".35"/>
    <g class="spray"></g><g class="figs"></g>
    <g class="txt" font-family="Impact,'Arial Black',Arial,sans-serif" font-weight="900" font-size="46" text-anchor="middle">${letters.map((ch,i)=>`<text class="L" x="${lx[i]}" y="92" fill="url(#gsTxt${U})" stroke="#0b1020" stroke-width="5" paint-order="stroke" opacity="0">${ch}</text>`).join("")}</g>
    <g class="rib" opacity="0"><rect x="160" y="104" width="190" height="24" rx="6" fill="${kit.c1}" stroke="#0b1020" stroke-width="1.4"/>
      <text x="255" y="121" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="13" fill="${_raLum(kit.c1)>0.6?"#0b1020":"#ffffff"}">${String(o.name||"").replace(/[<&>]/g,"")}</text></g>
    <g class="meta" opacity="0" font-family="Arial,sans-serif" font-weight="800" text-anchor="middle"><text x="255" y="148" font-size="12" fill="#e2e8f0">${(o.minute?o.minute+"'  ·  ":"")+String(o.score||"").replace(/[<&>]/g,"")}</text></g>
    <g class="conf"></g>
    <rect class="flash" width="${W}" height="${H}" fill="#fff" opacity="0"/>
  </svg>`;
  const svg=box.querySelector("svg"), q=s=>svg.querySelector(s);
  const rows=[...svg.querySelectorAll(".gr")], Ls=[...svg.querySelectorAll(".L")], rib=q(".rib"), meta=q(".meta"), flash=q(".flash"), scarfs=q(".scarfs"), raysG=q(".rays"), figs=q(".figs"), spray=q(".spray"), confG=q(".conf");
  const rays=Array.from({length:12},()=>_raEl("path",{d:"M0 0 L240 -18 L240 18Z",fill:glow,opacity:.13},raysG));
  const sc=_raFigure(figs,kit), m1=_raFigure(figs,mate), m2=_raFigure(figs,_raKit(kit.c1,kit.c2));
  const cel=o.celeb||_RA_CELEBS[Math.floor(Math.random()*_RA_CELEBS.length)], gy=160, s=1.55;
  const conf=[]; if(user){ const cols=[kit.c1,kit.c2,"#f2c200","#ffffff"]; for(let i=0;i<40;i++)conf.push({e:_raEl("rect",{width:3.4,height:5.6,rx:.8,fill:cols[i%4]},confG),x:R()*W,y:-10-R()*60,vx:(R()-.5)*40,vy:30+R()*40,r:R()*360,vr:(R()-.5)*700}); }
  const sprayP=[]; for(let i=0;i<14;i++)sprayP.push({e:_raEl("circle",{r:1.2+R()*1.6,fill:R()<.5?"#6b4f2a":"#2f9e57",opacity:0},spray),vx:-20-R()*50,vy:-30-R()*50});
  const frame=t=>{
    raysG.setAttribute("transform",`translate(96,120) rotate(${(t*30).toFixed(1)})`); rays.forEach((p,i)=>p.setAttribute("transform",`rotate(${i*30})`));
    rows.forEach((r,i)=>r.setAttribute("transform",`translate(0,${(-Math.abs(Math.sin(t*10+i*.8))*3.2).toFixed(2)})`));
    scarfs.setAttribute("transform",`translate(${(-(t*40)%30).toFixed(1)},${(56-Math.abs(Math.sin(t*8))*2).toFixed(1)})`);
    flash.setAttribute("opacity",(t<.06?t/.06*.6:Math.max(0,.6-(t-.06)*2.2)).toFixed(2));
    Ls.forEach((L,i)=>{ const u=_raSeg(t,.12+i*.07,.32+i*.07), b=u<1?(1-Math.cos(u*Math.PI*2.2)*(1-u))*u:1; L.setAttribute("opacity",u>0?1:0); L.setAttribute("transform",`translate(${lx[i]},92) scale(${(.3+.7*b+ (u>=1?Math.sin(t*8+i)*.03:0)).toFixed(3)}) translate(${-lx[i]},-92)`); });
    rib.setAttribute("opacity",_raSeg(t,.55,.75).toFixed(2)); rib.setAttribute("transform",`translate(${((1-_raOut(_raSeg(t,.55,.8)))*40).toFixed(1)},0)`);
    meta.setAttribute("opacity",_raSeg(t,.8,1).toFixed(2));
    conf.forEach(c=>c.e.setAttribute("transform",`translate(${(c.x+c.vx*t).toFixed(1)},${(c.y+c.vy*t+38*t*t).toFixed(1)}) rotate(${(c.r+c.vr*t).toFixed(0)})`));
    // coreografias do marcador (+ colegas que chegam no fim)
    const hide=f=>f.g.setAttribute("visibility","hidden"), show=f=>f.g.setAttribute("visibility","visible");
    hide(m1); hide(m2);
    if(cel==="slide"){ if(t<.45){ sc.set(_raLerp(-20,40,t/.45),gy,s,_raRun(t*18),false); }
      else { const u=_raOut(_raSeg(t,.45,1.25)); const x=_raLerp(40,108,u); sc.set(x,gy,s,_raMixPose(_RA_P.runA,_RA_P.slide,_raSeg(t,.45,.6)),false);
        sprayP.forEach((p,i)=>{ const v=_raSeg(t,.5,1.4); p.e.setAttribute("opacity",(v>0&&v<1?(1-v)*.9:0).toFixed(2)); p.e.setAttribute("cx",(x-8+p.vx*v).toFixed(1)); p.e.setAttribute("cy",(gy-2+p.vy*v+60*v*v).toFixed(1)); }); }
      if(t>1.5){ show(m1); m1.set(_raLerp(-20,84,_raSeg(t,1.5,2.1)),gy,s*.94,t<2.1?_raRun(t*18):_RA_P.hug,false); } }
    else if(cel==="plane"){ const u=_raSeg(t,0,1.6); sc.set(_raLerp(-10,104,_raOut(u)),gy-Math.abs(Math.sin(t*9))*2,s,_raRun(t*13,"plane","planeB"),false,Math.sin(t*3)*6);
      if(t>1.7){ show(m1); show(m2); m1.set(_raLerp(-30,78,_raSeg(t,1.7,2.2)),gy,s*.94,t<2.2?_raRun(t*18):_RA_P.hug,false); m2.set(_raLerp(-60,58,_raSeg(t,1.8,2.3)),gy,s*.9,t<2.3?_raRun(t*18+1):_RA_P.armsUp,false); } }
    else if(cel==="jump"){ const j=Math.abs(Math.sin(_raSeg(t,.2,2.2)*Math.PI*3))*22; sc.set(96,gy-j,s,j>4?_RA_P.fist:_RA_P.armsUp,false); }
    else if(cel==="flip"){ const u=_raSeg(t,.35,1.15), j=Math.sin(u*Math.PI)*46; sc.set(96,gy-j,s,u>0&&u<1?_RA_P.wall:(t<.35?_RA_P.stand:_RA_P.armsUp),false,u*-360); }
    else if(cel==="point"){ sc.set(_raLerp(10,96,_raOut(_raSeg(t,0,.8))),gy,s,t<.8?_raRun(t*16):_RA_P.card,false); if(sc.P.card)sc.P.card.setAttribute("opacity",0); }
    else { sc.set(96,gy-Math.max(0,Math.sin(_raSeg(t,.2,.6)*Math.PI))*10,s,_raMixPose(_RA_P.stand,_RA_P.kRoar,_raSeg(t,.25,.5)),false); }
  };
  frame(0); requestAnimationFrame(()=>box.classList.add("on"));
  let t0=null; const run=(box._run=1), dur=2.55;
  const step=ts=>{ if(!box.isConnected)return; if(t0==null)t0=ts; const t=Math.min((ts-t0)/1000,dur); frame(t); if(t<dur)requestAnimationFrame(step); else { box.classList.remove("on"); setTimeout(()=>{ try{box.remove();}catch(e){} },320); } };
  requestAnimationFrame(step);
  return true;
}

/* ---------------- ENTRADA EM CAMPO (antes do apito) ----------------
   Árbitros à frente, as duas equipas saem do túnel em fila, alinham e acenam à bancada.
   Tifo nas cores da casa nos jogos grandes. Toca para saltar. */
function showWalkout(host,o){
  o=o||{}; if(!host||(typeof animOn==="function"&&!animOn())){ if(o.onDone)o.onDone(); return false; }
  _raEnsureCSS();
  const W=360,H=200, hk=_raKit(o.home&&o.home.c1,o.home&&o.home.c2), ak=_raKit(o.away&&o.away.c1,o.away&&o.away.c2), E=_raEnv(o.env), R=_raRng(Math.floor(Math.random()*1e6)), U="w"+(++_RA_UID);
  const esc=t=>String(t||"").replace(/[<&>]/g,"");
  const box=document.createElement("div"); box.className="gscene walkout"; box.style.cssText="top:40px;pointer-events:auto;cursor:pointer"; host.appendChild(box);
  const small=E.ground==="muro";
  let crowd=""; (small?[[64,3,7.6]]:[[30,2.2,5.6],[40,2.4,6],[50,2.6,6.4],[60,2.8,6.8]]).forEach(rw=>{ crowd+=`<g class="wcr">`; for(let x=2+R()*4;x<W;x+=rw[2]+R()*2){ if(R()<(small?.6:Math.max(.05,.8-E.crowd)))continue; const away=x>W*.8, c=away?(R()<.7?ak.c1:ak.c2):(R()<.6?hk.c1:(R()<.6?hk.c2:"#e9edf4")), sk=_RA_SKIN[Math.floor(R()*6)];
    crowd+=`<circle cx="${x.toFixed(1)}" cy="${rw[0]}" r="${rw[1]}" fill="${c}"/><circle cx="${x.toFixed(1)}" cy="${(rw[0]-rw[1]*1.05).toFixed(1)}" r="${(rw[1]*.62).toFixed(2)}" fill="${sk}"/>`; } crowd+="</g>"; });
  let tifo=""; if(o.tifo&&!small){ for(let i=0;i<24;i++){ for(let j=0;j<4;j++){ const x=i*15, y=24+j*10; tifo+=`<rect class="tf" data-k="${i+j}" x="${x}" y="${y}" width="14" height="9" fill="${(i+j)%2?hk.c1:hk.c2}" opacity="0"/>`; } } }
  const sky=E.night?"#070d1d":(E.rain?"#6b7280":(E.clima==="nublado"?"#9aa7b8":"#7cc0f0"));
  box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" xmlns="${_RA_NS}">
    <defs><linearGradient id="wsk${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky}"/><stop offset="1" stop-color="${_raMix(sky,"#0b1020",.4)}"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#wsk${U})"/>
    ${small?`<g transform="scale(1.2,1.1)">${_raHills(R)}</g><rect y="66" width="${W}" height="10" fill="#d6d3cb"/>`:`<rect y="18" width="${W}" height="58" fill="${E.night?"#141c2e":"#2a3346"}"/>`}
    <g class="crowd">${crowd}</g><g class="tifo">${tifo}</g>
    <rect y="76" width="${W}" height="10" fill="#0b1324"/>
    <rect y="86" width="${W}" height="114" fill="${E.key==="sand"?"#b0824c":E.key==="mud"?"#45663a":E.key==="relva_gasta"?"#567f3e":"#1f8040"}"/>
    ${[0,1,2,3,4].map(i=>`<rect y="${86+i*24}" width="${W}" height="12" fill="#ffffff" opacity=".04"/>`).join("")}
    <path d="M0 156 L360 156" stroke="#fff" stroke-opacity=".5" stroke-width="1.4"/>
    <g><path d="M8 88 L8 128 Q8 108 30 106 Q52 108 52 128 L52 88Z" fill="#111827" stroke="#0b1020"/><rect x="4" y="82" width="52" height="8" rx="2" fill="#374151"/><path d="M12 128 Q12 112 30 110 Q48 112 48 128Z" fill="#05070c"/></g>
    <g class="actors"></g>
    <g class="chyron" opacity="0"><rect x="60" y="172" width="240" height="22" rx="5" fill="#0b1020" stroke="#334155"/>
      <rect x="60" y="172" width="8" height="22" fill="${hk.c1}"/><rect x="292" y="172" width="8" height="22" fill="${ak.c1}"/>
      <text x="180" y="187" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="10.5" fill="#fff">${esc(o.home&&o.home.short)}  vs  ${esc(o.away&&o.away.short)}${o.label?"  ·  "+esc(o.label):""}</text></g>
    <text x="352" y="14" text-anchor="end" font-family="Arial,sans-serif" font-weight="700" font-size="8" fill="#fff" opacity=".75">toca para saltar ›</text>
  </svg>`;
  const svg=box.querySelector("svg"), act=svg.querySelector(".actors"), rows=[...svg.querySelectorAll(".wcr")], tfs=[...svg.querySelectorAll(".tf")], chy=svg.querySelector(".chyron");
  const refs=[0,1,2].map(()=>_raFigure(act,_RA_REF()));
  const aw=Array.from({length:6},()=>_raFigure(act,_raKit(ak.c1,ak.c2))), hm=Array.from({length:6},()=>_raFigure(act,_raKit(hk.c1,hk.c2)));
  const DUR=3.4; let done=false;
  const finish=()=>{ if(done)return; done=true; box.classList.remove("on"); setTimeout(()=>{ try{box.remove();}catch(e){} },260); if(o.onDone)o.onDone(); };
  box.onclick=finish;
  const frame=t=>{
    rows.forEach((r,i)=>r.setAttribute("transform",`translate(0,${(-Math.abs(Math.sin(t*6+i))*1.6).toFixed(2)})`));
    tfs.forEach(r=>{ const k=+r.dataset.k; r.setAttribute("opacity",(_raSeg(t,.2+k*.03,.5+k*.03)*.92).toFixed(2)); });
    const walk=(f,i,y,s,x0,x1,t0,t1,ph)=>{ const u=_raSeg(t,t0,t1); const x=_raLerp(x0,x1,_raEase(u)); if(t<t0){ f.g.setAttribute("visibility","hidden"); return; } f.g.setAttribute("visibility","visible");
      if(u<1) f.set(x,y,s,_raRun(t*9+ph,"walkA","walkB"),false); else f.set(x,y,s,(Math.floor(t*3+i)%2?_RA_P.fist:_RA_P.stand),false); };
    refs.forEach((f,i)=>walk(f,i,182,1.05,30,140+i*26,.05+i*.08,1.2+i*.08,i));
    aw.forEach((f,i)=>walk(f,i,150,.86,30,110+i*32,.35+i*.12,1.9+i*.12,i+1));
    hm.forEach((f,i)=>walk(f,i,168,.95,30,80+i*36,.25+i*.12,1.8+i*.12,i+2));
    chy.setAttribute("opacity",_raSeg(t,1.6,1.9).toFixed(2));
  };
  frame(0); requestAnimationFrame(()=>box.classList.add("on"));
  let t0=null; const step=ts=>{ if(done||!box.isConnected)return; if(t0==null)t0=ts; const t=(ts-t0)/1000; frame(Math.min(t,DUR)); if(t<DUR)requestAnimationFrame(step); else finish(); };
  requestAnimationFrame(step);
  return true;
}

/* ---------------- FESTA DO TÍTULO / SUBIDA / TAÇA ----------------
   Equipa a festejar nas cores do clube, capitão a levantar a taça (ou a bandeira na subida),
   fogo de artifício e confete. trophySceneBuild devolve {svg, frame(t)}; showTrophyScene anima em loop;
   buildTrophyCard gera o cartão partilhável (1080x1350). */
const _RA_TROPHY_LBL={champ:"CAMPEÕES",promo:"SUBIMOS!",cup:"TAÇA",final:"CAMPEÕES DA HONRA",super:"SUPERTAÇA"};
function _raCup(g,scale){ const c=_raEl("g",null,g);
  c.innerHTML=`<path d="M-9 -26 L9 -26 Q9 -12 0 -9 Q-9 -12 -9 -26Z" fill="#f2c200" stroke="#7c5b00" stroke-width="1"/>
    <path d="M-9 -23 Q-15 -23 -14 -17 Q-13 -13 -7 -13" fill="none" stroke="#f2c200" stroke-width="2.2"/><path d="M9 -23 Q15 -23 14 -17 Q13 -13 7 -13" fill="none" stroke="#f2c200" stroke-width="2.2"/>
    <rect x="-1.8" y="-9" width="3.6" height="5" fill="#d4a800"/><rect x="-6" y="-4" width="12" height="4" rx="1" fill="#f2c200" stroke="#7c5b00" stroke-width=".8"/>
    <ellipse cx="-3" cy="-21" rx="1.6" ry="3" fill="#fff8c4" opacity=".7"/>`; return c; }
function trophySceneBuild(host,o){
  o=o||{}; const W=360,H=240, kit=_raKit(o.kit&&o.kit.c1,o.kit&&o.kit.c2), kind=o.kind||"champ", R=_raRng(o.seed||Math.floor(Math.random()*1e6)), U="t"+(++_RA_UID);
  const gold="#f2c200", cols=[kit.c1,kit.c2,gold,"#ffffff"];
  let crowd=""; [[96,2.4,6.4],[106,2.6,6.9],[117,2.8,7.4]].forEach(rw=>{ crowd+=`<g class="tcr">`; for(let x=2+R()*4;x<W;x+=rw[2]+R()*2){ const c=R()<.6?kit.c1:(R()<.6?kit.c2:"#e9edf4"), sk=_RA_SKIN[Math.floor(R()*6)];
    crowd+=`<circle cx="${x.toFixed(1)}" cy="${rw[0]}" r="${rw[1]}" fill="${c}"/><circle cx="${x.toFixed(1)}" cy="${(rw[0]-rw[1]*1.05).toFixed(1)}" r="${(rw[1]*.62).toFixed(2)}" fill="${sk}"/>${R()<.45?`<line x1="${(x+rw[1]*.7).toFixed(1)}" y1="${rw[0]-1}" x2="${(x+rw[1]*1.4).toFixed(1)}" y2="${(rw[0]-rw[1]*2.4).toFixed(1)}" stroke="${sk}" stroke-width="${(rw[1]*.5).toFixed(2)}" stroke-linecap="round"/>`:""}`; } crowd+="</g>"; });
  host.innerHTML=`<svg viewBox="0 0 ${W} ${H}" xmlns="${_RA_NS}" style="display:block;width:100%;height:auto">
    <defs><linearGradient id="tsk${U}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050914"/><stop offset="1" stop-color="${_raMix(kit.c1,"#0b1020",.7)}"/></linearGradient>
      <radialGradient id="tsp${U}" cx="50%" cy="20%" r="70%"><stop offset="0" stop-color="#fff8d6" stop-opacity=".35"/><stop offset="1" stop-color="#fff8d6" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#tsk${U})"/>
    <g class="fw"></g>
    <rect y="84" width="${W}" height="44" fill="#0b1324"/>
    <g class="crowd">${crowd}</g>
    <rect y="126" width="${W}" height="10" fill="#0b1324"/>
    <g class="banner"><rect x="70" y="64" width="220" height="17" rx="3" fill="${kit.c1}" stroke="#0b1020" stroke-width="1"/><text x="180" y="76.5" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="10.5" letter-spacing="2" fill="${_raLum(kit.c1)>.6?"#0b1020":"#ffffff"}">${_RA_TROPHY_LBL[kind]||"CAMPEÕES"} · ${String(o.season||"").replace(/[<&>]/g,"")}</text></g>
    <rect y="143" width="${W}" height="97" fill="#1d7a3c"/><rect y="143" width="${W}" height="97" fill="url(#tsp${U})"/>
    <ellipse cx="180" cy="215" rx="150" ry="14" fill="#000" opacity=".22"/>
    <g class="team"></g><g class="conf"></g>
    <rect class="flash" width="${W}" height="${H}" fill="#fff" opacity="0"/>
  </svg>`;
  const svg=host.querySelector("svg"), team=svg.querySelector(".team"), fwG=svg.querySelector(".fw"), confG=svg.querySelector(".conf"), crowdRows=[...svg.querySelectorAll(".tcr")], flash=svg.querySelector(".flash");
  const N=7, xs=[66,102,138,180,222,258,294], figs=xs.map((x,i)=>_raFigure(team,i===3?kit:_raKit(kit.c1,kit.c2)));
  const cup=(kind==="promo")?null:_raCup(team);
  let flag=null; if(kind==="promo"){ flag=_raEl("g",null,team); _raEl("line",{x1:0,y1:0,x2:0,y2:-34,stroke:"#e5e7eb","stroke-width":1.6},flag); flag._cloth=_raEl("path",{fill:kit.c1,stroke:"#0b1020","stroke-width":.8},flag); flag._stripe=_raEl("path",{fill:kit.c2},flag); }
  const fws=Array.from({length:7},(_,i)=>{ const g=_raEl("g",null,fwG); const n=16, col=cols[i%cols.length]; const rays=Array.from({length:n},(_,k)=>_raEl("line",{stroke:col,"stroke-width":1.6,"stroke-linecap":"round"},g)); return {g,rays,n,period:1.6+R()*1.2,off:R()*2,x:40+R()*280,y:20+R()*50,r:18+R()*16,col}; });
  const conf=Array.from({length:46},(_,i)=>({e:_raEl("rect",{width:2.6,height:4.4,rx:.6,fill:cols[i%4]},confG),x:R()*W,y:R()*H,v:28+R()*30,sw:R()*6,r:R()*360,vr:(R()-.5)*300}));
  function frame(t){
    crowdRows.forEach((r,i)=>r.setAttribute("transform",`translate(0,${(-Math.abs(Math.sin(t*7+i))*2.4).toFixed(2)})`));
    fws.forEach(f=>{ const ph=((t+f.off)%f.period)/f.period; if(ph<.08){ f.x=40+Math.random()*280; f.y=18+Math.random()*52; }
      const e=_raOut(_raSeg(ph,.08,.7)), op=ph<.08?0:Math.max(0,1-_raSeg(ph,.4,1));
      f.rays.forEach((l,k)=>{ const a=k/f.n*Math.PI*2, r1=f.r*e*.45, r2=f.r*e; l.setAttribute("x1",(f.x+Math.cos(a)*r1).toFixed(1)); l.setAttribute("y1",(f.y+Math.sin(a)*r1+e*4).toFixed(1)); l.setAttribute("x2",(f.x+Math.cos(a)*r2).toFixed(1)); l.setAttribute("y2",(f.y+Math.sin(a)*r2+e*6).toFixed(1)); });
      f.g.setAttribute("opacity",op.toFixed(2)); });
    figs.forEach((f,i)=>{ const ph=t*6+i*1.3, j=i===3?Math.abs(Math.sin(t*3))*6:Math.max(0,Math.sin(ph))*9, pose=i===3?_RA_P.armsUp:(i%2?_RA_P.armsUp:_RA_P.fist);
      f.set(xs[i],212-j,1.15,pose,i>3,0); });
    const cap=figs[3]; const h1=cap.g._hand1||[0,0], h2=cap.g._hand2||[0,0];
    const hx=xs[3]+((h1[0]+h2[0])/2)*1.15, hy=212-Math.abs(Math.sin(t*3))*6+((h1[1]+h2[1])/2)*1.15;
    if(cup){ cup.setAttribute("transform",`translate(${hx.toFixed(1)},${(hy+3).toFixed(1)}) scale(1.25) rotate(${(Math.sin(t*3)*6).toFixed(1)})`); }
    if(flag){ flag.setAttribute("transform",`translate(${hx.toFixed(1)},${(hy+8).toFixed(1)}) rotate(${(Math.sin(t*2.4)*10).toFixed(1)})`);
      const w=Math.sin(t*6)*3; flag._cloth.setAttribute("d",`M0 -34 Q14 ${-36+w} 28 ${-34-w} L28 ${-16-w} Q14 ${-18+w} 0 -16Z`); flag._stripe.setAttribute("d",`M0 -27 Q14 ${-29+w} 28 ${-27-w} L28 ${-23-w} Q14 ${-25+w} 0 -23Z`); }
    conf.forEach(c=>{ const y=(c.y+c.v*t)%(H+10)-5, x=c.x+Math.sin(t*2+c.sw)*6; c.e.setAttribute("transform",`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(c.r+c.vr*t).toFixed(0)})`); });
    flash.setAttribute("opacity",(t<.1?t/.1*.5:Math.max(0,.5-(t-.1)*1.5)).toFixed(2));
  }
  frame(0);
  return {svg, frame};
}
function showTrophyScene(host,o){
  if(!host)return false; _raEnsureCSS();
  const sc=trophySceneBuild(host,o), run=(host._trRun=(host._trRun||0)+1);
  if(typeof animOn==="function"&&!animOn()){ sc.frame(1.3); return true; }
  let t0=null; const step=ts=>{ if(host._trRun!==run||!host.isConnected)return; if(t0==null)t0=ts; sc.frame((ts-t0)/1000); requestAnimationFrame(step); };
  requestAnimationFrame(step); return true;
}
/* cartão partilhável da conquista (1080x1350) com a cena desenhada */
async function buildTrophyCard(o){
  o=o||{}; const S=1080, Hh=1350, cv=document.createElement("canvas"); cv.width=S; cv.height=Hh; const x=cv.getContext("2d");
  const tmp=document.createElement("div"); tmp.style.cssText="position:fixed;left:-9999px;top:0;width:360px"; document.body.appendChild(tmp);
  let img=null; try{ const sc=trophySceneBuild(tmp,Object.assign({seed:42},o)); sc.frame(1.35);
    const xml=new XMLSerializer().serializeToString(sc.svg).replace(/<svg /,'<svg width="1080" height="720" ');
    img=await new Promise(res=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=()=>res(null); im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(xml); });
  }catch(e){} tmp.remove();
  const kit=_raKit(o.kit&&o.kit.c1,o.kit&&o.kit.c2);
  const g=x.createLinearGradient(0,0,0,Hh); g.addColorStop(0,"#050914"); g.addColorStop(1,_raMix(kit.c1,"#05070d",.75)); x.fillStyle=g; x.fillRect(0,0,S,Hh);
  if(img)x.drawImage(img,0,0,S,720);
  const fade=x.createLinearGradient(0,600,0,760); fade.addColorStop(0,"rgba(5,9,20,0)"); fade.addColorStop(1,"rgba(5,9,20,1)"); x.fillStyle=fade; x.fillRect(0,600,S,160);
  x.textAlign="center"; x.fillStyle="#f2c200"; x.font="900 112px Arial Black, Arial"; x.shadowColor="rgba(0,0,0,.6)"; x.shadowBlur=20;
  let t=String(o.title||"CAMPEÕES!").toUpperCase(); let fs=112; while(fs>50&&x.measureText(t).width>980){ fs-=6; x.font="900 "+fs+"px Arial Black, Arial"; } x.fillText(t,S/2,860); x.shadowBlur=0;
  if(o.sub){ x.fillStyle="#e2e8f0"; x.font="700 44px Arial"; x.fillText(String(o.sub),S/2,930); }
  // emblema + nome do clube
  const crest=(o.crest)?await new Promise(res=>{ const im=new Image(); im.crossOrigin="anonymous"; im.onload=()=>res(im); im.onerror=()=>res(null); im.src=o.crest; }):null;
  const cy=1050; x.save(); x.beginPath(); x.arc(S/2-260,cy,62,0,Math.PI*2); x.fillStyle="#fff"; x.fill(); x.clip(); if(crest)x.drawImage(crest,S/2-310,cy-50,100,100); else { x.fillStyle=kit.c1; x.fillRect(S/2-322,cy-62,124,124); } x.restore();
  x.strokeStyle="#f2c200"; x.lineWidth=5; x.beginPath(); x.arc(S/2-260,cy,62,0,Math.PI*2); x.stroke();
  x.textAlign="left"; x.fillStyle="#ffffff"; x.font="800 50px Arial"; let nm=String(o.club||"").toUpperCase(); let f2=50; while(f2>28&&x.measureText(nm).width>560){ f2-=2; x.font="800 "+f2+"px Arial"; } x.fillText(nm,S/2-180,cy+4);
  x.fillStyle="#cbd5e1"; x.font="700 32px Arial"; x.fillText(String(o.detail||""),S/2-180,cy+50);
  x.textAlign="center"; x.fillStyle="#34d399"; x.font="800 44px Arial"; x.fillText("gestorfutebol.pt",S/2,Hh-86);
  x.fillStyle="#cdd8ea"; x.font="600 26px Arial"; x.fillText("Joga grátis com os clubes reais da AF Braga",S/2,Hh-46);
  x.strokeStyle="rgba(242,194,0,.85)"; x.lineWidth=3; x.beginPath(); x.roundRect?x.roundRect(26,26,S-52,Hh-52,30):x.rect(26,26,S-52,Hh-52); x.stroke();
  try{ return cv.toDataURL("image/png"); }catch(e){ return null; }
}

if(typeof module!=="undefined" && module.exports){
  module.exports = { relatoAnimType, relatoFolcloreAnim, relatoAnimSVG, showRelatoAnim, showRelatoAnimType, showGoalScene, trophySceneBuild, showTrophyScene, buildTrophyCard, showWalkout, _raFigure, _raKit, _RA_P };
}
