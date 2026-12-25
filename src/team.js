/* ===================== Team builder ===================== */
/* Six Pokémon built from this hack's own Dex, moves, abilities, held items and type chart
   (hacks/<slug>/data/types.json, read from the game). The team is kept in the browser, per hack. */
const tmRoot=document.getElementById('teamview');
const STAT=EVA, TYPELIST=Object.keys(TY);
const NATS={Hardy:[],Lonely:[1,2],Brave:[1,5],Adamant:[1,3],Naughty:[1,4],Bold:[2,1],Docile:[],Relaxed:[2,5],Impish:[2,3],Lax:[2,4],
  Timid:[5,1],Hasty:[5,2],Serious:[],Jolly:[5,3],Naive:[5,4],Modest:[3,1],Mild:[3,2],Quiet:[3,5],Bashful:[],Rash:[3,4],
  Calm:[4,1],Gentle:[4,2],Sassy:[4,5],Careful:[4,3],Quirky:[]};
const HELD=ITEMS.filter(o=>o.c>=6&&o.c<=8).sort((a,b)=>a.n.localeCompare(b.n));
const TMKEY='team-'+RD.slug;
let TM={level:50,vs:'',mons:[null,null,null,null,null,null]};
try{const s=JSON.parse(localStorage.getItem(TMKEY));if(s&&s.mons&&s.mons.length===6){TM=s;TM.mons=s.mons.map(m=>m&&BYKEY[m.k]?Object.assign(m,{moves:m.moves.map(id=>MV[id]?id:'')}):null)}}catch(e){}
const tmSave=()=>{try{localStorage.setItem(TMKEY,JSON.stringify(TM))}catch(e){}};
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,Math.floor(+v)||0));

/* ---------- facts about one Pokémon ---------- */
const tmForm=m=>{const c=BYKEY[m.k],alt=FALT[m.k]&&FALT[m.k][m.f||0];return alt?Object.assign({},c,alt):c};
const tmName=m=>{const c=BYKEY[m.k],f=m.f||0;return f&&FORMS[m.k]?`${c.n} (${FORMS[m.k][f][0]})`:c.n};
const tmImg=m=>U((FORMS[m.k]?FORMS[m.k][m.f||0][1]:SPR[m.k])[0]);
const tmTypes=m=>[...new Set((FALT[m.k]&&FALT[m.k][m.f||0]&&FALT[m.k][m.f||0].t)||(FTYPES[m.k]&&FTYPES[m.k][m.f||0])||BYKEY[m.k].t)];
const tag=t=>`<i class="tmty" style="background:${TC[t]}">${t}</i>`;
function statAt(base,iv,ev,level,i,nature,key){
  const core=Math.floor((2*base+iv+Math.floor(ev/4))*level/100);
  if(i===0)return key==='shedinja'?1:core+level+10;
  const n=NATS[nature]||[];
  return Math.floor((core+5)*(n[0]===i?11:n[1]===i?9:10)/10);
}
const tmStats=(m,level)=>tmForm(m).s.map((b,i)=>statAt(b,m.iv[i],m.ev[i],level,i,m.nat,m.k));

/* every move it can legitimately have: its own lists, plus level-up and egg moves from earlier stages */
function learnable(m){
  const f=tmForm(m),lists=[['Level up',f.lv.map(r=>r[1])],['TM & HM',f.tm.map(r=>r[1])],['Tutor',f.tu],['Egg',[...f.eggm]]];
  /* a Mega has its base form's moves; anything else keeps egg and level-up moves from earlier stages */
  let k=m.k;
  if(MPAR[k]){k=MPAR[k].a;const p=BYKEY[k];lists[0][1]=[...lists[0][1],...p.lv.map(r=>r[1])];lists[1][1]=[...lists[1][1],...p.tm.map(r=>r[1])];lists[2][1]=[...lists[2][1],...p.tu];lists[3][1].push(...p.eggm)}
  const earlier=[];
  for(let n=0;n<4&&PAR[k];n++){k=PAR[k][0].a;const p=BYKEY[k];earlier.push(...p.lv.map(r=>r[1]),...p.eggm,...p.tu)}
  lists.push(['From earlier stages',earlier]);
  const seen=new Set();
  return lists.map(([label,ids])=>[label,ids.filter(id=>MV[id]&&!seen.has(id)&&seen.add(id))])
    .map(([label,ids])=>[label,ids.sort((a,b)=>MV[a].n.localeCompare(MV[b].n))]).filter(l=>l[1].length);
}

