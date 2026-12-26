/* ===================== Trainers tab ===================== */
/* TRN (hacks/<slug>/data/trainers.json): areas in play order, one team per difficulty.
   A mon is [dex key, level, move ids, item, ability, nature, EVs, form, IVs].
   A trainer is {n:name, k:card colour, x:double, d:[team per difficulty], img, if:starter you chose, o:rival fight}. */
const trRoot=document.getElementById('trlist'),trPage=document.getElementById('trentry');
Object.assign(MV,Object.fromEntries(Object.entries(TRN.mv||{}).map(([k,v])=>[k,Object.assign({a:'—',pp:'—',d:'',x:''},v)])));
/* Pokémon only trainers use: known to these pages, never listed in the Dex */
Object.entries(TRN.mons||{}).forEach(([k,m])=>{BYKEY[k]={k,n:m.n,t:m.t,s:m.s,lv:[],out:1};SPR[k]=[m.img]});
/* Some games set trainer levels from your own strongest Pokémon (`rel`). The data then holds each level
   as a distance from yours, `spread` wide, and the page asks for your top level. */
const REL=TRN.rel||null;
const trSaved=()=>{try{return JSON.parse(localStorage.getItem(REL.key)||'{}')}catch(e){return{}}};
const trClamp=v=>Math.max(1,Math.min(100,v||1));
let trLvl=REL?trClamp(trSaved().l||REL.def):0;
const trKeep=o=>{try{localStorage.setItem(REL.key,JSON.stringify(Object.assign(trSaved(),o)))}catch(e){}dispatchEvent(new CustomEvent('rd-trainer',{detail:o}))};
const trLvText=m=>{if(m.hi==null)return 'Lv '+m[1];return 'Lv '+(m[1]===m.hi?m[1]:m[1]+'–'+m.hi)};
const trLvPick=()=>REL?`<label class="toplv" title="Your highest-level Pokémon">Your Lv <input type="number" inputmode="numeric" min="1" max="100" value="${trLvl}" aria-label="Your highest Pokémon level"></label>`:'';
let trDiff=LV?lvMode:TRN.def;
if(!LV)try{const s=localStorage.getItem('trDiff-'+RD.slug),f=TRN.diffs.find(d=>d[0]===s);if(f)trDiff=f[1]}catch(e){}
/* a hack with one difficulty shows no difficulty control or label */
const trDiffName=d=>TRN.diffs.length>1?(TRN.diffs.find(x=>x[1]===d)||[''])[0]:'';
if(TRN.diffs.length<2){$('trCtl').classList.add('nofilter');$('tpick').hidden=true}
/* a row shows only when this hack records that fact at all, so every guide lines up the same way */
const trHas=i=>Object.values(TRN.teams).some(t=>t.some(m=>m[i]!=null));
const HAS={item:trHas(3),abil:trHas(4),nat:trHas(5),evs:trHas(6),ivs:trHas(8)};
const trSpread=v=>v.map((n,x)=>n+' '+EVA[x]).join(' / ');
const trEVs=e=>e?e.map((v,x)=>v?v+' '+EVA[x]:'').filter(Boolean).join(' / '):'None';
const trIVs=v=>!v?'—':v.every(n=>n===v[0])?v[0]+' in every stat':trSpread(v);
const trPos=(k,dbl)=>(k===0||(k===1&&dbl))?'Lead':(k+1)+(['st','nd','rd'][k]||'th');
function trTable(m,k,t){
  const [,,,item,abil,nat,evs,,ivs]=m;
  const cell=(on,label,val,wide)=>on?`<div${wide?' class="w"':''}><dt>${label}</dt><dd>${esc(val)}</dd></div>`:'';
  return `<dl class="ptab">${cell(true,'Position',trPos(k,t.x))}${cell(HAS.nat,'Nature',nat||'—')}${cell(HAS.abil,'Ability',abil||'—')}${cell(HAS.item,'Held item',item||'None')}${cell(HAS.evs,'EVs',trEVs(evs),1)}${cell(HAS.ivs,'IVs',trIVs(ivs),1)}</dl>`;
}
/* A team as the game would build it now. A mon with no listed moves knows the last four it learned. */
function trTeam(t,d){
  const team=TRN.teams[t.d[d]];
  if(REL)return team.map(m=>{const v=m.slice();v[1]=trClamp(trLvl+m[1]);v.hi=trClamp(trLvl+m[1]+REL.spread);return v});
  if(!LV)return team;
  const add=LV.trainer[d][lvStep],cap=lvStep<LV.steps.length-1&&t.c&&LV.caps&&LV.caps[t.c],max=cap&&cap[d][LV.steps[lvStep]];
  return team.map(m=>{const v=m.slice();let l=Math.max(1,Math.min(100,m[1]+add));if(max&&l>=max)l=max;v[1]=l;
    if(!v[2]){const got=[];BYKEY[m[0]].lv.forEach(([at,id])=>{if(at<=l&&!got.includes(id)){got.push(id);if(got.length>4)got.shift()}});v[2]=got}
    return v});
}
const trSlug=TRN.areas.map(a=>slugify(a.name));
const monForm=m=>m[7]||0;
const monName=m=>{const c=BYKEY[m[0]],f=monForm(m);return f&&FORMS[m[0]]?`${c.n} (${FORMS[m[0]][f][0]})`:c.n};
const monImg=m=>U((FORMS[m[0]]?FORMS[m[0]][monForm(m)][1]:SPR[m[0]])[0]);
const monTypes=m=>{const c=BYKEY[m[0]],f=monForm(m),alt=(FALT[m[0]]||[])[f];return [...new Set((alt&&alt.t)||(FTYPES[m[0]]&&FTYPES[m[0]][f])||c.t)]};
const monCount=n=>n+' Pokémon';
const trSub=(t,team)=>[monCount(team.length),t.x?'Double battle':''].filter(Boolean).join(' · ');
const trImg=t=>!t.img?'':`<img class="tpic" loading="lazy" alt="" width="64" height="64" src="${RD.site}sprites/${t.img}.png">`;
const trRange=team=>{const a=Math.min(...team.map(m=>m[1])),b=Math.max(...team.map(m=>m.hi||m[1]));return 'Lv '+(a===b?a:a+'–'+b)};
const trName=t=>t.n+(t.if?' – if you chose '+t.if:'');
const trFacts=team=>`${trRange(team)} · ${monCount(team.length)}`;
/* a rival fight is one card; its page asks which starter you chose, and the answer is remembered */
let trStart='';
try{trStart=localStorage.getItem('trStart-'+RD.slug)||''}catch(e){}
const trVariants=(a,t)=>a.tr.map((v,j)=>({t:v,j})).filter((v,x,l)=>v.t.if&&v.t.o===t.o&&v.t.p===t.p&&v.t.d[trDiff]!=null
  &&l.findIndex(u=>u.t.if===v.t.if&&u.t.o===v.t.o&&u.t.p===v.t.p)===x);
