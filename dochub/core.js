/* Docs Hub core: storage, seeding, navigation, shared UI helpers. */
"use strict";
const DH={tools:{},path:[]};
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pad=n=>String(n).padStart(2,'0');
const isoToday=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const IC={
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  chev:'<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5.5l6.5 6.5L9 18.5"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>',
  photo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8 5l1.5-2h5L16 5"/></svg>',
  plan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/></svg>',
  review:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.7"/><path d="M4.8 20.2c.9-3.7 3.7-5.6 7.2-5.6s6.3 1.9 7.2 5.6"/><path d="M16.5 4.5l1.2 1.2L20 3.4"/></svg>',
  train:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="4"/><path d="M3.5 10h17M8 3v3.5M16 3v3.5M8 14h4"/></svg>'
};

/* ---------- storage ---------- */
const store={
  get(k,def){try{const v=localStorage.getItem('dh.'+k);return v==null?def:JSON.parse(v)}catch(e){return def}},
  set(k,v){try{localStorage.setItem('dh.'+k,JSON.stringify(v));return true}catch(e){toast('Storage is full. Save a backup and remove old items.');return false}}
};
function seedOnce(){
  if(store.get('seeded',0)>=DH_SEED_VERSION)return;
  if(!store.get('mail',null)){const cats=SEED_MAIL.cats.map(n=>({id:uid(),name:n}));
    store.set('mail',{cats,drafts:SEED_MAIL.drafts.map(d=>({id:uid(),cat:cats.find(c=>c.name===d.cat).id,title:d.title,subject:d.subject,body:d.body}))});}
  if(!store.get('topics',null))store.set('topics',SEED_TOPICS.map(t=>({id:uid(),cat:t.cat,text:t.text,last:''})));
  if(!store.get('bank',null))store.set('bank',JSON.parse(JSON.stringify(SEED_BANK)));
  if(!store.get('reviews',null))store.set('reviews',[]);
  if(!store.get('plans',null))store.set('plans',{});
  if(!store.get('photolog',null))store.set('photolog',{sections:SEED_SECTIONS.map(s=>{const sec={id:uid(),name:s.name,rooms:s.rooms.slice(),logs:[]};sec.logs.push({id:uid(),topic:'New log',created:isoToday(),rooms:sec.rooms.map(no=>({id:uid(),no}))});return sec})});
  if(!store.get('action',null))store.set('action',{OXA:{walks:[]},OSL:{walks:[]}});
  store.set('seeded',DH_SEED_VERSION);
}
function settings(){return Object.assign({name:'',designation:''},store.get('settings',{}))}

/* ---------- navigation ---------- */
DH.go=function(path,replace){DH.path=path;if(path[0])store.set('lastTool',path[0]);render();if(!replace)scrollTo(0,0)};
DH.back=function(){DH.go(DH.path.slice(0,-1))};
function render(){
  const v=$('#view');const tool=DH.tools[DH.path[0]];
  if(!tool){v.innerHTML=homeHTML();return}
  tool.render(v,DH.path.slice(1));
}
/* top bar for tool screens: back label + optional right-hand button html */
function topBar(backLabel,right){return '<div class="top"><button class="back" data-nav="back">'+IC.back+esc(backLabel)+'</button><span class="sp"></span>'+(right||'')+'</div>'}
function homeHTML(){
  const T=[['mail','Mail Drafts','Ready emails with blanks to fill','var(--m-lime)',IC.mail],
           ['photo','Photo Log','Room before / after photos','var(--m-osl)',IC.photo],
           ['action','Action Plan','Walkthrough jobs with photo proof','var(--m-amber)',IC.plan],
           ['reviews','Staff Reviews','Performance review comments','var(--m-violet)',IC.review],
           ['training','Training Topics','Daily 15-minute topics and plans','var(--m-oxa)',IC.train]];
  return '<div class="top"><a class="back" href="../">'+IC.back+'All apps</a><span class="sp"></span><button class="ib" data-nav="settings" aria-label="Docs Hub settings">'+IC.gear+'</button></div>'+
    '<div class="eyebrow">Docs Hub</div><h1>Ready-made drafts</h1><p class="sub">Drafts, photo logs, action plans, reviews and training. Everything stays on this device.</p>'+
    '<div class="tiles">'+T.map(([k,t,s,c,i],ix)=>{const on=!!DH.tools[k];return '<button class="tile'+(ix===4?' last':'')+'" '+(on?'data-tool="'+k+'"':'disabled')+' style="--c:'+c+(on?'':';opacity:.55')+'"><span class="ic">'+i+'</span><span><b>'+t+'</b><span>'+(on?s:'Coming in the next update')+'</span></span></button>'}).join('')+'</div>';
}

