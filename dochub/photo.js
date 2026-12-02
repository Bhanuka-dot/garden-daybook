/* Docs Hub · photo engine (shared by Photo Log and Action Plan).
   Photos live in IndexedDB, never localStorage. Each photo keeps a resized original (long edge 1280 px,
   JPEG 0.8, no metadata) plus a cropped 4:3 thumbnail; crop is {cx,cy,z} so re-cropping never loses quality. */
"use strict";
const PH=(function(){
const LONG=1280,THUMB_W=320,TARGET=250*1024;
let dbp=null;
function db(){if(dbp)return dbp;dbp=new Promise((res,rej)=>{const r=indexedDB.open('dochub',1);r.onupgradeneeded=()=>{r.result.createObjectStore('photos',{keyPath:'id'})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return dbp}
async function tx(mode,fn){const d=await db();return new Promise((res,rej)=>{const t=d.transaction('photos',mode);const s=t.objectStore('photos');let out;Promise.resolve(fn(s)).then(v=>out=v);t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error)})}
const req=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function get(id){if(!id)return null;return tx('readonly',s=>req(s.get(id)))}
async function put(p){return tx('readwrite',s=>req(s.put(p)))}
async function del(id){if(!id)return;urls.delete(id);return tx('readwrite',s=>req(s.delete(id)))}
async function all(){return tx('readonly',s=>req(s.getAll()))}
async function count(){return tx('readonly',s=>req(s.count()))}
async function clear(){urls.clear();return tx('readwrite',s=>req(s.clear()))}
async function keys(){return tx('readonly',s=>req(s.getAllKeys()))}

/* ---------- image processing ---------- */
function loadImg(blob){return new Promise((res,rej)=>{const u=URL.createObjectURL(blob),i=new Image();i.onload=()=>res({img:i,url:u});i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('decode'))};i.src=u})}
const toBlob=(c,q)=>new Promise(r=>c.toBlob(r,'image/jpeg',q));
function canvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
/* step-down resize so 12–48 MP photos never blow up iOS canvas memory */
function resizeTo(img,maxLong){
  let w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;const s=Math.min(1,maxLong/Math.max(w,h));
  let src=img,cw=w,ch=h;
  while(w*s<cw/2){const nw=Math.max(cw/2,w*s),nh=Math.max(ch/2,h*s);const c=canvas(nw,nh);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);src=c;cw=c.width;ch=c.height}
  const c=canvas(w*s,h*s);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);return c;
}
async function encode(c){let q=.8,b=await toBlob(c,q);while(b&&b.size>TARGET&&q>.55){q-=.08;b=await toBlob(c,q)}return b}
/* 4:3 crop rectangle inside an image of w×h, from {cx,cy,z} */
function cropRect(w,h,cr){cr=cr||{cx:.5,cy:.5,z:1};const z=Math.max(1,cr.z||1);let fw,fh;if(w/h>4/3){fh=h;fw=h*4/3}else{fw=w;fh=w*3/4}fw/=z;fh/=z;
  let x=(cr.cx!=null?cr.cx:.5)*w-fw/2,y=(cr.cy!=null?cr.cy:.5)*h-fh/2;x=Math.max(0,Math.min(w-fw,x));y=Math.max(0,Math.min(h-fh,y));return {x,y,w:fw,h:fh}}
async function cropped(p,outW){const {img,url}=await loadImg(p.full);try{const r=cropRect(img.naturalWidth,img.naturalHeight,p.crop);const c=canvas(outW,outW*3/4);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,r.x,r.y,r.w,r.h,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(url)}}
async function makeThumb(p){const c=await cropped(p,THUMB_W);return toBlob(c,.8)}
/* add one file → stored photo id */
async function add(file){
  let L;try{L=await loadImg(file)}catch(e){throw new Error(/heic|heif/i.test(file.type+file.name)?'This browser cannot open HEIC photos. On iPhone it works; on a Mac, export the photo as JPEG first.':'Could not open '+file.name)}
  try{const c=resizeTo(L.img,LONG);const full=await encode(c);const p={id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),full,w:c.width,h:c.height,crop:{cx:.5,cy:.5,z:1},orig:file.size,bytes:full.size,at:Date.now()};
    p.thumb=await makeThumb(p);await put(p);return p}finally{URL.revokeObjectURL(L.url)}
}
async function rotate(id){const p=await get(id);if(!p)return;const {img,url}=await loadImg(p.full);try{const c=canvas(img.naturalHeight,img.naturalWidth);const g=c.getContext('2d');g.translate(c.width,0);g.rotate(Math.PI/2);g.drawImage(img,0,0);
  p.full=await encode(c);p.w=c.width;p.h=c.height;p.crop={cx:.5,cy:.5,z:1};p.bytes=p.full.size;p.thumb=await makeThumb(p);await put(p);urls.delete(id)}finally{URL.revokeObjectURL(url)}}
async function setCrop(id,crop){const p=await get(id);if(!p)return;p.crop=crop;p.thumb=await makeThumb(p);await put(p);urls.delete(id)}
/* export image: cropped 4:3 JPEG */
async function exportJpeg(id,w){const p=await get(id);if(!p)return null;const c=await cropped(p,w||800);const b=await toBlob(c,.8);return new Uint8Array(await b.arrayBuffer())}

