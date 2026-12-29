(function(){
if(typeof document==='undefined')return;
var CONDS=['poisoned','prone','stunned','blinded','frightened','charmed','restrained','paralyzed','invisible','concentrating','unconscious','burning'];
var LV=[0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];
function X(s){s=s==null?'':s;return (typeof esc==='function')?esc(s):String(s);}
function say(t){try{if(typeof toast==='function')toast(t);}catch(e){}}
function me(){try{return state.players.find(function(p){return p.id===myId;});}catch(e){return null;}}
function isDm(){var m=me();return !!m&&m.role==='dm';}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
function level(xp){var l=1;for(var i=0;i<LV.length;i++)if(xp>=LV[i])l=i+1;return l;}
function badges(c){return (c||[]).map(function(x){return '<span class="cb">'+X(cap(x))+'</span>';}).join('');}
function pips(n,filled,cls){var s='';for(var i=0;i<n;i++)s+='<i class="pip '+cls+(i<filled?' on':'')+'"></i>';return s;}
function lastDmg(){var L=state.log||[];for(var i=L.length-1;i>=0;i--){var r=L[i].r;if(r&&/damage/i.test(r.label||''))return {n:r.total,label:r.label};}return null;}
function lvlLine(sh){var l=level(sh.xp||0),nx=LV[l]||0;return 'Gold <b>'+(sh.gold||0)+'</b> &middot; XP <b>'+(sh.xp||0)+'</b> &middot; Level <b>'+l+'</b>'+(nx?' ('+((sh.xp||0))+' of '+nx+' XP for the next level)':' (top level)');}
function slotsHtml(sh){
  var h='';
  for(var L=1;L<=5;L++){
    var l=(sh.slots&&sh.slots[L-1])||{max:0,used:0},left=l.max-l.used;
    h+='<div class="slotrow"><b>Level '+L+'</b> '+pips(l.max,left,'sl')+' <span class="hint" style="margin:0">'+left+' of '+l.max+' left</span><button class="mini" data-r="use" data-l="'+L+'">Use</button><button class="mini ghost" data-r="back" data-l="'+L+'">Restore</button><button class="mini ghost" data-r="maxdn" data-l="'+L+'" aria-label="Fewer slots">-</button><button class="mini ghost" data-r="maxup" data-l="'+L+'" aria-label="More slots">+</button></div>';
  }
  return h;
}
function dsHtml(sh,id){
  var d=id?' data-id="'+id+'"':'';
  var state2=(sh.dsF>=3)?'<span class="cb" style="background:#b91c1c">Fallen</span>':'';
  return '<div class="slotrow">Saved '+pips(3,sh.dsS||0,'ds ok')+' Failed '+pips(3,sh.dsF||0,'ds bad')+' '+state2+'</div><div class="row"><button class="mini" data-r="dsS"'+d+'>Success</button><button class="mini ghost" data-r="dsF"'+d+'>Fail</button><button class="mini ghost" data-r="dsR"'+d+'>Reset</button></div>';
}
var dirty=false;
function playerCard(){
  var anchor=document.getElementById('sheetPanel');if(!anchor)return;
  var c=document.getElementById('advCard');
  if(!c){
    c=document.createElement('div');c.className='card';c.id='advCard';
    c.innerHTML='<h2>Adventure sheet</h2><div id="advTop"></div><h3>Conditions</h3><div id="advConds"></div><h3>Spell slots</h3><p class="hint">Press Use when you cast a spell. Set how many slots you have with the plus and minus buttons.</p><div id="advSlots"></div><div id="advDsBox"><h3>Death saves</h3><div id="advDs"></div></div><h3>Inventory</h3><textarea id="advInv" rows="4" maxlength="800" placeholder="Items, potions, gear..."></textarea><button class="mini" data-r="invsave">Save inventory</button>';
    anchor.insertAdjacentElement('afterend',c);
    document.getElementById('advInv').addEventListener('input',function(){dirty=true;});
  }
  var m=me(),show=!!m&&m.role==='player'&&!!m.sheet;
  c.style.display=show?'block':'none';
  if(!show)return;
  var sh=m.sheet;
  function put(id,h){var e=document.getElementById(id);if(e&&e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h;}}
  put('advTop',lvlLine(sh));
  put('advConds',(m.conds&&m.conds.length)?badges(m.conds):'<span class="hint">None. Your DM adds or removes these.</span>');
  put('advSlots',slotsHtml(sh));
  var db=document.getElementById('advDsBox');
  var showDs=sh.hp===0||sh.dsS>0||sh.dsF>0;
  db.style.display=showDs?'block':'none';
  if(showDs)put('advDs',dsHtml(sh,''));
  var ta=document.getElementById('advInv');
  if(document.activeElement!==ta&&!dirty&&ta.value!==(sh.inventory||''))ta.value=sh.inventory||'';
}
function dmCard(){
  var pd=document.getElementById('dmPlayers');if(!pd)return;
  var c=document.getElementById('rulesDm');
  if(!c){
    c=document.createElement('div');c.className='card';c.id='rulesDm';
    c.innerHTML='<h2>Rules tools</h2><p class="hint">Hurt or heal a player, set conditions, track death saves and give rewards. Everything here can be undone with the Undo button.</p><label class="l">Amount for Damage and Heal</label><input id="rAmt" type="number" value="5" min="1" style="max-width:120px"><h3>Whole party</h3><div class="row"><input id="rXp" type="number" placeholder="XP each"><input id="rGold" type="number" placeholder="Gold each"><button data-r="award">Give reward</button></div><div class="row"><button class="ghost" data-r="rest" data-k="short">Short rest</button><button class="ghost" data-r="rest" data-k="long">Long rest</button></div><p class="hint">A short rest heals a quarter of each player\'s health. A long rest heals fully and refills spell slots and death saves.</p><h3>Players</h3><div id="rPlayers"></div><h3>Monsters</h3><div id="rFoes"></div>';
    var host=pd.closest('.card');
    if(host)host.insertAdjacentElement('afterend',c);else pd.insertAdjacentElement('afterend',c);
  }
  var dm=isDm();c.style.display=dm?'block':'none';
  if(!dm)return;
  var ld=lastDmg();
  var ph=state.players.filter(function(p){return p.role==='player'&&p.sheet;}).map(function(p){
    var s=p.sheet,pct=s.maxhp?Math.max(0,Math.min(100,s.hp/s.maxhp*100)):0,id=p.id;
    var h='<div class="pc"><b>'+X(p.name)+'</b> '+X(s.cls||'no class yet')+' '+badges(p.conds)+'<div class="bar"><i style="width:'+pct+'%"></i></div>HP '+s.hp+'/'+s.maxhp+'<div class="row"><button class="mini" data-r="dmg" data-id="'+id+'">Damage</button><button class="mini ghost" data-r="heal" data-id="'+id+'">Heal</button>'+(ld?'<button class="mini ghost" data-r="applyld" data-id="'+id+'" data-n="'+ld.n+'">Take last damage roll ('+ld.n+')</button>':'')+'</div><div>'+CONDS.map(function(k){var on=(p.conds||[]).indexOf(k)>=0;return '<button class="mini ghost chip'+(on?' on':'')+'" data-r="cond" data-id="'+id+'" data-c="'+k+'">'+cap(k)+'</button>';}).join('')+'</div>';
    if(s.hp===0||s.dsS>0||s.dsF>0)h+='<h3>Death saves</h3>'+dsHtml(s,id);
    h+='<div class="hint" style="margin:6px 0 0">'+lvlLine(s)+'</div>';
    var sl=(s.slots||[]).map(function(l,i){return l.max?'L'+(i+1)+': '+(l.max-l.used)+'/'+l.max:'';}).filter(Boolean).join(', ');
    if(sl)h+='<div class="hint" style="margin:2px 0 0">Spell slots left: '+sl+'</div>';
    if(s.inventory)h+='<details><summary>Inventory</summary><div class="mb">'+X(s.inventory)+'</div></details>';
    return h+'</div>';
  }).join('')||'<p class="hint">No players yet.</p>';
  var pe=document.getElementById('rPlayers');if(pe&&pe.dataset.h!==ph){pe.dataset.h=ph;pe.innerHTML=ph;}
  var foes=(state.combat?state.combat.list.filter(function(x){return x.foe;}):[]);
  var fh=foes.length?foes.map(function(f){
    return '<div class="pc"><b>'+X(f.icon||'')+' '+X(f.name)+'</b> HP '+f.hp+'/'+f.maxhp+' '+badges(f.conds)+'<div class="row"><button class="mini ghost" data-r="foehp" data-id="'+f.id+'" data-d="-5">-5</button><button class="mini ghost" data-r="foehp" data-id="'+f.id+'" data-d="-1">-1</button><button class="mini ghost" data-r="foehp" data-id="'+f.id+'" data-d="1">+1</button><button class="mini ghost" data-r="foehp" data-id="'+f.id+'" data-d="5">+5</button></div><div>'+CONDS.map(function(k){var on=(f.conds||[]).indexOf(k)>=0;return '<button class="mini ghost chip'+(on?' on':'')+'" data-r="cond" data-id="'+f.id+'" data-c="'+k+'">'+cap(k)+'</button>';}).join('')+'</div></div>';
  }).join(''):'<p class="hint">No monsters in the fight.</p>';
  var fe=document.getElementById('rFoes');if(fe&&fe.dataset.h!==fh){fe.dataset.h=fh;fe.innerHTML=fh;}
}
function decorBoard(){
  var map={};state.players.forEach(function(p){map[p.name]=p;});
  document.querySelectorAll('#board .pc > b:first-of-type,#party .pc > b:first-of-type').forEach(function(b){
    if(b.dataset.cb)return;b.dataset.cb='1';
    var p=map[b.textContent];if(!p||!(p.conds||[]).length)return;
    b.insertAdjacentHTML('afterend',' '+badges(p.conds));
  });
  var bd=document.getElementById('board');
  if(bd&&state.combat&&!bd.querySelector('.foeconds')){
    var fc=state.combat.list.filter(function(x){return x.foe&&x.conds&&x.conds.length;}).map(function(x){return X(x.name)+': '+badges(x.conds);});
    if(fc.length)bd.insertAdjacentHTML('beforeend','<div class="pc foeconds">Enemy conditions<br>'+fc.join('<br>')+'</div>');
  }
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button[data-r]');if(!b)return;
  var a=b.dataset.r,id=b.dataset.id,m=me(),t=id?state.players.find(function(p){return p.id===id;}):m,sh=t&&t.sheet,L=+b.dataset.l;
  function slot(){return (m&&m.sheet&&m.sheet.slots&&m.sheet.slots[L-1])||{max:0,used:0};}
  if(a==='dmg'||a==='heal'){var n=Math.abs(parseInt(document.getElementById('rAmt').value)||0);if(!n){say('Type an amount first');return;}send({type:'dmg',id:id,amount:a==='dmg'?n:-n});}
  else if(a==='applyld')send({type:'dmg',id:id,amount:+b.dataset.n});
  else if(a==='cond')send({type:'cond',id:id,cond:b.dataset.c});
  else if(a==='foehp')send({type:'foehp',id:id,delta:+b.dataset.d});
  else if(a==='award'){var xp=parseInt(document.getElementById('rXp').value)||0,g=parseInt(document.getElementById('rGold').value)||0;if(!xp&&!g){say('Type XP or gold first');return;}send({type:'award',xp:xp,gold:g});document.getElementById('rXp').value='';document.getElementById('rGold').value='';say('Reward given');}
  else if(a==='rest'){if(b.dataset.k==='long'&&!confirm('Long rest: everyone heals fully and gets spell slots and death saves back?'))return;send({type:'rest',kind:b.dataset.k});}
  else if(a==='invsave'){send({type:'inv',text:document.getElementById('advInv').value});dirty=false;say('Inventory saved');}
  else if(a==='use'){var s1=slot();send({type:'slot',lvl:L,used:s1.used+1});}
  else if(a==='back'){var s2=slot();send({type:'slot',lvl:L,used:Math.max(0,s2.used-1)});}
  else if(a==='maxdn'){var s3=slot();send({type:'slot',lvl:L,max:Math.max(0,s3.max-1)});}
  else if(a==='maxup'){var s4=slot();send({type:'slot',lvl:L,max:Math.min(9,s4.max+1)});}
  else if(a==='dsS'&&sh)send({type:'dsave',id:id,s:(sh.dsS||0)+1});
  else if(a==='dsF'&&sh)send({type:'dsave',id:id,f:(sh.dsF||0)+1});
  else if(a==='dsR')send({type:'dsave',id:id,s:0,f:0});
});
var CSS=".cb{display:inline-block;background:#7c3aed;color:#fff;border-radius:999px;font-size:.7rem;line-height:1.3;padding:1px 8px;margin:0 2px;vertical-align:middle;text-shadow:none}"
+".pip{display:inline-block;width:14px;height:14px;border-radius:50%;border:2px solid var(--gold);margin-right:4px;vertical-align:middle}.pip.on{background:var(--gold)}.pip.ds.ok.on{background:#45e07a;border-color:#45e07a}.pip.ds.bad.on{background:#e0483f;border-color:#e0483f}.pip.ds.ok{border-color:#45e07a}.pip.ds.bad{border-color:#e0483f}"
+".chip{margin:2px}.slotrow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0}";
function after(){try{if(!state)return;playerCard();dmCard();decorBoard();}catch(e){}}
function init(){
  if(document.getElementById('rules-css'))return;
  var st=document.createElement('style');st.id='rules-css';st.textContent=CSS;document.head.appendChild(st);
  if(typeof window.render==='function'){var rr=window.render;window.render=function(){try{rr();}finally{after();}};}
  try{UPDATES.unshift({id:'2026-12-29c',title:'December 29, evening',items:['New Adventure sheet for players: gold, XP and level, conditions, spell slots, death saves and an inventory.','New Rules tools for the DM: damage and heal buttons, conditions on players and monsters, death saves, rewards and short and long rests.']});showUpdates();}catch(e){}
  after();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
