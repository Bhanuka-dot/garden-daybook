/* iOS-style glass tab bar at the bottom of every page (Notes · Attendance · PR): icon + label, selected tab in green. */
(function(){
  var p=location.pathname,base=p.replace(/(attendance|pr)\/.*$/,'').replace(/index\.html$/,'');
  var I={notes:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 13h8M8 17h5"/>',att:'<rect x="3.5" y="5" width="17" height="15.5" rx="4"/><path d="M3.5 10h17M8 3v3.5M16 3v3.5M9 15.2l2.2 2.2 4-4.2"/>',pr:'<path d="M3.5 4.5h2.2l2.1 10.6a1.6 1.6 0 0 0 1.6 1.3h8.1a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6.8"/><circle cx="10" cy="19.6" r="1.2"/><circle cx="17" cy="19.6" r="1.2"/>'};
  var L=[['notes','','Notes'],['att','attendance/','Attendance'],['pr','pr/','PR']];
  var act=/\/attendance\//.test(p)?'att':/\/pr\//.test(p)?'pr':'notes';
  function go(){
    if(document.querySelector('.bdock'))return;
    var n=document.createElement('nav');n.className='bdock';n.setAttribute('aria-label','Apps');
    n.innerHTML=L.map(function(x){var on=x[0]===act;return '<a class="'+(on?'on':'')+'"'+(on?' aria-current="page"':'')+' href="'+base+x[1]+'" aria-label="'+x[2]+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[x[0]]+'</svg><span>'+x[2]+'</span></a>'}).join('');
    document.body.appendChild(n);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
/* Hide the menus while scrolling down, show them again on the first scroll up. */
(function(){
  var last=new WeakMap(),root=document.documentElement,acc=0;
  function y(t){return t===document||t===window?(window.scrollY||root.scrollTop):t.scrollTop}
  document.addEventListener('scroll',function(e){
    var t=e.target===document?document:e.target; if(t!==document&&!(t.scrollHeight>t.clientHeight+40))return;
    var k=t===document?root:t,now=y(t),prev=last.has(k)?last.get(k):now,d=now-prev; last.set(k,now);
    if(document.body.classList.contains('open')||document.querySelector('.sheet.on,.scrim.on,#overlay .sheet'))return;
    acc=(d>0)===(acc>0)?acc+d:d;
    if(now<60||acc<-8)root.classList.remove('bars-off');
    else if(acc>14)root.classList.add('bars-off');
  },{capture:true,passive:true});
  addEventListener('pageshow',function(){root.classList.remove('bars-off')});
})();
