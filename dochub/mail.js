/* Docs Hub · Mail Drafts. Categories → drafts → fill {{blanks}} → copy subject / body. No signatures (Outlook adds yours). */
"use strict";
(function(){
const M=()=>store.get('mail',{cats:[],drafts:[]});
const setM=m=>store.set('mail',m);
const F=()=>store.get('fills',{});
const blanksOf=d=>{const out=[];const re=/\{\{([^}]+)\}\}/g;let x;for(const s of [d.subject,d.body]){re.lastIndex=0;while((x=re.exec(s)))if(!out.includes(x[1].trim()))out.push(x[1].trim())}return out};
const fill=(s,vals)=>String(s).replace(/\{\{([^}]+)\}\}/g,(m,k)=>{const v=(vals[k.trim()]||'').trim();return v?v:m});

function cats(v){
  const m=M();
  let h=topBar('Docs Hub','<button class="plus" data-a="addcat" aria-label="Add category">'+IC.plus+'</button>')+'<div class="eyebrow">Mail Drafts</div><h1>Categories</h1><p class="sub">Formal, warm hotel emails. No signature: Outlook adds yours.</p>';
  h+='<div class="list">'+(m.cats.length?m.cats.map(c=>{const n=m.drafts.filter(d=>d.cat===c.id).length;return '<button class="row" data-a="cat" data-id="'+c.id+'"><span class="t"><b>'+esc(c.name)+'</b></span><span class="n">'+n+'</span>'+IC.chev+'</button>'}).join(''):'<div class="empty">No categories. Tap + to add one.</div>')+'</div>';
  v.innerHTML=h;
}
function drafts(v,catId){
  const m=M(),c=m.cats.find(x=>x.id===catId);if(!c){DH.go(['mail']);return}
  const ds=m.drafts.filter(d=>d.cat===catId);
  let h=topBar('Categories','<button class="ib" data-a="editcat" data-id="'+c.id+'" aria-label="Rename category">✎</button><button class="plus" data-a="newdraft" data-id="'+c.id+'" aria-label="New draft">'+IC.plus+'</button>')+'<div class="eyebrow">Mail Drafts</div><h1>'+esc(c.name)+'</h1>';
  h+='<div class="list">'+(ds.length?ds.map(d=>'<button class="row" data-a="draft" data-id="'+d.id+'"><span class="t"><b>'+esc(d.title)+'</b><span>'+esc(d.subject)+'</span></span>'+IC.chev+'</button>').join(''):'<div class="empty">No drafts yet. Tap + to write one.</div>')+'</div>';
  v.innerHTML=h;
}
function draft(v,id){
  const m=M(),d=m.drafts.find(x=>x.id===id);if(!d){DH.go(['mail']);return}
  const c=m.cats.find(x=>x.id===d.cat)||{name:'Drafts'};const vals=(F()[id])||{};const bl=blanksOf(d);
  const left=bl.filter(b=>!(vals[b]||'').trim()).length;
  let h=topBar(c.name,'<button class="ib" data-a="edit" data-id="'+id+'" aria-label="Edit template">✎</button>')+'<div class="eyebrow">Mail Drafts · '+esc(c.name)+'</div><h1>'+esc(d.title)+'</h1>';
  if(bl.length)h+='<div class="sect">Fill the blanks <span id="left" class="tag '+(left?'amber':'lime')+'">'+(left?left+' left':'All filled')+'</span></div><div class="card">'+
    bl.map(b=>'<label class="lb">'+esc(b)+'</label><input class="field'+((vals[b]||'').trim()?'':' empty')+'" data-blank="'+esc(b)+'" value="'+esc(vals[b]||'')+'" autocomplete="off">').join('')+
    '<div class="btns"><button class="btn sm" data-a="clearblanks" data-id="'+id+'">Clear blanks</button></div></div>';
  h+='<div class="sect">Subject</div><div class="card"><textarea class="field" id="subj" rows="2">'+esc(vals.__s!=null?vals.__s:fill(d.subject,vals))+'</textarea><div class="btns"><button class="btn primary" data-a="copys">Copy subject</button></div></div>';
  h+='<div class="sect">Body</div><div class="card"><textarea class="field" id="body" rows="14">'+esc(vals.__b!=null?vals.__b:fill(d.body,vals))+'</textarea><div class="btns"><button class="btn primary" data-a="copyb">Copy body</button></div>'+
    ((vals.__s!=null||vals.__b!=null)?'<p class="hint">You edited the text, so blanks no longer fill it. <button class="btn ghost sm" data-a="resettext" data-id="'+id+'">Reset to template</button></p>':'')+'</div>';
  h+='<div class="btns"><button class="btn" data-a="dup" data-id="'+id+'">Duplicate</button><button class="btn danger" data-a="del" data-id="'+id+'">Delete</button></div>';
  v.innerHTML=h;
}
function saveVals(id,fn){const f=F();f[id]=f[id]||{};fn(f[id]);store.set('fills',f)}
function editSheet(d,isNew){
  const m=M();
  const o=sheet(isNew?'New draft':'Edit template',
    '<label class="lb" for="eT">Title</label><input class="field" id="eT" value="'+esc(d.title)+'" autofocus>'+
    '<label class="lb" for="eC">Category</label><select class="field" id="eC">'+m.cats.map(c=>'<option value="'+c.id+'"'+(c.id===d.cat?' selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select>'+
    '<label class="lb" for="eS">Subject</label><textarea class="field" id="eS" rows="2">'+esc(d.subject)+'</textarea>'+
    '<label class="lb" for="eB">Body</label><textarea class="field" id="eB" rows="12">'+esc(d.body)+'</textarea>'+
    '<p class="hint">Write blanks as {{Like this}}. Leave the signature out.</p>',
    {save:o=>{const mm=M();const t=o.querySelector('#eT').value.trim();if(!t){toast('Add a title');return false}
      const nd={id:d.id||uid(),title:t,cat:o.querySelector('#eC').value,subject:o.querySelector('#eS').value,body:o.querySelector('#eB').value};
      const i=mm.drafts.findIndex(x=>x.id===nd.id);if(i>=0)mm.drafts[i]=nd;else mm.drafts.push(nd);setM(mm);
      saveVals(nd.id,f=>{delete f.__s;delete f.__b});DH.go(['mail','d',nd.id]);toast('Saved')}});
}
DH.tools.mail={render(v,sub){
  if(sub[0]==='c')drafts(v,sub[1]);else if(sub[0]==='d')draft(v,sub[1]);else cats(v);
  v.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;const m=M();
    if(a==='cat')DH.go(['mail','c',id]);
    else if(a==='draft')DH.go(['mail','d',id]);
    else if(a==='addcat')sheet('New category','<input class="field" id="cN" placeholder="Category name" autofocus>',{save:o=>{const n=o.querySelector('#cN').value.trim();if(!n)return false;const mm=M();mm.cats.push({id:uid(),name:n});setM(mm);render()}});
    else if(a==='editcat'){const c=m.cats.find(x=>x.id===id);sheet('Rename category','<input class="field" id="cN" value="'+esc(c.name)+'" autofocus><p class="hint">Deleting a category also deletes its drafts.</p>',
      {save:o=>{const n=o.querySelector('#cN').value.trim();if(!n)return false;const mm=M();mm.cats.find(x=>x.id===id).name=n;setM(mm);render()},
       del:()=>{const before=M();const mm=M();mm.cats=mm.cats.filter(x=>x.id!==id);mm.drafts=mm.drafts.filter(d=>d.cat!==id);setM(mm);DH.go(['mail']);toast('Category deleted',()=>{setM(before);render()})}})}
    else if(a==='newdraft')editSheet({title:'',cat:id,subject:'',body:'Dear {{Name}},\nGreetings of the day.\n\n\n\nThank you for your support.'},true);
    else if(a==='edit')editSheet(m.drafts.find(x=>x.id===id),false);
    else if(a==='dup'){const d=m.drafts.find(x=>x.id===id);const nd=Object.assign({},d,{id:uid(),title:d.title+' (copy)'});m.drafts.splice(m.drafts.indexOf(d)+1,0,nd);setM(m);DH.go(['mail','d',nd.id]);toast('Duplicated')}
    else if(a==='del'){if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Tap again to delete';return}
      const before=M(),d=m.drafts.find(x=>x.id===id);m.drafts=m.drafts.filter(x=>x.id!==id);setM(m);DH.go(['mail','c',d.cat]);toast('Draft deleted',()=>{setM(before);DH.go(['mail','d',id])})}
    else if(a==='clearblanks'){saveVals(id,f=>{Object.keys(f).forEach(k=>delete f[k])});render()}
    else if(a==='resettext'){saveVals(id,f=>{delete f.__s;delete f.__b});render()}
    else if(a==='copys')copyText($('#subj').value);
    else if(a==='copyb')copyText($('#body').value);
  };
  v.oninput=e=>{const id=DH.path[2];if(DH.path[1]!=='d')return;
    const t=e.target;
    if(t.dataset.blank!=null){const k=t.dataset.blank;saveVals(id,f=>{f[k]=t.value});t.classList.toggle('empty',!t.value.trim());
      const d=M().drafts.find(x=>x.id===id),vals=F()[id]||{};
      if(vals.__s==null)$('#subj').value=fill(d.subject,vals);if(vals.__b==null)$('#body').value=fill(d.body,vals);
      const left=blanksOf(d).filter(b=>!(vals[b]||'').trim()).length,L=$('#left');if(L){L.textContent=left?left+' left':'All filled';L.className='tag '+(left?'amber':'lime')}}
    else if(t.id==='subj')saveVals(id,f=>{f.__s=t.value});
    else if(t.id==='body')saveVals(id,f=>{f.__b=t.value});
  };
}};
})();
