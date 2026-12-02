/* Docs Hub · Action Plan. Walkthrough observations → tracked jobs with status, owner, target date and photo proof. */
"use strict";
(function(){
const PROPS={OXA:'OBLU XPERIENCE Ailafushi',OSL:'OBLU SELECT Lobigili'};
const ST=ACTION_STATUS,STC={'Not Started':'st-ns','In Progress':'st-ip','On Hold':'st-oh','Done':'st-dn'};
const D=()=>store.get('action',{OXA:{walks:[]},OSL:{walks:[]}});const setD=d=>store.set('action',d);
const UI={prop:'OXA',f:'all',q:''};
const MON3=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dmy=iso=>iso?(+iso.slice(8))+'-'+MON3[+iso.slice(5,7)-1]+'-'+iso.slice(0,4):'';
const overdue=x=>x.target&&x.status!=='Done'&&x.target<isoToday();
function counts(w){const c={total:w.lines.length,'Done':0,'In Progress':0,'Not Started':0,'On Hold':0,over:0};w.lines.forEach(x=>{c[x.status||'Not Started']++;if(overdue(x))c.over++});c.pct=c.total?Math.round(c.Done/c.total*100):0;return c}
function getW(prop,wid){const d=D();const w=(d[prop]||{walks:[]}).walks.find(x=>x.id===wid);return {d,w}}
function upd(prop,wid,fn){const d=D();const w=d[prop].walks.find(x=>x.id===wid);if(!w)return;fn(w);setD(d)}

function home(v){
  const d=D(),ws=(d[UI.prop]||{walks:[]}).walks.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  let h=topBar('Docs Hub','<button class="plus" data-a="newwalk" aria-label="New walkthrough">'+IC.plus+'</button>')+'<div class="eyebrow">Action Plan</div><h1>Walkthrough actions</h1><p class="sub">Every observation becomes a tracked job: what, who, by when, and photo proof.</p>';
  h+='<div class="seg">'+Object.keys(PROPS).map(p=>'<button data-a="prop" data-v="'+p+'" aria-pressed="'+(UI.prop===p)+'">'+p+'</button>').join('')+'</div><p class="hint" style="margin:-4px 2px 12px">'+PROPS[UI.prop]+'</p>';
  h+='<div class="list">'+(ws.length?ws.map((w,i)=>{const c=counts(w);return '<button class="row" data-a="walk" data-id="'+w.id+'"><span class="t"><b>'+(i===0?'Current · ':'')+dmy(w.date)+'</b><span>By '+esc(w.by||'—')+' · '+c.total+' lines · '+c.pct+'% done'+(c.over?' · '+c.over+' overdue':'')+'</span><div class="pbar"><i style="width:'+c.pct+'%"></i></div></span>'+IC.chev+'</button>'}).join(''):'<div class="empty">No walkthroughs yet. Tap + to start one.</div>')+'</div>';
  if(D().OXA.walks.length||D().OSL.walks.length)h+='<div class="btns"><button class="btn" data-a="xlsxboth">Excel: latest OXA + OSL</button></div>';
  v.innerHTML=h;
}
function walk(v,prop,wid){
  const {w}=getW(prop,wid);if(!w){DH.go(['action']);return}const c=counts(w),q=UI.q.trim().toLowerCase();
  const lines=w.lines.map((x,i)=>Object.assign({},x,{no:i+1})).filter(x=>(UI.f==='all'||(UI.f==='over'?overdue(x):(x.status||'Not Started')===UI.f))&&(!q||String(x.loc||'').toLowerCase().includes(q)));
  let h=topBar('Action Plan','<button class="ib" data-a="walkmenu" aria-label="Walkthrough actions">⋯</button>')+'<div class="eyebrow">'+prop+' · '+esc(PROPS[prop])+'</div><h1>Walkthrough '+dmy(w.date)+'</h1><p class="sub">By '+esc(w.by||'—')+'</p>';
  h+='<div class="sum"><div><b>'+c.total+'</b><span>Total</span></div><div class="dn"><b>'+c.Done+'</b><span>Done</span></div><div class="ip"><b>'+c['In Progress']+'</b><span>In progress</span></div><div class="ns"><b>'+c['Not Started']+'</b><span>Not started</span></div><div class="oh"><b>'+c['On Hold']+'</b><span>On hold</span></div><div class="pc"><b>'+c.pct+'%</b><span>Complete</span></div></div>';
  if(c.over)h+='<div class="over-banner">'+c.over+' overdue</div>';
  h+='<div class="btns"><button class="btn primary" data-a="addline">Add line</button><button class="btn" data-a="xlsx">Excel</button><button class="btn" data-a="pdf">PDF</button></div>';
  h+='<input class="field" id="aq" type="search" placeholder="Search location" value="'+esc(UI.q)+'" style="margin:14px 0 10px">';
  h+='<div class="chips">'+[['all','All'],['over','Overdue']].concat(ST.map(s=>[s,s])).map(([k,t])=>'<button class="chip" data-a="f" data-v="'+esc(k)+'" aria-pressed="'+(UI.f===k)+'">'+t+'</button>').join('')+'</div>';
  h+=lines.length?lines.map(x=>{const od=overdue(x);return '<div class="aline '+(STC[x.status||'Not Started'])+'" data-line="'+x.id+'"><div class="rh"><b>No. '+x.no+'</b>'+(od?'<span class="tag od">Overdue</span>':'')+'<span class="sp"></span><button class="ib" data-a="line" data-id="'+x.id+'" aria-label="Line '+x.no+' actions">⋯</button></div>'+
    '<div class="slots two">'+PH.slot(wid+'|'+x.id+'|before',x.before,'Photo before')+PH.slot(wid+'|'+x.id+'|after',x.after,'Photo after')+'</div>'+
    '<label class="lb">Location / Area</label><input class="field" data-f="loc" value="'+esc(x.loc||'')+'">'+
    '<label class="lb">Concern / Observation</label><textarea class="field" rows="2" data-f="concern">'+esc(x.concern||'')+'</textarea>'+
    '<label class="lb">Action required</label><textarea class="field" rows="2" data-f="action">'+esc(x.action||'')+'</textarea>'+
    '<div class="two-col"><div><label class="lb">Responsible</label><input class="field" data-f="resp" value="'+esc(x.resp||'')+'"></div><div><label class="lb">Target date</label><input class="field'+(od?' od':'')+'" type="date" data-f="target" value="'+esc(x.target||'')+'"></div></div>'+
    '<label class="lb">Status</label><select class="field stsel" data-f="status">'+ST.map(s=>'<option'+((x.status||'Not Started')===s?' selected':'')+'>'+s+'</option>').join('')+'</select>'+
    '<label class="lb">Remarks / Update</label><textarea class="field" rows="2" data-f="remarks">'+esc(x.remarks||'')+'</textarea></div>'}).join(''):'<div class="card empty">'+(w.lines.length?'No lines match.':'No lines yet. Tap Add line.')+'</div>';
  v.innerHTML=h;PH.hydrate(v);
}
function host(){const [,,prop,wid]=DH.path;
  return {get:key=>{const [w0,lid,k]=key.split('|');const {w}=getW(prop,w0);const x=w&&w.lines.find(y=>y.id===lid);return x?x[k]||null:null},
    set:(key,pid)=>{const [w0,lid,k]=key.split('|');upd(prop,w0,w=>{const x=w.lines.find(y=>y.id===lid);if(x){if(pid)x[k]=pid;else delete x[k]}})},
    order:()=>{const {w}=getW(prop,wid);return w?w.lines.flatMap(x=>[wid+'|'+x.id+'|before',wid+'|'+x.id+'|after']):[]},
    group:key=>{const [w0,lid]=key.split('|');return [w0+'|'+lid+'|before',w0+'|'+lid+'|after']},
    label:key=>{const [w0,lid,k]=key.split('|');const {w}=getW(prop,w0);const i=w?w.lines.findIndex(y=>y.id===lid):-1;return 'No. '+(i+1)+' · Photo '+k},
    after:()=>{const y=scrollY;render();scrollTo(0,y)}}}

/* ---------- export ---------- */
async function exportXlsx(sets,name){
  toast('Building Excel…');const wb=new ExcelJS.Workbook();
  for(const {prop,w} of sets){
    const ws=wb.addWorksheet(prop,{pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:'5:5',margins:{left:.4,right:.4,top:.5,bottom:.5,header:.3,footer:.3}},headerFooter:{oddFooter:'&A - Page &P of &N'}});
    const W=[6,24,22,34,34,16,13,13,24,30];W.forEach((x,i)=>ws.getColumn(i+1).width=x);
    ws.mergeCells('A1:J1');ws.getCell('A1').value=PROPS[prop]+' ('+prop+') · Walkthrough Action Plan';ws.getCell('A1').font={name:'Arial',bold:true,size:14,color:{argb:'FF1F4E3D'}};ws.getRow(1).height=24;
    ws.mergeCells('A2:J2');ws.getCell('A2').value='Walkthrough by: '+(w.by||'')+'   ·   Date: '+dmy(w.date)+'   ·   Exported '+dmy(isoToday());ws.getCell('A2').font={name:'Arial',size:10,italic:true};
    const n=w.lines.length,first=6,last=Math.max(first,first+n-1),rng='H'+first+':H'+last;
    const labels=[['Total','=COUNTA(C'+first+':C'+last+')'],['Done','=COUNTIF('+rng+',"Done")'],['In Progress','=COUNTIF('+rng+',"In Progress")'],['Not Started','=COUNTIF('+rng+',"Not Started")'],['On Hold','=COUNTIF('+rng+',"On Hold")'],['% complete','=IF(B4=0,0,C4/B4)']];
    const c3=ws.getRow(3),c4=ws.getRow(4);labels.forEach(([t,f],i)=>{const a=c3.getCell(2+i),b=c4.getCell(2+i);a.value=t;a.font={name:'Arial',bold:true,size:9,color:{argb:'FF5E6966'}};
      b.value={formula:f.slice(1)};b.font={name:'Arial',bold:true,size:12};if(i===5)b.numFmt='0%'});
    const hr=ws.getRow(5);['No.','Photo (before)','Location / Area','Concern / Observation','Action Required','Responsible','Target Date','Status','Photo (after)','Remarks / Update'].forEach((t,i)=>{const c=hr.getCell(i+1);c.value=t;c.font={name:'Arial',bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF1F4E3D'}};c.alignment={horizontal:'center',vertical:'middle',wrapText:true}});hr.height=30;
    ws.views=[{state:'frozen',ySplit:5}];
    for(let i=0;i<n;i++){const x=w.lines[i],row=ws.getRow(first+i),od=overdue(x);row.height=105;
      const vals=[i+1,'',x.loc||'',x.concern||'',x.action||'',x.resp||'',x.target?new Date(x.target+'T00:00:00'):'',x.status||'Not Started','',x.remarks||''];
      vals.forEach((v,j)=>{const c=row.getCell(j+1);c.value=v;c.font={name:'Arial',size:10,color:od&&(j===6||j===7)?{argb:'FFC00000'}:undefined,bold:od&&j===6};c.alignment={vertical:'middle',wrapText:true,horizontal:[0,6,7].includes(j)?'center':'left'};
        c.border={top:{style:'thin',color:{argb:'FFCCCCCC'}},bottom:{style:'thin',color:{argb:'FFCCCCCC'}},left:{style:'thin',color:{argb:'FFCCCCCC'}},right:{style:'thin',color:{argb:'FFCCCCCC'}}}});
      row.getCell(7).numFmt='dd-mmm-yyyy';
      row.getCell(8).dataValidation={type:'list',allowBlank:false,formulae:['"'+ST.join(',')+'"']};
      const fill={'Done':'FFE2F2DA','In Progress':'FFFFF1D6','Not Started':'FFFBE0DE','On Hold':'FFEDEDED'}[x.status||'Not Started'];row.getCell(8).fill={type:'pattern',pattern:'solid',fgColor:{argb:fill}};
      for(const [k,col,cw] of [['before',1,24],['after',8,24]]){const pid=x[k];if(!pid)continue;const buf=await PH.exportJpeg(pid,800);if(!buf)continue;
        const id=wb.addImage({buffer:buf,extension:'jpeg'});const cwp=cw*7+5,chp=140,ih=128,iw=Math.min(cwp-8,ih*4/3),ih2=iw*3/4,ox=(cwp-iw)/2/cwp,oy=(chp-ih2)/2/chp;
        ws.addImage(id,{tl:{col:col+ox,row:first-1+i+oy},br:{col:col+1-ox,row:first+i-oy},editAs:'twoCell'})}
    }
  }
  const buf=await wb.xlsx.writeBuffer();saveFile(name+'.xlsx',new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));toast('Excel ready · '+PH.mb(buf.byteLength));
}
const b2d=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return 'data:image/jpeg;base64,'+btoa(s)};
async function exportPdf(prop,w){
  toast('Building PDF…');const {jsPDF}=window.jspdf;const doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});const c=counts(w);
  const M=10,cols=[9,38,28,44,44,22,20,20,38,14],cx=[M];cols.forEach((x,i)=>cx.push(cx[i]+x));const tw=cols.reduce((a,b)=>a+b,0),RH=32,per=5;
  const T=['No.','Photo (before)','Location / Area','Concern / Observation','Action Required','Responsible','Target','Status','Photo (after)','Remarks'];
  const pages=Math.max(1,Math.ceil(w.lines.length/per));
  const head=pg=>{doc.setFont('helvetica','bold');doc.setFontSize(13);doc.setTextColor(31,78,61);doc.text(prop+' · '+PROPS[prop]+' · Walkthrough Action Plan',M,12);
    doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(80);doc.text('By '+(w.by||'—')+' · '+dmy(w.date)+' · Total '+c.total+' · Done '+c.Done+' · In progress '+c['In Progress']+' · Not started '+c['Not Started']+' · On hold '+c['On Hold']+' · '+c.pct+'% complete · Exported '+dmy(isoToday()),M,17.5);
    doc.setFillColor(31,78,61);doc.rect(M,21,tw,8,'F');doc.setTextColor(255);doc.setFont('helvetica','bold');doc.setFontSize(7.8);T.forEach((t,i)=>doc.text(doc.splitTextToSize(t,cols[i]-2)[0],cx[i]+1.2,26.2));
    doc.setFont('helvetica','normal');doc.setTextColor(120);doc.setFontSize(8);doc.text('Page '+pg+' of '+pages,M+tw,205,{align:'right'})};
  for(let i=0;i<w.lines.length;i++){if(i%per===0){if(i)doc.addPage();head(Math.floor(i/per)+1)}
    const x=w.lines[i],y=29+(i%per)*RH,od=overdue(x);doc.setDrawColor(200);doc.rect(M,y,tw,RH);cx.slice(1,-1).forEach(z=>doc.line(z,y,z,y+RH));
    doc.setFontSize(8);doc.setTextColor(20);const tx=(t,k)=>doc.text(doc.splitTextToSize(String(t||''),cols[k]-2.4).slice(0,9),cx[k]+1.2,y+4);
    tx(i+1,0);tx(x.loc,2);tx(x.concern,3);tx(x.action,4);tx(x.resp,5);if(od)doc.setTextColor(192,0,0);tx(x.target?dmy(x.target):'',6);tx((x.status||'Not Started')+(od?' · Overdue':''),7);doc.setTextColor(20);tx(x.remarks,9);
    for(const [k,ci] of [['before',1],['after',8]]){if(!x[k])continue;const u8=await PH.exportJpeg(x[k],560);if(u8)doc.addImage(b2d(u8),'JPEG',cx[ci]+1.2,y+2,35.5,26.6)}}
  if(!w.lines.length)head(1);
  saveFile(prop+'_WalkthroughActionPlan_'+w.date+'.pdf',doc.output('blob'));toast('PDF ready');
}
function walkSheet(prop,w,isNew){
  sheet(isNew?'New walkthrough · '+prop:'Walkthrough details','<label class="lb">Walkthrough by</label><input class="field" id="wb" value="'+esc(w.by||'')+'" placeholder="e.g. GM" autofocus><label class="lb">Walkthrough date</label><input class="field" id="wd" type="date" value="'+esc(w.date||isoToday())+'">'+(isNew?'<p class="hint">Starts a fresh list. Earlier walkthroughs stay in history.</p>':''),
    {save:o=>{const d=D();const x=isNew?{id:uid(),lines:[]}:d[prop].walks.find(z=>z.id===w.id);x.by=o.querySelector('#wb').value.trim();x.date=o.querySelector('#wd').value||isoToday();if(isNew)d[prop].walks.push(x);setD(d);DH.go(['action','w',prop,x.id])},
     del:isNew?null:()=>{const before=D();const d=D();d[prop].walks=d[prop].walks.filter(z=>z.id!==w.id);setD(d);DH.go(['action']);
       toast('Walkthrough deleted',()=>{setD(before);DH.go(['action','w',prop,w.id])});setTimeout(()=>{if(!D()[prop].walks.some(z=>z.id===w.id))w.lines.forEach(x=>{PH.del(x.before);PH.del(x.after)})},10500)}});
}
DH.tools.action={render(v,sub){
  if(sub[0]==='w'){UI.prop=sub[1];walk(v,sub[1],sub[2])}else home(v);
  if(sub[0]==='w')PH.bind(v,host());
  v.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,[,,prop,wid]=DH.path;
    if(a==='prop'){UI.prop=b.dataset.v;render()}
    else if(a==='newwalk')walkSheet(UI.prop,{},true);
    else if(a==='walk'){UI.f='all';UI.q='';DH.go(['action','w',UI.prop,b.dataset.id])}
    else if(a==='walkmenu')walkSheet(prop,getW(prop,wid).w,false);
    else if(a==='addline'){upd(prop,wid,w=>w.lines.push({id:uid(),status:'Not Started'}));UI.f='all';UI.q='';render();setTimeout(()=>{const l=[...document.querySelectorAll('.aline')].pop();if(l){l.scrollIntoView({block:'start'});const i=l.querySelector('[data-f="loc"]');if(i)i.focus()}},50)}
    else if(a==='f'){UI.f=b.dataset.v;render()}
    else if(a==='xlsx'){const {w}=getW(prop,wid);await exportXlsx([{prop,w}],prop+'_WalkthroughActionPlan_'+w.date)}
    else if(a==='xlsxboth'){const d=D(),sets=[];Object.keys(PROPS).forEach(p=>{const ws=d[p].walks.slice().sort((x,y)=>(y.date||'').localeCompare(x.date||''));if(ws[0])sets.push({prop:p,w:ws[0]})});await exportXlsx(sets,'OXA-OSL_WalkthroughActionPlan_'+isoToday())}
    else if(a==='pdf'){const {w}=getW(prop,wid);await exportPdf(prop,w)}
    else if(a==='line'){const lid=b.dataset.id;const o=sheet('Line','<div class="btns" style="flex-direction:column"><button class="btn wide" data-m="up">Move up</button><button class="btn wide" data-m="down">Move down</button><button class="btn wide" data-m="dup">Duplicate</button><button class="btn danger wide" data-m="del">Delete line</button></div>');
      o.addEventListener('click',ev=>{const m=ev.target.closest('[data-m]');if(!m)return;o.remove();const k=m.dataset.m;
        if(k==='del'){const before=D();let gone=null;upd(prop,wid,w=>{gone=w.lines.find(x=>x.id===lid);w.lines=w.lines.filter(x=>x.id!==lid)});render();toast('Line deleted',()=>{setD(before);render()});
          setTimeout(()=>{const {w}=getW(prop,wid);if(gone&&!(w&&w.lines.some(x=>x.id===lid))){PH.del(gone.before);PH.del(gone.after)}},10500);return}
        upd(prop,wid,w=>{const i=w.lines.findIndex(x=>x.id===lid);if(k==='dup'){const c=Object.assign({},w.lines[i],{id:uid()});delete c.before;delete c.after;w.lines.splice(i+1,0,c)}
          else{const j=k==='up'?i-1:i+1;if(j<0||j>=w.lines.length)return;const t=w.lines[i];w.lines[i]=w.lines[j];w.lines[j]=t}});render()})}
  };
  v.oninput=e=>{const t=e.target,[,,prop,wid]=DH.path;
    if(t.id==='aq'){UI.q=t.value;const pos=t.selectionStart;render();const n=$('#aq');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}return}
    const ln=t.closest('[data-line]');if(!ln||!t.dataset.f||t.dataset.f==='status'||t.dataset.f==='target')return;upd(prop,wid,w=>{w.lines.find(x=>x.id===ln.dataset.line)[t.dataset.f]=t.value})};
  v.onchange=e=>{const t=e.target,[,,prop,wid]=DH.path;const ln=t.closest('[data-line]');if(!ln||!t.dataset.f||(t.dataset.f!=='status'&&t.dataset.f!=='target'))return;const lid=ln.dataset.line;
    upd(prop,wid,w=>{w.lines.find(x=>x.id===lid)[t.dataset.f]=t.value});const y=scrollY;render();scrollTo(0,y);
    if(t.dataset.f==='status'&&t.value==='Done'){const {w}=getW(prop,wid),x=w.lines.find(z=>z.id===lid);
      if(!x.after){const o=sheet('Add after photo?','<p class="hint" style="margin:0">This line is Done. Add an after photo as proof?</p><div class="btns"><button class="btn" data-close>Skip</button><button class="btn primary" id="addaf">Add after photo</button></div>');
        o.querySelector('#addaf').onclick=()=>{o.remove();const s=document.querySelector('.slot[data-slot="'+CSS.escape(wid+'|'+lid+'|after')+'"]');if(s)s.click()}}}};
}};
})();