/* ---------- thumbnails: lazy, object URLs released ---------- */
const urls=new Map();
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);paint(e.target)}}),{rootMargin:'300px'}):null;
async function paint(el){const id=el.dataset.pid;if(!id)return;let u=urls.get(id);if(!u){const p=await get(id);if(!p||!p.thumb)return;u=URL.createObjectURL(p.thumb);
  if(urls.size>400){const [k,v]=urls.entries().next().value;URL.revokeObjectURL(v);urls.delete(k)}urls.set(id,u)}el.style.backgroundImage='url("'+u+'")'}
function hydrate(root){(root||document).querySelectorAll('.slot[data-pid]').forEach(el=>{if(io)io.observe(el);else paint(el)})}

/* ---------- slot markup + wiring ---------- */
function slot(key,pid,label){return '<div class="slot'+(pid?' full':'')+'" tabindex="0" role="button" data-slot="'+esc(key)+'"'+(pid?' data-pid="'+esc(pid)+'"':'')+' aria-label="'+esc(label)+(pid?' photo':' — add photo')+'"><span>'+(pid?'':'+ ')+esc(label)+'</span></div>'}
let H=null,focusKey=null;
/* host: {get(key)->pid, set(key,pid), order()->[keys in fill order], label(key)} */
function bind(root,host){H=host;if(root._phBound)return;root._phBound=true;
  root.addEventListener('click',e=>{const s=e.target.closest('.slot');if(!s)return;focusKey=s.dataset.slot;s.dataset.pid?actions(s.dataset.slot):choose(s.dataset.slot)});
  root.addEventListener('focusin',e=>{const s=e.target.closest('.slot');if(s)focusKey=s.dataset.slot});
  root.addEventListener('dragover',e=>{const s=e.target.closest('.slot');if(s){e.preventDefault();s.classList.add('over')}});
  root.addEventListener('dragleave',e=>{const s=e.target.closest('.slot');if(s)s.classList.remove('over')});
  root.addEventListener('drop',e=>{const s=e.target.closest('.slot');if(!s)return;e.preventDefault();s.classList.remove('over');const fs=[...(e.dataTransfer.files||[])].filter(f=>/^image\//.test(f.type)||/\.(heic|heif)$/i.test(f.name));if(fs.length)fill(s.dataset.slot,fs)});
}
document.addEventListener('paste',e=>{if(!H||!focusKey||!document.querySelector('.slot[data-slot="'+CSS.escape(focusKey)+'"]'))return;
  const fs=[...((e.clipboardData&&e.clipboardData.files)||[])].filter(f=>/^image\//.test(f.type));if(fs.length){e.preventDefault();fill(focusKey,fs)}});
/* fill: first file into the chosen slot, the rest into the next empty slots in order */
async function fill(startKey,files){
  const order=H.order(),i0=order.indexOf(startKey);const targets=[startKey];
  for(let i=i0+1;i<order.length&&targets.length<files.length;i++)if(!H.get(order[i]))targets.push(order[i]);
  const n=Math.min(files.length,targets.length);let tin=0,tout=0;
  toast('Adding '+n+' photo'+(n>1?'s':'')+'…');
  for(let k=0;k<n;k++){try{const old=H.get(targets[k]);const p=await add(files[k]);tin+=files[k].size;tout+=p.bytes;H.set(targets[k],p.id);if(old)await del(old);toast('Photo '+(k+1)+' of '+n+' · '+mb(files[k].size)+' → '+kb(p.bytes))}
    catch(err){toast(err.message);break}}
  if(files.length>n)toast('Added '+n+'. No more empty slots for the other '+(files.length-n)+'.');
  else if(n)toast(n+' photo'+(n>1?'s':'')+' saved · '+mb(tin)+' → '+(tout>1048576?mb(tout):kb(tout)));
  if(H.after)H.after();
}
const kb=b=>Math.round(b/1024)+' KB',mb=b=>(b/1048576).toFixed(1)+' MB';
function choose(key){
  const o=sheet(H.label(key),'<div class="btns" style="flex-direction:column"><button class="btn primary wide" data-p="cam">Take photo</button><button class="btn wide" data-p="lib">Photo library or files</button></div><p class="hint">Several photos fill this slot and the next empty ones in order. On a Mac you can also drag photos onto a slot, or press ⌘V.</p>');
  o.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const i=document.createElement('input');i.type='file';i.accept='image/*,.heic,.heif';if(b.dataset.p==='cam')i.setAttribute('capture','environment');else i.multiple=true;
    i.style.display='none';document.body.appendChild(i);i.onchange=()=>{const fs=[...(i.files||[])];i.remove();o.remove();if(fs.length)fill(key,fs)};i.click()});
}
function actions(key){
  const pid=H.get(key);
  const o=sheet(H.label(key),'<div class="btns" style="flex-direction:column"><button class="btn wide" data-p="view">View full screen</button><button class="btn wide" data-p="crop">Crop and zoom</button><button class="btn wide" data-p="rot">Rotate 90°</button><button class="btn wide" data-p="rep">Replace</button><button class="btn danger wide" data-p="rm">Remove photo</button></div>');
  o.addEventListener('click',async e=>{const b=e.target.closest('[data-p]');if(!b)return;const a=b.dataset.p;o.remove();
    if(a==='view')viewer(key);else if(a==='crop')cropSheet(pid);else if(a==='rep')choose(key);
    else if(a==='rot'){toast('Rotating…');await rotate(pid);H.after&&H.after();toast('Rotated')}
    else if(a==='rm'){H.set(key,null);H.after&&H.after();toast('Photo removed',()=>{H.set(key,pid);H.after&&H.after()});setTimeout(async()=>{if(!stillUsed(pid))await del(pid)},11000)}});
}
function stillUsed(pid){return H&&H.order().some(k=>H.get(k)===pid)}
/* crop sheet: drag to move, slider to zoom; works from the stored original */
async function cropSheet(pid){
  const p=await get(pid);if(!p)return;const {img,url}=await loadImg(p.full);let cr=Object.assign({cx:.5,cy:.5,z:1},p.crop);
  const o=sheet('Crop and zoom','<canvas id="cc" style="width:100%;aspect-ratio:4/3;border-radius:16px;touch-action:none;background:#000;display:block"></canvas><label class="lb" for="cz">Zoom</label><input id="cz" type="range" min="1" max="4" step="0.01" value="'+cr.z+'" style="width:100%;accent-color:#a4e870"><div class="btns"><button class="btn" id="cr0">Reset</button></div><p class="hint">Drag the photo to move it. Everything outside the frame is cut from exports only; the original is kept.</p>',
    {save:async()=>{URL.revokeObjectURL(url);await setCrop(pid,cr);H.after&&H.after();toast('Crop saved')}});
  const c=o.querySelector('#cc');c.width=800;c.height=600;const g=c.getContext('2d');
  const draw=()=>{const r=cropRect(img.naturalWidth,img.naturalHeight,cr);g.drawImage(img,r.x,r.y,r.w,r.h,0,0,800,600)};draw();
  o.querySelector('#cz').oninput=e=>{cr.z=+e.target.value;draw()};
  o.querySelector('#cr0').onclick=()=>{cr={cx:.5,cy:.5,z:1};o.querySelector('#cz').value=1;draw()};
  let d=null;c.addEventListener('pointerdown',e=>{d={x:e.clientX,y:e.clientY,cx:cr.cx,cy:cr.cy};c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',e=>{if(!d)return;const r=cropRect(img.naturalWidth,img.naturalHeight,cr),k=r.w/c.clientWidth;
    cr.cx=d.cx-(e.clientX-d.x)*k/img.naturalWidth;cr.cy=d.cy-(e.clientY-d.y)*k/img.naturalHeight;const n=cropRect(img.naturalWidth,img.naturalHeight,cr);cr.cx=(n.x+n.w/2)/img.naturalWidth;cr.cy=(n.y+n.h/2)/img.naturalHeight;draw()});
  c.addEventListener('pointerup',()=>d=null);
  o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-close]'))URL.revokeObjectURL(url)});
}
/* full-screen viewer with swipe through the photos of the same group (e.g. one room) */
async function viewer(key){
  const grp=H.group?H.group(key):[key];const keys=grp.filter(k=>H.get(k));let i=Math.max(0,keys.indexOf(key));const mine=[];
  const o=document.createElement('div');o.className='scrim';o.style.cssText='align-items:center;background:rgba(0,0,0,.94)';
  o.innerHTML='<div style="width:100%;max-width:900px;padding:16px;text-align:center"><img id="vi" alt="" style="max-width:100%;max-height:72vh;border-radius:12px"><p id="vl" style="color:#f0f2f4;font-weight:600"></p><div class="btns" style="justify-content:center"><button class="btn" id="vp">‹ Prev</button><button class="btn" id="vx">Close</button><button class="btn" id="vn">Next ›</button></div></div>';
  document.body.appendChild(o);
  const show=async()=>{const p=await get(H.get(keys[i]));if(!p)return;const c=await cropped(p,1200);o.querySelector('#vi').src=c.toDataURL('image/jpeg',.85);o.querySelector('#vl').textContent=H.label(keys[i])+' · '+(i+1)+' / '+keys.length};
  o.querySelector('#vp').onclick=()=>{i=(i-1+keys.length)%keys.length;show()};o.querySelector('#vn').onclick=()=>{i=(i+1)%keys.length;show()};o.querySelector('#vx').onclick=()=>o.remove();
  let sx=null;o.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});o.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50){i=(i+(dx<0?1:-1)+keys.length)%keys.length;show()}});
  show();
}
/* restore from backup: rebuild the thumbnail from the stored original + crop */
async function restore(meta,full){const p=Object.assign({},meta,{full,bytes:full.size});p.thumb=await makeThumb(p);await put(p);return p}
return {get,put,del,all,count,clear,keys,restore,add,rotate,setCrop,exportJpeg,hydrate,slot,bind,fill,cropRect,kb,mb};
})();