/* ---------- type maths, using the game's chart ---------- */
const IMMUNE={Levitate:['ground'],'Flash Fire':['fire'],'Water Absorb':['water'],'Storm Drain':['water'],'Dry Skin':['water'],
  'Volt Absorb':['electric'],'Motor Drive':['electric'],'Lightning Rod':['electric'],'Sap Sipper':['grass'],'Earth Eater':['ground'],'Well-Baked Body':['fire']};
const HALF={'Thick Fat':['fire','ice'],Heatproof:['fire'],'Water Bubble':['fire'],'Purifying Salt':['ghost']};
function eff(atk,types,ability){
  let x=types.reduce((v,d)=>v*(TY[atk]&&TY[atk][d]!==undefined?TY[atk][d]:1),1);
  if((IMMUNE[ability]||[]).includes(atk))return 0;
  if((HALF[ability]||[]).includes(atk))x/=2;
  if(ability==='Fluffy'&&atk==='fire')x*=2;
  if(ability==='Wonder Guard'&&x<=1)return 0;
  return x;
}
/* attacks whose damage follows the type chart (not fixed-damage, counter or one-hit moves) */
const COUNTERS=new Set(['Counter','Mirror Coat','Metal Burst','Bide','Endeavor','Final Gambit','Hidden Power']);
const hits=id=>{const v=MV[id];return !!v&&v.k!=='o'&&!/fixed|level|HP|OHKO/.test(v.p)&&!COUNTERS.has(v.n)};
const best=(ids,types,ability)=>ids.filter(hits).reduce((b,id)=>{const x=eff(MV[id].t,types,ability);return !b||x>b.x?{x,id}:b},null);
const times=x=>x===.25?'¼':x===.5?'½':String(x);
const mine=()=>TM.mons.map((m,i)=>({m,i})).filter(e=>e.m);

/* ---------- pages ---------- */
const tmNav=v=>`<div class="tmnav" role="tablist">${[['','Team'],['checks','Checks']].concat(TRN?[['vs','Matchup']]:[]).map(([k,n])=>`<a role="tab" aria-selected="${v===k}" href="#team${k?'/'+k:''}">${n}</a>`).join('')}</div>`;
const none='<div class="empty">Add a Pokémon to your team first.</div>';

function tmList(){
  const cards=TM.mons.map((m,i)=>m?`<a class="tmc" href="#team/s${i}"><img alt="" width="56" height="56" src="${tmImg(m)}"><span><b>${esc(tmName(m))}</b><span class="tmts">${tmTypes(m).map(tag).join('')}</span><small>${m.moves.filter(Boolean).map(id=>esc(MV[id].n)).join(' · ')||'No moves yet'}</small></span></a>`
    :`<a class="tmc tmadd" href="#team/p${i}">+ Add Pokémon</a>`).join('');
  return tmNav('')+`<div class="tmgrid">${cards}</div>${mine().length?'<button type="button" class="tmbtn" data-clear>Clear team</button>':''}`;
}
const back=(h,label)=>`<div class="tbar"><a class="dback" href="${h}"><span>←</span> ${label}</a></div>`;

function tmPick(i){
  return back('#team','Back to team')+`<input id="tmq" type="search" placeholder="Search by name or type…" autocomplete="off" aria-label="Search Pokémon"><div class="tmpick" id="tmresults"></div>`;
}
function tmResults(){
  const words=$('tmq').value.toLowerCase().split(/\s+/).filter(Boolean);
  const list=DX.filter(c=>{const h=(c.n+' '+c.t.join(' ')).toLowerCase();return words.every(w=>h.includes(w))});
  $('tmresults').innerHTML=list.map(c=>`<button type="button" data-add="${c.k}"><img loading="lazy" alt="" width="48" height="48" src="${U(SPR[c.k][0])}"><b>${esc(c.n)}</b><span class="tmts">${[...new Set(c.t)].map(tag).join('')}</span></button>`).join('')||'<div class="empty">No Pokémon match.</div>';
}

