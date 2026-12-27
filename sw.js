const C='sakina-v26',F=['./','index.html','config.js','cloud.js','push.js','manifest.webmanifest','icon-192.png','icon-512.png','notif.png','badge.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.url.includes('.supabase.'))return;
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const x=r.clone();caches.open(C).then(c=>c.put(e.request,x));return r}).catch(()=>caches.match(e.request)))});
self.addEventListener('push',e=>{const d=e.data?e.data.json():{};e.waitUntil(self.registration.showNotification(d.title||'سكينة',{body:d.body||'',icon:'icon-192.png',badge:'badge.png',image:'notif.png',actions:[{action:'open',title:'🌹 افتحي سكينة'},{action:'later',title:'لاحقًا'}],tag:d.tag,dir:'rtl',vibrate:[300,150,300,150,600],requireInteraction:true}))});
self.addEventListener('notificationclick',e=>{e.notification.close();if(e.action==='later')return;e.waitUntil(clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():clients.openWindow('./')))});
