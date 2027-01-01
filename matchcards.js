"use strict";
/* ============================================================
   GESTOR DE FUTEBOL — matchcards.js
   Cartões partilháveis 1080x1350 (4:5, ideal para o feed do Instagram/Facebook):
   · Cartão de fim de jogo — emblemas, resultado, marcadores, expulsões e Homem do Jogo.
   · 11 da Jornada — equipa da semana da tua divisão (calculada no engine: buildTOTW).
   Reaproveita doShare() / mixHex() / _rrPath() / crestOf() do ui.js.
   ============================================================ */

function _mcLoadImg(src){ return new Promise(r=>{ if(!src)return r(null);
  try{ const im=new Image(); im.crossOrigin="anonymous"; im.onload=()=>r(im); im.onerror=()=>r(null); im.src=src; }catch(e){ r(null); } }); }
function _mcMix(a,b,t){ return (typeof mixHex==="function")?mixHex(a,b,t):a; }
function _mcRR(x,X,Y,W,H,R){ if(typeof _rrPath==="function")_rrPath(x,X,Y,W,H,R); else { x.beginPath(); x.rect(X,Y,W,H); } }
function _mcRGBA(h,a){ h=(h||"#1d4ed8").replace("#",""); if(h.length===3)h=h.split("").map(c=>c+c).join("");
  return "rgba("+parseInt(h.slice(0,2),16)+","+parseInt(h.slice(2,4),16)+","+parseInt(h.slice(4,6),16)+","+a+")"; }
function _mcShort(n,max){ n=n||"?"; max=max||14; if(n.length<=max)return n; const p=n.split(" ").filter(Boolean);
  if(p.length>1){ const s=p[0][0]+". "+p[p.length-1]; if(s.length<=max)return s; return p[p.length-1].slice(0,max); }
  return n.slice(0,max-1)+"."; }
function _mcFit(x,txt,maxW,size,weight){ let s=size; x.font=weight+" "+s+"px Arial";
  while(s>14&&x.measureText(txt).width>maxW){ s-=2; x.font=weight+" "+s+"px Arial"; } return s; }
function _mcSpaced(x,txt,cx,y,sp){            // texto centrado com espaçamento entre letras
  const ch=[...txt], w=ch.reduce((s,c)=>s+x.measureText(c).width,0)+sp*(ch.length-1); let px=cx-w/2; x.textAlign="left";
  ch.forEach(c=>{ x.fillText(c,px,y); px+=x.measureText(c).width+sp; }); x.textAlign="center"; }
