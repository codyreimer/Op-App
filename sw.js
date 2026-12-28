const C='opapp',FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
// newest version when there is signal, saved copy when there is not
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||new URL(r.url).origin!=location.origin)return;
const net=fetch(r,{cache:'no-cache'}).then(async res=>{if(res.ok){const c=await caches.open(C);await c.put(r,res.clone())}return res});
const saved=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode=='navigate'?caches.match('./'):undefined));
e.respondWith(Promise.race([net,new Promise((ok,no)=>setTimeout(no,3000))]).then(res=>res.ok?res:saved().then(m=>m||res)).catch(()=>saved().then(m=>m||net)));
e.waitUntil(net.catch(()=>{}))});
