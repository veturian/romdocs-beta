/* ===================== Team builder ===================== */
/* Six Pokémon built from this hack's own Dex, moves, abilities, held items and type chart
   (hacks/<slug>/data/types.json, read from the game). The team is kept in the browser, per hack. */
const tmRoot=document.getElementById('teamview');
const STAT=EVA, TYPELIST=Object.keys(TY);
const NATS={Hardy:[],Lonely:[1,2],Brave:[1,5],Adamant:[1,3],Naughty:[1,4],Bold:[2,1],Docile:[],Relaxed:[2,5],Impish:[2,3],Lax:[2,4],
  Timid:[5,1],Hasty:[5,2],Serious:[],Jolly:[5,3],Naive:[5,4],Modest:[3,1],Mild:[3,2],Quiet:[3,5],Bashful:[],Rash:[3,4],
  Calm:[4,1],Gentle:[4,2],Sassy:[4,5],Careful:[4,3],Quirky:[]};
/* A Gen 1 game (hack.json "stats": "gen1") has DVs and stat experience, and no abilities, natures or held items.
   DVs run Attack, Defense, Speed, Special; the HP DV is made from their last bits. With Special split in two,
   both halves share the Special DV and stat experience, as the game does. */
const G1=RD_CFG.stats==='gen1';
const dvOf=(len,i)=>(len===5?[0,0,1,3,2]:[0,0,1,3,3,2])[i], seOf=(len,i)=>(len===5?[0,1,2,3,4]:[0,1,2,3,3,4])[i];
const hpDv=dv=>(dv[0]&1)*8+(dv[1]&1)*4+(dv[2]&1)*2+(dv[3]&1);
function statG1(base,dv,se,level,i){
  const bonus=Math.min(255,Math.max(1,Math.ceil(Math.sqrt(se))))>>2;
  return Math.min(999,Math.floor(((base+dv)*2+bonus)*level/100)+(i?5:level+10));
}
const g1Stats=(s,dv,se,level)=>s.map((b,i)=>statG1(b,i?dv[dvOf(s.length,i)]:hpDv(dv),se[seOf(s.length,i)],level,i));
const fresh=()=>({dv:[15,15,15,15],se:[0,0,0,0,0]});
const HELD=ITEMS.filter(o=>o.c>=6&&o.c<=8).sort((a,b)=>a.n.localeCompare(b.n));
const TMKEY='team-'+RD.slug;
let TM={level:50,vs:'',mons:[null,null,null,null,null,null]};
try{const s=JSON.parse(localStorage.getItem(TMKEY));if(s&&s.mons&&s.mons.length===6){TM=s;TM.level=Math.max(1,Math.min(100,Math.floor(+TM.level)||50));TM.mons=s.mons.map(m=>m&&BYKEY[m.k]?Object.assign(m,{moves:m.moves.map(id=>MV[id]?id:'')}):null)}}catch(e){}
if(G1)TM.mons.forEach(m=>{if(m){const d=fresh();m.dv=m.dv||d.dv;m.se=m.se||d.se}});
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
const tmStats=(m,level)=>G1?g1Stats(tmForm(m).s,m.dv,m.se,level):tmForm(m).s.map((b,i)=>statAt(b,m.iv[i],m.ev[i],level,i,m.nat,m.k));

/* The moves on its Dex entry, plus anything an earlier stage of the same line can learn (it keeps them
   when it evolves). Only direct ancestors are followed, so a sibling evolution's moves never count.
   A Mega is taught through its regular form, so it starts from that entry. */
