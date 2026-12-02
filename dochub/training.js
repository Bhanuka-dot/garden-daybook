/* Docs Hub · Training Topics. Topic bank + monthly plan (auto-fill, swap) + Excel and PDF calendar export. */
"use strict";
(function(){
const SUFFIX=' as per OXA & OSL Standard';
const T=()=>store.get('topics',[]);const setT=t=>store.set('topics',t);
const P=()=>store.get('plans',{});const setP=p=>store.set('plans',p);
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const UI={q:'',cat:'All',ym:'',swap:null};
const curYM=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const daysOf=ym=>{const [y,m]=ym.split('-').map(Number);const n=new Date(y,m,0).getDate();const out=[];for(let d=1;d<=n;d++)out.push(ym+'-'+pad(d));return out};
const dot=iso=>iso.replace(/-/g,'.');
const normTopic=t=>{t=t.trim().replace(/\s+/g,' ');if(!/^how to /i.test(t))t='How to '+t.replace(/^./,c=>c.toLowerCase());t=t.replace(/^how to/i,'How to');if(!/ as per OXA & OSL Standard$/.test(t))t=t.replace(/\s*as per .*$/i,'')+SUFFIX;return t};
const cats=()=>[...new Set(T().map(t=>t.cat))].sort();
function plan(ym){const p=P()[ym]||{rows:{},def:{}};const s=settings();
  p.def=Object.assign({},SEED_TRAIN_DEFAULTS,{name:s.name||'',designation:s.designation||SEED_TRAIN_DEFAULTS.designation},p.def||{});p.rows=p.rows||{};return p}

function topicsView(v){
  const ts=T(),q=UI.q.toLowerCase();
  const list=ts.filter(t=>(UI.cat==='All'||t.cat===UI.cat)&&(!q||t.text.toLowerCase().includes(q))).sort((a,b)=>(a.last||'').localeCompare(b.last||'')||a.text.localeCompare(b.text));
  let h=topBar('Docs Hub','<button class="plus" data-a="add" aria-label="Add topic">'+IC.plus+'</button>')+'<div class="eyebrow">Training Topics</div><h1>Daily 15-minute topics</h1>';
  h+='<div class="seg"><button data-a="tab" data-v="topics" aria-pressed="true">Topic bank · '+ts.length+'</button><button data-a="tab" data-v="plan" aria-pressed="false">Monthly plan</button></div>';
  h+='<input class="field" id="tq" type="search" placeholder="Search topics" value="'+esc(UI.q)+'" style="margin-bottom:10px">';
  h+='<div class="chips">'+['All'].concat(cats()).map(c=>'<button class="chip" data-a="cat" data-v="'+esc(c)+'" aria-pressed="'+(UI.cat===c)+'">'+esc(c)+'</button>').join('')+'</div>';
  h+='<div class="list" id="tlist">'+(list.length?list.map(t=>'<button class="row" data-a="edit" data-id="'+t.id+'"><span class="t"><b>'+esc(t.text)+'</b><span>'+esc(t.cat)+' · '+(t.last?'last used '+dot(t.last):'not used yet')+'</span></span></button>').join(''):'<div class="empty">No topics match.</div>')+'</div>';
  v.innerHTML=h;
}
function planView(v){
  const ym=UI.ym||(UI.ym=curYM()),p=plan(ym),ts=T(),byCat={};ts.forEach(t=>{(byCat[t.cat]=byCat[t.cat]||[]).push(t)});
  const days=daysOf(ym),filled=days.filter(d=>p.rows[d]).length;
  const opts=sel=>'<option value="">— No training —</option>'+Object.keys(byCat).sort().map(c=>'<optgroup label="'+esc(c)+'">'+byCat[c].map(t=>'<option value="'+t.id+'"'+(t.id===sel?' selected':'')+'>'+esc(t.text.replace(/^How to /,'').replace(SUFFIX,''))+'</option>').join('')+'</optgroup>').join('');
  let h=topBar('Docs Hub')+'<div class="eyebrow">Training Topics</div><h1>Monthly plan</h1>';
  h+='<div class="seg"><button data-a="tab" data-v="topics" aria-pressed="false">Topic bank · '+ts.length+'</button><button data-a="tab" data-v="plan" aria-pressed="true">Monthly plan</button></div>';
  h+='<div class="card"><label class="lb" for="pm" style="margin-top:0">Month</label><input class="field" id="pm" type="month" value="'+ym+'">'+
    '<div class="btns"><button class="btn primary" data-a="auto">Auto-fill</button><button class="btn" data-a="swap">'+(UI.swap?'Tap 2 days…':'Swap two days')+'</button><button class="btn" data-a="clear">Clear</button></div>'+
    '<p class="hint">'+filled+' of '+days.length+' days planned. Auto-fill mixes categories, never repeats a topic and prefers topics unused the longest.</p></div>';
  h+='<div class="sect">Details on every row</div><div class="card">'+[['name','Name'],['department','Department'],['designation','Designation'],['venue','Venue'],['time','Time'],['duration','Duration']].map(([k,l])=>'<label class="lb">'+l+'</label><input class="field" data-def="'+k+'" value="'+esc(p.def[k])+'"'+(k==='name'&&!p.def.name?' placeholder="Set your name in Docs Hub settings"':'')+'>').join('')+'</div>';
  h+='<div class="sect">Days</div><div class="list">'+days.map(d=>{const wd=new Date(d+'T00:00:00').getDay();return '<div class="pr'+(UI.swap===d?' pick':'')+(wd===0||wd===6?' wkend':'')+'" data-day="'+d+'"><span class="d" data-a="pickday" data-v="'+d+'"><b>'+WD[wd]+' '+(+d.slice(8))+'</b>'+dot(d)+'</span><select data-row="'+d+'" aria-label="Topic for '+dot(d)+'">'+opts(p.rows[d]||'')+'</select></div>'}).join('')+'</div>';
  h+='<div class="btns"><button class="btn primary" data-a="save">Save plan</button><button class="btn" data-a="xlsx">Excel</button><button class="btn" data-a="pdf">PDF calendar</button></div><p class="hint">Saving marks each topic as used on its date.</p>';
  v.innerHTML=h;
}
function storePlan(ym,p){const all=P();all[ym]={rows:p.rows,def:p.def};setP(all)}
function autoFill(ym){
  const p=plan(ym),days=daysOf(ym),ts=T();const used=new Set();
  const q={};ts.slice().sort((a,b)=>(a.last||'').localeCompare(b.last||'')||Math.random()-.5).forEach(t=>{(q[t.cat]=q[t.cat]||[]).push(t)});
  let order=Object.keys(q).sort((a,b)=>q[b].length-q[a].length);let ci=0;
  p.rows={};
  days.forEach(d=>{
    for(let tries=0;tries<order.length;tries++){const c=order[ci%order.length];ci++;const t=(q[c]||[]).find(x=>!used.has(x.id));if(t){used.add(t.id);p.rows[d]=t.id;return}}
    const t=ts.find(x=>!used.has(x.id))||ts[Math.floor(Math.random()*ts.length)];if(t){used.add(t.id);p.rows[d]=t.id}
  });
  storePlan(ym,p);
}
function planRows(ym){const p=plan(ym),ts=T();return daysOf(ym).filter(d=>p.rows[d]).map(d=>({date:d,topic:(ts.find(t=>t.id===p.rows[d])||{}).text||'',def:p.def}))}
async function exportXlsx(ym){
  const rows=planRows(ym);if(!rows.length){toast('Plan some days first');return}
  const wb=new ExcelJS.Workbook();const ws=wb.addWorksheet('Training '+ym);
  const H=['DATE','TOPIC','NAME','DEPARTMENT','DESIGNATION','VENUE','TIME','DURATION'];
  ws.addRow(H);rows.forEach(r=>ws.addRow([dot(r.date),r.topic,r.def.name,r.def.department,r.def.designation,r.def.venue,r.def.time,r.def.duration]));
  [12,62,16,26,18,12,10,11].forEach((w,i)=>ws.getColumn(i+1).width=w);
  ws.getRow(1).eachCell(c=>{c.font={name:'Arial',bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF1F4E3D'}};c.alignment={vertical:'middle'}});
  ws.eachRow((row,i)=>{if(i>1)row.eachCell(c=>{c.font={name:'Arial',size:10};c.alignment={vertical:'middle',wrapText:true}})});
  ws.views=[{state:'frozen',ySplit:1}];
  const buf=await wb.xlsx.writeBuffer();
  saveFile('OXA-OSL_TrainingPlan_'+ym+'.xlsx',new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
}
function exportPdf(ym){
  const p=plan(ym),ts=T(),[y,m]=ym.split('-').map(Number);
  const {jsPDF}=window.jspdf;const doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
  const W=297,M=10,cw=(W-2*M)/7;
  doc.setFont('helvetica','bold');doc.setFontSize(16);doc.text('Daily Training Plan · '+MON[m-1]+' '+y,M,14);
  doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(90);
  doc.text([p.def.department,p.def.venue,p.def.time,p.def.duration].filter(Boolean).join('  ·  ')+(p.def.name?'  ·  '+p.def.name:''),M,20);
  const first=(new Date(y,m-1,1).getDay()+6)%7,n=new Date(y,m,0).getDate(),weeks=Math.ceil((first+n)/7),top=30,rh=(210-top-12)/weeks;
  doc.setTextColor(20);doc.setFont('helvetica','bold');doc.setFontSize(9);
  ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].forEach((d,i)=>doc.text(d,M+i*cw+2,top-2));
  doc.setDrawColor(180);
  for(let wk=0;wk<weeks;wk++)for(let i=0;i<7;i++){
    const x=M+i*cw,yy=top+wk*rh,day=wk*7+i-first+1;doc.rect(x,yy,cw,rh);
    if(day<1||day>n)continue;const iso=ym+'-'+pad(day),t=ts.find(z=>z.id===p.rows[iso]);
    doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(31,78,61);doc.text(String(day),x+2,yy+5);
    if(t){doc.setFont('helvetica','normal');doc.setFontSize(7.6);doc.setTextColor(20);
      const lines=doc.splitTextToSize(t.text.replace(SUFFIX,''),cw-4).slice(0,Math.floor((rh-12)/3.2));doc.text(lines,x+2,yy+10);
      doc.setFontSize(6.8);doc.setTextColor(110);doc.text([p.def.time,p.def.venue].filter(Boolean).join(' · '),x+2,yy+rh-2.5)}
  }
  doc.setFontSize(7.5);doc.setTextColor(130);doc.text('All topics as per OXA & OSL Standard',M,205);
  saveFile('OXA-OSL_TrainingCalendar_'+ym+'.pdf',doc.output('blob'));
}
function editSheet(t,isNew){
  sheet(isNew?'New topic':'Edit topic',
    '<label class="lb" for="eC">Category</label><input class="field" id="eC" list="catl" value="'+esc(t.cat)+'"><datalist id="catl">'+cats().map(c=>'<option value="'+esc(c)+'">').join('')+'</datalist>'+
    '<label class="lb" for="eT">Topic</label><textarea class="field" id="eT" rows="3" autofocus>'+esc(t.text)+'</textarea>'+
    '<p class="hint">Every topic follows "How to … as per OXA & OSL Standard". It is fixed for you when you save.</p>'+(t.last?'<p class="hint">Last used '+dot(t.last)+'</p>':''),
    {save:o=>{const txt=o.querySelector('#eT').value.trim();if(!txt){toast('Write the topic');return false}
      const ts=T(),nt={id:t.id||uid(),cat:o.querySelector('#eC').value.trim()||'Work Practice',text:normTopic(txt),last:t.last||''};
      const i=ts.findIndex(x=>x.id===nt.id);if(i>=0)ts[i]=nt;else ts.push(nt);setT(ts);render();toast('Saved')},
     del:isNew?null:()=>{const before=T();setT(T().filter(x=>x.id!==t.id));render();toast('Topic deleted',()=>{setT(before);render()})}});
}
DH.tools.training={render(v,sub){
  if(sub[0]==='plan')planView(v);else topicsView(v);
  v.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;const ym=UI.ym||curYM();
    if(a==='tab'){UI.swap=null;DH.go(['training'].concat(b.dataset.v==='plan'?['plan']:[]))}
    else if(a==='cat'){UI.cat=b.dataset.v;render()}
    else if(a==='add')editSheet({cat:UI.cat==='All'?'':UI.cat,text:''},true);
    else if(a==='edit')editSheet(T().find(x=>x.id===b.dataset.id),false);
    else if(a==='auto'){autoFill(ym);render();toast('Month filled')}
    else if(a==='clear'){const before=P();const p=plan(ym);p.rows={};storePlan(ym,p);render();toast('Plan cleared',()=>{setP(before);render()})}
    else if(a==='swap'){UI.swap=UI.swap?null:'';render();if(UI.swap==='')toast('Tap the first day, then the second')}
    else if(a==='pickday'&&UI.swap!=null){const d=b.dataset.v;if(!UI.swap){UI.swap=d;render();return}
      const p=plan(ym),x=p.rows[UI.swap];p.rows[UI.swap]=p.rows[d];p.rows[d]=x;if(!p.rows[UI.swap])delete p.rows[UI.swap];if(!p.rows[d])delete p.rows[d];storePlan(ym,p);UI.swap=null;render();toast('Days swapped')}
    else if(a==='save'){const p=plan(ym);storePlan(ym,p);const ts=T();Object.entries(p.rows).forEach(([d,id])=>{const t=ts.find(x=>x.id===id);if(t&&(!t.last||t.last<d))t.last=d});setT(ts);toast('Plan saved · topics marked used')}
    else if(a==='xlsx')await exportXlsx(ym);
    else if(a==='pdf')exportPdf(ym);
  };
  v.oninput=e=>{const t=e.target;if(t.id==='tq'){UI.q=t.value;const pos=t.selectionStart;topicsView(v);const n=$('#tq');n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}};
  v.onchange=e=>{const t=e.target,ym=UI.ym||curYM();
    if(t.id==='pm'&&t.value){UI.ym=t.value;render()}
    else if(t.dataset.row){const p=plan(ym);if(t.value)p.rows[t.dataset.row]=t.value;else delete p.rows[t.dataset.row];storePlan(ym,p)}
    else if(t.dataset.def){const p=plan(ym);p.def[t.dataset.def]=t.value;storePlan(ym,p)}};
}};
})();