const opt=(v,label,sel)=>`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(label)}</option>`;
function tmEdit(i){
  const m=TM.mons[i];if(!m)return tmPick(i);
  const f=tmForm(m),lists=learnable(m),abil=[...new Set(f.ab.map(a=>a[0]))],info=f.ab.find(a=>a[0]===m.ab);
  const moveSel=s=>{const cur=m.moves[s]||'',v=MV[cur];
    return `<div class="tmmove"${v?` style="border-left-color:${TC[v.t]}"`:''}><select data-move="${s}" aria-label="Move ${s+1}">${opt('','Move '+(s+1),cur)}${lists.map(([l,ids])=>`<optgroup label="${l}">${ids.map(id=>opt(id,MV[id].n,cur)).join('')}</optgroup>`).join('')}</select>${v?`<button type="button" class="tminfo" data-m="${cur}" aria-label="About ${esc(v.n)}"><span>${tag(v.t)}<b>${v.p}</b></span>${K(v.k)}</button>`:'<span class="tminfo"></span>'}</div>`};
  return back('#team','Back to team')+`
  <div class="hd tc"><img class="tpic" alt="" width="64" height="64" src="${tmImg(m)}"><span><h2>${esc(tmName(m))}</h2><span class="tmts">${tmTypes(m).map(tag).join('')}</span></span></div>
  <div class="tmrow"><a class="tmbtn" href="#team/p${i}">Change</a><button type="button" class="tmbtn" data-remove>Remove</button></div>
  <section class="tmbox">
    ${FORMS[m.k]&&FALT[m.k]?`<label>Form<select data-f="f">${FORMS[m.k].map((x,n)=>opt(String(n),x[0],String(m.f||0))).join('')}</select></label>`:''}
    <label>Ability<select data-f="ab">${abil.map(a=>opt(a,a,m.ab)).join('')}</select></label>
    <label>Nature<select data-f="nat">${Object.keys(NATS).map(n=>opt(n,NATS[n].length?`${n} (+${STAT[NATS[n][0]]} −${STAT[NATS[n][1]]})`:n,m.nat)).join('')}</select></label>
    <label>Held item<select data-f="item">${opt('','None',m.item)}${[6,7,8].map(c=>{const l=HELD.filter(o=>o.c===c);return l.length?`<optgroup label="${ITCATS[c]}">${l.map(o=>opt(o.k,o.n,m.item)).join('')}</optgroup>`:''}).join('')}</select></label>
    ${info?`<p class="tmnote">${esc(info[1])}</p>`:''}${m.item&&HELD.find(o=>o.k===m.item)?`<p class="tmnote">${esc(HELD.find(o=>o.k===m.item).d)}</p>`:''}
  </section>
  <section class="tmbox"><h3>Moves</h3>${[0,1,2,3].map(moveSel).join('')}</section>
  <section class="tmbox"><h3>Stats</h3>
    <label class="tmlv">Team level<input type="number" inputmode="numeric" min="1" max="100" value="${TM.level}" data-level></label>
    <table class="tmstats"><thead><tr><th>Stat</th><th>Base</th><th>IV</th><th>EV</th><th>Total</th></tr></thead><tbody>
    ${STAT.map((s,x)=>`<tr><th>${s}</th><td>${f.s[x]}</td><td><input type="number" inputmode="numeric" min="0" max="31" value="${m.iv[x]}" data-iv="${x}" aria-label="${s} IV"></td><td><input type="number" inputmode="numeric" min="0" max="252" step="4" value="${m.ev[x]}" data-ev="${x}" aria-label="${s} EV"></td><td class="tmtot" data-tot="${x}"></td></tr>`).join('')}
    </tbody></table>
    <p class="tmnote" id="tmev"></p>
  </section>`;
}
/* numbers update in place so typing is never interrupted */
function tmTotals(i){
  const m=TM.mons[i];if(!m||!$('tmev'))return;
  const s=tmStats(m,TM.level),n=NATS[m.nat]||[];
  s.forEach((v,x)=>{const td=tmRoot.querySelector(`[data-tot="${x}"]`);td.textContent=v;td.dataset.n=n[0]===x?'up':n[1]===x?'down':''});
  $('tmev').textContent=`EVs used: ${m.ev.reduce((a,b)=>a+b,0)} of 510. Totals don't include held items or abilities.`;
}

