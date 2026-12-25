/* ===================== Atlas tab =====================
   One zoomable map for every hack that has map data (data/atlas.json), loaded when first opened. */
let atlasApp=null,atlasLoading=null;
window.atlasSize=function(){
  const h=document.querySelector('header.top'),t=document.querySelector('.htabs');const top=Math.max(0,h.getBoundingClientRect().bottom),bar=getComputedStyle(t).position==='fixed'?window.innerHeight-t.getBoundingClientRect().top:0;
  document.getElementById('atlas').style.height=Math.max(320,window.innerHeight-top-bar)+'px'};
window.atlasEnter=function(){
  if(atlasApp)return atlasApp.enter();
  atlasLoading=atlasLoading||fetch(RD.site+RD.slug+'/data/atlas.json?v='+RD.v).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{
    atlasText(d.ATLAS);atlasApp=atlasBoot(d.ATLAS);atlasApp.init();if(!document.getElementById('atlas').hidden)atlasApp.enter()
  }).catch(e=>{console.error(e);atlasLoading=null;document.getElementById('at-context').textContent="The map couldn't load. Check your connection and try again."});
};
/* the few words that differ by hack: region names and which markers the help lists */
function atlasText(ATD){
  const el=id=>document.getElementById('at-'+id),many=ATD.regions.length>1,kinds=new Set(ATD.maps.flatMap(m=>m.pins.map(p=>p[0])));
  el('eyebrow').textContent=ATD.eyebrow;
  if(many)el('regions').innerHTML=ATD.regions.map(([k,n],i)=>`<button class="btn" id="at-${k.toLowerCase()}" type="button" aria-pressed="${!i}">${n.replace(/ Islands$/,'')}</button>`).join('');
  el('regions').hidden=!many;
  el('help-regions').hidden=!many;
  el('help-dive').hidden=!ATD.maps.some(m=>m.pins.some(p=>p[5]==='Dive location'));
  el('help-indoor').hidden=!kinds.has('indoor');
  el('help-hidden').hidden=!kinds.has('hidden');
}
function atlasBoot(ATD){
const AT=document.getElementById('atlas');
const $=id=>document.getElementById('at-'+id);
/* wild tables, items and names come from the hack's own data (DATA, ITEMS, DX) */
const KINDX={g:'Ground item',h:'Hidden item',n:'NPC gift',t:'Trainer reward',b:'Berry tree',f:'Fishing',m:'Minigame'};
const nz=t=>String(t).toLowerCase().replace(/[^a-z0-9]/g,'');
let DXN=null;
function sp(n){
 if(NAMEKEY[n])return BYKEY[NAMEKEY[n]].n;
 if(!DXN){DXN={};DX.forEach(c=>{DXN[nz(c.n)]=c})}
 const c=DXN[nz(n)];return c?c.n:n;
}
function spLink(n,node){
 const nm=sp(n);sp(nm);const k=NAMEKEY[nm]||(DXN[nz(nm)]&&DXN[nz(nm)].k);
 if(!k)return node.textContent=nm,node;
 const a=document.createElement('a');a.href='#dex/'+k;a.textContent=nm;node.append(a);return node;
}
const IMGS=ATD.imgs, shared=(n,x)=>RD.site+'sprites/'+n+'.'+x;
const {trainers,portraits}=ATD;
const moves={};
ITEMS.forEach(o=>{const m=/^((?:TM|HM)\d+) (.+)$/.exec(o.n);if(m)moves[m[1]]=m[2]});
/* every wild table, item and name comes from the page's own data (DATA, ITEMS, DX) */
function wildFor(m){
 const out=[];
 const lv=t=>String(t).replace(/^L/,'').replace('-','–');
 const add=(areaName,pre)=>{
  const a=DATA.find(x=>x.name===areaName);if(!a||!m.wl)return;
  const used=new Set(ATD.maps.filter(x=>x.name===areaName).flatMap(x=>x.ws||[])),mine=new Set(m.ws||[]);
  for(const r of a.rows){
   if(used.has(r.sub)&&!mine.has(r.sub))continue;
   /* areas split into numbered sections show only the section this map is */
   if(m.part&&/^Section \d+$/.test(r.sub||'')&&r.sub!=='Section '+m.part)continue;
   const sub=used.has(r.sub)?'':r.sub;
   const tag=pre+(sub?sub+' · ':'');
   /* Mystic Crystal splits some tables by time of day: r.g holds [[day parts],[rows]] groups */
   const variants=r.g?r.g.map(([parts,d])=>[' · '+parts.join(' / '),d]):r.n&&r.n!=='same'?[[' · Day',r.d],[' · Night',r.n]]:[['',r.d]];
   for(const [when,d] of variants){
    if(!d)continue;
    const rows=x=>x.map(e=>[e[0],e[1],lv(e[2])]);
    if(r.m==='Walk')out.push([tag+'Walking'+when,rows(d)]);
    else if(r.m==='Surf')out.push([tag+'Surfing'+when,rows(d)]);
    else if(r.m==='Dive')out.push([tag+'Diving'+when,rows(d)]);
    else if(r.m==='Rock Smash')out.push([tag+'Rock Smash'+when,rows(d)]);
    else if(r.m==='Fish'&&d.fish)for(const [rod,rr] of d.fish)out.push([tag+({'OLD ROD':'Old Rod','GOOD ROD':'Good Rod','SUPER ROD':'Super Rod'}[rod]||rod)+when,rows(rr)]);
    else if(r.m!=='Static'&&r.m!=='Roaming'&&Array.isArray(d)&&d.length&&typeof d[0][1]==='number')out.push([tag+r.m+when,rows(d)]);
   }
  }
 };
 add(m.name,'');
 for(const x of m.also||[])add(x,'Bug Contest · ');
 return out;
}
/* some pins and trainer teams belong to one game mode only */
function modePin(p){if(!window.ALT)return p;const mk=window.RD&&RD.ver==='g'?'g':'c';
 if(p[0]==='pokemon'&&p[6]&&p[6]!==mk)return null;
 if((p[0]==='building'||p[0]==='indoor')&&p[6]&&p[6].some&&p[6].some(r=>r[2])){const rows=p[6].filter(r=>!r[2]||r[2]===mk).map(r=>r.slice(0,2)),n=rows.length;
  if(!n&&p[0]==='indoor')return null;return [p[0],p[1],p[2],p[3],p[4],p[0]==='indoor'?n+' thing'+(n===1?'':'s')+' inside':p[5],rows]}
 return p}
function itemPins(m){
 const out=[],spot=new Map();
 for(const p of m.pins){
  if(p[0]!=='item'){const q=modePin(p);if(q)out.push(q);continue}
  const it=ITBY[p[3]];if(!it)continue;
  const desc=KINDX[p[5]]+(p[6]?' · '+p[6]:''),k=p[1]+','+p[2];
  const tm=/^(TM|HM)\d/.test(it.n);
  let pin=spot.get(k);
  if(!pin){pin=[tm?'tm':'item',p[1],p[2],it.n,[],desc,it.k,[],[]];spot.set(k,pin);out.push(pin)}
  if(pin[8].some(([key,d])=>key===it.k&&d===desc))continue;
  pin[7].push([desc,it.n]);pin[8].push([it.k,desc]);
  if(!tm)pin[0]='item';
 }
 for(const pin of spot.values())if(pin[7].length>1){
  pin[3]=pin[7].length+' Items';
  pin[5]=[...new Set(pin[7].map(([d])=>d))].join(' / ');
 }
 return out;
}
const maps=ATD.maps.map(m=>Object.assign({},m,{wild:wildFor(m),pins:itemPins(m)}));
const v=$('viewport'),scene=$('scene'),overlay=$('overlay'),list=$('list'),pop=$('popup');
const active_=()=>!AT.hidden;
const KINDS={warp:['↗','Entrances'],item:['●','Items'],tm:['T','TMs / HMs'],indoor:['▣','Indoor items'],trainer:['♟','Trainers'],pokemon:['✦','Pokémon'],building:['⌂','Buildings'],hidden:['◇','Hidden']};
const have=new Set(ATD.maps.flatMap(m=>m.pins.map(p=>p[0])));
if(have.has('item'))have.add('tm');
if(have.has('indoor'))KINDS.building=['⌂','Gates & passages'];
const layers=Object.fromEntries(Object.entries(KINDS).filter(([k])=>have.has(k)));
const active=new Set(Object.keys(layers));
const REGIONS=ATD.regions.map(x=>x[0]),RNAME=Object.fromEntries(ATD.regions);
let REGION=REGIONS[0];
const viewNames={get world(){return RNAME[REGION]}};
const imageCache=new Map();
let boundary;
const tileGrids=[];
const mobile=()=>matchMedia('(max-width:760px)').matches;
let interior=false,selected=null,point=null,positions=[],extents,scale=1,tx=0,ty=0,minScale=.04;
let grid=false,skipClick=false,popupPin=null;
const nav=[];const snap=()=>({selected,point,interior,scale,tx,ty,REGION});const syncBack=()=>{$('back').disabled=nav.length===0};
let visibleNodes=new Map(),frame=0;
const norm=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
const name=m=>m.name+(m.roomLabel?' · '+m.roomLabel:m.part?(m.name==='Day Care Fields'?' · Section ':' · part ')+m.part:'');
const byName=(a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true})||a.id-b.id;
const sorted=[...maps].sort(byName);
const moveLabel=text=>text.replace(/\b(?:TM|HM)\d{2}\b(?!\s+[A-Za-z])/gi,code=>moves[code.toUpperCase()]?code.toUpperCase()+' '+moves[code.toUpperCase()]:code);
function pinDetail(p){
 const party=p[0]==='trainer'?trainers[p[6]]?.mons.map(([mon])=>sp(mon)).join(' '):'';
 const contents=p[0]==='building'||p[0]==='indoor'?p[6].flat().join(' '):p[7]?.length>1?p[7].flat().join(' '):'';
 return [moveLabel(p[3]),moveLabel(p[5]),party,moveLabel(contents)].filter(Boolean).join(' · ');
}
const mapSubtitle=m=>m.roomLabel||(!m.world?'Area map':'Region map');
function searchMatch(text,q){return q.split(/\s+/).every(word=>norm(text).includes(word))}

