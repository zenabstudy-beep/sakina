{const KEY='BKYVx2FWEXhzFvHUiHyr1J14w3oSumnAPYDEUahS3YMiVl_HQt5mgnzPGSLXuKATEg1X0VURJ4Ayuruaot4jJ-A',L=(a,e)=>S.en?e:a,C=window.SAKINA||{};let msg='';
S.nag||={on:true,t:'20:00'};
const ses=()=>{try{return JSON.parse(localStorage.sakinaCloud)}catch(e){return null}};
const bytes=s=>Uint8Array.from(atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const base=views.alerts;
views.alerts=()=>base()+card(L('إشعارات والتطبيق مغلق','Notifications when closed'),`<div class="row"><span>${L('ذكّريني بالمهام غير المنجزة','Remind me of unfinished tasks')}</span><input type="time" id="nagt" value="${S.nag.t}" aria-label="${L('الوقت','Time')}"><button class="${S.nag.on?'on':''}" data-pu="nag">${S.nag.on?L('مفعّل','On'):L('متوقف','Off')}</button></div><p><button class="on" data-pu="sub">${L('فعّلي الإشعارات على هذا الجهاز','Enable on this device')}</button></p><p role="status">${msg}</p><small>${L('تصلك أيضًا التنبيهات المفعّلة في الأعلى.','Active reminders above are sent too.')}</small>`);
const sub=async()=>{try{
 if(!ses())throw Error(L('سجّلي الدخول بالبريد أولًا من «ملفي».','Sign in with email first (My profile).'));
 if(!('PushManager' in window))throw Error(L('هذا المتصفح لا يدعم الإشعارات. على الآيفون ثبّتي التطبيق أولًا.','Push is not supported. On iPhone, install the app first.'));
 if(await Notification.requestPermission()!=='granted')throw Error(L('لم يُسمح بالإشعارات.','Permission was not granted.'));
 const reg=await navigator.serviceWorker.ready;const prev=await reg.pushManager.getSubscription();if(prev&&new Uint8Array(prev.options.applicationServerKey).join()!==bytes(KEY).join())await prev.unsubscribe();const s=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(KEY)});
 const r=await fetch(C.url+'/rest/v1/sakina_push?on_conflict=endpoint',{method:'POST',headers:{apikey:C.key,Authorization:'Bearer '+ses().token,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},body:JSON.stringify({endpoint:s.endpoint,user_id:ses().uid,sub:s,tz:Intl.DateTimeFormat().resolvedOptions().timeZone})});
 if(!r.ok)throw Error(L('تعذّر الحفظ. نفّذي push.sql ثم اضغطي «مزامنة الآن» وأعيدي المحاولة. ','Could not save. Run push.sql, sync, and retry. ')+r.status);
 msg=L('تم تفعيل هذا الجهاز ✓','This device is enabled ✓')}catch(e){msg=e.message}draw()};
addEventListener('click',e=>{const a=e.target.closest('[data-pu]')?.dataset.pu;if(a==='sub')sub();if(a==='nag'){S.nag.on=!S.nag.on;draw()}});
addEventListener('change',e=>{if(e.target.id==='nagt'){S.nag.t=e.target.value;save()}});
draw()}
