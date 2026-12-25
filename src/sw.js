/* Online first, saved copy when offline. A guide is saved whole and swapped in only when
   every file of the new version has arrived, so nobody gets a half-updated guide. */
const ROOT=new URL('./',self.location).href;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* A few files plus one bundle of pictures: GitHub refuses visitors who ask for thousands of files at once. */
const saving={};
async function save(slug){
  const res=await fetch(ROOT+slug+'/files.json',{cache:'no-cache'}); if(!res.ok)return;
  const m=await res.json(), name='rd-'+slug+'-'+m.v;
  /* the marker is written last, so a save cut off half way is finished next time */
  if(!(await (await caches.open(name)).match(ROOT+slug+'/saved'))){
    const c=await caches.open(name+'-tmp');
    await c.addAll(m.files.map(f=>ROOT+f));
    const p=await fetch(ROOT+m.pack); if(!p.ok)return;
    for(const [path,b64] of Object.entries(await p.json())){
      const bytes=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));
      await c.put(ROOT+path,new Response(bytes,{headers:{'Content-Type':path.endsWith('.webp')?'image/webp':'image/png'}}));
    }
    const done=await caches.open(name);
    for(const r of await c.keys())await done.put(r,await c.match(r));
    await done.put(ROOT+slug+'/saved',new Response('ok'));
    await caches.delete(name+'-tmp');
  }
  for(const k of await caches.keys())if(k.startsWith('rd-'+slug+'-')&&k!==name)await caches.delete(k);
}
self.addEventListener('message',e=>{const slug=e.data&&e.data.save; if(slug)e.waitUntil(saving[slug]=saving[slug]||save(slug).finally(()=>delete saving[slug]))});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET'||!req.url.startsWith(ROOT))return;
  /* pictures are named after their contents, so a saved one never goes stale: don't ask again */
  if(/^(sprites|assets\/img)\//.test(req.url.slice(ROOT.length))){
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req)));
    return;
  }
  const saved=async()=>await caches.match(req)||await caches.match(req,{ignoreSearch:true});
  /* when GitHub says "too many requests" or is down, a saved copy beats its error page */
  e.respondWith(fetch(req,{cache:'no-cache'}).catch(()=>new Promise(ok=>setTimeout(ok,600)).then(()=>fetch(req.url))).then(async r=>(r.status===429||r.status>=500)&&await saved()||r).catch(async()=>{
    const hit=await saved(); if(hit)return hit;
    if(req.mode==='navigate'){
      const slug=req.url.slice(ROOT.length).split('/')[0], home=await caches.match(ROOT+slug+'/index.html');
      if(home)return new Response((await home.text()).replace('<head>','<head><base href="'+ROOT+slug+'/">'),{headers:{'Content-Type':'text/html; charset=utf-8'}});
      return new Response("You're offline and this guide hasn't been saved yet.",{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }
    return Response.error();
  }));
});
