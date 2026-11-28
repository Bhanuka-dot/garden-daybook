/* Pure attendance logic + Excel builder. Shared by the page and the node test. */
const DAYS = ["SUNDAY","MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const GROUPS = [
  {id:"PERM", name:"Permanent", vendor:"Permanent"},
  {id:"TIT", name:"Titanium", vendor:"Titanium"},
  {id:"OSM", name:"OSMOS", vendor:"OSMOS"},
  {id:"SK", name:"SK Maldives", vendor:"SK Maldives"}
];
const CODES = ["P","O","SL","AB","AL"];
const CODE_NAME = {P:"Present", O:"Off", SL:"Sick leave", AB:"Absent", AL:"Annual leave"};

const pad = n => String(n).padStart(2,"0");
const ymd = (y,m,d) => `${y}-${pad(m)}-${pad(d)}`;
const parse = s => { const [y,m,d] = s.split("-").map(Number); return {y,m,d}; };
const toUTC = s => { const {y,m,d} = parse(s); return Date.UTC(y,m-1,d); };
const fromUTC = t => { const x = new Date(t); return ymd(x.getUTCFullYear(), x.getUTCMonth()+1, x.getUTCDate()); };
const addDays = (s,n) => fromUTC(toUTC(s) + n*86400000);
const dow = s => new Date(toUTC(s)).getUTCDay();
const ymOf = s => s.slice(0,7);
const daysInMonth = (y,m) => new Date(Date.UTC(y,m,0)).getUTCDate();
const shiftYM = (ym,n) => { let [y,m] = ym.split("-").map(Number); m += n; while(m<1){m+=12;y--} while(m>12){m-=12;y++} return `${y}-${pad(m)}`; };

/* Dates covered by a group for a month label. Casuals: calendar month. Permanent: 25th of previous month to 24th. */
function periodDates(grp, ym){
  const [y,m] = ym.split("-").map(Number);
  let start, end;
  if(grp === "PERM"){ start = shiftYM(ym,-1) + "-25"; end = ymd(y,m,24); }
  else { start = ymd(y,m,1); end = ymd(y,m,daysInMonth(y,m)); }
  const out = []; for(let d = start; d <= end; d = addDays(d,1)) out.push(d);
  return out;
}

/* Status of one person on one date. months = {"YYYY-MM": {o:{pid_DD:code}, c:{DD:true}}} */
function statusFor(p, date, cfg, months){
  if(p.from && date < p.from) return {code:"", auto:true, why:"not started"};
  if(p.to && date > p.to) return {code:"", auto:true, why:"left"};
  const md = months[ymOf(date)];
  const k = p.id + "_" + date.slice(8);
  if(md && md.o && md.o[k]) return {code:md.o[k], auto:false, why:"marked"};
  const lv = (cfg.leaves||[]).filter(l => l.pid === p.id && l.from <= date && date <= (l.to || l.from));
  if(lv.length) return {code:lv[lv.length-1].code, auto:true, why:"leave"};
  const wd = dow(date);
  if(p.grp === "PERM" && p.rota && wd === 5){
    const r = (cfg.rota||[]).find(x => x.date === date);
    if(r) return r.pid === p.id ? {code:"P", auto:true, why:"Friday duty"} : {code:"O", auto:true, why:"Friday rota"};
  }
  if(p.off === wd) return {code:"O", auto:true, why:"fixed off"};
  return {code:"P", auto:true, why:"working day"};
}

function activeOn(p, dates){ return !(p.from && p.from > dates[dates.length-1]) && !(p.to && p.to < dates[0]); }
function peopleOf(cfg, grp, dates){ return (cfg.people||[]).filter(p => p.grp === grp && (!dates || activeOn(p,dates))); }
function countRow(p, dates, cfg, months){
  const c = {P:0,O:0,SL:0,AB:0,AL:0};
  dates.forEach(d => { const s = statusFor(p,d,cfg,months).code; if(c[s] !== undefined) c[s]++; });
  return c;
}