function _mcCrestSrc(cl){ return (typeof crestOf==="function")?crestOf(cl):null; }
/* emblema num círculo branco (ou as cores do clube com a sigla, se não houver emblema) */
function _mcCrest(x,img,cl,cx,cy,r,ring,ringW){
  x.save(); x.beginPath(); x.arc(cx,cy,r,0,Math.PI*2); x.closePath(); x.fillStyle="#ffffff"; x.fill(); x.clip();
  if(img){ const S=2*r*0.84, iw=img.naturalWidth||img.width||1, ih=img.naturalHeight||img.height||1, k=Math.min(S/Math.max(iw,ih), Math.min(iw,ih)/Math.max(iw,ih)<0.9?2*r*0.98/Math.hypot(iw,ih):1e9); x.drawImage(img,cx-iw*k/2,cy-ih*k/2,iw*k,ih*k); }      // sem deformar
  else { const c1=(cl&&cl.c1)||"#1d4ed8", c2=(cl&&cl.c2)||"#ffffff", t=(cl&&cl.short)||"";
    x.fillStyle=c1; x.fillRect(cx-r,cy-r,r,2*r); x.fillStyle=c2; x.fillRect(cx,cy-r,r,2*r);
    x.textAlign="center"; x.lineWidth=Math.max(3,r*0.09); x.strokeStyle="#0a0e14"; x.fillStyle="#ffffff";
    x.font="800 "+Math.round(r*0.55)+"px Arial"; x.strokeText(t,cx,cy+r*0.2); x.fillText(t,cx,cy+r*0.2); }
  x.restore();
  x.strokeStyle=ring||"rgba(242,194,0,.9)"; x.lineWidth=ringW||Math.max(3,r*0.07);
  x.beginPath(); x.arc(cx,cy,r,0,Math.PI*2); x.stroke();
}
function _mcFrame(x,S,H){ x.strokeStyle="rgba(242,194,0,.85)"; x.lineWidth=3; _mcRR(x,26,26,S-52,H-52,30); x.stroke(); }
function _mcFooter(x,S,H){
  x.textAlign="center";
  x.fillStyle="#34d399"; x.font="800 40px Arial"; x.fillText("gestorfutebol.pt", S/2, H-82);
  x.fillStyle="#cdd8ea"; x.font="600 25px Arial"; x.fillText("Joga grátis com os clubes reais da AF Braga", S/2, H-44);
}
/* nome do clube em 1 ou 2 linhas, centrado */
function _mcClubName(x,name,cx,y,maxW){
  name=(name||"").toUpperCase(); x.fillStyle="#ffffff"; x.textAlign="center";
  x.font="800 34px Arial";
  if(x.measureText(name).width<=maxW){ x.fillText(name,cx,y); return; }
  const w=name.split(" "); let best=1,bd=1e9;
  for(let i=1;i<w.length;i++){ const a=w.slice(0,i).join(" "), b=w.slice(i).join(" "); const d=Math.abs(x.measureText(a).width-x.measureText(b).width); if(d<bd){bd=d;best=i;} }
  const l1=w.slice(0,best).join(" "), l2=w.slice(best).join(" ");
  const s=Math.min(_mcFit(x,l1,maxW,30,"800"), _mcFit(x,l2,maxW,30,"800"));
  x.font="800 "+s+"px Arial"; x.fillText(l1,cx,y-4); x.fillText(l2,cx,y+s+2);
}

/* ---------- dados do jogo (normalizados) ---------- */
function _mcMinLabel(st,m){ if(st&&typeof liveDispMin==="function"){ try{ return liveDispMin(st,m); }catch(e){} } return ""+m; }
function _mcEvents(home,away,events,st){
  const goals=[], reds=[];
  (events||[]).forEach(e=>{
    if(e.type==="goal"){
      if(e.gtype==="own"){ const oc=e.ogSide==="H"?home:away, p=oc&&oc.squad.find(q=>q.id===e.ogPid);
        goals.push({m:e.m,mm:_mcMinLabel(st,e.m),side:e.side,txt:(p?_mcShort(p.name,15):"?")+" (ag)"}); }
      else { const c=e.side==="H"?home:away, p=c&&c.squad.find(q=>q.id===e.scorer);
        goals.push({m:e.m,mm:_mcMinLabel(st,e.m),side:e.side,txt:(p?_mcShort(p.name,15):"?")+(e.gtype==="penalty"?" (gp)":"")}); } }
    else if(e.type==="red"){ const c=e.side==="H"?home:away, p=c&&c.squad.find(q=>q.id===e.pid);
      reds.push({m:e.m,mm:_mcMinLabel(st,e.m),side:e.side,txt:p?_mcShort(p.name,15):"?"}); }
  });
  goals.sort((a,b)=>a.m-b.m); reds.sort((a,b)=>a.m-b.m);
  return {goals,reds};
}
/* a partir do relatório do jogo ao vivo (showPostMatch) */
function mcInfoFromLive(st,r,motm){
  const home=st.home, away=st.away, ev=_mcEvents(home,away,r.events,st);
  let mo=null;
  if(motm&&motm.p){ mo={p:motm.p,club:motm.club,name:motm.p.name,pos:motm.p.pos,fem:!!motm.p.fem,short:motm.club?motm.club.short:"",g:motm.g||0,
    rt:(motm.side===st.userSide&&motm.p.lastRating!=null)?motm.p.lastRating:null}; }
  return {home,away,hg:r.hg,ag:r.ag,userSide:st.userSide||null,comp:st.compLabel||"",venue:st.venue||"",hadET:!!r.hadET,goals:ev.goals,reds:ev.reds,motm:mo};
}
/* a partir do último jogo do campeonato (serve também para quem usa "Simular") */
function mcInfoFromLast(){
  const L=(typeof G!=="undefined"&&G)?G._lastUserMatch:null;
  if(!L||typeof clubByGid!=="function")return null;
  const home=clubByGid(L.hGid), away=clubByGid(L.aGid); if(!home||!away)return null;
  const ev=_mcEvents(home,away,L.events,null);
  const gc={}; (L.events||[]).forEach(e=>{ if(e.type==="goal"&&e.gtype!=="own"&&e.scorer!=null)gc[e.scorer]=(gc[e.scorer]||0)+1; });
  let best=null,bs=-1;
  [["H",home,L.hl],["A",away,L.al]].forEach(([side,cl,ln])=>{
    const ids=(ln&&ln.length)?ln:cl.squad.filter(p=>gc[p.id]).map(p=>p.id);
    ids.forEach(id=>{ const p=cl.squad.find(q=>q.id===id); if(!p)return;
      const g=gc[id]||0, rate=(side===L.userSide&&p.lastRating!=null)?(p.lastRating-6):0, conc=side==="H"?L.ag:L.hg;
      const gk=((typeof GROUP!=="undefined"&&GROUP[p.pos]==="GK")&&conc===0)?1.5:0;
      const sc=g*2.2+rate+(typeof ability==="function"?ability(p)/25:0)+gk;
      if(sc>bs){ bs=sc; best={p,club:cl,name:p.name,pos:p.pos,fem:!!p.fem,short:cl.short,g,rt:(side===L.userSide&&p.lastRating!=null)?p.lastRating:null}; } }); });
  const comp=(L.dv?L.dv:"")+(L.wk?(L.dv?" · ":"")+"Jornada "+L.wk:"");
  return {home,away,hg:L.hg,ag:L.ag,userSide:L.userSide||null,comp,venue:(typeof estadioOf==="function"?estadioOf(home):""),hadET:!!L.hadET,goals:ev.goals,reds:ev.reds,motm:best};
}

