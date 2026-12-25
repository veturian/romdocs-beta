/* Loads one guide's data, then starts the shared app. */
(()=>{
const me=document.currentScript, slug=me.dataset.slug, v=me.dataset.v;
const site=new URL('../',me.src).href, base=new URL(slug+'/',site).pathname;
window.RD={site,slug,base,v};
const get=f=>fetch(site+slug+'/data/'+f+'.json?v='+v).then(r=>{if(!r.ok)throw new Error(f+' '+r.status);return r.json()});
const add=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.body.appendChild(s)});
Promise.all(['dex','moves','sprites','encounters','items','info'].map(get).concat(get('trainers').catch(()=>({TRN:null})),get('types').catch(()=>({TY:null})))).then(async parts=>{
  Object.assign(window,...parts);
  await add(site+'assets/router.js?v='+v);
  const seo=document.getElementById('seo'); if(seo)seo.remove();
  await add(site+'assets/app.js?v='+v);
  if(TRN)await add(site+'assets/trainers.js?v='+v);
  if(TY)await add(site+'assets/team.js?v='+v);
  if(RD_CFG.atlas)await add(site+'assets/atlas.js?v='+v);
  RT.ready();
  document.documentElement.classList.remove('booting');
  if('serviceWorker' in navigator&&location.protocol==='https:')
    navigator.serviceWorker.register(site+'sw.js').then(()=>navigator.serviceWorker.ready).then(r=>r.active&&r.active.postMessage({save:slug}));
}).catch(e=>{console.error(e);document.documentElement.classList.remove('booting');const p=document.createElement('p');p.style.cssText='padding:2rem;text-align:center';p.textContent="This guide couldn't load. Check your connection and refresh.";document.body.appendChild(p)});
})();
