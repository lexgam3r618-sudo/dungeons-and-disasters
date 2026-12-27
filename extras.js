(function(){
if(typeof document==='undefined')return;
let editing=null,addingTo,sortBy='hp',selNode=null,drag=null,mapPos={};
const q=s=>document.querySelector(s);
const E=s=>esc(s==null?'':s);
const NL=String.fromCharCode(10);
function role(){try{const p=state.players.find(x=>x.id===myId);return p?p.role:'';}catch(e){return '';}}
function busy(){const e=document.activeElement;return !!drag||!!(e&&e.closest&&e.closest('.xtab')&&/INPUT|TEXTAREA|SELECT/.test(e.tagName));}
function say(t){try{toast(t);}catch(e){}}
function nodeHtml(list,a,dm,d){
  let h=`<div class='pc' style='margin-left:${d?16:0}px'>`;
  if(editing===a.id){
    h+=`<input id='xn' value='${E(a.name)}' maxlength='40'><textarea id='xd' rows='4' maxlength='1500'>${E(a.desc)}</textarea><div class='hint'>Connects to:</div>`;
    h+=list.filter(x=>x.id!==a.id).map(x=>`<label style='display:block'><input type='checkbox' data-l='${x.id}' style='width:auto'${(a.links||[]).includes(x.id)?' checked':''}> ${E(x.name)}</label>`).join('')||`<p class='hint'>Add more areas to connect them.</p>`;
    h+=`<button class='mini' data-a='save' data-id='${a.id}'>Save</button><button class='mini ghost' data-a='cancel'>Cancel</button>`;
  }else{
    const ln=(a.links||[]).map(id=>list.find(x=>x.id===id)).filter(Boolean);
    h+=`<b>${E(a.name)}</b>${dm&&!a.shown?' 🙈 hidden from players':''}<div class='mb'>${a.desc?E(a.desc):`<span class='hint'>No description yet.</span>`}</div>`;
    if(ln.length)h+=`<div class='hint'>Leads to: ${ln.map(x=>E(x.name)).join(', ')}</div>`;
    if(dm)h+=`<button class='mini ghost' data-a='edit' data-id='${a.id}'>Edit</button><button class='mini ghost' data-a='add' data-id='${a.id}'>+ Inside</button><button class='mini ghost' data-a='show' data-id='${a.id}'>${a.shown?'Hide':'Reveal'}</button><button class='mini' data-a='here' data-id='${a.id}'>Show as scene</button><button class='mini ghost' data-a='del' data-id='${a.id}'>Delete</button>`;
  }
  list.filter(c=>c.parent===a.id).forEach(c=>{h+=nodeHtml(list,c,dm,d+1);});
  return h+'</div>';
}
function ln(a,b,pos,col,dash){return `<line data-a='${a}' data-b='${b}' x1='${pos[a][0]}' y1='${pos[a][1]}' x2='${pos[b][0]}' y2='${pos[b][1]}' stroke='${col}' stroke-width='.6'${dash?` stroke-dasharray='${dash}'`:''}/>`;}
function mapBlock(list,dm){
  if(!list.length)return '';
  const pos={};
  list.forEach((a,i)=>{const t=2*Math.PI*i/list.length-Math.PI/2;pos[a.id]=[a.x!=null?a.x:50+36*Math.cos(t),a.y!=null?a.y:35+26*Math.sin(t)];});
  mapPos=pos;
  let s=`<h3>🗺️ Atlas map</h3><p class='hint'>${dm?'Drag areas to place them. Tap one to select it.':'Tap an area to read about it.'} 🧭 marks the party.</p><svg id='xmap' viewBox='0 0 100 70' style='width:100%;touch-action:none;background:#0004;border-radius:12px'>`;
  list.forEach(a=>{if(a.parent&&pos[a.parent])s+=ln(a.id,a.parent,pos,'#ffffff55','1 1');(a.links||[]).forEach(id=>{if(pos[id])s+=ln(a.id,id,pos,'#f5b83d','');});});
  list.forEach(a=>{const p=pos[a.id],sel=selNode===a.id,here=state.atlasLoc===a.id;s+=`<g data-n='${a.id}' transform='translate(${p[0]} ${p[1]})' style='cursor:pointer'>${here?`<circle r='4.2' fill='none' stroke='#7dff7d' stroke-width='.7'/>`:''}<circle r='2.4' fill='${sel?'#fff':'#f5b83d'}'/><text y='-3.6' font-size='3' fill='#fff' text-anchor='middle'>${here?'🧭 ':''}${E(a.name)}</text></g>`;});
  s+='</svg>';
  const n=list.find(x=>x.id===selNode);
  if(n)s+=`<div class='pc'><b>${E(n.name)}</b><div class='mb'>${n.desc?E(n.desc):''}</div>${dm?`<button class='mini' data-a='party' data-id='${n.id}'>🧭 Send party here</button>`:''}</div>`;
  return s;
}
function paintAtlas(el,dm){
  const list=state.atlas||[];
  let h=`<div class='card'><h2>📚 Atlas</h2><p class='hint'>${dm?'Build the world as you go. Add areas and put buildings inside them. Reveal an area to show it to the players.':'Places your DM has revealed.'}</p>`;
  if(dm){
    if(addingTo!==undefined){const par=list.find(x=>x.id===addingTo);h+=`<div class='pc'><b>New area${par?' inside '+E(par.name):''}</b><input id='xnn' placeholder='Name' maxlength='40'><textarea id='xnd' rows='3' placeholder='Description' maxlength='1500'></textarea><button class='mini' data-a='create'>Add</button><button class='mini ghost' data-a='cancel'>Cancel</button></div>`;}
    else h+=`<button data-a='addroot'>+ New top-level area</button>`;
  }
  h+=mapBlock(list,dm);
  const roots=list.filter(a=>!a.parent||!list.some(x=>x.id===a.parent));
  h+=roots.length?roots.map(a=>nodeHtml(list,a,dm,0)).join(''):`<p class='hint'>Nothing here yet.</p>`;
  el.innerHTML=h+'</div>';
}
const crv=v=>{const s=String(v||'').trim();if(!s)return -1;const f=s.split('/');return f.length===2?(+f[0])/(+f[1]):(+s||0);};
function sorter(){return {hp:(a,b)=>(b.maxhp||b.hp)-(a.maxhp||a.hp),ac:(a,b)=>b.ac-a.ac,cr:(a,b)=>crv(b.cr)-crv(a.cr),type:(a,b)=>String(a.type||'zzz').localeCompare(String(b.type||'zzz'))||String(a.name).localeCompare(String(b.name)),name:(a,b)=>String(a.name).localeCompare(String(b.name))}[sortBy];}
function paintStats(el){
  const K=['hp','maxhp','ac','str','dex','con','int','wis','cha'];
  const pls=state.players.filter(p=>p.role==='player');
  let h=`<div class='card'><h2>📊 Player stats</h2><p class='hint'>Change any number, then press Save.</p>`;
  h+=pls.length?pls.map(p=>{const s=p.sheet||{};return `<div class='pc' data-pid='${p.id}'><b>${E(p.name)}</b> - ${E(s.cls||'no class yet')}<div class='stats'>${K.map(k=>`<label class='l'>${k.toUpperCase()}<input type='number' data-k='${k}' value='${+s[k]||0}'></label>`).join('')}</div><label class='l'>Abilities and spells<textarea data-k='abilities' rows='2' maxlength='600'>${E(s.abilities)}</textarea></label><label class='l'>Notes<input data-k='notes' value='${E(s.notes)}' maxlength='1000'></label><button class='mini' data-a='pstat'>Save stats</button></div>`;}).join(''):`<p class='hint'>No players yet.</p>`;
  h+=`</div><div class='card'><h2>👹 Foes and bestiary</h2><label class='l'>Sort by</label><select id='xsort'>${[['hp','Health'],['ac','Armor (AC)'],['cr','Challenge (CR)'],['type','Type'],['name','Name']].map(o=>`<option value='${o[0]}'${sortBy===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select>`;
  const foes=(state.combat?state.combat.list.filter(x=>x.foe):[]).slice().sort(sorter());
  h+=`<h3>In the fight</h3>`+(foes.length?foes.map(f=>`<div class='pc' data-fid='${f.id}'>${E(f.icon||'👹')} <b>${E(f.name)}</b> HP ${f.hp}/${f.maxhp} · AC ${f.ac}<br>Type <input data-k='type' value='${E(f.type)}' style='width:100px' maxlength='12' placeholder='undead'> CR <input data-k='cr' value='${E(f.cr)}' style='width:70px' maxlength='5'><button class='mini' data-a='fcr'>Save</button><button class='mini ghost' data-a='fhp' data-d='-1'>-1 HP</button><button class='mini ghost' data-a='fhp' data-d='1'>+1 HP</button>${f.hidden?' 🙈':''}${f.note?`<br><small>${E(f.note)}</small>`:''}</div>`).join(''):`<p class='hint'>No foes in the fight.</p>`);
  let best=[];try{best=getBest().map((m,i)=>Object.assign({i},m));}catch(e){}
  best.sort((a,b)=>sortBy==='hp'?b.hp-a.hp:sortBy==='ac'?b.ac-a.ac:sortBy==='cr'?crv(b.cr)-crv(a.cr):String(a.name).localeCompare(String(b.name)));
  h+=`<h3>Saved bestiary</h3>`+(best.length?best.map(m=>`<div class='pc'>${E(m.icon)} <b>${E(m.name)}</b> HP ${m.hp} · AC ${m.ac}${m.cr?' · CR '+E(m.cr):''}<br><button class='mini' data-a='badd' data-i='${m.i}'>Add to fight</button></div>`).join(''):`<p class='hint'>Nothing saved yet.</p>`);
  el.innerHTML=h+'</div>';
}
function paint(force){
  if(typeof state==='undefined'||!state)return;
  const dm=role()==='dm',sb=q('#statsTab');
  if(sb)sb.style.display=dm?'':'none';
  if(!force&&busy())return;
  const a=q('#t_atlas'),s=q('#t_stats');
  if(a&&a.style.display!=='none')paintAtlas(a,dm);
  if(s&&s.style.display!=='none'){if(dm)paintStats(s);else s.style.display='none';}
}
function onClick(e){
  const b=e.target.closest('button[data-a]');if(!b)return;
  const a=b.dataset.a,id=b.dataset.id;
  if(a==='addroot')addingTo=null;
  else if(a==='add')addingTo=id;
  else if(a==='cancel'){editing=null;addingTo=undefined;}
  else if(a==='edit')editing=id;
  else if(a==='create'){send({type:'atlas',parent:addingTo,name:q('#xnn').value,desc:q('#xnd').value});addingTo=undefined;}
  else if(a==='save'){const links=[...document.querySelectorAll('#t_atlas [data-l]')].filter(c=>c.checked).map(c=>c.dataset.l);send({type:'atlas',id,name:q('#xn').value,desc:q('#xd').value,links});editing=null;}
  else if(a==='show')send({type:'atlasshow',id});
  else if(a==='party'){send({type:'atlasparty',id});say('The party moves');}
  else if(a==='del'){if(confirm('Delete this area and everything inside it?'))send({type:'atlasdel',id});}
  else if(a==='here'){const n=(state.atlas||[]).find(x=>x.id===id);if(n){send({type:'scene',text:n.name+(n.desc?NL+n.desc:'')});say('Scene updated');}}
  else if(a==='pstat'){const pc=b.closest('[data-pid]'),o={type:'stat',id:pc.dataset.pid};pc.querySelectorAll('[data-k]').forEach(i=>{o[i.dataset.k]=i.value;});send(o);say('Stats saved');}
  else if(a==='fcr'){const pc=b.closest('[data-fid]');send({type:'foeset',id:pc.dataset.fid,cr:pc.querySelector('[data-k=cr]').value,type2:pc.querySelector('[data-k=type]').value});say('Saved');}
  else if(a==='fhp'){const pc=b.closest('[data-fid]');send({type:'foehp',id:pc.dataset.fid,delta:+b.dataset.d});}
  else if(a==='badd'){bestAdd(+b.dataset.i);}
  paint(true);
}
function svgPt(svg,e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
function onDown(e){
  const g=e.target.closest('[data-n]'),svg=q('#xmap');
  if(!g||!svg)return;
  drag={id:g.dataset.n,moved:false,x:0,y:0};
  if(role()==='dm'){try{svg.setPointerCapture(e.pointerId);}catch(x){}}
  e.preventDefault();
}
function onMove(e){
  if(!drag||role()!=='dm')return;
  const svg=q('#xmap');if(!svg)return;
  const c=svgPt(svg,e),x=Math.max(4,Math.min(96,c.x)),y=Math.max(5,Math.min(65,c.y));
  drag.moved=true;drag.x=x;drag.y=y;mapPos[drag.id]=[x,y];
  const g=svg.querySelector(`[data-n='${drag.id}']`);if(g)g.setAttribute('transform',`translate(${x} ${y})`);
  svg.querySelectorAll('line').forEach(l=>{if(l.dataset.a===drag.id){l.setAttribute('x1',x);l.setAttribute('y1',y);}if(l.dataset.b===drag.id){l.setAttribute('x2',x);l.setAttribute('y2',y);}});
}
function onUp(){
  if(!drag)return;
  const d=drag;drag=null;
  if(d.moved&&role()==='dm')send({type:'atlaspos',id:d.id,x:+d.x.toFixed(1),y:+d.y.toFixed(1)});
  else selNode=d.id;
  paint(true);
}
function init(){
  const nav=q('#tabs'),game=q('#game');
  if(!nav||!game||q('#t_atlas'))return;
  nav.insertAdjacentHTML('beforeend',`<button class='ghost' id='atlasTab' data-x='atlas'>📚 Atlas</button><button class='ghost' id='statsTab' data-x='stats' style='display:none'>📊 Stats and foes</button>`);
  ['atlas','stats'].forEach(n=>{const s=document.createElement('section');s.className='tab xtab';s.id='t_'+n;s.style.display='none';s.addEventListener('click',onClick);game.appendChild(s);});
  const at=q('#t_atlas');
  at.addEventListener('pointerdown',onDown);at.addEventListener('pointermove',onMove);at.addEventListener('pointerup',onUp);at.addEventListener('pointercancel',onUp);
  q('#t_stats').addEventListener('change',e=>{if(e.target.id==='xsort'){sortBy=e.target.value;paint(true);}});
  nav.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const x=b.dataset.x;
    document.querySelectorAll('.xtab').forEach(s=>{s.style.display='none';});
    ['atlasTab','statsTab'].forEach(i=>q('#'+i).classList.remove('on'));
    if(x){nav.querySelectorAll('button').forEach(k=>k.classList.remove('on'));document.querySelectorAll('.tab:not(.xtab)').forEach(s=>{s.style.display='none';});q('#t_'+x).style.display='block';b.classList.add('on');paint(true);}
  });
  if(typeof handle==='function'){const h=handle;window.handle=function(m){h(m);if(m&&m.type==='state')paint(false);};}
  paint(false);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
