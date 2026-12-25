/* ===================== Trainers tab ===================== */
/* TRN (hacks/<slug>/data/trainers.json): areas in play order, one team per difficulty.
   A mon is [dex key, level, move ids, item, ability, nature, EVs, form, IVs].
   A trainer is {n:name, k:card colour, x:double, d:[team per difficulty], img, if:starter you chose, o:rival fight}. */
const trRoot=document.getElementById('trlist'),trPage=document.getElementById('trentry');
Object.assign(MV,Object.fromEntries(Object.entries(TRN.mv||{}).map(([k,v])=>[k,Object.assign({a:'—',pp:'—',d:'',x:''},v)])));
let trDiff=TRN.def;
try{const s=localStorage.getItem('trDiff-'+RD.slug),f=TRN.diffs.find(d=>d[0]===s);if(f)trDiff=f[1]}catch(e){}
/* a hack with one difficulty shows no difficulty control or label */
const trDiffName=d=>TRN.diffs.length>1?(TRN.diffs.find(x=>x[1]===d)||[''])[0]:'';
if(TRN.diffs.length<2){$('trCtl').classList.add('nofilter');$('tbtn').parentNode.hidden=true}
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
const trSlug=TRN.areas.map(a=>slugify(a.name));
const monForm=m=>m[7]||0;
const monName=m=>{const c=BYKEY[m[0]],f=monForm(m);return f&&FORMS[m[0]]?`${c.n} (${FORMS[m[0]][f][0]})`:c.n};
const monImg=m=>U((FORMS[m[0]]?FORMS[m[0]][monForm(m)][1]:SPR[m[0]])[0]);
const monTypes=m=>{const c=BYKEY[m[0]],f=monForm(m),alt=(FALT[m[0]]||[])[f];return [...new Set((alt&&alt.t)||(FTYPES[m[0]]&&FTYPES[m[0]][f])||c.t)]};
const monCount=n=>n+' Pokémon';
const trSub=(t,team)=>[monCount(team.length),t.x?'Double battle':''].filter(Boolean).join(' · ');
const trImg=t=>!t.img?'':`<img class="tpic" loading="lazy" alt="" width="64" height="64" src="${RD.site}sprites/${t.img}.png">`;
const trRange=team=>{const l=team.map(m=>m[1]),a=Math.min(...l),b=Math.max(...l);return 'Lv '+(a===b?a:a+'–'+b)};
const trName=t=>t.n+(t.if?' – if you chose '+t.if:'');
const trFacts=team=>`${trRange(team)} · ${monCount(team.length)}`;

function trRender(){
  const words=$('tq').value.toLowerCase().split(/\s+/).filter(Boolean);
  let h='',n=0,opts='<option value="">Jump to area…</option>';
  TRN.areas.forEach((a,i)=>{
    const found=[];
    a.tr.forEach((t,j)=>{
      const id=t.d[trDiff];if(id==null)return;
      const team=TRN.teams[id];
      if(words.length){const hay=(a.name+' '+t.n+' '+team.map(monName).join(' ')).toLowerCase();if(!words.every(w=>hay.includes(w)))return}
      found.push({t,j,team});
    });
    if(!found.length)return;
    let cards='';
    for(let x=0;x<found.length;x++){
      const {t,j,team}=found[x],k=t.k?' k-'+t.k:'';
      if(t.if){ /* one card per rival fight, a row for each starter */
        let rows='';
        for(;x<found.length&&found[x].t.if&&found[x].t.o===t.o;x++){const f=found[x];
          rows+=`<a class="rvrow" href="#tr/${i}/${f.j}"><b>If you chose ${esc(f.t.if)}</b><small>${trFacts(f.team)}</small></a>`}
        x--;n++;
        cards+=`<div class="tc rv${k}"><div class="rvhead">${trImg(t)}<b>${esc(t.n)}</b></div>${rows}</div>`;
      }else{n++;
        cards+=`<a class="tc tr1${k}" href="#tr/${i}/${j}">${trImg(t)}<span><b>${esc(t.n)}</b><small>${trFacts(team)}</small></span></a>`;
      }
    }
    opts+=`<option value="${i}">${a.no}. ${esc(a.name)}</option>`;
    h+=`<section id="t${i}"><h2 class="ah"><i>${a.no}</i>${esc(a.name)}</h2><div class="tgrid">${cards}</div></section>`;
  });
  trRoot.innerHTML=h||'<div class="empty">No trainers match that search.</div>';
  $('tjump').innerHTML=opts;
  const g=$('fgo');if(g&&pmode==='tr')g.textContent=n?`Show ${n} trainers`:'No matches';
  padHdr();
}

