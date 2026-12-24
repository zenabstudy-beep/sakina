{const C=window.SAKINA||{},on=!!(C.url&&C.key),L=(a,e)=>S.en?e:a;
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let ses=get('sakinaCloud',null),note='',busy=false;
const sum=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return s.length+':'+h};
const LOCAL=['page','hide','theme','color','bg','ic','en','font','fa','fe','fzh','fz','dar','den','rd','gp','off','tx','cc','wd','nord','ord','tab','clk','tone','model'];
const pick=(o,local)=>Object.fromEntries(Object.entries(o).filter(([k])=>LOCAL.includes(k)===local));
const sort=v=>Array.isArray(v)?v.map(sort):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,sort(v[k])])):v;
const canon=o=>{const d=pick(o,false),all={...d.all};const k=d.on||d.cur;if(d.board&&k)all[k]=d.board;for(const n in all)if(!all[n]?.length)delete all[n];delete d.board;delete d.on;delete d.cur;d.all=all;return sort(d)};
const data=s=>JSON.stringify(canon(JSON.parse(s)));
const merge=(remote,local)=>{const d=canon(remote),cur=local.cur||'١';return{...d,...pick(local,true),cur,on:cur,board:d.all[cur]||[]}};
const say=t=>{note=t;document.querySelectorAll('[data-cs]').forEach(e=>e.textContent=t)};
const call=async(path,opt={},auth=true)=>{
 if(auth&&ses&&Date.now()>ses.exp-60000)await grant('refresh_token',{refresh_token:ses.refresh});
 const r=await fetch(C.url.replace(/\/$/,'')+path,{...opt,headers:{apikey:C.key,'Content-Type':'application/json',...(auth&&ses?{Authorization:'Bearer '+ses.token}:{}),...opt.headers}});
 const t=await r.text(),j=t?JSON.parse(t):null;if(!r.ok)throw Error(j?.msg||j?.error_description||j?.message||r.status);return j};
const keep=j=>{ses={token:j.access_token,refresh:j.refresh_token,exp:Date.now()+j.expires_in*1000,uid:j.user.id,email:j.user.email};put('sakinaCloud',ses)};
const grant=async(type,body)=>keep(await call('/auth/v1/token?grant_type='+type,{method:'POST',body:JSON.stringify(body)},false));
const row=()=>call('/rest/v1/sakina_data?select=data,updated_at&user_id=eq.'+ses.uid).then(a=>a[0]);
const apply=(r,meta)=>{const cur=localStorage.sakina;if(cur&&data(cur)===JSON.stringify(canon(r.data)))return put('sakinaMeta',{uid:ses.uid,at:r.updated_at,sum:sum(data(cur))});if(document.activeElement?.matches('input:not([type=file]),textarea'))return;if(cur&&meta.uid===ses.uid&&sum(data(cur))!==meta.sum)localStorage.sakinaBackup=cur;
 localStorage.sakina=JSON.stringify(merge(r.data,cur?JSON.parse(cur):{}));put('sakinaMeta',{uid:ses.uid,at:r.updated_at,sum:sum(data(localStorage.sakina))});location.reload()};
const sync=async()=>{if(!on||!ses||busy)return;busy=true;try{
 const meta=get('sakinaMeta',{}),r=await row();
 if(r&&(meta.uid!==ses.uid||r.updated_at!==meta.at))return apply(r,meta);
 if(!r&&meta.uid&&meta.uid!==ses.uid){localStorage.sakinaBackup=localStorage.sakina;localStorage.removeItem('sakina');put('sakinaMeta',{uid:ses.uid});return location.reload()}
 save();const cur=data(localStorage.sakina),now=new Date().toISOString(),body=JSON.stringify({user_id:ses.uid,data:JSON.parse(cur),updated_at:now});
 if(!r||sum(cur)!==meta.sum){
  const res=await call('/rest/v1/sakina_data'+(r?`?user_id=eq.${ses.uid}&updated_at=eq.${encodeURIComponent(r.updated_at)}`:''),{method:r?'PATCH':'POST',headers:{Prefer:'return=representation'},body});
  if(res.length)put('sakinaMeta',{uid:ses.uid,at:res[0].updated_at,sum:sum(cur)})}
 say(L('تمت المزامنة ✓','Synced ✓'))}catch(e){say(L('تعذّرت المزامنة: ','Sync failed: ')+e.message)}finally{busy=false}};
