(function(){
if(typeof document==='undefined')return;
var inVoice=false,local=null,muted=false,peers={},ice=null,ctx=null,timer=null,myAn=null,speakMe=false,sigKey='';
var STUN=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}];
function X(s){s=s==null?'':s;return (typeof esc==='function')?esc(s):String(s);}
function say(t){try{if(typeof toast==='function')toast(t);}catch(e){}}
function me(){try{return state.players.find(function(p){return p.id===myId;});}catch(e){return null;}}
function nameOf(id){var p=state&&state.players.find(function(x){return x.id===id;});return p?p.name:'Player';}
function blocked(){
  if((typeof mode!=='undefined'&&mode==='mqtt')||(typeof ONPAGES!=='undefined'&&ONPAGES))return 'Voice chat is not available in backup mode.';
  if(!window.RTCPeerConnection||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return 'This browser or page cannot use the microphone. Voice chat needs a secure (https) page.';
  return '';
}
function sig(to,d){try{send({type:'rtc',to:to,data:d});}catch(e){}}
function others(){return state.players.filter(function(p){return p.id!==myId&&p.online;});}
function broadcast(d){others().forEach(function(p){sig(p.id,d);});}
function loadIce(done){
  if(ice)return done();
  var fin=false;function ok(v){if(fin)return;fin=true;ice=(Array.isArray(v)&&v.length)?v:STUN;done();}
  try{fetch('/api/ice').then(function(r){return r.json();}).then(ok).catch(function(){ok(null);});}catch(e){ok(null);}
  setTimeout(function(){ok(null);},3500);
}
function level(an){
  if(!an)return 0;
  var b=new Uint8Array(an.fftSize);an.getByteTimeDomainData(b);
  var s=0;for(var i=0;i<b.length;i++){var v=(b[i]-128)/128;s+=v*v;}
  return Math.sqrt(s/b.length);
}
function meter(){
  var changed=false;
  var m=!muted&&level(myAn)>0.04;if(m!==speakMe){speakMe=m;changed=true;}
  Object.keys(peers).forEach(function(id){var p=peers[id],sp=level(p.an)>0.04;if(sp!==p.speaking){p.speaking=sp;changed=true;}});
  if(changed)speakUi();
}
function speakUi(){
  document.querySelectorAll('#voiceCard [data-vp]').forEach(function(el){
    var id=el.getAttribute('data-vp'),on=id===myId?speakMe:!!(peers[id]&&peers[id].speaking);
    el.className='vdot'+(on?' on':'');
  });
}
function attachAudio(id,stream){
  var p=peers[id];if(!p)return;
  if(!p.audio){var a=new Audio();a.autoplay=true;a.setAttribute('playsinline','');a.style.display='none';document.body.appendChild(a);p.audio=a;}
  p.audio.srcObject=stream;
  try{var pr=p.audio.play();if(pr&&pr.catch)pr.catch(function(){});}catch(e){}
  try{if(ctx){var src=ctx.createMediaStreamSource(stream);p.an=ctx.createAnalyser();p.an.fftSize=256;src.connect(p.an);}}catch(e){}
}
function closePeer(id){
  var p=peers[id];if(!p)return;
  try{p.pc.onicecandidate=null;p.pc.ontrack=null;p.pc.onconnectionstatechange=null;p.pc.close();}catch(e){}
  if(p.audio){try{p.audio.srcObject=null;p.audio.remove();}catch(e){}}
  delete peers[id];paint(true);
}
function createPeer(id,initiator){
  var pc=new RTCPeerConnection({iceServers:ice||STUN}),p={pc:pc,queue:[],audio:null,an:null,muted:false,speaking:false,said:false};
  peers[id]=p;
  local.getTracks().forEach(function(t){pc.addTrack(t,local);});
  pc.onicecandidate=function(e){if(e.candidate)sig(id,{k:'ice',c:e.candidate});};
  pc.ontrack=function(e){attachAudio(id,e.streams&&e.streams[0]?e.streams[0]:new MediaStream([e.track]));};
  pc.onconnectionstatechange=function(){
    if(pc.connectionState==='connected'){sig(id,{k:'mute',m:muted});if(!p.said){p.said=true;say(nameOf(id)+' is in voice chat');}}
    paint(true);
  };
  if(initiator){
    pc.createOffer().then(function(o){return pc.setLocalDescription(o);}).then(function(){sig(id,{k:'offer',sdp:pc.localDescription});}).catch(function(){});
  }
  return p;
}
function flush(p){var q=p.queue;p.queue=[];q.forEach(function(c){try{p.pc.addIceCandidate(c);}catch(e){}});}
function onRtc(m){
  if(!inVoice||!m.from||m.from===myId)return;
  var from=m.from,d=m.data||{},p=peers[from];
  if(d.k==='join'){if(p)closePeer(from);createPeer(from,true);}
  else if(d.k==='offer'){
    if(p&&p.pc.signalingState==='have-local-offer'){if(myId<from)return;closePeer(from);p=null;}
    if(p&&p.pc.signalingState!=='stable'){closePeer(from);p=null;}
    if(!p||p.pc.signalingState==='closed')p=createPeer(from,false);
    var pc=p.pc;
    pc.setRemoteDescription(d.sdp).then(function(){flush(p);return pc.createAnswer();}).then(function(a){return pc.setLocalDescription(a);}).then(function(){sig(from,{k:'answer',sdp:pc.localDescription});}).catch(function(){});
  }
  else if(d.k==='answer'&&p){p.pc.setRemoteDescription(d.sdp).then(function(){flush(p);}).catch(function(){});}
  else if(d.k==='ice'&&p){if(p.pc.remoteDescription)p.pc.addIceCandidate(d.c).catch(function(){});else p.queue.push(d.c);}
  else if(d.k==='mute'&&p){p.muted=!!d.m;paint(true);}
  else if(d.k==='leave'&&p){closePeer(from);}
}
function joinVoice(){
  var why=blocked();if(why){say(why);return;}
  if(inVoice)return;
  try{var C=window.AudioContext||window.webkitAudioContext;if(!ctx&&C)ctx=new C();if(ctx&&ctx.state==='suspended')ctx.resume();}catch(e){}
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false}).then(function(s){
    local=s;inVoice=true;muted=false;
    try{if(ctx){var src=ctx.createMediaStreamSource(s);myAn=ctx.createAnalyser();myAn.fftSize=256;src.connect(myAn);}}catch(e){}
    loadIce(function(){broadcast({k:'join'});timer=setInterval(meter,200);paint(true);});
  }).catch(function(){say('The microphone is blocked. Allow it in your browser, then try again.');});
}
function leaveVoice(){
  if(!inVoice)return;
  try{broadcast({k:'leave'});}catch(e){}
  Object.keys(peers).forEach(closePeer);
  if(local){local.getTracks().forEach(function(t){t.stop();});local=null;}
  if(timer){clearInterval(timer);timer=null;}
  inVoice=false;myAn=null;speakMe=false;paint(true);
}
function toggleMute(){
  if(!inVoice||!local)return;
  muted=!muted;local.getAudioTracks().forEach(function(t){t.enabled=!muted;});
  broadcast({k:'mute',m:muted});paint(true);
}
function card(){
  var c=document.getElementById('voiceCard');
  if(!c){
    var g=document.getElementById('t_chat');if(!g)return null;
    c=document.createElement('div');c.className='card';c.id='voiceCard';
    g.insertAdjacentElement('afterbegin',c);
    c.addEventListener('click',function(e){
      var b=e.target.closest&&e.target.closest('button[data-v]');if(!b)return;
      var a=b.dataset.v;
      if(a==='join')joinVoice();else if(a==='leave')leaveVoice();else if(a==='mute')toggleMute();
    });
  }
  return c;
}
function paint(force){
  var c=card();if(!c||!state)return;
  var why=blocked(),h;
  if(!inVoice){
    h='<div class="vrow"><b>Voice chat</b> '+(why?'<span class="hint" style="margin:0">'+X(why)+'</span>':'<span class="hint" style="margin:0">Talk with your party right in the browser.</span>')+'<button class="mini" data-v="join"'+(why?' disabled':'')+'>Join voice</button></div>';
  }else{
    h='<div class="vrow"><b>Voice chat</b><button class="mini'+(muted?'':' ghost')+'" data-v="mute">'+(muted?'Unmute':'Mute')+'</button><button class="mini ghost" data-v="leave">Leave voice</button></div><div class="vlist"><span class="vp"><i data-vp="'+X(myId)+'" class="vdot"></i>You'+(muted?' (muted)':'')+'</span>';
    Object.keys(peers).forEach(function(id){
      var p=peers[id],st=p.pc.connectionState,tag=st==='connected'?'':(st==='failed'||st==='disconnected'?' (cannot connect)':' (connecting...)');
      h+='<span class="vp"><i data-vp="'+X(id)+'" class="vdot"></i>'+X(nameOf(id))+(p.muted?' (muted)':'')+tag+'</span>';
    });
    h+='</div>';
    var failed=Object.keys(peers).some(function(id){var s=peers[id].pc.connectionState;return s==='failed';});
    if(failed)h+='<p class="hint" style="margin:6px 0 0">Some players cannot connect directly. The game host may need to add a relay server for voice.</p>';
    else if(!Object.keys(peers).length)h+='<p class="hint" style="margin:6px 0 0">Waiting for others to join voice.</p>';
  }
  if(force||c.dataset.h!==h){c.dataset.h=h;c.innerHTML=h;speakUi();}
  pill();
}
function pill(){
  var p=document.getElementById('voicePill');
  if(!p){
    p=document.createElement('div');p.id='voicePill';document.body.appendChild(p);
    p.addEventListener('click',function(e){
      var b=e.target.closest&&e.target.closest('button[data-v]');if(!b)return;
      if(b.dataset.v==='mute')toggleMute();
      else if(b.dataset.v==='open'){try{showTab('chat');}catch(x){}}
    });
  }
  var on=inVoice&&!(typeof curTab!=='undefined'&&curTab==='chat');
  p.style.display=on?'flex':'none';
  if(on){
    var n=Object.keys(peers).filter(function(id){return peers[id].pc.connectionState==='connected';}).length;
    var h='<button class="mini ghost" data-v="open">In voice with '+n+'</button><button class="mini'+(muted?'':' ghost')+'" data-v="mute">'+(muted?'Unmute':'Mute')+'</button>';
    if(p.dataset.h!==h){p.dataset.h=h;p.innerHTML=h;}
  }
}
function after(){
  try{
    if(!state)return;
    Object.keys(peers).forEach(function(id){var p=state.players.find(function(x){return x.id===id;});if(!p||!p.online)closePeer(id);});
    paint(false);
  }catch(e){}
}
var CSS=".vrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.vlist{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:8px}.vp{display:inline-flex;align-items:center}.vdot{display:inline-block;width:10px;height:10px;border-radius:50%;background:#6b7280;margin-right:6px}.vdot.on{background:#45e07a;box-shadow:0 0 0 3px #45e07a55,0 0 10px #45e07a}#voiceCard{padding:10px 14px}#voicePill{position:fixed;right:12px;bottom:14px;z-index:46;display:none;gap:6px;align-items:center;background:#000d;border:1px solid var(--gold,#f5b83d);border-radius:999px;padding:4px 8px;box-shadow:0 6px 18px #000a}@media (max-width:700px){#voicePill{bottom:98px}}";
function init(){
  if(document.getElementById('voice-css'))return;
  var st=document.createElement('style');st.id='voice-css';st.textContent=CSS;document.head.appendChild(st);
  if(typeof window.handle==='function'){var hh=window.handle;window.handle=function(m){if(m&&m.type==='rtc'){try{onRtc(m);}catch(e){}return;}hh(m);};}
  if(typeof window.render==='function'){var rr=window.render;window.render=function(){try{rr();}finally{after();}};}
  if(typeof window.showTab==='function'){var sh=window.showTab;window.showTab=function(t){sh(t);try{pill();}catch(e){}};}
  window.addEventListener('pagehide',function(){if(inVoice)leaveVoice();});
  try{UPDATES.unshift({id:'2026-12-29e',title:'December 29, late',items:['Voice chat in the browser: open the Chat tab, press Join voice, allow the microphone, and talk with your party. Use headphones to avoid echo.']});showUpdates();}catch(e){}
  after();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
