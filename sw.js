// Najprv siet, bez signalu ulozena kopia. Cudzie ulozene kopie (Taxi) sa nemazu. Airtable tadialto nejde.
const PRE='dennik-',CACHE=PRE+'D-05',ASSETS=['./','./index.html','./style.css','./app.js','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PRE)&&x!==CACHE).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);const old=()=>c.match(e.request,{ignoreSearch:true});
  const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
  try{return await Promise.race([net,new Promise((_,x)=>setTimeout(()=>x(Error('pomale')),4000))])}catch{return(await old())||net}})())});