const form=()=>`<form data-cf style="display:grid;gap:8px"><input type="email" required placeholder="${L('البريد الإلكتروني','Email')}" aria-label="${L('البريد الإلكتروني','Email')}" autocomplete="email"><input type="password" required minlength="6" placeholder="${L('كلمة المرور (٦ خانات على الأقل)','Password (6+ characters)')}" aria-label="${L('كلمة المرور','Password')}"><button class="on" value="in">${L('دخول بالبريد','Sign in')}</button><button value="up">${L('إنشاء حساب جديد','Create account')}</button><small data-cs role="status">${esc(note)}</small></form>`;
const panel=()=>!on?`<p><small>${L('لم تُضف بيانات Supabase في ملف config.js بعد.','Add your Supabase details to config.js first.')}</small></p>`
 :ses?`<p dir="ltr">${esc(ses.email)}</p><p><button class="on" data-c="sync">${L('مزامنة الآن','Sync now')}</button> <button data-c="out">${L('خروج من البريد','Sign out')}</button></p>${localStorage.sakinaBackup?`<p><button data-c="back">${L('استرجاع نسختي السابقة','Restore previous copy')}</button></p>`:''}<small data-cs role="status">${esc(note)}</small>`:form();
const me=views.me;views.me=()=>me()+card(L('المزامنة بالبريد','Email sync'),panel());
if(on&&!ses){const d=document.createElement('details');d.className='card';d.style.cssText='width:min(340px,100%);margin-top:10px';d.innerHTML='<summary>'+L('لديّ حساب بالبريد / أريد المزامنة','Sign in with email to sync')+'</summary>'+form();document.querySelector('#login').append(d);document.querySelector('#login').style.alignContent='center'}
addEventListener('submit',async e=>{if(!e.target.matches('[data-cf]'))return;e.preventDefault();e.stopImmediatePropagation();
 const f=e.target,email=f[0].value.trim(),password=f[1].value;say('…');try{
  if(e.submitter?.value==='up'){const j=await call('/auth/v1/signup',{method:'POST',body:JSON.stringify({email,password})},false);
   if(!j.access_token)return say(L('افتحي بريدك وأكّدي الحساب، ثم سجّلي الدخول.','Confirm your email, then sign in.'));keep(j)}
  else await grant('password',{email,password});
  if(!get('sakinaLock',null)){const n=email.split('@')[0],h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(n+'|'+password)))].map(b=>b.toString(16).padStart(2,'0')).join('');put('sakinaLock',{n,h})}
  sessionStorage.sakinaIn=1;await sync();location.reload()}catch(x){say(x.message)}},true);
addEventListener('click',async e=>{const a=e.target.closest('[data-c]')?.dataset.c;if(!a)return;
 if(a==='sync')sync();
 if(a==='out'){await sync();ses=null;localStorage.removeItem('sakinaCloud');location.reload()}
 if(a==='back'){const old=localStorage.sakinaBackup;localStorage.sakinaBackup=localStorage.sakina;localStorage.sakina=old;location.reload()}});
setInterval(()=>{if(!document.hidden){const m=get('sakinaMeta',{});if(localStorage.sakina&&sum(data(localStorage.sakina))!==m.sum)sync()}},5000);
setInterval(()=>{if(!document.hidden)sync()},30000);
addEventListener('visibilitychange',()=>sync());addEventListener('online',()=>sync());
draw();sync()}