const pinMap=new Map(maps.map(m=>[m.id,m.pins.map((p,i)=>({m,i,p}))]));
const button=(text,cls,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.addEventListener('click',fn);return b};
function row(title,sub,callback,{arrow='›',highlight=false}={}){
 const b=button('','xrow'+(highlight?' current':''),callback);
 const text=document.createElement('span');text.textContent=title;
 if(sub){const small=document.createElement('small');small.textContent=sub;text.append(small)}
 const glyph=document.createElement('span');glyph.className='arrow';glyph.textContent=arrow;glyph.setAttribute('aria-hidden','true');
 b.append(text,glyph);return b;
}
function heading(text){
 const h=document.createElement('h3');h.className='grouphead';h.textContent=text;list.append(h);
}
function context(title,detail){
 const h=document.createElement('h2');h.className='panelTitle';h.textContent=title;
 const p=document.createElement('p');p.className='sub';p.textContent=detail;$('context').replaceChildren(h,p);
}
function toggleBrowse(open){
 $('shell').classList.toggle('closed',!open);$('browse').setAttribute('aria-expanded',String(open));
}
function renderSidebar(){
 list.replaceChildren();
 $('clear').hidden=!$('query').value;
 const q=norm($('query').value);
 if(q){
  const areas=sorted.filter(m=>searchMatch(name(m),q)||m.wild.some(([method,rows])=>rows.some(([mon])=>searchMatch(mon+' '+method,q))));
  const hits=sorted.flatMap(m=>pinMap.get(m.id).filter(({p})=>searchMatch(pinDetail(p),q)));
  context('Search results',areas.length+' maps · '+hits.length+' markers');
  if(areas.length){heading('Maps');for(const m of areas)list.append(row(name(m),mapSubtitle(m),()=>openMap(m.id)))}
  if(hits.length){heading('Markers');for(const hit of hits)list.append(row(hit.p[3],name(hit.m)+' · '+(hit.p[0]==='building'||hit.p[0]==='indoor'?hit.p[6].map(([,v])=>moveLabel(v)).join(', '):hit.p[7]?.length>1?hit.p[7].map(([,v])=>moveLabel(v)).join(', '):layers[hit.p[0]][1]),()=>goPin(hit),{arrow:layers[hit.p[0]][0]}))}
  if(!areas.length&&!hits.length){const p=document.createElement('p');p.className='xempty';p.textContent='No matching maps or markers.';list.append(p)}
  return;
 }
 if(selected===null){
  const ms=sorted.filter(m=>m.world&&m.region===REGION);
  context(viewNames.world,'Select a map to see its encounters');
  for(const m of ms)list.append(row(name(m),mapSubtitle(m),()=>openMap(m.id)));
  if(ATD.other&&ATD.other.length){heading('Other areas');for(const id of ATD.other)list.append(row(maps[id].name,'Reached by a scripted trip',()=>openMap(id)))}
  return;
 }
 const m=maps[selected];
 context(name(m),'Wild Pokémon encounters');
 if(mobile())$('context').append(button('Done','btn dismissPanel',()=>toggleBrowse(false)));
 renderEncounters(m);
 renderItems(m);
 const ai=DATA.findIndex(x=>x.name===m.name);
 if(ai>=0){heading('Elsewhere on this page');list.append(row('Wild Encounters tab',m.name+' · full tables',()=>{RT.go('#enc/'+ai)},{arrow:'↗'}))}
 const siblings=sorted.filter(a=>a.name===m.name&&a.id!==m.id);
 if(m.links.length||m.pins.some(p=>p[0]==='warp')){
  heading('Connections');
  for(const [direction,title,to] of m.links){
   list.append(row(direction+' · '+title,maps[to[0]].roomLabel||'',()=>jump(to),{arrow:'↗'}));
  }
  for(const hit of pinMap.get(m.id).filter(({p})=>p[0]==='warp'))
   list.append(row(moveLabel(hit.p[3]),hit.p[0]==='warp'?'Entrance':hit.p[5],()=>goPin(hit),{arrow:'↗'}));
 }
 if(siblings.length){
  heading('Other maps in this area');
  for(const a of siblings)list.append(row(name(a),mapSubtitle(a),()=>openMap(a.id)));
 }
 const points=pinMap.get(m.id).filter(({p})=>p[0]!=='warp'&&active.has(p[0]));
 if(points.length){
  heading('Visible marker layers');
  for(const hit of points)list.append(row(moveLabel(hit.p[3]),hit.p[0]==='warp'?'Entrance':hit.p[5],()=>goPin(hit),{arrow:layers[hit.p[0]][0]}));
 }
}
function renderItems(m){
 const rows=[];
 for(const it of ITEMS)for(const l of it.loc){
  if(l[0]!==m.name||l[2]==='p'||l[2]==='s')continue;
  rows.push({it,l});
 }
 for(const [k,kd,note] of m.loose||[]){const it=ITBY[k];if(it&&!rows.some(r=>r.it===it&&r.l[2]===kd))rows.push({it,l:[m.name,-1,kd,note?note+' · no fixed spot':'No fixed spot']})}
 if(!rows.length)return;
 heading('Items in this area');
 const pinned=pinMap.get(m.id).filter(({p})=>p[8]);
 for(const {it,l} of rows){
  const sub=KINDX[l[2]]+(l[3]?' · '+l[3]:'');
  const hit=pinned.find(h=>h.p[8].some(([key,d])=>key===it.k&&d.startsWith(KINDX[l[2]])));
  list.append(hit?row(it.n,sub,()=>goPin(hit),{arrow:layers[hit.p[0]][0]}):row(it.n,sub,()=>{RT.go('#items/'+it.k)},{arrow:'↗'}));
 }
}
function renderEncounters(m){
 if(!m.wild.length){
  const p=document.createElement('p');p.className='xempty';p.textContent='No regular wild encounters in this area.';list.append(p);return;
 }
 for(const [method,rows] of m.wild){
  const card=document.createElement('section');
  card.className='encounter '+(/Rock Smash/.test(method)?'rock':/Walking/.test(method)?'land':'water')+(method.startsWith('Bug Contest')?' contest':'');
  const title=document.createElement('h3');title.textContent=method;
  const table=document.createElement('table'),thead=document.createElement('thead'),body=document.createElement('tbody');
  const headings=document.createElement('tr');
  for(const label of ['Pokémon','Level','Rate']){
   const th=document.createElement('th');th.scope='col';th.textContent=label;headings.append(th);
  }
  thead.append(headings);
  for(const [mon,rate,level] of rows){
   const tr=document.createElement('tr');
   for(const [j,val] of [mon,level,rate+'%'].entries()){
    const td=document.createElement('td');
    if(j===0)spLink(val,td);else td.textContent=val;
    tr.append(td);
   }
   body.append(tr);
  }
  table.append(thead,body);card.append(title,table);list.append(card);
 }
}
function syncLayers(){
 for(const b of $('chips').children)b.setAttribute('aria-pressed',String(active.has(b.dataset.kind)));
}
for(const [kind,[glyph,label]] of Object.entries(layers)){
 const b=button(glyph+' '+label,'xchip',()=>{
  if(active.has(kind)){active.delete(kind);if(popupPin?.p[0]===kind)closePopup()}else active.add(kind);
  syncLayers();renderSidebar();draw();
 });
 b.dataset.kind=kind;$('chips').append(b);
}
syncLayers();
function closePopup(){pop.hidden=true;popupPin=null}
function stateString(){return selected===null?'#atlas'+(REGION===REGIONS[0]?'':'/region='+REGION):'#atlas/map='+selected+(point?'&x='+point[0]+'&y='+point[1]:'')}
function record(replace=false){
 const hash=stateString();
 if(RT.hash()===hash)return;
 try{history.replaceState(null,'',RT.url(hash))}catch(e){}
 syncBack();
}
function stopSearch(){$('query').value=''}
function setView({recordState=true}={}){
 if(recordState&&selected!==null){nav.push(snap());if(nav.length>60)nav.shift()}
 interior=false;selected=null;point=null;closePopup();if(recordState)stopSearch();
 setup();fit();renderSidebar();if(recordState){record();if(mobile())toggleBrowse(false)}
}
function openMap(id,xy=null,{recordState=true,clear=true,center=true,showPanel=true}={}){
 if(!maps[id])return;
 if(recordState&&(id!==selected||(!maps[id].world)!==interior)){nav.push(snap());if(nav.length>60)nav.shift()}
 const regionChanged=!!maps[id].region&&maps[id].region!==REGION;
 if(regionChanged){REGION=maps[id].region;syncRegion()}
 const sameScene=!regionChanged&&maps[id].scene?.includes(selected);
 const wasInterior=interior;
 interior=!maps[id].world;
 selected=id;point=xy;closePopup();if(clear)stopSearch();
 if(((wasInterior||interior)&&!sameScene)||regionChanged)setup();
 else updateSelection();
 if(center||regionChanged||((wasInterior||interior)&&!sameScene))fit(maps[id].scene?null:xy);
 renderSidebar();if(recordState)record();
 if(showPanel)toggleBrowse(true);
}
function jump(to){if(to.length)openMap(to[0],to.length===3?to.slice(1):null,{showPanel:!mobile()})}
function goPin(hit){
 active.add(hit.p[0]);syncLayers();
 if(hit.m.id!==selected||!positions.some(a=>a.m.id===hit.m.id))openMap(hit.m.id,hit.p.slice(1,3),{clear:false,showPanel:false});
 else fit(hit.p.slice(1,3));
 if(mobile())toggleBrowse(false);
 showPopup(hit);
}
function loadHash(){
 const hash=RT.hash().slice(1).replace(/^atlas\/?/,'');
 if(hash.startsWith('map=')){
  const params=new URLSearchParams(hash);
  const id=Number(params.get('map')),x=Number(params.get('x')),y=Number(params.get('y'));
  if(Number.isInteger(id)&&maps[id]){
   const xy=params.has('x')&&params.has('y')&&Number.isFinite(x)&&Number.isFinite(y)?[x,y]:null;
   if(!positions.length)setup();
   openMap(id,xy,{recordState:false,showPanel:!mobile()});return;
  }
 }
 const rg=new URLSearchParams(hash).get('region');REGION=REGIONS.includes(rg)?rg:REGIONS[0];syncRegion();
 setView({recordState:false});
}
function updateSelection(){
 if(boundary)boundary.remove();
 const a=positions.find(a=>a.m.id===selected);
 if(a&&(!interior||positions.length>1)){
  boundary=document.createElement('div');boundary.className='mapSelect';
  Object.assign(boundary.style,{left:a.x+'px',top:a.y+'px',width:a.m.w+'px',height:a.m.h+'px'});scene.append(boundary);
 }
 $('crumb').textContent=selected===null?viewNames.world:name(maps[selected]);
 $('overview').disabled=selected===null;syncBack();
 draw();
}
function setup(){
 if(maps[selected]?.scene){
  positions=maps[selected].scene.map(id=>({m:maps[id],x:(maps[id].floorPos||maps[id].annex)[0],y:(maps[id].floorPos||maps[id].annex)[1]}));
 }else{
  positions=interior?[{m:maps[selected],x:0,y:0}]:maps.filter(m=>m.world&&m.region===REGION).map(m=>({m,x:m.world[0],y:m.world[1]}));
 }
 extents=[
  Math.min(...positions.map(a=>a.x)),Math.min(...positions.map(a=>a.y)),
  Math.max(...positions.map(a=>a.x+a.m.w)),Math.max(...positions.map(a=>a.y+a.m.h))
 ];
 scene.replaceChildren();overlay.replaceChildren();visibleNodes.clear();tileGrids.length=0;
 for(const a of positions){
  let im=imageCache.get(a.m.id);
  if(!im){
   im=new Image();im.className='mapimg';im.alt='';im.draggable=false;im.decoding='async';
   im.src=shared(IMGS[a.m.im],'webp');im.width=a.m.w;im.height=a.m.h;
   imageCache.set(a.m.id,im);
  }
  im.style.left=a.x+'px';im.style.top=a.y+'px';scene.append(im);
  const tiles=document.createElement('div');tiles.className='tileGrid';tiles.hidden=true;
  tileGrids.push({tiles,a});
 }
 for(const {tiles} of tileGrids)scene.append(tiles);
 updateSelection();
}
function fit(xy=null){
 if(!extents)return;
 const [l,t,r,b]=extents;
 const viewportHeight=v.clientHeight-38;
 minScale=Math.max(.012,Math.min((v.clientWidth-48)/(r-l),(viewportHeight-48)/(b-t),interior?2:.8));
 const a=interior&&positions.length>1&&!xy?null:positions.find(a=>a.m.id===selected);
 const ratio=a?Math.min((v.clientWidth-60)/a.m.w,(viewportHeight-60)/a.m.h,1.45):minScale;
 scale=xy?Math.min(2.5,Math.max(.85,ratio)):Math.max(minScale,ratio);
 const [x,y]=xy&&a?[a.x+xy[0],a.y+xy[1]]:a?[a.x+a.m.w/2,a.y+a.m.h/2]:[(l+r)/2,(t+b)/2];
 tx=v.clientWidth/2-x*scale;ty=(v.clientHeight+10)/2-y*scale;
 draw();
}
function screen(x,y){return [tx+x*scale,ty+y*scale]}
function draw(){
 if(frame)return;
 frame=requestAnimationFrame(()=>{
  frame=0;
  scene.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';scene.classList.toggle('smooth',scale<.5);
  $('scale').textContent=Math.round(scale*100)+'%';
  for(const {tiles,a} of tileGrids){
   tiles.hidden=!grid||scale<.45;
   if(tiles.hidden)continue;
   const line=1/scale;
   tiles.style.cssText='left:'+a.x+'px;top:'+a.y+'px;width:'+a.m.w+'px;height:'+a.m.h+'px;'
    +'background-size:16px 16px;background-position:'+(-a.m.crop[0])+'px '+(-a.m.crop[1])+'px;'
    +'background-image:linear-gradient(to right,#000000a0 '+line+'px,#ffffff80 '+line+'px,#ffffff80 '+2*line+'px,transparent '+2*line+'px),'
    +'linear-gradient(to bottom,#000000a0 '+line+'px,#ffffff80 '+line+'px,#ffffff80 '+2*line+'px,transparent '+2*line+'px)';
  }
  const keep=new Set(),labelBoxes=[],markers=[];
  const onscreen=(x,y)=>x>=-15&&y>=-15&&x<=v.clientWidth+15&&y<=v.clientHeight+15;
  function place(key,x,y,create){
   if(!onscreen(x,y))return;
   keep.add(key);
   let el=visibleNodes.get(key);
   if(!el){el=create();visibleNodes.set(key,el);overlay.append(el)}
   el.style.left=x+'px';el.style.top=y+'px';
  }
  if(boundary){boundary.style.borderWidth=3/scale+'px';boundary.style.setProperty('--w',3/scale+'px')}
  if(!interior||positions.length>1){
   const overview=scale<.13;
   const ordered=[...positions].sort((a,b)=>Number(/^Route|^Day Care/.test(a.m.name))-Number(/^Route|^Day Care/.test(b.m.name))||b.m.w*b.m.h-a.m.w*a.m.h);
   const seen=new Set();
   for(const {m,x,y} of ordered){
    if(!m.roomLabel&&((interior&&seen.has(m.name))||(overview&&(/^Route /.test(m.name)||seen.has(m.name)))))continue;
    const [sx,sy]=screen(x+m.w/2,y+m.h/2);
    if(!onscreen(sx,sy))continue;
    const w=Math.min(140,m.name.length*6.2+14);
    if(labelBoxes.some(([a,b,c])=>Math.abs(sx-a)<(w+c)/2+4&&Math.abs(sy-b)<(mobile()?24:19)))continue;
    seen.add(m.name);labelBoxes.push([sx,sy,w]);
    place('m'+m.id,sx,sy,()=>button(m.world?name(m):(m.roomLabel||m.name),'xtag',()=>openMap(m.id,null,{center:false})));
   }
  }
  {
   for(const {m,x,y} of [...positions].sort((a,b)=>Number(!!b.m.diveTiles)-Number(!!a.m.diveTiles))){
    const hits=pinMap.get(m.id).filter(({p})=>active.has(p[0]));
    const coincident=new Map();
    for(const hit of hits){
     const key=hit.p[1]+','+hit.p[2];
     if(!coincident.has(key))coincident.set(key,[]);
     coincident.get(key).push(hit.i);
    }
    for(const hit of hits){
     const {p,i}=hit;if(!active.has(p[0]))continue;
     if(!interior&&scale<.125&&m.id!==selected&&p[0]!=='warp')continue;
     if(!interior&&mobile()&&scale<.1&&m.id!==selected)continue;
     if(!interior&&p[0]==='trainer'&&scale<.26&&m.id!==selected)continue;
     const [cx,sy]=screen(x+p[1],y+p[2]);
     const stack=coincident.get(p[1]+','+p[2]);
     const sx=cx+(stack.indexOf(i)-(stack.length-1)/2)*26;
     if(!onscreen(sx,sy))continue;
     markers.push({hit,sx,sy});
    }
   }
  }
  const priority=({hit})=>hit.p[5]==='Dive location'||hit.p[5]==='Surfacing point'?0:hit.p[0]==='warp'?1:2;
  const groups=[];
  for(const marker of markers.sort((a,b)=>priority(a)-priority(b))){
   const group=groups.find(g=>Math.hypot(g.sx-marker.sx,g.sy-marker.sy)<25);
   if(group)group.hits.push(marker.hit);
   else groups.push({...marker,hits:[marker.hit]});
  }
  for(const {hit,sx,sy,hits} of groups){
   const {p,m,i}=hit;
   const key=hits.map(h=>h.m.id+'-'+h.i).join(',');
   place('p'+key,sx,sy,()=>{
    if(hits.length>1){
     const glyph=p[0]==='warp'?'↗'+hits.length:String(hits.length);
     const cluster=button(glyph,'pin cluster',()=>showCluster(hits));
     cluster.setAttribute('aria-label',hits.length+' nearby markers');return cluster;
    }
    const el=button(layers[p[0]][0],'pin '+p[0],()=>openMarker(hit));
    el.title=p[3];el.setAttribute('aria-label',layers[p[0]][1]+' · '+p[3]);return el;
   });
  }
  for(const [key,el] of visibleNodes)if(!keep.has(key)){el.remove();visibleNodes.delete(key)}
  positionPopup();
 });
}
function positionPopup(){
 if(!popupPin||pop.hidden)return;
 const a=positions.find(a=>a.m.id===popupPin.m.id);if(!a)return;
 const [x,y]=screen(a.x+popupPin.p[1],a.y+popupPin.p[2]);
 if(x<-20||y<-20||x>v.clientWidth+20||y>v.clientHeight+20){closePopup();return}
 if(mobile()&&!$('shell').classList.contains('closed'))toggleBrowse(false);
 const width=pop.offsetWidth,height=pop.offsetHeight;
 pop.style.left=Math.max(7,Math.min(v.clientWidth-width-7,x+17))+'px';
 pop.style.top=Math.max(51,Math.min(v.clientHeight-height-8,y-height/2))+'px';
}
function openMarker(hit){
 const {p}=hit;
 if(p[5]==='Dive location'||p[5]==='Surfacing point')jump(p[4]);else showPopup(hit);
}
function showCluster(hits){
 popupPin=hits[0];
 const title=document.createElement('h3');title.textContent=hits.length+' nearby markers';
 const close=button('×','close',closePopup);close.setAttribute('aria-label','Close markers');
 const options=document.createElement('div');options.className='clusterList';
 for(const hit of hits)options.append(row(moveLabel(hit.p[3]),layers[hit.p[0]][1],()=>openMarker(hit)));
 pop.replaceChildren(title,close,options);pop.hidden=false;positionPopup();
}
function showPopup(hit){
 const {m,p}=hit;popupPin=hit;
 const title=document.createElement('h3');title.textContent=moveLabel(p[3]);
 const desc=document.createElement('p');
 desc.textContent=[name(m),p[0]==='warp'&&p[5].startsWith('Warp destination')?'Entrance':p[5]].join(' · ');
 const close=button('×','close',closePopup);close.setAttribute('aria-label','Close marker');
 pop.replaceChildren(title,desc,close);
 const listRows=p[0]==='building'||p[0]==='indoor'?p[6]:p[7]?.length>1?p[7]:null;
 if(listRows){
  const contents=document.createElement('ul');contents.className='buildingContents';
  for(const [kind,value] of listRows){
   const li=document.createElement('li'),label=document.createElement('small');
   li.textContent=moveLabel(value);label.textContent=kind;li.append(label);contents.append(li);
  }
  pop.append(contents);
 }
 if(p[0]==='trainer'&&trainers[p[6]]){
  const team=window.RD&&RD.ver==='g'&&trainers[p[6]].g?Object.assign({},trainers[p[6]],trainers[p[6]].g):trainers[p[6]], card=document.createElement('div');card.className='trainerCard';
  const img=team.pic==null?null:new Image();if(img){img.src=shared(portraits[team.pic],'png');img.alt=p[3]+' battle sprite'}
  const party=document.createElement('ol');
  for(const [mon,level] of team.mons){const li=document.createElement('li');spLink(mon,li);li.append(' · Lv. '+level);party.append(li)}
  if(img)card.append(img);if(team.axes){
   /* badge-scaled teams: pick the badge count (and starter) first, then show that one team */
   const box=document.createElement('div');box.className='teams pick';const sel=team.axes.map(()=>null);const shown=document.createElement('div');
   const show=()=>{
    shown.replaceChildren();
    if(sel.some(x=>x===null)){const hint=document.createElement('div');hint.className='pickHint';hint.textContent='Pick your '+team.axes.filter((a,i)=>sel[i]===null).map(([n])=>n==='Badges'?'badge count':'starter').join(' and ')+' to see the team';shown.append(hint);positionPopup();return}
    const t=team.teams.find(t=>t[2].every((x,i)=>x===sel[i]));if(!t)return;
    const h=document.createElement('div');h.className='teamLabel';h.textContent=t[0];const ol=document.createElement('ol');
    for(const [mon,level] of t[1]){const li=document.createElement('li');spLink(mon,li);li.append(' · Lv. '+level);ol.append(li)}
    shown.append(h,ol);positionPopup();
   };
   team.axes.forEach(([axis,labels],ai)=>{
    const lab=document.createElement('div');lab.className='teamLabel';lab.textContent=axis;
    const row=document.createElement('div');row.className='pickRow';row.setAttribute('role','group');row.setAttribute('aria-label',axis);
    labels.forEach((l,li)=>{const b=button(axis==='Badges'?l.replace(/ badges?$/,''):l,'pickBtn',()=>{sel[ai]=li;for(const c of row.children)c.setAttribute('aria-pressed',String(c===b));show()});b.setAttribute('aria-pressed','false');if(axis==='Badges')b.setAttribute('aria-label',l);row.append(b)});
    box.append(lab,row);
   });
   box.append(shown);card.classList.add('picker');card.append(box);show();
  }else if(team.teams){const box=document.createElement('div');box.className='teams';for(const [lab,mons] of team.teams){const h=document.createElement('div');h.className='teamLabel';h.textContent=lab;const ol=document.createElement('ol');for(const [mon,level] of mons){const li=document.createElement('li');spLink(mon,li);li.append(' · Lv. '+level);ol.append(li)}box.append(h,ol)}card.append(box)}else card.append(party);pop.append(card);
 }
 if(p[4].length)pop.append(button('Open destination ↗','btn go',()=>jump(p[4])));
 pop.hidden=false;positionPopup();
}
function zoom(f,x=v.clientWidth/2,y=v.clientHeight/2){
 const next=Math.min(5,Math.max(minScale*.55,scale*f)),ratio=next/scale;
 tx=x-(x-tx)*ratio;ty=y-(y-ty)*ratio;scale=next;draw();
}
v.addEventListener('wheel',e=>{
 if(e.target.closest('.popup,.topbar,.zoom'))return;
 e.preventDefault();const r=v.getBoundingClientRect();
 zoom(Math.exp(-Math.max(-300,Math.min(300,e.deltaY))*.002),e.clientX-r.left,e.clientY-r.top);
},{passive:false});
let mouse=null,touch=null,ignoreTouchClickUntil=0;
v.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'||e.button!==0||e.target.closest('button,.popup'))return;
 v.setPointerCapture(e.pointerId);mouse=[e.clientX,e.clientY];skipClick=false;
});
v.addEventListener('pointermove',e=>{
 if(!mouse||e.pointerType==='touch')return;
 const dx=e.clientX-mouse[0],dy=e.clientY-mouse[1];
 if(!skipClick&&Math.hypot(dx,dy)<3)return;
 tx+=dx;ty+=dy;mouse=[e.clientX,e.clientY];skipClick=true;v.classList.add('drag');draw();
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])v.addEventListener(type,e=>{
 if(e.pointerType!=='touch'){mouse=null;v.classList.remove('drag')}
});
function measure(touches){
 const [a,b]=[...touches];
 return b?[(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)]:[a.clientX,a.clientY,0];
}
document.addEventListener('touchstart',e=>{
 if(!active_()||e.target.closest('dialog')||!e.touches.length)return;
 if(e.touches.length>=2){
  e.preventDefault();touch={at:measure(e.touches),pinch:true,moved:true};return;
 }
 touch=e.target.closest('.viewport')&&!e.target.closest('button,.popup')?{at:measure(e.touches),pinch:false,moved:false}:null;
},{capture:true,passive:false});
document.addEventListener('touchmove',e=>{
 if(!active_()||!e.touches.length||e.target.closest('dialog'))return;
 const next=measure(e.touches);
 if(next[2]){
  e.preventDefault();
  if(touch?.at[2]){
   const [x,y,d]=touch.at,r=v.getBoundingClientRect();
   tx+=next[0]-x;ty+=next[1]-y;
   zoom(next[2]/d,next[0]-r.left,next[1]-r.top);
  }
  touch={at:next,pinch:true,moved:true};return;
 }
 if(!touch)return;
 e.preventDefault();
 const dx=next[0]-touch.at[0],dy=next[1]-touch.at[1];
 if(touch.moved||Math.hypot(dx,dy)>3){
  tx+=dx;ty+=dy;touch.at=next;touch.moved=true;draw();
 }
},{capture:true,passive:false});
for(const type of ['touchend','touchcancel'])document.addEventListener(type,e=>{
 if(!active_()||!touch)return;
 if(touch.moved)ignoreTouchClickUntil=performance.now()+350;
 if(e.touches.length)touch.at=measure(e.touches);else touch=null;
},{capture:true});
document.addEventListener('click',e=>{
 if(!active_())return;
 if(performance.now()<ignoreTouchClickUntil&&e.sourceCapabilities?.firesTouchEvents){
  e.preventDefault();e.stopPropagation();return;
 }
 if(mobile()&&!$('shell').classList.contains('closed')&&!e.target.closest('#at-sidebar,dialog,#at-topbar')){
  if(skipClick&&e.target.closest('.viewport')){skipClick=false;e.stopPropagation();return}
  toggleBrowse(false);
  e.preventDefault();
  e.stopPropagation();
 }
},{capture:true});
v.addEventListener('click',e=>{
 if(e.target.closest('button,.popup'))return;
 if(skipClick){skipClick=false;return}
 closePopup();
 const rect=v.getBoundingClientRect(),x=(e.clientX-rect.left-tx)/scale,y=(e.clientY-rect.top-ty)/scale;
 const area=[...positions].reverse().find(a=>x>=a.x&&x<a.x+a.m.w&&y>=a.y&&y<a.y+a.m.h);
 if(!area)return;
 const tile=[Math.floor((x-area.x+area.m.crop[0])/16),Math.floor((y-area.y+area.m.crop[1])/16)];
 if(active.has('warp')&&area.m.diveTiles?.some(([tx,ty])=>tx===tile[0]&&ty===tile[1])){
  jump(area.m.pins.find(p=>p[5]==='Dive location'||p[5]==='Surfacing point')[4]);return;
 }
 if(!interior||positions.length>1)openMap(area.m.id,null,{center:false});
});
v.addEventListener('keydown',e=>{
 if(e.target!==v)return;
 const deltas={ArrowLeft:[65,0],ArrowRight:[-65,0],ArrowUp:[0,65],ArrowDown:[0,-65]};
 if(deltas[e.key]){e.preventDefault();tx+=deltas[e.key][0];ty+=deltas[e.key][1];draw()}
 else if(['+','=','-'].includes(e.key)){e.preventDefault();zoom(e.key==='-'?1/1.35:1.35)}
 else if(e.key==='Escape')closePopup();
});
$('query').addEventListener('input',renderSidebar);
$('clear').addEventListener('click',()=>{stopSearch();renderSidebar();$('query').focus()});
$('browse').addEventListener('click',()=>toggleBrowse($('shell').classList.contains('closed')));
$('help').addEventListener('click',()=>$('info').showModal());
for(const id of ['infox','infoclose'])$(id).addEventListener('click',()=>$('info').close());
$('info').addEventListener('click',e=>{if(e.target===$('info'))$('info').close()});
$('overview').addEventListener('click',()=>setView());
function syncRegion(){for(const r of REGIONS)$(r.toLowerCase())?.setAttribute('aria-pressed',String(REGION===r))}
for(const r of REGIONS)$(r.toLowerCase())?.addEventListener('click',()=>{
 if(REGION===r&&selected===null)return;
 if(selected!==null||interior){nav.push(snap());if(nav.length>60)nav.shift()}
 REGION=r;syncRegion();interior=false;selected=null;point=null;closePopup();stopSearch();setup();fit();renderSidebar();record();
});
syncRegion();
function restoreView(s){
 interior=s.interior;selected=s.selected;if(s.REGION)REGION=s.REGION;syncRegion();point=s.point;closePopup();stopSearch();
 setup();fit();renderSidebar();
 scale=s.scale;tx=s.tx;ty=s.ty;draw();record(true);
 if(mobile())toggleBrowse(false);
}
$('back').addEventListener('click',()=>{if(nav.length)restoreView(nav.pop());else if(selected!==null)setView({recordState:false});syncBack()});
$('plus').addEventListener('click',()=>zoom(1.35));
$('minus').addEventListener('click',()=>zoom(1/1.35));
$('fit').addEventListener('click',()=>{closePopup();fit()});
$('grid').addEventListener('click',()=>{
 grid=!grid;$('grid').setAttribute('aria-pressed',String(grid));
 if(grid&&scale<.45)zoom(.46/scale);
 draw();
});
let previousSize;
new ResizeObserver(entries=>{
 const {width,height}=entries[0].contentRect;
 if(!width||!height)return;
 if(previousSize){tx+=(width-previousSize.width)/2;ty+=(height-previousSize.height)/2;draw()}
 previousSize={width,height};
}).observe(v);

return {maps,enter(){loadHash()},init(){toggleBrowse(!mobile());positions=[]}};
}
/* the header can grow after the map opens (a long title wrapping, fonts arriving) */
if(window.ResizeObserver)new ResizeObserver(()=>{if(!document.getElementById('atlas').hidden)atlasSize()}).observe(document.querySelector('header.top'));