/* Some games pick a team by how many badges you have (`b`, with its label `w`). The page shows only
   that one, and the choice is remembered for every such trainer. A trainer with no team for that exact
   number uses the nearest one below it. */
let trBadge=0;
try{trBadge=+localStorage.getItem('trBadge-'+RD.slug)||0}catch(e){}
/* on `rel` hacks the Wild tab's settings are saved alongside your level, and win on load */
if(REL){const s=trSaved(),tier=b=>b>=8?3:b>=6?2:b>=3?1:0;
  if(s.b!=null&&tier(trBadge)!==s.b)trBadge=[0,3,6,8][s.b];
  const d=['easy','normal','hard','brutal'].indexOf(s.m);if(d>=0)trDiff=d}
const trSteps=es=>[...new Map(es.map(e=>[e.t.b,e.t.w])).entries()].sort((x,y)=>x[0]-y[0]);
const trAtBadge=es=>{const s=trSteps(es),b=(s.filter(x=>x[0]<=trBadge).pop()||s[0])[0];return es.filter(e=>e.t.b===b)};
const trTop=team=>Math.max(...team.map(m=>m[1]));
/* Everyone with the same `p` is one person: all their battles are on one page, weakest first.
   For a starter-dependent rival that means the battles for one starter. */
const trPeople={};
TRN.areas.forEach((a,i)=>a.tr.forEach((t,j)=>{if(t.p)(trPeople[t.p]=trPeople[t.p]||[]).push({t,i,j})}));
const trEntries=(i,j)=>{const t=TRN.areas[i].tr[j];return t.p?trPeople[t.p].filter(e=>e.i===i&&(!t.if||e.t.if===t.if)):[{t,i,j}]};
/* battles with the very same teams (a later rematch copy) are shown once, naming both places */
function trBattles(entries,d){
  const by=new Map();
  entries.forEach(e=>{if(e.t.d[d]==null)return;const sig=e.t.d.join()+'|'+e.t.x;
    if(!by.has(sig))by.set(sig,{t:e.t,refs:[],team:trTeam(e.t,d)});by.get(sig).refs.push(e)});
  return [...by.values()].sort((x,y)=>trTop(x.team)-trTop(y.team)||x.refs[0].i-y.refs[0].i||x.refs[0].j-y.refs[0].j);
}