function learnable(m){
  const k=MPAR[m.k]?MPAR[m.k].a:m.k,f=MPAR[m.k]?BYKEY[k]:tmForm(m),seen=new Set();
  const earlier=[],queue=[k],done=new Set(queue);
  while(queue.length)(PAR[queue.shift()]||[]).forEach(e=>{if(done.has(e.a))return;done.add(e.a);queue.push(e.a);
    const p=BYKEY[e.a];earlier.push(...p.lv.map(r=>r[1]),...p.tm.map(r=>r[1]),...p.tu,...p.eggm)});
  return [['Level up',f.lv.map(r=>r[1])],['TM & HM',f.tm.map(r=>r[1])],['Tutor',f.tu],['Egg',f.eggm],['From earlier stages',earlier]]
    .map(([label,ids])=>[label,ids.filter(id=>MV[id]&&!seen.has(id)&&seen.add(id)).sort((a,b)=>MV[a].n.localeCompare(MV[b].n))]).filter(l=>l[1].length);
}
/* a saved team only keeps moves the Dex entry still lists */
TM.mons.forEach(m=>{if(m){const ok=new Set(learnable(m).flatMap(l=>l[1]));m.moves=m.moves.map(id=>ok.has(id)?id:'')}});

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

/* The stats as they stand (level, IVs, EVs, nature), laid out like the in-game summary: clockwise
   HP, Attack, Defense, Speed, Sp. Def, Sp. Atk. A game with one Special stat (five numbers) is a pentagon.
   Each axis is full at what a base-160, fully trained stat reaches at the chosen level. */
