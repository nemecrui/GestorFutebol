"use strict";
/* ============================================================
   GESTOR DE FUTEBOL — cloud.js  (gravações na nuvem, opcional)
   Login por email + código de 6 dígitos (Supabase Auth) e cópia de cada slot
   no Supabase Storage: saves/<id-do-jogador>/slotN.gz (+ slotN.json com o resumo).
   Sem bibliotecas: só fetch à API REST do Supabase.
   A chave aqui é a PÚBLICA (publishable) — a segurança está nas regras (RLS) do SQL.
   ============================================================ */
const CLOUD=Object.assign({
  url:"https://btelaywsbbvjquaindqn.supabase.co",
  key:"sb_publishable_hMyIYz-zM-w-LbMlCHtfMQ_ycskD-_7",
  bucket:"saves"
},(typeof window!=="undefined"&&window.CLOUD_CFG)||{});

const _CL={sess:null, busy:{}, queued:{}, lastErr:null};
function _clLS(k,v){ try{ if(v===undefined)return localStorage.getItem(k); if(v===null)localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} return null; }
function cloudSupported(){ return typeof fetch==="function" && typeof CompressionStream!=="undefined" && typeof DecompressionStream!=="undefined"; }
function cloudDev(){ let d=_clLS("gf_dev"); if(!d){ d=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4); _clLS("gf_dev",d); } return d; }
function cloudSess(){ if(_CL.sess)return _CL.sess; try{ _CL.sess=JSON.parse(_clLS("gf_cloud")||"null"); }catch(e){ _CL.sess=null; } return _CL.sess; }
function _clSetSess(s){ _CL.sess=s; _clLS("gf_cloud",s?JSON.stringify(s):null); }
function cloudLogged(){ const s=cloudSess(); return !!(s&&s.refresh&&s.uid); }
function cloudEmail(){ const s=cloudSess(); return s?s.email:""; }
function _clPath(slot,ext){ return CLOUD.bucket+"/"+cloudSess().uid+"/slot"+slot+"."+ext; }
function _clErr(status,body){ const t=(body&&(body.msg||body.message||body.error_description||body.error))||""; const e=new Error(t||("HTTP "+status)); e.status=status; e.code=body&&(body.error_code||body.code); return e; }

/* ---------- sessão ---------- */
function _clSessFrom(r,email){ return {access:r.access_token, refresh:r.refresh_token, exp:Date.now()+((r.expires_in||3600)*1000), uid:(r.user&&r.user.id)||"", email:(r.user&&r.user.email)||email||""}; }
async function _clRefresh(){ const s=cloudSess(); if(!s||!s.refresh)throw _clErr(401,{msg:"sem sessão"});
  const res=await fetch(CLOUD.url+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{"apikey":CLOUD.key,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:s.refresh})});
  const b=await res.json().catch(()=>({}));
  if(!res.ok){ if(res.status===400||res.status===401||res.status===403){ _clSetSess(null); if(typeof onCloudLoggedOut==="function")onCloudLoggedOut(); } throw _clErr(res.status,b); }
  _clSetSess(_clSessFrom(b,s.email)); return cloudSess().access; }
async function _clToken(){ const s=cloudSess(); if(!s)throw _clErr(401,{msg:"sem sessão"}); if(!s.access||Date.now()>s.exp-60000)return _clRefresh(); return s.access; }
async function _clFetch(path,opts,retry){ opts=opts||{}; const tok=await _clToken();
  const h=Object.assign({"apikey":CLOUD.key,"Authorization":"Bearer "+tok},opts.headers||{});
  const res=await fetch(CLOUD.url+path,Object.assign({},opts,{headers:h,cache:"no-store"}));
  if(res.status===401&&!retry){ await _clRefresh(); return _clFetch(path,opts,true); }
  return res; }

/* ---------- login por código ---------- */
async function cloudSendCode(email){
  const res=await fetch(CLOUD.url+"/auth/v1/otp",{method:"POST",headers:{"apikey":CLOUD.key,"Content-Type":"application/json"},body:JSON.stringify({email,create_user:true})});
  if(!res.ok){ const b=await res.json().catch(()=>({})); throw _clErr(res.status,b); } return true; }
