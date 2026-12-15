/* Quick add: the same "type a task" rules as Work Hub, so Home can add tasks itself.
   Code copied from workhub/index.html (keep the two in step). */
(function(){
"use strict";
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const todayStr=()=>ymd(new Date());
const pYmd=s=>{const p=String(s).split('-').map(Number);return new Date(p[0],p[1]-1,p[2])};
const addDays=(s,n)=>{const d=pYmd(s);d.setDate(d.getDate()+n);return ymd(d)};
const dDiff=(a,b)=>Math.round((pYmd(a)-pYmd(b))/864e5);
const WDS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MOS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const WDMAP={sun:0,sunday:0,mon:1,monday:1,tue:2,tues:2,tuesday:2,wed:3,weds:3,wednesday:3,thu:4,thur:4,thurs:4,thursday:4,fri:5,friday:5,sat:6,saturday:6};
const MOMAP={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
const MON='(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\b\\.?';
function nextWd(base,wd,strict){const d=pYmd(base);let k=(wd-d.getDay()+7)%7;if(strict&&k===0)k=7;return addDays(base,k)}
function mkDate(base,day,mon,year){
  if(!(mon>=0&&mon<12)||!(day>=1&&day<=31))return '';
  const y=year?(year<100?2000+year:year):pYmd(base).getFullYear();
  let s=y+'-'+pad(mon+1)+'-'+pad(day);
  if(!year&&dDiff(s,base)<-60)s=(y+1)+s.slice(4);
  return pYmd(s).getDate()===day?s:'';
}
function extractDate(s,base){
  const take=(re,fn)=>{const m=s.match(re);if(!m)return null;const date=fn(m);if(!date)return null;return{date,rest:s.slice(0,m.index)+' '+s.slice(m.index+m[0].length)}};
  return take(/\b(\d{4})-(\d{2})-(\d{2})\b/,m=>mkDate(base,+m[3],+m[2]-1,+m[1]))
    ||take(/\b(today|tdy)\b/i,()=>base)
    ||take(/\b(tomorrow|tmrw|tmr|tmw)\b/i,()=>addDays(base,1))
    ||take(/\bin (\d{1,2}) ?(d|days?|w|wks?|weeks?)\b/i,m=>addDays(base,+m[1]*(/^w/i.test(m[2])?7:1)))
    ||take(/\bnext week\b/i,()=>addDays(base,7))
    ||take(new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)? ?'+MON+'(?: (\\d{4}))?(?=\\s|$|,)','i'),m=>mkDate(base,+m[1],MOMAP[m[2].toLowerCase().slice(0,3)],m[3]&&+m[3]))
    ||take(new RegExp('\\b'+MON+' (\\d{1,2})(?:st|nd|rd|th)?\\b','i'),m=>mkDate(base,+m[2],MOMAP[m[1].toLowerCase().slice(0,3)],null))
    ||take(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/,m=>mkDate(base,+m[1],+m[2]-1,m[3]&&+m[3]))
    ||take(/\b(?:on |by )?(next )?(sunday|monday|tuesday|wednesday|thursday|friday|saturday|mon|tues?|wed|weds|thu|thur|thurs|fri|sat)\b/i,m=>nextWd(base,WDMAP[m[2].toLowerCase()],!!m[1]))
    ||null;
}
function parseLine(raw,base,withDate){
  base=base||todayStr();
  let s=String(raw||'').replace(/\s+/g,' ').trim();if(!s)return null;
  const r={text:'',prop:'',pri:'',due:''};
  if(/(^|\s)!!(?=\s|$)|!!$/.test(s)){r.pri='mg';s=s.replace(/(^|\s)!!(?=\s|$)/g,' ').replace(/!!$/,'')}
  else if(/(^|\s)!(?=\s|$)|[^!]!$/.test(s)){r.pri='imp';s=s.replace(/(^|\s)!(?=\s|$)/g,' ').replace(/!$/,'')}
  const hx=/\bOXA\b/i.test(s),hl=/\bOSL\b/i.test(s);
  if(hx!==hl){r.prop=hx?'OXA':'OSL';s=s.replace(hx?/\bOXA\b\s*[:\-–]?\s*/i:/\bOSL\b\s*[:\-–]?\s*/i,' ')}
  if(withDate!==false){const d=extractDate(s,base);if(d){r.due=d.date;s=d.rest}}
  s=s.replace(/\s+/g,' ').replace(/^[\s:\-–—,]+|[\s:\-–—,]+$/g,'').trim();
  if(s)s=s[0].toUpperCase()+s.slice(1);
  r.text=s||String(raw).trim();
  return r;
}
function qParse(raw){
  let s=String(raw||'').trim(),k='task';
  if(/\bask (mgmt|management)\b/i.test(s)){k='mtg';s=s.replace(/\s*\bask (mgmt|management)\b\s*[:\-–]?\s*/i,' ')}
  else{const m=s.match(/^(mail|email|doc|document|team)\b\s*[:\-–]?\s*/i);if(m){k={mail:'mail',email:'mail',doc:'doc',document:'doc',team:'meet'}[m[1].toLowerCase()];s=s.slice(m[0].length)}}
  if(!s.trim())return null;
  const r=parseLine(s,null,k!=='meet');if(!r)return null;r.kind=k;if(k==='mtg'&&!r.due)r.due=todayStr();return r;
}
function qDest(r){
  if(!r)return '';const t=todayStr(),k=r.kind;
  let where=k==='meet'?'Team briefing':k==='mtg'?'Meeting · ask management':k==='task'?(r.due&&r.due>t?'Coming up · '+fmtDay(r.due):'Today'):(r.due&&r.due>t?'Coming up · '+fmtDay(r.due):'Coming up')+' · '+(k==='mail'?'Mail':'Document');
  return '→ '+where+(r.prop?' · '+r.prop:'')+(r.pri==='mg'?' · Management':r.pri==='imp'?' · ★ Important':'');
}
const PICKS=[['done','Done'],['og','Ongoing'],['tm','Tomorrow'],['OXA','OXA'],['OSL','OSL'],['mail','Mail'],['doc','Document'],['meet','Team']];
/* buttons that cannot go together */
const CLASH={done:['og','tm','meet'],og:['done','tm','mail','doc','meet'],tm:['done','og','meet'],OXA:['OSL'],OSL:['OXA'],mail:['og','doc','meet'],doc:['og','mail','meet'],meet:['done','og','tm','mail','doc']};
let pick={};
function withPicks(r){
  if(!r)return r;
  if(pick.OXA)r.prop='OXA';if(pick.OSL)r.prop='OSL';
  if(pick.mail)r.kind='mail';if(pick.doc)r.kind='doc';if(pick.meet)r.kind='meet';
  if(pick.tm)r.due=addDays(todayStr(),1);
  r.done=!!pick.done;r.og=!!pick.og&&r.kind==='task';
  return r;
}
const PRI_P={mg:{mgmt:true,pin:true},imp:{mgmt:false,pin:true},'':{mgmt:false,pin:false}};
function fmtDay(s){const d=pYmd(s);return WDS[d.getDay()].slice(0,3)+' '+d.getDate()+' '+MOS[d.getMonth()].slice(0,3)}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
/* save one typed line into Work Hub's store, exactly as Work Hub's own box does */
function add(raw,picks){
  pick=Object.assign({},picks||{});
  const r=withPicks(qParse(raw));if(!r)return null;
  const W=Daybook.get(Daybook.KEYS.wh)||{};W.items=W.items||{};W.meetings=W.meetings||{};
  const t=todayStr(),now=Date.now(),k=r.kind;
  if(k==='meet'){const m=W.meetings[t]||{date:t,title:'Team briefing',items:[],notes:'',ord:now};W.meetings[t]=Object.assign({},m,{items:(m.items||[]).concat([{x:r.text+(r.prop?' ('+r.prop+')':''),done:false}])})}
  else{const it={t:k,text:r.text,prop:r.prop,due:r.due,done:false,ord:now,ts:now,up:now,src:'app',list:{task:'Open',mail:'Mails',doc:'Documents',mtg:'Meeting'}[k]};Object.assign(it,PRI_P[r.pri||'']);if(k==='doc')it.once=true;if(r.done){it.done=true;it.doneAt=now}if(r.og){it.og=true;it.ogFrom=t;it.due=t}W.items[uid()]=it}
  W.at=now;Daybook.set(Daybook.KEYS.wh,W);
  return r.done?'Added to Done':r.og?'Added · Ongoing':qDest(r).replace('→ ','Added · ');
}
function preview(raw,picks){pick=Object.assign({},picks||{});return raw.trim()?qDest(withPicks(qParse(raw))):''}
window.QuickAdd={PICKS:PICKS,CLASH:CLASH,add:add,preview:preview};
})();
