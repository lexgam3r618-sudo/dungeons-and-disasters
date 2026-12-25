const http=require('http'),fs=require('fs'),path=require('path');
const {WebSocketServer}=require('ws');
const THEMES=require('./themes.js');
const FILES={'/':'index.html','/index.html':'index.html','/themes.js':'themes.js','/test':'test.html'};
process.on('uncaughtException',e=>console.error('Uncaught:',e));
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const sessions=new Map();
function makeConn(sid){
  const c={sid,readyState:1,queue:[],pending:null,timer:null,last:Date.now(),
    reply(r,arr){r.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});r.end(JSON.stringify(arr));},
    send(x){if(x.startsWith('{"type":"state"'))this.queue=this.queue.filter(y=>!y.startsWith('{"type":"state"'));this.queue.push(x);this.flush();},
    flush(){if(this.pending&&this.queue.length){const r=this.pending;this.pending=null;clearTimeout(this.timer);this.reply(r,this.queue);this.queue=[];}},
    close(){this.readyState=3;if(this.pending){const r=this.pending;this.pending=null;clearTimeout(this.timer);this.reply(r,[]);}},
    terminate(){this.close();}};
  sessions.set(sid,c);return c;
}
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost'),sid=String(u.searchParams.get('sid')||'').slice(0,40);
  if(u.pathname==='/api/send'&&req.method==='POST'){
    let body='';req.on('data',x=>{body+=x;if(body.length>100000)req.destroy();});
    req.on('end',()=>{
      let o;try{o=JSON.parse(body);}catch(e){res.writeHead(400);return res.end('bad');}
      const id=String(o.sid||'').slice(0,40);if(!id){res.writeHead(400);return res.end('bad');}
      let c=sessions.get(id);if(!c||c.readyState!==1)c=makeConn(id);
      c.last=Date.now();
      try{onMessage(c,JSON.stringify(o.msg||{}));}catch(e){console.error(e);}
      res.writeHead(200,{'Content-Type':'application/json'});res.end('{"ok":true}');
    });
    return;
  }
  if(u.pathname==='/api/poll'){
    const c=sessions.get(sid);
    if(!c||c.readyState!==1){res.writeHead(410);return res.end('gone');}
    c.last=Date.now();
    if(c.pending){const old=c.pending;c.pending=null;clearTimeout(c.timer);c.reply(old,[]);}
    if(c.queue.length){c.reply(res,c.queue);c.queue=[];return;}
    c.pending=res;
    c.timer=setTimeout(()=>{if(c.pending===res){c.pending=null;c.reply(res,[]);}},20000);
    req.on('close',()=>{if(c.pending===res){c.pending=null;clearTimeout(c.timer);}});
    return;
  }
  const f=FILES[u.pathname];
  if(!f){res.writeHead(404);return res.end('Not found');}
  fs.readFile(path.join(__dirname,f),(e,data)=>{
    if(e){res.writeHead(500);return res.end('Error');}
    res.writeHead(200,{'Content-Type':TYPES[path.extname(f)],'Cache-Control':'no-cache'});res.end(data);});
});
const wss=new WebSocketServer({server});
const rooms=new Map();
const STATS=['str','dex','con','int','wis','cha'];
const uid=()=>Math.random().toString(36).slice(2,9);
const mod=v=>Math.floor(((parseInt(v)||10)-10)/2);
const d=n=>1+Math.floor(Math.random()*n);
const makeCode=()=>{const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s;do{s=Array.from({length:5},()=>c[Math.floor(Math.random()*c.length)]).join('');}while(rooms.has(s));return s;};
function glog(room,text,kind='sys',extra={}){room.log.push({id:uid(),text,kind,t:Date.now(),...extra});if(room.log.length>200)room.log.shift();}
function viewFor(room,p){return {code:room.code,theme:room.theme,loc:room.loc,scene:room.scene,call:room.call,combat:room.combat,started:room.started,log:room.log.filter(l=>!l.dmOnly||p.role==='dm'),chat:room.chat.filter(c=>!c.to||c.to===p.id||c.from===p.id),players:room.players.map(x=>({id:x.id,name:x.name,role:x.role,ready:!!x.ready,sheet:x.sheet}))};}
function pushAll(room){room.players.forEach(p=>{if(p.ws&&p.ws.readyState===1)p.ws.send(JSON.stringify({type:'state',state:viewFor(room,p)}));});}
function sortCombat(c){const cur=c.list[c.turn];c.list.sort((a,b)=>b.init-a.init);c.turn=Math.max(0,c.list.indexOf(cur));}
function handle(room,me,m){
  const dm=me.role==='dm';
  if(m.type==='chat'){const text=String(m.text||'').trim().slice(0,500);if(text){const to=room.players.find(x=>x.id===m.to&&x.id!==me.id);room.chat.push({id:uid(),from:me.id,name:me.name,to:to?to.id:null,toName:to?to.name:null,text,ic:!!m.ic,t:Date.now()});if(room.chat.length>200)room.chat.shift();}}
  else if(m.type==='roll'){
    let sides=[4,6,8,10,12,20,100].includes(m.sides)?m.sides:20;
    let n=Math.min(Math.max(parseInt(m.count)||1,1),10);
    let bonus=Math.max(-20,Math.min(20,parseInt(m.mod)||0));
    let label=String(m.label||'').slice(0,40);
    const stat=STATS.includes(m.stat)?m.stat:null;
    if(stat){sides=20;n=1;bonus=(me.sheet?mod(me.sheet[stat]):0)+(parseInt(m.extra)||0);}
    let mode=['adv','dis'].includes(m.mode)&&sides===20&&n===1?m.mode:'normal';
    let rolls=Array.from({length:mode==='normal'?n:2},()=>d(sides));
    let kept=rolls;
    if(mode==='adv')kept=[Math.max(...rolls)];else if(mode==='dis')kept=[Math.min(...rolls)];
    const total=kept.reduce((a,b)=>a+b,0)+bonus;
    const crit=sides===20&&n===1?(kept[0]===20?'crit':kept[0]===1?'fail':''):'';
    let dc=null,pass=null;
    if(m.answerCall&&room.call&&!dm){dc=room.call.dc;pass=total>=dc;if(!room.call.done.includes(me.id))room.call.done.push(me.id);}
    const secret=dm&&!!m.secret;
    const r={who:me.name,sides,n,rolls,kept,bonus,total,mode,crit,label,dc,pass};
    const txt=`${secret?'(Secret) ':''}${me.name} rolled ${label?label+' ':''}${n}d${sides}${bonus?(bonus>0?'+':'')+bonus:''}${mode!=='normal'?' ('+(mode==='adv'?'advantage':'disadvantage')+')':''}: [${rolls.join(', ')}] = ${total}`+(crit==='crit'?' NAT 20!':crit==='fail'?' Nat 1...':'')+(dc!==null?` vs DC ${dc}: ${pass?'SUCCESS':'FAIL'}`:'');
    glog(room,txt,'roll',{r,dmOnly:secret});
  }
  else if(m.type==='ready'&&!dm){me.ready=!me.ready;}
  else if(m.type==='start'&&dm){if(!room.started){room.started=true;glog(room,'The adventure begins!');}}
  else if(m.type==='scene'&&dm){room.scene=String(m.text||'').slice(0,2000);glog(room,'The DM sets a new scene.');}
  else if(m.type==='theme'&&dm){room.theme=THEMES[m.theme]?m.theme:'fantasy';room.loc=0;glog(room,'Theme changed to '+THEMES[room.theme].n+'. The party starts at '+THEMES[room.theme].map.locs[0][1]+'.');}
  else if(m.type==='move'&&dm){const L=THEMES[room.theme].map.locs,i=parseInt(m.loc);if(i>=0&&i<L.length&&i!==room.loc){room.loc=i;glog(room,'The party travels to '+L[i][1]+'.');}}
  else if(m.type==='sheet'&&!dm&&m.sheet){me.sheet={cls:String(m.sheet.cls||'').slice(0,30),notes:String(m.sheet.notes||'').slice(0,1000)};
    ['hp','maxhp','ac','str','dex','con','int','wis','cha'].forEach(k=>me.sheet[k]=parseInt(m.sheet[k])||0);}
  else if(m.type==='hp'&&dm){const p=room.players.find(x=>x.id===m.id);if(p&&p.sheet){p.sheet.hp=Math.max(0,Math.min(p.sheet.maxhp,parseInt(m.hp)||0));glog(room,`${p.name}'s HP is now ${p.sheet.hp}/${p.sheet.maxhp}.`);}}
  else if(m.type==='call'&&dm){room.call={label:String(m.label||'Check').slice(0,40),stat:STATS.includes(m.stat)?m.stat:'dex',dc:Math.max(1,Math.min(40,parseInt(m.dc)||10)),done:[]};
    glog(room,`The DM calls for ${room.call.label} (${room.call.stat.toUpperCase()}) DC ${room.call.dc}.`);}
  else if(m.type==='clearcall'&&dm){room.call=null;}
  else if(m.type==='init'&&!dm){
    if(!room.combat)room.combat={round:1,turn:0,list:[]};
    if(!room.combat.list.find(x=>x.id===me.id)){const v=d(20),b=mod(me.sheet.dex),t=v+b;
      room.combat.list.push({id:me.id,name:me.name,init:t,foe:false});sortCombat(room.combat);
      glog(room,`${me.name} rolled initiative: ${v}${b>=0?'+':''}${b} = ${t}`,'roll',{r:{who:me.name,sides:20,n:1,rolls:[v],kept:[v],bonus:b,total:t,mode:'normal',crit:v===20?'crit':v===1?'fail':'',label:'Initiative',dc:null,pass:null}});}
  }
  else if(m.type==='addfoe'&&dm){
    if(!room.combat)room.combat={round:1,turn:0,list:[]};
    const hp=Math.max(1,parseInt(m.hp)||10);
    room.combat.list.push({id:uid(),name:String(m.name||'Monster').slice(0,24),init:parseInt(m.init)||d(20),foe:true,hp,maxhp:hp});sortCombat(room.combat);}
  else if(m.type==='foehp'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id);if(f&&f.foe){f.hp=Math.max(0,Math.min(f.maxhp,f.hp+(parseInt(m.delta)||0)));if(f.hp===0)glog(room,f.name+' is down!');}}
  else if(m.type==='remove'&&dm&&room.combat){const i=room.combat.list.findIndex(x=>x.id===m.id);if(i>=0){room.combat.list.splice(i,1);if(room.combat.turn>=room.combat.list.length)room.combat.turn=0;}}
  else if(m.type==='next'&&dm&&room.combat&&room.combat.list.length){const c=room.combat;c.turn++;if(c.turn>=c.list.length){c.turn=0;c.round++;}glog(room,`Round ${c.round}: it is ${c.list[c.turn].name}'s turn.`);}
  else if(m.type==='endcombat'&&dm){room.combat=null;glog(room,'Combat ended.');}
  pushAll(room);
}
const fail=(ws,message)=>ws.send(JSON.stringify({type:'error',message}));
wss.on('error',e=>console.error('wss error:',e));
function onMessage(ws,raw){
  let m;try{m=JSON.parse(raw);}catch(e){return;}
  if(!ws.p){
    const name=String(m.name||'').trim().slice(0,20);
    if(!name)return fail(ws,'Please type your name first.');
    if(m.type==='create'){
      const code=makeCode();
      const room={code,theme:'fantasy',loc:0,scene:'The adventure awaits...',log:[],chat:[],players:[],call:null,combat:null,started:false,last:Date.now()};
      const p={id:uid(),token:uid()+uid(),name,role:'dm',sheet:null,ws};room.players.push(p);rooms.set(code,room);
      ws.p=p;ws.room=room;glog(room,name+' created the room as DM.');
      ws.send(JSON.stringify({type:'joined',id:p.id,token:p.token,code:room.code}));pushAll(room);
    }else if(m.type==='join'){
      const room=rooms.get(String(m.code||'').toUpperCase());
      if(!room)return fail(ws,'Room not found. Check the code with your DM.');
      let p=room.players.find(x=>x.name.toLowerCase()===name.toLowerCase());
      if(p){if(!m.token||m.token!==p.token)return fail(ws,'That name is already taken in this room. Pick a different name.');if(p.ws&&p.ws!==ws){try{p.ws.p=null;p.ws.close();}catch(e){}}p.ws=ws;glog(room,p.name+' reconnected.');}
      else{
        if(room.players.filter(x=>x.role==='player').length>=4)return fail(ws,'This room is full (4 players max).');
        p={id:uid(),token:uid()+uid(),name,role:'player',sheet:{cls:'',hp:10,maxhp:10,ac:10,str:10,dex:10,con:10,int:10,wis:10,cha:10,notes:''},ws};
        room.players.push(p);glog(room,name+' joined.');
      }
      ws.p=p;ws.room=room;
      ws.send(JSON.stringify({type:'joined',id:p.id,token:p.token,code:room.code}));pushAll(room);
    }
  }else{
    ws.room.last=Date.now();
    try{handle(ws.room,ws.p,m);}catch(e){console.error(e);}
  }
}
function onClose(ws){if(ws.p&&ws.p.ws===ws){ws.p.ws=null;}}
wss.on('connection',ws=>{
  console.log('connection opened');
  ws.on('error',e=>console.error('socket error:',e));
  ws.isAlive=true;ws.on('pong',()=>ws.isAlive=true);
  ws.on('message',raw=>onMessage(ws,raw));
  ws.on('close',()=>onClose(ws));
});
setInterval(()=>{wss.clients.forEach(ws=>{if(!ws.isAlive)return ws.terminate();ws.isAlive=false;ws.ping();});},25000);
setInterval(()=>{const now=Date.now();rooms.forEach((r,c)=>{if(now-r.last>6*3600*1000&&!r.players.some(p=>p.ws))rooms.delete(c);});},600000);
setInterval(()=>{const now=Date.now();sessions.forEach((c,id)=>{if(now-c.last>45000){c.close();onClose(c);sessions.delete(id);}});},15000);
const PORT=process.env.PORT||3000;
server.listen(PORT,()=>console.log('Dungeons and Disasters running on port '+PORT));
