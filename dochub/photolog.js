/* Docs Hub · Photo Log. Sections → logs (topic + rooms) → 4 photo slots per room, finished date, notes. */
"use strict";
(function(){
const SL=['b1','b2','a1','a2'],SLN={b1:'Before 1',b2:'Before 2',a1:'After 1',a2:'After 2'};
const D=()=>store.get('photolog',{sections:[]});const setD=d=>store.set('photolog',d);
const UI={q:'',f:'all'};
const MON3=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dmy=iso=>iso?(+iso.slice(8))+'-'+MON3[+iso.slice(5,7)-1]+'-'+iso.slice(0,4):'';
const newLog=sec=>({id:uid(),topic:'New log',created:isoToday(),rooms:sec.rooms.map(no=>({id:uid(),no:String(no)}))});
const done=l=>l.rooms.filter(r=>r.fin).length;
function parseRooms(txt){const out=[];String(txt).split(/[,\s]+/).forEach(p=>{const m=p.match(/^(\d+)\s*-\s*(\d+)$/);if(m){let a=+m[1],b=+m[2];if(b<a)[a,b]=[b,a];if(b-a<=200)for(let i=a;i<=b;i++)out.push(String(i))}else if(p.trim())out.push(p.trim())});return out}
function find(secId,logId){const d=D();const s=d.sections.find(x=>x.id===secId);const l=s&&logId?s.logs.find(x=>x.id===logId):null;return {d,s,l}}
function bar(n,t){return '<div class="pbar"><i style="width:'+(t?n/t*100:0)+'%"></i></div>'}

function home(v){
  const d=D();let h=topBar('Docs Hub','<button class="plus" data-a="addsec" aria-label="Add section">'+IC.plus+'</button>')+'<div class="eyebrow">Photo Log</div><h1>Room photo logs</h1><p class="sub">Before and after photos per room. Photos are shrunk to under 250 KB and kept on this device.</p>';
  h+='<div class="list">'+(d.sections.length?d.sections.map(s=>{const l=s.logs[s.logs.length-1];return '<button class="row" data-a="sec" data-id="'+s.id+'"><span class="t"><b>'+esc(s.name)+'</b><span>'+s.rooms.length+' rooms'+(l?' · '+done(l)+' of '+l.rooms.length+' finished in “'+esc(l.topic)+'”':'')+'</span></span><span class="n">'+s.logs.length+'</span>'+IC.chev+'</button>'}).join(''):'<div class="empty">No sections. Tap + to add one.</div>')+'</div>';
  v.innerHTML=h;
}
function section(v,secId){
  const {s}=find(secId);if(!s){DH.go(['photo']);return}
  let h=topBar('Photo Log','<button class="ib" data-a="editsec" aria-label="Edit section">✎</button><button class="plus" data-a="newlog" aria-label="New log">'+IC.plus+'</button>')+'<div class="eyebrow">Photo Log · '+s.rooms.length+' rooms</div><h1>'+esc(s.name)+'</h1>';
  h+='<div class="list">'+(s.logs.length?s.logs.slice().reverse().map(l=>'<button class="row" data-a="log" data-id="'+l.id+'"><span class="t"><b>'+esc(l.topic)+'</b><span>'+done(l)+' of '+l.rooms.length+' rooms finished · started '+dmy(l.created)+'</span>'+bar(done(l),l.rooms.length)+'</span>'+IC.chev+'</button>').join(''):'<div class="empty">No logs. Tap + for a new log with all rooms.</div>')+'</div>';
  if(s.logs.length)h+='<div class="btns"><button class="btn" data-a="xlsxsec">Excel: all logs in this section</button></div>';
  v.innerHTML=h;
}
function log(v,secId,logId){
  const {s,l}=find(secId,logId);if(!l){DH.go(['photo','s',secId]);return}
  const q=UI.q.trim().toLowerCase(),rooms=l.rooms.filter(r=>(!q||r.no.toLowerCase().includes(q))&&(UI.f==='all'||(UI.f==='done'?!!r.fin:!r.fin)));
  let h=topBar(s.name,'<button class="ib" data-a="logmenu" aria-label="Log actions">⋯</button>')+'<div class="eyebrow">'+esc(s.name)+'</div>';
  h+='<input class="field topic" id="topic" value="'+esc(l.topic)+'" aria-label="Topic / job" placeholder="Topic / job, e.g. Replanting, Dec 2026">';
  h+='<div class="prog"><span>'+done(l)+' of '+l.rooms.length+' rooms finished</span><b>'+(l.rooms.length?Math.round(done(l)/l.rooms.length*100):0)+'%</b></div>'+bar(done(l),l.rooms.length);
  h+='<div class="btns"><button class="btn primary" data-a="xlsx">Excel</button><button class="btn" data-a="pdf">PDF</button><button class="btn" data-a="bulk">Add rooms</button></div>';
  h+='<input class="field" id="rq" type="search" inputmode="numeric" placeholder="Search room number" value="'+esc(UI.q)+'" style="margin:14px 0 10px">';
  h+='<div class="seg">'+[['all','All'],['todo','Not finished'],['done','Finished']].map(([k,t])=>'<button data-a="f" data-v="'+k+'" aria-pressed="'+(UI.f===k)+'">'+t+'</button>').join('')+'</div>';
  h+=rooms.length?rooms.map(r=>'<div class="room" data-room="'+r.id+'"><div class="rh"><b>'+esc(r.no)+'</b>'+(r.fin?'<span class="tag lime">Finished '+dmy(r.fin)+'</span>':'<span class="tag">Not finished</span>')+'<span class="sp"></span><button class="ib" data-a="room" data-id="'+r.id+'" aria-label="Room '+esc(r.no)+' actions">⋯</button></div>'+
    '<div class="slots">'+SL.map(k=>PH.slot(logId+'|'+r.id+'|'+k,r[k],SLN[k])).join('')+'</div>'+
    '<div class="rf"><input class="field" type="date" data-fin="'+r.id+'" value="'+esc(r.fin||'')+'" aria-label="Finished date"><button class="btn sm" data-a="today" data-id="'+r.id+'">Finished today</button></div>'+
    '<textarea class="field" rows="2" data-notes="'+r.id+'" placeholder="Notes">'+esc(r.notes||'')+'</textarea></div>').join(''):'<div class="card empty">No rooms match.</div>';
  v.innerHTML=h;PH.hydrate(v);
}
function upd(secId,logId,fn){const d=D();const s=d.sections.find(x=>x.id===secId);const l=s&&s.logs.find(x=>x.id===logId);if(!l)return;fn(l,s);setD(d)}
function host(){const [,,secId,logId]=DH.path;
  return {get:key=>{const [lid,rid,k]=key.split('|');const {l}=find(secId,lid);const r=l&&l.rooms.find(x=>x.id===rid);return r?r[k]||null:null},
    set:(key,pid)=>{const [lid,rid,k]=key.split('|');upd(secId,lid,l=>{const r=l.rooms.find(x=>x.id===rid);if(r){if(pid)r[k]=pid;else delete r[k]}})},
    order:()=>{const {l}=find(secId,logId);return l?l.rooms.flatMap(r=>SL.map(k=>logId+'|'+r.id+'|'+k)):[]},
    group:key=>{const [lid,rid]=key.split('|');return SL.map(k=>lid+'|'+rid+'|'+k)},
    label:key=>{const [lid,rid,k]=key.split('|');const {l}=find(secId,lid);const r=l&&l.rooms.find(x=>x.id===rid);return 'Room '+(r?r.no:'')+' · '+SLN[k]},
    after:()=>{const y=scrollY;render();scrollTo(0,y)}}}

/* ---------- export ---------- */
async function photoCount(logs){let n=0;logs.forEach(l=>l.rooms.forEach(r=>SL.forEach(k=>{if(r[k])n++})));return n}
async function exportXlsx(s,logs,name){
  const n=await photoCount(logs),est=n*95*1024+30*1024;
  const go=async()=>{toast('Building Excel… '+n+' photos');
    const wb=new ExcelJS.Workbook();const used=new Set();
    for(const l of logs){let nm=(l.topic||'Log').replace(/[\\\/\?\*\[\]:]/g,' ').slice(0,28)||'Log';let k=2;while(used.has(nm))nm=nm.slice(0,25)+' '+(k++);used.add(nm);
      const ws=wb.addWorksheet(nm,{pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:'3:3',margins:{left:.4,right:.4,top:.5,bottom:.5,header:.3,footer:.3}},headerFooter:{oddFooter:'&A - Page &P of &N'}});
      const W=[12,26,26,26,26,16,36];W.forEach((w,i)=>ws.getColumn(i+1).width=w);
      ws.mergeCells('A1:G1');ws.getCell('A1').value=s.name+' · Room Photo Log';ws.getCell('A1').font={name:'Arial',bold:true,size:14,color:{argb:'FF1F4E3D'}};ws.getRow(1).height=24;
      ws.mergeCells('A2:G2');ws.getCell('A2').value='Topic / Job: '+(l.topic||'')+'   ·   Exported '+dmy(isoToday());ws.getCell('A2').font={name:'Arial',size:10,italic:true};
      const hr=ws.getRow(3);['Room No.','Before 1','Before 2','After 1','After 2','Finished date','Notes'].forEach((t,i)=>{const c=hr.getCell(i+1);c.value=t;c.font={name:'Arial',bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF1F4E3D'}};c.alignment={horizontal:'center',vertical:'middle'}});hr.height=20;
      ws.views=[{state:'frozen',ySplit:3}];
      for(let i=0;i<l.rooms.length;i++){const r=l.rooms[i],row=ws.getRow(4+i);row.height=105;
        row.getCell(1).value=r.no;if(r.fin){row.getCell(6).value=new Date(r.fin+'T00:00:00');row.getCell(6).numFmt='dd-mmm-yyyy'}row.getCell(7).value=r.notes||'';
        for(let c=1;c<=7;c++){const cell=row.getCell(c);cell.font={name:'Arial',size:10};cell.alignment={vertical:'middle',horizontal:c===7?'left':'center',wrapText:true};cell.border={top:{style:'thin',color:{argb:'FFCCCCCC'}},bottom:{style:'thin',color:{argb:'FFCCCCCC'}},left:{style:'thin',color:{argb:'FFCCCCCC'}},right:{style:'thin',color:{argb:'FFCCCCCC'}}};if(i%2)cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF2F7F4'}}}
        for(let j=0;j<4;j++){const pid=r[SL[j]];if(!pid)continue;const buf=await PH.exportJpeg(pid,800);if(!buf)continue;
          const id=wb.addImage({buffer:buf,extension:'jpeg'});const cw=26*7+5,ch=140,iw=176,ih=132,ox=(cw-iw)/2/cw,oy=(ch-ih)/2/ch;
          ws.addImage(id,{tl:{col:1+j+ox,row:3+i+oy},br:{col:2+j-ox,row:4+i-oy},editAs:'twoCell'})}}
    }
    const buf=await wb.xlsx.writeBuffer();saveFile(name+'.xlsx',new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));toast('Excel ready · '+PH.mb(buf.byteLength))};
  if(est>25*1048576){sheet('Large file','<p class="hint" style="margin:0">'+n+' photos, about '+PH.mb(est)+'. Files over 25 MB can be slow to email. Export one log at a time to keep them smaller.</p>',{saveLabel:'Export anyway',save:()=>{go()}})}
  else{toast('About '+PH.mb(est)+' · '+n+' photos');await go()}
}
const b2d=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return 'data:image/jpeg;base64,'+btoa(s)};
async function exportPdf(s,l){
  toast('Building PDF…');const {jsPDF}=window.jspdf;const doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
  const M=10,cols=[18,48,48,48,48,24,43],cx=[M];cols.forEach((w,i)=>cx.push(cx[i]+w));const RH=34,per=5;
  const head=pg=>{doc.setFont('helvetica','bold');doc.setFontSize(13);doc.setTextColor(31,78,61);doc.text('OXA · '+s.name+' · Room Photo Log',M,12);
    doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(80);doc.text('Topic / Job: '+(l.topic||'')+'    Exported '+dmy(isoToday()),M,17.5);
    doc.setFillColor(31,78,61);doc.rect(M,21,277,8,'F');doc.setTextColor(255);doc.setFont('helvetica','bold');doc.setFontSize(9);
    ['Room No.','Before 1','Before 2','After 1','After 2','Finished','Notes'].forEach((t,i)=>doc.text(t,cx[i]+2,26.3));
    doc.setFont('helvetica','normal');doc.setTextColor(120);doc.setFontSize(8);doc.text('Page '+pg+' of '+Math.max(1,Math.ceil(l.rooms.length/per)),M+277,205,{align:'right'})};
  for(let i=0;i<l.rooms.length;i++){const pi=Math.floor(i/per);if(i%per===0){if(i)doc.addPage();head(pi+1)}
    const r=l.rooms[i],y=29+(i%per)*RH;doc.setDrawColor(200);doc.rect(M,y,277,RH);cx.slice(1,-1).forEach(x=>doc.line(x,y,x,y+RH));
    doc.setTextColor(20);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(r.no,cx[0]+2,y+RH/2+1.5);doc.setFont('helvetica','normal');doc.setFontSize(8.5);
    for(let j=0;j<4;j++){const pid=r[SL[j]];if(!pid)continue;const u8=await PH.exportJpeg(pid,640);if(u8)doc.addImage(b2d(u8),'JPEG',cx[1+j]+2,y+1.5,41.3,31)}
    if(r.fin)doc.text(dmy(r.fin),cx[5]+2,y+RH/2+1);if(r.notes)doc.text(doc.splitTextToSize(r.notes,cols[6]-4).slice(0,7),cx[6]+2,y+5)}
  if(!l.rooms.length)head(1);
  saveFile('OXA_RoomPhotoLog_'+s.name.replace(/[^A-Za-z0-9]+/g,'')+'_'+isoToday()+'.pdf',doc.output('blob'));toast('PDF ready')
}
function fname(s,l){return 'OXA_RoomPhotoLog_'+s.name.replace(/[^A-Za-z0-9]+/g,'')+(l?'_'+String(l.topic||'Log').replace(/[^A-Za-z0-9]+/g,'-').slice(0,30):'')+'_'+isoToday()}

DH.tools.photo={render(v,sub){
  if(sub[0]==='s')section(v,sub[1]);else if(sub[0]==='l')log(v,sub[1],sub[2]);else home(v);
  if(sub[0]==='l')PH.bind(v,host());
  v.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;const [,,secId,logId]=DH.path;
    if(a==='sec'){UI.q='';UI.f='all';DH.go(['photo','s',b.dataset.id])}
    else if(a==='log'){UI.q='';UI.f='all';DH.go(['photo','l',DH.path[2],b.dataset.id])}
    else if(a==='addsec')sheet('New section','<label class="lb">Name</label><input class="field" id="sn" autofocus><label class="lb">Room numbers</label><textarea class="field" id="sr" rows="3" placeholder="401-405, 409"></textarea>',
      {save:o=>{const n=o.querySelector('#sn').value.trim();if(!n)return false;const d=D(),s={id:uid(),name:n,rooms:parseRooms(o.querySelector('#sr').value),logs:[]};s.logs.push(newLog(s));d.sections.push(s);setD(d);render()}});
    else if(a==='editsec'){const {s}=find(secId);sheet('Edit section','<label class="lb">Name</label><input class="field" id="sn" value="'+esc(s.name)+'"><label class="lb">Rooms for new logs</label><textarea class="field" id="sr" rows="4">'+esc(s.rooms.join(', '))+'</textarea><p class="hint">Changes apply to new logs. Existing logs keep their rooms. Deleting the section deletes its logs.</p>',
      {save:o=>{const d=D(),x=d.sections.find(z=>z.id===secId);x.name=o.querySelector('#sn').value.trim()||x.name;x.rooms=parseRooms(o.querySelector('#sr').value);setD(d);render()},
       del:()=>{const before=D();const d=D();d.sections=d.sections.filter(z=>z.id!==secId);setD(d);DH.go(['photo']);toast('Section deleted',()=>{setD(before);DH.go(['photo','s',secId])});
       setTimeout(()=>{if(D().sections.some(z=>z.id===secId))return;const s0=before.sections.find(z=>z.id===secId);if(s0)s0.logs.forEach(l=>l.rooms.forEach(r=>SL.forEach(k=>r[k]&&PH.del(r[k]))))},10500)}})}
    else if(a==='newlog'){const d=D(),s=d.sections.find(z=>z.id===secId),l=newLog(s);s.logs.push(l);setD(d);DH.go(['photo','l',secId,l.id])}
    else if(a==='xlsxsec'){const {s}=find(secId);await exportXlsx(s,s.logs,fname(s))}
    else if(a==='xlsx'){const {s,l}=find(secId,logId);await exportXlsx(s,[l],fname(s,l))}
    else if(a==='pdf'){const {s,l}=find(secId,logId);await exportPdf(s,l)}
    else if(a==='f'){UI.f=b.dataset.v;render()}
    else if(a==='today'){upd(secId,logId,l=>{l.rooms.find(r=>r.id===b.dataset.id).fin=isoToday()});const y=scrollY;render();scrollTo(0,y)}
    else if(a==='bulk')sheet('Add rooms','<textarea class="field" id="br" rows="3" placeholder="401-405, 409" autofocus></textarea><p class="hint">Use commas and ranges. Rooms already in this log are skipped.</p>',
      {save:o=>{const list=parseRooms(o.querySelector('#br').value);let n=0;upd(secId,logId,l=>{list.forEach(no=>{if(!l.rooms.some(r=>r.no===no)){l.rooms.push({id:uid(),no});n++}})});render();toast(n+' room'+(n===1?'':'s')+' added')}});
    else if(a==='logmenu'){const {l}=find(secId,logId);const o=sheet('Log',
        '<div class="btns" style="flex-direction:column"><button class="btn wide" data-m="dup">Duplicate log (rooms only, no photos)</button><button class="btn danger wide" data-m="del">Delete log</button></div>');
      o.addEventListener('click',ev=>{const m=ev.target.closest('[data-m]');if(!m)return;o.remove();
        if(m.dataset.m==='dup'){const d=D(),s=d.sections.find(z=>z.id===secId),n={id:uid(),topic:l.topic+' (copy)',created:isoToday(),rooms:l.rooms.map(r=>({id:uid(),no:r.no}))};s.logs.push(n);setD(d);DH.go(['photo','l',secId,n.id])}
        else{const before=D(),d=D(),s=d.sections.find(z=>z.id===secId);s.logs=s.logs.filter(z=>z.id!==logId);setD(d);DH.go(['photo','s',secId]);
          toast('Log deleted',()=>{setD(before);DH.go(['photo','l',secId,logId])});setTimeout(()=>purge(before,secId,logId),10500)}})}
    else if(a==='room'){const rid=b.dataset.id;const o=sheet('Room',
        '<div class="btns" style="flex-direction:column"><button class="btn wide" data-m="cmp">Before and after side by side</button><button class="btn wide" data-m="up">Move up</button><button class="btn wide" data-m="down">Move down</button><button class="btn danger wide" data-m="del">Delete room</button></div>');
      o.addEventListener('click',ev=>{const m=ev.target.closest('[data-m]');if(!m)return;o.remove();const k=m.dataset.m;
        if(k==='cmp'){compare(secId,logId,rid);return}
        if(k==='del'){const before=D();let gone=null;upd(secId,logId,l=>{gone=l.rooms.find(r=>r.id===rid);l.rooms=l.rooms.filter(r=>r.id!==rid)});render();toast('Room deleted',()=>{setD(before);render()});
          setTimeout(()=>{if(!D().sections.some(s=>s.logs.some(l=>l.rooms.some(r=>r.id===rid))))SL.forEach(x=>gone&&gone[x]&&PH.del(gone[x]))},10500);return}
        upd(secId,logId,l=>{const i=l.rooms.findIndex(r=>r.id===rid),j=k==='up'?i-1:i+1;if(j<0||j>=l.rooms.length)return;const t=l.rooms[i];l.rooms[i]=l.rooms[j];l.rooms[j]=t});render()})}
  };
  v.oninput=e=>{const t=e.target,[,,secId,logId]=DH.path;
    if(t.id==='topic')upd(secId,logId,l=>{l.topic=t.value});
    else if(t.dataset.notes)upd(secId,logId,l=>{l.rooms.find(r=>r.id===t.dataset.notes).notes=t.value});
    else if(t.id==='rq'){UI.q=t.value;const pos=t.selectionStart;render();const n=$('#rq');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}}};
  v.onchange=e=>{const t=e.target,[,,secId,logId]=DH.path;if(t.dataset.fin){upd(secId,logId,l=>{l.rooms.find(r=>r.id===t.dataset.fin).fin=t.value});const y=scrollY;render();scrollTo(0,y)}};
}};
function purge(before,secId,logId){const s=before.sections.find(z=>z.id===secId),l=s&&s.logs.find(z=>z.id===logId);if(!l)return;
  if(D().sections.some(x=>x.logs.some(y=>y.id===logId)))return;l.rooms.forEach(r=>SL.forEach(k=>r[k]&&PH.del(r[k])))}
async function compare(secId,logId,rid){const {l}=find(secId,logId),r=l.rooms.find(x=>x.id===rid);
  const img=async pid=>{if(!pid)return '<div class="cmpx">No photo</div>';const p=await PH.get(pid);return p?'<img alt="" src="'+URL.createObjectURL(p.thumb)+'">':''};
  sheet('Room '+r.no+' · before and after','<div class="cmp"><div><small>Before</small>'+await img(r.b1||r.b2)+'</div><div><small>After</small>'+await img(r.a1||r.a2)+'</div></div>')}
})();
