/* PR Planner · Spend tab (read-only view of raised PRs against monthly budgets).
   Uses the planner's globals: S, save, fmt, num, round2, RES, CATS, lineTotal, planned, curLines, toast, renderAll, $.
   New data lives in the same saved object S: raised, spendBudget, manual, map, show800018. */
"use strict";
const SP_ACC=['630026','800018'];
const SP_DEF={'630026':{OXA:1760.00,OSL:800.00},'800018':{OXA:124.00,OSL:104.00}};
const SP_MAPDEF={Tool:'800018',Fuel:'800018',Bags:'800018',Equipment:'800018'};
const SP_MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const SP=(()=>{const d=new Date();return {year:d.getFullYear(),month:d.getMonth(),acc:'630026'};})();
const spPad=n=>String(n).padStart(2,'0');
const spYM=(y,m)=>y+'-'+spPad(m+1);
const spEsc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function spInit(){
  try{if(!localStorage.getItem('pr.backup.pre-spend'))localStorage.setItem('pr.backup.pre-spend',JSON.stringify(S));}catch(e){}
  if(!Array.isArray(S.raised))S.raised=[];
  S.spendBudget=S.spendBudget||{};S.manual=S.manual||{};S.map=Object.assign({},SP_MAPDEF,S.map||{});
  RES.forEach(r=>{S.spendBudget[r]=S.spendBudget[r]||{};SP_ACC.forEach(a=>{S.spendBudget[r][a]=S.spendBudget[r][a]||{}});S.manual[r]=S.manual[r]||{};});
  if(typeof S.show800018!=='boolean')S.show800018=false;
}
function spAccOf(cat){return S.show800018?(S.map[cat]||'630026'):'630026';}
function spBudget(res,acc,ym){const v=S.spendBudget[res][acc][ym];return v!=null&&v!==''&&isFinite(+v)?+v:SP_DEF[acc][res];}
function spRaised(res,ym){return S.raised.filter(r=>r.res===res&&String(r.date).slice(0,7)===ym);}
function spSpent(res,acc,ym){
  let s=0;spRaised(res,ym).forEach(r=>r.lines.forEach(l=>{if(spAccOf(l.c)===acc)s+=lineTotal(l)}));
  const m=(S.manual[res][ym]||{})[acc];if(m!=null&&m!==''&&isFinite(+m))s+=+m;
  return round2(s);
}
function spYear(res,acc,y){
  let cb=0,cs=0;const rows=[];
  for(let m=0;m<12;m++){const ym=spYM(y,m),b=spBudget(res,acc,ym),s=spSpent(res,acc,ym);cb+=b;cs+=s;rows.push({m,ym,b,s,bal:round2(b-s),run:round2(cb-cs)});}
  return rows;
}
function spMonthsLeft(y){const d=new Date(),cy=d.getFullYear();if(y>cy)return 12;if(y<cy)return 0;return 12-d.getMonth();}