async function cloudVerify(email,code){
  const res=await fetch(CLOUD.url+"/auth/v1/verify",{method:"POST",headers:{"apikey":CLOUD.key,"Content-Type":"application/json"},body:JSON.stringify({type:"email",email,token:String(code).trim()})});
  const b=await res.json().catch(()=>({}));
  if(!res.ok||!b.access_token)throw _clErr(res.status,b);
  _clSetSess(_clSessFrom(b,email)); return true; }
async function cloudLogout(){ const s=cloudSess(); _clSetSess(null);
  for(let n=1;n<=3;n++){ _clLS("gf_cloud_base_"+n,null); _clLS("gf_cloud_last_"+n,null); }
  if(s&&s.access){ try{ await fetch(CLOUD.url+"/auth/v1/logout",{method:"POST",headers:{"apikey":CLOUD.key,"Authorization":"Bearer "+s.access}}); }catch(e){} } }
function cloudErrMsg(e){ const st=e&&e.status, m=String((e&&e.message)||"").toLowerCase(), c=String((e&&e.code)||"");
  if(st===429||c==="over_email_send_rate_limit"||m.includes("rate limit")||m.includes("security purposes"))return "Pediste muitos códigos seguidos. Espera um minuto e tenta outra vez.";
  if(c==="otp_expired"||m.includes("expired")||m.includes("invalid"))return "Código errado ou expirado. Confirma o código ou pede um novo.";
  if(c==="email_address_invalid"||m.includes("email address")&&m.includes("invalid"))return "Esse email não parece válido.";
  if(!navigator.onLine||e instanceof TypeError)return "Sem ligação à internet. Tenta outra vez quando tiveres rede.";
  return "Não foi possível falar com a nuvem ("+(st||"erro")+"). Tenta mais tarde."; }

/* ---------- ficheiros na nuvem ---------- */
async function cloudGetMeta(slot){
  const res=await _clFetch("/storage/v1/object/authenticated/"+_clPath(slot,"json"));
  if(res.status===404||res.status===400)return null;
  if(!res.ok)throw _clErr(res.status,await res.json().catch(()=>({})));
  try{ return await res.json(); }catch(e){ return null; } }
async function _clPut(path,body,type){
  const res=await _clFetch("/storage/v1/object/"+path,{method:"POST",headers:{"Content-Type":type,"x-upsert":"true","cache-control":"no-cache"},body});
  if(!res.ok)throw _clErr(res.status,await res.json().catch(()=>({}))); }
async function cloudUploadSlot(slot,meta,gz){
  if(!gz){ const raw=await readSlotRaw(slot); if(!raw)return false; gz=await gzPack(raw); if(!gz)return false; }
  const m=Object.assign({},meta||slotMetaRaw(slot)||{}, {dev:cloudDev()});
  await _clPut(_clPath(slot,"gz"),gz,"application/gzip");
  await _clPut(_clPath(slot,"json"),JSON.stringify(m),"application/json");
  _clLS("gf_cloud_base_"+slot,String(m.at||0)); _clLS("gf_cloud_last_"+slot,_clProg(m)); _clLS("gf_cloud_sync",String(Date.now()));
  return true; }
async function cloudDownloadSlot(slot){
  const res=await _clFetch("/storage/v1/object/authenticated/"+_clPath(slot,"gz"));
  if(!res.ok)throw _clErr(res.status,await res.json().catch(()=>({})));
  const json=await gzUnpack(await res.arrayBuffer());
  const meta=await writeSlotRaw(slot,json);
  const cm=await cloudGetMeta(slot).catch(()=>null);
  _clLS("gf_cloud_base_"+slot,String((cm&&cm.at)||meta.at||0)); _clLS("gf_cloud_last_"+slot,_clProg(cm||meta)); _clLS("gf_cloud_sync",String(Date.now()));
  return meta; }
async function cloudDeleteSlot(slot){
  for(const ext of ["gz","json"]){ await _clFetch("/storage/v1/object/"+_clPath(slot,ext),{method:"DELETE"}).catch(()=>{}); }
  _clLS("gf_cloud_base_"+slot,null); _clLS("gf_cloud_last_"+slot,null); }