function radar(m){
  const base=tmForm(m).s,five=base.length===5,order=five?[0,1,2,4,3]:[0,1,2,5,4,3];
  const names=five?['HP','Attack','Defense','Special','Speed']:EVN,vals=tmStats(m,TM.level),nat=NATS[m.nat]||[],n=order.length,R=76;
  const at=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [+(r*Math.cos(a)).toFixed(1),+(r*Math.sin(a)).toFixed(1)]};
  const ring=r=>order.map((_,i)=>at(i,r).join(',')).join(' ');
  const share=x=>Math.min(1,vals[x]/(G1?statG1(160,15,65535,TM.level,x):statAt(160,31,252,TM.level,x,'Hardy','')));
  return `<figure class="tmradar"><svg viewBox="-138 -118 276 236" role="img" aria-label="Stats: ${order.map(x=>names[x]+' '+vals[x]).join(', ')}">
    ${[1,.75,.5,.25].map(k=>`<polygon class="rg" points="${ring(R*k)}"/>`).join('')}
    ${order.map((_,i)=>`<line class="rg" x1="0" y1="0" x2="${at(i,R)[0]}" y2="${at(i,R)[1]}"/>`).join('')}
    <polygon class="rv" points="${order.map((x,i)=>at(i,R*share(x)).join(',')).join(' ')}"/>
    ${order.map((x,i)=>{const [px,py]=at(i,R+13),anchor=Math.abs(px)<5?'middle':px>0?'start':'end',top=Math.abs(px)<5?(py<0?py-15:py+4):py-7,mark=nat[0]===x?'up':nat[1]===x?'down':'';
      return `<text text-anchor="${anchor}"><tspan class="rn" x="${px}" y="${top}">${names[x]}</tspan><tspan class="rb ${mark}" x="${px}" y="${top+15}">${vals[x]}${mark==='up'?' ▲':mark==='down'?' ▼':''}</tspan></text>`}).join('')}
  </svg><figcaption>Total <b>${vals.reduce((a,b)=>a+b,0)}</b> · BST ${base.reduce((a,b)=>a+b,0)}</figcaption></figure>`;
}
/* any level can be typed; the arrow offers the usual jumps */
const levelBox=()=>`<span class="lvbox"><input type="number" inputmode="numeric" min="1" max="100" value="${TM.level}" data-level aria-label="Team level"><button type="button" class="lvbtn" aria-haspopup="true" aria-expanded="false" aria-label="Pick a level">▾</button><span class="dmenu lvmenu" role="menu" hidden>${[1,50,100].map(l=>`<button type="button" role="menuitem" data-lv="${l}">${l}</button>`).join('')}</span></span>`;
function lvMenu(box){tmRoot.querySelectorAll('.lvbox').forEach(b=>{const m=b.querySelector('.lvmenu'),open=b===box&&m.hidden;m.hidden=!open;b.querySelector('.lvbtn').setAttribute('aria-expanded',open)})}
function setLevel(v){TM.level=v;tmSave();if(tmView==='vs'){const y=window.scrollY;tmShow('vs');window.scrollTo(0,y)}else{tmRoot.querySelector('[data-level]').value=v;tmTotals(slot())}}
document.addEventListener('click',e=>{
  const l=e.target.closest('.lvmenu [data-lv]');if(l){lvMenu();return setLevel(+l.dataset.lv)}
  const t=e.target.closest('.lvbtn');lvMenu(t?t.parentNode:undefined);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')lvMenu()});
tmRoot.addEventListener('focusin',e=>{if(e.target.dataset.level!==undefined)e.target.select()});

const opt=(v,label,sel)=>`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(label)}</option>`;
function tmEdit(i){
  const m=TM.mons[i];if(!m)return tmPick(i);
  const f=tmForm(m),lists=learnable(m),abil=[...new Set(f.ab.map(a=>a[0]))],info=f.ab.find(a=>a[0]===m.ab);
  const moveSel=n=>{const cur=m.moves[n]||'',v=MV[cur];
    return `<div class="tmmove"${v?` style="border-left-color:${TC[v.t]}"`:''}><div class="tmcombo"><input type="text" data-move="${n}" value="${v?esc(v.n):''}" placeholder="Move ${n+1}" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-label="Move ${n+1}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><div class="tmlist" role="listbox" hidden></div></div>${v?`<button type="button" class="tminfo" data-m="${cur}" aria-label="About ${esc(v.n)}">${T(v.t)}${K(v.k)}<b>${v.p}</b></button>`:'<span class="tminfo"></span>'}</div>`};
  const slide=(what,x,max,val,step,name=what.toUpperCase(),label=STAT[x])=>`<div class="tmsl"><span>${name}</span><input type="range" min="0" max="${max}" step="${step}" value="${val}" data-${what}="${x}" aria-label="${label} ${name} slider"><input type="number" inputmode="numeric" min="0" max="${max}" value="${val}" data-${what}="${x}" aria-label="${label} ${name}"></div>`;
  return back('#team','Back to team')+`
  <div class="tmhero"><span class="tmpic" style="--tint:${TC[tmTypes(m)[0]]}"><img alt="" width="128" height="128" src="${tmImg(m)}"></span><h2>${esc(tmName(m))}</h2><span class="tmts">${tmTypes(m).map(tag).join('')}</span></div>
  <div class="tmrow"><a class="tmbtn" href="#team/p${i}">Change</a><button type="button" class="tmbtn" data-remove>Remove</button></div>
  <div class="tmduo${G1?' solo':''}">${G1&&!(FORMS[m.k]&&FALT[m.k])?'':`<section class="tmbox tmset">
    ${FORMS[m.k]&&FALT[m.k]?`<label>Form<select data-f="f">${FORMS[m.k].map((x,n)=>opt(String(n),x[0],String(m.f||0))).join('')}</select></label>`:''}
    ${G1?'':`<label>Ability<select data-f="ab">${abil.map(a=>opt(a,a,m.ab)).join('')}</select></label>
    <label>Nature<select data-f="nat">${Object.keys(NATS).map(n=>opt(n,NATS[n].length?`${n} (+${STAT[NATS[n][0]]} −${STAT[NATS[n][1]]})`:n,m.nat)).join('')}</select></label>
    <label>Held item<select data-f="item">${opt('','None',m.item)}${[6,7,8].map(c=>{const l=HELD.filter(o=>o.c===c);return l.length?`<optgroup label="${ITCATS[c]}">${l.map(o=>opt(o.k,o.n,m.item)).join('')}</optgroup>`:''}).join('')}</select></label>
    ${info?`<p class="tmnote">${esc(info[1])}</p>`:''}${m.item&&HELD.find(o=>o.k===m.item)?`<p class="tmnote">${esc(HELD.find(o=>o.k===m.item).d)}</p>`:''}`}
  </section>`}
  <section class="tmbox"><h3>Moves</h3>${[0,1,2,3].map(moveSel).join('')}</section></div>
  <section class="tmbox"><h3>Stats</h3>
    <div class="tmlv">Team level${levelBox()}</div>
    <div class="tmstatwrap">${radar(m)}
    <div class="tmstats${G1?' g1':''}">${f.s.map((b,x)=>`<div class="tmst"><b class="tmsn">${STAT[x]}</b><span class="tmsb">Base ${b}</span><span class="tmtot" data-tot="${x}"></span>${!G1?slide('iv',x,31,m.iv[x],1)+slide('ev',x,252,m.ev[x],1):
      (x?slide('dv',dvOf(f.s.length,x),15,m.dv[dvOf(f.s.length,x)],1,'DV',STAT[x]):slide('hp',0,15,hpDv(m.dv),1,'DV',STAT[0]))+slide('se',seOf(f.s.length,x),65535,m.se[seOf(f.s.length,x)],1,'EXP',STAT[x])}</div>`).join('')}</div></div>
    <p class="tmnote" id="tmev"></p>
  </section>`;
}
/* numbers update in place so typing is never interrupted */
function tmTotals(i){
  const m=TM.mons[i];if(!m||!$('tmev'))return;
  const s=tmStats(m,TM.level),n=NATS[m.nat]||[];
  tmRoot.querySelector('.tmradar').outerHTML=radar(m);
  s.forEach((v,x)=>{const td=tmRoot.querySelector(`[data-tot="${x}"]`);td.textContent=v;td.dataset.n=n[0]===x?'up':n[1]===x?'down':''});
  if(G1){tmSync('hp',0,hpDv(m.dv),document.activeElement);$('tmev').textContent='DVs go to 15 and stat experience to 65,535. The game makes the HP DV from whether the other four are odd or even, so moving it shifts them by 1. Trainers’ Pokémon have top DVs and no stat experience.';return}
  $('tmev').textContent=`EVs used: ${m.ev.reduce((a,b)=>a+b,0)} of 510. Totals don't include held items or abilities.`;
}

function tmChecks(){
  if(!mine().length)return tmNav('checks')+none;
  const rows=TYPELIST.map(t=>{const v=mine().map(e=>eff(t,tmTypes(e.m),e.m.ab));return {t,weak:v.filter(x=>x>1).length,res:v.filter(x=>x<1).length}})
    .sort((a,b)=>(b.weak-b.res)-(a.weak-a.res)||b.weak-a.weak);
  const n=(v,cls)=>v?`<b class="${cls}">${v}</b>`:'<span>–</span>';
  const two=(cls,head,list,row)=>`<div class="tmtwo ${cls}">${[list.slice(0,Math.ceil(list.length/2)),list.slice(Math.ceil(list.length/2))].map(half=>`<table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${half.map(row).join('')}</tbody></table>`).join('')}</div>`;
  const cover=TYPELIST.map(d=>({d,by:mine().filter(e=>e.m.moves.some(id=>hits(id)&&eff(MV[id].t,[d])>1)).length})).sort((a,b)=>b.by-a.by);
  return tmNav('checks')+`
  <section class="tmbox"><h3>Weaknesses &amp; Resistances</h3>
    ${two('tmdef',['Type','Weak','Res'],rows,r=>`<tr${r.weak>=3&&r.weak>r.res?' class="warn"':''}><td>${tag(r.t)}</td><td>${n(r.weak,'bad')}</td><td>${n(r.res,'good')}</td></tr>`)}
    <p class="tmnote">How many of your team take more or less damage. Abilities that block or soften a type are counted.</p></section>
  <section class="tmbox"><h3>Move Coverage</h3>
    ${two('tmhit',['Type','Team'],cover,c=>`<tr${c.by?'':' class="warn"'}><td>${tag(c.d)}</td><td>${n(c.by,'good')}</td></tr>`)}
    <p class="tmnote">How many of your team have a super effective move against each type. Hidden Power and fixed-damage moves aren't counted.</p></section>`;
}

/* every leader, boss, Elite Four member and rival fight, in play order */
const bosses=()=>TRN.areas.flatMap((a,i)=>a.tr.map((t,j)=>({a,t,i,j,key:i+'/'+j})).filter(e=>e.t.k&&e.t.d[trDiff]!=null)
  .sort((x,y)=>trTop(trTeam(x.t,trDiff))-trTop(trTeam(y.t,trDiff))));
function foeStats(x){const [k,level,,,,nat,evs,form,ivs]=x;
  if(G1)return g1Stats(tmForm({k,f:form||0}).s,[15,15,15,15],[0,0,0,0,0],level);
  if(!ivs||!nat)return null;
  const s=tmForm({k,f:form||0}).s;return s.map((b,n)=>statAt(b,ivs[n],evs?evs[n]:0,level,n,nat,k))}
function tmVs(){
  const all=bosses(),sel=all.find(e=>e.key===TM.vs);
  const areas=[...new Set(all.map(e=>e.i))];
  const pick=`<div class="tmvsbar"><select data-vs aria-label="Opponent">${opt('','Choose an opponent…',TM.vs)}${areas.map(i=>{const seen={};return `<optgroup label="${esc(TRN.areas[i].name)}">${all.filter(e=>e.i===i).map(e=>{const n=trName(e.t)+(e.t.w?' – '+e.t.w:'');seen[n]=(seen[n]||0)+1;return opt(e.key,seen[n]>1?`${n} (${seen[n]})`:n,TM.vs)}).join('')}</optgroup>`}).join('')}</select><div class="tmlv">Lv${levelBox()}</div>${TRN.diffs.length>1?`<div class="dpick">${trDiffPick(trDiff,()=>true)}</div>`:''}</div>`;
  if(!mine().length)return tmNav('vs')+pick+none;
  if(!sel)return tmNav('vs')+pick+'<div class="empty">Pick a leader, boss or rival to see how your team lines up.</div>';
  const t=sel.t;
  const foes=trTeam(t,trDiff).map(x=>{
    const types=monTypes(x),ab=x[4],fs=foeStats(x);
    const rows=mine().map(({m})=>{const give=best(m.moves.filter(Boolean),types,ab),take=best(x[2],tmTypes(m),m.ab),spe=tmStats(m,TM.level).at(-1);
      return {m,give,take,faster:fs?Math.sign(spe-fs.at(-1)):null}})
      .sort((a,b)=>(b.give?b.give.x:-1)-(a.give?a.give.x:-1)||(a.take?a.take.x:0)-(b.take?b.take.x:0)||(b.faster||0)-(a.faster||0));
    const cell=(r,good)=>r?`<b class="${r.x===1?'':(r.x>1)===good?'good':'bad'}">×${times(r.x)}</b><small>${esc(MV[r.id].n)}</small>`:'<b>–</b>';
    return `<section class="tmbox tmfoe"><h3><img alt="" width="48" height="48" src="${monImg(x)}"><span>${esc(monName(x))}<small>Lv ${x[1]}${ab?' · '+esc(ab):''}${fs?' · Speed '+fs.at(-1):''}</small></span><span class="tmts">${types.map(tag).join('')}</span></h3>
    <table class="tmvs"><thead><tr><th>Yours</th><th>You hit</th><th>It hits</th><th>Speed</th></tr></thead><tbody>
    ${rows.map(r=>`<tr><td>${esc(tmName(r.m))}</td><td>${cell(r.give,true)}</td><td>${cell(r.take,false)}</td><td>${r.faster==null?'–':r.faster>0?'Faster':r.faster<0?'Slower':'Tie'}</td></tr>`).join('')}
    </tbody></table></section>`}).join('');
  return tmNav('vs')+pick+`<div class="tmfoes">${foes}</div><p class="tmnote">Best type matchup from each side's moves, not a damage figure. Your team is counted at Lv ${TM.level}. Speed ignores items, abilities and boosts.</p>`;
}

/* Sprites sit differently inside their 64px frames. Centre what is actually drawn, so every one
   sits evenly in its box, with nothing pushed out of it. */
function evenSprites(){
  tmRoot.querySelectorAll('.tmc>img,.tmpic img').forEach(img=>{
    const go=()=>{try{
      const w=img.naturalWidth,h=img.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;
      const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
      const d=g.getImageData(0,0,w,h).data;let l=w,r=0,t=h,b=0;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]){if(x<l)l=x;if(x>=r)r=x+1;if(y<t)t=y;if(y>=b)b=y+1}
      if(r>l)img.style.transform=`translate(${(w-l-r)/2/w*100}%,${(h-t-b)/2/h*100}%)`;
    }catch(e){}};
    img.complete&&img.naturalWidth?go():img.addEventListener('load',go,{once:true});
  });
}

