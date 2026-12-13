/* page slide direction and entrance animations */
(function(){
  var h=document.documentElement,p=location.pathname,order=['workhub/','attendance/','pr/','general/','general/storm/'],i=0,t;
  order.forEach(function(k,n){if(p.indexOf('/'+k)>-1)i=n+1});
  try{var was=sessionStorage.getItem('gd.page');if(was!==null&&+was!==i)h.setAttribute('data-dir',i>+was?'right':'left');sessionStorage.setItem('gd.page',i)}catch(e){}
  setTimeout(function(){h.removeAttribute('data-dir')},400);
  function enter(){h.classList.add('enter');clearTimeout(t);t=setTimeout(function(){h.classList.remove('enter')},900)}
  enter();
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.tab,#tabs button'))enter()},true);
  addEventListener('pageshow',function(e){if(e.persisted){h.removeAttribute('data-dir');try{sessionStorage.setItem('gd.page',i)}catch(x){}enter()}});
})();
