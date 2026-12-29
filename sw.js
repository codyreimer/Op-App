const C='opapp',FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
// the page finder: large and never changes, so keep one saved copy (rename the cache if the files change)
const M='opml1',ML=['ml/doccornernet_lean.bin','ml/scanic-mlDetector.js','ml/scanic-wasm_nn_mt_relaxed_base64.js','ml/scanic-wasm_nn_st_relaxed_base64.js','ml/scanic-wasm_nn_st_simd_base64.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(M).then(c=>c.addAll(ML)).catch(()=>{}).then(()=>caches.open(C)).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
// newest version when there is signal, saved copy when there is not
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||new URL(r.url).origin!=location.origin)return;
if(new URL(r.url).pathname.includes('/ml/'))return e.respondWith(caches.open(M).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));
const net=fetch(r,{cache:'no-cache'}).then(async res=>{if(res.ok){const c=await caches.open(C);await c.put(r,res.clone())}return res});
const saved=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode=='navigate'?caches.match('./'):undefined));
e.respondWith(Promise.race([net,new Promise((ok,no)=>setTimeout(no,3000))]).then(res=>res.ok?res:saved().then(m=>m||res)).catch(()=>saved().then(m=>m||net)));
e.waitUntil(net.catch(()=>{}))});
