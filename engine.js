function createHost(code,sendTo){
  const room={code,theme:'fantasy',loc:0,scene:'The adventure awaits...',log:[],chat:[],players:[],call:null,combat:null,started:false,atlas:[],atlasLoc:null,places:[],cloc:null,undo:[],handout:null,bmap:null};
  const conns=new Map();let localFn=null;
  const STATS=['str','dex','con','int','wis','cha'];
  const KINDS=['city','building','dungeon','wilderness','other'];
  const uid=()=>Math.random().toString(36).slice(2,9);
  const mod=v=>Math.floor(((parseInt(v)||10)-10)/2);
  const d=n=>1+Math.floor(Math.random()*n);
  const XPT=[0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];
  const lvlOf=xp=>{let l=1;XPT.forEach((t,i)=>{if(xp>=t)l=i+1;});return l;};
  const COND=['Blinded','Charmed','Deafened','Frightened','Grappled','Incapacitated','Invisible','Paralyzed','Poisoned','Prone','Restrained','Stunned','Unconscious'];
  const UNDOABLE=new Set(['hp','stat','foehp','remove','addfoe','endcombat','move','cmove','scene','next','setturn','fullheal','foereveal','foetarget','award','rest','dmg','monatk','cond','call']);
  const snap=()=>JSON.stringify({sheets:room.players.filter(p=>p.sheet).map(p=>[p.id,p.sheet,p.conds||[]]),combat:room.combat,loc:room.loc,cloc:room.cloc,scene:room.scene,call:room.call});
  const nint=(v,lo,hi,def)=>Math.max(lo,Math.min(hi,parseInt(v)||def));
  const idOk=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,16}$/.test(s);
  const clamp=(v,lo,hi,def)=>Math.max(lo,Math.min(hi,isFinite(+v)&&v!==null&&v!==''?+v:def));
  function glog(text,kind='sys',extra={}){room.log.push({id:uid(),text,kind,t:Date.now(),...extra});if(room.log.length>200)room.log.shift();}
  function atlasFor(p){if(p.role==='dm')return room.atlas;const ok=new Set();let ch=true;while(ch){ch=false;room.atlas.forEach(a=>{if(a.shown&&!ok.has(a.id)&&(!a.parent||ok.has(a.parent))){ok.add(a.id);ch=true;}});}return room.atlas.filter(a=>ok.has(a.id)).map(a=>{const {notes,...rest}=a;return rest;});}
  function pubSheet(x,p){if(!x.sheet)return x.sheet;const s=x.id!==p.id&&p.role!=='dm'?Object.fromEntries(Object.entries(x.sheet).filter(([k])=>k!=='abilities'&&k!=='inv')):x.sheet;return Object.assign({},s,{level:lvlOf(x.sheet.xp||0)});}
  function revive(p){if(p.sheet&&p.sheet.hp>0){p.sheet.ds=null;p.sheet.dead=false;p.sheet.stable=false;}}
  function freeCell(b,kind){const cells=[];for(let y=0;y<b.rows;y++)for(let x=0;x<b.cols;x++)cells.push([x,y]);if(kind==='foe')cells.reverse();return cells.find(([x,y])=>!b.tokens.some(t=>t.x===x&&t.y===y))||null;}
  function bmapSync(){const b=room.bmap;if(!b)return;const want=[];room.players.filter(p=>p.role==='player').forEach(p=>want.push({ref:p.id,kind:'pc',label:p.name.slice(0,2).toUpperCase()}));if(room.combat)room.combat.list.filter(x=>x.foe).forEach(f=>want.push({ref:f.id,kind:'foe',label:String(f.name).slice(0,2).toUpperCase()}));b.tokens=b.tokens.filter(t=>want.some(w=>w.ref===t.ref));want.forEach(w=>{if(!b.tokens.some(t=>t.ref===w.ref)){const s=freeCell(b,w.kind);if(s)b.tokens.push({id:uid(),ref:w.ref,kind:w.kind,label:w.label,x:s[0],y:s[1]});}});}
  function bmapFor(p){const b=room.bmap;if(!b)return null;return {cols:b.cols,rows:b.rows,bg:b.bg,tokens:b.tokens.filter(t=>{if(p.role==='dm'||t.kind==='pc')return true;const f=room.combat&&room.combat.list.find(x=>x.id===t.ref);return f&&!f.hidden;})};}
  function viewCombat(p){const c=room.combat;if(!c)return null;if(p.role==='dm')return c;const cur=c.list[c.turn],list=c.list.filter(x=>!x.hidden).map(x=>({id:x.id,name:x.name,init:x.init,foe:x.foe,hp:x.hp,maxhp:x.maxhp,icon:x.icon,target:x.target,conds:x.conds||[]}));return {round:c.round,turn:list.findIndex(x=>cur&&x.id===cur.id),list};}
  function viewFor(p){const at=atlasFor(p);return {code:room.code,theme:room.theme,loc:room.loc,scene:room.scene,call:room.call,combat:viewCombat(p),started:room.started,locked:!!room.locked,atlas:at,atlasLoc:at.some(a=>a.id===room.atlasLoc)?room.atlasLoc:null,places:room.places,cloc:room.cloc,handout:room.handout,bmap:bmapFor(p),canUndo:p.role==='dm'&&room.undo.length>0,log:room.log.filter(l=>!l.dmOnly||p.role==='dm'),chat:room.chat.filter(c=>!c.to||c.to===p.id||c.from===p.id),players:room.players.map(x=>({id:x.id,name:x.name,role:x.role,ready:!!x.ready,online:!!(x.ws&&x.ws.readyState===1),conds:x.conds||[],sheet:pubSheet(x,p)}))};}
  function pushAll(){room.players.forEach(p=>{if(p.ws&&p.ws.readyState===1)p.ws.send(JSON.stringify({type:'state',state:viewFor(p)}));});}
  function sortCombat(c){const cur=c.list[c.turn];c.list.sort((a,b)=>b.init-a.init);c.turn=Math.max(0,c.list.indexOf(cur));}
  function importWorld(m){
    const ids=new Set(),list=[];
    (Array.isArray(m.atlas)?m.atlas.slice(0,200):[]).forEach(a=>{
      if(!a||!idOk(a.id)||ids.has(a.id))return;
      ids.add(a.id);
      const n={id:a.id,parent:idOk(a.parent)?a.parent:null,name:String(a.name||'Area').slice(0,40),desc:String(a.desc||'').slice(0,1500),links:Array.isArray(a.links)?a.links.filter(idOk).slice(0,12):[],shown:!!a.shown,icon:String(a.icon||'').slice(0,4),kind:KINDS.includes(a.kind)?a.kind:'other',notes:String(a.notes||'').slice(0,1500)};
      if(a.x!=null&&a.y!=null){n.x=clamp(a.x,4,96,50);n.y=clamp(a.y,5,65,35);}
      list.push(n);
    });
    list.forEach(a=>{if(!ids.has(a.parent)||a.parent===a.id)a.parent=null;a.links=a.links.filter(id=>ids.has(id)&&id!==a.id);});
    list.forEach(a=>{let s=a,n=0;while(s&&s.parent&&n<250){s=list.find(x=>x.id===s.parent);n++;}if(n>=250)a.parent=null;});
    const pids=new Set(),pl=[];
    (Array.isArray(m.places)?m.places.slice(0,20):[]).forEach(p=>{
      if(!p||!idOk(p.id)||pids.has(p.id))return;
      pids.add(p.id);
      pl.push({id:p.id,name:String(p.name||'Place').slice(0,30),desc:String(p.desc||'').slice(0,500),icon:String(p.icon||'📍').slice(0,4),x:clamp(p.x,4,96,50),y:clamp(p.y,5,57,30)});
    });
    room.atlas=list;room.atlasLoc=null;room.places=pl;room.cloc=null;
    glog('The DM loaded a saved world: '+list.length+' areas and '+pl.length+' map places.');
  }
  function handle(me,m){
    const dm=me.role==='dm';
    if(dm&&UNDOABLE.has(m.type)){room.undo.push(snap());if(room.undo.length>15)room.undo.shift();}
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
      glog(txt,'roll',{r,dmOnly:secret});
    }
    else if(m.type==='ready'&&!dm){me.ready=!me.ready;}
    else if(m.type==='start'&&dm){if(!room.started){room.started=true;glog('The adventure begins!');}}
    else if(m.type==='scene'&&dm){room.scene=String(m.text||'').slice(0,2000);glog('The DM sets a new scene.');}
    else if(m.type==='theme'&&dm){room.theme=THEMES[m.theme]?m.theme:'fantasy';room.loc=0;room.cloc=null;glog('Theme changed to '+THEMES[room.theme].n+'. The party starts at '+THEMES[room.theme].map.locs[0][1]+'.');}
    else if(m.type==='move'&&dm){const L=THEMES[room.theme].map.locs,i=parseInt(m.loc);if(i>=0&&i<L.length&&(i!==room.loc||room.cloc)){room.loc=i;room.cloc=null;glog('The party travels to '+L[i][1]+'.');}}
    else if(m.type==='sheet'&&!dm&&m.sheet){const old=me.sheet||{};me.sheet=Object.assign({},old,{cls:String(m.sheet.cls||'').slice(0,30),notes:String(m.sheet.notes||'').slice(0,1000)});
      ['hp','maxhp','ac','str','dex','con','int','wis','cha'].forEach(k=>me.sheet[k]=parseInt(m.sheet[k])||0);revive(me);}
    else if(m.type==='hp'&&dm){const p=room.players.find(x=>x.id===m.id);if(p&&p.sheet){p.sheet.hp=Math.max(0,Math.min(p.sheet.maxhp,parseInt(m.hp)||0));revive(p);glog(`${p.name}'s HP is now ${p.sheet.hp}/${p.sheet.maxhp}.`);}}
    else if(m.type==='call'&&dm){room.call={label:String(m.label||'Check').slice(0,40),stat:STATS.includes(m.stat)?m.stat:'dex',dc:Math.max(1,Math.min(40,parseInt(m.dc)||10)),done:[]};
      glog(`The DM calls for ${room.call.label} (${room.call.stat.toUpperCase()}) DC ${room.call.dc}.`);}
    else if(m.type==='clearcall'&&dm){room.call=null;}
    else if(m.type==='init'&&!dm){
      if(!room.combat)room.combat={round:1,turn:0,list:[]};
      if(!room.combat.list.find(x=>x.id===me.id)){const v=d(20),b=mod(me.sheet.dex),t=v+b;
        room.combat.list.push({id:me.id,name:me.name,init:t,foe:false});sortCombat(room.combat);
        glog(`${me.name} rolled initiative: ${v}${b>=0?'+':''}${b} = ${t}`,'roll',{r:{who:me.name,sides:20,n:1,rolls:[v],kept:[v],bonus:b,total:t,mode:'normal',crit:v===20?'crit':v===1?'fail':'',label:'Initiative',dc:null,pass:null}});}
    }
    else if(m.type==='addfoe'&&dm){
      if(!room.combat)room.combat={round:1,turn:0,list:[]};
      const hp=Math.max(1,Math.min(999,parseInt(m.hp)||10)),ac=Math.max(0,Math.min(40,parseInt(m.ac)||10));
      let base=String(m.name||'Monster').trim().slice(0,22)||'Monster',nm=base,k=1;
      while(room.combat.list.some(x=>x.name===nm)){k++;nm=base+' '+k;}
      const icon=String(m.icon||'👹').slice(0,4),atk=Math.max(-5,Math.min(20,parseInt(m.atk)||0)),dmg=String(m.dmg||'').slice(0,14),note=String(m.note||'').slice(0,120),target=room.players.some(p=>p.id===m.target&&p.role==='player')?m.target:null;
      room.combat.list.push({id:uid(),name:nm,init:parseInt(m.init)||d(20),foe:true,hp,maxhp:hp,ac,hidden:!!m.hidden,icon,atk,dmg,note,target,cr:String(m.cr||'').slice(0,5),type:String(m.mtype||'').slice(0,12)});sortCombat(room.combat);
      if(!m.hidden)glog('A new enemy appears: '+nm+'!');}
    else if(m.type==='foetarget'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id);if(f&&f.foe){f.target=room.players.some(p=>p.id===m.pid&&p.role==='player')?m.pid:null;}}
    else if(m.type==='foereveal'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id);if(f&&f.foe){f.hidden=!f.hidden;if(!f.hidden)glog(f.name+' is revealed!');}}
    else if(m.type==='setturn'&&dm&&room.combat){const i=room.combat.list.findIndex(x=>x.id===m.id);if(i>=0){room.combat.turn=i;glog(`It is ${room.combat.list[i].name}'s turn.`);}}
    else if(m.type==='kick'&&dm){const p=room.players.find(x=>x.id===m.id&&x.role!=='dm');if(p){if(p.ws){try{p.ws.send(JSON.stringify({type:'kicked'}));p.ws.p=null;p.ws.close();}catch(e){}}room.players=room.players.filter(x=>x!==p);if(room.combat){room.combat.list=room.combat.list.filter(x=>x.id!==p.id);room.combat.list.forEach(x=>{if(x.target===p.id)x.target=null;});}glog(p.name+' was removed by the DM.');}}
    else if(m.type==='fullheal'&&dm){room.players.forEach(p=>{if(p.sheet){p.sheet.hp=p.sheet.maxhp;revive(p);}});glog('The DM fully heals the party.');}
    else if(m.type==='lock'&&dm){room.locked=!room.locked;glog(room.locked?'The DM locked the room.':'The DM unlocked the room.');}
    else if(m.type==='clearlog'&&dm){room.log=[];glog('The DM cleared the log.');}
    else if(m.type==='foehp'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id);if(f&&f.foe){f.hp=Math.max(0,Math.min(f.maxhp,f.hp+(parseInt(m.delta)||0)));if(f.hp===0)glog(f.name+' is down!');}}
    else if(m.type==='foeset'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id);if(f&&f.foe){if(m.cr!==undefined)f.cr=String(m.cr).slice(0,5);if(m.type2!==undefined)f.type=String(m.type2).slice(0,12);if(m.note!==undefined)f.note=String(m.note).slice(0,120);}}
    else if(m.type==='stat'&&dm){const p=room.players.find(x=>x.id===m.id&&x.role==='player');if(p&&p.sheet){['hp','maxhp','ac',...STATS].forEach(k=>{if(m[k]!==undefined&&m[k]!==''){p.sheet[k]=Math.max(0,Math.min(999,parseInt(m[k])||0));}});if(m.notes!==undefined)p.sheet.notes=String(m.notes).slice(0,1000);if(m.abilities!==undefined)p.sheet.abilities=String(m.abilities).slice(0,600);p.sheet.hp=Math.min(p.sheet.hp,p.sheet.maxhp);revive(p);glog(`The DM updated ${p.name}'s stats.`);}}
    else if(m.type==='atlas'&&dm){
      const name=String(m.name||'').trim().slice(0,40),desc=String(m.desc||'').slice(0,1500),a=room.atlas.find(x=>x.id===m.id),links=Array.isArray(m.links)?m.links.filter(id=>id!==m.id&&room.atlas.some(x=>x.id===id)).slice(0,12):null;
      const icon=String(m.icon||'').trim().slice(0,4),kind=KINDS.includes(m.kind)?m.kind:'other',notes=String(m.notes||'').slice(0,1500);
      if(a){if(name)a.name=name;a.desc=desc;if(m.icon!==undefined)a.icon=icon;if(m.kind!==undefined)a.kind=kind;if(m.notes!==undefined)a.notes=notes;if(links)a.links=links;}
      else if(room.atlas.length<200){room.atlas.push({id:uid(),parent:room.atlas.some(x=>x.id===m.parent)?m.parent:null,name:name||'New area',desc,links:[],shown:false,icon,kind,notes});}
    }
    else if(m.type==='atlaspos'&&dm){const a=room.atlas.find(x=>x.id===m.id);if(a){a.x=Math.max(4,Math.min(96,+m.x||50));a.y=Math.max(5,Math.min(65,+m.y||35));}}
    else if(m.type==='atlasparty'&&dm){const a=room.atlas.find(x=>x.id===m.id);if(a){room.atlasLoc=a.id;glog('The party travels to '+a.name+'.');}}
    else if(m.type==='atlasshow'&&dm){const a=room.atlas.find(x=>x.id===m.id);if(a){a.shown=!a.shown;if(a.shown)glog('The DM reveals a place: '+a.name+'.');}}
    else if(m.type==='atlasdel'&&dm){const kill=new Set([m.id]);let ch=true;while(ch){ch=false;room.atlas.forEach(a=>{if(a.parent&&kill.has(a.parent)&&!kill.has(a.id)){kill.add(a.id);ch=true;}});}room.atlas=room.atlas.filter(a=>!kill.has(a.id));room.atlas.forEach(a=>{a.links=(a.links||[]).filter(id=>!kill.has(id));});if(kill.has(room.atlasLoc))room.atlasLoc=null;}
    else if(m.type==='worldimport'&&dm){importWorld(m);}
    else if(m.type==='place'&&dm){
      const name=String(m.name||'').trim().slice(0,30),desc=String(m.desc||'').slice(0,500),icon=String(m.icon||'📍').trim().slice(0,4)||'📍',ex=room.places.find(p=>p.id===m.id);
      if(ex){if(name)ex.name=name;ex.desc=desc;ex.icon=icon;}
      else if(room.places.length<20){const nm=name||'New place';room.places.push({id:uid(),name:nm,desc,icon,x:clamp(m.x,4,96,50),y:clamp(m.y,5,57,30)});glog('A new place appears on the map: '+nm+'.');}
    }
    else if(m.type==='placedel'&&dm){room.places=room.places.filter(p=>p.id!==m.id);if(room.cloc===m.id)room.cloc=null;}
    else if(m.type==='cmove'&&dm){const p=room.places.find(x=>x.id===m.id);if(p&&room.cloc!==p.id){room.cloc=p.id;glog('The party travels to '+p.name+'.');}}
    else if(m.type==='undo'&&dm){const s=room.undo.pop();if(s){const o=JSON.parse(s);o.sheets.forEach(([id,sh,cd])=>{const p=room.players.find(x=>x.id===id);if(p){p.sheet=sh;p.conds=cd;}});room.combat=o.combat;room.loc=o.loc;room.cloc=o.cloc;room.scene=o.scene;room.call=o.call;glog('The DM undid the last action.');}}
    else if(m.type==='chatdel'){const c=room.chat.find(x=>x.id===m.id);if(c&&(dm||c.from===me.id))room.chat=room.chat.filter(x=>x!==c);}
    else if(m.type==='handout'&&dm){const u=String(m.url||'').trim();if(!u){room.handout=null;}else if(/^https:\/\/[^\s<>"']{4,480}$/i.test(u)){room.handout={url:u,caption:String(m.caption||'').slice(0,80)};glog('The DM shares a picture.');}}
    else if(m.type==='bmapnew'&&dm){const u=String(m.bg||'').trim();room.bmap={cols:nint(m.cols,6,24,12),rows:nint(m.rows,4,16,8),bg:/^https:\/\/[^\s<>"']{4,480}$/i.test(u)?u:'',tokens:[]};bmapSync();glog('The DM sets out a battle map.');}
    else if(m.type==='bmapoff'&&dm){room.bmap=null;}
    else if(m.type==='bmapsync'&&dm){bmapSync();}
    else if(m.type==='bmapmove'&&room.bmap){const b=room.bmap,t=b.tokens.find(x=>x.id===m.id),x=parseInt(m.x),y=parseInt(m.y);if(t&&(dm||(t.kind==='pc'&&t.ref===me.id))&&x>=0&&y>=0&&x<b.cols&&y<b.rows&&!b.tokens.some(o=>o!==t&&o.x===x&&o.y===y)){t.x=x;t.y=y;}}
    else if(m.type==='cond'&&dm&&COND.includes(m.cond)){const t=room.players.find(x=>x.id===m.id)||(room.combat&&room.combat.list.find(x=>x.id===m.id));if(t){t.conds=(t.conds||[]).filter(c=>c!==m.cond);if(m.on){t.conds.push(m.cond);glog((t.name)+' is '+m.cond.toLowerCase()+'.');}}}
    else if(m.type==='award'&&dm){const g=nint(m.gold,0,99999,0),xp=nint(m.xp,0,99999,0);room.players.filter(p=>p.role==='player'&&p.sheet&&(!m.to||m.to==='all'||m.to===p.id)).forEach(p=>{const before=lvlOf(p.sheet.xp||0);p.sheet.gold=Math.min(999999,(p.sheet.gold||0)+g);p.sheet.xp=Math.min(999999,(p.sheet.xp||0)+xp);const after=lvlOf(p.sheet.xp);if(after>before)glog(p.name+' reaches level '+after+'!');});if(g||xp)glog('The party receives '+(g?g+' gold':'')+(g&&xp?' and ':'')+(xp?xp+' XP':'')+'.');}
    else if(m.type==='inv'&&!dm&&me.sheet){if(m.inv!==undefined)me.sheet.inv=String(m.inv).slice(0,800);if(m.gold!==undefined)me.sheet.gold=nint(m.gold,0,999999,0);}
    else if(m.type==='slot'){const p=dm?room.players.find(x=>x.id===m.id&&x.role==='player'):me;if(p&&p.sheet){const L=nint(m.lvl,1,9,1)-1;if(!Array.isArray(p.sheet.slots))p.sheet.slots=Array.from({length:9},()=>({m:0,u:0}));const s=p.sheet.slots[L];if(m.m!==undefined)s.m=nint(m.m,0,9,0);if(m.u!==undefined)s.u=nint(m.u,0,9,0);s.u=Math.min(s.u,s.m);}}
    else if(m.type==='rest'&&dm){if(m.kind==='long'){room.players.forEach(p=>{if(p.sheet&&p.role==='player'){p.sheet.hp=p.sheet.maxhp;revive(p);if(Array.isArray(p.sheet.slots))p.sheet.slots.forEach(s=>{s.u=0;});}});glog('The party takes a long rest. Health and spell slots are restored.');}else{room.players.forEach(p=>{if(p.sheet&&p.role==='player'&&p.sheet.hp>0){const h=Math.max(1,d(8)+mod(p.sheet.con));p.sheet.hp=Math.min(p.sheet.maxhp,p.sheet.hp+h);}});glog('The party takes a short rest and recovers some health.');}}
    else if(m.type==='dmg'&&dm){const p=room.players.find(x=>x.id===m.id&&x.role==='player');if(p&&p.sheet){const a=nint(m.amount,1,999,1);if(m.heal){p.sheet.hp=Math.min(p.sheet.maxhp,p.sheet.hp+a);revive(p);glog(p.name+' recovers '+a+' health ('+p.sheet.hp+'/'+p.sheet.maxhp+').');}else{const was=p.sheet.hp;p.sheet.hp=Math.max(0,was-a);glog(p.name+' takes '+a+' damage ('+p.sheet.hp+'/'+p.sheet.maxhp+').');if(was>0&&p.sheet.hp===0)glog(p.name+' is down!');}}}
    else if(m.type==='dsave'&&!dm&&me.sheet&&me.sheet.hp===0&&!me.sheet.dead&&!me.sheet.stable){const v=d(20),s=me.sheet.ds||{s:0,f:0};let txt='';if(v===20){me.sheet.hp=1;revive(me);txt='NAT 20! '+me.name+' springs back with 1 health.';}else{if(v===1)s.f+=2;else if(v>=10)s.s++;else s.f++;me.sheet.ds=s;if(s.f>=3){me.sheet.dead=true;txt=me.name+' has died.';}else if(s.s>=3){me.sheet.stable=true;me.sheet.ds=null;txt=me.name+' is stable.';}else txt=(v>=10?'Success':'Failure')+' ('+s.s+' successes, '+s.f+' failures).';}glog(me.name+' rolls a death save: '+v+'. '+txt,'roll',{r:{who:me.name,sides:20,n:1,rolls:[v],kept:[v],bonus:0,total:v,mode:'normal',crit:v===20?'crit':v===1?'fail':'',label:'Death save',dc:10,pass:v>=10}});}
    else if(m.type==='monatk'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id&&x.foe),tp=f&&room.players.find(p=>p.id===f.target&&p.sheet);if(f&&!tp){glog(f.name+' has no target. Pick who it fights first.');}else if(f){const v=d(20),tot=v+(f.atk||0),ac=tp.sheet.ac||10,hit=v===20||(v!==1&&tot>=ac);glog(`${f.name} attacks ${tp.name}: ${v}${f.atk?(f.atk>0?'+':'')+f.atk:''} = ${tot} vs AC ${ac}: ${hit?(v===20?'CRITICAL HIT':'HIT'):'MISS'}`,'roll',{r:{who:f.name,sides:20,n:1,rolls:[v],kept:[v],bonus:f.atk||0,total:tot,mode:'normal',crit:v===20?'crit':v===1?'fail':'',label:'attack',dc:ac,pass:hit}});if(hit){const g=/(\d+)d(\d+)\s*([+-]\s*\d+)?/.exec(f.dmg||'');if(g){const n=Math.min(10,+g[1])*(v===20?2:1),sd=Math.max(2,Math.min(100,+g[2]));let t=+((g[3]||'0').replace(/\s/g,''));const rl=[];for(let i=0;i<n;i++){const q=d(sd);rl.push(q);t+=q;}t=Math.max(1,t);const was=tp.sheet.hp;tp.sheet.hp=Math.max(0,was-t);glog(`${tp.name} takes ${t} damage [${rl.join(', ')}] (${tp.sheet.hp}/${tp.sheet.maxhp}).`);if(was>0&&tp.sheet.hp===0)glog(tp.name+' is down!');}else glog(f.name+' has no damage set.');}}}
    else if(m.type==='remove'&&dm&&room.combat){const i=room.combat.list.findIndex(x=>x.id===m.id);if(i>=0){room.combat.list.splice(i,1);if(room.combat.turn>=room.combat.list.length)room.combat.turn=0;}}
    else if(m.type==='next'&&dm&&room.combat&&room.combat.list.length){const c=room.combat;c.turn++;if(c.turn>=c.list.length){c.turn=0;c.round++;}glog(`Round ${c.round}: it is ${c.list[c.turn].name}'s turn.`);}
    else if(m.type==='endcombat'&&dm){room.combat=null;glog('Combat ended.');}
    if(room.bmap)bmapSync();
    pushAll();
  }
  const fail=(ws,message)=>ws.send(JSON.stringify({type:'error',message}));
  const local={cid:'local',readyState:1,send:x=>{if(localFn)localFn(x);},close(){}};
  function onMessage(ws,raw){
    let m;try{m=JSON.parse(raw);}catch(e){return;}
    if(!ws.p){
      const name=String(m.name||'').trim().slice(0,20);
      if(!name)return fail(ws,'Please type your name first.');
      if(m.type==='create'&&!room.players.some(x=>x.role==='dm')){
        const p={id:uid(),token:uid()+uid(),name,role:'dm',sheet:null,ws};room.players.push(p);
        ws.p=p;glog(name+' created the room as DM.');
        ws.send(JSON.stringify({type:'joined',id:p.id,token:p.token,code:room.code}));pushAll();
      }else if(m.type==='join'){
        if(String(m.code||'').toUpperCase()!==room.code)return fail(ws,'Room not found. Check the code with your DM.');
        let p=room.players.find(x=>x.name.toLowerCase()===name.toLowerCase());
        if(p){if(!m.token||m.token!==p.token)return fail(ws,'That name is already taken in this room. Pick a different name.');if(p.ws&&p.ws!==ws){try{p.ws.p=null;p.ws.close();}catch(e){}}p.ws=ws;glog(p.name+' reconnected.');}
        else{
          if(room.locked)return fail(ws,'The DM has locked this room.');
          if(room.players.filter(x=>x.role==='player').length>=4)return fail(ws,'This room is full (4 players max).');
          p={id:uid(),token:uid()+uid(),name,role:'player',sheet:{cls:'',hp:10,maxhp:10,ac:10,str:10,dex:10,con:10,int:10,wis:10,cha:10,notes:'',abilities:'',inv:'',gold:0,xp:0,slots:Array.from({length:9},()=>({m:0,u:0}))},ws};
          room.players.push(p);glog(name+' joined.');
        }
        ws.p=p;
        ws.send(JSON.stringify({type:'joined',id:p.id,token:p.token,code:room.code}));if(room.bmap)bmapSync();pushAll();
      }
    }else{
      try{handle(ws.p,m);}catch(e){console.error(e);}
    }
  }
  function onClose(ws){if(ws.p&&ws.p.ws===ws){ws.p.ws=null;pushAll();}}
  return {
    setLocal(fn){localFn=fn;},
    local(raw){onMessage(local,raw);},
    message(cid,raw,connObj){
      let o;try{o=JSON.parse(raw);}catch(e){return;}
      let c=conns.get(cid);
      if(o.type==='bye'){if(c){onClose(c);conns.delete(cid);}return;}
      if(!c){c=connObj||{cid,readyState:1,send:x=>sendTo(cid,x),close(){this.readyState=3;}};conns.set(cid,c);}
      onMessage(c,raw);
    }
  };
}
if(typeof module!=='undefined')module.exports=createHost;
