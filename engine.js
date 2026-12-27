function createHost(code,sendTo){
  const room={code,theme:'fantasy',loc:0,scene:'The adventure awaits...',log:[],chat:[],players:[],call:null,combat:null,started:false,atlas:[],atlasLoc:null,themes:{}};
  const conns=new Map();let localFn=null;
  const STATS=['str','dex','con','int','wis','cha'];
  const KINDS=['place','city','building','dungeon','wild','camp'];
  const uid=()=>Math.random().toString(36).slice(2,9);
  const mod=v=>Math.floor(((parseInt(v)||10)-10)/2);
  const d=n=>1+Math.floor(Math.random()*n);
  const clip=(v,n)=>String(v==null?'':v).trim().slice(0,n);
  const TH=k=>room.themes[k]||THEMES[k];
  function nodeFields(r){return {name:clip(r.name,40),desc:String(r.desc||'').slice(0,1500),notes:String(r.notes||'').slice(0,1500),icon:clip(r.icon,4),kind:KINDS.includes(r.kind)?r.kind:'place'};}
  function cleanTheme(r){
    if(!r||typeof r!=='object')return null;
    const col=(v,df)=>/^#[0-9a-fA-F]{6}$/.test(String(v))?String(v):df;
    const name=clip(r.name,24);if(!name)return null;
    const icon=clip(r.icon,4)||'🎲';
    const list=a=>Array.isArray(a)?a.map(x=>clip(x,80)).filter(Boolean).slice(0,10):[];
    const locs=(Array.isArray(r.locs)?r.locs:[]).slice(0,7).map(l=>Array.isArray(l)?[clip(l[0],4)||'📍',clip(l[1],30)||'New place',clip(l[2],80)||'Somewhere new.']:['📍','New place','Somewhere new.']);
    while(locs.length<7)locs.push(['📍','Place '+(locs.length+1),'Somewhere new.']);
    const classes=list(r.classes),hooks=list(r.hooks);
    const src={name,icon,bg:col(r.bg,'#1b1a2e'),panel:col(r.panel,'#2a2850'),accent:col(r.accent,'#f5b83d'),mbg1:col(r.mbg1,'#2d4a2b'),mbg2:col(r.mbg2,'#6b8a3f'),deco:clip(r.deco,12)||icon,classes:classes.length?classes:['Adventurer'],hooks:hooks.length?hooks:['A new adventure begins.'],locs};
    return {n:icon+' '+name,bg:src.bg,panel:src.panel,accent:src.accent,classes:src.classes,hooks:src.hooks,map:{bg:[src.mbg1,src.mbg2],deco:src.deco,locs},src};
  }
  function glog(text,kind='sys',extra={}){room.log.push({id:uid(),text,kind,t:Date.now(),...extra});if(room.log.length>200)room.log.shift();}
  function atlasFor(p){if(p.role==='dm')return room.atlas;const ok=new Set();let ch=true;while(ch){ch=false;room.atlas.forEach(a=>{if(a.shown&&!ok.has(a.id)&&(!a.parent||ok.has(a.parent))){ok.add(a.id);ch=true;}});}return room.atlas.filter(a=>ok.has(a.id)).map(a=>{const r={...a};delete r.notes;return r;});}
  function viewCombat(p){const c=room.combat;if(!c)return null;if(p.role==='dm')return c;const cur=c.list[c.turn],list=c.list.filter(x=>!x.hidden).map(x=>({id:x.id,name:x.name,init:x.init,foe:x.foe,hp:x.hp,maxhp:x.maxhp,icon:x.icon,target:x.target}));return {round:c.round,turn:list.findIndex(x=>cur&&x.id===cur.id),list};}
  function viewFor(p){const at=atlasFor(p);return {code:room.code,theme:room.theme,customThemes:room.themes,loc:room.loc,scene:room.scene,call:room.call,combat:viewCombat(p),started:room.started,locked:!!room.locked,atlas:at,atlasLoc:at.some(a=>a.id===room.atlasLoc)?room.atlasLoc:null,log:room.log.filter(l=>!l.dmOnly||p.role==='dm'),chat:room.chat.filter(c=>!c.to||c.to===p.id||c.from===p.id),players:room.players.map(x=>({id:x.id,name:x.name,role:x.role,ready:!!x.ready,sheet:x.sheet}))};}
  function pushAll(){room.players.forEach(p=>{if(p.ws&&p.ws.readyState===1)p.ws.send(JSON.stringify({type:'state',state:viewFor(p)}));});}
  function sortCombat(c){const cur=c.list[c.turn];c.list.sort((a,b)=>b.init-a.init);c.turn=Math.max(0,c.list.indexOf(cur));}
  function handle(me,m){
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
      glog(txt,'roll',{r,dmOnly:secret});
    }
    else if(m.type==='ready'&&!dm){me.ready=!me.ready;}
    else if(m.type==='start'&&dm){if(!room.started){room.started=true;glog('The adventure begins!');}}
    else if(m.type==='scene'&&dm){room.scene=String(m.text||'').slice(0,2000);glog('The DM sets a new scene.');}
    else if(m.type==='theme'&&dm){room.theme=(room.themes[m.theme]||THEMES[m.theme])?m.theme:'fantasy';room.loc=0;glog('Theme changed to '+TH(room.theme).n+'. The party starts at '+TH(room.theme).map.locs[0][1]+'.');}
    else if(m.type==='addtheme'&&dm){const t=cleanTheme(m.theme);if(t&&Object.keys(room.themes).length<12){room.themes['c_'+uid()]=t;glog('The DM created a new theme: '+t.n+'.');}}
    else if(m.type==='deltheme'&&dm){if(room.themes[m.key]){delete room.themes[m.key];if(room.theme===m.key){room.theme='fantasy';room.loc=0;}}}
    else if(m.type==='move'&&dm){const L=TH(room.theme).map.locs,i=parseInt(m.loc);if(i>=0&&i<L.length&&i!==room.loc){room.loc=i;glog('The party travels to '+L[i][1]+'.');}}
    else if(m.type==='sheet'&&!dm&&m.sheet){const keep=me.sheet&&me.sheet.abilities||'';me.sheet={cls:String(m.sheet.cls||'').slice(0,30),notes:String(m.sheet.notes||'').slice(0,1000),abilities:keep};
      ['hp','maxhp','ac','str','dex','con','int','wis','cha'].forEach(k=>me.sheet[k]=parseInt(m.sheet[k])||0);}
    else if(m.type==='myabil'&&!dm&&me.sheet){me.sheet.abilities=String(m.text||'').slice(0,600);}
    else if(m.type==='hp'&&dm){const p=room.players.find(x=>x.id===m.id);if(p&&p.sheet){p.sheet.hp=Math.max(0,Math.min(p.sheet.maxhp,parseInt(m.hp)||0));glog(`${p.name}'s HP is now ${p.sheet.hp}/${p.sheet.maxhp}.`);}}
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
      room.combat.list.push({id:uid(),name:nm,init:parseInt(m.init)||d(20),foe:true,hp,maxhp:hp,ac,hidden:!!m.hidden,icon,atk,dmg,note,target,cr:clip(m.cr,5),type:clip(m.ftype,12)});sortCombat(room.combat);
      if(!m.hidden)glog('A new enemy appears: '+nm+'!');}
    else if(m.type==='foetarget'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id);if(f&&f.foe){f.target=room.players.some(p=>p.id===m.pid&&p.role==='player')?m.pid:null;}}
    else if(m.type==='foereveal'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id);if(f&&f.foe){f.hidden=!f.hidden;if(!f.hidden)glog(f.name+' is revealed!');}}
    else if(m.type==='setturn'&&dm&&room.combat){const i=room.combat.list.findIndex(x=>x.id===m.id);if(i>=0){room.combat.turn=i;glog(`It is ${room.combat.list[i].name}'s turn.`);}}
    else if(m.type==='kick'&&dm){const p=room.players.find(x=>x.id===m.id&&x.role!=='dm');if(p){if(p.ws){try{p.ws.send(JSON.stringify({type:'kicked'}));p.ws.p=null;p.ws.close();}catch(e){}}room.players=room.players.filter(x=>x!==p);if(room.combat){room.combat.list=room.combat.list.filter(x=>x.id!==p.id);room.combat.list.forEach(x=>{if(x.target===p.id)x.target=null;});}glog(p.name+' was removed by the DM.');}}
    else if(m.type==='fullheal'&&dm){room.players.forEach(p=>{if(p.sheet)p.sheet.hp=p.sheet.maxhp;});glog('The DM fully heals the party.');}
    else if(m.type==='lock'&&dm){room.locked=!room.locked;glog(room.locked?'The DM locked the room.':'The DM unlocked the room.');}
    else if(m.type==='clearlog'&&dm){room.log=[];glog('The DM cleared the log.');}
    else if(m.type==='foehp'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id);if(f&&f.foe){f.hp=Math.max(0,Math.min(f.maxhp,f.hp+(parseInt(m.delta)||0)));if(f.hp===0)glog(f.name+' is down!');}}
    else if(m.type==='foeset'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id);if(f&&f.foe){if(m.cr!==undefined)f.cr=clip(m.cr,5);if(m.type2!==undefined)f.type=clip(m.type2,12);if(m.note!==undefined)f.note=String(m.note).slice(0,120);}}
    else if(m.type==='stat'&&dm){const p=room.players.find(x=>x.id===m.id&&x.role==='player');if(p&&p.sheet){['hp','maxhp','ac',...STATS].forEach(k=>{if(m[k]!==undefined&&m[k]!==''){p.sheet[k]=Math.max(0,Math.min(999,parseInt(m[k])||0));}});if(m.notes!==undefined)p.sheet.notes=String(m.notes).slice(0,1000);if(m.abilities!==undefined)p.sheet.abilities=String(m.abilities).slice(0,600);p.sheet.hp=Math.min(p.sheet.hp,p.sheet.maxhp);glog(`The DM updated ${p.name}'s stats.`);}}
    else if(m.type==='atlas'&&dm){const f=nodeFields(m),a=room.atlas.find(x=>x.id===m.id),links=Array.isArray(m.links)?m.links.filter(id=>id!==m.id&&room.atlas.some(x=>x.id===id)).slice(0,12):null;if(a){if(f.name)a.name=f.name;a.desc=f.desc;a.notes=f.notes;a.icon=f.icon;a.kind=f.kind;if(links)a.links=links;}else if(room.atlas.length<200){room.atlas.push({id:uid(),parent:room.atlas.some(x=>x.id===m.parent)?m.parent:null,name:f.name||'New area',desc:f.desc,notes:f.notes,icon:f.icon,kind:f.kind,links:[],shown:false});}}
    else if(m.type==='atlasimport'&&dm&&Array.isArray(m.atlas)){const src=m.atlas.filter(r=>r&&typeof r==='object'&&r.id).slice(0,200),idm=Object.create(null);src.forEach(r=>{idm[r.id]=uid();});room.atlas=src.map(r=>{const f=nodeFields(r),n={id:idm[r.id],parent:idm[r.parent]||null,name:f.name||'Area',desc:f.desc,notes:f.notes,icon:f.icon,kind:f.kind,links:(Array.isArray(r.links)?r.links:[]).map(i=>idm[i]).filter(Boolean).slice(0,12),shown:!!r.shown};if(typeof r.x==='number'&&typeof r.y==='number'){n.x=Math.max(4,Math.min(96,r.x));n.y=Math.max(5,Math.min(65,r.y));}return n;});room.atlasLoc=idm[m.loc]||null;if(Array.isArray(m.themes)){m.themes.slice(0,12).forEach(t=>{const c=cleanTheme(t);if(c&&Object.keys(room.themes).length<12)room.themes['c_'+uid()]=c;});}glog('The DM loaded a saved world.');}
    else if(m.type==='atlaspos'&&dm){const a=room.atlas.find(x=>x.id===m.id);if(a){a.x=Math.max(4,Math.min(96,+m.x||50));a.y=Math.max(5,Math.min(65,+m.y||35));}}
    else if(m.type==='atlasparty'&&dm){const a=room.atlas.find(x=>x.id===m.id);if(a){room.atlasLoc=a.id;glog('The party travels to '+a.name+'.');}}
    else if(m.type==='atlasshow'&&dm){const a=room.atlas.find(x=>x.id===m.id);if(a){a.shown=!a.shown;if(a.shown)glog('The DM reveals a place: '+a.name+'.');}}
    else if(m.type==='atlasdel'&&dm){const kill=new Set([m.id]);let ch=true;while(ch){ch=false;room.atlas.forEach(a=>{if(a.parent&&kill.has(a.parent)&&!kill.has(a.id)){kill.add(a.id);ch=true;}});}room.atlas=room.atlas.filter(a=>!kill.has(a.id));room.atlas.forEach(a=>{a.links=(a.links||[]).filter(id=>!kill.has(id));});if(kill.has(room.atlasLoc))room.atlasLoc=null;}
    else if(m.type==='remove'&&dm&&room.combat){const i=room.combat.list.findIndex(x=>x.id===m.id);if(i>=0){room.combat.list.splice(i,1);if(room.combat.turn>=room.combat.list.length)room.combat.turn=0;}}
    else if(m.type==='next'&&dm&&room.combat&&room.combat.list.length){const c=room.combat;c.turn++;if(c.turn>=c.list.length){c.turn=0;c.round++;}glog(`Round ${c.round}: it is ${c.list[c.turn].name}'s turn.`);}
    else if(m.type==='endcombat'&&dm){room.combat=null;glog('Combat ended.');}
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
          p={id:uid(),token:uid()+uid(),name,role:'player',sheet:{cls:'',hp:10,maxhp:10,ac:10,str:10,dex:10,con:10,int:10,wis:10,cha:10,notes:'',abilities:''},ws};
          room.players.push(p);glog(name+' joined.');
        }
        ws.p=p;
        ws.send(JSON.stringify({type:'joined',id:p.id,token:p.token,code:room.code}));pushAll();
      }
    }else{
      try{handle(ws.p,m);}catch(e){console.error(e);}
    }
  }
  function onClose(ws){if(ws.p&&ws.p.ws===ws){ws.p.ws=null;}}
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