/* ---------- cartão de fim de jogo (1080x1350) ---------- */
async function buildMatchCard(info){
  const S=1080, H=1350, cv=document.createElement("canvas"); cv.width=S; cv.height=H; const x=cv.getContext("2d"); x.lineJoin="round"; x.miterLimit=2;
  const home=info.home, away=info.away;
  const [ih,ia]=await Promise.all([_mcLoadImg(_mcCrestSrc(home)),_mcLoadImg(_mcCrestSrc(away))]);
  // fundo escuro com o brilho das cores de cada clube
  x.fillStyle="#070a10"; x.fillRect(0,0,S,H);
  [[230,home],[850,away]].forEach(([cx,cl])=>{ const g=x.createRadialGradient(cx,470,40,cx,470,620);
    g.addColorStop(0,_mcRGBA(cl.c1,.55)); g.addColorStop(1,_mcRGBA(cl.c1,0)); x.fillStyle=g; x.fillRect(0,0,S,H); });
  const vg=x.createLinearGradient(0,0,0,H); vg.addColorStop(0,"rgba(7,10,16,0)"); vg.addColorStop(.55,"rgba(7,10,16,.35)"); vg.addColorStop(1,"rgba(7,10,16,.95)");
  x.fillStyle=vg; x.fillRect(0,0,S,H);
  _mcFrame(x,S,H);
  x.textAlign="center";
  x.fillStyle="#f2c200"; x.font="800 26px Arial"; _mcSpaced(x,"GESTOR DE FUTEBOL",S/2,92,6);
  if(info.comp){ x.fillStyle="#cdd8ea"; _mcFit(x,info.comp.toUpperCase(),900,28,"700"); x.fillText(info.comp.toUpperCase(),S/2,info.venue?127:140); }
  if(info.venue){ x.fillStyle="#9fb0c8"; _mcFit(x,info.venue,800,24,"700"); x.fillText(info.venue,S/2,158); }
  // palavra do resultado (do ponto de vista do utilizador)
  const us=info.userSide, gf=us==="H"?info.hg:info.ag, ga=us==="H"?info.ag:info.hg;
  let word="RESULTADO FINAL", wc="#eaf1f8";
  if(us){ if(gf>ga){ word=gf-ga>=3?"GOLEADA!":"VITÓRIA!"; wc="#22c55e"; } else if(gf<ga){ word="DERROTA"; wc="#ef4444"; } else { word="EMPATE"; wc="#f5c518"; } }
  x.fillStyle=wc; _mcFit(x,word,900,104,"800"); x.fillText(word,S/2,info.venue?272:255);
  // emblemas + resultado
  _mcCrest(x,ih,home,230,470,115); _mcCrest(x,ia,away,850,470,115);
  const sc=info.hg+" – "+info.ag; x.fillStyle="#ffffff"; x.shadowColor="rgba(0,0,0,.55)"; x.shadowBlur=18;
  _mcFit(x,sc,300,140,"800"); x.fillText(sc,S/2,520); x.shadowBlur=0;
  if(info.hadET){ x.fillStyle="#cdd8ea"; x.font="700 26px Arial"; x.fillText("após prolongamento",S/2,572); }
  _mcClubName(x,home.name,250,650,400); _mcClubName(x,away.name,830,650,400);
  // divisória
  x.strokeStyle="rgba(242,194,0,.45)"; x.lineWidth=2; x.beginPath(); x.moveTo(110,735); x.lineTo(S-110,735); x.stroke();
  // marcadores e expulsões por coluna
  const col=(side,cx)=>{
    const rows=info.goals.filter(g=>g.side===side).map(g=>({t:"g",...g})).concat(info.reds.filter(g=>g.side===side).map(g=>({t:"r",...g})));
    const MAX=5, show=rows.slice(0,rows.length>MAX?MAX-1:MAX); let y=795;
    show.forEach(rw=>{
      const mm=rw.mm+"'", nm=rw.txt; x.font="800 32px Arial"; const w1=x.measureText(mm+"  ").width;
      x.font="700 32px Arial"; let s=32; while(s>20&&(w1+x.measureText(nm).width+(rw.t==="r"?30:0))>400){ s-=2; x.font="700 "+s+"px Arial"; }
      const tot=w1+x.measureText(nm).width+(rw.t==="r"?30:0); let px=cx-tot/2; x.textAlign="left";
      if(rw.t==="r"){ x.fillStyle="#ef4444"; _mcRR(x,px,y-26,18,26,3); x.fill(); px+=30; }
      x.fillStyle=rw.t==="r"?"#fca5a5":"#f2c200"; x.font="800 "+s+"px Arial"; x.fillText(mm,px,y); px+=w1;
      x.fillStyle="#ffffff"; x.font="700 "+s+"px Arial"; x.fillText(nm,px,y); x.textAlign="center"; y+=46; });
    if(rows.length>show.length){ x.fillStyle="#93a2b6"; x.font="700 26px Arial"; x.fillText("+"+(rows.length-show.length)+" …",cx,y); }
  };
  if(!info.goals.length&&!info.reds.length){ x.fillStyle="#93a2b6"; x.font="700 30px Arial"; x.fillText("Sem golos",S/2,800); }
  else { col("H",250); col("A",830); }
  // Homem do Jogo
  if(info.motm){ const m=info.motm;
    const mav=(m.p&&typeof avatarImage==="function")?await avatarImage(m.p,m.club,300):null;
    _mcRR(x,120,1030,S-240,150,24); x.fillStyle="rgba(242,194,0,.10)"; x.fill(); x.strokeStyle="rgba(242,194,0,.8)"; x.lineWidth=3; x.stroke();
    const tx=mav?S/2+70:S/2, tw=mav?600:760;
    if(mav){ x.save(); x.beginPath(); x.arc(212,1105,64,0,Math.PI*2); x.clip(); x.drawImage(mav,148,1041,128,128); x.restore();
      x.strokeStyle="#f2c200"; x.lineWidth=5; x.beginPath(); x.arc(212,1105,64,0,Math.PI*2); x.stroke(); }
    x.fillStyle="#f2c200"; x.font="800 24px Arial"; _mcSpaced(x,m.fem?"★ JOGADORA DO JOGO ★":"★ HOMEM DO JOGO ★",tx,1070,4);
    x.fillStyle="#ffffff"; _mcFit(x,(m.name||"").toUpperCase(),tw,54,"800"); x.fillText((m.name||"").toUpperCase(),tx,1128);
    const det=[m.pos,m.short].concat(m.g?[m.g+" golo"+(m.g>1?"s":"")]:[]).concat(m.rt!=null?["nota "+m.rt]:[]).filter(Boolean).join("  ·  ");
    x.fillStyle="#cdd8ea"; x.font="700 26px Arial"; x.fillText(det,tx,1166);
  }
  _mcFooter(x,S,H);
  try{ return cv.toDataURL("image/png"); }catch(e){ return null; }
}

