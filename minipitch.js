"use strict";
/* ============================================================
   GESTOR DE FUTEBOL — minipitch.js
   Mini-campo do jogo ao vivo + AMBIENTE DE ESTÁDIO (bancada com
   público nas cores do clube, dia/noite com holofotes). A bola
   segue a posse/ataques e pisca no golo. Piso de st.pitch.key.
   opts = { key, sint (sintético: marcações de futebol 7 a amarelo), night, crowd(0..1), homeC1, homeC2, awayC1, awayC2 }
   Carregado ANTES do ui.js.
   ============================================================ */
function buildMiniPitch(container, opts){
  const NS="http://www.w3.org/2000/svg";
  opts=opts||{}; const key0=opts.key||"relva";
  const homeC1=opts.homeC1||"#2a6cf0", homeC2=opts.homeC2||"#ffffff", awayC1=opts.awayC1||"#e5323b", awayC2=opts.awayC2||"#ffffff";
  const _mpHex=h=>{h=String(h||"#888").replace("#","");if(h.length===3)h=h.split("").map(c=>c+c).join("");return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0);};
  const _mpDist=(a,b)=>{const A=_mpHex(a),B=_mpHex(b);return Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]);}, _mpLum=h=>{const c=_mpHex(h);return (0.299*c[0]+0.587*c[1]+0.114*c[2])/255;};
  container.innerHTML=`<div class="mpwrap"><svg viewBox="0 0 400 192" class="mpsvg" preserveAspectRatio="xMidYMid meet">
    <defs>
      <linearGradient id="mp_relva" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f8a43"/><stop offset="1" stop-color="#15692f"/></linearGradient>
      <linearGradient id="mp_relva_gasta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7a3a"/><stop offset="1" stop-color="#3c5f2c"/></linearGradient>
      <linearGradient id="mp_mud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5a2e"/><stop offset="1" stop-color="#3a3326"/></linearGradient>
      <linearGradient id="mp_sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79a5b"/><stop offset="1" stop-color="#a97e44"/></linearGradient>
      <radialGradient id="mp_flood" cx="50%" cy="0%" r="75%"><stop offset="0" stop-color="#fffbe0" stop-opacity=".22"/><stop offset="1" stop-color="#fffbe0" stop-opacity="0"/></radialGradient>
    </defs>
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
        <rect x="12" y="66" width="16" height="34"/><rect x="372" y="66" width="16" height="34"/></g>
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
      [60,200,340].forEach(cx=>floodTop.appendChild(el("rect",{x:cx-1,y:0,width:2,height:6,fill:"#fff7cc",opacity:.9})));
      [60,200,340].forEach(cx=>floodTop.appendChild(el("circle",{cx,cy:2,r:2.2,fill:"#fffbe0"})));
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
  function toZone(side,ms){ const R=Math.random; if(side==="H")ballTo(246+R()*112,44+R()*76,ms||650); else if(side==="A")ballTo(42+R()*112,44+R()*76,ms||650); }
  function goal(side){ ballTo(side==="H"?390:10,83,260); if(anim){flash.classList.remove("show");void flash.offsetWidth;flash.classList.add("show");} setTimeout(()=>ballTo(200,83,420),1300); }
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
  function reset(){ ballTo(200,83,300); }

  if(opts.sint)q("#mpf7").style.display="";      // campo de futebol 7 centrado no círculo central, na mesma direção
  ambience(!!opts.night, opts.crowd); setSurface(key0); ballTo(200,83,0);
  return {setSurface, toZone, goal, reset, ambience, cheer, tifo, celebrate, setAnim:v=>{anim=v;}};
}
if(typeof module!=="undefined"&&module.exports)module.exports={buildMiniPitch};