function tmChecks(){
  if(!mine().length)return tmNav('checks')+none;
  const rows=TYPELIST.map(t=>{const v=mine().map(e=>eff(t,tmTypes(e.m),e.m.ab));return {t,weak:v.filter(x=>x>1).length,res:v.filter(x=>x<1).length}})
    .sort((a,b)=>(b.weak-b.res)-(a.weak-a.res)||b.weak-a.weak);
  const n=(v,cls)=>v?`<b class="${cls}">${v}</b>`:'<span>–</span>';
  const cover=TYPELIST.map(d=>({d,by:mine().filter(e=>e.m.moves.some(id=>hits(id)&&eff(MV[id].t,[d])>1))}));
  const gaps=cover.filter(c=>!c.by.length);
  return tmNav('checks')+`
  <section class="tmbox"><h3>Weaknesses and resists</h3>
    <div class="tmdef">${[rows.slice(0,Math.ceil(rows.length/2)),rows.slice(Math.ceil(rows.length/2))].map(half=>`<table><thead><tr><th>Type</th><th>Weak</th><th>Res</th></tr></thead><tbody>
    ${half.map(r=>`<tr${r.weak>=3&&r.weak>r.res?' class="warn"':''}><td>${tag(r.t)}</td><td>${n(r.weak,'bad')}</td><td>${n(r.res,'good')}</td></tr>`).join('')}
    </tbody></table>`).join('')}</div><p class="tmnote">How many of your team take more or less damage. Abilities that block or soften a type are counted.</p></section>
  <section class="tmbox"><h3>Move coverage</h3>
    <p class="tmnote">Super effective against</p><div class="tmts wrap">${cover.filter(c=>c.by.length).map(c=>`<span class="tmcov">${tag(c.d)}<small>${c.by.length}</small></span>`).join('')||'<span class="tmnote">Nothing yet. Add some moves.</span>'}</div>
    ${gaps.length?`<p class="tmnote">No super effective move against</p><div class="tmts wrap">${gaps.map(c=>tag(c.d)).join('')}</div>`:''}
    <p class="tmnote">The small number is how many of your team have such a move. Hidden Power and fixed-damage moves aren't counted.</p></section>`;
}

/* every leader, boss, Elite Four member and rival fight, in play order */
const bosses=()=>TRN.areas.flatMap((a,i)=>a.tr.map((t,j)=>({a,t,i,j,key:i+'/'+j})).filter(e=>e.t.k&&e.t.d[trDiff]!=null));
function foeStats(x){const [k,level,,,,nat,evs,form,ivs]=x;if(!ivs||!nat)return null;
  const s=tmForm({k,f:form||0}).s;return s.map((b,n)=>statAt(b,ivs[n],evs?evs[n]:0,level,n,nat,k))}
function tmVs(){
  const all=bosses(),sel=all.find(e=>e.key===TM.vs);
  const areas=[...new Set(all.map(e=>e.i))];
  const pick=`<div class="tmvsbar"><select data-vs aria-label="Opponent">${opt('','Choose an opponent…',TM.vs)}${areas.map(i=>{const seen={};return `<optgroup label="${esc(TRN.areas[i].name)}">${all.filter(e=>e.i===i).map(e=>{const n=trName(e.t);seen[n]=(seen[n]||0)+1;return opt(e.key,seen[n]>1?`${n} (${seen[n]})`:n,TM.vs)}).join('')}</optgroup>`}).join('')}</select><label class="tmlv">Lv<input type="number" inputmode="numeric" min="1" max="100" value="${TM.level}" data-level aria-label="Your team level"></label>${TRN.diffs.length>1?`<div class="dpick">${trDiffPick(trDiff,()=>true)}</div>`:''}</div>`;
  if(!mine().length)return tmNav('vs')+pick+none;
  if(!sel)return tmNav('vs')+pick+'<div class="empty">Pick a leader, boss or rival to see how your team lines up.</div>';
  const t=sel.t;
  const foes=TRN.teams[t.d[trDiff]].map(x=>{
    const types=monTypes(x),ab=x[4],fs=foeStats(x);
    const rows=mine().map(({m})=>{const give=best(m.moves.filter(Boolean),types,ab),take=best(x[2],tmTypes(m),m.ab),spe=tmStats(m,TM.level)[5];
      return {m,give,take,faster:fs?Math.sign(spe-fs[5]):null}})
      .sort((a,b)=>(b.give?b.give.x:-1)-(a.give?a.give.x:-1)||(a.take?a.take.x:0)-(b.take?b.take.x:0)||(b.faster||0)-(a.faster||0));
    const cell=(r,good)=>r?`<b class="${r.x===1?'':(r.x>1)===good?'good':'bad'}">×${times(r.x)}</b><small>${esc(MV[r.id].n)}</small>`:'<b>–</b>';
    return `<section class="tmbox tmfoe"><h3><img alt="" width="48" height="48" src="${monImg(x)}"><span>${esc(monName(x))}<small>Lv ${x[1]}${ab?' · '+esc(ab):''}${fs?' · Speed '+fs[5]:''}</small></span><span class="tmts">${types.map(tag).join('')}</span></h3>
    <table class="tmvs"><thead><tr><th>Yours</th><th>You hit</th><th>It hits</th><th>Speed</th></tr></thead><tbody>
    ${rows.map(r=>`<tr><td>${esc(tmName(r.m))}</td><td>${cell(r.give,true)}</td><td>${cell(r.take,false)}</td><td>${r.faster==null?'–':r.faster>0?'Faster':r.faster<0?'Slower':'Tie'}</td></tr>`).join('')}
    </tbody></table></section>`}).join('');
  return tmNav('vs')+pick+`<div class="tmfoes">${foes}</div><p class="tmnote">Best type matchup from each side's moves, not a damage figure. Your team is counted at Lv ${TM.level}. Speed ignores items, abilities and boosts.</p>`;
}