/* ---------- 11 da Jornada (1080x1350) ---------- */
function hasTOTW(){ try{ const d=myDivObj(); return !!(d&&d.totw&&d.totw.xi&&d.totw.xi.length===11&&d.totw.season===G.season); }catch(e){ return false; } }
async function buildTOTWCard(t){
  const S=1080, H=1350, cv=document.createElement("canvas"); cv.width=S; cv.height=H; const x=cv.getContext("2d"); x.lineJoin="round"; x.miterLimit=2;
  const clubs={}; t.xi.forEach(p=>{ if(!clubs[p.gid])clubs[p.gid]=(typeof clubByGid==="function")?clubByGid(p.gid):null; });
  const imgs={}; await Promise.all(Object.keys(clubs).map(async k=>{ imgs[k]=await _mcLoadImg(_mcCrestSrc(clubs[k])); }));
  const avs={}; if(typeof avatarImage==="function") await Promise.all(t.xi.map(async p=>{ const cl=clubs[p.gid], pl=(cl&&cl.squad&&cl.squad.find(q=>q.id===p.pid))||{name:p.name,pos:p.pos,fem:p.fem}; avs[p.pid]=await avatarImage(pl,cl,200); }));
  // fundo
  const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#0b1a12"); g.addColorStop(1,"#05080c"); x.fillStyle=g; x.fillRect(0,0,S,H);
  _mcFrame(x,S,H);
  x.textAlign="center";
  x.fillStyle="#f2c200"; x.font="800 24px Arial"; _mcSpaced(x,"GESTOR DE FUTEBOL",S/2,90,6);
  const sp=(typeof totwSponsor==="function")?totwSponsor():null;
  if(sp){ const li=await _mcLoadImg(sp.logo), lx=S-122, ly=134;               // patrocinador (canto superior direito)
    x.fillStyle="#cdd8ea"; x.font="700 17px Arial"; x.textAlign="center"; x.fillText("PATROCÍNIO",lx,62);
    if(li){ x.save(); x.beginPath(); x.arc(lx,ly,50,0,Math.PI*2); x.clip(); x.drawImage(li,lx-50,ly-50,100,100); x.restore(); }
    x.strokeStyle="rgba(255,255,255,.85)"; x.lineWidth=3; x.beginPath(); x.arc(lx,ly,50,0,Math.PI*2); x.stroke();
    x.fillStyle="#ffffff"; _mcFit(x,String(sp.nome).toUpperCase(),190,19,"800"); x.fillText(String(sp.nome).toUpperCase(),lx,210); }
  x.fillStyle="#ffffff"; x.font="800 84px Arial"; x.fillText("11 DA JORNADA",S/2,172);
  const sub=((t.div||"")+(t.week?" · JORNADA "+t.week:"")).toUpperCase();
  x.fillStyle="#cdd8ea"; _mcFit(x,sub,900,28,"700"); x.fillText(sub,S/2,218);
  // relvado
  const PX=60, PY=250, PW=S-120, PH=905;
  x.save(); _mcRR(x,PX,PY,PW,PH,22); x.clip();
  for(let i=0;i<10;i++){ x.fillStyle=i%2?"#15803d":"#166534"; x.fillRect(PX,PY+i*PH/10,PW,PH/10+1); }
  const lg=x.createLinearGradient(0,PY,0,PY+PH); lg.addColorStop(0,"rgba(0,0,0,.25)"); lg.addColorStop(.5,"rgba(0,0,0,0)"); lg.addColorStop(1,"rgba(0,0,0,.25)"); x.fillStyle=lg; x.fillRect(PX,PY,PW,PH);
  x.strokeStyle="rgba(255,255,255,.5)"; x.lineWidth=4;
  x.strokeRect(PX+22,PY+22,PW-44,PH-44);
  x.beginPath(); x.moveTo(PX+22,PY+PH/2); x.lineTo(PX+PW-22,PY+PH/2); x.stroke();
  x.beginPath(); x.arc(S/2,PY+PH/2,92,0,Math.PI*2); x.stroke();
  x.strokeRect(S/2-230,PY+22,460,150); x.strokeRect(S/2-110,PY+22,220,58);
  x.strokeRect(S/2-230,PY+PH-172,460,150); x.strokeRect(S/2-110,PY+PH-80,220,58);
  x.restore();
  x.strokeStyle="rgba(242,194,0,.6)"; x.lineWidth=3; _mcRR(x,PX,PY,PW,PH,22); x.stroke();
  // jogadores (4-3-3, ataque para cima)
  const POS={ATT:{y:395,xs:[250,540,830]},MID:{y:625,xs:[250,540,830]},DEF:{y:860,xs:[170,410,670,910]},GK:{y:1035,xs:[540]}};
  t.xi.forEach(p=>{
    const L=POS[p.slot]||POS.MID, cx=L.xs[Math.min(p.ord||0,L.xs.length-1)], cy=L.y, cl=clubs[p.gid], isBest=(p.pid===t.best);
    const av=avs[p.pid];
    if(av){ x.save(); x.beginPath(); x.arc(cx,cy-16,50,0,Math.PI*2); x.clip(); x.drawImage(av,cx-50,cy-66,100,100); x.restore();
      x.strokeStyle=isBest?"#f2c200":"rgba(255,255,255,.9)"; x.lineWidth=isBest?7:4; x.beginPath(); x.arc(cx,cy-16,50,0,Math.PI*2); x.stroke();
      _mcCrest(x,imgs[p.gid],cl,cx+38,cy+20,17,"rgba(255,255,255,.9)",2.5); }
    else _mcCrest(x,imgs[p.gid],cl,cx,cy-16,50,isBest?"#f2c200":"rgba(255,255,255,.9)",isBest?7:4);
    // nota
    const rt=(Math.round(p.rt*10)/10).toFixed(1), bg=p.rt>=8?"#16a34a":p.rt>=7?"#f2c200":"#475569";
    _mcRR(x,cx+24,cy-78,66,40,10); x.fillStyle=bg; x.fill();
    x.fillStyle=p.rt>=7&&p.rt<8?"#0a0e14":"#ffffff"; x.font="800 26px Arial"; x.textAlign="center"; x.fillText(rt,cx+57,cy-49);
    if(isBest){ x.fillStyle="#f2c200"; x.beginPath(); x.arc(cx-56,cy-62,20,0,Math.PI*2); x.fill(); x.fillStyle="#0a0e14"; x.font="800 24px Arial"; x.fillText("★",cx-56,cy-53); }
    // nome + clube
    const nm=_mcShort(p.name,15).toUpperCase();
    x.lineWidth=6; x.strokeStyle="rgba(5,10,8,.85)"; x.fillStyle="#ffffff"; _mcFit(x,nm,215,27,"800");
    x.strokeText(nm,cx,cy+66); x.fillText(nm,cx,cy+66);
    const cs=((cl&&cl.short)||"")+(p.g?"  ·  "+p.g+(p.g>1?" golos":" golo"):"");
    x.font="700 21px Arial"; x.lineWidth=5; x.strokeText(cs,cx,cy+94); x.fillStyle="#d1fae5"; x.fillText(cs,cx,cy+94);
  });
  // jogador da jornada
  const b=t.xi.find(p=>p.pid===t.best);
  if(b){ const cl=clubs[b.gid]; const txt="★  "+(b.fem?"JOGADORA":"JOGADOR")+" DA JORNADA: "+(b.name||"").toUpperCase()+(cl?" ("+cl.short+")":"")+"  ·  "+(Math.round(b.rt*10)/10).toFixed(1);
    x.fillStyle="#f2c200"; _mcFit(x,txt,940,28,"800"); x.fillText(txt,S/2,1205); }
  _mcFooter(x,S,H);
  try{ return cv.toDataURL("image/png"); }catch(e){ return null; }
}