/* ---------- UI helpers ---------- */
let toastT=0;
function toast(msg,undo){const t=$('#toast');t.innerHTML=esc(msg)+(undo?'<button type="button">Undo</button>':'');t.classList.add('on');clearTimeout(toastT);
  if(undo)t.querySelector('button').onclick=()=>{t.classList.remove('on');undo()};
  toastT=setTimeout(()=>t.classList.remove('on'),undo?10000:2200)}
function sheet(title,body,opts){
  opts=opts||{};const o=document.createElement('div');o.className='scrim';
  o.innerHTML='<div class="sheet" role="dialog" aria-modal="true"><div class="sh"><b>'+esc(title)+'</b><button class="ib" data-close aria-label="Close">✕</button></div>'+body+
    (opts.save?'<div class="btns">'+(opts.del?'<button class="btn danger" data-del>Delete</button>':'')+'<button class="btn primary" data-save>'+esc(opts.saveLabel||'Save')+'</button></div>':'')+'</div>';
  o.addEventListener('click',e=>{
    if(e.target===o||e.target.closest('[data-close]')){o.remove();return}
    if(e.target.closest('[data-save]')){if(opts.save(o)!==false)o.remove();return}
    const d=e.target.closest('[data-del]');if(d){if(d.dataset.armed!=='1'){d.dataset.armed='1';d.textContent='Tap again to delete';return}opts.del(o);o.remove()}
  });
  document.body.appendChild(o);const f=o.querySelector('[autofocus]');if(f)try{f.focus()}catch(e){}return o;
}
async function copyText(txt){
  try{await navigator.clipboard.writeText(txt);toast('Copied');return true}catch(e){}
  const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0;top:0';document.body.appendChild(ta);
  ta.select();ta.setSelectionRange(0,txt.length);let ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();toast(ok?'Copied':'Copy blocked. Select the text and copy it.');return ok;
}
function saveFile(name,blob){
  try{const f=new File([blob],name,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]})&&/iPhone|iPad/.test(navigator.userAgent)){navigator.share({files:[f]}).catch(()=>{});return}}catch(e){}
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},4000);
}
function pickFile(accept,cb){const i=document.createElement('input');i.type='file';i.accept=accept;i.style.display='none';document.body.appendChild(i);i.onchange=()=>{const f=i.files&&i.files[0];if(f)cb(f);i.remove()};i.click()}

/* ---------- settings + backup (text data; photos join in the next update) ---------- */
const DH_KEYS=['mail','topics','bank','reviews','plans','photolog','action','fills','settings'];
async function openSettings(){
  const s=settings();let used='';
  try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();used=(e.usage/1048576).toFixed(1)+' MB used'}}catch(e){}
  const last=store.get('lastBackup','');
  sheet('Docs Hub settings',
    '<label class="lb" for="sName">Your name (training plans)</label><input class="field" id="sName" value="'+esc(s.name)+'" autocomplete="name">'+
    '<label class="lb" for="sDes">Your designation</label><input class="field" id="sDes" value="'+esc(s.designation)+'" placeholder="G & L MANAGER">'+
    '<p class="hint">Saved on this device only. '+esc(used)+'</p>'+
    '<label class="lb">Backup</label><div class="btns" style="margin-top:0"><button class="btn" id="bkS">Save backup file</button><button class="btn" id="bkL">Restore</button></div>'+
    '<p class="hint">'+(last?'Last backup '+esc(last)+'.':'No backup yet.')+' Save one each week.</p>',
    {save:o=>{store.set('settings',Object.assign(settings(),{name:o.querySelector('#sName').value.trim(),designation:o.querySelector('#sDes').value.trim()}));toast('Saved')}});
  $('#bkS').onclick=()=>{const o={app:'dochub',v:1,at:Date.now()};DH_KEYS.forEach(k=>o[k]=store.get(k,null));
    saveFile('OXA-OSL_DocsHubBackup_'+isoToday()+'.json',new Blob([JSON.stringify(o)],{type:'application/json'}));store.set('lastBackup',isoToday());toast('Backup saved')};
  $('#bkL').onclick=()=>pickFile('.json,application/json',f=>{const r=new FileReader();r.onload=()=>{let o;try{o=JSON.parse(String(r.result))}catch(e){toast('Not a backup file');return}
    if(!o||o.app!=='dochub'){toast('Not a Docs Hub backup');return}
    DH_KEYS.forEach(k=>{if(o[k]!=null)store.set(k,o[k])});document.querySelectorAll('.scrim').forEach(x=>x.remove());render();toast('Restored')};r.readAsText(f)});
}

/* ---------- global events ---------- */
document.addEventListener('click',e=>{
  const n=e.target.closest('[data-nav]');if(n){if(n.dataset.nav==='back')DH.back();else if(n.dataset.nav==='settings')openSettings();return}
  const t=e.target.closest('[data-tool]');if(t){DH.go([t.dataset.tool])}
});
DH.start=function(){
  seedOnce();
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
  const last=store.get('lastTool','');DH.go(last&&DH.tools[last]?[last]:[],true);
};
