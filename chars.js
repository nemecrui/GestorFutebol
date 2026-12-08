"use strict";
/* ============================================================
   GESTOR DE FUTEBOL — chars.js  (v2: mesmo estilo dos bonecos)
   Treinador em SVG com 4 poses. A cara sai do nome do treinador
   (avatar.js, como os jogadores); a gravata é da cor do clube.
   Usado nas celebrações, conferências, relatório e ecrã do treinador.
   Poses: "celebrate" | "idle" | "talk" | "sad"
   Também: pressSceneSVG(press, club) — sala de imprensa ilustrada.
   ============================================================ */
function _coachLook(){
  const nm=(typeof G!=="undefined"&&G&&G.manager&&G.manager.name)?G.manager.name:"Treinador";
  if(typeof playerLook==="function"){ const L=playerLook({name:nm+" (treinador)",age:46}); if(L.hs==="moicano")L.hs="curto"; return L; }
  return {skin:"#f0c39a",skinI:1,hair:"#3a2415",hs:"curto",beard:"nenhuma",fem:false};
}
function _chMix(a,b,t){ return (typeof _avMix==="function")?_avMix(a,b,t):a; }
function coachSVG(pose, tie){
  pose = pose || "idle";
  tie = tie || "#f5c518";
  const suit="#263445", suit2="#1d2836", shirt="#f2f6fb", ink="#0b1220", L=_coachLook(), skin=L.skin;
  const mouthKind = pose==="celebrate"?"grin":pose==="talk"?"open":pose==="sad"?"sad":"smile";
  const H=(typeof avatarHeadParts==="function")?avatarHeadParts(L,mouthKind):null;
  function arm(sx,sy,deg,wiggle){
    const inner=`<g ${wiggle?`class="${wiggle}" style="transform-origin:${sx}px ${sy}px"`:""}>
      <rect x="${sx-9}" y="${sy}" width="18" height="56" rx="9" fill="${suit}"/>
      <rect x="${sx-7}" y="${sy+50}" width="14" height="6" rx="2" fill="${shirt}" stroke-width="2"/>
      <circle cx="${sx}" cy="${sy+62}" r="10" fill="${skin}"/></g>`;
    return `<g transform="rotate(${deg} ${sx} ${sy})">${inner}</g>`;
  }
  const Lx=86, Rx=134, Sy=142;
  let arms, figCls="";
  if(pose==="celebrate"){ figCls="cw-bounce"; arms=arm(Lx,Sy,140,"cw-armL")+arm(Rx,Sy,-140,"cw-armR"); }
  else if(pose==="talk"){ figCls="cw-sway"; arms=arm(Lx,Sy,10,"")+arm(Rx,Sy,-70,""); }
  else if(pose==="sad"){ figCls="cw-slow"; arms=arm(Lx,Sy,5,"")+arm(Rx,Sy,-5,""); }
  else { figCls="cw-breathe"; arms=arm(Lx,Sy,10,"")+arm(Rx,Sy,-10,""); }
  const tilt = pose==="sad" ? "rotate(-7 110 100)" : (pose==="celebrate"?"rotate(4 110 100)":"");
  const head = H ? `<g transform="${tilt} translate(30,12) scale(1.6)">${H.head}</g>`
                 : `<circle cx="110" cy="88" r="28" fill="${skin}"/>`;
  const back = H ? `<g transform="${tilt} translate(30,12) scale(1.6)">${H.back}</g>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 300" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" class="coachfig">
  <style>
    .coachfig .cw-bounce{animation:cwBounce 1.1s ease-in-out infinite; transform-origin:110px 285px}
    .coachfig .cw-breathe{animation:cwBreathe 3s ease-in-out infinite; transform-origin:110px 200px}
    .coachfig .cw-sway{animation:cwSway 2.4s ease-in-out infinite; transform-origin:110px 285px}
    .coachfig .cw-slow{animation:cwSway 3.6s ease-in-out infinite; transform-origin:110px 285px}
    .coachfig .cw-armL{animation:cwArmL 1.1s ease-in-out infinite}
    .coachfig .cw-armR{animation:cwArmR 1.1s ease-in-out infinite}
    .coachfig .cw-mouth{animation:cwTalk .5s ease-in-out infinite; transform-origin:center; transform-box:fill-box}
    @keyframes cwBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
    @keyframes cwBreathe{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.02)}}
    @keyframes cwSway{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg)}}
    @keyframes cwArmL{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(8deg)}}
    @keyframes cwArmR{0%,100%{transform:rotate(6deg)}50%{transform:rotate(-8deg)}}
    @keyframes cwTalk{0%,100%{transform:scaleY(.45)}50%{transform:scaleY(1)}}
    @media (prefers-reduced-motion: reduce){ .coachfig *{animation:none!important} }
    body.noanim .coachfig *{animation:none!important}
  </style>
  <ellipse cx="110" cy="288" rx="48" ry="8" fill="#000" opacity="0.22"/>
  <g class="${figCls}">
    ${back}
    <g stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
      <rect x="92" y="220" width="16" height="58" rx="7" fill="${suit2}"/>
      <rect x="112" y="220" width="16" height="58" rx="7" fill="${suit2}"/>
      <ellipse cx="97" cy="281" rx="15" ry="7" fill="#111318"/>
      <ellipse cx="123" cy="281" rx="15" ry="7" fill="#111318"/>
      ${arms}
      <path d="M78 146 Q80 134 110 132 Q140 134 142 146 L146 224 Q110 233 74 224 Z" fill="${suit}"/>
      <path d="M110 133 L94 144 L110 178 L126 144 Z" fill="${shirt}"/>
      <path d="M110 140 L103 149 L110 196 L117 149 Z" fill="${tie}"/>
      <path d="M106 140 L114 140 L112 148 L108 148Z" fill="${tie}"/>
      <path d="M94 144 L104 172 L96 186 M126 144 L116 172 L124 186" fill="none" stroke="${suit2}" stroke-width="3"/>
      <circle cx="110" cy="206" r="2.2" fill="#f5c518" stroke="none"/>
      <rect x="101" y="112" width="18" height="24" rx="6" fill="${skin}"/>
    </g>
    ${head}
  </g>
</svg>`;
}