let tmView='';
function tmShow(v){
  tmView=v||'';
  const edit=/^([sp])([0-5])$/.exec(tmView);
  tmRoot.innerHTML=edit?(edit[1]==='s'?tmEdit(+edit[2]):tmPick(+edit[2])):tmView==='checks'?tmChecks():tmView==='vs'&&TRN?tmVs():tmList();
  if($('tmq'))tmResults();
  if(edit&&edit[1]==='s')tmTotals(+edit[2]);
}
const slot=()=>+tmView.slice(1);
tmRoot.addEventListener('input',e=>{
  const t=e.target;if(t.id==='tmq')return tmResults();
  const m=TM.mons[slot()];
  if(t.dataset.level!==undefined){if(t.value==='')return;TM.level=clamp(t.value,1,100)}
  else if(t.dataset.iv!==undefined)m.iv[+t.dataset.iv]=clamp(t.value,0,31);
  else if(t.dataset.ev!==undefined){const x=+t.dataset.ev,others=m.ev.reduce((a,v,n)=>a+(n===x?0:v),0);m.ev[x]=Math.min(clamp(t.value,0,252),510-others);if(+t.value>m.ev[x])t.value=m.ev[x]}
  else return;
  tmSave();tmTotals(slot());
});
tmRoot.addEventListener('change',e=>{
  const t=e.target,d=t.dataset,m=TM.mons[slot()];
  if(d.vs!==undefined){TM.vs=t.value;tmSave();return tmShow('vs')}
  if(d.level!==undefined){t.value=TM.level;if(tmView==='vs')tmShow('vs');return}
  if(d.iv!==undefined){t.value=m.iv[+d.iv];return}
  if(d.ev!==undefined){t.value=m.ev[+d.ev];return}
  if(d.move!==undefined){const s=+d.move;m.moves=m.moves.map((id,n)=>n!==s&&id===t.value?'':id);m.moves[s]=t.value}
  else if(d.f==='f'){m.f=+t.value;const f=tmForm(m);m.ab=(f.ab[0]||[''])[0];const ok=new Set(learnable(m).flatMap(l=>l[1]));m.moves=m.moves.map(id=>ok.has(id)?id:'')}
  else if(d.f)m[d.f]=t.value;
  else return;
  tmSave();const y=window.scrollY;tmShow(tmView);window.scrollTo(0,y);
});
tmRoot.addEventListener('click',e=>{
  const info=e.target.closest('button[data-m]');if(info)return openMove(info.dataset.m);
  const add=e.target.closest('[data-add]');
  if(add){const i=slot(),k=add.dataset.add;TM.mons[i]={k,f:0,ab:(BYKEY[k].ab[0]||[''])[0],nat:'Hardy',item:'',moves:['','','',''],iv:[31,31,31,31,31,31],ev:[0,0,0,0,0,0]};tmSave();return RT.go('#team/s'+i,true)}
  if(e.target.closest('[data-remove]')){TM.mons[slot()]=null;tmSave();return RT.go('#team',true)}
  const c=e.target.closest('[data-clear]');
  if(c){if(!c.dataset.sure){c.dataset.sure=1;c.textContent='Tap again to clear all six';return}TM.mons=[null,null,null,null,null,null];tmSave();tmShow('')}
});
/* the difficulty control is shared with the Trainers tab; redraw the matchup when it changes */
tmRoot.addEventListener('click',e=>{if(e.target.closest('.dmenu [data-diff]'))setTimeout(()=>{const y=window.scrollY;tmShow('vs');window.scrollTo(0,y)},0)});
