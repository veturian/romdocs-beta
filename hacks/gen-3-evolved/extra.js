/* Generation 3 Evolved: its own Info tab with search and section jump. */
(()=>{
const CTL="<div class=\"controls\"><input id=\"inq\" type=\"search\" placeholder=\"Search tutors, moves, abilities, items…\" autocomplete=\"off\" aria-label=\"Search info\"><select id=\"injump\" class=\"sel\" aria-label=\"Jump to section\"><option value=\"\">Jump to section…</option><option value=\"s-misc\">Game Features</option><option value=\"s-mc\">Move Changes</option><option value=\"s-ab\">Ability Changes</option><option value=\"s-ic\">Item Changes</option><option value=\"s-tut\">Move Tutors</option></select><span id=\"incount\"></span></div>";
function ready(){const box=$('info');if(box.dataset.g3)return;box.dataset.g3=1;
  box.querySelectorAll('img[data-spr]').forEach(i=>i.src=RD.site+'sprites/'+i.dataset.spr);
  box.insertAdjacentHTML('beforebegin','<div id="inCtl2">'+CTL+'</div><div class="empty" id="inempty2" hidden>Nothing matches that search.</div>');
  $('inq').value='';
  $('inq').oninput=find;
  $('injump').onchange=e=>{const el=$(e.target.value);e.target.value='';if(el&&!el.hidden)el.scrollIntoView({behavior:'smooth'})};
  box.addEventListener('click',e=>{const b=e.target.closest('[data-mv]');if(b)openMove(b.dataset.mv)})}
function find(){const box=$('info'),q=$('inq').value.toLowerCase().trim().split(/\s+/).filter(Boolean);let n=0;
  box.querySelectorAll('[data-s]').forEach(el=>{const ok=q.every(w=>el.dataset.s.includes(w));el.hidden=!ok;if(ok)n++});
  box.querySelectorAll('h2.isec').forEach(h2=>{let el=h2.nextElementSibling,any=false;while(el&&!el.matches('h2.isec')){if(el.matches('[data-s]')?!el.hidden:el.querySelector('[data-s]:not([hidden])'))any=true;el=el.nextElementSibling}
    h2.hidden=q.length&&!any;let e2=h2.nextElementSibling;while(e2&&!e2.matches('h2.isec')){if(!e2.matches('[data-s]'))e2.hidden=q.length&&!any;e2=e2.nextElementSibling}});
  box.querySelectorAll('.mg .card').forEach(c=>c.hidden=!c.querySelector('li:not([hidden])'));
  $('inempty2').hidden=!(q.length&&!n);$('incount').textContent=q.length?n+(n===1?' match':' matches'):''}
const base=infoRender;infoRender=function(){base();ready()};
const sync=()=>{const a=$('inCtl2');if(a){a.hidden=$('info').hidden;if($('info').hidden)$('inempty2').hidden=true}};
new MutationObserver(sync).observe($('info'),{attributes:true,attributeFilter:['hidden']});
if(!$('info').hidden){ready()}
})();