/* ---------- Sala de imprensa ilustrada ----------
   Painel do clube atrás (repetido), mesa com a toalha do clube, o treinador a falar,
   microfones com as cores dos órgãos e flashes das câmaras (mais flashes nas perguntas picantes). */
function pressSceneSVG(press, club){
  club=club||{}; const c1=club.c1||"#1d4ed8", c2=club.c2||"#ffffff", W=360, H=150;
  const short=String(club.short||"").replace(/[<&>]/g,""), crest=(typeof crestOf==="function")?crestOf(club):null;
  const mgr=String((typeof G!=="undefined"&&G&&G.manager&&G.manager.name)||"Treinador").replace(/[<&>]/g,"");
  const qs=(press&&press.qs)||[], hot=qs.some(q=>!q.answered&&(q.opts||[]).some(o=>o.rumor));
  const orgs=[]; qs.forEach(q=>{ if(q.orgao&&!orgs.find(o=>o.nome===q.orgao.nome))orgs.push(q.orgao); });
  const fill=[{nome:"Tribuna Minhota",cor:"#b91c1c"},{nome:"Bola do Ave",cor:"#1d4ed8"},{nome:"Rádio Regional",cor:"#15803d"},{nome:"Canal Local",cor:"#7c3aed"}];
  fill.forEach(f=>{ if(orgs.length<4&&!orgs.find(o=>o.nome===f.nome))orgs.push(f); });
  const ini=n=>String(n||"").replace(/[–|·-]/g," ").split(/\s+/).filter(w=>w&&/^[A-ZÁÉÍÓÚ0-9]/.test(w)).map(w=>w[0]).join("").slice(0,3)||"TV";
  const wallTxt=_chMix(c1,"#ffffff",.75);
  let wall=""; for(let r=0;r<4;r++)for(let k=0;k<9;k++){ const x=k*44+(r%2?22:0)-14, y=10+r*26, alt=(k+r)%2;
    wall+=(alt&&crest)?`<image href="${crest}" x="${x+11}" y="${y-2}" width="22" height="22" opacity=".92"/>`
      :`<text x="${x+22}" y="${y+13}" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="${alt?11:6.2}" fill="${wallTxt}" opacity=".8">${alt?short:"GESTOR DE FUTEBOL"}</text>`; }
  const mics=orgs.slice(0,4).map((o,i)=>{ const bx=132+i*26, tx=bx+(i-1.5)*5, h=24+(i%2)*7, col=o.cor||"#334155";
    return `<g><line x1="${bx}" y1="110" x2="${tx}" y2="${110-h}" stroke="#111" stroke-width="2.2"/><ellipse cx="${tx}" cy="${108-h}" rx="4" ry="5.5" fill="#1f2937" stroke="#0b1020"/>
      <rect x="${tx-9}" y="${114-h}" width="18" height="12" rx="2" fill="${col}" stroke="#0b1020" stroke-width=".8"/>
      <text x="${tx}" y="${123-h}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="6.4" fill="#fff">${ini(o.nome)}</text></g>`; }).join("");
  const R=()=>Math.random();
  const flashes=Array.from({length:hot?9:4},(_,i)=>{ const left=i%2===0, x=left?(10+R()*56):(W-10-R()*56), y=18+R()*60, d=(R()*2.4).toFixed(2), dur=((hot?1.1:2.6)+R()).toFixed(2);
    return `<g class="psF" style="animation-delay:${d}s;animation-duration:${dur}s;transform-origin:${x.toFixed(0)}px ${y.toFixed(0)}px"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="14" fill="#ffffff" opacity=".55"/><path d="M${x.toFixed(0)} ${(y-18).toFixed(0)} L${x.toFixed(0)} ${(y+18).toFixed(0)} M${(x-18).toFixed(0)} ${y.toFixed(0)} L${(x+18).toFixed(0)} ${y.toFixed(0)}" stroke="#fff" stroke-width="2" opacity=".8"/></g>`; }).join("");
  const cams=[[18,150,1],[342,150,-1]].map(([x,y,f])=>`<g transform="translate(${x},${y}) scale(${f},1)"><path d="M-16 0 Q-14 -30 4 -36 L16 -32 L22 0Z" fill="#0b1020" opacity=".9"/><rect x="4" y="-54" width="24" height="15" rx="2" fill="#111827" stroke="#334155"/><circle cx="27" cy="-46.5" r="5.4" fill="#1f2937" stroke="#64748b"/><circle cx="0" cy="-46" r="8" fill="#0b1020"/></g>`).join("");
  const inner=(typeof coachSVG==="function")?coachSVG("talk",c1).replace(/^\s*<svg[^>]*>/,"").replace(/<\/svg>\s*$/,""):"";
  const coach=inner?`<svg x="102" y="-4" width="156" height="213" viewBox="0 0 220 300" class="coachfig">${inner}</svg>`:"";
  return `<svg class="presssc" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;border-radius:10px;margin:2px 0 10px">
    <style>.presssc .psF{opacity:0;animation-name:psFlash;animation-iteration-count:infinite;animation-timing-function:ease-out}
      @keyframes psFlash{0%,86%,100%{opacity:0;transform:scale(.6)}90%{opacity:1;transform:scale(1.15)}}
      body.noanim .presssc .psF{animation:none;opacity:0}
      @media (prefers-reduced-motion: reduce){ .presssc .psF{animation:none;opacity:0} }</style>
    <rect width="${W}" height="${H}" fill="${_chMix(c1,"#0b1020",.35)}"/>
    <g>${wall}</g>
    <rect width="${W}" height="${H}" fill="#0b1020" opacity=".18"/>
    ${coach}
    <path d="M60 110 L300 110 L314 150 L46 150Z" fill="${c1}" stroke="#0b1020" stroke-width="1.4"/>
    <rect x="58" y="106" width="244" height="6" rx="2" fill="${_chMix(c1,"#ffffff",.25)}" stroke="#0b1020" stroke-width="1"/>
    <path d="M58 124 L302 124" stroke="${c2}" stroke-width="2" opacity=".7"/>
    <g><rect x="146" y="128" width="68" height="15" rx="2" fill="#f8fafc" stroke="#0b1020" stroke-width=".8"/><text x="180" y="138.5" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="6.6" fill="#0b1020">${mgr.slice(0,22).toUpperCase()}</text></g>
    ${mics}
    <rect x="248" y="92" width="10" height="16" rx="2" fill="#bae6fd" stroke="#0b1020" stroke-width=".8" opacity=".9"/><rect x="248" y="92" width="10" height="4" fill="#0ea5e9"/>
    ${cams}
    ${flashes}
  </svg>`;
}
if(typeof module!=="undefined" && module.exports){ module.exports={ coachSVG, pressSceneSVG }; }
