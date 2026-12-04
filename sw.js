const C='guc-defteri-v2',FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png','./icon-512-maskable.png','./fonts/barlow-condensed-latin-600-normal.woff2','./fonts/barlow-condensed-latin-700-normal.woff2','./fonts/barlow-condensed-latin-ext-600-normal.woff2','./fonts/barlow-condensed-latin-ext-700-normal.woff2','./fonts/barlow-latin-400-normal.woff2','./fonts/barlow-latin-500-normal.woff2','./fonts/barlow-latin-600-normal.woff2','./fonts/barlow-latin-ext-400-normal.woff2','./fonts/barlow-latin-ext-500-normal.woff2','./fonts/barlow-latin-ext-600-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);if(u.origin!==location.origin)return;
  if(u.search){e.respondWith(fetch(q).catch(()=>caches.match('./index.html')));return}
  const net=fetch(q).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp))}return r});
  const html=q.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('.html');
  if(html)e.respondWith(Promise.race([net,new Promise((_,rej)=>setTimeout(rej,3000))]).catch(()=>caches.match(q).then(r=>r||caches.match('./index.html')).then(r=>r||net)));
  else{e.respondWith(caches.match(q).then(r=>r||net));e.waitUntil(net.catch(()=>{}))}});
