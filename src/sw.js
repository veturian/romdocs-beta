/* Online first, saved copy when offline. A guide is saved whole and swapped in only when
   every file of the new version has arrived, so nobody gets a half-updated guide. */
const ROOT=new URL('./',self.location).href;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function save(slug){
  const m=await (await fetch(ROOT+slug+'/files.json',{cache:'no-cache'})).json();
  const name='rd-'+slug+'-'+m.v;
  if(!(await caches.has(name))){
    const c=await caches.open(name+'-tmp');
    for(let i=0;i<m.files.length;i+=40)await c.addAll(m.files.slice(i,i+40).map(f=>ROOT+f));
    const done=await caches.open(name);
    for(const r of await c.keys())await done.put(r,await c.match(r));
    await caches.delete(name+'-tmp');
  }
  for(const k of await caches.keys())if(k.startsWith('rd-'+slug+'-')&&k!==name)await caches.delete(k);
}
self.addEventListener('message',e=>{if(e.data&&e.data.save)e.waitUntil(save(e.data.save))});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET'||!req.url.startsWith(ROOT))return;
  e.respondWith(fetch(req,{cache:'no-cache'}).catch(async()=>{
    const hit=await caches.match(req)||await caches.match(req,{ignoreSearch:true}); if(hit)return hit;
    if(req.mode==='navigate'){
      const slug=req.url.slice(ROOT.length).split('/')[0], home=await caches.match(ROOT+slug+'/index.html');
      if(home)return new Response((await home.text()).replace('<head>','<head><base href="'+ROOT+slug+'/">'),{headers:{'Content-Type':'text/html; charset=utf-8'}});
      return new Response("You're offline and this guide hasn't been saved yet.",{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }
    return Response.error();
  }));
});
