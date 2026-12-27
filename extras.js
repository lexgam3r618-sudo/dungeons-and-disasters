(function(){
if(typeof document==='undefined')return;
let editing=null,addingTo,sortBy='hp',selNode=null,drag=null,mapPos={},placing=false,selPlace=null;
const q=s=>document.querySelector(s);
const E=s=>esc(s==null?'':s);
const NL=String.fromCharCode(10);
const KINDS=[['city','🏙️ City'],['building','🏠 Building'],['dungeon','🕳️ Dungeon'],['wilderness','🌲 Wilderness'],['other','📍 Other']];
const kindLabel=k=>(KINDS.find(x=>x[0]===k)||KINDS[4])[1];
const kindSel=(id,v)=>`<select id='${id}'>${KINDS.map(k=>`<option value='${k[0]}'${v===k[0]?' selected':''}>${k[1]}</option>`).join('')}</select>`;
const iconOf=a=>a.icon||({city:'🏙️',building:'🏠',dungeon:'🕳️',wilderness:'🌲'})[a.kind]||'📍';
function role(){try{const p=state.players.find(x=>x.id===myId);return p?p.role:'';}catch(e){return '';}}
function busy(){const e=document.activeElement;return !!drag||!!(e&&e.closest&&(e.closest('.xtab')||e.closest('#placeAdd'))&&/INPUT|TEXTAREA|SELECT/.test(e.tagName));}
function say(t){try{toast(t);}catch(e){}}
function layout(list){const pos={};list.forEach((a,i)=>{const t=2*Math.PI*i/list.length-Math.PI/2;pos[a.id]=[a.x!=null?a.x:50+36*Math.cos(t),a.y!=null?a.y:35+26*Math.sin(t)];});return pos;}
function overlayMap(){
  const svg=q('#map svg'),mapEl=q('#map');
  if(!svg||typeof state==='undefined'||!state)return;
  const old=svg.querySelector('#xov');if(old)old.remove();
  const list=state.atlas||[];
  let hint=q('#xovhint');
  if(!list.length){if(hint)hint.remove();return;}
  if(!hint&&mapEl){mapEl.insertAdjacentHTML('afterend',`<p class='hint' id='xovhint'></p>`);hint=q('#xovhint');}
  if(hint)hint.textContent='White rings are areas from your Atlas. Tap one to open it. 🧭 marks the party.';
  const bv=svg.viewBox&&svg.viewBox.baseVal;
  const vb=bv&&bv.width?bv:{x:0,y:0,width:100,height:62};
  const pos=layout(list),X=x=>vb.x+x/100*vb.width,Y=y=>vb.y+y/70*vb.height,fs=vb.width/32;
  let s=`<g id='xov'>`;
  list.forEach(a=>{(a.links||[]).forEach(id=>{if(pos[id])s+=`<line x1='${X(pos[a.id][0])}' y1='${Y(pos[a.id][1])}' x2='${X(pos[id][0])}' y2='${Y(pos[id][1])}' stroke='#fff' stroke-opacity='.6' stroke-width='${fs/8}' stroke-dasharray='${fs/3} ${fs/3}'/>`;});});
  list.forEach(a=>{const p=pos[a.id],here=state.atlasLoc===a.id;s+=`<g data-xa='${a.id}' transform='translate(${X(p[0])} ${Y(p[1])})' style='cursor:pointer'>${here?`<circle r='${fs*1.5}' fill='none' stroke='#7dff7d' stroke-width='${fs/6}'/>`:''}<circle r='${fs*0.9}' fill='#0008' stroke='#fff' stroke-width='${fs/8}'/><text font-size='${fs*1.1}' text-anchor='middle' dy='${fs*0.38}'>${E(iconOf(a))}</text><text y='${-fs*1.3}' font-size='${fs*0.9}' fill='#fff' text-anchor='middle' stroke='#000' stroke-width='${fs/12}' paint-order='stroke'>${here?'🧭 ':''}${E(a.name)}</text></g>`;});
  s+='</g>';
  svg.insertAdjacentHTML('beforeend',s);
}
function onMapClick(e){
  const g=e.target.closest&&e.target.closest('#map [data-xa]');
  if(!g)return;
  e.stopPropagation();
  selNode=g.dataset.xa;
  const b=q('#atlasTab');if(b)b.click();
}
function nodeHtml(list,a,dm,d){
  let h=`<div class='pc' style='margin-left:${d?16:0}px'>`;
  if(editing===a.id){
    h+=`<div class='row'><input id='xi' value='${E(a.icon)}' maxlength='4' placeholder='🏰' style='max-width:70px'><input id='xn' value='${E(a.name)}' maxlength='40'></div>${kindSel('xk',a.kind)}<textarea id='xd' rows='4' maxlength='1500'>${E(a.desc)}</textarea><label class='l'>Private DM notes (players never see these)</label><textarea id='xo' rows='3' maxlength='1500'>${E(a.notes)}</textarea><div class='hint'>Connects to:</div>`;
    h+=list.filter(x=>x.id!==a.id).map(x=>`<label style='display:block'><input type='checkbox' data-l='${x.id}' style='width:auto'${(a.links||[]).includes(x.id)?' checked':''}> ${E(x.name)}</label>`).join('')||`<p class='hint'>Add more areas to connect them.</p>`;
    h+=`<button class='mini' data-a='save' data-id='${a.id}'>Save</button><button class='mini ghost' data-a='cancel'>Cancel</button>`;
  }else{
    const ln=(a.links||[]).map(id=>list.find(x=>x.id===id)).filter(Boolean);
    h+=`<b>${E(iconOf(a))} ${E(a.name)}</b> <small>${kindLabel(a.kind)}</small>${dm&&!a.shown?' 🙈 hidden from players':''}<div class='mb'>${a.desc?E(a.desc):`<span class='hint'>No description yet.</span>`}</div>`;
    if(dm&&a.notes)h+=`<div class='hint'>📝 DM notes: ${E(a.notes)}</div>`;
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
  list.forEach(a=>{const p=pos[a.id],sel=selNode===a.id,here=state.atlasLoc===a.id;s+=`<g data-n='${a.id}' transform='translate(${p[0]} ${p[1]})' style='cursor:pointer'>${here?`<circle r='4.8' fill='none' stroke='#7dff7d' stroke-width='.7'/>`:''}<circle r='3.2' fill='${sel?'#fff':'#f5b83d'}' fill-opacity='${sel?'.9':'.35'}' stroke='#f5b83d' stroke-width='.4'/><text y='1.3' font-size='3.8' text-anchor='middle'>${E(iconOf(a))}</text><text y='-4.6' font-size='3' fill='#fff' text-anchor='middle'>${here?'🧭 ':''}${E(a.name)}</text></g>`;});
  s+='</svg>';
  const n=list.find(x=>x.id===selNode);
  if(n)s+=`<div class='pc'><b>${E(iconOf(n))} ${E(n.name)}</b> <small>${kindLabel(n.kind)}</small><div class='mb'>${n.desc?E(n.desc):''}</div>${dm?`<button class='mini' data-a='party' data-id='${n.id}'>🧭 Send party here</button>`:''}</div>`;
  return s;
}
function paintAtlas(el,dm){
  const list=state.atlas||[];
  let h=`<div class='card'><h2>📚 Atlas</h2><p class='hint'>${dm?'Build the world as you go. Add areas and put buildings inside them. Reveal an area to show it to the players. Private notes never go to players.':'Places your DM has revealed.'}</p>`;
  if(dm){
    h+=`<button class='mini ghost' data-a='export'>💾 Export world</button><button class='mini ghost' data-a='import'>📂 Import world</button>`;
    if(addingTo!==undefined){const par=list.find(x=>x.id===addingTo);h+=`<div class='pc'><b>New area${par?' inside '+E(par.name):''}</b><div class='row'><input id='xni' placeholder='🏰' maxlength='4' style='max-width:70px'><input id='xnn' placeholder='Name' maxlength='40'></div>${kindSel('xnk','building')}<textarea id='xnd' rows='3' placeholder='Description' maxlength='1500'></textarea><textarea id='xno' rows='2' placeholder='Private DM notes (players never see these)' maxlength='1500'></textarea><button class='mini' data-a='create'>Add</button><button class='mini ghost' data-a='cancel'>Cancel</button></div>`;}
    else h+=`<div><button data-a='addroot'>+ New top-level area</button></div>`;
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
  let h=`<div class='card'><h2>📊 Player stats</h2><p class='hint'>Change any number, then press Save. Abilities and spells show on that player's own character sheet.</p>`;
  h+=pls.length?pls.map(p=>{const s=p.sheet||{};return `<div class='pc' data-pid='${p.id}'><b>${E(p.name)}</b> - ${E(s.cls||'no class yet')}<div class='stats'>${K.map(k=>`<label class='l'>${k.toUpperCase()}<input type='number' data-k='${k}' value='${+s[k]||0}'></label>`).join('')}</div><label class='l'>Abilities and spells<textarea data-k='abilities' rows='2' maxlength='600'>${E(s.abilities)}</textarea></label><label class='l'>Notes<input data-k='notes' value='${E(s.notes)}' maxlength='1000'></label><button class='mini' data-a='pstat'>Save stats</button></div>`;}).join(''):`<p class='hint'>No players yet.</p>`;
  h+=`</div><div class='card'><h2>👹 Foes and bestiary</h2><label class='l'>Sort by</label><select id='xsort'>${[['hp','Health'],['ac','Armor (AC)'],['cr','Challenge (CR)'],['type','Type'],['name','Name']].map(o=>`<option value='${o[0]}'${sortBy===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select>`;
  const foes=(state.combat?state.combat.list.filter(x=>x.foe):[]).slice().sort(sorter());
  h+=`<h3>In the fight</h3>`+(foes.length?foes.map(f=>`<div class='pc' data-fid='${f.id}'>${E(f.icon||'👹')} <b>${E(f.name)}</b> HP ${f.hp}/${f.maxhp} · AC ${f.ac}<br>Type <input data-k='type' value='${E(f.type)}' style='width:100px' maxlength='12' placeholder='undead'> CR <input data-k='cr' value='${E(f.cr)}' style='width:70px' maxlength='5'><button class='mini' data-a='fcr'>Save</button><button class='mini ghost' data-a='fhp' data-d='-1'>-1 HP</button><button class='mini ghost' data-a='fhp' data-d='1'>+1 HP</button>${f.hidden?' 🙈':''}${f.note?`<br><small>${E(f.note)}</small>`:''}</div>`).join(''):`<p class='hint'>No foes in the fight.</p>`);
  let best=[];try{best=getBest().map((m,i)=>Object.assign({i},m));}catch(e){}
  best.sort((a,b)=>sortBy==='hp'?b.hp-a.hp:sortBy==='ac'?b.ac-a.ac:sortBy==='cr'?crv(b.cr)-crv(a.cr):sortBy==='type'?String(a.type||'zzz').localeCompare(String(b.type||'zzz'))||String(a.name).localeCompare(String(b.name)):String(a.name).localeCompare(String(b.name)));
  h+=`<h3>Saved bestiary</h3>`+(best.length?best.map(m=>`<div class='pc'>${E(m.icon)} <b>${E(m.name)}</b> HP ${m.hp} · AC ${m.ac}${m.type?' · '+E(m.type):''}${m.cr?' · CR '+E(m.cr):''}<br><button class='mini' data-a='badd' data-i='${m.i}'>Add to fight</button></div>`).join(''):`<p class='hint'>Nothing saved yet.</p>`);
  el.innerHTML=h+'</div>';
}
function paintAbilities(){
  const sp=q('#sheetPanel');if(!sp||role()==='dm')return;
  let b=q('#abBox');
  if(!b){b=document.createElement('div');b.id='abBox';b.className='pc';const sh=q('#sheet');if(sh&&sh.parentNode===sp)sp.insertBefore(b,sh);else sp.appendChild(b);}
  const mine=state.players.find(p=>p.id===myId),ab=mine&&mine.sheet&&mine.sheet.abilities;
  b.innerHTML=`<b>✨ Your abilities and spells</b><div class='mb'>${ab?E(ab):`<span class='hint'>Your DM has not added any yet.</span>`}</div>`;
}
function paint(force){
  if(typeof state==='undefined'||!state)return;
  const dm=role()==='dm',sb=q('#statsTab');
  if(sb)sb.style.display=dm?'':'none';
  const pa=q('#placeAdd');if(pa)pa.style.display=dm?'block':'none';
  paintAbilities();
  try{overlayMap();}catch(e){}
  if(!force&&busy())return;
  const a=q('#t_atlas'),s=q('#t_stats');
  if(a&&a.style.display!=='none')paintAtlas(a,dm);
  if(s&&s.style.display!=='none'){if(dm)paintStats(s);else s.style.display='none';}
}
function exportWorld(){
  const data={app:'dungeons-and-disasters',version:1,atlas:state.atlas||[],places:state.places||[]};
  const blob=new Blob([JSON.stringify(data,null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='dd-world-'+(state.code||'room')+'.json';
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);
  say('World saved to a file');
}
function importWorld(file){
  const r=new FileReader();
  r.onload=()=>{
    let d;try{d=JSON.parse(r.result);}catch(e){say('That file is not a saved world');return;}
    if(!d||!Array.isArray(d.atlas)){say('That file is not a saved world');return;}
    const pl=Array.isArray(d.places)?d.places:[];
    if(JSON.stringify({atlas:d.atlas,places:pl}).length>90000){say('That world file is too large');return;}
    if(!confirm('Replace this room\'s Atlas and map places with '+d.atlas.length+' areas and '+pl.length+' places from the file?'))return;
    send({type:'worldimport',atlas:d.atlas,places:pl});say('World loaded');
  };
  r.readAsText(file);
}
function onClick(e){
  const b=e.target.closest('button[data-a]');if(!b)return;
  const a=b.dataset.a,id=b.dataset.id;
  if(a==='addroot')addingTo=null;
  else if(a==='add')addingTo=id;
  else if(a==='cancel'){editing=null;addingTo=undefined;}
  else if(a==='edit')editing=id;
  else if(a==='create'){send({type:'atlas',parent:addingTo,name:q('#xnn').value,desc:q('#xnd').value,icon:q('#xni').value,kind:q('#xnk').value,notes:q('#xno').value});addingTo=undefined;}
  else if(a==='save'){const links=[...document.querySelectorAll('#t_atlas [data-l]')].filter(c=>c.checked).map(c=>c.dataset.l);send({type:'atlas',id,name:q('#xn').value,desc:q('#xd').value,icon:q('#xi').value,kind:q('#xk').value,notes:q('#xo').value,links});editing=null;}
  else if(a==='show')send({type:'atlasshow',id});
  else if(a==='party'){send({type:'atlasparty',id});say('The party moves');}
  else if(a==='del'){if(confirm('Delete this area and everything inside it?'))send({type:'atlasdel',id});}
  else if(a==='here'){const n=(state.atlas||[]).find(x=>x.id===id);if(n){send({type:'scene',text:n.name+(n.desc?NL+n.desc:'')});say('Scene updated');}}
  else if(a==='export'){exportWorld();}
  else if(a==='import'){q('#ximp').click();}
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
function setPlacing(on){
  placing=on;const b=q('#pbtn');
  if(b)b.textContent=on?'👆 Tap the map now (tap here to cancel)':'📌 Place on map';
  const m=q('#map');if(m)m.style.cursor=on?'crosshair':'';
}
window.mapTap=function(e){
  if(!placing||role()!=='dm')return;
  if(e.target.closest('.loc'))return;
  const svg=e.currentTarget,c=svgPt(svg,e),name=q('#pn').value.trim();
  if(!name){say('Type a place name first');return;}
  send({type:'place',name,desc:q('#pd').value,icon:q('#pi').value.trim()||'📍',x:Math.max(4,Math.min(96,c.x)),y:Math.max(5,Math.min(57,c.y))});
  q('#pn').value='';q('#pd').value='';setPlacing(false);say('Place added');
};
window.pickPlace=function(id){
  selPlace=id;selLoc=null;
  if(role()==='dm'&&state.cloc!==id)send({type:'cmove',id});else renderMap();
};
window.delPlace=function(id){if(confirm('Delete this place from the map?')){selPlace=null;send({type:'placedel',id});}};
window.pickLoc=function(i){
  selLoc=i;selPlace=null;
  if(role()==='dm'&&(i!==state.loc||state.cloc))send({type:'move',loc:i});else renderMap();
};
window.renderMap=function(){
  const t=THEMES[state.theme],M=t.map,dm=role()==='dm',L=M.locs,cur=state.loc,places=state.places||[],cloc=state.cloc||null;
  const cp=cloc?places.find(p=>p.id===cloc):null;
  let s=`<svg viewBox='0 0 100 62' onclick='mapTap(event)'><defs><linearGradient id='mg' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${M.bg[0]}'/><stop offset='1' stop-color='${M.bg[1]}'/></linearGradient></defs><rect width='100' height='62' fill='url(#mg)'/>`;
  const ds=[...M.deco];let seed=state.theme.length*7+3;
  for(let k=0;k<30;k++){seed=(seed*9301+49297)%233280;const x=seed/233280*96+2;seed=(seed*9301+49297)%233280;const y=seed/233280*56+4;s+=`<text x='${x.toFixed(1)}' y='${y.toFixed(1)}' font-size='${3+(k%4)}' opacity='.25'>${ds[k%ds.length]}</text>`;}
  LINKS.forEach(([a,b])=>{s+=`<line x1='${P[a][0]}' y1='${P[a][1]}' x2='${P[b][0]}' y2='${P[b][1]}' stroke='#fff' stroke-opacity='.6' stroke-width='.8' stroke-dasharray='2 1.6' stroke-linecap='round'/>`;});
  L.forEach((l,i)=>{const [x,y]=P[i],here=i===cur&&!cp;
    s+=`<g class='loc' onclick='pickLoc(${i})'>${here?`<circle class='pulse' cx='${x}' cy='${y}' r='6.5'/>`:''}<circle cx='${x}' cy='${y}' r='4.6' fill='${here?'#000d':'#0008'}' stroke='${here?'#ffd24d':(i===selLoc?'#fff':'#ffffffaa')}' stroke-width='${here?1.1:.6}'/><text x='${x}' y='${y+1.9}' font-size='5' text-anchor='middle'>${l[0]}</text><text x='${x}' y='${y+9}' font-size='2.7' text-anchor='middle' fill='#fff' stroke='#000' stroke-width='.7' paint-order='stroke' font-weight='700'>${esc(l[1])}</text></g>`;});
  places.forEach(p=>{const here=p.id===cloc;
    s+=`<g class='loc cplace' onclick='pickPlace("${p.id}")'>${here?`<circle class='pulse' cx='${p.x}' cy='${p.y}' r='6.5'/>`:''}<circle cx='${p.x}' cy='${p.y}' r='4.2' fill='${here?'#000d':'#0008'}' stroke='${here?'#7dff7d':(p.id===selPlace?'#fff':'#7dff7daa')}' stroke-width='${here?1.1:.6}' stroke-dasharray='1.4 .8'/><text x='${p.x}' y='${p.y+1.7}' font-size='4.4' text-anchor='middle'>${esc(p.icon||'📍')}</text><text x='${p.x}' y='${p.y+8.2}' font-size='2.7' text-anchor='middle' fill='#fff' stroke='#000' stroke-width='.7' paint-order='stroke' font-weight='700'>${esc(p.name)}</text></g>`;});
  const pm=cp?[cp.x,cp.y]:P[cur];
  s+=`<text x='${pm[0]}' y='${pm[1]-7.5}' font-size='4.2' text-anchor='middle'>👥</text></svg>`;
  $('map').innerHTML=s;
  $('maphint').textContent=dm?'You are the DM: tap any place to move the party there. Use the card above to add your own places.':'The glowing place is where your party is. Tap a place to read about it.';
  let info=cp?`<h2>📍 The party is at: ${esc(cp.icon||'📍')} ${esc(cp.name)}</h2><p>${esc(cp.desc||'')}</p>`:`<h2>📍 The party is at: ${L[cur][0]} ${esc(L[cur][1])}</h2><p>${esc(L[cur][2])}</p>`;
  const selB=selLoc!==null&&(selLoc!==cur||cp)?L[selLoc]:null,selP=selPlace&&selPlace!==cloc?places.find(p=>p.id===selPlace):null;
  if(selB)info+=`<hr style='opacity:.2'><b>${selB[0]} ${esc(selB[1])}</b><br>${esc(selB[2])}`;
  if(selP)info+=`<hr style='opacity:.2'><b>${esc(selP.icon||'📍')} ${esc(selP.name)}</b><br>${esc(selP.desc||'')}`;
  const showDel=dm&&(cp||selP);
  if(showDel){const tp=selP||cp;info+=`<div><button class='mini ghost' onclick='delPlace("${tp.id}")'>Delete ${esc(tp.name)}</button></div>`;}
  $('locinfo').innerHTML=info;
};
window.mkRead=(function(orig){return function(){const m=orig(),t=q('#mkType'),c=q('#mkCr');m.type=t?t.value.trim().slice(0,12):'';m.cr=c?c.value.trim().slice(0,5):'';return m;};})(window.mkRead);
window.foeMsg=(function(orig){return function(m){const o=orig(m);o.mtype=m.type||'';o.cr=m.cr||'';return o;};})(window.foeMsg);
window.renderBest=function(){
  const el=q('#bestiary');if(!el)return;
  const b=getBest().map((m,i)=>Object.assign({i},m));
  if(!b.length){el.innerHTML=`<p class='hint'>Nothing saved yet. Build a monster above and press Save to bestiary.</p>`;return;}
  const g={};b.forEach(m=>{const k=String(m.type||'').trim()||'Untyped';(g[k]=g[k]||[]).push(m);});
  const keys=Object.keys(g).sort((a,c)=>a==='Untyped'?1:c==='Untyped'?-1:a.localeCompare(c));
  el.innerHTML=keys.map(k=>`<h3>${E(k)} (${g[k].length})</h3>`+g[k].sort((a,c)=>crv(c.cr)-crv(a.cr)||String(a.name).localeCompare(String(c.name))).map(m=>`<div class='pc'>${E(m.icon)} <b>${E(m.name)}</b>${m.cr?' · CR '+E(m.cr):''} - HP ${m.hp}, AC ${m.ac}${m.atk?', attack +'+m.atk:''}${m.dmg?', damage '+E(m.dmg):''}${m.note?`<br><small>${E(m.note)}</small>`:''}<br><button class='mini' onclick='bestAdd(${m.i})'>Add to fight</button> <button class='mini ghost' onclick='bestDel(${m.i})'>Delete</button></div>`).join('')).join('');
};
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
  const inp=document.createElement('input');inp.type='file';inp.id='ximp';inp.accept='application/json,.json';inp.style.display='none';
  inp.addEventListener('change',()=>{if(inp.files&&inp.files[0])importWorld(inp.files[0]);inp.value='';});
  document.body.appendChild(inp);
  const tm=q('#t_map');
  if(tm)tm.insertAdjacentHTML('afterbegin',`<div class='card' id='placeAdd' style='display:none'><h2>➕ Add a place to the map</h2><p class='hint'>Type a name, press Place on map, then tap where it goes. You can add up to 20 places.</p><div class='row'><input id='pi' placeholder='📍' maxlength='4' style='max-width:70px'><input id='pn' placeholder='Place name' maxlength='30'></div><textarea id='pd' rows='2' maxlength='500' placeholder='What do the players see here?'></textarea><button id='pbtn'>📌 Place on map</button></div>`);
  const pb=q('#pbtn');if(pb)pb.addEventListener('click',()=>{if(!placing&&!q('#pn').value.trim()){say('Type a place name first');return;}setPlacing(!placing);});
  const mt=q('#mkDmg'),row=mt&&mt.closest('.row');
  if(row)row.insertAdjacentHTML('afterend',`<div class='row'><input id='mkType' placeholder='Type, like undead' maxlength='12'><input id='mkCr' placeholder='CR, like 1/2' maxlength='5'></div>`);
  try{renderBest();}catch(e){}
  try{UPDATES.unshift({id:'2026-12-26',title:'December 26',items:['Atlas areas now have an icon, a type and private DM notes. Export your world to a file and import it into a new room.','Monsters can have a Type and a CR, and the bestiary groups them by type.','Players see their own abilities and spells on their character sheet.','The DM can add places to the Map tab by tapping the map.']});showUpdates();}catch(e){}
  document.addEventListener('click',onMapClick,true);
  {const rm=window.renderMap;if(typeof rm==='function'){window.renderMap=function(){rm.apply(this,arguments);try{overlayMap();}catch(e){}};}}
  if(typeof handle==='function'){const h=handle;window.handle=function(m){h(m);if(m&&m.type==='state')paint(false);};}
  paint(false);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