/* ---------- sincronização automática (chamada pelo engine depois de cada gravação local) ---------- */
function _clProg(m){ return m?[m.name,m.club,m.season,m.week,m.done?1:0,m.fired?1:0].join("|"):""; }
function _clDesc(m){ if(!m)return "vazio"; return (m.name||"—")+" · "+(m.club||"—")+" · época "+(m.season||1)+(m.done?" (terminada)":(", jornada "+(m.week||0)))+(m.at?" · "+new Date(m.at).toLocaleString("pt-PT",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):""); }
function onLocalSaved(slot,meta,pk){
  const gz=(pk&&pk.gz&&pk.data)?pk.data:null;          // o engine passa {gz:true,data:ArrayBuffer}
  if(!cloudSupported()||!cloudLogged()||!meta)return;
  const prog=_clProg(meta), last=_clLS("gf_cloud_last_"+slot)||"", lastAt=+(_clLS("gf_cloud_sync")||0);
  if(prog===last&&Date.now()-lastAt<10*60000)return;          // só no fim de cada jornada (ou de 10 em 10 min)
  _CL.queued[slot]={meta,gz};
  clearTimeout(_CL["t"+slot]); _CL["t"+slot]=setTimeout(()=>_clUploadQueued(slot),2500);
}
async function _clUploadQueued(slot){
  const q=_CL.queued[slot]; if(!q||_CL.busy[slot])return; _CL.busy[slot]=true; delete _CL.queued[slot];
  try{ const cm=await cloudGetMeta(slot);                       // há uma versão mais recente feita noutro dispositivo? então não a pisa
    const base=+(_clLS("gf_cloud_base_"+slot)||0);
    if(cm&&cm.dev!==cloudDev()&&(cm.at||0)>base&&_clProg(cm)!==_clProg(q.meta)){
      _CL.conflict=slot; if(typeof onCloudConflict==="function")onCloudConflict(slot,q.meta,cm); return; }
    await cloudUploadSlot(slot,q.meta,q.gz); _CL.lastErr=null;
  }catch(e){ _CL.lastErr=e; }
  finally{ _CL.busy[slot]=false; if(_CL.queued[slot])_clUploadQueued(slot); } }

/* ---------- comparar o que há neste dispositivo com a nuvem ---------- */
async function cloudCompare(slots){
  const out=[];
  for(const n of (slots||[1,2,3])){
    const local=slotMetaRaw(n), cloud=await cloudGetMeta(n);
    let state="igual";
    if(!local&&!cloud)state="vazio";
    else if(local&&!cloud)state="so-local";
    else if(!local&&cloud)state="so-nuvem";
    else if(_clProg(local)!==_clProg(cloud)){ const base=+(_clLS("gf_cloud_base_"+n)||0);
      if(cloud.dev===cloudDev()||(cloud.at||0)<=base)state="local-mais-recente";            // a da nuvem é a nossa última cópia
      else if((local.at||0)<=base)state="nuvem-mais-recente";                              // não jogámos aqui desde a última sincronização
      else state="conflito"; }
    out.push({slot:n,local,cloud,state});
  }
  return out; }
/* resolve sozinho o que é óbvio; devolve os slots em que o jogador tem de escolher */
async function cloudReconcile(slots,report){
  const r=await cloudCompare(slots), ask=[];
  for(const x of r){
    if(x.state==="so-local"||x.state==="local-mais-recente")await cloudUploadSlot(x.slot,x.local);
    else if(x.state==="so-nuvem"||x.state==="nuvem-mais-recente"){ await cloudDownloadSlot(x.slot); x.downloaded=true; }   // não jogaste aqui desde a última vez: traz a mais recente
    else if(x.state==="conflito")ask.push(x);
  }
  if(report)report.list=r;
  return ask; }
if(typeof document!=="undefined")document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="hidden")for(const k in _CL.queued){ clearTimeout(_CL["t"+k]); _clUploadQueued(+k); } });
