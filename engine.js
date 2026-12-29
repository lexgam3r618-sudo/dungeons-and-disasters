function createHost(code,sendTo){
  const room={code,theme:'fantasy',loc:0,scene:'The adventure awaits...',log:[],chat:[],players:[],call:null,combat:null,started:false,atlas:[],atlasLoc:null,places:[],cloc:null,history:[],sceneImg:'',bmap:{on:false,w:12,h:8,bg:'',pos:{}}};
  const conns=new Map();let localFn=null;
  const STATS=['str','dex','con','int','wis','cha'];
  const CONDS=['poisoned','prone','stunned','blinded','frightened','charmed','restrained','paralyzed','invisible','concentrating','unconscious','burning'];
  const UNDOABLE=['hp','dmg','fullheal','stat','addfoe','foehp','foeset','foereveal','foetarget','setturn','remove','next','endcombat','move','cmove','scene','call','clearcall','award','rest','cond','theme'];
  const urlOk=u=>typeof u==='string'&&/^https:\/\/[^\s"'<>\\]{3,280}$/.test(u);
  const KINDS=['city','building','dungeon','wilderness','other'];
  const uid=()=>Math.random().toString(36).slice(2,9);
  const mod=v=>Math.floor(((parseInt(v)||10)-10)/2);
  const d=n=>1+Math.floor(Math.random()*n);
  const idOk=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,16}$/.test(s);
  const clamp=(v,lo,hi,def)=>Math.max(lo,Math.min(hi,isFinite(+v)&&v!==null&&v!==''?+v:def));
  function ensureSheet(p){if(!p.sheet)return;const s=p.sheet;if(s.gold===undefined)s.gold=0;if(s.xp===undefined)s.xp=0;if(s.inventory===undefined)s.inventory='';if(!Array.isArray(s.slots))s.slots=[0,1,2,3,4].map(()=>({max:0,used:0}));if(s.dsS===undefined)s.dsS=0;if(s.dsF===undefined)s.dsF=0;}
  function snap(label){room.players.forEach(ensureSheet);room.history.push({label,data:JSON.stringify({loc:room.loc,cloc:room.cloc,scene:room.scene,call:room.call,combat:room.combat,sceneImg:room.sceneImg,theme:room.theme,sheets:Object.fromEntries(room.players.filter(p=>p.sheet).map(p=>[p.id,p.sheet])),conds:Object.fromEntries(room.players.map(p=>[p.id,p.conds||[]]))})});if(room.history.length>20)room.history.shift();}
  function restore(){const h=room.history.pop();if(!h)return;const d=JSON.parse(h.data);room.loc=d.loc;room.cloc=d.cloc;room.scene=d.scene;room.call=d.call;room.combat=d.combat;room.sceneImg=d.sceneImg;room.theme=d.theme;room.players.forEach(p=>{if(d.sheets[p.id])p.sheet=d.sheets[p.id];if(d.conds[p.id])p.conds=d.conds[p.id];});glog('The DM undid '+h.label+'.');}
  function bpos(id,kind){const b=room.bmap;if(!b.pos[id]){const used=new Set(Object.values(b.pos).map(p=>p.x+','+p.y));const cols=kind==='f'?[b.w-2,b.w-3,b.w-4,b.w-1]:[1,2,3,0];for(const c of cols){for(let r=0;r<b.h;r++){if(c>=0&&c<b.w&&!used.has(c+','+r)){b.pos[id]={x:c,y:r};return b.pos[id];}}}b.pos[id]={x:0,y:0};}return b.pos[id];}
  function bmapFor(p){const b=room.bmap,pos={};room.players.filter(x=>x.role==='player').forEach(x=>{pos[x.id]=bpos(x.id,'p');});if(room.combat)room.combat.list.filter(x=>x.foe&&(p.role==='dm'||!x.hidden)).forEach(x=>{pos[x.id]=bpos(x.id,'f');});return {on:b.on,w:b.w,h:b.h,bg:b.bg,pos};}
  function glog(text,kind='sys',extra={}){room.log.push({id:uid(),text,kind,t:Date.now(),...extra});if(room.log.length>200)room.log.shift();}
  function atlasFor(p){if(p.role==='dm')return room.atlas;const ok=new Set();let ch=true;while(ch){ch=false;room.atlas.forEach(a=>{if(a.shown&&!ok.has(a.id)&&(!a.parent||ok.has(a.parent))){ok.add(a.id);ch=true;}});}return room.atlas.filter(a=>ok.has(a.id)).map(a=>{const {notes,...rest}=a;return rest;});}
  function pubSheet(x,p){return x.sheet&&x.id!==p.id&&p.role!=='dm'?Object.fromEntries(Object.entries(x.sheet).filter(([k])=>k!=='abilities')):x.sheet;}
  function viewCombat(p){const c=room.combat;if(!c)return null;if(p.role==='dm')return c;const cur=c.list[c.turn],list=c.list.filter(x=>!x.hidden).map(x=>({id:x.id,name:x.name,init:x.init,foe:x.foe,hp:x.hp,maxhp:x.maxhp,icon:x.icon,target:x.target,conds:x.conds||[]}));return {round:c.round,turn:list.findIndex(x=>cur&&x.id===cur.id),list};}
  function viewFor(p){room.players.forEach(ensureSheet);const at=atlasFor(p);return {code:room.code,theme:room.theme,loc:room.loc,scene:room.scene,call:room.call,combat:viewCombat(p),started:room.started,locked:!!room.locked,atlas:at,atlasLoc:at.some(a=>a.id===room.atlasLoc)?room.atlasLoc:null,places:room.places,cloc:room.cloc,sceneImg:room.sceneImg,bmap:bmapFor(p),undo:p.role==='dm'&&room.history.length?room.history[room.history.length-1].label:null,log:room.log.filter(l=>!l.dmOnly||p.role==='dm'),chat:room.chat.filter(c=>!c.to||c.to===p.id||c.from===p.id),players:room.players.map(x=>({id:x.id,name:x.name,role:x.role,ready:!!x.ready,online:!!(x.ws&&x.ws.readyState===1),conds:x.conds||[],sheet:pubSheet(x,p)}))};}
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
    if(dm&&UNDOABLE.includes(m.type))snap(m.type);
    ensureSheet(me);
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
    else if(m.type==='undo'&&dm){restore();}
    else if(m.type==='chatdel'&&dm){room.chat=room.chat.filter(c=>c.id!==m.id);}
    else if(m.type==='sceneimg'&&dm){room.sceneImg=urlOk(m.url)?m.url:'';glog(room.sceneImg?'The DM shows a picture.':'The DM clears the picture.');}
    else if(m.type==='dmg'&&dm){const p=room.players.find(x=>x.id===m.id&&x.role==='player');const n=Math.max(-999,Math.min(999,parseInt(m.amount)||0));if(p&&p.sheet&&n){p.sheet.hp=Math.max(0,Math.min(p.sheet.maxhp,p.sheet.hp-n));glog(n>0?`${p.name} takes ${n} damage (${p.sheet.hp}/${p.sheet.maxhp}).`:`${p.name} heals ${-n} (${p.sheet.hp}/${p.sheet.maxhp}).`);if(p.sheet.hp===0&&n>0)glog(p.name+' is down!');}}
    else if(m.type==='cond'&&dm&&CONDS.includes(m.cond)){let t=room.players.find(x=>x.id===m.id&&x.role==='player');if(!t&&room.combat)t=room.combat.list.find(x=>x.id===m.id&&x.foe);if(t){t.conds=t.conds||[];const i=t.conds.indexOf(m.cond);if(i>=0)t.conds.splice(i,1);else if(t.conds.length<8){t.conds.push(m.cond);glog(t.name+' is '+m.cond+'.');}}}
    else if(m.type==='award'&&dm){const xp=Math.max(0,Math.min(99999,parseInt(m.xp)||0)),gold=Math.max(0,Math.min(99999,parseInt(m.gold)||0));room.players.filter(x=>x.role==='player').forEach(x=>{x.sheet.xp=Math.min(999999,x.sheet.xp+xp);x.sheet.gold=Math.min(999999,x.sheet.gold+gold);});if(xp||gold)glog(`The party earns ${xp} XP and ${gold} gold each.`);}
    else if(m.type==='rest'&&dm){room.players.filter(x=>x.role==='player').forEach(x=>{const s=x.sheet;if(m.kind==='long'){s.hp=s.maxhp;s.slots.forEach(l=>{l.used=0;});s.dsS=0;s.dsF=0;}else{s.hp=Math.min(s.maxhp,s.hp+Math.ceil(s.maxhp/4));}});glog(m.kind==='long'?'The party takes a long rest.':'The party takes a short rest.');}
    else if((m.type==='inv'||m.type==='slot'||m.type==='dsave')&&(me.role==='player'||dm)){
      const t=(dm&&m.id)?room.players.find(x=>x.id===m.id&&x.role==='player'):me;
      if(t&&t.sheet){
        if(m.type==='inv')t.sheet.inventory=String(m.text||'').slice(0,800);
        else if(m.type==='slot'){const l=t.sheet.slots[(parseInt(m.lvl)||1)-1];if(l){if(m.max!==undefined)l.max=Math.max(0,Math.min(9,parseInt(m.max)||0));if(m.used!==undefined)l.used=Math.max(0,parseInt(m.used)||0);l.used=Math.min(l.used,l.max);}}
        else{if(m.s!==undefined)t.sheet.dsS=Math.max(0,Math.min(3,parseInt(m.s)||0));if(m.f!==undefined)t.sheet.dsF=Math.max(0,Math.min(3,parseInt(m.f)||0));if(t.sheet.dsS>=3){t.sheet.hp=Math.max(1,t.sheet.hp);glog(t.name+' stabilizes!');t.sheet.dsS=0;t.sheet.dsF=0;}else if(t.sheet.dsF>=3)glog(t.name+' has fallen.');}
      }
    }
    else if(m.type==='bmapset'&&dm){const b=room.bmap;if(m.on!==undefined)b.on=!!m.on;if(m.w!==undefined)b.w=Math.max(6,Math.min(24,parseInt(m.w)||12));if(m.h!==undefined)b.h=Math.max(4,Math.min(16,parseInt(m.h)||8));if(m.bg!==undefined)b.bg=urlOk(m.bg)?m.bg:'';Object.values(b.pos).forEach(p=>{p.x=Math.min(p.x,b.w-1);p.y=Math.min(p.y,b.h-1);});}
    else if(m.type==='bmapreset'&&dm){room.bmap.pos={};}
    else if(m.type==='tmove'){const b=room.bmap;const mine=me.id===m.id,foe=room.combat&&room.combat.list.find(x=>x.id===m.id&&x.foe),pl=room.players.find(x=>x.id===m.id&&x.role==='player');if((dm&&(foe||pl))||(mine&&pl)){const x=Math.max(0,Math.min(b.w-1,parseInt(m.x)||0)),y=Math.max(0,Math.min(b.h-1,parseInt(m.y)||0));const taken=Object.entries(b.pos).some(([id,p])=>id!==m.id&&p.x===x&&p.y===y);if(!taken){bpos(m.id,foe?'f':'p');b.pos[m.id]={x,y};}}}
    else if(m.type==='ready'&&!dm){me.ready=!me.ready;}
    else if(m.type==='start'&&dm){if(!room.started){room.started=true;glog('The adventure begins!');}}
    else if(m.type==='scene'&&dm){room.scene=String(m.text||'').slice(0,2000);glog('The DM sets a new scene.');}
    else if(m.type==='theme'&&dm){room.theme=THEMES[m.theme]?m.theme:'fantasy';room.loc=0;room.cloc=null;glog('Theme changed to '+THEMES[room.theme].n+'. The party starts at '+THEMES[room.theme].map.locs[0][1]+'.');}
    else if(m.type==='move'&&dm){const L=THEMES[room.theme].map.locs,i=parseInt(m.loc);if(i>=0&&i<L.length&&(i!==room.loc||room.cloc)){room.loc=i;room.cloc=null;glog('The party travels to '+L[i][1]+'.');}}
    else if(m.type==='sheet'&&!dm&&m.sheet){const old=me.sheet||{};me.sheet={...old,cls:String(m.sheet.cls||'').slice(0,30),notes:String(m.sheet.notes||'').slice(0,1000),abilities:old.abilities||''};
      ['hp','maxhp','ac','str','dex','con','int','wis','cha'].forEach(k=>me.sheet[k]=parseInt(m.sheet[k])||0);}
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
      room.combat.list.push({id:uid(),name:nm,init:parseInt(m.init)||d(20),foe:true,hp,maxhp:hp,ac,hidden:!!m.hidden,icon,atk,dmg,note,target,cr:String(m.cr||'').slice(0,5),type:String(m.mtype||'').slice(0,12)});sortCombat(room.combat);
      if(!m.hidden)glog('A new enemy appears: '+nm+'!');}
    else if(m.type==='foetarget'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id);if(f&&f.foe){f.target=room.players.some(p=>p.id===m.pid&&p.role==='player')?m.pid:null;}}
    else if(m.type==='foereveal'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id);if(f&&f.foe){f.hidden=!f.hidden;if(!f.hidden)glog(f.name+' is revealed!');}}
    else if(m.type==='setturn'&&dm&&room.combat){const i=room.combat.list.findIndex(x=>x.id===m.id);if(i>=0){room.combat.turn=i;glog(`It is ${room.combat.list[i].name}'s turn.`);}}
    else if(m.type==='kick'&&dm){const p=room.players.find(x=>x.id===m.id&&x.role!=='dm');if(p){if(p.ws){try{p.ws.send(JSON.stringify({type:'kicked'}));p.ws.p=null;p.ws.close();}catch(e){}}room.players=room.players.filter(x=>x!==p);if(room.combat){room.combat.list=room.combat.list.filter(x=>x.id!==p.id);room.combat.list.forEach(x=>{if(x.target===p.id)x.target=null;});}glog(p.name+' was removed by the DM.');}}
    else if(m.type==='fullheal'&&dm){room.players.forEach(p=>{if(p.sheet)p.sheet.hp=p.sheet.maxhp;});glog('The DM fully heals the party.');}
    else if(m.type==='lock'&&dm){room.locked=!room.locked;glog(room.locked?'The DM locked the room.':'The DM unlocked the room.');}
    else if(m.type==='clearlog'&&dm){room.log=[];glog('The DM cleared the log.');}
    else if(m.type==='foehp'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id);if(f&&f.foe){f.hp=Math.max(0,Math.min(f.maxhp,f.hp+(parseInt(m.delta)||0)));if(f.hp===0)glog(f.name+' is down!');}}
    else if(m.type==='foeset'&&dm&&room.combat){const f=room.combat.list.find(x=>x.id===m.id);if(f&&f.foe){if(m.cr!==undefined)f.cr=String(m.cr).slice(0,5);if(m.type2!==undefined)f.type=String(m.type2).slice(0,12);if(m.note!==undefined)f.note=String(m.note).slice(0,120);}}
    else if(m.type==='stat'&&dm){const p=room.players.find(x=>x.id===m.id&&x.role==='player');if(p&&p.sheet){['hp','maxhp','ac',...STATS].forEach(k=>{if(m[k]!==undefined&&m[k]!==''){p.sheet[k]=Math.max(0,Math.min(999,parseInt(m[k])||0));}});if(m.notes!==undefined)p.sheet.notes=String(m.notes).slice(0,1000);if(m.abilities!==undefined)p.sheet.abilities=String(m.abilities).slice(0,600);p.sheet.hp=Math.min(p.sheet.hp,p.sheet.maxhp);glog(`The DM updated ${p.name}'s stats.`);}}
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
          p={id:uid(),token:uid()+uid(),name,role:'player',sheet:{cls:'',hp:10,maxhp:10,ac:10,str:10,dex:10,con:10,int:10,wis:10,cha:10,notes:'',abilities:'',gold:0,xp:0,inventory:'',slots:[0,1,2,3,4].map(()=>({max:0,used:0})),dsS:0,dsF:0},ws};
          room.players.push(p);glog(name+' joined.');
        }
        ws.p=p;
        ws.send(JSON.stringify({type:'joined',id:p.id,token:p.token,code:room.code}));pushAll();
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
