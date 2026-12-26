const OVER=RD_CFG.over||{};
const FTYPES={"castform_normal":[["normal"],["fire"],["water"],["ice"]],"rotom_heat":[["electric","fire"],["electric","water"],["electric","ice"],["electric","flying"],["electric","grass"]],"arceus_normal":[["normal"],["fighting"],["flying"],["poison"],["ground"],["rock"],["bug"],["ghost"],["steel"],["fire"],["water"],["grass"],["electric"],["psychic"],["ice"],["dragon"],["dark"],["fairy"]],"oricorio_baile":[["fire","flying"],["electric","flying"],["psychic","flying"],["ghost","flying"]],"silvally_normal":[["normal"],["fighting"],["flying"],["poison"],["ground"],["rock"],["bug"],["ghost"],["steel"],["fire"],["water"],["grass"],["electric"],["psychic"],["ice"],["dragon"],["dark"],["fairy"]]};
const ITCATS=["Items","Key Items","Battle Items","TMs & HMs","Poké Balls","Evolution Items","Held Items","Berries","Mega Stones"];
if(OVER.ITCATS)ITCATS.splice(0,ITCATS.length,...OVER.ITCATS);



const KIC={"p":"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","s":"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","o":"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"};





const xl=(n,h)=>NAMEKEY[n]?`<a class="xl" href="#dex/${NAMEKEY[n]}${FNAME[n]?'/'+FNAME[n]:''}">${h}</a>`:h;
const KIND={land:'Land route',water:'Sea route',city:'City / Town',cave:'Cave / Dungeon',event:'Event'};
/* methods whose rows are a list of species with a note, not rate tables */
/* Difficulty and progress for hacks whose levels move with them (hack.json "levels"). One choice,
   shared by the Wild and Trainers tabs. modes: difficulty names; steps: badge counts, then Champion;
   trainer / wild: level change per mode and step; caps: level limits for some fights. */
const LV=RD_CFG.levels||null;
let lvMode=LV?LV.def:0,lvStep=0;
if(LV)try{const m=LV.modes.indexOf(localStorage.getItem('trDiff-'+RD.slug));if(m>=0)lvMode=m;
  const s=+localStorage.getItem('trProg-'+RD.slug);if(s>=0&&s<LV.steps.length)lvStep=s}catch(e){}
const lvMoves=kind=>!!LV&&!!LV[kind]&&new Set(LV[kind][lvMode]).size>1;
const lvStepName=()=>{const n=LV.steps[lvStep];return n==='Champion'?n:n+(n==='1'?' badge':' badges')};
function lvStepPick(kind){return lvMoves(kind)?`<span class="dhd">Badges</span><span class="dsteps">${LV.steps.map((n,x)=>`<button type="button" role="menuitemradio" data-step="${x}" aria-checked="${x===lvStep}" title="${n==='Champion'?n:'Badges: '+n}">${n==='Champion'?'🏆':n}</button>`).join('')}</span>`:''}
const SWORDS='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.500 18 3h3v3l-3.5 3.500M5 14l4 4M7 17l-3 3M3 19l2 2"/></svg>';
/* wild levels are stored as written for no change, then shifted in place */
const lvWild=[];
if(LV&&LV.wild){
  const keep=(list,i)=>list.forEach(s=>lvWild.push([s,i,s[i]]));
  DATA.forEach(a=>a.rows.forEach(r=>{
    if(r.m==='Static')return;
    (r.g?r.g.map(x=>x[1]):[r.d,r.n]).forEach(c=>{if(!c||c==='same')return;
      if(r.m==='Safari')return keep(c,1);
      c.fish?c.fish.forEach(t=>keep(t[1],2)):keep(c,2)});
  }));
}
function lvShiftWild(){if(!lvWild.length)return;const add=LV.wild[lvMode][lvStep];
  lvWild.forEach(([s,i,o])=>{s[i]=add?o.replace(/\d+/g,v=>Math.min(100,+v+add)):o})}
lvShiftWild();
const isList=m=>m==='Static'||m==='Safari'||m==='Roaming';
Object.assign(KIND,OVER.KIND||{});
const METHODS=['Walk','Surf','Fish','Rock Smash','Headbutt','Dive','Hidden','Safari','Static','Swarm','Special','Roaming'];
const mcls=m=>m==='Rock Smash'?'Rock':m;
const rodCls={'OLD ROD':'o','GOOD ROD':'g','SUPER ROD':'s'};
Object.assign(rodCls,OVER.rodCls||{});
/* day parts: labels are shown only when some table differs between parts; DAYPARTS (optional) lists [label, hours] for hacks with more than Day/Night */
const NODN=DATA.every(a=>a.rows.every(r=>r.n==='same'));
const PARTS=DAYPARTS.length?DAYPARTS.map(x=>x[0]):['Day','Night'];
const PTAG={Morning:['m','🌅 Morning'],Day:['d','☀️ Day'],Evening:['e','🌇 Evening'],Night:['n','🌙 Night']};
const ptag=l=>{const p=PTAG[l]||['o',l];return `<span class="tag ${p[0]}">${p[1]}</span>`};
/* day part hours: one button beside "Jump to area" that opens a small list */
if(DAYPARTS.length){const s=document.getElementById('jump'),w=document.createElement('span');w.className='dpwrap';
  w.innerHTML=`<button id="dpbtn" class="fbtn" type="button" aria-expanded="false" aria-controls="dppop">🕒 Times</button><div id="dppop" hidden>${DAYPARTS.map(x=>`<div>${ptag(x[0])}<span>${x[1]}</span></div>`).join('')}</div>`;
  s.after(w);const b=w.firstChild,p=w.lastChild,set=o=>{p.hidden=!o;b.setAttribute('aria-expanded',o)};
  b.onclick=()=>set(p.hidden);document.addEventListener('click',e=>{if(!w.contains(e.target))set(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)})}
const cellsOf=r=>r.g?r.g.map(x=>x[1]):r.n==='same'?[r.d]:[r.d,r.n];
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=id=>document.getElementById(id);
// chips + jump
const present=new Set(DATA.flatMap(a=>a.rows.map(r=>r.m)));
const TYPES=['fighting','psychic','poison','dragon','ghost','dark','ground','fire','fairy','water','flying','normal','rock','electric','bug','grass','ice','steel'];
const EVS=[['HP','HP'],['Atk','Attack'],['Def','Defense'],['SpA','Sp. Atk'],['SpD','Sp. Def'],['Spe','Speed']];
const selM=new Set(),selT=new Set(),selE=new Set();
/* a hack may show a type under another name (window.TL) */
const cap=t=>{if(window.TL)t=TL(t);return t[0].toUpperCase()+t.slice(1)};
const filtering=()=>selT.size>0||selE.size>0;
function spMatch(n){if(!filtering())return true;const d=DEX[n];if(!d)return false;if(selT.size&&![...selT].every(t=>d.t.includes(t)))return false;if(selE.size&&!(d.e&&d.e.some(x=>selE.has(x[0]))))return false;return true}
function rowSpecies(r){return isList(r.m)?r.d.map(s=>s[0]):cellsOf(r).flatMap(speciesNames)}
function stMatch(n){if(!filtering())return true;if(selE.size)return false;const d=DEX[n];return !!d&&[...selT].every(t=>d.t.includes(t))}
function rowOk(a,r,ts){return (!selM.size||selM.has(r.m))&&ts.every(t=>rowText(a,r).includes(t))&&(!filtering()||(isList(r.m)?r.d.some(x=>stMatch(x[0])):rowSpecies(r).some(spMatch)))}
function splitRows(items,maxPer){const rows=Math.ceil(items.length/maxPer),base=Math.floor(items.length/rows),extra=items.length%rows;const out=[];let i=0;for(let r=0;r<rows;r++){const n=base+(r<extra?1:0);out.push(items.slice(i,i+n));i+=n}return out}
const lines=(items,maxPer,cls)=>splitRows(items,maxPer).map(r=>`<div class="fline${cls?' '+cls:''}">${r.join('')}</div>`).join('');
function buildPanel(){
  const ms=METHODS.filter(m=>present.has(m)).map(m=>`<button type="button" class="chip${selM.has(m)?' on':''}" data-m="${m}" data-f="m" data-v="${m}" aria-pressed="${selM.has(m)}">${m}</button>`);
  const ts=TYPES.map(t=>`<button type="button" class="ftype${selT.has(t)?' on':''}" data-f="t" data-v="${t}" title="${cap(t)}" aria-label="${cap(t)}" aria-pressed="${selT.has(t)}"><span class="ty ty-${t}"></span></button>`);
  const es=EVS.map(([k,n])=>`<button type="button" class="fev${selE.has(k)?' on':''}" data-f="e" data-v="${k}" title="${n}" aria-pressed="${selE.has(k)}">${k}</button>`);
  $('fpanel').innerHTML=`<div class="fsec"><h4>Method</h4>${lines(ms,4)}</div><div class="fsec"><h4>Type</h4>${lines(ts,6,'t')}</div>${SHOW.ev?`<div class="fsec"><h4>EV yield</h4>${lines(es,3,'e')}</div>`:''}<div class="ffoot"><button type="button" class="fclr" id="fclr">Clear all</button><button type="button" class="fgo" id="fgo"></button></div>`;
}
let lastAreas=0;
function placePanel(){const p=$('fpanel');const hb=document.querySelector('header.top').getBoundingClientRect().bottom;
  if(innerWidth<=820){p.style.left=p.style.top='';p.style.maxHeight=Math.round(innerHeight*.85)+'px'}
  else{const b=pbtn().getBoundingClientRect(),w=p.offsetWidth;p.style.top=(hb+6)+'px';p.style.left=Math.max(8,Math.min(b.left,innerWidth-w-8))+'px';p.style.maxHeight=(innerHeight-hb-20)+'px'}}
