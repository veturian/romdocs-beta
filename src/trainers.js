/* ===================== Trainers tab ===================== */
/* TRN (hacks/<slug>/data/trainers.json): areas in play order, one team per difficulty.
   A mon is [dex key, level, move ids, item, ability, nature, EVs, form]; anything unset is left off. */
const trRoot=document.getElementById('trlist'),trPage=document.getElementById('trentry');
Object.assign(MV,Object.fromEntries(Object.entries(TRN.mv||{}).map(([k,v])=>[k,Object.assign({a:'—',pp:'—',d:'',x:''},v)])));
let trDiff=TRN.def;
try{const s=localStorage.getItem('trDiff'),f=TRN.diffs.find(d=>d[0]===s);if(f)trDiff=f[1]}catch(e){}
const trDiffName=d=>(TRN.diffs.find(x=>x[1]===d)||[''])[0];
const trSlug=TRN.areas.map(a=>slugify(a.name));
const monForm=m=>m[7]||0;
const monName=m=>{const c=BYKEY[m[0]],f=monForm(m);return f&&FORMS[m[0]]?`${c.n} (${FORMS[m[0]][f][0]})`:c.n};
const monImg=m=>U((FORMS[m[0]]?FORMS[m[0]][monForm(m)][1]:SPR[m[0]])[0]);
const monTypes=m=>{const c=BYKEY[m[0]],f=monForm(m),alt=(FALT[m[0]]||[])[f];return [...new Set((alt&&alt.t)||(FTYPES[m[0]]&&FTYPES[m[0]][f])||c.t)]};
const monCount=n=>n+' Pokémon';
const trSub=(t,team)=>[t.v?BYKEY[t.v].n+' team':'',monCount(team.length),t.x?'Double battle':''].filter(Boolean).join(' · ');

function trRender(){
  const words=$('tq').value.toLowerCase().split(/\s+/).filter(Boolean);
  let h='',n=0,opts='<option value="">Jump to area…</option>';
  TRN.areas.forEach((a,i)=>{
    let cards='';
    a.tr.forEach((t,j)=>{
      const id=t.d[trDiff];if(id==null)return;
      const team=TRN.teams[id];
      if(words.length){const hay=(a.name+' '+t.n+' '+team.map(monName).join(' ')).toLowerCase();if(!words.every(w=>hay.includes(w)))return}
      n++;
      cards+=`<a class="tc${t.b?' boss':''}" href="#tr/${i}/${j}"><div class="trn"><b>${esc(t.n)}</b><small>${esc(trSub(t,team))}</small></div><div class="tiles">${team.map(m=>`<div class="tile"><img loading="lazy" alt="" width="56" height="56" src="${monImg(m)}"><b>${esc(monName(m))}</b><small>Lv ${m[1]}</small></div>`).join('')}</div></a>`;
    });
    if(!cards)return;
    opts+=`<option value="${i}">${a.no}. ${esc(a.name)}</option>`;
    h+=`<section id="t${i}"><h2 class="ah"><i>${a.no}</i>${esc(a.name)}</h2><div class="tgrid">${cards}</div></section>`;
  });
  trRoot.innerHTML=h||'<div class="empty">No trainers match that search.</div>';
  $('tjump').innerHTML=opts;
  const g=$('fgo');if(g&&pmode==='tr')g.textContent=n?`Show ${n} trainers`:'No matches';
  padHdr();
}

function trShow(i,j){
  const a=TRN.areas[i],t=a.tr[j];
  const d=t.d[trDiff]!=null?trDiff:TRN.diffs.find(x=>t.d[x[1]]!=null)[1];
  const team=TRN.teams[t.d[d]];
  document.title=`${t.n} – ${a.name} – Pokémon ${HACKNAME}`;
  trPage.innerHTML=`<button class="dback" id="trback" type="button"><span>←</span> Back to Trainers</button>
  <div class="hd"><h2>${esc(t.n)}</h2><small>${esc(a.name)} · ${esc(trSub(t,team))} · ${esc(trDiffName(d))}</small></div>
  <div class="pmons">${team.map((m,k)=>{
    const ty=monTypes(m),[,lvl,moves,item,abil,nat,evs]=m;
    const line1=[abil?esc(abil):'',item?`<b>${esc(item)}</b>`:''].filter(Boolean).join(' · ');
    const lead=k===0?'1st lead':(k===1&&t.x?'2nd lead':'');
    const line2=[nat?esc(nat):'',evs?evs.map((v,x)=>v?v+' '+EVA[x]:'').filter(Boolean).join(' / '):'',lead].filter(Boolean).join(' · ');
    return `<article class="pm"><a class="ph" href="#dex/${m[0]}${monForm(m)?'/'+monForm(m):''}"><span class="ps" style="background:color-mix(in srgb,${TC[ty[0]]} 28%,var(--card))"><img alt="" width="60" height="60" src="${monImg(m)}"></span><span class="pi"><span class="pl"><b>${esc(monName(m))}</b><span>Lv ${lvl}</span></span><span class="ty2">${ty.map(x=>`<i style="background:${TC[x]}">${x}</i>`).join('')}</span>${line1?`<span class="abl">${line1}</span>`:''}${line2?`<span class="ev">${line2}</span>`:''}</span></a>
    <div class="mg2">${moves.map(id=>{const v=MV[id];return `<button type="button" class="m2" data-m="${id}" style="border-left-color:${TC[v.t]}" title="${cap(v.t)}"><b>${esc(v.n)}</b><span>${v.p}</span>${K(v.k)}</button>`}).join('')}</div></article>`}).join('')}</div>`;
  $('trback').onclick=()=>{RT.go('#tr')};
}
trPage.addEventListener('click',e=>{const b=e.target.closest('.m2');if(b)openMove(b.dataset.m)});

function buildTPanel(){
  $('fpanel').innerHTML=`<div class="fsec"><h4>Difficulty</h4><div class="seg3" role="group" aria-label="Difficulty">${TRN.diffs.map(x=>`<button type="button" data-diff="${x[1]}" aria-pressed="${x[1]===trDiff}">${esc(x[0])}</button>`).join('')}</div></div><div class="ffoot"><button type="button" class="fgo" id="fgo"></button></div>`;
}
function trSetDiff(d){trDiff=d;try{localStorage.setItem('trDiff',trDiffName(d))}catch(e){}buildTPanel();trRender()}
$('tbtn').onclick=()=>{if(!$('fpanel').hidden&&pmode==='tr')return closePanel();pmode='tr';openPanel()};
$('tq').addEventListener('input',()=>{trRender();window.scrollTo(0,0)});
$('tjump').onchange=e=>{const el=document.getElementById('t'+e.target.value);e.target.value='';if(el){padHdr();el.scrollIntoView()}};
