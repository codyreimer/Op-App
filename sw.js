const C='opapp',FILES=['./','index.html','manifest.json','icon-sun-192.png','icon-sun-512.png'];
// the page finder: large and never changes, so keep one saved copy (rename the cache if the files change)
const M='opml1',ML=['ml/doccornernet_lean.bin','ml/scanic-mlDetector.js','ml/scanic-wasm_nn_st_relaxed_base64.js','ml/scanic-wasm_nn_st_simd_base64.js'];
// the built-in PDF reader, kept the same way (rename the cache when these files change)
const P='oppdf1',PDF=['pdf/fonts/FoxitDingbats.pfb','pdf/fonts/FoxitFixed.pfb','pdf/fonts/FoxitFixedBold.pfb','pdf/fonts/FoxitFixedBoldItalic.pfb','pdf/fonts/FoxitFixedItalic.pfb','pdf/fonts/FoxitSerif.pfb','pdf/fonts/FoxitSerifBold.pfb','pdf/fonts/FoxitSerifBoldItalic.pfb','pdf/fonts/FoxitSerifItalic.pfb','pdf/fonts/FoxitSymbol.pfb','pdf/fonts/LiberationSans-Bold.ttf','pdf/fonts/LiberationSans-BoldItalic.ttf','pdf/fonts/LiberationSans-Italic.ttf','pdf/fonts/LiberationSans-Regular.ttf','pdf/pdf.min.mjs','pdf/pdf.worker.min.mjs','pdf/wasm/jbig2.wasm','pdf/wasm/openjpeg.wasm','pdf/wasm/qcms_bg.wasm'];
// the game's song, kept the same way so it plays with no signal
const U='opmus3',MUS=['music/battle.mp3','music/casino.mp3'];
self.addEventListener('install',e=>e.waitUntil(caches.open(P).then(c=>c.addAll(PDF)).catch(()=>{}).then(()=>caches.open(M).then(c=>c.addAll(ML))).catch(()=>{}).then(()=>caches.open(C)).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>caches.open(U).then(c=>c.addAll(MUS)).catch(()=>{})).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.delete('opmus1').then(()=>caches.delete('opmus2')).then(()=>clients.claim())));
// newest version when there is signal, saved copy when there is not
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||new URL(r.url).origin!=location.origin)return;
// the update check always goes to the network and is never saved
if(new URL(r.url).pathname.endsWith('/version.txt'))return;
const big=new URL(r.url).pathname.match(/\/(ml|pdf|music)\//);
if(big)return e.respondWith(caches.open(big[1]=='ml'?M:big[1]=='pdf'?P:U).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));
const net=fetch(r,{cache:'no-cache'}).then(async res=>{if(res.ok){const c=await caches.open(C);await c.put(r,res.clone())}return res});
const saved=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode=='navigate'?caches.match('./'):undefined));
e.respondWith(Promise.race([net,new Promise((ok,no)=>setTimeout(no,3000))]).then(res=>res.ok?res:saved().then(m=>m||res)).catch(()=>saved().then(m=>m||net)));
e.waitUntil(net.catch(()=>{}))});