function trShow(i,j){
  trAt=[i,j];
  const a=TRN.areas[i],t=a.tr[j];
  const d=t.d[trDiff]!=null?trDiff:TRN.diffs.find(x=>t.d[x[1]]!=null)[1];
  const team=TRN.teams[t.d[d]];
  document.title=`${trName(t)} – ${a.name} – Pokémon ${HACKNAME}`;
  const pick=TRN.diffs.length<2?'':`<div class="dpick"><button type="button" class="dbtn" aria-haspopup="true" aria-expanded="false" aria-label="Difficulty: ${esc(trDiffName(d))}">${SWORDS}</button><div class="dmenu" role="menu" hidden>${TRN.diffs.map(x=>`<button type="button" role="menuitemradio" data-diff="${x[1]}" aria-checked="${x[1]===d}"${t.d[x[1]]==null?' disabled':''}>${esc(x[0])}</button>`).join('')}</div></div>`;
  trPage.innerHTML=`<div class="tbar"><button class="dback" id="trback" type="button"><span>←</span> Back to Trainers</button>${pick}</div>
  <div class="hd tc${t.k?' k-'+t.k:''}">${trImg(t)}<span><h2>${esc(trName(t))}</h2><small>${esc(a.name)} · ${esc([trSub(t,team),trDiffName(d)].filter(Boolean).join(' · '))}</small></span></div>
  <div class="pmons">${team.map((m,k)=>{
    const ty=monTypes(m),[,lvl,moves]=m;
    return `<article class="pm"><a class="ph" href="#dex/${m[0]}${monForm(m)?'/'+monForm(m):''}"><span class="ps" style="background:color-mix(in srgb,${TC[ty[0]]} 28%,var(--card))"><img alt="" width="60" height="60" src="${monImg(m)}"></span><span class="pi"><span class="pl"><b>${esc(monName(m))}</b><span>Lv ${lvl}</span></span><span class="ty2">${ty.map(x=>`<i style="background:${TC[x]}">${x}</i>`).join('')}</span></span></a>
    ${trTable(m,k,t)}
    <div class="mg2">${moves.map(id=>{const v=MV[id];return `<button type="button" class="m2" data-m="${id}" style="border-left-color:${TC[v.t]}" title="${cap(v.t)}"><b>${esc(v.n)}</b><span>${v.p}</span>${K(v.k)}</button>`}).join('')}</div></article>`}).join('')}</div>`;
  $('trback').onclick=()=>{RT.go('#tr')};
}
let trAt=[0,0];
const SWORDS='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.500 18 3h3v3l-3.5 3.500M5 14l4 4M7 17l-3 3M3 19l2 2"/></svg>';
function trMenu(open){const m=trPage.querySelector('.dmenu');if(!m)return;m.hidden=!open;trPage.querySelector('.dbtn').setAttribute('aria-expanded',open)}
/* switching difficulty on a trainer's page keeps you on that page, at the same spot */
trPage.addEventListener('click',e=>{
  const m=e.target.closest('.m2');if(m)return openMove(m.dataset.m);
  if(e.target.closest('.dbtn'))return trMenu(trPage.querySelector('.dmenu').hidden);
  const b=e.target.closest('.dmenu [data-diff]');if(!b)return;
  const y=window.scrollY;trSetDiff(+b.dataset.diff);trShow(...trAt);window.scrollTo(0,y);
});
document.addEventListener('click',e=>{if(!e.target.closest('.dpick'))trMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')trMenu(false)});

function buildTPanel(){
  $('fpanel').innerHTML=`<div class="fsec"><h4>Difficulty</h4><div class="seg3" role="group" aria-label="Difficulty">${TRN.diffs.map(x=>`<button type="button" data-diff="${x[1]}" aria-pressed="${x[1]===trDiff}">${esc(x[0])}</button>`).join('')}</div></div><div class="ffoot"><button type="button" class="fgo" id="fgo"></button></div>`;
}
function trSetDiff(d){trDiff=d;try{localStorage.setItem('trDiff-'+RD.slug,trDiffName(d))}catch(e){}buildTPanel();trRender()}
$('tbtn').onclick=()=>{if(!$('fpanel').hidden&&pmode==='tr')return closePanel();pmode='tr';openPanel()};
$('tq').addEventListener('input',()=>{trRender();window.scrollTo(0,0)});
$('tjump').onchange=e=>{const el=document.getElementById('t'+e.target.value);e.target.value='';if(el){padHdr();el.scrollIntoView()}};