function trRender(){
  const words=$('tq').value.toLowerCase().split(/\s+/).filter(Boolean);
  let h='',opts='<option value="">Jump to area…</option>';
  TRN.areas.forEach((a,i)=>{
    const found=[];
    a.tr.forEach((t,j)=>{
      const id=t.d[trDiff];if(id==null)return;
      const team=trTeam(a.tr[j],trDiff);
      if(words.length){const hay=(a.name+' '+t.n+' '+team.map(monName).join(' ')).toLowerCase();if(!words.every(w=>hay.includes(w)))return}
      found.push({t,j,team});
    });
    if(!found.length)return;
    /* lowest to highest by the strongest Pokémon; on a tie leaders, bosses and rivals come after everyone else */
    const units=[],done=new Set();
    found.forEach(f=>{
      const who=f.t.p||'#'+f.j; if(done.has(who))return; done.add(who);
      const hits=found.filter(v=>(v.t.p||'#'+v.j)===who), start=(hits.find(v=>v.t.if===trStart)||hits[0]).t.if;
      const mine=hits.filter(v=>v.t.if===start);
      const first=trBattles(trEntries(i,mine[0].j),trDiff)[0];
      const link=first.refs.find(r=>mine.some(v=>v.j===r.j))||mine[0];
      const n=trBattles(trEntries(i,link.j),trDiff).length;
      /* a team that changes with your badges sorts by the one shown; its leader still closes the area */
      if(link.t.w){const now=trBattles(trAtBadge(trEntries(i,link.j)),trDiff)[0].team;
        units.push({t:link.t,j:link.j,top:!REL&&link.t.k==='gym'?Infinity:trTop(now),last:link.t.k?1:0,facts:[trFacts(now),link.t.when].filter(Boolean).join(' · ')});return}
      units.push({t:link.t,j:link.j,top:trTop(first.team),last:link.t.k?1:0,facts:[trFacts(first.team),n>1?n+' battles':'',link.t.when].filter(Boolean).join(' · ')});
    });
    const byTop=(x,y)=>(x.top>y.top)-(x.top<y.top);
    units.sort((x,y)=>REL?x.last-y.last||byTop(x,y):byTop(x,y)||x.last-y.last);
    const cards=units.map(({t,j,facts})=>`<a class="tc tr1${t.k?' k-'+t.k:''}" href="#tr/${i}/${j}">${trImg(t)}<span><b>${esc(t.n)}</b><small>${facts}</small></span></a>`).join('');
    opts+=`<option value="${i}">${a.no}. ${esc(a.name)}</option>`;
    h+=`<section id="t${i}"><h2 class="ah"><i>${a.no}</i>${esc(a.name)}</h2><div class="tgrid">${cards}</div></section>`;
  });
  trRoot.innerHTML=(h&&TRN.note?`<p class="tnote">${esc(TRN.note)}</p>`:'')+h||'<div class="empty">No trainers match that search.</div>';
  $('tjump').innerHTML=opts;
  if(TRN.diffs.length>1)$('tpick').innerHTML=trDiffPick(trDiff,()=>true);
  if(REL){let box=$('tlv');if(!box){box=document.createElement('span');box.id='tlv';box.className='fgrp';$('tjump').before(box)}box.innerHTML=trLvPick()}
  padHdr();
}

