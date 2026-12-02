/* Docs Hub · Staff Reviews. Pick ready comments per area (9 / 8 / 7 out of 10, tick Good), edit, copy, export PDF. */
"use strict";
(function(){
const R=()=>store.get('reviews',[]);const setR=r=>store.set('reviews',r);
const B=()=>store.get('bank',JSON.parse(JSON.stringify(SEED_BANK)));const setB=b=>store.set('bank',b);
const TYPES={permanent:'Permanent staff',supervisor:'Supervisor'};
const RATINGS=['Very Good','Good','Satisfactory','Unsatisfactory'];
const score=i=>SCORES[i]!=null?SCORES[i]:7;
function blank(){return {id:uid(),name:'',designation:'',type:'permanent',date:isoToday(),areas:{},qs:[{},{},{}],up:Date.now()}}

function listView(v){
  const rs=R().sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  let h=topBar('Docs Hub','<button class="plus" data-a="new" aria-label="New review">'+IC.plus+'</button>')+'<div class="eyebrow">Staff Reviews</div><h1>Performance reviews</h1><p class="sub">Annual Employee Performance Review comments. Pick, edit, copy or export PDF.</p>';
  h+='<div class="list">'+(rs.length?rs.map(r=>{const done=REVIEW_AREAS.filter(a=>(r.areas[a]||{}).text).length;return '<button class="row" data-a="open" data-id="'+r.id+'"><span class="t"><b>'+esc(r.name||'Unnamed')+'</b><span>'+esc([r.designation,TYPES[r.type],r.date].filter(Boolean).join(' · '))+'</span></span><span class="n">'+done+'/'+REVIEW_AREAS.length+'</span>'+IC.chev+'</button>'}).join(''):'<div class="empty">No reviews yet. Tap + to start one.</div>')+'</div>';
  v.innerHTML=h;
}
function reviewView(v,id){
  const r=R().find(x=>x.id===id);if(!r){DH.go(['reviews']);return}const bank=B(),opts=bank[r.type]||bank.permanent;
  let h=topBar('Reviews','<button class="ib" data-a="info" aria-label="Edit details">✎</button>')+'<div class="eyebrow">Staff Reviews · '+esc(TYPES[r.type])+'</div><h1>'+esc(r.name||'Unnamed')+'</h1><p class="sub">'+esc([r.designation,r.date].filter(Boolean).join(' · '))+'</p>';
  REVIEW_AREAS.forEach(area=>{const sel=r.areas[area]||{};
    h+='<div class="sect">'+esc(area)+' <span><button class="btn ghost sm" data-a="bank" data-v="'+esc(area)+'">Edit options</button></span></div><div class="card">'+
      (opts[area]||[]).map((t,i)=>'<button class="opt" data-a="pick" data-area="'+esc(area)+'" data-i="'+i+'" aria-pressed="'+(sel.i===i)+'"><small>'+score(i)+'/10 · Good ✓</small>'+esc(t)+'</button>').join('')+
      (sel.text!=null&&sel.i!=null?'<label class="lb">Your comment (edit freely)</label><textarea class="field" data-area="'+esc(area)+'" rows="3">'+esc(sel.text)+'</textarea><div class="btns"><button class="btn sm" data-a="copyarea" data-v="'+esc(area)+'">Copy</button></div>':'')+'</div>';});
  bank.questions.forEach((q,qi)=>{const sel=r.qs[qi]||{};
    h+='<div class="sect">'+esc(q.q)+' <span><button class="btn ghost sm" data-a="qbank" data-v="'+qi+'">Edit options</button></span></div><div class="card">'+
      q.opts.map((t,i)=>'<button class="opt" data-a="qpick" data-q="'+qi+'" data-i="'+i+'" aria-pressed="'+(sel.i===i)+'"><small>Option '+(i+1)+'</small>'+esc(t)+'</button>').join('')+
      (qi===1?'<div class="btns"><button class="btn sm" data-a="fromtopics">Pick from Training Topics</button></div>':'')+
      (sel.text!=null?'<label class="lb">Your answer (edit freely)</label><textarea class="field" data-q="'+qi+'" rows="3">'+esc(sel.text)+'</textarea>':'')+'</div>';});
  h+='<div class="btns"><button class="btn primary" data-a="copyall">Copy all</button><button class="btn" data-a="pdf">Export PDF</button></div><div class="btns"><button class="btn" data-a="dup">Duplicate</button><button class="btn danger" data-a="del">Delete</button></div>';
  v.innerHTML=h;
}
function upd(id,fn){const rs=R(),r=rs.find(x=>x.id===id);if(!r)return;fn(r);r.up=Date.now();setR(rs)}
function infoSheet(r,isNew){
  sheet(isNew?'New review':'Review details',
    '<label class="lb" for="rN">Employee name</label><input class="field" id="rN" value="'+esc(r.name)+'" autofocus>'+
    '<label class="lb" for="rD">Designation</label><input class="field" id="rD" value="'+esc(r.designation)+'">'+
    '<label class="lb">Type</label><div class="seg" id="rT">'+Object.entries(TYPES).map(([k,l])=>'<button type="button" data-t="'+k+'" aria-pressed="'+(r.type===k)+'">'+l+'</button>').join('')+'</div>'+
    '<label class="lb" for="rDt">Review date</label><input class="field" id="rDt" type="date" value="'+esc(r.date)+'">'+
    (isNew?'':'<p class="hint">Changing the type keeps your chosen comments.</p>'),
    {save:o=>{const rs=R();const n=Object.assign(r,{name:o.querySelector('#rN').value.trim(),designation:o.querySelector('#rD').value.trim(),type:o.querySelector('#rT [aria-pressed="true"]').dataset.t,date:o.querySelector('#rDt').value,up:Date.now()});
      const i=rs.findIndex(x=>x.id===n.id);if(i>=0)rs[i]=n;else rs.push(n);setR(rs);DH.go(['reviews','r',n.id])}})
    .querySelector('#rT').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
}
function bankSheet(title,list,onSave){
  const body='<p class="hint" style="margin:0 0 6px">The first option scores 9/10, the second 8/10, the rest 7/10. Never full marks.</p><div id="bl">'+list.map(t=>'<textarea class="field" rows="3" style="margin-top:8px">'+esc(t)+'</textarea>').join('')+'</div><div class="btns"><button class="btn sm" type="button" id="badd">Add option</button></div><p class="hint">Clear a box to remove that option.</p>';
  const o=sheet(title,body,{save:o=>{const v=[...o.querySelectorAll('#bl textarea')].map(t=>t.value.trim()).filter(Boolean);if(!v.length){toast('Keep at least one option');return false}onSave(v);render();toast('Options saved')}});
  o.querySelector('#badd').onclick=()=>{const t=document.createElement('textarea');t.className='field';t.rows=3;t.style.marginTop='8px';o.querySelector('#bl').appendChild(t);t.focus()};
}
function textOf(r){
  const L=['Name: '+(r.name||''),'Designation: '+(r.designation||''),'Type: '+TYPES[r.type],'Review date: '+(r.date||''),''];
  REVIEW_AREAS.forEach(a=>{const s=r.areas[a];if(s&&s.text)L.push(a+': Good ✓',s.text,'')});
  B().questions.forEach((q,i)=>{const s=r.qs[i];if(s&&s.text)L.push(q.q,s.text,'')});
  return L.join('\n').trim();
}
function exportPdf(r){
  const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'mm',format:'a4'});const M=14,W=210-2*M;let y=18;
  const need=h=>{if(y+h>285){doc.addPage();y=18}};
  doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text('Annual Employee Performance Review',M,y);y+=8;
  doc.setFont('helvetica','normal');doc.setFontSize(10);
  [['Employee',r.name],['Designation',r.designation],['Staff type',TYPES[r.type]],['Review date',r.date]].forEach(([k,v])=>{doc.setTextColor(110);doc.text(k,M,y);doc.setTextColor(20);doc.text(String(v||''),M+32,y);y+=5.5});
  y+=3;const cols=[42,17,13,19,25],cx=[M];cols.forEach((w,i)=>cx.push(cx[i]+w));const cw=W-cols.reduce((a,b)=>a+b,0);
  const head=()=>{doc.setFillColor(31,78,61);doc.rect(M,y,W,8,'F');doc.setTextColor(255);doc.setFont('helvetica','bold');doc.setFontSize(8);
    ['Area'].concat(RATINGS).forEach((t,i)=>doc.text(doc.splitTextToSize(t,cols[i]-2),cx[i]+1.5,y+3.4));doc.text('Comment',cx[5]+1.5,y+5.2);y+=8};
  head();doc.setFont('helvetica','normal');
  REVIEW_AREAS.forEach(a=>{const s=r.areas[a]||{};const lines=doc.splitTextToSize(s.text||'',cw-3),h=Math.max(10,lines.length*4.2+4);
    if(y+h>285){doc.addPage();y=18;head();doc.setFont('helvetica','normal')}
    doc.setDrawColor(190);doc.rect(M,y,W,h);cx.slice(1).forEach(x=>doc.line(x,y,x,y+h));
    doc.setTextColor(20);doc.setFontSize(8.6);doc.setFont('helvetica','bold');doc.text(doc.splitTextToSize(a,cols[0]-3),M+1.5,y+4.5);
    doc.setFont('helvetica','normal');if(s.text){doc.setFontSize(11);doc.text('X',cx[2]+cols[2]/2-1.4,y+h/2+1.5)}
    doc.setFontSize(8.6);doc.text(lines,cx[5]+1.5,y+4.5);y+=h});
  y+=6;B().questions.forEach((q,i)=>{const s=r.qs[i]||{};const lines=doc.splitTextToSize(s.text||'—',W);need(8+lines.length*4.6);
    doc.setFont('helvetica','bold');doc.setFontSize(10);doc.text(q.q,M,y);y+=5;doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.text(lines,M,y);y+=lines.length*4.6+4});
  need(20);y+=8;doc.setDrawColor(120);doc.line(M,y,M+60,y);doc.line(M+W-60,y,M+W,y);doc.setFontSize(8.5);doc.setTextColor(90);doc.text('Reviewed by',M,y+4.5);doc.text('Employee',M+W-60,y+4.5);
  saveFile('OXA-OSL_StaffReview_'+(r.name||'staff').replace(/[^A-Za-z0-9]+/g,'-')+'_'+(r.date||isoToday())+'.pdf',doc.output('blob'));
}
DH.tools.reviews={render(v,sub){
  if(sub[0]==='r')reviewView(v,sub[1]);else listView(v);
  v.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=DH.path[2];
    if(a==='new')infoSheet(blank(),true);
    else if(a==='open')DH.go(['reviews','r',b.dataset.id]);
    else if(a==='info')infoSheet(R().find(x=>x.id===id),false);
    else if(a==='pick'){const area=b.dataset.area,i=+b.dataset.i,r=R().find(x=>x.id===id),t=(B()[r.type]||B().permanent)[area][i];
      upd(id,r=>{r.areas[area]=(r.areas[area]||{}).i===i?{}:{i,text:t}});const y=scrollY;render();scrollTo(0,y)}
    else if(a==='qpick'){const qi=+b.dataset.q,i=+b.dataset.i,t=B().questions[qi].opts[i];upd(id,r=>{r.qs[qi]=(r.qs[qi]||{}).i===i?{}:{i,text:t}});const y=scrollY;render();scrollTo(0,y)}
    else if(a==='fromtopics'){const ts=store.get('topics',[]);
      const o=sheet('Pick training topics','<input class="field" id="ftq" type="search" placeholder="Search topics"><div class="list" id="ftl" style="margin-top:10px">'+ts.map(t=>'<label class="row"><input type="checkbox" value="'+esc(t.text)+'" style="width:22px;height:22px;accent-color:#a4e870"><span class="t"><b style="font-weight:500;font-size:14.5px">'+esc(t.text)+'</b><span>'+esc(t.cat)+'</span></span></label>').join('')+'</div>',
        {saveLabel:'Use selected',save:o=>{const pick=[...o.querySelectorAll('#ftl input:checked')].map(x=>x.value.replace(/ as per OXA & OSL Standard$/,''));if(!pick.length)return false;
          const txt=pick.join('; ')+' as per OXA & OSL Standard.';upd(id,r=>{r.qs[1]={i:-1,text:txt}});render()}});
      o.querySelector('#ftq').oninput=e=>{const q=e.target.value.toLowerCase();o.querySelectorAll('#ftl .row').forEach(rw=>rw.style.display=rw.textContent.toLowerCase().includes(q)?'':'none')}}
    else if(a==='bank'){const area=b.dataset.v,r=R().find(x=>x.id===id),bk=B();bankSheet(area+' · '+TYPES[r.type],bk[r.type][area],v=>{const bb=B();bb[r.type][area]=v;setB(bb)})}
    else if(a==='qbank'){const qi=+b.dataset.v,bk=B();bankSheet('Question '+(qi+1),bk.questions[qi].opts,v=>{const bb=B();bb.questions[qi].opts=v;setB(bb)})}
    else if(a==='copyarea'){const s=R().find(x=>x.id===id).areas[b.dataset.v];copyText(b.dataset.v+': Good ✓\n'+s.text)}
    else if(a==='copyall')copyText(textOf(R().find(x=>x.id===id)));
    else if(a==='pdf')exportPdf(R().find(x=>x.id===id));
    else if(a==='dup'){const rs=R(),r=rs.find(x=>x.id===id),n=JSON.parse(JSON.stringify(r));n.id=uid();n.name=(r.name||'')+' (copy)';rs.push(n);setR(rs);DH.go(['reviews','r',n.id]);toast('Duplicated')}
    else if(a==='del'){if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Tap again to delete';return}const before=R();setR(R().filter(x=>x.id!==id));DH.go(['reviews']);toast('Review deleted',()=>{setR(before);DH.go(['reviews','r',id])})}
  };
  v.oninput=e=>{const t=e.target,id=DH.path[2];if(t.dataset.area)upd(id,r=>{r.areas[t.dataset.area].text=t.value});else if(t.dataset.q!=null)upd(id,r=>{r.qs[+t.dataset.q].text=t.value})};
}};
})();