/* ---------- render ---------- */
function renderSpend(){
  spInit();
  const res=S.resort,acc=S.show800018?SP.acc:'630026',y=SP.year,rows=spYear(res,acc,y);
  const yb=round2(rows.reduce((a,r)=>a+r.b,0)),ys=round2(rows.reduce((a,r)=>a+r.s,0)),bal=round2(yb-ys),ml=spMonthsLeft(y);
  const cy=new Date().getFullYear(),cm=new Date().getMonth(),tm=y===cy?rows[cm]:(y>cy?rows[0]:null);
  let h='<div class="sect" style="margin-top:16px">Spend · '+res+' <span>'+(S.show800018?'Account '+acc:'Account 630026')+'</span></div>';
  h+='<div class="seg" role="group" aria-label="Year">'+[...new Set([2026,2027,y])].sort().map(v=>'<button type="button" data-sp="year" data-v="'+v+'" aria-pressed="'+(v===y)+'">'+v+'</button>').join('')+'</div>';
  if(S.show800018)h+='<div class="seg" role="group" aria-label="Account">'+SP_ACC.map(a=>'<button type="button" data-sp="acc" data-v="'+a+'" aria-pressed="'+(a===acc)+'">'+a+(a==='800018'?' supplies':'')+'</button>').join('')+'</div>';
  /* top card */
  h+='<div class="card sp-top"><div class="sp-k"><span>'+y+' budget</span><b>'+fmt(yb)+'</b></div><div class="sp-k"><span>Spent so far</span><b>'+fmt(ys)+'</b></div>'+
    '<div class="sp-k"><span>'+y+' balance left'+(y===cy&&ml<=1?' (year ends)':'')+'</span><b class="'+(bal<0?'neg':'pos')+'">'+fmt(bal)+'</b></div><div class="sp-k"><span>Months left</span><b>'+ml+'</b></div>'+
    (tm?'<div class="sp-k wide"><span>This month · '+SP_MON[tm.m]+'</span><b class="'+(tm.bal<0?'neg':'pos')+'">'+fmt(tm.bal)+' left</b><small style="display:block;color:var(--mut,#9a9ea6);font-weight:400">Budget '+fmt(tm.b)+' · spent '+fmt(tm.s)+'</small></div>':'')+'</div>';
  /* chart */
  const mx=Math.max(1,...rows.map(r=>Math.max(r.s,r.b)))*1.15,W=360,H=170,top=10,bot=24,ch=H-top-bot,bw=W/12;
  const yv=v=>top+ch-(v/mx)*ch;
  let svg='<svg viewBox="0 0 '+W+' '+H+'" class="sp-chart" role="img" aria-label="Monthly spend against budget">';
  rows.forEach(r=>{const x=r.m*bw+5,w=bw-10,yy=yv(r.s),over=r.s>r.b;
    svg+='<rect x="'+x+'" y="'+(top+ch)+'" width="'+w+'" height="0" rx="4" fill="#16171a"/>';
    if(r.s>0)svg+='<rect data-sp="month" data-v="'+r.m+'" x="'+x+'" y="'+yy+'" width="'+w+'" height="'+(top+ch-yy)+'" rx="4" fill="'+(over?'#e3b04f':'#a4e870')+'"'+(r.m===SP.month?' stroke="#f0f2f4" stroke-width="1.5"':'')+'/>';
    svg+='<rect data-sp="month" data-v="'+r.m+'" x="'+(r.m*bw)+'" y="0" width="'+bw+'" height="'+H+'" fill="transparent"/>';
    svg+='<text x="'+(r.m*bw+bw/2)+'" y="'+(H-8)+'" text-anchor="middle" font-size="10" fill="'+(r.m===SP.month?'#f0f2f4':'#9a9ea6')+'">'+SP_MON[r.m][0]+'</text>';});
  let pts='';rows.forEach(r=>{const yy=yv(r.b).toFixed(1);pts+=(r.m*bw)+','+yy+' '+((r.m+1)*bw)+','+yy+' '});
  svg+='<polyline points="'+pts+'" fill="none" stroke="#f0f2f4" stroke-opacity=".7" stroke-width="1.5" stroke-dasharray="4 4"/></svg>';
  h+='<div class="card"><div class="sp-legend"><span><i style="background:#a4e870"></i>Spent</span><span><i style="background:#e3b04f"></i>Over budget</span><span><i class="dash"></i>Monthly budget</span></div>'+svg+'</div>';
  /* table */
  h+='<div class="card sp-tablecard"><table class="sp-table"><thead><tr><th>Month</th><th>Budget</th><th>Spent</th><th>Balance</th><th>Running</th></tr></thead><tbody>'+
    rows.map(r=>'<tr data-sp="month" data-v="'+r.m+'" class="'+(r.m===SP.month?'sel':'')+'"><td>'+SP_MON[r.m]+'</td><td>'+fmt(r.b)+'</td><td>'+fmt(r.s)+'</td><td class="'+(r.bal<0?'neg':'')+'">'+fmt(r.bal)+'</td><td class="'+(r.run<0?'neg':'')+'">'+fmt(r.run)+'</td></tr>').join('')+
    '</tbody></table><p class="hint">Tap a month to see what was bought. Running = budget so far − spent so far.</p></div>';
  /* breakdown */
  const ym=spYM(y,SP.month),cat={},item={};let man=(S.manual[res][ym]||{})[acc];
  spRaised(res,ym).forEach(r=>r.lines.forEach(l=>{if(spAccOf(l.c)!==acc)return;const t=lineTotal(l);cat[l.c]=(cat[l.c]||0)+t;item[l.n]=(item[l.n]||0)+t}));
  if(man!=null&&man!==''&&+man)cat['Typed in (no PR)']=(cat['Typed in (no PR)']||0)+(+man);
  const cs=Object.entries(cat).sort((a,b)=>b[1]-a[1]),ct=cs.reduce((a,x)=>a+x[1],0),is=Object.entries(item).sort((a,b)=>b[1]-a[1]).slice(0,5);
  h+='<div class="sect">'+SP_MON[SP.month]+' '+y+' breakdown <span>'+fmt(ct)+'</span></div><div class="card">'+
    (cs.length?cs.map(([c,v])=>'<div class="sp-row"><span>'+spEsc(c)+'</span><b>'+fmt(v)+'</b></div><div class="sp-bar"><i style="width:'+(ct?Math.max(2,v/ct*100):0)+'%"></i></div>').join('')+
      (is.length?'<div class="sp-sub">Top items</div>'+is.map(([n,v],i)=>'<div class="sp-row"><span>'+(i+1)+'. '+spEsc(n)+'</span><b>'+fmt(v)+'</b></div>').join(''):'')
      :'<p class="hint" style="margin:0">No spend recorded for this month.</p>')+'</div>';
  /* raise */
  const ls=curLines(),tot=planned(ls),td=new Date(),today=td.getFullYear()+'-'+spPad(td.getMonth()+1)+'-'+spPad(td.getDate());
  h+='<div class="sect">Mark raised</div><div class="card">'+
    (ls.length?'<p class="hint" style="margin:0 2px 10px">Current '+res+' list: PR <b>'+spEsc(S.pr||'–')+'</b> · '+ls.length+' line'+(ls.length>1?'s':'')+' · <b>'+fmt(tot)+'</b></p>'+
      '<label class="sp-lab" for="spDate">Date raised</label><input id="spDate" class="field sp-in" type="date" value="'+today+'"><button class="btn primary" type="button" data-sp="raise">Mark current list raised</button>'
      :'<p class="hint" style="margin:0">The '+res+' list is empty. Build a list in List, then mark it raised here.</p>');
  const rl=S.raised.filter(r=>r.res===res&&String(r.date).slice(0,4)===String(y)).sort((a,b)=>b.date.localeCompare(a.date));
  h+=rl.length?'<div class="sp-sub">Raised in '+y+'</div>'+rl.map(r=>'<div class="sp-raised"><div><b>'+spEsc(r.pr||'No PR no.')+'</b><span>'+r.date+' · '+r.lines.length+' line'+(r.lines.length===1?'':'s')+'</span></div><b>'+fmt(r.total)+'</b><button type="button" class="sp-x" data-sp="unraise" data-v="'+r.id+'" aria-label="Remove '+spEsc(r.pr)+'">✕</button></div>').join(''):'';
  h+='</div>';
  /* settings */
  h+='<div class="sect">Budget settings</div><div class="card">'+
    '<button class="btn" type="button" data-sp="budget" style="margin-top:0">Edit budget ('+(S.show800018?acc:'630026')+')</button>'+
    '<button class="btn" type="button" data-sp="manual">Type past spend (months with no PRs)</button>'+
    '<label class="sp-switch"><span>Show 800018 (operating supplies)</span><input type="checkbox" data-sp="show" '+(S.show800018?'checked':'')+'></label>'+
    (S.show800018?'<button class="btn" type="button" data-sp="mapping">Category → account mapping</button>':'')+
    '<p class="hint">'+(S.show800018?'Tool, Fuel, Bags and Equipment count to 800018; everything else to 630026. Change it under mapping.':'With 800018 off, every item counts to 630026.')+'</p></div>';
  $('vSpend').innerHTML=h;
}