/* ---------- Excel (ExcelJS) ---------- */
const XL_FILL = {O:"FFFFC7CE", SL:"FFFFEB9C", AB:"FFF8CBAD", AL:"FFBDD7EE"};
const XL_FONT = {O:"FF9C0006", SL:"FF7F6000", AB:"FF843C0C", AL:"FF1F4E78"};
function xlSheet(wb, tabName, grp, ym, cfg, months){
  const [y,m] = ym.split("-").map(Number);
  const dates = periodDates(grp, ym);
  const people = peopleOf(cfg, grp, dates);
  const ws = wb.addWorksheet(tabName, {pageSetup:{orientation:"landscape", fitToPage:true, fitToWidth:1, fitToHeight:0, paperSize:9}});
  const fixed = {
    PERM:["SR.NO","STAFF TYPE","EMP ID","NAME","COST CENTRE","POSITION"],
    TIT:["SR.NO","EMP ID","NAME","Cost Centre","POSITION"],
    OSM:["SR.NO","VENDOR","EMP ID","NAME","DEPARTMENT","POSITION","DOJ"],
    SK:["SR.NO","VENDOR","EMP ID","NAME","POSITION","COST CENTRE\n(OXA/OSL)","DOJ"]
  }[grp];
  const vendor = GROUPS.find(g => g.id === grp).vendor;
  const rowVals = (p,i) => ({
    PERM:[i+1,"Permanent",p.emp||"",p.name,"G&L",p.pos||""],
    TIT:[i+1,p.emp||"",p.name,"G&L",p.pos||"Gardener"],
    OSM:[i+1,vendor,p.emp||"",p.name,"G&L",p.pos||"Gardener",p.doj||""],
    SK:[i+1,vendor,p.emp||"",p.name,p.pos||"Gardener",p.prop||"",p.doj||""]
  }[grp]);
  const nf = fixed.length, total = nf + dates.length + 1;
  const thin = {style:"thin", color:{argb:"FF7F7F7F"}};
  const box = {top:thin,left:thin,bottom:thin,right:thin};
  const title = grp === "PERM"
    ? `Ground and Landscaping Permanent Staff Attendance ${y} - ${parse(dates[0]).d} ${MONTHS[parse(dates[0]).m-1].toUpperCase()} to ${parse(dates[dates.length-1]).d} ${MONTHS[m-1].toUpperCase()}`
    : `Ground and Landscaping Casuals attendance ${y} - ${MONTHS[m-1].toUpperCase()}`;
  ws.getCell(1,1).value = grp === "PERM" ? "Department: Ground and Landscaping" : "DEPARTMENT NAME: Ground and Landscaping";
  ws.getCell(1,1).font = {name:"Arial", bold:true, size:10};
  if(grp !== "PERM"){ ws.getCell(1,nf+1).value = "VENDOR NAME: " + vendor; ws.getCell(1,nf+1).font = {name:"Arial", bold:true, size:10}; }
  ws.mergeCells(2,1,2,total);
  const t = ws.getCell(2,1); t.value = title; t.font = {name:"Arial", bold:true, size:12}; t.alignment = {horizontal:"center", vertical:"middle"};
  t.fill = {type:"pattern", pattern:"solid", fgColor:{argb:"FFD9E1F2"}}; ws.getRow(2).height = 24;
  const head = (r,c,v,rot) => { const x = ws.getCell(r,c); x.value = v; x.font = {name:"Arial", bold:true, size:9}; x.border = box;
    x.fill = {type:"pattern", pattern:"solid", fgColor:{argb:"FFF2F2F2"}}; x.alignment = {horizontal:"center", vertical:"middle", wrapText:true, textRotation: rot ? 90 : 0}; };
  fixed.forEach((h,i) => { ws.mergeCells(3,i+1,4,i+1); head(3,i+1,h); });
  dates.forEach((d,i) => { head(3,nf+1+i,DAYS[dow(d)],true);
    head(4,nf+1+i, grp === "PERM" ? `${parse(d).d}-${MONTHS[parse(d).m-1].slice(0,3)}` : parse(d).d, grp === "PERM"); });
  ws.mergeCells(3,total,4,total); head(3,total,"SIGNATURE");
  ws.getRow(3).height = 70; ws.getRow(4).height = grp === "PERM" ? 42 : 18;
  people.forEach((p,i) => {
    const r = 5 + i; ws.getRow(r).height = 20;
    rowVals(p,i).forEach((v,c) => { const x = ws.getCell(r,c+1); x.value = v; x.font = {name:"Arial", size:10}; x.border = box;
      x.alignment = {horizontal: typeof v === "number" ? "center" : "left", vertical:"middle"}; });
    dates.forEach((d,j) => { const s = statusFor(p,d,cfg,months).code; const x = ws.getCell(r,nf+1+j);
      x.value = s || null; x.border = box; x.alignment = {horizontal:"center", vertical:"middle"};
      x.font = {name:"Arial", size:10, bold: s !== "P", color:{argb: XL_FONT[s] || "FF000000"}};
      if(XL_FILL[s]) x.fill = {type:"pattern", pattern:"solid", fgColor:{argb:XL_FILL[s]}}; });
    ws.getCell(r,total).border = box;
  });
  let r = 5 + people.length + 1;
  const nameCol = fixed.indexOf("NAME") + 1;
  [["O","OFF"],["P","Present"],["SL","Sick Leave"],["AB","Absent"],["AL","Annual Leave"]].forEach(([c,n]) => {
    const a = ws.getCell(r,nameCol-1 || 1), b = ws.getCell(r,nameCol);
    a.value = c; b.value = n; a.border = box; b.border = box; a.alignment = {horizontal:"center"};
    a.font = {name:"Arial", size:10, bold:true, color:{argb: XL_FONT[c] || "FF000000"}}; b.font = {name:"Arial", size:10};
    if(XL_FILL[c]) a.fill = {type:"pattern", pattern:"solid", fgColor:{argb:XL_FILL[c]}};
    r++; });
  r += 3;
  ws.getCell(r,nameCol).value = "HOD"; ws.getCell(r,nameCol).font = {name:"Arial", bold:true, size:10};
  ws.getCell(r,nf+8).value = "HRD"; ws.getCell(r,nf+8).font = {name:"Arial", bold:true, size:10};
  fixed.forEach((h,i) => { ws.getColumn(i+1).width = h === "NAME" ? 24 : h === "SR.NO" ? 6 : h.startsWith("POSITION") ? (grp === "PERM" ? 24 : 12) : 13; });
  dates.forEach((d,i) => { ws.getColumn(nf+1+i).width = 4.2; });
  ws.getColumn(total).width = 14;
  ws.views = [{state:"frozen", xSplit:nf, ySplit:4}];
  return ws;
}
function xlSummary(wb, grps, ym, cfg, months){
  const ws = wb.addWorksheet("Summary");
  const hdr = ["GROUP","NAME","P","O","SL","AB","AL"];
  hdr.forEach((h,i) => { const x = ws.getCell(1,i+1); x.value = h; x.font = {name:"Arial", bold:true, size:10}; x.fill = {type:"pattern", pattern:"solid", fgColor:{argb:"FFD9E1F2"}}; });
  let r = 2;
  grps.forEach(g => { const dates = periodDates(g, ym), first = r;
    peopleOf(cfg,g,dates).forEach(p => {
      const cols = "CDEFG";
      ws.getCell(r,1).value = GROUPS.find(x => x.id === g).name; ws.getCell(r,2).value = p.name;
      const c = countRow(p,dates,cfg,months);
      CODES.forEach((k,i) => { ws.getCell(r,3+i).value = c[k]; });
      for(let i = 1; i <= 7; i++) ws.getCell(r,i).font = {name:"Arial", size:10};
      r++; });
    if(r > first){ ws.getCell(r,2).value = "Total"; ws.getCell(r,2).font = {name:"Arial", bold:true, size:10};
      "CDEFG".split("").forEach((col,i) => { const x = ws.getCell(r,3+i); x.value = {formula:`SUM(${col}${first}:${col}${r-1})`}; x.font = {name:"Arial", bold:true, size:10}; });
      r += 2; }
  });
  ws.getColumn(1).width = 14; ws.getColumn(2).width = 26;
  return ws;
}
async function buildWorkbook(ExcelJS, kind, ym, cfg, months){
  const wb = new ExcelJS.Workbook();
  if(kind === "casual"){
    xlSheet(wb,"Titanium","TIT",ym,cfg,months); xlSheet(wb,"OSMOS","OSM",ym,cfg,months); xlSheet(wb,"SK","SK",ym,cfg,months);
    xlSummary(wb,["TIT","OSM","SK"],ym,cfg,months);
  } else { xlSheet(wb,"Permanent Staff","PERM",ym,cfg,months); xlSummary(wb,["PERM"],ym,cfg,months); }
  return wb.xlsx.writeBuffer();
}
if(typeof module !== "undefined") module.exports = {statusFor, periodDates, peopleOf, countRow, buildWorkbook, dow, addDays, shiftYM, GROUPS};
