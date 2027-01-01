"use strict";
/* ============================================================
   GESTOR DE FUTEBOL — minipitch.js
   Mini-campo do jogo ao vivo + AMBIENTE DE ESTÁDIO (bancada com
   público nas cores do clube, dia/noite com holofotes). A bola
   segue a posse/ataques e pisca no golo. Piso de st.pitch.key.
   Com opts.teams e opts.slots aparecem os 22 jogadores (ver SIM, em baixo).
   opts = { key, sint (sintético: marcações de futebol 7 a amarelo), night, rain, clima, crowd(0..1), homeC1, homeC2, awayC1, awayC2 }
   Carregado ANTES do ui.js.
   ============================================================ */
function buildMiniPitch(container, opts){
  const NS="http://www.w3.org/2000/svg";
  opts=opts||{}; const key0=opts.key||"relva";
  const homeC1=opts.homeC1||"#2a6cf0", homeC2=opts.homeC2||"#ffffff", awayC1=opts.awayC1||"#e5323b", awayC2=opts.awayC2||"#ffffff";
  const _mpHex=h=>{h=String(h||"#888").replace("#","");if(h.length===3)h=h.split("").map(c=>c+c).join("");return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0);};
  const _mpDist=(a,b)=>{const A=_mpHex(a),B=_mpHex(b);return Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]);}, _mpLum=h=>{const c=_mpHex(h);return (0.299*c[0]+0.587*c[1]+0.114*c[2])/255;};
  container.innerHTML=`<div class="mpwrap"><svg viewBox="0 -28 400 220" class="mpsvg" preserveAspectRatio="xMidYMid meet">
    <defs>
      <linearGradient id="mp_relva" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f8a43"/><stop offset="1" stop-color="#15692f"/></linearGradient>
      <linearGradient id="mp_relva_gasta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7a3a"/><stop offset="1" stop-color="#3c5f2c"/></linearGradient>
      <linearGradient id="mp_mud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5a2e"/><stop offset="1" stop-color="#3a3326"/></linearGradient>
      <linearGradient id="mp_sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79a5b"/><stop offset="1" stop-color="#a97e44"/></linearGradient>
      <radialGradient id="mp_flood" cx="50%" cy="0%" r="75%"><stop offset="0" stop-color="#fffbe0" stop-opacity=".22"/><stop offset="1" stop-color="#fffbe0" stop-opacity="0"/></radialGradient>
    </defs>
    <!-- céu por cima da bancada (o campo fica com a mesma proporção das cenas) -->
    <rect y="-28" width="400" height="29" fill="${opts.night?"#070d1d":(opts.rain?"#6b7280":(opts.clima==="nublado"?"#9aa7b8":"#6fb6ea"))}"/>
    ${opts.night?"":(opts.rain||opts.clima==="nublado"?`<g fill="${opts.rain?"#565f6e":"#dfe5ec"}" opacity=".9"><ellipse cx="70" cy="-20" rx="34" ry="5"/><ellipse cx="190" cy="-17" rx="44" ry="6"/><ellipse cx="320" cy="-21" rx="38" ry="5"/></g>`:`<circle cx="352" cy="-18" r="5.5" fill="#fff3b0"/><g fill="#fff" opacity=".85"><ellipse cx="96" cy="-19" rx="22" ry="4"/><ellipse cx="110" cy="-22" rx="13" ry="4"/></g>`)}
    <path d="M0 -6 Q50 -17 110 -9 T220 -11 T320 -8 T400 -12 V1 H0Z" fill="${opts.night?"#0d1a1c":"#3f6b3a"}"/>
    <g stroke="${opts.night?"#4b5a75":"#64748b"}" stroke-width="1.6"><line x1="60" y1="1" x2="60" y2="-20"/><line x1="200" y1="1" x2="200" y2="-20"/><line x1="340" y1="1" x2="340" y2="-20"/></g>
    <g fill="${opts.night?"#fffbe0":"#cbd5e1"}">${[60,200,340].map(x=>`<rect x="${x-7}" y="-25" width="14" height="5" rx="1"/>`).join("")}</g>
    ${opts.night?`<g fill="#fffbe0" opacity=".16">${[60,200,340].map(x=>`<ellipse cx="${x}" cy="-20" rx="26" ry="14"/>`).join("")}</g>`:""}
    <rect y="-1" width="400" height="2" fill="#334155"/>
    <!-- bancada / sky -->
    <rect id="mpsky" width="400" height="24" fill="#121824"/>
    <g id="mpcrowd"></g>
    <rect id="mpcheer" width="400" height="24" fill="#fff" opacity="0" style="pointer-events:none"></rect>
    <g id="mpfloodtop"></g>
    <rect x="0" y="23.5" width="400" height="2" fill="#0a0e16"/>
    <!-- campo (deslocado 26px para baixo para abrir espaço à bancada) -->
    <g id="mpfield" transform="translate(0,26)">
      <rect id="mpbase" width="400" height="166" fill="url(#mp_relva)"/>
      <g id="mpstripes"></g><g id="mppatch"></g>
      <g id="mpf7" fill="none" stroke="#ffd60a" stroke-opacity=".72" stroke-width="1.3" style="display:none"><rect x="87" y="37" width="226" height="92"/><circle cx="200" cy="83" r="15"/><path d="M87 54 h42 v58 h-42 M313 54 h-42 v58 h42"/></g>
      <g id="mplines" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2">
        <rect x="12" y="10" width="376" height="146" rx="2"/><line x1="200" y1="10" x2="200" y2="156"/>
        <circle cx="200" cy="83" r="25"/><rect x="12" y="48" width="46" height="70"/><rect x="342" y="48" width="46" height="70"/>
        <rect x="12" y="66" width="16" height="34"/><rect x="372" y="66" width="16" height="34"/>
        <path d="M58 63 A25 25 0 0 1 58 103 M342 63 A25 25 0 0 0 342 103 M12 18 A8 8 0 0 0 20 10 M380 10 A8 8 0 0 0 388 18 M388 148 A8 8 0 0 0 380 156 M20 156 A8 8 0 0 0 12 148"/></g>
      <circle cx="43" cy="83" r="1.6" fill="#fff" opacity=".7"/><circle cx="357" cy="83" r="1.6" fill="#fff" opacity=".7"/>
      <circle cx="200" cy="83" r="2" fill="#fff" opacity=".8"/>
      <rect x="8" y="70" width="4" height="26" fill="#fff" opacity=".85"/><rect x="388" y="70" width="4" height="26" fill="#fff" opacity=".85"/>
      <g id="mprain" style="display:none"></g>
      <rect id="mpnight" width="400" height="166" fill="#0a1430" opacity="0" style="pointer-events:none"/>
      <g id="mpfloodglow" style="display:none"></g>
      <g id="mpball"><circle r="5" fill="#fff" stroke="#111" stroke-width="1.3"/><circle r="1.6" fill="#111"/></g>
    </g>
  </svg><div class="mpflash" id="mpflash"></div></div>`;
  const q=s=>container.querySelector(s);
  const base=q("#mpbase"),stripes=q("#mpstripes"),patch=q("#mppatch"),lines=q("#mplines"),rain=q("#mprain"),ball=q("#mpball"),flash=q("#mpflash");
  const sky=q("#mpsky"),crowd=q("#mpcrowd"),floodTop=q("#mpfloodtop"),nightEl=q("#mpnight"),floodGlow=q("#mpfloodglow"),cheerEl=q("#mpcheer");
  function el(t,a){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e;}
  function clr(g){while(g.firstChild)g.removeChild(g.firstChild);}
  function rng(seed){return function(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};}
  function blob(cx,cy,rx,ry,fill,op){patch.appendChild(el("ellipse",{cx,cy,rx,ry,fill,opacity:op}));}

  /* ----- bancada / ambiente ----- */
  function ambience(night, crowdLvl){
    clr(crowd); clr(floodTop); clr(floodGlow);
    crowdLvl=Math.max(0.1,Math.min(0.9,crowdLvl==null?0.4:crowdLvl));
    sky.setAttribute("fill", night?"#0a1020":"#121824");
    const R=rng(29), rows=[4.5,9.5,14.5,19];
    for(let yi=0;yi<rows.length;yi++){ const y=rows[yi];
      for(let x=7;x<=393;x+=6.4){
        if(R()>crowdLvl)continue;
        const awayPocket = x>332;                                  // pequena bolsa visitante à direita
        let col;
        const r=R();
        if(awayPocket){ col = r<0.7?awayC1:"#e9edf4"; }
        else { col = r<0.6?homeC1 : (r<0.78?homeC2 : (r<0.9?"#e9edf4":"#2b3344")); }
        crowd.appendChild(el("rect",{x:x+(R()-0.5)*1.4,y:y+(R()-0.5)*1.2,width:3,height:3,rx:0.8,fill:col,opacity:night?0.72:0.92}));
      }
    }
    // holofotes (noite)
    if(night){
      nightEl.setAttribute("opacity","0.34");
      floodGlow.style.display="";
      [[80,20],[320,20],[120,150],[280,150]].forEach(p=>floodGlow.appendChild(el("ellipse",{cx:p[0],cy:p[1],rx:120,ry:90,fill:"url(#mp_flood)"})));
    } else {
      nightEl.setAttribute("opacity","0"); floodGlow.style.display="none";
    }
  }

  /* ----- piso ----- */
  function setSurface(k){ const key=k||"relva";
    const gid = key==="relva_gasta"?"mp_relva_gasta":(key==="mud"?"mp_mud":(key==="sand"?"mp_sand":"mp_relva"));
    base.setAttribute("fill","url(#"+gid+")");
    clr(stripes);clr(patch);clr(rain);rain.style.display="none";
    lines.setAttribute("stroke","#fff");lines.setAttribute("stroke-opacity",".6");
    if(key==="relva"||key==="relva_gasta"){ for(let i=0;i<4;i++)stripes.appendChild(el("rect",{x:i*100,y:0,width:50,height:166,fill:"#fff",opacity:key==="relva"?0.045:0.03})); }
    const R=rng(13);
    if(key==="relva_gasta"){ [[200,83,40,22],[34,83,24,30],[366,83,24,30]].forEach(z=>{for(let i=0;i<6;i++)blob(z[0]+(R()-.5)*z[2]*1.6,z[1]+(R()-.5)*z[3]*1.6,5+R()*8,4+R()*6,"#7a5a33",.32+R()*.22);}); for(let i=0;i<8;i++)blob(20+R()*360,12+R()*140,4+R()*6,3+R()*4,"#2e4d22",.28); }
    if(key==="mud"){ for(let i=0;i<18;i++)blob(20+R()*360,12+R()*140,7+R()*13,5+R()*9,"#5a4a2c",.42+R()*.28); [[200,83],[34,83],[366,83]].forEach(z=>{for(let i=0;i<6;i++)blob(z[0]+(R()-.5)*60,z[1]+(R()-.5)*44,7+R()*11,5+R()*7,"#3e3320",.5);}); for(let i=0;i<5;i++)blob(30+R()*340,18+R()*128,8+R()*10,4+R()*5,"#243244",.5);
      for(let i=0;i<42;i++){const x=R()*400,y=R()*166;rain.appendChild(el("line",{x1:x,y1:y,x2:x-3,y2:y+9,stroke:"#cfe0ff","stroke-width":1,"stroke-linecap":"round",opacity:.5}));} rain.style.display=""; }
    if(key==="sand"){ for(let i=0;i<22;i++)blob(20+R()*360,12+R()*140,7+R()*15,5+R()*10,R()<.5?"#b98a4e":"#8f6a39",.32+R()*.22); for(let i=0;i<10;i++)blob(20+R()*360,12+R()*140,3+R()*4,2+R()*3,"#5f7a3a",.28); lines.setAttribute("stroke","#f0e6d0");lines.setAttribute("stroke-opacity",".42"); }
  }

  /* ----- bola ----- */
  let anim=true;
  function ballTo(x,y,ms){ ball.style.transition="transform "+(anim?ms:0)+"ms cubic-bezier(.5,.05,.4,1)"; ball.setAttribute("transform","translate("+x+","+y+")"); }
  function toZone(side,ms){ if(SIM){ SIM.possess(side); return; } const R=Math.random; if(side==="H")ballTo(246+R()*112,44+R()*76,ms||650); else if(side==="A")ballTo(42+R()*112,44+R()*76,ms||650); }
  function goal(side){ if(SIM)SIM.goal(side); else ballTo(side==="H"?390:10,83,260); if(anim){flash.classList.remove("show");void flash.offsetWidth;flash.classList.add("show");} if(!SIM)setTimeout(()=>ballTo(200,83,420),1300); }
  function cheer(side, big){ if(!anim||!cheerEl)return;
    cheerEl.setAttribute("fill", side==="A"?awayC1:homeC1);
    const cls=big?"mpcheer-big":"mpcheer-sm";
    cheerEl.classList.remove("mpcheer-big","mpcheer-sm"); void cheerEl.getBoundingClientRect(); cheerEl.classList.add(cls);
    if(big){ crowd.classList.remove("mpcrowd-cheer"); void crowd.getBoundingClientRect(); crowd.classList.add("mpcrowd-cheer"); }
  }
  function tifo(side){ if(!anim)return;
    const c1=(side==="A")?awayC1:homeC1, c2=(side==="A")?"#eef2f7":(homeC2||"#eef2f7");
    const svg=container.querySelector(".mpsvg"); let t=container.querySelector("#mptifo");
    if(!t){ t=el("g",{id:"mptifo"}); svg.insertBefore(t, floodTop); } clr(t);
    const rects=[]; let col=0;
    for(let x=4;x<396;x+=15){ const rc=el("rect",{x,y:2,width:11,height:20,rx:1,fill:(col++%2?c1:c2),opacity:0}); rc.style.transition="opacity .35s"; t.appendChild(rc); rects.push(rc); }
    rects.forEach((rc,i)=>setTimeout(()=>rc.setAttribute("opacity","0.92"), i*22));
    setTimeout(()=>{ rects.forEach(rc=>{rc.style.transition="opacity .6s";rc.setAttribute("opacity","0");}); setTimeout(()=>clr(t),700); }, 2800);
  }
  /* ----- festejo do golo: bonequinhos nas cores do clube ----- */
  const ap=(t,a,p)=>{ const e=el(t,a); p.appendChild(e); return e; };
  const SKINS=["#f3d2b8","#f1c7a5","#e0ac83","#c98e66","#a66d48","#7a4a2e"], HAIRS=["#1b130e","#3b2516","#6b4423","#c9a066","#0e0e0e"];
  function sprite(par,c1,c2,shorts,big){
    const g=ap("g",{},par), sk=SKINS[Math.floor(Math.random()*SKINS.length)], hr=HAIRS[Math.floor(Math.random()*HAIRS.length)], O="#0b1020";
    const sc=big?1.18:1, body=ap("g",{transform:"scale("+sc+")"},g);
    const legL=ap("rect",{x:-2.3,y:-5.2,width:1.9,height:5,rx:.6,fill:c1,stroke:O,"stroke-width":.45},body);
    const legR=ap("rect",{x:.4,y:-5.2,width:1.9,height:5,rx:.6,fill:c1,stroke:O,"stroke-width":.45},body);
    ap("rect",{x:-2.7,y:-7.4,width:5.4,height:2.8,rx:.7,fill:shorts,stroke:O,"stroke-width":.45},body);
    const armL=ap("line",{x1:-2.6,y1:-11,x2:-4.9,y2:-7.4,stroke:c1,"stroke-width":1.5,"stroke-linecap":"round"},body);
    const armR=ap("line",{x1:2.6,y1:-11,x2:4.9,y2:-7.4,stroke:c1,"stroke-width":1.5,"stroke-linecap":"round"},body);
    ap("rect",{x:-2.9,y:-12.4,width:5.8,height:5.4,rx:1.3,fill:c1,stroke:O,"stroke-width":.5},body);
    ap("rect",{x:-.45,y:-12.2,width:.9,height:5,fill:c2,opacity:.9},body);
    ap("circle",{cx:0,cy:-14.6,r:2.35,fill:sk,stroke:O,"stroke-width":.45},body);
    ap("path",{d:"M-2.35 -14.9 A2.35 2.35 0 0 1 2.35 -14.9 L1.6 -15.6 L-1.6 -15.6Z",fill:hr},body);
    return {g,body,legL,legR,armL,armR,
      pose(x,y,o){ o=o||{}; g.setAttribute("transform","translate("+x.toFixed(1)+","+y.toFixed(1)+") rotate("+(o.rot||0).toFixed(1)+")");
        const ph=o.run?Math.sin(o.run):0; legL.setAttribute("y",(-5.2-Math.max(0,ph)*1.4).toFixed(2)); legR.setAttribute("y",(-5.2-Math.max(0,-ph)*1.4).toFixed(2));
        legL.setAttribute("height",o.kneel?2.2:5); legR.setAttribute("height",o.kneel?2.2:5);
        const up=o.arms||0;   // 0 = em baixo · 1 = no ar · 2 = abertos (avião)
        if(up===1){ armL.setAttribute("x2",-4.4); armL.setAttribute("y2",-15.8); armR.setAttribute("x2",4.4); armR.setAttribute("y2",-15.8); }
        else if(up===2){ armL.setAttribute("x2",-6.6); armL.setAttribute("y2",-11.4); armR.setAttribute("x2",6.6); armR.setAttribute("y2",-11.4); }
        else { armL.setAttribute("x2",(-4.9+ph*.8).toFixed(2)); armL.setAttribute("y2",-7.4); armR.setAttribute("x2",(4.9-ph*.8).toFixed(2)); armR.setAttribute("y2",-7.4); } }};
  }
  let celebRun=0;
  function celebrate(side,forced){ if(!anim)return;
    const field=container.querySelector("#mpfield"); let g=container.querySelector("#mpceleb");
    if(!g){ g=el("g",{id:"mpceleb"}); field.insertBefore(g, ball); } clr(g); g.style.transition=""; g.style.opacity="1";
    const c1=(side==="A")?awayC1:homeC1, c2=(side==="A")?awayC2:homeC2;
    let shorts=c2; if(_mpDist(c1,c2)<70) shorts=_mpLum(c1)>0.55?"#151a22":"#f3f5f8";
    const dir=(side==="H")?1:-1, gx=(side==="H")?340:60, cornerX=(side==="H")?384:16, cornerY=Math.random()<.5?14:152;
    const routine=forced||["slide","run","huddle","plane"][Math.floor(Math.random()*4)];
    const spray=[]; if(routine==="slide")for(let i=0;i<8;i++)spray.push(ap("circle",{r:.8+Math.random(),fill:Math.random()<.5?"#2f9e57":"#6b4f2a",opacity:0},g));
    const scorer=sprite(g,c1,c2,shorts,true), mates=[0,1,2,3].map(()=>sprite(g,c1,c2,shorts,false));
    const start=mates.map((m,i)=>[gx-dir*(30+i*14),40+i*28]), s0=[gx-dir*6,86];
    const run=++celebRun, DUR=2.3; let t0=null;
    const end=routine==="slide"?[gx+dir*30,cornerY<83?60:108]:routine==="huddle"?[gx-dir*10,86]:[cornerX-dir*14,cornerY+(cornerY<83?10:-6)];
    function frame(t){
      const u=Math.min(1,t/1.1), e=1-Math.pow(1-u,3);
      if(routine==="slide"){
        const sx=s0[0]+(end[0]-s0[0])*e, sy=s0[1]+(end[1]-s0[1])*e, kneel=t>.55;
        scorer.pose(sx,sy,{run:kneel?0:t*22,kneel,arms:kneel?1:0,rot:kneel?-dir*10:0});
        spray.forEach((p,i)=>{ const v=Math.max(0,Math.min(1,(t-.55-i*.03)/.6)); p.setAttribute("opacity",v>0&&v<1?(1-v)*.9:0); p.setAttribute("cx",(sx-dir*(4+v*14)+(i%3-1)*2).toFixed(1)); p.setAttribute("cy",(sy-1-Math.sin(v*Math.PI)*(4+i%4)).toFixed(1)); });
      } else if(routine==="huddle"){ const j=t>1?Math.abs(Math.sin(t*9))*3:0; scorer.pose(s0[0],s0[1]-j,{arms:1});
      } else { const sx=s0[0]+(end[0]-s0[0])*e, sy=s0[1]+(end[1]-s0[1])*e; scorer.pose(sx,sy,{run:u<1?t*22:0,arms:routine==="plane"?2:(u<1?0:1)}); }
      mates.forEach((m,i)=>{ const v=Math.max(0,Math.min(1,(t-.35-i*.12)/1.05)), ev=1-Math.pow(1-v,2);
        const tx=(routine==="huddle"?s0[0]+Math.cos(i*1.57)*6:(routine==="slide"?end[0]-dir*(6+i*4):end[0]-dir*(8+i*7))), ty=(routine==="huddle"?s0[1]+Math.sin(i*1.57)*5:(routine==="slide"?end[1]+(i-1.5)*6:end[1]+(i-1.5)*5));
        const x=start[i][0]+(tx-start[i][0])*ev, y=start[i][1]+(ty-start[i][1])*ev;
        m.pose(x,y-(v>=1?Math.abs(Math.sin(t*9+i))*2:0),{run:v<1?t*22+i:0,arms:v>=1?1:0}); });
    }
    frame(0);
    const step=ts=>{ if(celebRun!==run||!container.isConnected)return; if(t0==null)t0=ts; const t=(ts-t0)/1000;
      if(t<DUR){ frame(t); requestAnimationFrame(step); } else { g.style.transition="opacity .5s"; g.style.opacity="0"; setTimeout(()=>{ if(celebRun===run)clr(g); },520); } };
    requestAnimationFrame(step);
  }
  function reset(){ if(SIM)SIM.kickoff("H"); else ballTo(200,83,300); }

  /* ----- jogadores: 22 pontos nas cores dos clubes, que se mexem com a bola -----
     opts.teams() → {H:{form,ids},A:{form,ids}} (lido de segundo a segundo: expulsões, trocas e tática refletem-se sozinhas)
     opts.kitH / opts.kitA → equipamentos do jogo (com riscas, metades…) · opts.slots(form) → posições da tática · opts.covered() → há uma cena por cima (não vale a pena mexer) */
  const SIM=(typeof opts.teams==="function"&&typeof opts.slots==="function")?(function(){
    const gP=el("g",{id:"mpplayers"}), fieldG=q("#mpfield"); fieldG.insertBefore(gP,ball);
    const bc=ball.querySelectorAll("circle"); bc[0].setAttribute("r",3.7); bc[0].setAttribute("stroke-width",1.1); bc[1].setAttribute("r",1.2); ball.style.transition="none";
    const GRASS=(key0==="sand")?"#b98a50":"#1b7a3a", clamp01=v=>v<0?0:v>1?1:v, rnd=(a,b)=>a+Math.random()*(b-a);
    const vis=(a,b)=>_mpDist(a,GRASS)<95&&_mpDist(b,GRASS)>=95?[b,a]:[a,b];      // camisola da cor do relvado: troca o centro com o aro, para se ver
    const KH=opts.kitH||{c1:homeC1,c2:homeC2}, KA=opts.kitA||{c1:awayC1,c2:awayC2};
    let [hm,hm2]=vis(KH.c1,KH.c2), [aw,aw2]=vis(KA.c1,KA.c2); if(_mpDist(aw,hm)<95){ if(_mpDist(aw2,hm)>=95&&_mpDist(aw2,GRASS)>=95){ const z=aw; aw=aw2; aw2=z; } else { aw2=aw; aw=_mpLum(hm)>.5?"#111827":"#f8fafc"; } }      // equipamentos parecidos: o visitante troca
    const ringOf=(c1,c2)=>_mpDist(c1,GRASS)<70?"#ffffff":(_mpDist(c1,c2)<70?(_mpLum(c1)>.55?"#111827":"#ffffff"):c2);
    const gkCol=["#facc15","#f472b6","#22d3ee","#fb923c","#a3e635"].filter(c=>_mpDist(c,hm)>110&&_mpDist(c,aw)>110), gkH=gkCol[0]||"#facc15", gkA=gkCol[1]||gkCol[0]||"#f472b6";
    const SD={H:{dir:1,c1:hm,c2:hm2,t:KH.t,ring:ringOf(hm,hm2),gk:gkH,pl:[],form:""},A:{dir:-1,c1:aw,c2:aw2,t:KA.t,ring:ringOf(aw,aw2),gk:gkA,pl:[],form:""}};
    const X=(s,d)=>s==="H"?12+376*d:388-376*d, prog=(s,x)=>s==="H"?(x-12)/376:(388-x)/376, other=s=>s==="H"?"A":"H";
    const B={x:200,y:83,own:null,fly:null}; let poss="H", mode="kick", kick="H", hold=0, side=null, spot=null, lastFlip=0, wantFlip=null, T=0, spd=1;
    function dot(s,k){ const S=SD[s], g=el("g",{}); g.appendChild(el("ellipse",{cx:.6,cy:3.6,rx:4,ry:1.7,fill:"#000",opacity:.28}));
      g.appendChild(el("circle",{r:4.5,fill:k===0?S.gk:S.c1,stroke:k===0?"#111827":S.ring,"stroke-width":1.3}));
      const PT={riscas:"M0 -4 V4",risquinhas:"M-1.7 -3.5 V3.5 M1.7 -3.5 V3.5",aros:"M-4 0 H4",banda:"M-4 -.8 H4",faixa:"M-2.9 -2.9 L2.9 2.9"}, HF={metades:"M0 -3.9 A3.9 3.9 0 0 1 0 3.9Z",quartos:"M0 0 V-3.9 A3.9 3.9 0 0 1 3.9 0Z M0 0 V3.9 A3.9 3.9 0 0 1 -3.9 0Z"};      // o padrão da camisola, em miniatura
      if(k!==0&&PT[S.t])g.appendChild(el("path",{d:PT[S.t],stroke:S.c2,"stroke-width":S.t==="risquinhas"?1:2.4,fill:"none"})); else if(k!==0&&HF[S.t])g.appendChild(el("path",{d:HF[S.t],fill:S.c2}));
      gP.appendChild(g); return g; }
    const refG=el("g",{}); refG.appendChild(el("circle",{r:3.1,fill:"#0b0f17",stroke:"#facc15","stroke-width":.9})); gP.appendChild(refG); const ref={x:200,y:60};
    function slotOf(s,p){ const L=opts.slots(SD[s].form)||[]; return L[p.k]||{x:50,y:50}; }
    function sync(snap){ const t=opts.teams(); ["H","A"].forEach(s=>{ const S=SD[s], n=t[s]; S.form=n.form; const ids=n.ids, gone=S.pl.filter(p=>!p.out&&ids.indexOf(p.id)<0), free=gone.map(p=>p.k);
        gone.forEach(p=>{ p.out=true; if(B.own===p)B.own=null; });                                   // expulso, lesionado ou substituído: sai pela linha lateral
        ids.forEach((id,i)=>{ let p=S.pl.find(x=>x.id===id&&!x.out); if(!p){ const k=ids.length===11?i:(free.length?free.shift():i); p={id,s,k,x:200+S.dir*-20,y:164,ph:Math.random()*6.28,g:dot(s,k)}; S.pl.push(p); } if(ids.length===11)p.k=i; }); });
      if(snap)all().forEach(p=>{ const q2=target(p); p.x=q2[0]; p.y=q2[1]; }); }
    const all=()=>SD.H.pl.concat(SD.A.pl), act=s=>SD[s].pl.filter(p=>!p.out);
    /* onde cada um quer estar: a tática, empurrada pela bola e por quem a tem */
    function target(p){ if(p.out)return [p.x,172];
      const s=p.s, sl=slotOf(s,p), d=(90-sl.y)/75, ac=s==="H"?sl.x/100:1-sl.x/100;
      if(mode==="kick"){ const c=act(kick); if(c.length&&p===c[c.length-1])return [200-SD[s].dir*4,83]; return [X(s,p.k===0?.03:Math.min(.455,.1+d*.38)),10+146*ac]; }
      const b=clamp01(prog(s,B.x)), has=poss===s;
      if(p.k===0)return [X(s,.025+.06*b),83+(B.y-83)*.28];
      if(mode==="pen"&&spot){ const att=s===side; if(att&&p===spot.taker)return [spot.x-SD[s].dir*(hold>0?15:5),83];
        const e=side==="H"?326:74, lo=(p.k*2+(att?0:1))%20; if(d>.3||!att&&d>.15)return [e-(side==="H"?1:-1)*(4+(p.k%3)*9),20+lo*6.6]; }
      if(mode==="fk"&&spot){ const att=s===side; if(att&&p===spot.taker)return [spot.x-SD[s].dir*(hold>0?15:5),spot.y+2];
        if(!att&&p.k>=5&&p.k<=8)return [spot.x+SD[side].dir*26,spot.y+(83-spot.y)*.34+(p.k-6.5)*9.6];      // barreira
        if(att&&d>.55)return [X(s,.895+(p.k%3)*.02),48+(p.k%5)*18]; if(!att)return [X(side,.925+(p.k%2)*.025),40+(p.k%6)*17]; }
      let dd=.055+d*.56+b*.42-(has?0:.05), y=ac; if(mode==="attack"&&has)dd+=.07*d; if(!has)y=.5+(ac-.5)*.84;
      dd=Math.max(.07,Math.min(has?.93:.86,dd));
      return [X(s,dd)+Math.sin(T*.9+p.ph)*5,10+146*y+(B.y-83)*(has?.16:.3)+Math.cos(T*.75+p.ph*1.7)*4]; }
    function near(s,x,y,skip){ let b=null,m=1e9; act(s).forEach(p=>{ if(p===skip||p.k===0)return; const d=Math.hypot(p.x-x,p.y-y); if(d<m){m=d;b=p;} }); return b; }
    function passTo(p,v){ if(!p)return; const d=Math.hypot(p.x-B.x,p.y-B.y); B.own=null; B.fly={to:p,t:0,d:Math.max(.22,d/(v||230)),x:B.x,y:B.y}; }
    function choose(c){ const s=c.s, L=act(s).filter(p=>p!==c&&p.k!==0), fwd=mode==="attack"?2.6:1; let best=null,bs=-1e9;
      L.forEach(p=>{ const d=Math.hypot(p.x-c.x,p.y-c.y), pr=prog(s,p.x)-prog(s,c.x); const n=near(other(s),p.x,p.y), fr=n?Math.min(26,Math.hypot(n.x-p.x,n.y-p.y)):26; const sc=pr*95*fwd+fr*1.1-Math.abs(d-62)*.35+rnd(0,46); if(sc>bs){bs=sc;best=p;} }); return best; }
    function flip(s){ if(poss===s)return; poss=s; lastFlip=T; const n=near(s,B.x,B.y); if(n){ B.own=null; passTo(n,190); } hold=rnd(.35,.8); }
    function kickoff(s){ mode="kick"; kick=s; poss=s; side=null; spot=null; B.own=null; B.fly=null; B.x=200; B.y=83; hold=.9; }
    function phase(kind,s){ if(!kind){ if(mode!=="kick"){ mode="play"; spot=null; } return; }
      if(s)poss=side=s; B.fly=null;
      if(kind==="penalty"||kind==="freekick"){ mode=kind==="penalty"?"pen":"fk"; const c=act(s); spot=kind==="penalty"?{x:s==="H"?357:43,y:83}:{x:X(s,.77),y:Math.random()<.5?56:110}; spot.taker=c[c.length-1]; B.own=null; passSpot(); hold=99; }
      else if(kind==="stop"){ mode="stop"; }
      else { mode="attack"; if(!B.own||B.own.s!==s)passTo(near(s,B.x,B.y),210); hold=.5; } }
    function passSpot(){ B.fly={to:{x:spot.x,y:spot.y,spot:true},t:0,d:.5,x:B.x,y:B.y}; }
    function goalKick(s){ mode="play"; side=null; spot=null; poss=s; const k=act(s).find(p=>p.k===0)||act(s)[0]; B.fly=null; if(k){ B.own=k; B.x=k.x; B.y=k.y; } hold=.9; }
    function step(dt){ T+=dt;
      if(wantFlip&&wantFlip!==poss&&mode==="play"&&T-lastFlip>1.1){ flip(wantFlip); } 
      // bola
      if(B.fly){ const f=B.fly; f.t+=dt; const u=Math.min(1,f.t/f.d), e=1-Math.pow(1-u,1.7); B.x=f.x+(f.to.x-f.x)*e; B.y=f.y+(f.to.y-f.y)*e; if(u>=1){ B.fly=null; if(!f.to.spot){ if(f.to.out)B.own=near(poss,B.x,B.y); else B.own=f.to; hold=rnd(.45,1.15); } } }
      else if(mode==="kick"){ B.x=200; B.y=83; hold-=dt; if(hold<=0&&started){ mode="play"; const c=act(kick); B.own=c[c.length-1]||null; if(B.own)passTo(near(kick,160*(kick==="H"?1:0)+240*(kick==="H"?0:1),83,B.own)); } }
      else if(B.own&&!B.own.out){ const c=B.own, D=SD[c.s].dir; const tx=c.x+D*5.2, ty=c.y+1; B.x+=(tx-B.x)*Math.min(1,dt*14); B.y+=(ty-B.y)*Math.min(1,dt*14);
        if(mode!=="stop"){ hold-=dt; if(hold<=0&&mode==="play"&&prog(c.s,c.x)>.84&&Math.random()<.45)flip(other(c.s)); else if(hold<=0){ const n=choose(c); if(n)passTo(n,c.k===0?260:230); hold=rnd(.45,1.15); } } }
      else if(mode==="play"||mode==="attack"){ const n=near(poss,B.x,B.y); if(n)passTo(n,170); }
      // quem pressiona: os dois mais perto da bola
      const ds=other(poss), pr=(mode==="play"||mode==="attack")?act(ds).filter(p=>p.k!==0).sort((a,b)=>Math.hypot(a.x-B.x,a.y-B.y)-Math.hypot(b.x-B.x,b.y-B.y)).slice(0,2):[];
      const L=all(), slow=mode==="stop";
      L.forEach(p=>{ let t=target(p), v=46; const i=pr.indexOf(p);
        if(B.own===p&&mode!=="kick"&&p.k!==0){ const D=SD[p.s].dir, far=prog(p.s,p.x); t=[p.x+D*(far<.82?24:0)+Math.sin(T*2+p.ph)*4,p.y+(far>.75?(83-p.y)*.25:Math.sin(T*1.3+p.ph)*9)]; v=40; }
        else if(B.fly&&B.fly.to===p){ v=52; }
        else if(i===0){ t=[B.x+SD[ds].dir*-7,B.y]; v=58; } else if(i===1){ t=[(t[0]+B.x)/2+SD[ds].dir*-9,(t[1]+B.y)/2]; v=50; }
        if(slow&&!p.out){ const d=Math.hypot(p.x-B.x,p.y-B.y); t=d<70?[p.x+(B.x-p.x)*.35,p.y+(B.y-p.y)*.35]:[p.x,p.y]; v=16; }
        if(mode==="pen"||mode==="fk"||mode==="kick")v=92;
        let dx=t[0]-p.x, dy=t[1]-p.y; L.forEach(o=>{ if(o===p||o.out)return; const ex=p.x-o.x, ey=p.y-o.y, d=Math.hypot(ex,ey); if(d<9.5&&d>.01){ dx+=ex/d*(9.5-d)*2.4; dy+=ey/d*(9.5-d)*2.4; } });
        const d=Math.hypot(dx,dy), m=Math.min(d*Math.min(1,dt*3.2),v*dt); if(d>.05){ p.x+=dx/d*m; p.y+=dy/d*m; }
        if(p.out){ p.op=(p.op==null?1:p.op)-dt*(p.y>158?1.6:.12); } else { p.x=Math.max(9,Math.min(391,p.x)); p.y=Math.max(8,Math.min(158,p.y)); } });
      ["H","A"].forEach(s=>{ SD[s].pl=SD[s].pl.filter(p=>{ if(p.out&&p.op<=0){ p.g.remove(); return false; } return true; }); });
      const rx=B.x-22*(poss==="H"?1:-1), ry=B.y+(B.y>83?-26:26); ref.x+=(rx-ref.x)*Math.min(1,dt*1.3); ref.y+=(ry-ref.y)*Math.min(1,dt*1.3); }
    function draw(){ all().forEach(p=>{ p.g.setAttribute("transform","translate("+p.x.toFixed(1)+","+p.y.toFixed(1)+")"); if(p.out)p.g.setAttribute("opacity",Math.max(0,p.op==null?1:p.op).toFixed(2)); });
      refG.setAttribute("transform","translate("+ref.x.toFixed(1)+","+ref.y.toFixed(1)+")"); ball.setAttribute("transform","translate("+B.x.toFixed(1)+","+B.y.toFixed(1)+")"); }
    let started=false, last=0, lastSync=0, was=false;
    function loop(ts){ if(!container.isConnected)return; requestAnimationFrame(loop); if(ts-last<30)return; const dt=Math.min(.08,(ts-last)/1000); last=ts;
      const cov=!!(opts.covered&&opts.covered()); if(ts-lastSync>900){ lastSync=ts; sync(false); }
      if(cov){ was=true; return; } if(was){ was=false; if(mode==="kick")all().forEach(p=>{ if(!p.out){ const q2=target(p); p.x=q2[0]; p.y=q2[1]; } }); }      // volta da cena já arrumado
      const k=spd>=3?1.5:spd===2?1.25:1; step(dt*k); draw(); }
    kickoff("H"); sync(true); draw(); requestAnimationFrame(ts=>{ last=ts; lastSync=ts; loop(ts+31); });
    return {possess:s=>{ wantFlip=s; }, phase, kickoff, goalKick, start:()=>{ started=true; }, setSpeed:v=>{ spd=v; }, stop:()=>{ mode="stop"; },
      goal:s=>{ const gx=s==="H"?389:11; mode="stop"; B.own=null; B.fly={to:{x:gx,y:83,spot:true},t:0,d:.26,x:B.x,y:B.y}; setTimeout(()=>kickoff(other(s)),1300); }, _s:()=>({B,SD,mode,poss})};
  })():null;

  if(opts.sint)q("#mpf7").style.display="";      // campo de futebol 7 centrado no círculo central, na mesma direção
  ambience(!!opts.night, opts.crowd); setSurface(key0);
  if(opts.rain&&!rain.firstChild){ const R=rng(7); for(let i=0;i<42;i++){ const x=R()*400,y=R()*166; rain.appendChild(el("line",{x1:x,y1:y,x2:x-3,y2:y+9,stroke:"#cfe0ff","stroke-width":1,"stroke-linecap":"round",opacity:.5})); } rain.style.display=""; }      // chuva em qualquer piso
  if(!SIM)ballTo(200,83,0);
  return {sim:SIM, setSurface, toZone, goal, reset, ambience, cheer, tifo, celebrate, setAnim:v=>{anim=v;}};
}
if(typeof module!=="undefined"&&module.exports)module.exports={buildMiniPitch};
