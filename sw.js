// Service worker CUAN: aplikasi tetap terbuka saat offline; data dikirim lewat jaringan (Supabase).
const V='cuan-v5',SHELL=['./','config.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return; // Supabase & font tidak disentuh
  const nav=r.mode==='navigate',key=nav?'./':r;
  // jaringan dulu supaya update langsung terlihat; sinyal jelek (>3 detik) atau offline memakai cache
  const net=fetch(r).then(res=>{if(res.ok&&!res.redirected){const cp=res.clone();return caches.open(V).then(c=>c.put(key,cp)).catch(()=>{}).then(()=>res)}return res});
  const old=()=>caches.match(key);
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(Promise.race([net.catch(()=>null),new Promise(k=>setTimeout(k,3000,null))]).then(x=>x||old().then(m=>m||net)));
});
