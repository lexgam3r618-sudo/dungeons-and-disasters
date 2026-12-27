(function(){
if(typeof document==='undefined')return;
let editing=null,addingTo,sortBy='hp',selNode=null,drag=null,mapPos={},draft={};
const q=s=>document.querySelector(s);
const E=s=>esc(s==null?'':s);
const NL=String.fromCharCode(10);
const KINDS=[['place','Place'],['city','City'],['building','Building'],['dungeon','Dungeon'],['wild','Wilderness'],['camp','Camp']];
const kindOpts=sel=>KINDS.map(k=>`<option value='${k[0]}'${sel===k[0]?' selected':''}>${k[1]}</option>`).join('');
const kindName=k=>(KINDS.find(x=>x[0]===k)||KINDS[0])[1];
const DEFLOCS=['🏠|Home Base|Where the party starts.','🌲|Wild Woods|Something lurks here.','🏪|Market|Buy and sell.','⛰️|High Peak|A hard climb.','🏚️|Old Ruins|Secrets inside.','💧|Lake|Calm and quiet.','🚪|Hidden Door|Leads somewhere new.'].join(NL);
function role(){try{const p=state.players.find(x=>x.id===myId);return p?p.role:'';}catch(e){return '';}}
function busy(){const e=document.activeElement;return !!drag||!!(e&&e.closest&&e.closest('.xtab')&&/INPUT|TEXTAREA|SELECT/.test(e.tagName));}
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
  if(hint)hint.textContent='Rings with icons are areas from your Atlas. Tap one to open it. 🧭 marks the party.';
  const bv=svg.viewBox&&svg.viewBox.baseVal;
  const vb=bv&&bv.width?bv:{x:0,y:0,width:100,height:60};
  const pos=layout(list),X=x=>vb.x+x/100*vb.width,Y=y=>vb.y+y/70*vb.height,fs=vb.width/32;
  let s=`<g id='xov'>`;
  list.forEach(a=>{(a.links||[]).forEach(id=>{if(pos[id])s+=`<line x1='${X(pos[a.id][0])}' y1='${Y(pos[a.id][1])}' x2='${X(pos[id][0])}' y2='${Y(pos[id][1])}' stroke='#fff' stroke-opacity='.6' stroke-width='${fs/8}' stroke-dasharray='${fs/3} ${fs/3}'/>`;});});
  list.forEach(a=>{const p=pos[a.id],here=state.atlasLoc===a.id;s+=`<g data-xa='${a.id}' transform='translate(${X(p[0])} ${Y(p[1])})' style='cursor:pointer'>${here?`<circle r='${fs*1.5}' fill='none' stroke='#7dff7d' stroke-width='${fs/6}'/>`:''}<circle r='${fs*0.9}' fill='#0008' stroke='#fff' stroke-width='${fs/8}'/><text font-size='${fs*1.1}' text-anchor='middle' dy='${fs*0.38}'>${E(a.icon||'📍')}</text><text y='${-fs*1.3}' font-size='${fs*0.9}' fill='#fff' text-anchor='middle' stroke='#000' stroke-width='${fs/12}' paint-order='stroke'>${here?'🧭 ':''}${E(a.name)}</text></g>`;});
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
    h+=`<div class='row'><input id='xi' value='${E(a.icon)}' maxlength='4' placeholder='Icon' style='max-width:80px'><input id='xn' value='${E(a.name)}' maxlength='40' placeholder='Name'></div><select id='xk'>${kindOpts(a.kind)}</select><textarea id='xd' rows='4' maxlength='1500' placeholder='What the players see'>${E(a.desc)}</textarea><label class='l'>Private DM notes (players never see these)</label><textarea id='xo' rows='3' maxlength='1500'>${E(a.notes)}</textarea><div class='hint'>Connects to:</div>`;
    h+=list.filter(x=>x.id!==a.id).map(x=>`<label style='display:block'><input type='checkbox' data-l='${x.id}' style='width:auto'${(a.links||[]).includes(x.id)?' checked':''}> ${E(x.name)}</label>`).join('')||`<p class='hint'>Add more areas to connect them.</p>`;
    h+=`<button class='mini' data-a='save' data-id='${a.id}'>Save</button><button class='mini ghost' data-a='cancel'>Cancel</button>`;
  }else{
    const ln=(a.links||[]).map(id=>list.find(x=>x.id===id)).filter(Boolean);
    h+=`<b>${E(a.icon)} ${E(a.name)}</b> <span class='hint'>${kindName(a.kind)}</span>${dm&&!a.shown?' 🙈 hidden from players':''}<div class='mb'>${a.desc?E(a.desc):`<span class='hint'>No description yet.</span>`}</div>`;
    if(dm&&a.notes)h+=`<div class='hint' style='border:1px dashed #fff5;padding:6px;border-radius:8px'>🔒 ${E(a.notes)}</div>`;
    if(ln.length)h+=`<div class='hint'>Leads to: ${ln.map(x=>E(x.name)).join(', ')}</div>`;
    if(dm)h+=`<button class='mini ghost' data-a='edit' data-id='${a.id}'>Edit</button><button class='mini ghost' data-a='add' data-id='${a.id}'>+ Inside</button><button class='mini ghost' data-a='show' data-id='${a.id}'>${a.shown?'Hide':'Reveal'}</button><button class='mini' data-a='here' data-id='${a.id}'>Show as scene</button><button class='mini ghost' data-a='del' data-id='${a.id}'>Delete</button>`;
  }
  list.filter(c=>c.parent===a.id).forEach(c=>{h+=nodeHtml(list,c,dm,d+1);});
  return h+'</div>';
}
function ln(a,b,pos,col,dash){return `<line data-a='${a}' data-b='${b}' x1='${pos[a][0]}' y1='${pos[a][1]}' x2='${pos[b][0]}' y2='${pos[b][1]}' stroke='${col}' stroke-width='.6'${dash?` stroke-dasharray='${dash}'`:''}/>`;}
function mapBlock(list,dm){
  if(!list.length)return '';
  const pos=layout(list);
  mapPos=pos;
  let s=`<h3>🗺️ Atlas map</h3><p class='hint'>${dm?'Drag areas to place them. Tap one to select it.':'Tap an area to read about it.'} 🧭 marks the party.</p><svg id='xmap' viewBox='0 0 100 70' style='width:100%;touch-action:none;background:#0004;border-radius:12px'>`;
  list.forEach(a=>{if(a.parent&&pos[a.parent])s+=ln(a.id,a.parent,pos,'#ffffff55','1 1');(a.links||[]).forEach(id=>{if(pos[id])s+=ln(a.id,id,pos,'#f5b83d','');});});
  list.forEach(a=>{const p=pos[a.id],sel=selNode===a.id,here=state.atlasLoc===a.id;s+=`<g data-n='${a.id}' transform='translate(${p[0]} ${p[1]})' style='cursor:pointer'>${here?`<circle r='4.4' fill='none' stroke='#7dff7d' stroke-width='.7'/>`:''}<circle r='2.6' fill='${sel?'#fff':'#f5b83d'}'/>${a.icon?`<text font-size='3.6' text-anchor='middle' dy='1.3'>${E(a.icon)}</text>`:''}<text y='-4' font-size='3' fill='#fff' text-anchor='middle'>${here?'🧭 ':''}${E(a.name)}</text></g>`;});
  s+='</svg>';
  const n=list.find(x=>x.id===selNode);
  if(n)s+=`<div class='pc'><b>${E(n.icon)} ${E(n.name)}</b> <span class='hint'>${kindName(n.kind)}</span><div class='mb'>${n.desc?E(n.desc):''}</div>${dm&&n.notes?`<div class='hint'>🔒 ${E(n.notes)}</div>`:''}${dm?`<button class='mini' data-a='party' data-id='${n.id}'>🧭 Send party here</button>`:''}</div>`;
  return s;
}
function paintAtlas(el,dm){
  const list=state.atlas||[];
  let h=`<div class='card'><h2>📚 Atlas</h2><p class='hint'>${dm?'Build the world as you go. Add areas and put buildings inside them. Reveal an area to show it to the players.':'Places your DM has revealed.'}</p>`;
  if(dm){
    if(addingTo!==undefined){const par=list.find(x=>x.id===addingTo);h+=`<div class='pc'><b>New area${par?' inside '+E(par.name):''}</b><div class='row'><input id='xni' placeholder='Icon' maxlength='4' style='max-width:80px'><input id='xnn' placeholder='Name' maxlength='40'></div><select id='xnk'>${kindOpts('place')}</select><textarea id='xnd' rows='3' placeholder='Description' maxlength='1500'></textarea><button class='mini' data-a='create'>Add</button><button class='mini ghost' data-a='cancel'>Cancel</button></div>`;}
    else h+=`<button data-a='addroot'>+ New top-level area</button>`;
    h+=`<div><button class='mini ghost' data-a='export'>⬇️ Save world to file</button><button class='mini ghost' data-a='import'>⬆️ Load world from file</button><input type='file' id='ximp' accept='.json,application/json' style='display:none'></div>`;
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
  best.sort(sorter());
  h+=`<h3>Saved bestiary</h3>`+(best.length?best.map(m=>`<div class='pc'>${E(m.icon)} <b>${E(m.name)}</b> HP ${m.hp} · AC ${m.ac}${m.cr?' · CR '+E(m.cr):''}${m.type?' · '+E(m.type):''}<br><button class='mini' data-a='badd' data-i='${m.i}'>Add to fight</button></div>`).join(''):`<p class='hint'>Nothing saved yet.</p>`);
  el.innerHTML=h+'</div>';
}
function paintThemes(el){
  const v=(k,df)=>E(draft[k]!==undefined?draft[k]:df);
  const ct=state.customThemes||{},keys=Object.keys(ct);
  let h=`<div class='card'><h2>🎨 Your themes</h2><p class='hint'>Themes you make live in this room. Save your world to a file in the Atlas tab to keep them.</p>`;
  h+=keys.length?keys.map(k=>`<div class='pc'><b>${E(ct[k].n)}</b>${state.theme===k?' (in use)':''}<br><button class='mini' data-a='usetheme' data-id='${k}'>Use this theme</button><button class='mini ghost' data-a='deltheme' data-id='${k}'>Delete</button></div>`).join(''):`<p class='hint'>No custom themes yet.</p>`;
  h+=`</div><div class='card'><h2>➕ Make a new theme</h2><div class='row'><input data-d='thi' value='${v('thi','🎲')}' maxlength='4' style='max-width:80px' placeholder='Icon'><input data-d='thn' value='${v('thn','')}' maxlength='24' placeholder='Theme name'></div>`;
  h+=`<div class='row'><label class='l'>Page<input type='color' data-d='thbg' value='${v('thbg','#1b1a2e')}'></label><label class='l'>Panels<input type='color' data-d='thpanel' value='${v('thpanel','#2a2850')}'></label><label class='l'>Accent<input type='color' data-d='thacc' value='${v('thacc','#f5b83d')}'></label><label class='l'>Map color 1<input type='color' data-d='thm1' value='${v('thm1','#2d4a2b')}'></label><label class='l'>Map color 2<input type='color' data-d='thm2' value='${v('thm2','#6b8a3f')}'></label></div>`;
  h+=`<label class='l'>Map decorations (a few emoji)</label><input data-d='thdeco' value='${v('thdeco','🌲⛰️🌿')}' maxlength='12'><label class='l'>Character classes, separated by commas</label><input data-d='thcls' value='${v('thcls','Warrior, Scout, Healer, Trickster')}'><label class='l'>Story ideas, one per line</label><textarea data-d='thhooks' rows='3'>${v('thhooks','Something strange is happening in town.')}</textarea><label class='l'>Seven places on the map, one per line: icon|name|description</label><textarea data-d='thlocs' rows='7'>${v('thlocs',DEFLOCS)}</textarea><button data-a='mktheme'>Create theme</button></div>`;
  el.innerHTML=h;
}
function syncAbil(){
  const box=q('#myAbilBox'),ta=q('#myAbilT');
  if(!box||!ta)return;
  const me=state.players.find(x=>x.id===myId);
  box.style.display=me&&me.role==='player'?'block':'none';
  if(me&&me.sheet&&document.activeElement!==ta&&ta.value!==(me.sheet.abilities||''))ta.value=me.sheet.abilities||'';
}
function paint(force){
  if(typeof state==='undefined'||!state)return;
  const dm=role()==='dm';
  try{overlayMap();}catch(e){}
  ['statsTab','themeTab'].forEach(i=>{const b=q('#'+i);if(b)b.style.display=dm?'':'none';});
  syncAbil();
  if(!force&&busy())return;
  const a=q('#t_atlas'),s=q('#t_stats'),t=q('#t_themes');
  if(a&&a.style.display!=='none')paintAtlas(a,dm);
  if(s&&s.style.display!=='none'){if(dm)paintStats(s);else s.style.display='none';}
  if(t&&t.style.display!=='none'){if(dm)paintThemes(t);else t.style.display='none';}
}
function exportWorld(){
  const data={v:1,atlas:state.atlas||[],loc:state.atlasLoc||null,themes:Object.values(state.customThemes||{}).map(t=>t.src).filter(Boolean)};
  const u=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  const l=document.createElement('a');l.href=u;l.download='dungeons-world.json';document.body.appendChild(l);l.click();l.remove();
  setTimeout(()=>URL.revokeObjectURL(u),2000);say('World saved');
}
function onClick(e){
  const b=e.target.closest('button[data-a]');if(!b)return;
  const a=b.dataset.a,id=b.dataset.id;
  if(a==='addroot')addingTo=null;
  else if(a==='add')addingTo=id;
  else if(a==='cancel'){editing=null;addingTo=undefined;}
  else if(a==='edit')editing=id;
  else if(a==='create'){send({type:'atlas',parent:addingTo,name:q('#xnn').value,desc:q('#xnd').value,icon:q('#xni').value,kind:q('#xnk').value});addingTo=undefined;}
  else if(a==='save'){const links=[...document.querySelectorAll('#t_atlas [data-l]')].filter(c=>c.checked).map(c=>c.dataset.l);send({type:'atlas',id,name:q('#xn').value,desc:q('#xd').value,icon:q('#xi').value,kind:q('#xk').value,notes:q('#xo').value,links});editing=null;}
  else if(a==='show')send({type:'atlasshow',id});
  else if(a==='party'){send({type:'atlasparty',id});say('The party moves');}
  else if(a==='del'){if(confirm('Delete this area and everything inside it?'))send({type:'atlasdel',id});}
  else if(a==='here'){const n=(state.atlas||[]).find(x=>x.id===id);if(n){send({type:'scene',text:n.name+(n.desc?NL+n.desc:'')});say('Scene updated');}}
  else if(a==='export'){exportWorld();return;}
  else if(a==='import'){if(confirm('Loading a file replaces the current Atlas. Continue?'))q('#ximp').click();return;}
  else if(a==='usetheme'){send({type:'theme',theme:id});say('Theme changed');}
  else if(a==='deltheme'){if(confirm('Delete this theme?'))send({type:'deltheme',key:id});}
  else if(a==='mktheme'){
    const o={};document.querySelectorAll('#t_themes [data-d]').forEach(i=>{o[i.dataset.d]=i.value;});
    if(!String(o.thn||'').trim()){say('Give the theme a name');return;}
    send({type:'addtheme',theme:{name:o.thn,icon:o.thi,bg:o.thbg,panel:o.thpanel,accent:o.thacc,mbg1:o.thm1,mbg2:o.thm2,deco:o.thdeco,classes:String(o.thcls||'').split(',').map(s=>s.trim()).filter(Boolean),hooks:String(o.thhooks||'').split(NL).map(s=>s.trim()).filter(Boolean),locs:String(o.thlocs||'').split(NL).filter(l=>l.trim()).map(l=>l.split('|').map(s=>s.trim()))}});
    draft={};say('Theme created');
  }
  else if(a==='pstat'){const pc=b.closest('[data-pid]'),o={type:'stat',id:pc.dataset.pid};pc.querySelectorAll('[data-k]').forEach(i=>{o[i.dataset.k]=i.value;});send(o);say('Stats saved');}
  else if(a==='fcr'){const pc=b.closest('[data-fid]');send({type:'foeset',id:pc.dataset.fid,cr:pc.querySelector('[data-k=cr]').value,type2:pc.querySelector('[data-k=type]').value});say('Saved');}
  else if(a==='fhp'){const pc=b.closest('[data-fid]');send({type:'foehp',id:pc.dataset.fid,delta:+b.dataset.d});}
  else if(a==='badd'){bestAdd(+b.dataset.i);}
  paint(true);
}
function onChange(e){
  if(e.target.id==='xsort'){sortBy=e.target.value;paint(true);return;}
  if(e.target.id==='ximp'){
    const f=e.target.files[0];if(!f)return;
    const r=new FileReader();
    r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.atlas))throw new Error('bad');send({type:'atlasimport',atlas:d.atlas,loc:d.loc,themes:d.themes});say('World loaded');}catch(x){say('That file is not a saved world');}};
    r.readAsText(f);
  }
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
  nav.insertAdjacentHTML('beforeend',`<button class='ghost' id='atlasTab' data-x='atlas'>📚 Atlas</button><button class='ghost' id='statsTab' data-x='stats' style='display:none'>📊 Stats and foes</button><button class='ghost' id='themeTab' data-x='themes' style='display:none'>🎨 Themes</button>`);
  ['atlas','stats','themes'].forEach(n=>{const s=document.createElement('section');s.className='tab xtab';s.id='t_'+n;s.style.display='none';s.addEventListener('click',onClick);s.addEventListener('change',onChange);s.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.d)draft[e.target.dataset.d]=e.target.value;});game.appendChild(s);});
  const at=q('#t_atlas');
  at.addEventListener('pointerdown',onDown);at.addEventListener('pointermove',onMove);at.addEventListener('pointerup',onUp);at.addEventListener('pointercancel',onUp);
  document.addEventListener('click',onMapClick,true);
  nav.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const x=b.dataset.x;
    document.querySelectorAll('.xtab').forEach(s=>{s.style.display='none';});
    ['atlasTab','statsTab','themeTab'].forEach(i=>q('#'+i).classList.remove('on'));
    if(x){nav.querySelectorAll('button').forEach(k=>k.classList.remove('on'));document.querySelectorAll('.tab:not(.xtab)').forEach(s=>{s.style.display='none';});q('#t_'+x).style.display='block';b.classList.add('on');paint(true);}
  });
  const sp=q('#sheetPanel');
  if(sp){sp.insertAdjacentHTML('beforeend',`<div id='myAbilBox' style='display:none'><label class='l'>My abilities and spells</label><textarea id='myAbilT' rows='3' maxlength='600' placeholder='Spells, special moves, gear'></textarea><button class='mini' id='myAbilB'>Save abilities</button></div>`);
    q('#myAbilB').addEventListener('click',()=>{send({type:'myabil',text:q('#myAbilT').value});say('Abilities saved');});}
  const mn=q('#mkNote');
  if(mn)mn.insertAdjacentHTML('beforebegin',`<div class='row'><input id='mkType' placeholder='Type (undead, beast)' maxlength='12'><input id='mkCr' placeholder='CR (1/2, 3)' maxlength='5'></div>`);
  if(typeof foeMsg==='function'){const f0=foeMsg;window.foeMsg=function(m){const o=f0(m);o.cr=m.cr||'';o.ftype=m.type||'';return o;};}
  if(typeof mkRead==='function'){const r0=mkRead;window.mkRead=function(){const m=r0(),t=q('#mkType'),c=q('#mkCr');m.type=t?t.value.trim().slice(0,12):'';m.cr=c?c.value.trim().slice(0,5):'';return m;};}
  if(typeof handle==='function'){const h=handle;window.handle=function(m){if(m&&m.type==='state'&&m.state&&m.state.customThemes){try{Object.keys(m.state.customThemes).forEach(k=>{THEMES[k]=m.state.customThemes[k];});}catch(x){}}h(m);if(m&&m.type==='state')paint(false);};}
  paint(false);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