let tmView='';
function tmShow(v){
  tmView=v||'';
  const edit=/^([sp])([0-5])$/.exec(tmView);
  tmRoot.innerHTML=edit?(edit[1]==='s'?tmEdit(+edit[2]):tmPick(+edit[2])):tmView==='checks'?tmChecks():tmView==='vs'&&TRN?tmVs():tmList();
  evenSprites();
  if($('tmq'))tmResults();
  if(edit&&edit[1]==='s')tmTotals(+edit[2]);
}
const slot=()=>+tmView.slice(1);
/* the other control for the same number (slider or box) follows along */
const tmSync=(what,x,v,from)=>tmRoot.querySelectorAll(`[data-${what}="${x}"]`).forEach(el=>{if(el!==from)el.value=v});

/* ---------- move boxes: type to search this Pokémon's own list ---------- */
let comboAt=-1,comboQuiet=false;
function comboShow(input,q){
  const m=TM.mons[slot()],list=input.nextElementSibling,words=q.toLowerCase().split(/\s+/).filter(Boolean);
  const groups=learnable(m).map(([l,ids])=>[l,ids.filter(id=>{const h=(MV[id].n+' '+MV[id].t).toLowerCase();return words.every(w=>h.includes(w))})]).filter(g=>g[1].length);
  list.innerHTML=(m.moves[+input.dataset.move]&&!words.length?'<div class="tmopt tmnone" role="option" data-id="">No move</div>':'')+
    (groups.map(([l,ids])=>`<div class="tmgroup">${l}</div>`+ids.map(id=>{const v=MV[id];return `<div class="tmopt" role="option" data-id="${id}"><span>${esc(v.n)}</span>${T(v.t)}${K(v.k)}<b>${v.p}</b></div>`}).join('')).join('')||'<div class="tmgroup">No move matches.</div>');
  list.hidden=false;list.scrollTop=0;input.setAttribute('aria-expanded','true');
  comboAt=-1;
  if(words.length){ /* Enter takes the closest name, not just the first move of a matching type */
    const q_=words.join(' '),names=[...list.querySelectorAll('.tmopt')].map(o=>(MV[o.dataset.id]||{n:''}).n.toLowerCase());
    const i=[n=>n===q_,n=>n.startsWith(q_),n=>n.includes(q_)].map(f=>names.findIndex(f)).find(x=>x>=0);
    comboMark(list,i===undefined?0:i)}
}
function comboMark(list,i){
  const o=[...list.querySelectorAll('.tmopt')];if(!o.length)return;
  comboAt=(i+o.length)%o.length;o.forEach((el,n)=>el.setAttribute('aria-selected',n===comboAt));
  const el=o[comboAt];if(el.offsetTop<list.scrollTop)list.scrollTop=el.offsetTop-24;else if(el.offsetTop+el.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=el.offsetTop+el.offsetHeight-list.clientHeight;
}
function comboPick(input,id){
  const n=+input.dataset.move,m=TM.mons[slot()];
  m.moves=m.moves.map((v,x)=>x!==n&&v===id?'':v);m.moves[n]=id;tmSave();
  comboQuiet=true;input.blur();const y=window.scrollY;tmShow(tmView);window.scrollTo(0,y);comboQuiet=false;
}
tmRoot.addEventListener('focusin',e=>{
  const t=e.target;if(t.dataset.move===undefined)return;
  t.select();comboShow(t,'');
  /* on a phone, bring the box up so the list isn't under the keyboard */
  if(matchMedia('(max-width:820px)').matches)setTimeout(()=>window.scrollBy({top:t.getBoundingClientRect().top-120,behavior:'smooth'}),60);
});
tmRoot.addEventListener('focusout',e=>{
  const t=e.target;if(t.dataset.move===undefined||comboQuiet)return;
  const m=TM.mons[slot()],n=+t.dataset.move;if(!m)return;
  const typed=t.value.trim().toLowerCase(),exact=learnable(m).flatMap(l=>l[1]).find(id=>MV[id].n.toLowerCase()===typed);
  t.nextElementSibling.hidden=true;t.setAttribute('aria-expanded','false');
  if(exact&&exact!==m.moves[n])return setTimeout(()=>{if(TM.mons[slot()]===m&&t.isConnected){m.moves=m.moves.map((v,x)=>x!==n&&v===exact?'':v);m.moves[n]=exact;tmSave();const y=window.scrollY,f=document.activeElement&&document.activeElement.dataset.move;tmShow(tmView);window.scrollTo(0,y);if(f!==undefined)tmRoot.querySelector(`[data-move="${f}"]`).focus()}},0);
  if(!typed&&m.moves[n]){m.moves[n]='';tmSave();return setTimeout(()=>{if(t.isConnected){const y=window.scrollY;tmShow(tmView);window.scrollTo(0,y)}},0)}
  t.value=MV[m.moves[n]]?MV[m.moves[n]].n:'';
});
tmRoot.addEventListener('keydown',e=>{
  const t=e.target;if(t.dataset.move===undefined)return;
  const list=t.nextElementSibling;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(list.hidden)comboShow(t,'');comboMark(list,comboAt+(e.key==='ArrowDown'?1:-1))}
  else if(e.key==='Enter'){e.preventDefault();const o=list.querySelectorAll('.tmopt')[comboAt];if(!list.hidden&&o)comboPick(t,o.dataset.id);else t.blur()}
  else if(e.key==='Escape'){t.value=MV[TM.mons[slot()].moves[+t.dataset.move]]?.n||'';list.hidden=true;t.blur()}
});
/* keeps the box focused while the list is clicked or its scrollbar dragged */
tmRoot.addEventListener('mousedown',e=>{if(e.target.closest('.tmlist'))e.preventDefault()});
tmRoot.addEventListener('click',e=>{const o=e.target.closest('.tmopt');if(o)comboPick(o.closest('.tmcombo').firstElementChild,o.dataset.id)});
tmRoot.addEventListener('input',e=>{
  const t=e.target;if(t.id==='tmq')return tmResults();
  if(t.dataset.move!==undefined)return comboShow(t,t.value);
  const m=TM.mons[slot()];
  if(t.dataset.level!==undefined){if(t.value==='')return;TM.level=clamp(t.value,1,100);if(+t.value!==TM.level)t.value=TM.level}
  else if(t.dataset.iv!==undefined){const x=+t.dataset.iv;m.iv[x]=clamp(t.value,0,31);if(t.value!==''&&+t.value!==m.iv[x])t.value=m.iv[x];tmSync('iv',x,m.iv[x],t)}
  else if(t.dataset.ev!==undefined){const x=+t.dataset.ev,others=m.ev.reduce((a,v,n)=>a+(n===x?0:v),0);m.ev[x]=Math.min(clamp(t.value,0,252),510-others);if(+t.value>m.ev[x])t.value=m.ev[x];tmSync('ev',x,m.ev[x],t)}
  else if(t.dataset.dv!==undefined){const x=+t.dataset.dv;m.dv[x]=clamp(t.value,0,15);if(t.value!==''&&+t.value!==m.dv[x])t.value=m.dv[x];tmSync('dv',x,m.dv[x],t)}
  else if(t.dataset.hp!==undefined){if(t.value==='')return;const v=clamp(t.value,0,15);if(+t.value!==v)t.value=v;
    m.dv=m.dv.map((d,k)=>(d&14)|((v>>(3-k))&1));m.dv.forEach((d,k)=>tmSync('dv',k,d));tmSync('hp',0,v,t)}
  else if(t.dataset.se!==undefined){const x=+t.dataset.se;m.se[x]=clamp(t.value,0,65535);if(t.value!==''&&+t.value!==m.se[x])t.value=m.se[x];tmSync('se',x,m.se[x],t)}
  else return;
  tmSave();tmTotals(slot());
});
tmRoot.addEventListener('change',e=>{
  const t=e.target,d=t.dataset,m=TM.mons[slot()];
  if(d.vs!==undefined){TM.vs=t.value;tmSave();return tmShow('vs')}
  if(d.level!==undefined){t.value=TM.level;if(tmView==='vs')setLevel(TM.level);return}
  if(d.iv!==undefined){t.value=m.iv[+d.iv];return}
  if(d.ev!==undefined){t.value=m.ev[+d.ev];return}
  if(d.dv!==undefined){t.value=m.dv[+d.dv];return}
  if(d.se!==undefined){t.value=m.se[+d.se];return}
  if(d.hp!==undefined){t.value=hpDv(m.dv);return}
  if(d.move!==undefined)return;
  else if(d.f==='f'){m.f=+t.value;const f=tmForm(m);m.ab=(f.ab[0]||[''])[0];const ok=new Set(learnable(m).flatMap(l=>l[1]));m.moves=m.moves.map(id=>ok.has(id)?id:'')}
  else if(d.f)m[d.f]=t.value;
  else return;
  tmSave();const y=window.scrollY;tmShow(tmView);window.scrollTo(0,y);
});
tmRoot.addEventListener('click',e=>{
  const info=e.target.closest('button[data-m]');if(info)return openMove(info.dataset.m);
  const add=e.target.closest('[data-add]');
  if(add){const i=slot(),k=add.dataset.add;TM.mons[i]={k,f:0,ab:(BYKEY[k].ab[0]||[''])[0],nat:'Hardy',item:'',moves:['','','',''],iv:[31,31,31,31,31,31],ev:[0,0,0,0,0,0],...(G1?fresh():{})};tmSave();return RT.go('#team/s'+i,true)}
  if(e.target.closest('[data-remove]')){TM.mons[slot()]=null;tmSave();return RT.go('#team',true)}
  const c=e.target.closest('[data-clear]');
  if(c){if(!c.dataset.sure){c.dataset.sure=1;c.textContent='Tap again to clear all six';return}TM.mons=[null,null,null,null,null,null];tmSave();tmShow('')}
});
/* the difficulty control is shared with the Trainers tab; redraw the matchup when it changes */
tmRoot.addEventListener('click',e=>{if(e.target.closest('.dmenu [data-diff]'))setTimeout(()=>{const y=window.scrollY;tmShow('vs');window.scrollTo(0,y)},0)});