function openPanel(){pmode==='dex'?buildDPanel():buildPanel();$('fback').hidden=false;$('fpanel').hidden=false;pbtn().setAttribute('aria-expanded','true');placePanel();pmode==='dex'?dxSync(dLast):syncFilterUI(lastAreas)}
function closePanel(){$('fback').hidden=true;$('fpanel').hidden=true;$('fbtn').setAttribute('aria-expanded','false');$('dbtn').setAttribute('aria-expanded','false')}
$('fbtn').onclick=()=>{if(!$('fpanel').hidden&&pmode==='enc')return closePanel();pmode='enc';openPanel()};
$('fback').onclick=closePanel;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('fpanel').hidden){closePanel();pbtn().focus()}});
window.addEventListener('resize',()=>{if(!$('fpanel').hidden)placePanel()});
const setOf=k=>k==='m'?selM:k==='t'?selT:selE;
function toggleF(k,v){const st=setOf(k);st.has(v)?st.delete(v):st.add(v);if(!$('fpanel').hidden)buildPanel();render()}
function clearF(){selM.clear();selT.clear();selE.clear();if(!$('fpanel').hidden)buildPanel();render()}
$('fpanel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='fgo')return closePanel();if(pmode==='dex'){if(b.id==='ctclear')return ctClear(b);if(b.id==='fclr')return dxClear();if(b.dataset.df)dxToggle(b.dataset.df,b.dataset.v);return}if(b.id==='fclr')return clearF();if(b.dataset.f)toggleF(b.dataset.f,b.dataset.v)});
$('tags').addEventListener('click',e=>{const b=e.target.closest('button');if(b)toggleF(b.dataset.f,b.dataset.v)});
function syncFilterUI(areas){lastAreas=areas;const n=selM.size+selT.size+selE.size;
  const bd=$('fbadge');bd.textContent=n;bd.hidden=!n;
  const tg=[];selM.forEach(v=>tg.push(`<span class="tagc" data-k="m" data-v="${v}">${v}<button type="button" data-f="m" data-v="${v}" aria-label="Remove ${v}">×</button></span>`));
  selT.forEach(v=>tg.push(`<span class="tagc"><span class="ty ty-${v}"></span>${cap(v)}<button type="button" data-f="t" data-v="${v}" aria-label="Remove ${cap(v)}">×</button></span>`));
  selE.forEach(v=>tg.push(`<span class="tagc">+ ${v} EV<button type="button" data-f="e" data-v="${v}" aria-label="Remove ${v} EV">×</button></span>`));
  $('tags').innerHTML=tg.join('');
  const g=$('fgo');if(g)g.textContent=areas?`Show ${areas} area${areas===1?'':'s'}`:'No matches';
  padHdr()}
DATA.forEach((a,i)=>{const o=document.createElement('option');o.value=i;o.textContent=a.name;$('jump').appendChild(o)});
$('jump').onchange=e=>{if(e.target.value==='')return;$('q').value='';render();const el=document.getElementById('a'+e.target.value);if(el)el.scrollIntoView({behavior:'smooth'});e.target.value=''};
$('q').oninput=render;
function terms(){return $('q').value.toLowerCase().split(/\s+/).filter(Boolean)}
function hl(text,ts){let h=esc(text);if(!ts.length)return h;const lower=text.toLowerCase();const spans=[];ts.forEach(t=>{let i=0;while((i=lower.indexOf(t,i))>-1){spans.push([i,i+t.length]);i+=t.length}});if(!spans.length)return h;spans.sort((a,b)=>a[0]-b[0]);const m=[];spans.forEach(s=>{const l=m[m.length-1];if(l&&s[0]<=l[1])l[1]=Math.max(l[1],s[1]);else m.push(s.slice())});let o='',p=0;m.forEach(([s,e])=>{o+=esc(text.slice(p,s))+'<mark>'+esc(text.slice(s,e))+'</mark>';p=e});return o+esc(text.slice(p))}
function tyHtml(n){const d=DEX[n];return d?d.t.map(t=>`<span class="ty ty-${t}" title="${t[0].toUpperCase()+t.slice(1)}" role="img" aria-label="${t}"></span>`).join(''):''}
function evHtml(n){const d=DEX[n];return d&&d.e&&d.e.length?`<span class="ev">EVs: ${d.e.map(x=>'+'+x[1]+' '+x[0]).join(' · ')}</span>`:''}
function spHtml(s,ts){return `<div class="sp${filtering()&&!spMatch(s[0])?' dim':''}"><span class="n">${xl(s[0],hl(s[0],ts))}${tyHtml(s[0])}</span><span class="p">${s[1]}%</span><span class="l">${s[2]}</span>${evHtml(s[0])}${s[3]?`<details class="when"><summary>Days and hours</summary><ol>${s[3].map((h,i)=>`<li><b>Day ${i+1}</b> ${h}</li>`).join('')}</ol></details>`:''}</div>`}
function cellHtml(c,ts){
  if(c&&c.fish)return c.fish.map(([k,list])=>`<div class="tier"><span class="rod ${rodCls[k]}">${k}</span>${list.map(s=>spHtml(s,ts)).join('')}</div>`).join('');
  return `<div class="list">${c.map(s=>spHtml(s,ts)).join('')}</div>`}
function speciesNames(c){return c==='same'?[]:c.fish?c.fish.flatMap(t=>t[1].map(s=>s[0])):c.map(s=>s[0])}
function rowText(a,r){if(isList(r.m))return [a.name,r.sub,'static',r.d.map(s=>s.join(' ')).join(' ')].join(' | ').toLowerCase();return [a.name,r.sub,r.m,r.hm].concat(cellsOf(r).flatMap(speciesNames)).join(' | ').toLowerCase()}
function render(){
  const ts=terms(),main=$('main');let shownRows=0,shownAreas=0,html='';
  DATA.forEach((a,i)=>{
    const vis=a.rows.filter(r=>rowOk(a,r,ts));
    if(!vis.length)return;
    shownAreas++;shownRows+=vis.length;
    let prev=null;
    const rows=vis.map(r=>{
      const sep=prev!==null&&prev!==r.sub;prev=r.sub;
      const hm=r.m==='Fish'?'':(r.hm&&r.hm!=='None'&&r.hm!==r.m?r.hm:'');
      const meth=`<div class="meth"><span>${r.m}</span>${r.sub?`<small>${hl(r.sub,ts)}</small>`:''}${r.m==='Hidden'||r.m==='Special'?`<span class="hm">via DexNav</span>`:''}</div>`;
      let cells;
      if(isList(r.m))cells=`<div class="stat">${r.d.map(s=>`<div class="st${filtering()&&!stMatch(s[0])?' dim':''}"><span class="n">${xl(s[0],hl(s[0],ts))}${tyHtml(s[0])}</span><span class="l">${hl(s[1],ts)}</span><span class="h">${hl(s[2],ts)}</span></div>`).join('')}</div>`;
      else if(r.n==='same')cells=`<div class="same">${cellHtml(r.d,ts)}</div>`;
      else if(r.g)cells=r.g.map(([ls,c])=>`<div><div class="lab">${ls.map(ptag).join('')}</div>${cellHtml(c,ts)}</div>`).join('');
      else cells=`<div><div class="lab">${ptag('Day')}</div>${cellHtml(r.d,ts)}</div><div><div class="lab">${ptag('Night')}</div>${cellHtml(r.n,ts)}</div>`;
      return `<div class="row ${mcls(r.m)}${sep?' subsep':''}${r.g?' g'+r.g.length:''}"${r.g?` style="--cols:${r.g.length}"`:''}>${meth}${cells}</div>`}).join('');
    html+=`<section class="area k-${a.kind}" id="a${i}"><div class="alabel"><span>${hl(a.name,ts)}</span><span class="num">${KIND[a.kind]}</span></div><div class="arows">${rows}</div></section>`;
  });
  main.innerHTML=html?html:'<div class="empty">No encounters match those filters.</div>';
  $('count').textContent=`${shownAreas} area${shownAreas===1?'':'s'} · ${shownRows} row${shownRows===1?'':'s'}`;
  syncFilterUI(shownAreas);
}

const SIZES=[14,15.5,17,19,21,24];let si=2;
try{const v=parseInt(localStorage.getItem('fsIdx'));if(v>=0&&v<SIZES.length)si=v}catch(e){}
function applyFs(){document.documentElement.style.fontSize=SIZES[si]+'px';$('fsm').disabled=si===0;$('fsp').disabled=si===SIZES.length-1;try{localStorage.setItem('fsIdx',si)}catch(e){}requestAnimationFrame(()=>{try{fitName();navSize()}catch(e){}})}
$('fsm').onclick=()=>{if(si>0){si--;applyFs()}};
$('fsp').onclick=()=>{if(si<SIZES.length-1){si++;applyFs()}};
function padHdr(){document.documentElement.style.scrollPaddingTop=(document.querySelector('header.top').offsetHeight+8)+'px'}
window.addEventListener('resize',padHdr);window.addEventListener('load',padHdr);padHdr();

let theme;try{theme=localStorage.getItem('theme')}catch(e){}
if(theme!=='dark'&&theme!=='light')theme=(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';
function applyTheme(){document.documentElement.dataset.theme=theme;$('theme').textContent=theme==='dark'?'☀️':'🌙';$('theme').setAttribute('aria-label',theme==='dark'?'Switch to light theme':'Switch to dark theme');$('theme').title=$('theme').getAttribute('aria-label');try{localStorage.setItem('theme',theme)}catch(e){}}
$('theme').onclick=()=>{theme=theme==='dark'?'light':'dark';applyTheme()};
applyTheme();
applyFs();
render();
/* difficulty on the Wild tab: the same crossed swords as the Trainers tab */
function lvCtl(){
  const w=$('lvwild');if(!w)return;
  w.innerHTML=`<button type="button" class="fbtn dbtn" aria-haspopup="true" aria-expanded="false" aria-label="Difficulty: ${LV.modes[lvMode]}">${SWORDS}<span class="bl">Difficulty</span></button><div class="dmenu" role="menu" hidden>${LV.modes.map((n,x)=>`<button type="button" role="menuitemradio" data-diff="${x}" aria-checked="${x===lvMode}">${n}</button>`).join('')}${lvStepPick('wild')}</div>`;
}
if(lvWild.length){const w=document.createElement('span');w.className='dpick';w.id='lvwild';($('jump').parentNode.querySelector('.dpwrap')||$('jump')).after(w);lvCtl()}
function lvSet(mode,step){
  lvMode=mode;lvStep=step;
  try{localStorage.setItem('trDiff-'+RD.slug,LV.modes[mode]);localStorage.setItem('trProg-'+RD.slug,step)}catch(e){}
  lvShiftWild();buildWild();lvCtl();render();
}

/* ===================== Pokédex tab ===================== */
const U=b=>typeof b==='number'?RD.site+'sprites/'+IM[b]+'.png':'data:image/png;base64,'+b;
const TCOL={grass:'#d7ecd0',poison:'#ead3f0',fire:'#fbd9c9',flying:'#dfe4fa',water:'#d3e4f8',normal:'#e6e4da',electric:'#fbefb5',ground:'#ecdcb4',psychic:'#f9d3e1',ice:'#d3eef2',dragon:'#ddd3f7',dark:'#d9ccc3',steel:'#dde2ea',rock:'#e5dcb9',ghost:'#d9d3ec',bug:'#e2ebb7',fighting:'#f0cdc8',fairy:'#f9d7ea'};
const TC={normal:'#8a8a78',fire:'#e8531f',water:'#3d7de0',electric:'#d9a800',grass:'#3d9a46',ice:'#4aa8b8',fighting:'#b33a2e',poison:'#9a47b0',ground:'#a9863a',flying:'#7a8be0',psychic:'#e0407a',bug:'#8a9a1a',rock:'#9a8a46',ghost:'#6a5a9a',dragon:'#6f4ee0',dark:'#5a463a',steel:'#7d8aa0',fairy:'#d86ab0'};
const EVN=['HP','Attack','Defense','Sp. Atk','Sp. Def','Speed'],EVA=['HP','Atk','Def','SpA','SpD','Spe'];
const BYKEY={};
DX.forEach(c=>{BYKEY[c.k]=c});
const bst=c=>c.s.reduce((a,b)=>a+b,0);
const dno=n=>n?'#'+String(n).padStart(3,'0'):'—';
const numOf=c=>dno(c.no);

/* where each species is found, built from the same DATA the Encounters tab uses */
const WILD={},WM={};
function pick(cell,name){
  if(cell==='same')return 'same';
  if(cell&&cell.fish){const o=[];cell.fish.forEach(([rod,list])=>list.forEach(s=>{if(s[0]===name)o.push([rod,s[1],s[2]])}));return o.length?{fish:o}:null}
  const f=cell.filter(s=>s[0]===name);return f.length?f.map(s=>[s[1],s[2]]):null}
function buildWild(){
  for(const k in WILD)delete WILD[k];for(const k in WM)delete WM[k];
  DATA.forEach((a,ai)=>a.rows.forEach(r=>{
    const names=isList(r.m)?r.d.map(s=>s[0]):cellsOf(r).flatMap(speciesNames);
    new Set(names).forEach(n=>{let k=NAMEKEY[n];if(!k)return;const bk=k;if(FALT[k])k+='#'+(FNAME[n]||0);
      const e={ai,area:a.name,m:r.m,sub:r.sub||'',hm:r.hm};
      if(isList(r.m))e.st=r.d.filter(s=>s[0]===n).map(s=>[s[1],s[2]]);
      else if(r.g)e.g=r.g.map(([ls,c])=>[ls,pick(c,n)]);else{e.d=pick(r.d,n);e.n=r.n==='same'?'same':pick(r.n,n)}
      (WILD[k]=WILD[k]||[]).push(e);(WM[bk]=WM[bk]||new Set()).add(r.m)})}));
}
buildWild();

/* evolution graph */
const KIDS={},PAR={},MPAR={};
EDGES.forEach(e=>{if(e.a===e.b)return;/* a species listed as evolving into itself would loop forever */(KIDS[e.a]=KIDS[e.a]||[]).push(e);if(e.mg)MPAR[e.b]=e;else(PAR[e.b]=PAR[e.b]||[]).push(e)});
function rootOf(k){for(let i=0;i<20;i++){if(MPAR[k]){k=MPAR[k].a;continue}const p=PAR[k];if(!p)return k;k=p[0].a}return k}
function enode(k,cur){const c=BYKEY[k];const inner=`<img loading="lazy" alt="" src="${U(SPR[k][0])}"><b>${esc(c.n)}</b><small>${numOf(c)}</small>`;
  return k===cur?`<div class="node now${c.mg?' mega':''}" aria-current="true">${inner}</div>`:`<a class="node${c.mg?' mega':''}" href="#dex/${k}">${inner}</a>`}
function etree(k,cur){const kids=KIDS[k]||[];let h='<div class="tn'+(kids.length>1?' br':'')+'">'+enode(k,cur);
  if(kids.length>1)h+=`<div class="pick">${esc(BYKEY[k].n)} can become:</div>`;
  if(kids.length)h+='<div class="kids">'+kids.map(e=>`<div class="kr"><div class="arrow${e.mg?' m':''}"><span>→</span><b>${esc(e.t)}</b></div>${etree(e.b,cur)}</div>`).join('')+'</div>';
  return h+'</div>'}
// a chart still wider than its card after the normal layout gets the stacked one
function fitChain(){document.querySelectorAll('#dex .chainwrap').forEach(w=>{w.classList.remove('stk','stk1');if(w.clientWidth&&w.scrollWidth>w.clientWidth)w.classList.add('stk');if(w.clientWidth&&w.scrollWidth>w.clientWidth)w.classList.add('stk1')})}
function evoWords(t){
  const one=s=>{let m;
    if((m=/^Lv\. (\d+)(.*)$/.exec(s)))return 'at Lv. '+m[1]+m[2];
    if((m=/^Use (.+)$/.exec(s)))return 'with '+(/^[AEIOU]/.test(m[1])?'an ':'a ')+m[1];
    if(s==='Trade')return 'by trading it';
    if((m=/^Trade holding (.+)$/.exec(s)))return 'by trading it while it holds '+m[1];
    if((m=/^Trade for (.+)$/.exec(s)))return 'by trading it for a '+m[1];
    if(s==='Level up with high friendship')return 'with high friendship';
    if((m=/^Level up with high friendship, (.+)$/.exec(s)))return 'with high friendship, '+m[1];
    if(s==='Level up with high Beauty')return 'with high Beauty';
    if((m=/^Level up (.+)$/.exec(s)))return 'by leveling up '+m[1];
    return s.charAt(0).toLowerCase()+s.slice(1)};
  return t.split(' or ').map(one).join(' or ')}

/* ---------- list page ---------- */
const dxs={q:'',types:new Set(),m:new Set(),ev:new Set(),mv:new Set(),c:''};
const SF=[['dex','Dex number'],['name','Name'],['bst','Total (BST)'],['0','HP'],['1','Attack'],['2','Defense'],['3','Sp. Atk'],['4','Sp. Def'],['5','Speed']];
$('dsort').innerHTML=SF.map(x=>`<option value="${x[0]}">Sort: ${x[1]}</option>`).join('');
let ddesc=false;
const dval=(c,f)=>f==='bst'?bst(c):c.s[+f];
/* one up/down arrow: it flips the order, and the lit half shows which way it runs (down = highest first) */
function dlabel(){const f=$('dsort').value,words=f==='name'?(ddesc?'Z to A':'A to Z'):f==='dex'?(ddesc?'last number first':'first number first'):(ddesc?'highest first':'lowest first');
  const b=$('ddir');b.title='Reverse order';b.setAttribute('aria-label','Reverse order, now '+words);
  b.innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><g opacity="${ddesc?.3:1}"><path d="M8 20V4M4 8l4-4 4 4"/></g><g opacity="${ddesc?1:.3}"><path d="M16 4v16M12 16l4 4 4-4"/></g></svg>`}
$('dsort').onchange=()=>{ddesc=!['name','dex'].includes($('dsort').value);dlabel();dxRender()};
$('ddir').onclick=()=>{ddesc=!ddesc;dlabel();dxRender()};
const dterms=()=>dxs.q.toLowerCase().split(/\s+/).filter(Boolean);
const allForms=c=>FALT[c.k]?FALT[c.k].map(o=>Object.assign({},c,o)):[c];
const dtext=c=>c._tx||(c._tx=(c.n+' '+allForms(c).map(f=>f.t.join(' ')+' '+f.ab.map(a=>a[0]).join(' ')).join(' ')).toLowerCase());
const MVID={};Object.entries(MV).forEach(([id,m])=>(MVID[m.n]||(MVID[m.n]=[])).push(id));
const FG=window.FGROUPS||[],gBase=a=>a.b||a.k[0],ALTSEC=new Set(FG.flatMap(a=>a.k.filter(k=>k!==gBase(a))));
const mvSet=c=>c._mv||(c._mv=new Set(allForms(c).flatMap(f=>[...f.lv.map(r=>r[1]),...f.tm.map(r=>r[1]),...(f.td||[]).map(r=>r[1]),...f.tu,...f.eggm])));
const knows=(c,n)=>MVID[n].some(i=>mvSet(c).has(i));
function dxOk(c,ts){
  if(![...dxs.mv].every(n=>knows(c,n)))return false;
  if(dxs.c&&(c.mg||caught.has(ctK(c.k))!==(dxs.c==='got')))return false;
  if(!ts.every(t=>dtext(c).includes(t)))return false;
  if(dxs.types.size&&!allForms(c).some(f=>[...dxs.types].every(t=>f.t.includes(t))))return false;
  if(dxs.m.size&&![...dxs.m].some(m=>WM[c.k]&&WM[c.k].has(m)))return false;
  if(dxs.ev.size&&!allForms(c).some(f=>[...dxs.ev].some(i=>f.ev[i]>0)))return false;
  return true}
/* ---------- Dex tracker: which species this player has caught, kept on their device ---------- */
const CTKEY='dex-'+RD.slug,caught=new Set();
try{JSON.parse(localStorage.getItem(CTKEY)||'[]').forEach(k=>{if(BYKEY[k]&&!BYKEY[k].mg)caught.add(k)})}catch(e){}
const CTALL=DX.filter(c=>!c.mg&&!ALTSEC.has(c.k)).length;
/* the hack's own Poké Ball icon; hacks without item icons get a tick */
const BALL=(()=>{const o=ITEMS.find(x=>x.n==='Poké Ball');return o&&ITIMG[o.im]?`<img class="ctico" alt="" src="${RD.site}sprites/${ITIMG[o.im]}.png">`:'<span class="ctico tick" aria-hidden="true">✓</span>'})();
/* a form shown as its own entry is caught as its base Pokémon */
const ctK=k=>{const a=FG.find(a=>a.k.includes(k));return a?gBase(a):k};
function ctBtn(b,k){const on=caught.has(ctK(k));b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',(on?'Caught: ':'Mark as caught: ')+BYKEY[k].n)}
function ctBar(){const n=caught.size,p=Math.floor(n/CTALL*100);
  $('ctnum').textContent=`Caught ${n} of ${CTALL}`;$('ctpct').textContent=(n&&!p?'<1':p)+'%';$('ctfill').style.width=n/CTALL*100+'%'}
function ctEntry(){const b=$('ctent');if(!b)return;ctBtn(b,b.dataset.k);b.querySelector('span:last-child').textContent=caught.has(ctK(b.dataset.k))?'Caught':'Mark caught'}
function ctPaint(){if(!$('ctico').firstChild)$('ctico').innerHTML=BALL;for(const x of CARDS){if(x.mark){ctBtn(x.mark,x.c.k);x.el.classList.toggle('got',caught.has(x.c.k))}}ctBar();ctEntry()}
function ctToggle(k){k=ctK(k);caught.has(k)?caught.delete(k):caught.add(k);try{localStorage.setItem(CTKEY,JSON.stringify([...caught]))}catch(e){}ctPaint();if(dxs.c)dxRender()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ct]');if(b){e.preventDefault();ctToggle(b.dataset.ct||b.dataset.k)}});
/* starting a new run: clear the whole tracker. The first tap only arms the button. */
function ctClear(b){
  if(!b.classList.contains('armed')){b.classList.add('armed');b.textContent=`Tap again to clear ${caught.size}`;setTimeout(()=>{if(b.classList.contains('armed')){b.classList.remove('armed');b.textContent='Clear all caught'}},4000);return}
  caught.clear();try{localStorage.setItem(CTKEY,'[]')}catch(e){}
  b.classList.remove('armed');b.textContent='Clear all caught';b.disabled=true;ctPaint();dxRender()
}
addEventListener('storage',e=>{if(e.key!==CTKEY)return;caught.clear();try{JSON.parse(e.newValue||'[]').forEach(k=>caught.add(k))}catch(x){}ctPaint();if(dxs.c)dxRender()});
const CARDS=DX.map((c,i)=>{if(ALTSEC.has(c.k))return null;const a=document.createElement('a');a.className='dc';a.href='#dex/'+c.k;a.style.setProperty('--tint',TCOL[c.t[0]]);
  a.innerHTML=`<div class="pic"><img loading="lazy" alt="" src="${U(SPR[c.k][0])}"><span class="no">${dno(c.no)}</span></div><div class="dbody"><div class="nm"><b></b>${c.mg?`<span class="mgtag">${c.tg}</span>`:''}</div><div class="types"></div></div><span class="sv" hidden></span>`;
  const el=document.createElement('div');el.className='dcw';el.append(a);let mark=null;
  if(!c.mg){mark=document.createElement('button');mark.type='button';mark.className='ctm';mark.dataset.ct=c.k;mark.innerHTML=BALL;el.append(mark);el.classList.add('can')}
  const g=FG.find(a=>gBase(a)===c.k);
  return {c,i,el,mark,a,base:c,mem:g?[...new Set([c.k,...g.k])].map(k=>BYKEY[k]):[c],img:a.querySelector('img'),no:a.querySelector('.no'),b:a.querySelector('b'),ty:a.querySelector('.types'),sv:a.querySelector('.sv')}}).filter(Boolean);
function cardShow(x,c){if(x.c===c)return;x.c=c;x.a.href='#dex/'+c.k;x.a.style.setProperty('--tint',TCOL[c.t[0]]);x.img.src=U(SPR[c.k][0])}
const cardName=x=>(window.CARDN||{})[x.c.k]||(x.mem.length>1&&x.c===x.base?x.c.n.replace(/ \(.*\)$/,''):x.c.n);
function dxRender(){
  const ts=dterms(),f=$('dsort').value;
  const list=CARDS.filter(x=>{const m=x.mem.find(c=>dxOk(c,ts));if(!m)return false;cardShow(x,m);return true});
  list.sort((a,b)=>{let r;
    if(f==='dex')r=(a.c.no||1e9)-(b.c.no||1e9)||a.i-b.i;else if(f==='name')r=cardName(a).localeCompare(cardName(b))||a.i-b.i;else r=dval(a.c,f)-dval(b.c,f);
    if(f==='dex'||f==='name')return ddesc?-r:r;
    return (ddesc?-r:r)||(a.c.no||1e9)-(b.c.no||1e9)||a.i-b.i});
  list.forEach(x=>{x.b.innerHTML=hl(cardName(x),ts);x.no.textContent=numOf(x.c);
    x.ty.innerHTML=[...new Set(x.c.t)].map(t=>`<span class="tp"><span class="ty ty-${t}"></span>${hl(cap(t),ts)}</span>`).join('');
    if(f==='dex'||f==='name')x.sv.hidden=true;else{x.sv.hidden=false;x.sv.textContent=dval(x.c,f)}});
  $('dgrid').replaceChildren(...list.map(x=>x.el));
  $('dempty').hidden=list.length>0;
  $('dcount').textContent=`${list.length} of ${DX.length-ALTSEC.size} Pokémon`;
  dxSync(list.length)}
$('dq').oninput=e=>{dxs.q=e.target.value;dxRender();sugShow()};
/* move suggestions under the search box */
const mnorm=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');
let sug=[],sugAt=-1;
function sugHide(){$('msugbox').hidden=true;sug=[];sugAt=-1}
function sugCount(n){const q=dxs.q;dxs.mv.add(n);const k=CARDS.filter(x=>(x.mem||[x.c]).some(c=>dxOk(c,[]))).length;dxs.mv.delete(n);return k}
function sugShow(){const q=mnorm($('dq').value);sugAt=-1;
  if(q.length<3)return sugHide();
  const rank=n=>{const m=mnorm(n);return m===q?0:m.startsWith(q)?1:n.toLowerCase().split(/[\s-]+/).some(w=>w.startsWith(q))?2:9};
  sug=Object.keys(MVID).filter(n=>!dxs.mv.has(n)&&rank(n)<9).sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b)).map(n=>[n,sugCount(n)]).filter(x=>x[1]).slice(0,4);
  if(!sug.length)return sugHide();
  const b=$('msugbox'),d=$('dq');const r=d.getBoundingClientRect();b.style.left=r.left-$('msug').getBoundingClientRect().left+'px';b.style.width=r.width+'px';
  b.innerHTML=sug.map(([n,k])=>`<button type="button" role="option" data-add="${esc(n)}"><span class="ty ty-${MV[MVID[n][0]].t}"></span>Move: ${esc(n)}<small>${k} Pokémon</small></button>`).join('');
  b.hidden=false}
function sugPick(n){dxs.mv.add(n);dxs.q='';$('dq').value='';sugHide();dxRender()}
$('msugbox').addEventListener('mousedown',e=>e.preventDefault());
$('msugbox').onclick=e=>{const b=e.target.closest('button');if(b)sugPick(b.dataset.add)};
$('dtags').onclick=e=>{const b=e.target.closest('button');if(b){dxs.mv.delete(b.dataset.mv);dxRender()}};
$('dq').addEventListener('keydown',e=>{
  if($('msugbox').hidden)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sugAt=(sugAt+(e.key==='ArrowDown'?1:sugAt<0?0:-1)+sug.length)%sug.length;[...$('msugbox').children].forEach((b,i)=>b.classList.toggle('on',i===sugAt))}
  else if(e.key==='Enter'){const hit=sugAt>=0?sug[sugAt]:sug.find(x=>mnorm(x[0])===mnorm($('dq').value));if(hit){e.preventDefault();sugPick(hit[0])}}
  else if(e.key==='Escape'){e.preventDefault();sugHide()}});
$('dq').addEventListener('blur',sugHide);
$('dq').addEventListener('focus',sugShow);

/* filters panel for the Pokédex (reuses the Encounters panel shell) */
let pmode='enc';
const pbtn=()=>pmode==='dex'?$('dbtn'):$('fbtn');
function buildDPanel(){
  const ts=TYPES.map(t=>`<button type="button" class="ftype${dxs.types.has(t)?' on':''}" data-df="t" data-v="${t}" title="${cap(t)}" aria-label="${cap(t)}" aria-pressed="${dxs.types.has(t)}"><span class="ty ty-${t}"></span></button>`);
  const ms=METHODS.filter(m=>present.has(m)).map(m=>`<button type="button" class="chip${dxs.m.has(m)?' on':''}" data-m="${m}" data-df="m" data-v="${m}" aria-pressed="${dxs.m.has(m)}">${m}</button>`);
  const es=EVA.map((k,i)=>`<button type="button" class="fev${dxs.ev.has(i)?' on':''}" data-df="e" data-v="${i}" title="${EVN[i]}" aria-pressed="${dxs.ev.has(i)}">${k}</button>`);
  const cs=[['','All'],['miss','Missing'],['got','Caught']].map(([v,l])=>`<button type="button" class="fev${dxs.c===v?' on':''}" data-df="c" data-v="${v}" aria-pressed="${dxs.c===v}">${l}</button>`);
  $('fpanel').innerHTML=`<div class="fsec"><h4>Caught</h4><div class="fline">${cs.join('')}</div><button type="button" class="fev ctclear" id="ctclear"${caught.size?'':' disabled'}>Clear all caught</button></div><div class="fsec"><h4>Type</h4>${lines(ts,6,'t')}</div><div class="fsec"><h4>Where it appears</h4>${lines(ms,4)}</div><div class="fsec"><h4>EV yield</h4>${lines(es,3,'e')}</div><div class="ffoot"><button type="button" class="fclr" id="fclr">Clear all</button><button type="button" class="fgo" id="fgo"></button></div>`;
  /* phones: sort order and direction live here instead of the control row */
  $('fpanel').insertAdjacentHTML('afterbegin',`<div class="fsec fsort"><h4>Sort</h4><div><select id="psort" class="sel" aria-label="Sort by">${$('dsort').innerHTML}</select><button id="pdir" class="fbtn" type="button" aria-label="Reverse sort direction"></button></div></div>`);
  const pdir=()=>{$('pdir').innerHTML=$('ddir').innerHTML;$('pdir').setAttribute('aria-label',$('ddir').getAttribute('aria-label'))};
  $('psort').value=$('dsort').value;pdir();
  $('psort').onchange=()=>{$('dsort').value=$('psort').value;$('dsort').onchange();pdir()};
  $('pdir').onclick=ev=>{ev.stopPropagation();$('ddir').onclick();pdir()}}
let dLast=0;
function dxSync(n){dLast=n;
  $('dtags').innerHTML=[...dxs.mv].map(v=>`<span class="tagc">Move: ${esc(v)}<button type="button" data-mv="${esc(v)}" aria-label="Remove ${esc(v)}">×</button></span>`).join('');const c=dxs.types.size+dxs.m.size+dxs.ev.size+(dxs.c?1:0);const b=$('dbadge');b.textContent=c;b.hidden=!c;
  const g=$('fgo');if(g&&pmode==='dex')g.textContent=n?`Show ${n} Pokémon`:'No matches';padHdr()}
function dxToggle(k,v){if(k==='c'){dxs.c=v;if(!$('fpanel').hidden)buildDPanel();return dxRender()}const s=k==='t'?dxs.types:k==='m'?dxs.m:dxs.ev;const val=k==='e'?+v:v;s.has(val)?s.delete(val):s.add(val);if(!$('fpanel').hidden)buildDPanel();dxRender()}
function dxClear(){dxs.c='';dxs.types.clear();dxs.m.clear();dxs.ev.clear();dxs.mv.clear();if(!$('fpanel').hidden)buildDPanel();dxRender()}
$('dbtn').onclick=()=>{if(!$('fpanel').hidden&&pmode==='dex')return closePanel();pmode='dex';openPanel()};

/* ---------- entry page ---------- */
const KN={p:'Physical',s:'Special',o:'Status'};
const T=t=>`<span class="t" style="background:${TC[t]}${t==='bird'?';color:#34405e;box-shadow:inset 0 0 0 1px #b9c3de':''}">${window.TL?TL(t):t}</span>`;
const K=k=>`<img class="k" alt="${KN[k]}" title="${KN[k]}" src="${U(KIC[k])}">`;
const tpChip=t=>`<span class="tp"><span class="ty ty-${t}"></span>${cap(t)}</span>`;
const sg=n=>(n>0?'+':'−')+Math.abs(n);
let cur={k:null,shiny:false,fem:false,form:0,tab:'lv'};
const E=$('dxentry');
const genOn=()=>{const g=GEN[cur.k];return !!g&&g[0]===(FORMS[cur.k]?cur.form:-1)};
function sprSet(){const k=cur.k,s=FORMS[k]?FORMS[k][cur.form][1]:SPR[k];if(cur.fem&&genOn()){const g=GEN[k];return [g[1],g[2]==null?s[1]:g[2],g[3]==null?s[2]:g[3]]}return s}
const shCache=new Map();
function shinySet(img,s,back,shiny){const idx=back?s[1]:s[0];if(!shiny){img.src=U(idx);return}
  const key=idx+'_'+s[2],hit=shCache.get(key);if(hit){img.src=hit;return}
  const im=new Image();im.onload=()=>{const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;
    const cx=cv.getContext('2d');cx.drawImage(im,0,0);const d=cx.getImageData(0,0,cv.width,cv.height);
    const [n,sh]=PL[s[2]].split('|');const map=new Map();for(let k=1;k<16;k++)map.set(parseInt(n.substr(k*6,6),16),parseInt(sh.substr(k*6,6),16));
    const px=d.data;for(let p=0;p<px.length;p+=4){if(px[p+3]===0)continue;const m=map.get((px[p]<<16)|(px[p+1]<<8)|px[p+2]);if(m!==undefined){px[p]=m>>16;px[p+1]=(m>>8)&255;px[p+2]=m&255}}
    cx.putImageData(d,0,0);const url=cv.toDataURL();shCache.set(key,url);img.src=url};
  im.src=U(idx)}
function fillForm(){const c=BYKEY[cur.k],x=Object.assign({tx:c.tx,h:c.h,w:c.w,co:c.co},FORMS[cur.k]&&FORMS[cur.k][cur.form][2]);
  $('htxt').textContent=x.tx;$('hh').lastChild.textContent=hgtTxt(x.h);$('hw').lastChild.textContent=wgtTxt(x.w);if($('hc'))$('hc').lastChild.textContent=x.co;
  // notes that differ by form
  const w=E.querySelector('.where');if(w&&((window.HOWTO||{})[cur.k]||{}).form)w.innerHTML='<h2>Where to find it</h2>'+whereHtml(curC())}
function fillSprites(){const gn=$('gnd');if(gn){gn.hidden=!genOn();gn.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',(+b.dataset.g===1)===cur.fem))}const s=sprSet();shinySet($('sf'),s,0,cur.shiny);shinySet($('sb'),s,1,cur.shiny)}
const curC=()=>Object.assign({},BYKEY[cur.k],FALT[cur.k]&&FALT[cur.k][cur.form]);
function curTypes(){if(FALT[cur.k])return curC().t;const c=BYKEY[cur.k];return (FTYPES[cur.k]&&FTYPES[cur.k][cur.form])||c.t}
function fillTypes(){const t=[...new Set(curTypes())];$('htypes').innerHTML=t.map(tpChip).join('');
  $('hero').style.setProperty('--tint',TCOL[t[0]]);fitName()}
const IMP=RD_CFG.units==='imperial';
const hgtTxt=h=>!h?'—':IMP?Math.floor(h/12)+' ft '+(h%12)+' in':(h/10).toFixed(1)+' m';
const wgtTxt=w=>!w?'—':(w/10).toFixed(1)+(IMP?' lb':' kg');
const SHOW={co:DX.some(c=>c.co),fr:DX.some(c=>c.fr),ev:DX.some(c=>c.ev&&c.ev.some(v=>v)),ab:DX.some(c=>c.ab&&c.ab.length),br:DX.some(c=>c.eg&&c.eg.length)};
function statsHtml(c){const st=c.st;let h='';
  c.s.forEach((v,i)=>{const d=st?v-st[i]:0;const bs=Math.min(v,st?st[i]:v);h+=`<div class="stat"><span>${EVN[i]}</span><em>${v}</em><div class="sbar"><i style="width:${Math.min(100,bs/160*100)}%${d?';border-radius:6px 0 0 6px':''}"></i>${d?`<u class="${d>0?'gu':'ru'}" style="left:${Math.min(100,bs/160*100)}%;width:${Math.abs(d)/160*100}%"></u>`:''}</div><span class="d ${d>0?'up':'dn'}">${d?sg(d):''}</span></div>`});
  const t=bst(c),s0=st?st.reduce((a,b)=>a+b,0):t,td=t-s0;
  h+=`<div class="stat tot"><b>Total</b><em>${t}</em><span></span><span class="d ${td>0?'up':'dn'}">${td?sg(td):''}</span></div>`;
  let note='';
  if(st&&c.s.some((v,i)=>v!==st[i])){
    const ups=c.s.some((v,i)=>v>st[i]),dns=c.s.some((v,i)=>v<st[i]);
    note=`<div class="diff">${ups?'<span class="lg gu"></span>':''}${dns?'<span class="lg ru"></span>':''} Changed for this hack: ${c.s.map((v,i)=>v!==st[i]?`${EVA[i]} ${st[i]} → ${v}`:'').filter(Boolean).join(', ')}. Total ${s0} → ${t}</div>`}
  return h+note}
function genderTxt(g){if(g.none)return 'Genderless';const f=g.f;if(f===0)return '100% male';if(f===100)return '100% female';return `${+(100-f).toFixed(1)}% male, ${f}% female`}
function mrow(id,lead,isNew){const m=MV[id];
  return `<tr class="mvrow" data-m="${id}" tabindex="0">${lead!=null?`<td class="n"${typeof lead==='number'?' data-lv':''}>${lead}</td>`:''}<td><b>${esc(m.n)}</b>${isNew?'<span class="newb">NEW</span>':''}</td><td>${T(m.t)}</td><td>${K(m.k)}</td><td class="n">${m.p}</td><td class="n">${m.a}</td><td class="n">${m.pp}</td></tr>`}
const MCOLS=['Move','Type','Kind','Power','Acc.','PP'];
const thr=a=>'<tr>'+a.map(x=>`<th>${x}</th>`).join('')+'</tr>';
const MT=[['lv','Level up'],['tm','TM / HM'],['egg','Egg'],['tu','Tutor']];
if(DX.some(c=>c.td&&c.td.length))MT.splice(2,0,['td','Tech Disk']);
const MSHORT={lv:'Level',tm:'TM/HM',egg:'Egg',tu:'Tutor',td:'Disk'};
function mtopSet(){const h=document.querySelector('header.top');document.documentElement.style.setProperty('--mtop',Math.max(0,h.offsetHeight+(parseFloat(getComputedStyle(h).top)||0))+'px')}
new ResizeObserver(()=>requestAnimationFrame(mtopSet)).observe(document.querySelector('header.top'));
window.addEventListener('resize',()=>requestAnimationFrame(mtopSet));
function movesBody(c,tab){
  const nw=new Set(tab==='lv'?c.nl:tab==='tm'?c.nt:tab==='egg'?c.ne:tab==='td'?c.nd||[]:c.nu);
  if(tab==='lv')return '<table>'+thr(['Lv.'].concat(MCOLS))+c.lv.map(r=>mrow(r[1],r[0]?r[0]:'Evo',nw.has(r[1]))).join('')+'</table>';
  if(tab==='tm')return '<table>'+thr(['Item'].concat(MCOLS))+c.tm.map(r=>mrow(r[1],r[0],nw.has(r[1]))).join('')+'</table>';
  if(tab==='td')return '<table>'+thr(['Item'].concat(MCOLS))+c.td.map(r=>mrow(r[1],r[0],nw.has(r[1]))).join('')+'</table>';
  const l=tab==='egg'?c.eggm:c.tu;return '<table>'+thr(MCOLS)+l.map(i=>mrow(i,null,nw.has(i))).join('')+'</table>'}
/* Breeding, for hacks that have it (hack.json "breeding"). Only offered when a parent can really be obtained. */
const INCENSE={wynaut:'Lax Incense',azurill:'Sea Incense',munchlax:'Full Incense',mime_jr:'Odd Incense',chingling:'Pure Incense',bonsly:'Rock Incense',budew:'Rose Incense',mantyke:'Wave Incense',happiny:'Luck Incense'};
let REACH=null;
const inWild=k=>!!(WM[k]&&WM[k].size);
function reach(){if(REACH)return REACH;REACH=new Set();const q=DX.filter(c=>!c.mg&&inWild(c.k)).map(c=>c.k);
  while(q.length){const k=q.shift();if(REACH.has(k))continue;REACH.add(k);(KIDS[k]||[]).forEach(e=>{if(!e.mg)q.push(e.b)})}return REACH}
/* species that only come from breeding a different family */
const EGGFROM={phione:'manaphy'};
function breedLine(c){const dc=RD_CFG.breeding;if(!dc||c.mg||inWild(c.k))return '';
  const other=EGGFROM[c.k];if(other)return reach().has(other)&&reach().has('ditto')?`Breed <a href="#dex/${other}">${esc(BYKEY[other].n)}</a> with <a href="#dex/ditto">Ditto</a>.`:'';
  if((PAR[c.k]||[]).some(e=>reach().has(e.a)))return '';
  const root=rootOf(c.k),baby=dc.incense&&INCENSE[root];
  /* what hatches: the first stage, or the second when the first needs an incense */
  if(c.k!==root&&!(baby&&(PAR[c.k]||[]).some(e=>e.a===root)))return '';
  const fam=[],q=[root];while(q.length){const k=q.shift();if(fam.includes(k))continue;fam.push(k);(KIDS[k]||[]).forEach(e=>{if(!e.mg)q.push(e.b)})}
  const ok=fam.filter(k=>reach().has(k)&&BYKEY[k].eg.length&&!BYKEY[k].eg.some(g=>/no eggs|undiscovered/i.test(g)));
  const alone=k=>BYKEY[k].g.none||BYKEY[k].g.f===0,dit=reach().has('ditto');
  const p=ok.find(k=>inWild(k)&&!alone(k))||ok.find(k=>!alone(k))||(dit&&ok[0]);if(!p)return '';
  return `Breed <a href="#dex/${p}">${esc(BYKEY[p].n)}</a>${alone(p)?' with <a href="#dex/ditto">Ditto</a>':''}${baby&&c.k===root?` holding a ${esc(baby)}`:''}.`}

function whereHtml(c){
  const fi=cur.k===c.k?cur.form:0,tw=((window.HOWTO||{})[c.k]||{}).twin;const w=tw&&!WILD[c.k]?(WILD[tw]||[]).filter(e=>!isList(e.m)):(FALT[c.k]?WILD[c.k+'#'+fi]||(Object.keys(FNAME).some(n=>NAMEKEY[n]===c.k)?null:WILD[c.k+'#0']):WILD[c.k])||[];let h='';
  const cell=x=>x==null?'<span class="dim">Not listed</span>':x.fish?x.fish.map(([rod,p,l])=>`<div><span class="rod ${rodCls[rod]}">${rod}</span> ${p}%${l?` (${l})`:''}</div>`).join(''):x.map(([p,l])=>`<div>${p}%${l?` (${l})`:''}</div>`).join('');
  if(w.length){
    const NODN=w.every(e=>isList(e.m)||(e.g?e.g.every(x=>x[1])&&new Set(e.g.map(x=>JSON.stringify(x[1]))).size===1:e.n==='same'));
    h+='<div class="scroll"><table>'+(NODN?'<tr><th>Area</th><th>Method</th><th>Chance</th></tr>':'<tr><th>Area</th><th>Method</th><th>Day</th><th>Night</th></tr>')+w.map(e=>{
      const area=`<td><a class="al" href="#enc/${e.ai}">${esc(e.area)}</a>${e.sub?`<small>${esc(e.sub)}</small>`:''}</td>`;
      const hm=e.m==='Hidden'?'<small>via DexNav</small>':'';
      const meth=`<td><span class="mchip" data-m="${e.m}">${e.m}</span>${hm}</td>`;
      if(isList(e.m))return `<tr>${area}${meth}<td${NODN?'':' colspan="2"'}>${e.st.map(s=>`<div>${s.filter(Boolean).map(esc).join(' · ')}</div>`).join('')}</td></tr>`;
      if(e.g&&e.g.every(x=>x[1])&&new Set(e.g.map(x=>JSON.stringify(x[1]))).size===1)return `<tr>${area}${meth}<td${NODN?'':' colspan="2"'}>${cell(e.g[0][1])}</td></tr>`;
      if(e.n==='same')return `<tr>${area}${meth}<td${NODN?'':' colspan="2"'}>${cell(e.d)}</td></tr>`;
      if(e.g)return `<tr>${area}${meth}<td colspan="2">${e.g.filter(x=>x[1]).map(([ls,c])=>`<div><span class="both" style="margin:0 6px 0 0">${esc(ls.join(' · '))}</span>${cell(c)}</div>`).join('')}</td></tr>`;
      return `<tr>${area}${meth}<td data-l="Day">${cell(e.d)}</td><td data-l="Night">${cell(e.n)}</td></tr>`}).join('')+'</table></div>'}
  if(!w.length&&(OVER.ROAMONLY||[]).includes(c.k))return h+'<p style="margin:0">Roaming</p>';
  const pre=[],egg=breedLine(c),how=(window.HOWTO||{})[c.k]||{};
  if(c.mg){const e=MPAR[c.k];if(e){const vm=/^(Mega Evolve|Primal Reversion|Ultra Burst) /.exec(e.t);pre.push(`${vm?vm[1]:'Change'} <a href="#dex/${e.a}">${esc(BYKEY[e.a].n)}</a> ${esc(e.t.replace(/^(Mega Evolve|Primal Reversion|Ultra Burst) /,''))}.`)}}
  else(PAR[c.k]||[]).filter(e=>!FALT[c.k]||!e.fb||e.fb.includes(fi)).forEach(e=>pre.push(`Evolve <a href="#dex/${e.a}">${esc(BYKEY[e.a].n)}</a> ${esc(evoWords(e.t))}.`));
  if((OVER.ROAM||{})[c.k])pre.push(OVER.ROAM[c.k].replace(/\.$/,''));
  if(how.pre)pre.push(...how.pre);
  if(egg)pre.push(egg);
  if(how.where)h+=how.where;
  else if(!w.length)h+=`<p style="margin:0">${c.mg||(OVER.ROAM||{})[c.k]?'':'Not found in the wild. '}${pre.length?pre.join(' Or: '):'No wild or evolution source.'}</p>`;
  else if(pre.length)h+=`<p style="margin:10px 0 0">Or: ${pre.join(' Or: ')}</p>`;
  [...(how.note||[]),(how.form||[])[fi],...(how.post||[])].forEach(t=>{if(t)h+=`<p style="margin:10px 0 0">${t}</p>`});
  return h}
/*RD-JS*/
// national dex order whatever order the data is in (forms stay after their base); entries with no number go last
let NAT=null;function navHtml(c){if(!NAT)NAT=DX.filter(d=>!ALTSEC.has(d.k)).sort((a,b)=>(a.no||1e9)-(b.no||1e9));const i=NAT.findIndex(d=>d.k===ctK(c.k)),side=(d,next)=>d?`<a class="${next?'nx':'pv'}" href="#dex/${d.k}" rel="${next?'next':'prev'}" aria-label="${next?'Next':'Previous'}: ${esc(d.n)}"><i aria-hidden="true">${next?'›':'‹'}</i>${d.no?`<small>#${String(d.no).padStart(3,'0')}</small>`:''}<b>${esc(d.n)}</b></a>`:'<span></span>';
  const h=side(NAT[i-1])+side(NAT[i+1],1);return {top:`<nav class="dnav" aria-label="Previous and next Pokémon">${h}</nav>`,bar:`<nav class="mnav" id="mnav" aria-label="Previous and next Pokémon">${h}</nav>`}}
// phones: a long one-word name shrinks to fit beside the type chips instead of breaking mid-word
function fitName(){const n=document.querySelector('#dex .dxname');if(!n||!n.clientWidth)return;n.style.fontSize='';n.style.overflowWrap='';n.style.whiteSpace='';if(!matchMedia('(max-width:640px)').matches)return;n.style.overflowWrap='normal';if(!/\s/.test(n.textContent.trim()))n.style.whiteSpace='nowrap';let f=parseFloat(getComputedStyle(n).fontSize);while(n.scrollWidth>n.clientWidth&&f>14){f-=1;n.style.fontSize=f+'px'}}
function navSize(){fitChain();const b=document.getElementById('mnav');if(b&&b.offsetHeight)document.documentElement.style.setProperty('--navh',b.offsetHeight+'px')}
addEventListener('resize',()=>{fitName();navSize()});if(document.fonts)document.fonts.ready.then(()=>{fitName();navSize()});
// mid-size windows: stack the Info move table like on phones whenever the full table can't fit
let mcKey='';function fitMoves(){const t=document.querySelector('#info .itab.mc');if(!t||!t.parentElement.clientWidth)return;const k=t.parentElement.clientWidth+'/'+getComputedStyle(document.documentElement).fontSize;if(k===mcKey)return;mcKey=k;t.classList.remove('stack');if(t.getBoundingClientRect().width>t.parentElement.clientWidth+1)t.classList.add('stack')}
if(window.ResizeObserver&&document.getElementById('info'))new ResizeObserver(()=>requestAnimationFrame(fitMoves)).observe(document.getElementById('info'));
/*END-RD-JS*/
// forms that are separate entries: one row of buttons, each opening that entry (optionally at one of its sprite forms)
function altHtml(a,c){return `<div class="forms" id="forms" role="group" aria-label="Forms">${a.k.map((k,i)=>{const f=a.i?a.i[i]:0;return `<button type="button" class="fm" data-alt="${k}" data-fi="${f}" aria-pressed="${k===c.k&&(!a.i||f===cur.form)}">${esc(a.l[i])}</button>`}).join('')}</div>`}
// form picker: labels written "Group|Option" get a two-step picker
function formsHtml(fm){
  const btn=(f,i,l)=>`<button type="button" class="fm" data-form="${i}" aria-pressed="${i===cur.form}">${esc(l)}</button>`;
  if(!fm[0][0].includes('|'))return `<div class="forms" id="forms">${fm.map((f,i)=>btn(f,i,f[0])).join('')}</div>`;
  const sp=f=>f[0].split('|'),g0=sp(fm[cur.form])[0],gs=[...new Set(fm.map(f=>sp(f)[0]))];
  return `<div id="forms"><div class="forms" role="group" aria-label="Form group">${gs.map(g=>`<button type="button" class="fm" data-fg="${esc(g)}" aria-pressed="${g===g0}">${esc(g)}</button>`).join('')}</div><div class="forms" role="group" aria-label="${esc(g0)} forms" style="margin-top:6px">${fm.map((f,i)=>sp(f)[0]===g0?btn(f,i,sp(f)[1]):'').join('')}</div></div>`}
function entryHtml(c){
  const fm=FORMS[c.k];
  const alt=FG.find(a=>a.k.includes(c.k));
  const forms=alt?altHtml(alt,c):fm?formsHtml(fm):'';
  const ev=c.ev.map((v,i)=>v?`+${v} ${EVN[i]}`:null).filter(Boolean);
  const evBlock=c.mg||!SHOW.ev?'':`<div class="evy"><small>EV yield</small><strong>${ev.length?ev.join(' · '):'None'}</strong></div>`;
  const root=rootOf(c.k),hasEvo=!!(KIDS[root]&&KIDS[root].length);
  const tabs=MT.filter(([k])=>{const n=k==='lv'?c.lv:k==='tm'?c.tm:k==='td'?c.td||[]:k==='egg'?c.eggm:c.tu;return n.length});
  if(!tabs.some(t=>t[0]===cur.tab))cur.tab=tabs.length?tabs[0][0]:'lv';
  const mark=c.mg?'':`<button type="button" class="ctent" id="ctent" data-ct="" data-k="${c.k}">${BALL}<span></span></button>`;
  return `<div class="tbar"><button class="dback" id="dxback" type="button"><span>←</span> Back to Pokédex</button>${mark}</div>
 ${navHtml(c).top}
 <section class="card hero" id="hero" aria-label="${esc(c.n)} overview">
  <div class="sprites"><button class="star" id="star" type="button" aria-pressed="false" aria-label="Show shiny sprites" title="Shiny">★</button>${GEN[c.k]?`<div class="gnd" id="gnd" role="group" aria-label="Sprite gender"><button class="gb" type="button" data-g="0" aria-pressed="true" aria-label="Male sprites" title="Male">♂</button><button class="gb" type="button" data-g="1" aria-pressed="false" aria-label="Female sprites" title="Female">♀</button></div>`:''}
   <div class="pair"><figure><img id="sf" alt="${esc(c.n)} front sprite" src="">Front</figure><figure><img id="sb" alt="${esc(c.n)} back sprite" src="">Back</figure></div>${forms}</div>
  <div><div class="dexno">${numOf(c)}</div><div class="dxname">${esc(c.n)}</div><div class="cat">${esc(c.cat)} Pokémon</div><div class="types" id="htypes"></div>
   <p class="txt" id="htxt">${esc(c.tx)}</p>
   <div class="facts"><div class="fact" id="hh"><b>Height</b>${hgtTxt(c.h)}</div><div class="fact" id="hw"><b>Weight</b>${wgtTxt(c.w)}</div>${SHOW.co?`<div class="fact" id="hc"><b>Body color</b>${esc(c.co)}</div>`:''}<div class="fact"><b>Catch rate</b>${c.ca}</div></div>
   ${c.bs?'<div class="note">Pokédex text, height and weight are the base form\'s.</div>':''}</div></section>
 <div class="cols">
  <section class="card statcard"><h2>Base stats</h2>${statsHtml(c)}${evBlock}</section>
  <section class="card">${SHOW.ab?`<h2>Abilities</h2>${c.ab.map(a=>`<div class="ab"><span><b>${esc(a[0])}</b>${a[2]?'<span class="hid">Hidden</span>':''}</span><span>${esc(a[1])}</span></div>`).join('')||'<div class="note">None</div>'}`:''}
   <h2${SHOW.ab?' style="margin-top:16px"':''}>${SHOW.br?'Breeding and training':'Training'}</h2>
   <div class="kv">${SHOW.br?`<span>Egg groups</span><span>${c.eg.length?esc(c.eg.join(', ')):'—'}</span><span>Gender</span><span>${genderTxt(c.g)}</span><span>Egg cycles</span><span>${c.cy}</span>`:''}<span>Growth rate</span><span>${esc(c.gr)}</span>${SHOW.fr?`<span>Base friendship</span><span>${c.fr}</span>`:''}<span>Base exp</span><span>${c.ex}</span>${c.hi?`<span>Wild held item</span><span>${c.hi.map(h=>{const o=ITEMS.find(x=>x.n===h[0]);return (o?`<a class="al" href="#items/${o.k}">${esc(h[0])}</a>`:esc(h[0]))+` · ${h[1]}%`+(h[2]?`<small style="display:block">${esc(h[2])}</small>`:'')}).join('<br>')}</span>`:''}</div></section></div>
 <section class="card"><h2 style="text-align:center">Evolution</h2>${hasEvo?`<div class="chainwrap">${etree(root,c.k)}</div>`:'<p style="text-align:center;margin:0;color:var(--muted)">Does not evolve.</p>'}</section>
 <section class="card"><h2>Moves</h2>${tabs.length?`<div class="mtabs" role="tablist" id="mtabs">${tabs.map(([k,l])=>`<button class="mtab" type="button" role="tab" aria-selected="${k===cur.tab}" data-t="${k}"><span class="ml">${l}</span><span class="ms">${MSHORT[k]}</span> <small><i>(</i>${(k==='lv'?c.lv:k==='tm'?c.tm:k==='td'?c.td||[]:k==='egg'?c.eggm:c.tu).length}<i>)</i></small></button>`).join('')}</div><div class="scroll" id="mv">${movesBody(c,cur.tab)}</div><div class="note">Click a move for what it does.${[c.nl,c.nt,c.nu,c.ne].some(a=>a.length)?' NEW marks a move this Pokémon does not learn in the base game.':''}</div>`:'<div class="note">No moves listed.</div>'}</section>
 <section class="card where"><h2>Where to find it</h2>${whereHtml(c)}</section>
 ${navHtml(c).bar}`}
function redraw(){const c=curC();E.innerHTML=entryHtml(c);ctEntry();$('star').setAttribute('aria-pressed',cur.shiny);fillSprites();fillTypes();navSize()}
function showEntryPage(k){const f=+RT.hash().split('/')[2]||0;cur={k,shiny:false,fem:false,form:FORMS[k]&&FORMS[k][f]?f:0,tab:'lv'};const c=curC();
  E.innerHTML=entryHtml(c);ctEntry();fillSprites();fillTypes();navSize();document.title=c.n+' – Pokémon '+HACKNAME+' Pokédex'}
E.addEventListener('click',e=>{
  if(e.target.closest('#dxback')){RT.go('#dex');return}
  const gbt=e.target.closest('[data-g]');if(gbt){cur.fem=gbt.dataset.g==='1';fillSprites();return}
      if(e.target.closest('#star')){const b=$('star');cur.shiny=!cur.shiny;b.setAttribute('aria-pressed',cur.shiny);fillSprites();return}
  const ab_=e.target.closest('[data-alt]');
  if(ab_){const k=ab_.dataset.alt,f=+ab_.dataset.fi||0;
    if(k!==cur.k)RT.go('#dex/'+k+(f?'/'+f:''));
    else if(f!==cur.form){cur.form=f;E.querySelectorAll('[data-alt]').forEach(x=>x.setAttribute('aria-pressed',x===ab_));fillSprites();fillTypes();fillForm()}
    return}
  const gg=e.target.closest('[data-fg]');
  if(gg){const fm=FORMS[cur.k],sp=f=>f[0].split('|'),opt=sp(fm[cur.form])[1];
    let i=fm.findIndex(f=>sp(f)[0]===gg.dataset.fg&&sp(f)[1]===opt);if(i<0)i=fm.findIndex(f=>sp(f)[0]===gg.dataset.fg);
    cur.form=i;$('forms').outerHTML=formsHtml(fm);fillSprites();fillTypes();fillForm();return}
  const fb=e.target.closest('[data-form]');
  if(fb){cur.form=+fb.dataset.form;if(FALT[cur.k]){redraw();return}E.querySelectorAll('[data-form]').forEach(x=>x.setAttribute('aria-pressed',x===fb));fillSprites();fillTypes();fillForm();return}
  const mt=e.target.closest('.mtab');
  if(mt){cur.tab=mt.dataset.t;E.querySelectorAll('.mtab').forEach(x=>x.setAttribute('aria-selected',x===mt));$('mv').innerHTML=movesBody(curC(),cur.tab);
    if(matchMedia('(max-width:820px)').matches){mtopSet();const gap=$('mv').getBoundingClientRect().top-$('mtabs').getBoundingClientRect().bottom;if(gap<0)window.scrollBy(0,gap)}return}
  const r=e.target.closest('.mvrow');if(r)openMove(r.dataset.m)});
E.addEventListener('keydown',e=>{if(e.key==='Enter'){const r=e.target.closest('.mvrow');if(r)openMove(r.dataset.m)}});
function openMove(id){const m=MV[id];
  $('pop').innerHTML=`<h3>${esc(m.n)}</h3><div class="prow">${T(m.t)}${K(m.k)}<span style="color:var(--muted)">${KN[m.k]}</span></div><p style="margin:0">${esc(m.d)}</p>${m.x?`<p style="margin:8px 0 0;color:var(--muted)">${esc(m.x)}</p>`:''}<div class="pg"><div><b>Power</b>${m.p}</div><div><b>Accuracy</b>${m.a}</div><div><b>PP</b>${m.pp}</div></div><button id="pcl" type="button">Close</button>`;
  $('ov').hidden=false;$('pcl').focus()}
function closeMove(){$('ov').hidden=true}
$('ov').onclick=e=>{if(e.target===$('ov')||e.target.id==='pcl')closeMove()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('ov').hidden)closeMove()});

/* ---------- tabs and routing ---------- */
const mem={dex:0,enc:0,items:0,tr:0};let view=null;
function setTabs(v){const it=v==='iList'||v==='iEntry';$('tabdex').setAttribute('aria-selected',v!=='enc'&&v!=='info'&&!it);$('tabenc').setAttribute('aria-selected',v==='enc');$('tabitems').setAttribute('aria-selected',it);$('tabinfo').setAttribute('aria-selected',v==='info');const tr=v==='tList'||v==='tEntry';$('tabtr').setAttribute('aria-selected',tr);$('tabteam').setAttribute('aria-selected',v==='team');if(tr||v==='team')$('tabdex').setAttribute('aria-selected',false);$('tabmore').setAttribute('aria-selected',v==='team'||v==='info'||(tr&&!!RD_CFG.atlas&&innerWidth<=820));$('tabatlas').setAttribute('aria-selected',v==='atlas');if(v==='atlas')$('tabdex').setAttribute('aria-selected',false)}
function leave(){if(view==='enc')mem.enc=window.scrollY;else if(view==='list')mem.dex=window.scrollY;else if(view==='iList')mem.items=window.scrollY;else if(view==='tList')mem.tr=window.scrollY}
function route(){
  const p=RT.hash().slice(1).split('/');
  if(p[0]==='tr'&&TRN&&!window.trRender)return; /* the trainer code loads next and draws it */
  if(p[0]==='team'&&TY&&!window.tmShow)return;
  closePanel();closeMove();moreMenu(false);
  let next;
  if(p[0]==='atlas'&&RD_CFG.atlas&&!window.atlasEnter)return;
  if(p[0]==='atlas'&&RD_CFG.atlas)next='atlas';else if(p[0]==='enc')next='enc';else if(p[0]==='team'&&window.tmShow)next='team';else if(p[0]==='tr'&&window.trRender)next=(TRN.areas[+p[1]]&&TRN.areas[+p[1]].tr[+p[2]])?'tEntry':'tList';else if(p[0]==='info'&&INFO.length)next='info';else if(p[0]==='dex'&&p[1]&&BYKEY[p[1]])next='entry';else if(p[0]==='items'&&ITEMS.length)next=(p[1]&&ITBY[p[1]])?'iEntry':'iList';else next='list';
  leave();
  view=next;
  $('main').hidden=next!=='enc';$('encCtl').hidden=next!=='enc';
  $('dex').hidden=next==='enc'||next==='atlas';$('atlas').hidden=next!=='atlas';document.documentElement.classList.toggle('atMode',next==='atlas');$('dexCtl').hidden=next!=='list';
  $('dxlist').hidden=next!=='list';$('dxentry').hidden=next!=='entry';$('itlist').hidden=next!=='iList';$('itentry').hidden=next!=='iEntry';$('itCtl').hidden=next!=='iList';$('info').hidden=next!=='info';$('trlist').hidden=next!=='tList';$('trentry').hidden=next!=='tEntry';$('trCtl').hidden=next!=='tList';$('teamview').hidden=next!=='team';
  setTabs(next);
  if(next==='atlas'){document.title='Pokémon '+HACKNAME+' – Atlas';window.scrollTo(0,0);atlasSize();atlasEnter()}
  else if(next==='tList'){document.title='Pokémon '+HACKNAME+' – Trainers';trRender();padHdr();
    const el=p[1]&&document.getElementById('t'+(+p[1]));if(el){$('tq').value='';trRender();setTimeout(()=>{padHdr();document.getElementById('t'+(+p[1])).scrollIntoView()},0)}else window.scrollTo(0,mem.tr)}
  else if(next==='team'){document.title='Pokémon '+HACKNAME+' – Team builder';tmShow(p[1]);padHdr();window.scrollTo(0,0)}
  else if(next==='tEntry'){padHdr();trShow(+p[1],+p[2]);window.scrollTo(0,0);trFocus()}
  else if(next==='enc'){
    document.title='Pokémon '+HACKNAME+' Documentation & Wiki – Pokédex, Locations, Items';
    if(p[1]!==undefined&&p[1]!==''&&DATA[+p[1]]){selM.clear();selT.clear();selE.clear();$('q').value='';render();padHdr();
      const el=document.getElementById('a'+(+p[1]));if(el)setTimeout(()=>{padHdr();el.scrollIntoView()},0)}
    else{render();padHdr();window.scrollTo(0,mem.enc)}
  }else if(next==='entry'){padHdr();showEntryPage(p[1]);window.scrollTo(0,0)}
  else if(next==='iEntry'){padHdr();itShowEntry(p[1]);window.scrollTo(0,0)}
  else if(next==='info'){document.title='Pokémon '+HACKNAME+' – Info';infoRender();padHdr();const el=p[1]&&document.getElementById('inf-'+p[1]);if(el)setTimeout(()=>{padHdr();el.scrollIntoView()},0);else window.scrollTo(0,0)}
  else if(next==='iList'){document.title='Pokémon '+HACKNAME+' – Items';itRender();padHdr();window.scrollTo(0,mem.items)}
  else{document.title='Pokémon '+HACKNAME+' Documentation & Wiki – Pokédex, Locations, Items';padHdr();window.scrollTo(0,mem.dex)}
}
$('tabdex').onclick=()=>{RT.go('#dex')};
$('tabenc').onclick=()=>{RT.go('#enc')};
$('tabtr').onclick=()=>{RT.go('#tr')};if(!TRN)$('tabtr').style.display='none';
$('tabitems').onclick=()=>{RT.go('#items')};if(!ITEMS.length)$('tabitems').style.display='none';
$('tabinfo').onclick=()=>{RT.go('#info')};if(!INFO.length)$('tabinfo').style.display='none';
$('tabteam').onclick=()=>{RT.go('#team')};if(!TY)$('tabteam').style.display='none';
/* phones: Team and Info sit under "More" (only worth it when there are two of them) */
/* with an Atlas, it takes the fourth spot and Trainers moves under More */
const ATL=!!RD_CFG.atlas;
if(ATL)document.documentElement.classList.add('hasatlas');else $('tabatlas').style.display='none';
$('tabatlas').onclick=()=>{RT.go('#atlas')};
const MORE=[['tr','Trainers',ATL&&TRN],['team','Team builder',TY],['info','Info',INFO.length]].filter(x=>x[2]);
if(MORE.length>1)document.documentElement.classList.add('hasmore');
function moreMenu(open){const m=$('moremenu');m.hidden=!open;$('tabmore').setAttribute('aria-expanded',!!open)}
$('moremenu').innerHTML=MORE.map(x=>`<button type="button" role="menuitem" data-go="#${x[0]}">${x[1]}</button>`).join('');
$('tabmore').onclick=e=>{e.stopPropagation();moreMenu($('moremenu').hidden)};
document.addEventListener('click',e=>{const b=e.target.closest('#moremenu [data-go]');moreMenu(false);if(b)RT.go(b.dataset.go)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')moreMenu(false)});
window.addEventListener('hashchange',route);
window.addEventListener('resize',()=>{if(view==='atlas')atlasSize()});

/* ---------- tab extras: hash links, phone header ---------- */
(function(){
  /* links to #... must work inside embedded viewers, where a plain href="#x" resolves against about:blank */
  document.addEventListener('click',ev=>{
    if(ev.defaultPrevented||ev.button||ev.metaKey||ev.ctrlKey||ev.shiftKey)return;
    const a=ev.target.closest&&ev.target.closest('a[data-h],a[href^="#"]');if(!a)return;
    const h=a.dataset.h||a.getAttribute('href');if(h.length<2)return;
    ev.preventDefault();
    RT.go(h);
  },true);
  /* phone: the title block scrolls away, tabs + search stay pinned; floating Top button */
  const h=document.querySelector('header.top'),t=h&&h.querySelector('.titlerow'),f=document.getElementById('ftop'),mq=matchMedia('(max-width:820px)');
  if(h&&t){
    const fit=()=>{if(!mq.matches){h.style.top='';return}h.style.top='0px';const d=t.getBoundingClientRect().bottom-h.getBoundingClientRect().top;h.style.top=(-Math.ceil(d))+'px'};
    const sc=()=>{if(f)f.classList.toggle('show',scrollY>500)};
    if(window.ResizeObserver)new ResizeObserver(fit).observe(t);
    addEventListener('resize',fit);mq.addEventListener&&mq.addEventListener('change',fit);addEventListener('scroll',sc,{passive:true});
    if(f)f.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
    fit();sc();
  }
})();

/* ===================== Items tab ===================== */
const ITBY={};ITEMS.forEach(o=>{ITBY[o.k]=o});
const iU=i=>RD.site+'sprites/'+ITIMG[i]+'.png';
const KINDL={g:'Ground item',h:'Hidden item',n:'NPC gift',t:'Trainer reward',p:'Held by Pokémon',s:'Shop',b:'Berry tree',c:'Crafting',d:'Wild drop'};
Object.assign(KINDL,OVER.KINDL||{});
const itLocText=l=>l[0]+' '+KINDL[l[2]]+' '+l[3]+' '+(l[4]||'');
const itText=o=>o._tx||(o._tx=(o.n+' '+ITCATS[o.c]+' '+o.d+' '+o.loc.map(itLocText).join(' ')).toLowerCase());
const iterms=()=>$('iq').value.toLowerCase().split(/\s+/).filter(Boolean);
function itOk(o,ts){const t=itText(o);return ts.every(x=>t.includes(x))}
function itSub(o,ts){
  if(!ts.length)return '';
  const nameHit=ts.every(x=>o.n.toLowerCase().includes(x));if(nameHit)return '';
  let hit=o.loc.filter(l=>{const t=itLocText(l).toLowerCase();return ts.every(x=>t.includes(x))});
  if(!hit.length)hit=o.loc.filter(l=>{const t=itLocText(l).toLowerCase();return ts.some(x=>t.includes(x))});
  if(!hit.length)return '';
  const more=hit.length>2?` +${hit.length-2} more`:'';
  return '<small>'+hit.slice(0,2).map(l=>esc((l[0]?l[0]+' · ':'')+KINDL[l[2]]+(l[3]&&l[2]!=='p'&&l[2]!=='s'?' '+l[3]:''))).join('<br>')+more+'</small>'}
function itRender(){
  const ts=iterms();let html='',n=0;const cats=[];
  ITCATS.forEach((cn,ci)=>{
    const list=ITEMS.filter(o=>o.c===ci&&itOk(o,ts));if(!list.length)return;
    n+=list.length;cats.push([ci,cn]);
    html+=`<section class="icat ik${ci}" id="ic${ci}"><h2>${esc(cn)}<small>${list.length}</small></h2><div class="igrid">${list.map(o=>`<a class="ic" href="#items/${o.k}"><img loading="lazy" alt="" src="${o.im>=0?iU(o.im):''}"${o.im>=0?'':' hidden'}><span class="in"><b>${hl(o.n,ts)}</b>${itSub(o,ts)}</span></a>`).join('')}</div></section>`});
  $('itlist').innerHTML=html||'<div class="empty">No items or areas match that search.</div>';
  $('icount').textContent=`${n} item${n===1?'':'s'}`;
  const jv=$('ijump').value;$('ijump').innerHTML='<option value="">Jump to category…</option>'+cats.map(([ci,cn])=>`<option value="${ci}">${esc(cn)}</option>`).join('');$('ijump').value='';
  padHdr()}
$('iq').oninput=itRender;
$('ijump').onchange=e=>{if(e.target.value==='')return;const el=document.getElementById('ic'+e.target.value);if(el)el.scrollIntoView({behavior:'smooth'});e.target.value=''};
function itWhere(o){
  const rows=o.loc.map(l=>{
    const hk=l[2]==='p'?(DX.find(x=>x.n===l[0])||{}).k:'';const area=l[1]>=0?`<a class="al" href="#enc/${l[1]}">${esc(l[0])}</a>`:hk?`<a class="al" href="#dex/${hk}">${esc(l[0])}</a>`:l[0]?esc(l[0]):'—';
    let det='';
    if(l[2]==='s'){const cm=/^(.*?)\s*-\s*(\$)?([\d,]+)( Coins)?$/.exec(l[3]||''),pp=l[5]||o.pr;det=/^(\$[\d,]+|[\d,]+ ?(BP|Coins)\b)/i.test(l[3]||'')&&!l[5]?'Costs '+esc(l[3]):cm&&(cm[2]||cm[4])&&!l[5]?`Costs ${cm[2]||''}${(+cm[3].replace(/,/g,'')).toLocaleString('en-US')}${cm[4]||''}`+(cm[1]?' · '+esc(cm[1]):''):l[5]?(l[3]?`${esc(l[3])} - $${pp.toLocaleString('en-US')}`:`Costs $${pp.toLocaleString('en-US')}`):/coins|\$/i.test(l[3])?esc(l[3]):[pp?`Costs $${pp.toLocaleString('en-US')}`:'',esc(l[3])].filter(Boolean).join(' · ')}
    else if(l[2]==='p')det=esc(l[3]);
    else if(l[2]==='g'||l[2]==='h'||l[2]==='b')det=esc(l[3]);
    else det=esc(l[3]);
    return `<tr><td>${area}${l[4]?' - '+esc(l[4]):''}</td><td><span class="kchip" data-k="${l[2]}">${KINDL[l[2]]}</span></td><td>${det}</td></tr>`}).join('');
  return `<div class="scroll"><table><tr><th>Area</th><th>How</th><th>Details</th></tr>${rows}</table></div>`}
function itShowEntry(k){
  const o=ITBY[k];let mvc='';
  if(o.mv&&MV[o.mv]){const m=MV[o.mv];mvc=`<section class="card"><h2>Move taught</h2><div class="prow" style="display:flex;gap:10px;align-items:center"><b style="font-size:1.1rem">${esc(m.n)}</b>${T(m.t)}${K(m.k)}<span style="color:var(--muted)">${KN[m.k]}</span></div><div class="imv"><div><b>Power</b>${m.p}</div><div><b>Accuracy</b>${m.a}</div><div><b>PP</b>${m.pp}</div></div><p style="margin:0">${esc(m.d)}</p>${m.x?`<p style="margin:8px 0 0;color:var(--muted)">${esc(m.x)}</p>`:''}</section>`}
  const price=(o.pr&&o.loc.some(l=>l[2]==='s'))?`<div class="facts"><div class="fact"><b>Shop price</b>$${o.pr.toLocaleString('en-US')}</div></div>`:'';
  $('itentry').innerHTML=`<button class="dback" id="itback" type="button"><span>←</span> Back to Items</button>
 <section class="card ihero ik${o.c}">${!(o.im>=0)?'':`<div class="iimg"><img alt="${esc(o.n)}" src="${iU(o.im)}"></div>`}<div><div class="dexno">${esc(ITCATS[o.c])}</div><div class="dxname">${esc(o.n)}</div><p class="txt">${esc(o.d)}</p>${price}</div></section>
 ${mvc}
 <section class="card where"><h2>Where to find it</h2>${itWhere(o)}</section>`;
  document.title=o.n+' – Pokémon '+HACKNAME+' Items'}
$('itentry').addEventListener('click',e=>{if(e.target.closest('#itback'))RT.go('#items')});
/* ===================== Info tab ===================== */
/* INFO: [{k,t,b:[{p}|{h}|{ul:[..]}|{tb:[[head..],[row..]..]}]}]; text may use `code` spans */
const infTx=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>');
function infoFind(i){const q=i.value.trim().toLowerCase(),sec=i.closest('section');let any=0;
  sec.querySelectorAll('details.idt').forEach(d=>{const whole=d.querySelector('summary b').textContent.toLowerCase().includes(q);let n=0;
    d.querySelectorAll('tbody tr').forEach(r=>{const hit=!q||whole||r.textContent.toLowerCase().includes(q);r.hidden=!hit;if(hit)n++});
    d.hidden=!n;d.open=!!q&&n>0;any+=n});
  sec.querySelector('.inone').hidden=any>0}
function infoRender(){
  if($('info').dataset.done)return;
  if(window.INFOHTML){const st=document.createElement('style');st.textContent=INFOCSS;document.head.appendChild(st);$('info').innerHTML=INFOHTML;$('info').dataset.done=1;
    $('info').addEventListener('click',e=>{const b=e.target.closest('.mvl');if(b&&typeof openMove==='function')openMove(b.dataset.m)});return}
  const blk=b=>b.dt?`<details class="idt"><summary><b>${esc(b.dt.s)}</b><span>${esc(b.dt.n)}</span></summary>${b.dt.b.map(blk).join('')}</details>`:b.p!=null?`<p>${infTx(b.p)}</p>`:b.h!=null?`<h3>${infTx(b.h)}</h3>`:b.ul?`<ul>${b.ul.map(x=>`<li>${infTx(x)}</li>`).join('')}</ul>`:
    b.tb?`<div class="tw ${b.c||''}"><table><thead><tr>${b.tb[0].map(x=>`<th>${infTx(x)}</th>`).join('')}</tr></thead><tbody>${b.tb.slice(1).map(r=>`<tr>${r.map((x,i)=>`<td data-l="${esc(b.tb[0][i])}">${infTx(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:b.pk?`<div class="tw"><table class="pkt"><thead><tr><th>Item (chance)</th></tr></thead><tbody><tr><td><div class="pkg">${b.pk.map(([n,p])=>{const it=ITEMS.find(z=>z.n===n);const im=it&&it.im>=0?`<img src="${iU(it.im)}" alt="${esc(n)}" width="24" height="24">`:'';return it?`<a class="pk" href="#items/${it.k}" title="${esc(n)}" aria-label="${esc(n)}, ${esc(p)}">${im}<span>${esc(p)}</span></a>`:`<div class="pk" title="${esc(n)}">${im}<span>${esc(p)}</span></div>`}).join('')}</div></td></tr></tbody></table></div>`:'';
  $('info').innerHTML=(INFO.length>1?`<section class="card"><h2>On this page</h2><nav class="ijl">${INFO.map(x=>`<a href="#info/${x.k}">${esc(x.t)}</a>`).join('')}</nav><select class="sel ijs" id="ijs" aria-label="Jump to section"><option value="">Jump to section…</option>${INFO.map(x=>`<option value="${x.k}">${esc(x.t)}</option>`).join('')}</select></section>`:'')+
    INFO.map(x=>`<section class="card" id="inf-${x.k}"><h2>${esc(x.t)}</h2>${x.f?`<input class="sel ifind" type="search" placeholder="${esc(x.f)}" aria-label="${esc(x.f)}"><p class="inone" role="status" hidden>No matches.</p>`:''}${x.b.map(blk).join('')}</section>`).join('');
  $('info').querySelectorAll('.ifind').forEach(i=>i.oninput=()=>infoFind(i));
  const js=$('ijs');if(js)js.onchange=()=>{if(js.value){RT.go('#info/'+js.value);js.value=''}};
  $('info').dataset.done=1}
dlabel();ctPaint();dxRender();route();
/* names shrink to fit instead of splitting mid-word */
(()=>{const SEL='.nm b,#dex .dxname,#dex .ic b,#dex .node b,.dnav b,.mnav b,.sp .n,.st .n';
const over=e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1;
function fit(){
  const all=[...document.querySelectorAll(SEL)];
  all.forEach(e=>{if(e.dataset.fit){e.style.fontSize='';e.style.whiteSpace='';delete e.dataset.fit}});
  all.filter(over).forEach(e=>{e.dataset.fit=1;let f=parseFloat(getComputedStyle(e).fontSize);
    while(over(e)&&f>11){f-=.5;e.style.fontSize=f+'px'}
    if(over(e))e.style.whiteSpace='normal'});
  const h=document.querySelector('header.top .brand h1');
  if(h&&!h.querySelector('.br')){const t=h.firstChild,i=t.data.indexOf(' ');if(i>0){const rest=t.splitText(i+1),br=document.createElement('br');br.className='br';h.insertBefore(br,rest)}}
  if(h)h.classList.remove('two');
  if(h){h.style.fontSize='';h.style.whiteSpace='';if(innerWidth<=820){h.style.whiteSpace='nowrap';let f=parseFloat(getComputedStyle(h).fontSize);const min=f*.6;
    while(h.scrollWidth>h.clientWidth+1&&f>min){f-=.5;h.style.fontSize=f+'px'}
    if(h.scrollWidth>h.clientWidth+1){h.classList.add('two');h.style.fontSize='';f=parseFloat(getComputedStyle(h).fontSize);
      while(h.scrollWidth>h.clientWidth+1&&f>min){f-=.5;h.style.fontSize=f+'px'}}}}}
let q=0;const go=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;fit()})};
new MutationObserver(go).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
new MutationObserver(go).observe(document.documentElement,{attributes:true,attributeFilter:['style']});
addEventListener('resize',go);addEventListener('hashchange',go);if(document.fonts)document.fonts.ready.then(go);go()})();

/* iPhone Safari: when its toolbar slides back in it can sit on top of anything pinned to the bottom.
   --under is how much of the page's bottom edge is covered, and the pinned bars move up by that much. */
(()=>{const vv=window.visualViewport;if(!vv)return;let was=0;
  const set=()=>{let g=Math.round(window.innerHeight-vv.height-vv.offsetTop);
    if(vv.scale>1.15||g<1||g>160)g=0; /* zoomed in, or the keyboard is up: leave things alone */
    if(g===was)return;was=g;document.documentElement.style.setProperty('--under',g+'px');if(view==='atlas'&&window.atlasSize)atlasSize()};
  vv.addEventListener('resize',set);vv.addEventListener('scroll',set);addEventListener('scroll',set,{passive:true});set()})();

/* version switch, for guides that carry two versions of a game */
if(window.ALT){const t=document.querySelector('header.top .tools'),d=document.createElement('div');d.className='vsw';d.setAttribute('role','group');d.setAttribute('aria-label','Game version');
  d.innerHTML=VERSIONS.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${v===RD.ver}">${esc(l)}</button>`).join('');
  d.onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.v===RD.ver)return;try{localStorage.setItem('ver-'+RD.slug,b.dataset.v)}catch(e){}location.reload()};t.prepend(d)}