/* the one difficulty control, used on the list and on every trainer's page: crossed swords that drop
   down the choices. Wide screens also spell out "Difficulty". */
function trDiffPick(cur,has){
  return `<button type="button" class="fbtn dbtn" aria-haspopup="true" aria-expanded="false" aria-label="${TRN.diffLabel||'Difficulty'}: ${esc(trDiffName(cur))}">${SWORDS}<span class="bl">${TRN.diffLabel||'Difficulty'}</span></button><div class="dmenu" role="menu" hidden>${TRN.diffs.map(x=>`<button type="button" role="menuitemradio" data-diff="${x[1]}" aria-checked="${x[1]===cur}"${has(x[1])?'':' disabled'}>${esc(x[0])}</button>`).join('')}${LV?lvStepPick('trainer'):''}</div>`;
}
function trMon(m,k,t){
  const ty=monTypes(m),moves=m[2];
  const tag=BYKEY[m[0]].out?'div':'a',to=tag==='a'?` href="#dex/${m[0]}${monForm(m)?'/'+monForm(m):''}"`:'';
  return `<article class="pm"><${tag} class="ph"${to}><span class="ps" style="background:color-mix(in srgb,${TC[ty[0]]} 28%,var(--card))"><img alt="" width="60" height="60" src="${monImg(m)}"></span><span class="pi"><span class="pl"><b>${esc(monName(m))}</b><span>${trLvText(m)}</span></span><span class="ty2">${ty.map(x=>`<i style="background:${TC[x]}">${x}</i>`).join('')}</span></span></${tag}>
    ${trTable(m,k,t)}
    <div class="mg2">${moves.map(id=>{const v=MV[id];return `<button type="button" class="m2" data-m="${id}" style="border-left-color:${TC[v.t]}" title="${cap(v.t)}"><b>${esc(v.n)}</b><span>${v.p}</span>${K(v.k)}</button>`}).join('')}</div></article>`;
}
function trShow(i,j){
  trAt=[i,j];
  const a=TRN.areas[i],t=a.tr[j],all=trEntries(i,j);
  const has=x=>all.some(e=>e.t.d[x]!=null);
  const d=has(trDiff)?trDiff:TRN.diffs.find(x=>has(x[1]))[1];
  const pool=t.w?trAtBadge(all):all,battles=trBattles(pool,d),one=battles.length===1;
  const vars=t.if?trVariants(a,t):[];
  const who=vars.length<2?'':`<span class="dpick spick"><button type="button" class="sbtn" aria-haspopup="true" aria-expanded="false">If you chose ${esc(t.if)} <i aria-hidden="true">▾</i></button><span class="dmenu" role="menu" hidden>${vars.map(v=>`<button type="button" role="menuitemradio" data-start="${v.j}" aria-checked="${v.t.if===t.if}">${esc(v.t.if)}</button>`).join('')}</span></span>`;
  const badges=t.w?`<span class="dpick spick"><button type="button" class="sbtn" aria-haspopup="true" aria-expanded="false">${esc(pool[0].t.w)} <i aria-hidden="true">▾</i></button><span class="dmenu" role="menu" hidden>${trSteps(all).map(([b,w])=>`<button type="button" role="menuitemradio" data-badge="${b}" aria-checked="${b===pool[0].t.b}">${esc(w)}</button>`).join('')}</span></span>`:'';
  document.title=`${trName(t)} – ${a.name} – Pokémon ${HACKNAME}`;
  const pick=TRN.diffs.length<2?'':`<div class="dpick">${trDiffPick(d,has)}</div>`;
  const places=b=>{const n=[...new Set(b.refs.map(r=>TRN.areas[r.i].name))];return n.length>2?n.slice(0,-1).join(', ')+' and '+n[n.length-1]:n.join(' and ')};
  const sub=one?[places(battles[0]),trSub(battles[0].t,battles[0].team),trDiffName(d),t.when]:[battles.length+' battles',trDiffName(d),t.when];
  trPage.innerHTML=`<div class="tbar"><button class="dback" id="trback" type="button"><span>←</span> ${REL?'Back':'Back to Trainers'}</button>${trLvPick()}${pick}</div>
  <div class="hd tc${t.k?' k-'+t.k:''}">${trImg(t)}<span><h2>${esc(who?t.n:trName(t))}</h2>${who}${badges}<small>${esc(sub.filter(Boolean).join(' · '))}</small></span></div>
  ${battles.map((b,x)=>`${one?'':`<h3 class="bh"${b.refs.some(r=>r.i===i&&r.j===j)?' data-here':''}>Battle ${x+1}<small>${esc([places(b),b.t.x?'Double battle':''].filter(Boolean).join(' · '))}</small></h3>`}
  <div class="pmons">${b.team.map((m,k)=>trMon(m,k,b.t)).join('')}</div>`).join('')}`;
  $('trback').onclick=()=>{RT.go('#tr')};
}
/* opened from a later battle's card: start at that battle, just under the pinned bar */
function trFocus(){
  const h=trPage.querySelector('.bh[data-here]');
  if(!h||h===trPage.querySelector('.bh'))return;
  const bar=trPage.querySelector('.tbar');
  window.scrollBy({top:h.getBoundingClientRect().top-(parseFloat(getComputedStyle(bar).top)||0)-bar.offsetHeight-8,behavior:'instant'});
}
let trAt=[0,0];
function trMenu(pick){document.querySelectorAll('.dpick').forEach(p=>{const m=p.querySelector('.dmenu');if(!m)return;const open=p===pick&&m.hidden;m.hidden=!open;p.firstElementChild.setAttribute('aria-expanded',open)})}
/* switching difficulty or starter keeps you where you are */
document.addEventListener('click',e=>{
  const o=e.target.closest('.dbtn,.sbtn');if(o&&o.closest('.dpick'))return trMenu(o.parentNode);
  const s=e.target.closest('.dmenu [data-start]');
  const g=e.target.closest('[data-badge]');
  if(g){trBadge=+g.dataset.badge;try{localStorage.setItem('trBadge-'+RD.slug,trBadge)}catch(x){}if(REL)trKeep({badges:trBadge});trRender();return trShow(...trAt)}
  if(s){const j=+s.dataset.start;trStart=TRN.areas[trAt[0]].tr[j].if;try{localStorage.setItem('trStart-'+RD.slug,trStart)}catch(x){}trRender();return RT.go('#tr/'+trAt[0]+'/'+j,true)}
  const b=e.target.closest('.dmenu [data-diff]');
  if(b){const y=window.scrollY,onPage=!trPage.hidden;trMenu();trSetDiff(+b.dataset.diff);if(onPage)trShow(...trAt);window.scrollTo(0,y);return}
  const p=e.target.closest('.dmenu [data-step]');
  if(p){const y=window.scrollY,onPage=!trPage.hidden;trMenu();lvSet(lvMode,+p.dataset.step);trRender();if(onPage)trShow(...trAt);window.scrollTo(0,y);return}
  if(!e.target.closest('.dpick'))trMenu();
});
trPage.addEventListener('click',e=>{const m=e.target.closest('.m2');if(m)openMove(m.dataset.m)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')trMenu()});

if(REL){
  document.addEventListener('change',e=>{const i=e.target.closest('.toplv input');if(!i)return;
    const y=window.scrollY,onPage=!trPage.hidden;trLvl=trClamp(parseInt(i.value,10)||trLvl);trKeep({l:trLvl});trRender();if(onPage)trShow(...trAt);window.scrollTo(0,y)});
  addEventListener('rd-wild',e=>{const v=e.detail;if(v.l)trLvl=v.l;if(v.badges!=null)trBadge=v.badges;if(v.diff!=null)trDiff=v.diff;trRender();if(!trPage.hidden)trShow(...trAt)});
}
function trSetDiff(d){trDiff=d;if(REL)dispatchEvent(new CustomEvent('rd-trainer',{detail:{diff:d}}));if(LV)lvSet(d,lvStep);else try{localStorage.setItem('trDiff-'+RD.slug,trDiffName(d))}catch(e){}trRender()}
$('tq').addEventListener('input',()=>{trRender();window.scrollTo(0,0)});
$('tjump').onchange=e=>{const el=document.getElementById('t'+e.target.value);e.target.value='';if(el){padHdr();el.scrollIntoView()}};
