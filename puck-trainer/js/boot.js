/* Puck Trainer – Menü und Start */
(function(){
'use strict';
const PT=window.PT,$=PT.$,store=PT.store;
function optsFor(m){const saved=store.get('opt_'+m.id,{}),o={};(m.options||[]).forEach(op=>{o[op.key]=op.choices.some(c=>c[0]===saved[op.key])?saved[op.key]:op.def});return o}
function renderMenu(){
 const gd=$('gridDrill'),gg=$('gridGame');gd.textContent='';gg.textContent='';
 PT.modes.forEach(m=>{
  const o=optsFor(m),card=document.createElement('article');card.className='card';
  const art=document.createElement('div');art.className='art';art.innerHTML=m.art||'';card.append(art);
  if(m.is3d){const b=document.createElement('span');b.className='badge3d';b.textContent='3D';card.append(b)}
  const body=document.createElement('div');body.className='body';
  const h=document.createElement('h3');h.textContent=m.title;const sk=document.createElement('p');sk.className='skill';sk.textContent=m.skill;body.append(h,sk);
  (m.options||[]).forEach(op=>{const row=document.createElement('div');row.className='opts';
   op.choices.forEach(([v,l])=>{const b=document.createElement('button');b.textContent=l;b.setAttribute('aria-pressed',String(o[op.key]===v));
    b.onclick=()=>{o[op.key]=v;store.set('opt_'+m.id,o);renderMenu()};row.append(b)});body.append(row)});
  const best=PT.getBest(m.id+(m.keyFor?m.keyFor(o):''));const bl=document.createElement('div');bl.className='best';
  bl.textContent=best==null?'Noch kein Rekord für '+PT.profile().name:'Rekord '+PT.profile().name+': '+(m.fmt?m.fmt(best):best);body.append(bl);
  const play=document.createElement('button');play.className='go play';play.textContent='Spielen';play.onclick=()=>PT.startMode(m,optsFor(m));body.append(play);
  card.append(body);(m.group==='drill'?gd:gg).append(card);
 });
}
PT.renderMenu=renderMenu;
renderMenu();
PT.begin();
})();