/* ---------- sheets ---------- */
function spSheet(title,body,onSave){
  const o=document.createElement('div');o.className='sp-scrim';
  o.innerHTML='<div class="sp-sheet" role="dialog" aria-modal="true"><div class="sp-sh"><b>'+title+'</b><button type="button" class="sp-x" data-c="1" aria-label="Close">✕</button></div><div class="sp-sb">'+body+'</div>'+(onSave?'<button class="btn primary" type="button" data-s="1">Save</button>':'')+'</div>';
  o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-c]')){o.remove();return}if(e.target.closest('[data-s]')){onSave(o);o.remove();save();renderSpend();}});
  document.body.appendChild(o);return o;
}
function spBudgetSheet(){
  const res=S.resort,acc=S.show800018?SP.acc:'630026',y=SP.year;
  let b='<p class="hint" style="margin:0 0 8px">'+res+' · account '+acc+' · '+y+'. Default '+fmt(SP_DEF[acc][res])+' per month.</p><div class="sp-all"><input class="field sp-in" id="spAll" inputmode="decimal" placeholder="Same for all months"><button class="btn" type="button" id="spAllBtn" style="margin:0">Apply</button></div>';
  for(let m=0;m<12;m++)b+='<label class="sp-mrow"><span>'+SP_MON[m]+'</span><input class="field sp-in" inputmode="decimal" data-m="'+m+'" value="'+spBudget(res,acc,spYM(y,m)).toFixed(2)+'"></label>';
  const o=spSheet('Edit budget',b,o=>{o.querySelectorAll('[data-m]').forEach(i=>{const v=num(i.value);S.spendBudget[res][acc][spYM(y,+i.dataset.m)]=v==null?null:round2(v)});toast('Budget saved')});
  o.querySelector('#spAllBtn').addEventListener('click',()=>{const v=num(o.querySelector('#spAll').value);if(v==null)return;o.querySelectorAll('[data-m]').forEach(i=>i.value=v.toFixed(2))});
}
function spManualSheet(){
  const res=S.resort,acc=S.show800018?SP.acc:'630026',y=SP.year;
  let b='<p class="hint" style="margin:0 0 8px">'+res+' · account '+acc+' · '+y+'. Spend for months that have no PRs here. Added to any raised PRs.</p>';
  for(let m=0;m<12;m++){const ym=spYM(y,m),n=spRaised(res,ym).length,v=(S.manual[res][ym]||{})[acc];
    b+='<label class="sp-mrow"><span>'+SP_MON[m]+(n?' <i>'+n+' PR</i>':'')+'</span><input class="field sp-in" inputmode="decimal" data-m="'+m+'" placeholder="0.00" value="'+(v!=null&&v!==''?(+v).toFixed(2):'')+'"></label>';}
  spSheet('Past spend',b,o=>{o.querySelectorAll('[data-m]').forEach(i=>{const ym=spYM(y,+i.dataset.m),v=num(i.value);S.manual[res][ym]=S.manual[res][ym]||{};S.manual[res][ym][acc]=v==null?null:round2(v)});toast('Past spend saved')});
}
function spMapSheet(){
  const cats=[...new Set(CATS.concat(['Fuel','Bags','Equipment'],S.raised.flatMap(r=>r.lines.map(l=>l.c))))].filter(Boolean);
  let b='<p class="hint" style="margin:0 0 8px">Which account each category is charged to.</p>';
  cats.forEach(c=>{const a=S.map[c]||'630026';b+='<div class="sp-mrow"><span>'+spEsc(c)+'</span><div class="seg" style="margin:0;flex:none">'+SP_ACC.map(x=>'<button type="button" data-cat="'+spEsc(c)+'" data-a="'+x+'" aria-pressed="'+(x===a)+'">'+x+'</button>').join('')+'</div></div>'});
  const o=spSheet('Category mapping',b,o=>{o.querySelectorAll('[data-cat][aria-pressed="true"]').forEach(x=>{S.map[x.dataset.cat]=x.dataset.a});S.mapSeen=true;toast('Mapping saved')});
  o.addEventListener('click',e=>{const x=e.target.closest('[data-cat]');if(!x)return;o.querySelectorAll('[data-cat="'+CSS.escape(x.dataset.cat)+'"]').forEach(y=>y.setAttribute('aria-pressed',y===x))});
}
function spRaise(){
  const ls=curLines();if(!ls.length)return;
  const d=($('spDate')||{}).value;if(!d){toast('Pick the date raised');return}
  const lines=ls.map(l=>({n:l.n,c:l.c,u:l.u,qty:num(l.qty)||0,price:num(l.price)}));
  S.raised.push({id:'r'+Date.now().toString(36),pr:S.pr||'',res:S.resort,date:d,lines,total:planned(ls)});
  const m=+d.slice(5,7)-1,y=+d.slice(0,4);if(y>=2026)SP.year=y;SP.month=m;
  save();renderSpend();
  spSheet('PR marked raised','<p class="hint" style="margin:0">'+spEsc(S.pr||'PR')+' · '+fmt(planned(ls))+' saved to '+SP_MON[m]+' '+y+'.</p><button class="btn danger" type="button" id="spClr">Clear the '+S.resort+' list for the next PR</button><button class="btn" type="button" data-c="1">Keep the list</button>',null)
    .querySelector('#spClr').addEventListener('click',e=>{S.lines[S.resort]=[];save();renderAll();e.target.closest('.sp-scrim').remove();renderSpend();toast('List cleared')});
}
document.addEventListener('click',e=>{
  const t=e.target.closest('#vSpend [data-sp]');if(!t)return;const a=t.dataset.sp,v=t.dataset.v;
  if(a==='year'){SP.year=+v;renderSpend()}
  else if(a==='acc'){SP.acc=v;renderSpend()}
  else if(a==='month'){SP.month=+v;renderSpend()}
  else if(a==='raise')spRaise();
  else if(a==='unraise'){const r=S.raised.find(x=>x.id===v);if(!r)return;if(t.dataset.armed!=='1'){t.dataset.armed='1';t.textContent='Remove?';setTimeout(()=>{t.dataset.armed='';t.textContent='✕'},3000);return}S.raised=S.raised.filter(x=>x.id!==v);save();renderSpend();toast('Removed '+(r.pr||'PR'))}
  else if(a==='budget')spBudgetSheet();
  else if(a==='manual')spManualSheet();
  else if(a==='mapping')spMapSheet();
});
document.addEventListener('change',e=>{
  const t=e.target.closest('#vSpend [data-sp="show"]');if(!t)return;
  S.show800018=t.checked;if(!S.show800018)SP.acc='630026';save();renderSpend();
  if(S.show800018&&!S.mapSeen)spMapSheet();
});
