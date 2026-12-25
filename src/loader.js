/* Loads one guide's data, then starts the shared app. */
(()=>{
const me=document.currentScript, slug=me.dataset.slug, v=me.dataset.v;
const site=new URL('../',me.src).href, base=new URL(slug+'/',site).pathname;
window.RD={site,slug,base,v};
const get=f=>fetch(site+slug+'/data/'+f+'.json?v='+v).then(r=>{if(!r.ok)throw new Error(f+' '+r.status);return r.json()});
const add=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.body.appendChild(s)});
Promise.all(['dex','moves','sprites','encounters','items','info'].map(get).concat(get('trainers').catch(()=>({TRN:null})),get('types').catch(()=>({TY:null})),get('alt').catch(()=>({ALT:null})))).then(async parts=>{
  Object.assign(window,...parts);
  if(window.ALT){   // lay the chosen version over the data before anything reads it
    try{RD.ver=localStorage.getItem('ver-'+slug)}catch(e){}
    RD.ver=RD.ver||VERSIONS[0][0];
    if(RD.ver!==VERSIONS[0][0]){const A=Object.assign({DX:{},MV:{},DEX:{},ITEMS:{},IM:IM,PL:PL,SPR:SPR},ALT);if(A.DATA)DATA=A.DATA;DX.forEach(c=>{if(A.DX[c.k])Object.assign(c,A.DX[c.k])});Object.assign(MV,A.MV);IM=A.IM;PL=A.PL;SPR=A.SPR;
      Object.keys(A.DEX).forEach(n=>{if(DEX[n])DEX[n].t=A.DEX[n].t});ITEMS.forEach(o=>{if(A.ITEMS[o.k])o.loc=A.ITEMS[o.k]})}
  }
  await add(site+'assets/router.js?v='+v);
  const seo=document.getElementById('seo'); if(seo)seo.remove();
  await add(site+'assets/app.js?v='+v);
  if(TRN)await add(site+'assets/trainers.js?v='+v);
  if(TY)await add(site+'assets/team.js?v='+v);
  if(RD_CFG.atlas)await add(site+'assets/atlas.js?v='+v);
  if(RD_CFG.extra)await add(site+slug+'/extra.js?v='+v);   // a feature only this hack has
  RT.ready();
  document.documentElement.classList.remove('booting');
  if('serviceWorker' in navigator&&location.protocol==='https:')
    navigator.serviceWorker.register(site+'sw.js').then(()=>navigator.serviceWorker.ready).then(r=>r.active&&r.active.postMessage({save:slug}));
}).catch(e=>{console.error(e);document.documentElement.classList.remove('booting');const p=document.createElement('p');p.style.cssText='padding:2rem;text-align:center';p.textContent="This guide couldn't load. Check your connection and refresh.";document.body.appendChild(p)});
})();
