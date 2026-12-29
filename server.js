const http=require('http'),fs=require('fs'),path=require('path');
const {WebSocketServer}=require('ws');
global.THEMES=require('./themes.js');
const createHost=require('./engine.js');
const FILES={'/':'index.html','/index.html':'index.html','/themes.js':'themes.js','/engine.js':'engine.js','/extras.js':'extras.js','/ux.js':'ux.js','/kit.js':'kit.js','/more.js':'more.js','/test':'test.html'};
const ADDONS=fs.readdirSync(__dirname).filter(f=>/^addon-.*\.js$/.test(f)).sort();
const CONCAT={'extras.js':['extras.js','ux.js','kit.js',...ADDONS]};
process.on('uncaughtException',e=>console.error('Uncaught:',e));
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const sessions=new Map(),rooms=new Map();
let cidN=0;
function makeConn(sid){
  const c={sid,readyState:1,queue:[],pending:null,timer:null,last:Date.now(),
    reply(r,arr){r.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});r.end(JSON.stringify(arr));},
    send(x){if(x.startsWith('{"type":"state"'))this.queue=this.queue.filter(y=>!y.startsWith('{"type":"state"'));this.queue.push(x);this.flush();},
    flush(){if(this.pending&&this.queue.length){const r=this.pending;this.pending=null;clearTimeout(this.timer);this.reply(r,this.queue);this.queue=[];}},
    close(){this.readyState=3;if(this.pending){const r=this.pending;this.pending=null;clearTimeout(this.timer);this.reply(r,[]);}},
    terminate(){this.close();}};
  sessions.set(sid,c);return c;
}
const makeCode=()=>{const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s;do{s=Array.from({length:5},()=>c[Math.floor(Math.random()*c.length)]).join('');}while(rooms.has(s));return s;};
const fail=(conn,message)=>conn.send(JSON.stringify({type:'error',message}));
function onMessage(conn,raw){
  if(!conn.cid)conn.cid='k'+(++cidN)+Math.random().toString(36).slice(2,6);
  let m;try{m=JSON.parse(raw);}catch(e){return;}
  if(!conn.room){
    if(m.type==='create'){
      if(!String(m.name||'').trim())return fail(conn,'Please type your name first.');
      const code=makeCode();
      const room={code,last:Date.now(),conns:new Map()};
      room.host=createHost(code,(cid,s)=>{const c=room.conns.get(cid);if(c&&c.readyState===1)c.send(s);});
      rooms.set(code,room);conn.room=room;room.conns.set(conn.cid,conn);
      room.host.message(conn.cid,raw,conn);
    }else if(m.type==='join'){
      if(!String(m.name||'').trim())return fail(conn,'Please type your name first.');
      const room=rooms.get(String(m.code||'').toUpperCase());
      if(!room)return fail(conn,'Room not found. Check the code with your DM.');
      conn.room=room;room.conns.set(conn.cid,conn);room.last=Date.now();
      room.host.message(conn.cid,raw,conn);
    }
    return;
  }
  conn.room.last=Date.now();
  if(m.type==='rtc'){
    if(!conn.p||String(raw).length>20000)return;
    const out=JSON.stringify({type:'rtc',from:conn.p.id,data:m.data});
    conn.room.conns.forEach(c=>{if(c.p&&c.p.id===m.to&&c.readyState===1)c.send(out);});
    return;
  }
  try{conn.room.host.message(conn.cid,raw,conn);}catch(e){console.error(e);}
}
function onClose(conn){if(conn.room&&conn.cid){try{conn.room.host.message(conn.cid,'{"type":"bye"}',conn);}catch(e){}conn.room.conns.delete(conn.cid);}}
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
  if(u.pathname==='/api/ice'){
    const s=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}];
    if(process.env.TURN_URLS)s.push({urls:process.env.TURN_URLS.split(',').map(x=>x.trim()).filter(Boolean),username:process.env.TURN_USER||'',credential:process.env.TURN_PASS||''});
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify(s));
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
  const parts=CONCAT[f]||[f];
  Promise.all(parts.map(p=>fs.promises.readFile(path.join(__dirname,p)).catch(()=>null))).then(bufs=>{
    if(!bufs[0]){res.writeHead(500);return res.end('Error');}
    const out=[];
    bufs.forEach((b,i)=>{if(b){if(i)out.push(Buffer.from('\n'));out.push(b);}});
    res.writeHead(200,{'Content-Type':TYPES[path.extname(f)],'Cache-Control':'no-cache'});res.end(Buffer.concat(out));
  });
});
const wss=new WebSocketServer({server});
wss.on('error',e=>console.error('wss error:',e));
wss.on('connection',ws=>{
  console.log('connection opened');
  ws.on('error',e=>console.error('socket error:',e));
  ws.isAlive=true;ws.on('pong',()=>ws.isAlive=true);
  ws.on('message',raw=>onMessage(ws,raw));
  ws.on('close',()=>onClose(ws));
});
setInterval(()=>{wss.clients.forEach(ws=>{if(!ws.isAlive)return ws.terminate();ws.isAlive=false;ws.ping();});},25000);
setInterval(()=>{const now=Date.now();sessions.forEach((c,id)=>{if(now-c.last>45000){c.close();onClose(c);sessions.delete(id);}});},15000);
setInterval(()=>{const now=Date.now();rooms.forEach((r,c)=>{if(now-r.last>6*3600*1000&&![...r.conns.values()].some(x=>x.readyState===1))rooms.delete(c);});},600000);
const PORT=process.env.PORT||3000;
server.listen(PORT,()=>console.log('Dungeons and Disasters running on port '+PORT));