/* ---------- modal genérico de pré-visualização + partilha ---------- */
function _mcModal(title,build,filename,shareText,extraHtml){
  const mo=document.createElement("div"); mo.className="modal";
  mo.innerHTML=`<div class="box" style="text-align:center">
    <div class="muted" style="font-size:11px;letter-spacing:2px;margin-bottom:6px">${title}</div>
    <div id="mcWrap" style="min-height:220px;display:flex;align-items:center;justify-content:center"><div class="muted" style="font-size:13px">A preparar a imagem…</div></div>
    ${extraHtml||""}
    <button class="btn sec small" id="mcShare" style="width:100%;margin-top:10px;display:none">📸 Partilhar</button>
    <button class="btn" id="mcOk" style="margin-top:8px">Fechar</button></div>`;
  document.body.appendChild(mo);
  const fin=()=>{ try{ mo.remove(); }catch(e){} };
  mo.querySelector("#mcOk").onclick=fin; mo.onclick=e=>{ if(e.target===mo)fin(); };
  const fail=()=>{ const w=mo.querySelector("#mcWrap"); if(w)w.innerHTML='<div class="muted" style="font-size:13px">Não foi possível gerar a imagem.</div>'; };
  Promise.resolve().then(build).then(url=>{ const w=mo.querySelector("#mcWrap"); if(!w)return; if(!url)return fail();
    w.innerHTML=`<img src="${url}" alt="" style="width:100%;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.4)">`;
    const bs=mo.querySelector("#mcShare"); bs.style.display="block";
    bs.onclick=()=>{ if(typeof doShare==="function")doShare(url,filename,shareText); };
  }).catch(fail);
}
function openMatchCard(info){
  if(!info){ if(typeof toast==="function")toast("Ainda não há jogo para partilhar."); return; }
  const txt=info.home.short+" "+info.hg+"–"+info.ag+" "+info.away.short+" · Gestor de Futebol · gestorfutebol.pt";
  _mcModal("📸 CARTÃO DO JOGO",()=>buildMatchCard(info),"jogo-gestorfutebol.png",txt);
}
function openLastMatchCard(){ openMatchCard(mcInfoFromLast()); }
function openTOTW(){
  if(!hasTOTW()){ if(typeof toast==="function")toast("O 11 da Jornada aparece depois da próxima jornada."); return; }
  const t=myDivObj().totw, mine=t.xi.filter(p=>p.mine);
  const extra=`<div class="muted" style="font-size:12px;margin-top:8px">${mine.length
    ? "Do teu clube: <b style=\"color:var(--accent)\">"+mine.map(p=>p.name).join(", ")+"</b>"
    : "Nenhum jogador do teu clube esta jornada — ainda vais lá chegar!"}</div>`;
  const sp=(typeof totwSponsor==="function")?totwSponsor():null;
  _mcModal("📋 11 DA JORNADA "+t.week+(sp?" · "+sp.nome.toUpperCase():""),()=>buildTOTWCard(t),"11-da-jornada-gestorfutebol.png","11 da Jornada "+t.week+" · "+(t.div||"")+(sp?" · com "+sp.nome:"")+" · Gestor de Futebol · gestorfutebol.pt",extra);
}

if(typeof module!=="undefined" && module.exports){ module.exports={ buildMatchCard, buildTOTWCard, mcInfoFromLive, mcInfoFromLast, openMatchCard, openLastMatchCard, openTOTW, hasTOTW }; }
