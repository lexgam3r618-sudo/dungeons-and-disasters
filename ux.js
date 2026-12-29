(function(){
if(typeof document==='undefined')return;
var KEY='dd_ux',cfg={sound:true,vibrate:true};
try{Object.assign(cfg,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch(e){}}
function X(s){s=s==null?'':s;return (typeof esc==='function')?esc(s):String(s);}
function say(t){try{if(typeof toast==='function')toast(t);}catch(e){}}
var ac=null;
function unlock(){try{if(!ac){var C=window.AudioContext||window.webkitAudioContext;if(C)ac=new C();}if(ac&&ac.state==='suspended')ac.resume();}catch(e){}}
['pointerdown','keydown','touchstart'].forEach(function(ev){document.addEventListener(ev,unlock,{passive:true});});
function beep(kind){
  if(!cfg.sound||!ac)return;
  try{
    var notes=kind==='turn'?[660,880,1100]:kind==='roll'?[520,520]:[740,988],t=ac.currentTime;
    notes.forEach(function(f,i){var o=ac.createOscillator(),g=ac.createGain(),s=t+i*.14;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,s);g.gain.linearRampToValueAtTime(.18,s+.02);g.gain.exponentialRampToValueAtTime(.001,s+.13);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+.14);});
  }catch(e){}
}
var baseTitle=document.title,flashT=null,flashMsg='';
function flash(msg){
  if(!document.hidden)return;
  flashMsg=msg;document.title='(!) '+flashMsg;
  if(flashT)return;
  var on=true;
  flashT=setInterval(function(){on=!on;document.title=on?'(!) '+flashMsg:baseTitle;},1000);
}
function stopFlash(){if(flashT){clearInterval(flashT);flashT=null;}document.title=baseTitle;}
document.addEventListener('visibilitychange',function(){if(!document.hidden)stopFlash();});
window.addEventListener('focus',stopFlash);
function ping(kind,text,loud){
  if(loud!==false){
    if(cfg.vibrate&&navigator.vibrate){try{navigator.vibrate(kind==='turn'?[200,80,200,80,200]:[150,70,150]);}catch(e){}}
    beep(kind);
  }
  flash(text);
  if(!document.hidden&&(loud!==false||(typeof curTab!=='undefined'&&curTab!=='chat')))say(text);
}
var prev=null;
function diff(){
  var s=state;if(!s||!s.players)return;
  var me=s.players.find(function(p){return p.id===myId;});if(!me)return;
  var cur={turnId:null,callKey:'',chat:{},started:!!s.started,online:{}};
  if(s.combat&&s.combat.list&&s.combat.turn>=0&&s.combat.list[s.combat.turn])cur.turnId=s.combat.list[s.combat.turn].id;
  if(s.call&&me.role==='player'&&s.call.done&&s.call.done.indexOf(myId)<0)cur.callKey=s.call.label+'|'+s.call.dc;
  (s.chat||[]).forEach(function(c){cur.chat[c.id]=1;});
  s.players.forEach(function(p){cur.online[p.id]=!!p.online;});
  if(prev){
    if(me.role==='player'&&cur.turnId===myId&&prev.turnId!==myId)ping('turn','It is your turn!');
    if(cur.callKey&&cur.callKey!==prev.callKey)ping('roll','The DM asks for '+s.call.label+' (DC '+s.call.dc+')');
    if(!prev.started&&cur.started&&me.role==='player')ping('start','The adventure has started!');
    (s.chat||[]).forEach(function(c){
      if(prev.chat[c.id]||c.from===myId)return;
      if(c.to===myId)ping('whisper','Whisper from '+c.name+': '+String(c.text).slice(0,40));
      else ping('chat',c.name+': '+String(c.text).slice(0,40),false);
    });
    s.players.forEach(function(p){
      if(p.id===myId)return;
      var was=prev.online[p.id];
      if(was===undefined){if(p.online)say(p.name+' joined');}
      else if(was&&!p.online)say(p.name+' lost connection');
      else if(!was&&p.online)say(p.name+' is back online');
    });
  }
  prev=cur;
}
function presence(){
  var s=state,g=document.getElementById('game');if(!s||!s.players||!g)return;
  var bar=document.getElementById('presenceBar');
  if(!bar){bar=document.createElement('div');bar.id='presenceBar';var tb=document.getElementById('themeBanner');if(tb&&tb.parentNode===g)tb.insertAdjacentElement('afterend',bar);else g.insertAdjacentElement('afterbegin',bar);}
  var html=s.players.map(function(p){return '<span class="pres '+(p.online?'on':'off')+'"><i class="dot '+(p.online?'on':'off')+'"></i>'+X(p.name)+(p.role==='dm'?' (DM)':'')+(p.online?'':' offline')+'</span>';}).join('');
  if(bar.dataset.h!==html){bar.dataset.h=html;bar.innerHTML=html;}
  var me=s.players.find(function(p){return p.id===myId;}),dmp=s.players.find(function(p){return p.role==='dm';});
  var off=!!(dmp&&!dmp.online&&me&&me.role!=='dm');
  var el=document.getElementById('dmOff');
  if(!el){el=document.createElement('div');el.id='dmOff';el.textContent='The DM lost connection. The game continues when they return.';document.body.appendChild(el);}
  el.style.display=off?'block':'none';
}
function decorNames(){
  var map={};state.players.forEach(function(p){map[p.name]=p;});
  ['#party .pc > b:first-of-type','#wlist .pc > b:first-of-type','#board .pc > b:first-of-type','#dmPlayers .pc > b:first-of-type'].forEach(function(sel){
    document.querySelectorAll(sel).forEach(function(b){
      if(b.dataset.dot)return;
      var p=map[b.textContent];if(!p)return;
      b.dataset.dot='1';b.insertAdjacentHTML('beforebegin','<i class="dot '+(p.online?'on':'off')+'"></i>');
    });
  });
}
var ICONS={map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',play:'<path d="M12 2l8 4.5v9L12 20l-8-4.5v-9z"/><path d="M12 7l4 7H8z"/>',party:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.5 3-6 6-6s6 2.5 6 6M15 14.5c3 0 6 2 6 5.5"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',dm:'<path d="M3 18l2-10 5 5 2-8 2 8 5-5 2 10z"/><path d="M3 21h18"/>',atlas:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',stats:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'};
var LABELS={map:'Map',play:'Play',party:'Party',chat:'Chat',dm:'DM',atlas:'Atlas',stats:'Stats'};
function tabs(){
  var nav=document.getElementById('tabs');if(!nav)return;
  nav.querySelectorAll('button').forEach(function(b){
    var k=b.dataset.t||b.dataset.x||'';
    if(!ICONS[k]||b.querySelector('.tl'))return;
    var m=/\((\d+)\)/.exec(b.textContent||''),n=m?m[1]:'';
    b.innerHTML='<svg class="ti" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICONS[k]+'</svg><span class="tl">'+LABELS[k]+'</span>'+(n?'<span class="tbadge">'+n+'</span>':'');
  });
}
function after(){try{tabs();}catch(e){}try{if(state){presence();decorNames();diff();}}catch(e){}}
function settingsUi(){
  var hd=document.querySelector('header');if(!hd||document.getElementById('uxGear'))return;
  var b=document.createElement('button');b.id='uxGear';b.className='mini ghost';b.title='Alert settings';b.setAttribute('aria-label','Alert settings');
  b.innerHTML='<svg class="ti" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>';
  hd.appendChild(b);
  var p=document.createElement('div');p.id='uxPanel';
  p.innerHTML='<div class="card"><h2>Alerts</h2><label class="l" style="display:block"><input type="checkbox" id="uxSound" style="width:auto"> Play a sound</label><label class="l" id="uxVibL" style="display:block"><input type="checkbox" id="uxVib" style="width:auto"> Vibrate</label><p class="hint" id="uxNote"></p><button class="mini" id="uxTest">Test alert</button><button class="mini ghost" id="uxClose">Close</button></div>';
  document.body.appendChild(p);
  var snd=document.getElementById('uxSound'),vib=document.getElementById('uxVib');
  snd.checked=!!cfg.sound;vib.checked=!!cfg.vibrate;
  if(!navigator.vibrate){vib.disabled=true;vib.checked=false;document.getElementById('uxNote').textContent='This device does not support vibration. The tab title also flashes when a message arrives while you are on another tab.';}
  else document.getElementById('uxNote').textContent='Alerts fire for your turn, roll requests, whispers and when the adventure starts. The tab title also flashes when you are on another tab.';
  snd.addEventListener('change',function(){cfg.sound=snd.checked;save();unlock();});
  vib.addEventListener('change',function(){cfg.vibrate=vib.checked;save();});
  document.getElementById('uxTest').addEventListener('click',function(){unlock();ping('turn','Test alert');});
  document.getElementById('uxClose').addEventListener('click',function(){p.style.display='none';});
  b.addEventListener('click',function(){p.style.display=p.style.display==='block'?'none':'block';});
}
var CSS=".dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:middle;background:#8a8f98;box-shadow:0 0 0 2px #0006}.dot.on{background:#45e07a;box-shadow:0 0 8px #45e07a,0 0 0 2px #0006}"
+"#presenceBar{display:flex;flex-wrap:wrap;gap:6px 14px;padding:8px 12px;margin-bottom:12px;background:#0007;border:1px solid #ffffff1c;border-radius:12px;font-size:.88rem}.pres.off{opacity:.6}"
+"#dmOff{position:fixed;top:0;left:0;right:0;z-index:70;display:none;text-align:center;padding:8px 12px;background:#b45309;color:#fff;font-weight:700;box-shadow:0 4px 14px #000a}"
+"#tabs button{position:relative;display:inline-flex;align-items:center;gap:7px}#tabs .ti{width:20px;height:20px;flex:none}"
+".tbadge{background:#e0483f;color:#fff;border-radius:999px;font-size:.7rem;line-height:1;padding:3px 6px;margin-left:2px;text-shadow:none}"
+"#uxGear{display:inline-flex;align-items:center;justify-content:center;padding:7px 10px}"
+"#uxPanel{position:fixed;top:56px;right:10px;z-index:80;width:min(320px,calc(100vw - 20px));display:none}"
+"@media (max-width:700px){"
+"body{padding-bottom:92px}"
+"#tabs{position:fixed!important;left:0;right:0;bottom:0;z-index:50;margin:0!important;padding:6px 6px calc(6px + env(safe-area-inset-bottom))!important;gap:4px!important;background:linear-gradient(180deg,#0d0a16f2,#05040a);border-top:2px solid var(--gold);border-bottom:0!important;box-shadow:0 -8px 24px #000c;overflow-x:auto;justify-content:flex-start}"
+"#tabs button{flex:1 0 60px;flex-direction:column;justify-content:center;gap:2px;min-height:54px;padding:6px 4px;border-radius:12px;font-size:.72rem;letter-spacing:0}"
+"#tabs .tl{font-size:.72rem}#tabs .tbadge{position:absolute;top:2px;right:6px}"
+"button{min-height:44px}button.mini{min-height:38px;padding:7px 12px}#uxGear{min-height:40px}"
+"input,select,textarea{font-size:16px;min-height:46px}input[type=checkbox]{min-height:0;width:22px!important;height:22px}"
+"#dieBtns button{min-width:64px;min-height:54px}.tg{grid-template-columns:repeat(2,1fr)}"
+".wrap{padding:10px}.card{padding:14px}#toast{bottom:96px;max-width:92vw;text-align:center}"
+"header{padding:8px 12px}#hdr{width:100%}"
+"}";
function init(){
  if(document.getElementById('ux-css'))return;
  var st=document.createElement('style');st.id='ux-css';st.textContent=CSS;document.head.appendChild(st);
  settingsUi();
  if(typeof window.render==='function'){var rr=window.render;window.render=function(){try{rr();}finally{after();}};}
  if(typeof window.showTab==='function'){var sh=window.showTab;window.showTab=function(t){sh(t);try{tabs();}catch(e){}};}
  try{UPDATES.unshift({id:'2026-12-29',title:'December 29',items:['Green and grey dots show who is online, and a banner appears if the DM loses connection.','Alerts for your turn, roll requests, whispers and the start of the adventure: sound, vibration and a flashing tab title. Change them with the bell button.','Phone layout: a bottom tab bar with drawn icons, bigger buttons and bigger text boxes.']});showUpdates();}catch(e){}
  after();
}
window.ddUx={diff:diff,ping:ping,tabs:tabs};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
