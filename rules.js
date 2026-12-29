(function(){
if(typeof document==='undefined')return;
var CONDS=['poisoned','prone','stunned','blinded','frightened','charmed','restrained','paralyzed','invisible','concentrating','unconscious','burning'];
var XPT=[0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];
function lvl(xp){var l=1;for(var i=0;i<XPT.length;i++)if(xp>=XPT[i])l=i+1;return l;}
function X(s){s=s==null?'':s;return (typeof esc==='function')?esc(s):String(s);}
function say(t){try{if(typeof toast==='function')toast(t);}catch(e){}}
function me(){try{return state.players.find(function(p){return p.id===myId;});}catch(e){return null;}}
function isDm(){var m=me();return !!m&&m.role==='dm';}
function $(id){return document.getElementById(id);}
function players(){return state.players.filter(function(p){return p.role==='player';});}
var sel=null,openD={},invDirty=false,sizeInit=false;
function chips(c){return (c||[]).map(function(x){return '<span class="cond">'+X(x)+'</span>';}).join('');}
function hpb(hp,max){var pct=max>0?Math.max(0,Math.min(100,hp/max*100)):0;return '<div class="hpb"><i style="width:'+pct+'%"></i></div>';}
function dsHtml(p){
  var s=p.sheet;if(!s||s.hp>0)return '';
  var dots=function(n,c){var o='';for(var i=0;i<3;i++)o+='<span class="dd '+(i<n?c:'')+'"></span>';return o;};
  return '<div class="ds"><b>Down!</b> Death saves: successes '+dots(s.dsS,'ok')+' failures '+dots(s.dsF,'bad')+'<br><button class="mini" data-rl="ds" data-id="'+p.id+'" data-k="s">Success</button><button class="mini ghost" data-rl="ds" data-id="'+p.id+'" data-k="f">Failure</button><button class="mini ghost" data-rl="ds" data-id="'+p.id+'" data-k="r">Reset</button></div>';
}
function condBtns(id,have){
  return CONDS.map(function(c){return '<button class="mini ghost condbtn'+((have||[]).indexOf(c)>=0?' on':'')+'" data-rl="cond" data-id="'+id+'" data-c="'+c+'">'+c+'</button>';}).join('');
}
function dmHtml(){
  var pl=players();
  var h=pl.length?pl.map(function(p){
    var s=p.sheet||{hp:0,maxhp:0,ac:0,gold:0,xp:0,slots:[]};
    var sl=(s.slots||[]).map(function(l,i){return l.max>0?'L'+(i+1)+' '+(l.max-l.used)+'/'+l.max:'';}).filter(Boolean).join(', ');
    var o='<div class="pc"><b>'+X(p.name)+'</b> <small>'+X(s.cls||'')+' - HP '+s.hp+'/'+s.maxhp+' - AC '+s.ac+' - Gold '+s.gold+' - XP '+s.xp+' (level '+lvl(s.xp)+')</small>'+hpb(s.hp,s.maxhp);
    o+='<div class="row2">'+[10,5,1].map(function(n){return '<button class="mini" data-rl="dmg" data-id="'+p.id+'" data-n="'+n+'">-'+n+'</button>';}).join('')+[1,5,10].map(function(n){return '<button class="mini ghost" data-rl="dmg" data-id="'+p.id+'" data-n="'+(-n)+'">+'+n+'</button>';}).join('')+'<button class="mini" data-rl="dmgc" data-id="'+p.id+'" data-sign="1">Hurt custom</button><button class="mini ghost" data-rl="dmgc" data-id="'+p.id+'" data-sign="-1">Heal custom</button></div>';
    if((p.conds||[]).length)o+='<div class="condrow">'+chips(p.conds)+'</div>';
    o+='<details data-d="'+p.id+'"'+(openD[p.id]?' open':'')+'><summary>Conditions</summary>'+condBtns(p.id,p.conds)+'</details>';
    if(sl)o+='<div class="hint">Spell slots left: '+sl+'</div>';
    if(s.inventory)o+='<div class="hint">Pack: '+X(s.inventory)+'</div>';
    return o+dsHtml(p)+'</div>';
  }).join(''):'<p class="hint">No players yet.</p>';
  var foes=state.combat?state.combat.list.filter(function(f){return f.foe;}):[];
  if(foes.length){
    h+='<h3>Foes</h3>'+foes.map(function(f){return '<div class="pc"><b>'+X(f.name)+'</b> <small>HP '+f.hp+'/'+f.maxhp+'</small>'+((f.conds||[]).length?'<div class="condrow">'+chips(f.conds)+'</div>':'')+'<details data-d="'+f.id+'"'+(openD[f.id]?' open':'')+'><summary>Conditions</summary>'+condBtns(f.id,f.conds)+'</details></div>';}).join('');
  }
  return h;
}
function mineHtml(){
  var p=me();if(!p||!p.sheet)return '';
  var s=p.sheet,any=false;
  var o='<div class="hint">Gold <b>'+s.gold+'</b> - XP <b>'+s.xp+'</b> (level '+lvl(s.xp)+')</div>'+hpb(s.hp,s.maxhp);
  if((p.conds||[]).length)o+='<div class="condrow">'+chips(p.conds)+'</div>';
  o+=dsHtml(p);
  o+='<h3>Spell slots</h3>';
  (s.slots||[]).forEach(function(l,i){
    if(l.max>0)any=true;
    var d='';for(var k=0;k<l.max;k++)d+='<button class="sdot'+(k<l.used?' used':'')+'" data-rl="sdot" data-lvl="'+(i+1)+'" data-i="'+k+'" aria-label="Slot"></button>';
    o+='<div class="slotrow"><span>Level '+(i+1)+'</span>'+d+'<button class="mini ghost" data-rl="smax" data-lvl="'+(i+1)+'" data-d="-1">-</button><button class="mini ghost" data-rl="smax" data-lvl="'+(i+1)+'" data-d="1">+</button></div>';
  });
  if(!any)o+='<p class="hint">Spellcasters: press + to add slots. Tap a slot to mark it used.</p>';
  return o;
}
function tokInfo(){
  var out=[],b=state.bmap;if(!b)return out;
  players().forEach(function(p,i){var ps=b.pos[p.id];if(ps)out.push({id:p.id,name:p.name,x:ps.x,y:ps.y,foe:false,i:i,hp:p.sheet?p.sheet.hp:0,maxhp:p.sheet?p.sheet.maxhp:0});});
  if(state.combat)state.combat.list.forEach(function(f){if(!f.foe)return;var ps=b.pos[f.id];if(ps)out.push({id:f.id,name:f.name,x:ps.x,y:ps.y,foe:true,hidden:!!f.hidden,hp:f.hp,maxhp:f.maxhp});});
  return out;
}
function label(n){
  var m=/^(.*?)(?: (\d+))?$/.exec(String(n)),w=m[1].split(/\s+/).filter(Boolean);
  return (w.length>1?w[0].charAt(0)+w[1].charAt(0):w[0]?w[0].slice(0,2):'?').toUpperCase()+(m[2]||'');
}
var PCOL=['#3b82f6','#10b981','#a855f7','#f59e0b'];
function mapSvg(tk){
  var b=state.bmap,C=40,W=b.w*C,H=b.h*C,s='<svg id="bmSvg" viewBox="0 0 '+W+' '+H+'" style="width:100%;display:block;touch-action:manipulation;border-radius:10px;background:#000a">';
  if(b.bg)s+='<image href="'+X(b.bg)+'" x="0" y="0" width="'+W+'" height="'+H+'" preserveAspectRatio="xMidYMid slice"/>';
  for(var i=0;i<=b.w;i++)s+='<line x1="'+i*C+'" y1="0" x2="'+i*C+'" y2="'+H+'" stroke="#fff" stroke-opacity=".28"/>';
  for(var j=0;j<=b.h;j++)s+='<line x1="0" y1="'+j*C+'" x2="'+W+'" y2="'+j*C+'" stroke="#fff" stroke-opacity=".28"/>';
  var cur=state.combat&&state.combat.list[state.combat.turn]?state.combat.list[state.combat.turn].id:null;
  tk.forEach(function(t){
    var cx=t.x*C+C/2,cy=t.y*C+C/2,col=t.foe?'#dc2626':PCOL[t.i%4];
    if(t.id===cur)s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(C/2-1)+'" fill="none" stroke="#ffd24d" stroke-width="3"/>';
    s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(C/2-5)+'" fill="'+col+'" stroke="#000" stroke-width="2"'+(t.hidden?' opacity=".5"':'')+(t.hp===0&&!t.foe?' fill-opacity=".45"':'')+'/>';
    s+='<text x="'+cx+'" y="'+(cy+5)+'" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" stroke="#000" stroke-width=".6" style="pointer-events:none">'+X(label(t.name))+'</text>';
    if(t.id===sel)s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(C/2-1)+'" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/>';
  });
  return s+'</svg>';
}
function legend(tk){
  return tk.map(function(t){return '<span class="lg"><i style="background:'+(t.foe?'#dc2626':PCOL[t.i%4])+'"></i>'+X(label(t.name))+' '+X(t.name)+' <small>'+t.hp+'/'+t.maxhp+'</small>'+(t.hidden?' (hidden)':'')+'</span>';}).join('');
}
function cellTap(x,y){
  var tk=tokInfo(),dm=isDm(),hit=tk.filter(function(t){return t.x===x&&t.y===y;})[0];
  var can=function(t){return dm||t.id===myId;};
  if(hit&&can(hit)){sel=sel===hit.id?null:hit.id;mapUpdate();return;}
  if(sel&&!hit){var st=tk.filter(function(t){return t.id===sel;})[0];if(st&&can(st)){send({type:'tmove',id:sel,x:x,y:y});return;}sel=null;}
  if(hit)say(hit.name+' ('+hit.hp+'/'+hit.maxhp+')');
}
function card(id,host,html,first){
  var h=$(host);if(!h)return null;
  var c=$(id);
  if(!c){c=document.createElement('div');c.className='card';c.id=id;c.innerHTML=html||'';h.insertAdjacentElement(first?'afterbegin':'beforeend',c);}
  return c;
}
function setHtml(el,h){if(el&&el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h;}}
function mapUpdate(){
  var c=$('bmCard');if(!c)return;
  var b=state.bmap,on=!!(b&&b.on);
  c.style.display=on?'block':'none';
  if(!on)return;
  var tk=tokInfo();
  if(sel&&!tk.some(function(t){return t.id===sel;}))sel=null;
  setHtml($('bmWrap'),mapSvg(tk));
  setHtml($('bmLegend'),legend(tk));
  var hint=$('bmHint');if(hint)hint.textContent=isDm()?'Tap any token, then tap a square to move it.':'Tap your token, then tap a square to move it.';
}
function picUpdate(){
  var c=$('picCard');if(!c)return;
  var u=state.sceneImg;c.style.display=u?'block':'none';
  if(u)setHtml($('picBox'),'<a href="'+X(u)+'" target="_blank" rel="noopener noreferrer"><img src="'+X(u)+'" alt="Picture from the DM" referrerpolicy="no-referrer" style="width:100%;border-radius:12px;display:block" onerror="this.replaceWith(document.createTextNode(\'This picture could not load.\'))"></a><p class="hint">Tap the picture to open it bigger.</p>');
}
function decorConds(){
  var m={};
  state.players.forEach(function(p){m[p.name]=p.conds||[];});
  if(state.combat)state.combat.list.forEach(function(f){if(f.foe)m[f.name]=f.conds||[];});
  ['#party .pc','#board .pc'].forEach(function(sel2){
    document.querySelectorAll(sel2).forEach(function(pc){
      var b=pc.querySelector('b');if(!b||pc.querySelector('.condrow'))return;
      var c=m[b.textContent.trim()];if(!c||!c.length)return;
      pc.insertAdjacentHTML('beforeend','<div class="condrow">'+chips(c)+'</div>');
    });
  });
}
function build(){
  var dm=isDm();
  var t=$('t_play');
  if(t&&!$('bmCard')){
    var c1=card('bmCard','t_play','<h2>Battle map</h2><div id="bmWrap"></div><p class="hint" id="bmHint"></p><div id="bmLegend" class="legend"></div>',true);if(c1)c1.style.display='none';
    var c2=card('picCard','t_play','<div id="picBox"></div>',true);if(c2)c2.style.display='none';
  }
  var d=$('t_dm');
  if(d&&!$('rlCtl')){
    card('picCtl','t_dm','<h2>Picture and battle map</h2><label class="l">Picture link (starts with https://)</label><div class="row"><input id="picUrl" placeholder="https://..." maxlength="280"><button class="mini" data-rl="pic">Show to players</button><button class="mini ghost" data-rl="picclear">Hide picture</button></div><hr><div class="row"><button class="mini" id="bmTgl" data-rl="bmtoggle">Turn battle map on</button><button class="mini ghost" data-rl="bmreset">Reset tokens</button></div><div class="row"><label class="l">Columns <input id="bmW" type="number" min="6" max="24" value="12" style="width:80px"></label><label class="l">Rows <input id="bmH" type="number" min="4" max="16" value="8" style="width:80px"></label><button class="mini" data-rl="bmsize">Apply size</button></div><label class="l">Map background link (optional)</label><div class="row"><input id="bmBg" placeholder="https://..." maxlength="280"><button class="mini" data-rl="bmbg">Set</button><button class="mini ghost" data-rl="bmbgclear">Clear</button></div><p class="hint">Only https:// links work. Players and monsters get tokens on the map. Players move their own token. You move everything.</p>',true);
    card('rlCtl','t_dm','<h2>Party controls</h2><div class="row"><input id="rlXp" type="number" min="0" placeholder="XP each"><input id="rlGold" type="number" min="0" placeholder="Gold each"><button class="mini" data-rl="award">Give to party</button></div><div class="row"><button class="mini ghost" data-rl="rest" data-k="short">Short rest</button><button class="mini ghost" data-rl="rest" data-k="long">Long rest</button></div><div class="row"><input id="rlAmt" type="number" min="1" placeholder="Custom amount"></div><div id="rlList"></div>',true);
  }
  var sp=$('sheetPanel');
  if(sp&&!$('myExtras')){
    var m=document.createElement('div');m.className='card';m.id='myExtras';m.innerHTML='<h2>Your adventurer</h2><div id="mxDyn"></div><label class="l">Pack and items</label><textarea id="mxInv" rows="3" maxlength="800" placeholder="Rope, torch, healing potion..."></textarea><button class="mini" data-rl="invsave">Save pack</button>';
    sp.insertAdjacentElement('afterend',m);
    $('mxInv').addEventListener('input',function(){invDirty=true;});
  }
}
function update(){
  build();
  var dm=isDm(),p=me();
  ['picCtl','rlCtl'].forEach(function(i){var e=$(i);if(e)e.style.display=dm?'block':'none';});
  var mx=$('myExtras');
  if(mx){
    var show=!dm&&p&&p.sheet;mx.style.display=show?'block':'none';
    if(show){
      setHtml($('mxDyn'),mineHtml());
      var ta=$('mxInv');
      if(ta&&!invDirty&&document.activeElement!==ta&&ta.value!==(p.sheet.inventory||''))ta.value=p.sheet.inventory||'';
    }
  }
  if(dm){
    setHtml($('rlList'),dmHtml());
    var b=state.bmap;
    var tg=$('bmTgl');if(tg)tg.textContent=b&&b.on?'Turn battle map off':'Turn battle map on';
    if(b&&!sizeInit){sizeInit=true;if($('bmW'))$('bmW').value=b.w;if($('bmH'))$('bmH').value=b.h;}
  }
  mapUpdate();picUpdate();decorConds();
}
function https(u){u=String(u||'').trim();if(!/^https:\/\/\S{3,270}$/.test(u)){say('Use a link that starts with https://');return '';}return u;}
function val(id){var e=$(id);return e?e.value:'';}
function onClick(e){
  var sv=e.target.closest&&e.target.closest('#bmSvg');
  if(sv&&state&&state.bmap){
    var r=sv.getBoundingClientRect(),b=state.bmap;
    cellTap(Math.max(0,Math.min(b.w-1,Math.floor((e.clientX-r.left)/r.width*b.w))),Math.max(0,Math.min(b.h-1,Math.floor((e.clientY-r.top)/r.height*b.h))));
    return;
  }
  var bt=e.target.closest&&e.target.closest('button');if(!bt)return;
  var a=bt.dataset.rl;if(!a)return;
  var p=me(),id=bt.dataset.id;
  if(a==='dmg')send({type:'dmg',id:id,amount:+bt.dataset.n});
  else if(a==='dmgc'){var n=parseInt(val('rlAmt'));if(!n||n<1){say('Type a custom amount first');return;}send({type:'dmg',id:id,amount:n*(+bt.dataset.sign)});}
  else if(a==='cond')send({type:'cond',id:id,cond:bt.dataset.c});
  else if(a==='award'){var xp=parseInt(val('rlXp'))||0,g=parseInt(val('rlGold'))||0;if(!xp&&!g){say('Type XP or gold first');return;}send({type:'award',xp:xp,gold:g});$('rlXp').value='';$('rlGold').value='';}
  else if(a==='rest')send({type:'rest',kind:bt.dataset.k});
  else if(a==='ds'){var t=state.players.find(function(x){return x.id===id;}),s=t&&t.sheet;if(!s)return;var k=bt.dataset.k,o={type:'dsave'};if(isDm())o.id=id;if(k==='s')o.s=s.dsS+1;else if(k==='f')o.f=s.dsF+1;else{o.s=0;o.f=0;}send(o);}
  else if(a==='sdot'&&p&&p.sheet){var l=p.sheet.slots[+bt.dataset.lvl-1],i=+bt.dataset.i;send({type:'slot',lvl:+bt.dataset.lvl,used:i<l.used?i:i+1});}
  else if(a==='smax'&&p&&p.sheet){var l2=p.sheet.slots[+bt.dataset.lvl-1];send({type:'slot',lvl:+bt.dataset.lvl,max:Math.max(0,Math.min(9,l2.max+(+bt.dataset.d)))});}
  else if(a==='invsave'){send({type:'inv',text:val('mxInv')});invDirty=false;say('Pack saved');}
  else if(a==='pic'){var u=https(val('picUrl'));if(u)send({type:'sceneimg',url:u});}
  else if(a==='picclear')send({type:'sceneimg',url:''});
  else if(a==='bmtoggle')send({type:'bmapset',on:!(state.bmap&&state.bmap.on)});
  else if(a==='bmreset')send({type:'bmapreset'});
  else if(a==='bmsize')send({type:'bmapset',w:parseInt(val('bmW'))||12,h:parseInt(val('bmH'))||8});
  else if(a==='bmbg'){var u2=https(val('bmBg'));if(u2)send({type:'bmapset',bg:u2});}
  else if(a==='bmbgclear')send({type:'bmapset',bg:''});
}
document.addEventListener('click',onClick);
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.dataset&&d.dataset.d)openD[d.dataset.d]=d.open;},true);
var CSS=".cond{display:inline-block;padding:2px 9px;border-radius:999px;background:#8b1e3f;color:#fff;font-size:.74rem;margin:3px 4px 0 0;text-shadow:none}"
+".condrow{margin-top:4px}"
+".hpb{height:8px;border-radius:6px;background:#0008;border:1px solid #000a;margin:5px 0;overflow:hidden}.hpb i{display:block;height:100%;background:linear-gradient(90deg,#d33,#4c4)}"
+".row2{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}"
+".condbtn{margin:3px 4px 0 0;padding:4px 10px;font-size:.78rem}"
+"details summary{cursor:pointer;margin-top:6px}"
+".ds{margin-top:8px;padding:8px;border:1px dashed #d33;border-radius:10px}"
+".dd{display:inline-block;width:14px;height:14px;border-radius:50%;border:2px solid #fff;margin:0 3px;vertical-align:middle}.dd.ok{background:#4c4}.dd.bad{background:#d33}"
+".slotrow{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:6px 0}.slotrow span{min-width:64px}"
+".sdot{width:28px;height:28px;min-height:0!important;padding:0!important;border-radius:50%!important;background:var(--gold)!important;border:2px solid #000!important}.sdot.used{background:transparent!important;border:2px dashed var(--gold)!important}"
+".legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:.85rem}.lg i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:5px;vertical-align:middle;border:1px solid #000}"
+"#bmSvg{cursor:pointer}";
function init(){
  if($('rules-css'))return;
  var st=document.createElement('style');st.id='rules-css';st.textContent=CSS;document.head.appendChild(st);
  if(typeof window.render==='function'){var rr=window.render;window.render=function(){try{rr();}finally{try{if(state&&state.players)update();}catch(e){}}};}
  try{UPDATES.unshift({id:'2026-12-29c',title:'December 29, evening',items:['New character extras: gold, XP and level, spell slots, death saves and a pack for items.','The DM can hurt, heal, give conditions, hand out XP and gold, and call short or long rests.','The DM can show a picture to everyone and turn on a battle map with movable tokens.']});showUpdates();}catch(e){}
  try{if(state&&state.players)update();}catch(e){}
}
window.ddRules={dmHtml:dmHtml,mineHtml:mineHtml,mapSvg:mapSvg,tokInfo:tokInfo,label:label,lvl:lvl};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
