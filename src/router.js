/* Real page addresses. The app still speaks "#dex/key"; this translates to and from paths. */
const HACKNAME=RD_CFG.name, REGION=RD_CFG.region;
const slugify=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/♀/g,'-f').replace(/♂/g,'-m').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const RT=(()=>{
  const mon={},monSlug={},area={},areaSlug=[],seen={};
  const trArea=(window.TRN?TRN.areas:[]).map(a=>slugify(a.name));
  DX.forEach(c=>{const s=c.k.replace(/_/g,'-');monSlug[c.k]=s;mon[s]=c.k});
  DATA.forEach((a,i)=>{let s=slugify(a.name);if(seen[s])s+='-'+(++seen[s]);else seen[s]=1;areaSlug[i]=s;area[s]=i});
  const toPath=h=>{const [t,a,f]=h.slice(1).split('/');
    if(t==='tr')return 'trainers/'+(trArea[+a]!==undefined&&a!==undefined?trArea[+a]+'/'+(f!==undefined?f+'/':''):'');
    if(t==='enc')return 'encounters/'+(a!==undefined&&areaSlug[+a]?areaSlug[+a]+'/':'');
    if(t==='atlas')return 'atlas/'+(a?'?'+a:'');
    if(t==='items')return 'items/'+(a?a+'/':'');
    if(t==='team')return 'team/'+(a?a+'/':'');
    if(t==='info')return 'info/'+(a?a+'/':'');
    if(t==='dex'&&a&&monSlug[a])return 'pokemon/'+monSlug[a]+'/'+(+f?'?form='+f:'');
    return ''};
  const hash=()=>{const p=decodeURIComponent(location.pathname.slice(RD.base.length)).replace(/index\.html$/,'').split('/');
    if(p[0]==='encounters')return '#enc'+(p[1] in area?'/'+area[p[1]]:'');
    if(p[0]==='trainers'){const i=trArea.indexOf(p[1]);return '#tr'+(i<0?'':'/'+i+(p[2]?'/'+p[2]:''))}
    if(p[0]==='atlas'){const q=location.search.slice(1);return '#atlas'+(q?'/'+q:'')}
    if(p[0]==='items')return '#items'+(p[1]?'/'+p[1]:'');
    if(p[0]==='team')return '#team'+(p[1]?'/'+p[1]:'');
    if(p[0]==='info')return '#info'+(p[1]?'/'+p[1]:'');
    if(p[0]==='pokemon'&&mon[p[1]]){const f=new URLSearchParams(location.search).get('form');return '#dex/'+mon[p[1]]+(f?'/'+f:'')}
    return '#dex'};
  const title=()=>{const [t,a]=hash().slice(1).split('/');let n='';
    if(t==='dex'&&a)n=(DX.find(c=>c.k===a)||{}).n;
    else if(t==='enc')n=a!==undefined?DATA[+a].name:'Wild Encounters';
    else if(t==='items')n=a?(ITEMS.find(o=>o.k===a)||{}).n:'Items';
    else if(t==='info')n='Info';
    else if(t==='tr')n='Trainers';
    else if(t==='team')n='Team builder';
    else if(t==='atlas')n='Atlas';
    document.title=(n?n+' – ':'')+'Pokémon '+HACKNAME+(n?'':' Documentation & Wiki – Pokédex, Locations, Items')};
  const fire=()=>dispatchEvent(new Event('hashchange'));
  const go=(h,swap)=>{const u=RD.base+toPath(h);if(u!==location.pathname+location.search)history[swap?'replaceState':'pushState'](null,'',u);fire()};
  const links=root=>root.querySelectorAll&&root.querySelectorAll('a[href^="#"]').forEach(a=>{const h=a.getAttribute('href');if(h.length>1){a.dataset.h=h;a.setAttribute('href',RD.base+toPath(h))}});
  /* old links such as unbound/#dex/gible keep working */
  const old=()=>{if(/^#(dex|enc|tr|items|info|team|atlas)(\/|$)/.test(location.hash))history.replaceState(null,'',RD.base+toPath(location.hash))};
  old(); history.scrollRestoration='manual';
  addEventListener('popstate',fire);
  return {hash,go,url:h=>RD.base+toPath(h),ready(){
    addEventListener('hashchange',()=>{old();title()});
    new MutationObserver(m=>m.forEach(r=>r.addedNodes.forEach(n=>n.nodeType===1&&links(n.parentNode||n)))).observe(document.body,{childList:true,subtree:true});
    links(document.body); fire();
  }};
})();
