(function(){
if(typeof document==='undefined')return;
var COLORS=['#3b82f6','#22c55e','#f59e0b','#a855f7','#ec4899','#14b8a6'];
var CELL=40,sel=null,lastCfg='';
function X(s){s=s==null?'':s;return (typeof esc==='function')?esc(s):String(s);}
function say(t){try{if(typeof toast==='function')toast(t);}catch(e){}}
function me(){try{return state.players.find(function(p){return p.id===myId;});}catch(e){return null;}}
function isDm(){var m=me();return !!m&&m.role==='dm';}
function $i(id){return document.getElementById(id);}
function tokens(){
  var out=[],i=0,b=state.bmap;if(!b||!b.pos)return out;
  state.players.filter(function(p){return p.role==='player';}).forEach(function(p){
    var ps=b.pos[p.id];if(ps)out.push({id:p.id,name:p.name,x:ps.x,y:ps.y,foe:false,col:COLORS[i%COLORS.length],txt:(p.name||'?').charAt(0).toUpperCase(),hp:p.sheet?p.sheet.hp:0,max:p.sheet?p.sheet.maxhp:0});
    i++;
  });
  if(state.combat)state.combat.list.filter(function(f){return f.foe;}).forEach(function(f){
    var ps=b.pos[f.id];if(ps)out.push({id:f.id,name:f.name,x:ps.x,y:ps.y,foe:true,col:'#dc2626',txt:f.icon||'X',hp:f.hp,max:f.maxhp});
  });
  return out;
}
function turnId(){var c=state.combat;return c&&c.list&&c.list[c.turn]?c.list[c.turn].id:null;}
function canMove(t){return isDm()||(!t.foe&&t.id===myId);}
function svgHtml(){
  var b=state.bmap,W=b.w*CELL,H=b.h*CELL,tk=tokens(),tid=turnId();
  var s='<svg id="bmSvg" viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto;display:block;border-radius:12px;background:#1a1a2a;touch-action:manipulation">';
  if(b.bg)s+='<image href="'+X(b.bg)+'" x="0" y="0" width="'+W+'" height="'+H+'" preserveAspectRatio="xMidYMid slice"/>';
  s+='<g stroke="#ffffff55" stroke-width="1">';
  for(var i=0;i<=b.w;i++)s+='<line x1="'+i*CELL+'" y1="0" x2="'+i*CELL+'" y2="'+H+'"/>';
  for(var j=0;j<=b.h;j++)s+='<line x1="0" y1="'+j*CELL+'" x2="'+W+'" y2="'+j*CELL+'"/>';
  s+='</g>';
  tk.forEach(function(t){
    var cx=t.x*CELL+CELL/2,cy=t.y*CELL+CELL/2,pct=t.max?Math.max(0,Math.min(1,t.hp/t.max)):0;
    if(t.id===tid)s+='<circle cx="'+cx+'" cy="'+cy+'" r="19" fill="none" stroke="#ffd24d" stroke-width="3"/>';
    if(t.id===sel)s+='<circle cx="'+cx+'" cy="'+cy+'" r="21" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 3"/>';
    s+='<circle cx="'+cx+'" cy="'+cy+'" r="15" fill="'+t.col+'" stroke="#000" stroke-width="2"'+(t.hp===0&&t.max?' opacity=".45"':'')+'/><text x="'+cx+'" y="'+(cy+6)+'" font-size="'+(t.foe?18:16)+'" font-weight="700" text-anchor="middle" fill="#fff">'+X(t.txt)+'</text>';
    s+='<rect x="'+(cx-14)+'" y="'+(cy+16)+'" width="28" height="4" fill="#000a"/><rect x="'+(cx-14)+'" y="'+(cy+16)+'" width="'+(28*pct)+'" height="4" fill="'+(t.foe?'#f87171':'#4ade80')+'"/>';
    s+='<text x="'+cx+'" y="'+(cy-17)+'" font-size="10" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="2.5" paint-order="stroke">'+X(String(t.name).slice(0,10))+'</text>';
  });
  return s+'</svg>';
}
function cardHtml(){return '<h2>Battle map</h2><p class="hint" id="bmHint"></p><div id="bmWrap"></div><div id="bmList" class="hint"></div>';}
function mapCard(){
  var anchor=$i('board');if(!anchor)return;
  var c=$i('bmapCard');
  if(!c){
    c=document.createElement('div');c.className='card';c.id='bmapCard';c.innerHTML=cardHtml();
    var host=anchor.closest('.card');if(host)host.insertAdjacentElement('afterend',c);
    $i('bmWrap').addEventListener('click',onMapTap);
  }
  var on=!!(state.bmap&&state.bmap.on);
  c.style.display=on?'block':'none';
  if(!on)return;
  var tk=tokens();
  if(sel&&!tk.some(function(t){return t.id===sel;}))sel=null;
  var h=svgHtml();
  var w=$i('bmWrap');if(w.dataset.h!==h){w.dataset.h=h;w.innerHTML=h;}
  var st=sel?tk.find(function(t){return t.id===sel;}):null;
  $i('bmHint').textContent=st?('Selected: '+st.name+'. Tap a square to move there, or tap it again to let go.'):(isDm()?'Tap any token, then tap a square to move it.':'Tap your token, then tap a square to move it. The gold ring is whose turn it is.');
}
function onMapTap(e){
  var svg=$i('bmSvg');if(!svg)return;
  var r=svg.getBoundingClientRect(),b=state.bmap;if(!r.width)return;
  var x=Math.floor((e.clientX-r.left)/r.width*b.w),y=Math.floor((e.clientY-r.top)/r.height*b.h);
  x=Math.max(0,Math.min(b.w-1,x));y=Math.max(0,Math.min(b.h-1,y));
  var tk=tokens(),here=tk.find(function(t){return t.x===x&&t.y===y;});
  if(here){
    if(here.id===sel)sel=null;
    else if(canMove(here))sel=here.id;
    else say(here.name);
  }else if(sel){send({type:'tmove',id:sel,x:x,y:y});sel=null;}
  mapCard();
}
function pictureCard(){
  var anchor=$i('scene');if(!anchor)return;
  var c=$i('picCard');
  if(!c){
    c=document.createElement('div');c.className='card';c.id='picCard';
    var host=anchor.closest('.card');if(host)host.insertAdjacentElement('beforebegin',c);
    c.addEventListener('click',function(e){var im=e.target.closest&&e.target.closest('img');if(im)im.classList.toggle('zoom');});
  }
  var u=state.sceneImg||'';
  c.style.display=u?'block':'none';
  if(c.dataset.u!==u){
    c.dataset.u=u;c.innerHTML='';
    if(u){var im=document.createElement('img');im.className='scenepic';im.alt='Picture from the DM';im.src=u;im.addEventListener('error',function(){c.innerHTML='<p class="hint">The picture could not load. The DM may need a different link.</p>';});c.appendChild(im);var p=document.createElement('p');p.className='hint';p.textContent='Tap the picture to make it bigger.';c.appendChild(p);}
  }
}
function dmCard(){
  var anchor=$i('sceneIn');if(!anchor)return;
  var c=$i('mapDm');
  if(!c){
    c=document.createElement('div');c.className='card';c.id='mapDm';
    c.innerHTML='<h2>Pictures and battle map</h2><h3>Show a picture</h3><p class="hint">Paste a web link that starts with https and ends in a picture, like .jpg or .png. Everyone sees it on the Play tab.</p><input id="piUrl" placeholder="https://..."><div><button data-m="pic">Show to players</button><button class="ghost" data-m="picoff">Remove picture</button></div><h3>Battle map</h3><p class="hint">A grid where everyone moves their token. Players move their own token and you move monsters.</p><div><button data-m="mapon" id="mapOnBtn"></button><button class="ghost" data-m="reset">Reset tokens</button></div><div class="row"><div style="flex:1"><label class="l">Squares across</label><input id="bmW" type="number" min="6" max="24"></div><div style="flex:1"><label class="l">Squares down</label><input id="bmH" type="number" min="4" max="16"></div><button data-m="size">Resize</button></div><label class="l">Map background picture (optional link)</label><input id="bmBg" placeholder="https://..."><div><button data-m="bg">Set background</button><button class="ghost" data-m="bgoff">Clear background</button></div>';
    var host=anchor.closest('.card');if(host)host.insertAdjacentElement('afterend',c);
  }
  var dm=isDm();c.style.display=dm?'block':'none';
  if(!dm)return;
  var b=state.bmap||{on:false,w:12,h:8,bg:''};
  $i('mapOnBtn').textContent=b.on?'Hide battle map':'Show battle map';
  var key=b.w+'x'+b.h+'|'+b.bg;
  if(key!==lastCfg){
    var a=document.activeElement;
    if(a!==$i('bmW')&&a!==$i('bmH')&&a!==$i('bmBg')){lastCfg=key;$i('bmW').value=b.w;$i('bmH').value=b.h;$i('bmBg').value=b.bg||'';}
  }
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button[data-m]');if(!b)return;
  var a=b.dataset.m;
  function https(v){v=String(v||'').trim();if(!/^https:\/\/\S{3,280}$/.test(v)){say('Use a link that starts with https://');return null;}return v;}
  if(a==='pic'){var u=https($i('piUrl').value);if(u){send({type:'sceneimg',url:u});say('Picture shown');}}
  else if(a==='picoff'){send({type:'sceneimg',url:''});$i('piUrl').value='';}
  else if(a==='mapon')send({type:'bmapset',on:!(state.bmap&&state.bmap.on)});
  else if(a==='reset'){if(confirm('Put every token back at its starting square?'))send({type:'bmapreset'});}
  else if(a==='size'){send({type:'bmapset',w:parseInt($i('bmW').value)||12,h:parseInt($i('bmH').value)||8});lastCfg='';}
  else if(a==='bg'){var g=https($i('bmBg').value);if(g){send({type:'bmapset',bg:g});lastCfg='';}}
  else if(a==='bgoff'){send({type:'bmapset',bg:''});$i('bmBg').value='';lastCfg='';}
});
var CSS=".scenepic{width:100%;max-height:260px;object-fit:cover;border-radius:12px;display:block;cursor:zoom-in;border:2px solid var(--gold2,#8a6a2f)}.scenepic.zoom{max-height:none;object-fit:contain;cursor:zoom-out}#bmWrap svg text{pointer-events:none}";
function after(){try{if(!state)return;pictureCard();mapCard();dmCard();}catch(e){}}
function init(){
  if($i('map-css'))return;
  var st=document.createElement('style');st.id='map-css';st.textContent=CSS;document.head.appendChild(st);
  if(typeof window.render==='function'){var rr=window.render;window.render=function(){try{rr();}finally{after();}};}
  try{UPDATES.unshift({id:'2026-12-29d',title:'December 29, night',items:['The DM can show a picture to everyone on the Play tab.','New battle map: a grid where players move their own token and the DM moves monsters. Add a background picture if you like.']});showUpdates();}catch(e){}
  after();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
