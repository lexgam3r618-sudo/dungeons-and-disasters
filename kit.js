(function(){
if(typeof document==='undefined')return;
var KIT={"fantasy": {"m": ["Goblin Raider|👺|7|13|4|1d6+2|goblin|1/4|Fights in packs. Flees if the leader falls.", "Skeleton Guard|💀|13|13|4|1d6+2|undead|1/4|Immune to poison. A hard smash scatters it.", "Dire Wolf|🐺|26|14|5|2d6+3|beast|1|A big hit knocks the target prone.", "Young Dragon|🐉|110|17|8|2d10+4|dragon|6|Breathes fire every third turn."], "e": ["Goblin Ambush|Goblin Raider x3|Goblins burst from the brush on the forest road.", "Crypt Guards|Skeleton Guard x2,Dire Wolf|Bones and a hungry wolf guard the old keep.", "The Dragon's Roost|Young Dragon|The dragon wakes as the party climbs Dragon Peak."], "n": ["Mara Thistle|Innkeeper|Hums a tune whenever she lies.", "Brother Aldric|Wandering priest|Collects strange old coins.", "Captain Vex|Town guard|Owes a favor to the thieves."]}, "spongebob": {"m": ["Angry Jellyfish|🪼|9|12|3|1d4+1|jelly|1/8|Stings. Stunned by loud noises.", "Wind-up Robot|🤖|22|14|4|1d8+2|robot|1|Short circuits after a big splash.", "Grumpy Barracuda|🐟|34|12|5|2d6|fish|1|Bites hard. Hates being laughed at.", "Sunken Ghost|👻|45|13|5|2d8|undead|3|Floats through walls. Fears bright light."], "e": ["Jellyfish Swarm|Angry Jellyfish x4|The fields buzz and the party walks right in.", "Robot Scheme|Wind-up Robot x2|A sneaky inventor sends his machines after the recipe.", "Haunted Wreck|Sunken Ghost,Angry Jellyfish x2|Something wails inside the old ship."], "n": ["Barnaby Barnacle|Dock cook|Never stops frying, even in a crisis.", "Old Coral Clem|Hermit crab fixer|Fixes anything for a price in snacks.", "Madame Murk|Fortune-telling clam|Her predictions come true in silly ways."]}, "adventure": {"m": ["Candy Gnome|🍬|6|12|3|1d4+1|candy|1/8|Sticky. Melts near fire.", "Ice Imp|🧊|14|13|4|1d6+2|elemental|1/2|Freezes a drink or a hand with a touch.", "Slime Blob|🟢|30|9|3|1d8|ooze|1/2|Splits in two when it takes a big hit.", "Math Monster|👾|50|15|6|2d8|construct|3|Asks riddles. A right answer stuns it."], "e": ["Sugar Rush|Candy Gnome x4|Gnomes swarm the party for stealing a lollipop.", "Frozen Prank|Ice Imp x2,Slime Blob|Cold pranksters guard a pile of stolen music.", "Riddle Fight|Math Monster|It will not let anyone pass until it is satisfied."], "n": ["Sir Lollo|Candy knight|Talks about honor with his mouth full.", "Granny Gumdrop|Potion maker|Her potions taste awful and work great.", "Wanderer Fen|Cloud surfer|Knows a shortcut to anywhere. Mostly."]}, "modern": {"m": ["Street Thug|🕶️|11|12|3|1d6+1|human|1/8|Runs when outnumbered.", "Security Guard|🛡️|16|13|4|1d8+2|human|1/2|Calls for backup after two turns.", "Feral Dog|🐕|13|12|4|1d6+2|beast|1/4|Loyal to whoever feeds it.", "Crime Boss|🕴️|45|14|6|2d6+3|human|3|Always has an escape plan."], "e": ["Back Alley Mugging|Street Thug x3|Three muggers corner the party after dark.", "Warehouse Break-in|Security Guard x2,Feral Dog|Guards and a dog patrol the loading dock.", "The Big Meet|Crime Boss,Street Thug x2|The boss wants a word. Politely, at first."], "n": ["Detective Ruiz|Tired cop|Drinks cold coffee and notices everything.", "Penny Park|Local reporter|Will trade a secret for a better story.", "Mr. Grey|Mystery client|Pays in cash and never gives a name."]}, "cyberpunk": {"m": ["Gutter Punk|🕶️|10|12|3|1d6+1|human|1/8|Hits and runs.", "Security Drone|🤖|18|14|4|1d8+2|machine|1/2|Sounds the alarm. Hacking it shuts it down.", "Chrome Enforcer|🦾|40|15|6|2d8+2|cyborg|2|Reflex boost: acts twice on turn one.", "Rogue AI Avatar|👁️|55|13|6|2d10|program|4|Only hurt by hacks and shock."], "e": ["Neon Alley Jump|Gutter Punk x3|A gang wants the data chip the party carries.", "Drone Patrol|Security Drone x3|The corp tower never sleeps.", "The Ghost in the Net|Rogue AI Avatar,Security Drone|The AI has noticed the party."], "n": ["Fixer Nyx|Deal broker|Takes a cut of everything, even advice.", "Doc Sparks|Back-alley medic|Installs implants, no questions asked.", "Kiro|Street kid hacker|Sells rumors for credits."]}, "pirates": {"m": ["Deckhand Brawler|🏴‍☠️|11|12|3|1d6+1|pirate|1/8|Fights dirty. Surrenders for rum.", "Navy Marine|⚔️|20|15|4|1d8+2|soldier|1/2|Fires a musket first, then draws a blade.", "Reef Shark|🦈|28|12|5|2d6+2|beast|1|Smells blood from far away.", "Kraken Tentacle|🐙|45|14|6|2d8|monster|3|Grabs a target. Strength check to escape."], "e": ["Tavern Brawl|Deckhand Brawler x4|A bar fight breaks out over a spilled drink.", "Navy Patrol|Navy Marine x3|A patrol boat catches the party at the dock.", "Kraken Reef|Kraken Tentacle x2,Reef Shark|The water boils over the treasure reef."], "n": ["Salty Nan|Dockside fence|Buys anything and asks nothing.", "Cookie Dobb|Ship cook|Knows every secret aboard.", "Madame Coral|Sea witch|Sells winds in glass bottles."]}, "western": {"m": ["Saloon Bandit|🤠|12|12|4|1d6+2|human|1/4|Draws fast. Weak at long range.", "Rattlesnake|🐍|5|13|5|1d4+poison|beast|1/8|Poison: Constitution check or weakened.", "Hired Gun|🔫|28|14|6|2d6+2|human|2|Never misses the first shot of a duel.", "Ghost Rider|👻|52|15|6|2d8|undead|4|Appears at dusk. Hurt by blessed silver."], "e": ["Bank Job|Saloon Bandit x3|Bandits hold up the bank with the party inside.", "Canyon Ambush|Hired Gun x2,Rattlesnake|Guns on the rim and snakes in the dust.", "High Noon Duel|Ghost Rider|A ghost challenges the best shot in town."], "n": ["Sheriff Dalton|Tired lawman|Needs deputies and cannot pay.", "Doc Pepper|Town doctor|Treats everyone, no questions.", "Lucky Lil|Card sharp|Wins too often to be honest."]}, "zombie": {"m": ["Shambler|🧟|13|8|3|1d6+1|undead|1/4|Slow. Attracted to noise.", "Runner|🧟|10|11|4|1d6+2|undead|1/2|Fast. Acts first.", "Spitter|🤢|18|10|4|1d8|undead|1|Ranged spit weakens armor.", "Brute|👹|45|11|6|2d8+2|undead|3|Smashes through doors and cover."], "e": ["Noise Attracts|Shambler x5|A dropped can brings a crowd.", "Supermarket Run|Runner x3,Shambler x2|Fast ones guard the last canned food.", "The Big One|Brute,Spitter x2|Something huge blocks the road out."], "n": ["Doc Marlow|Camp medic|Rations medicine very carefully.", "Tamsin|Teen scout|Knows safe rooftops and secret paths.", "Old Gus|Mechanic|Fixes any engine but one particular truck."]}, "space": {"m": ["Space Pirate|🏴‍☠️|14|13|4|1d8+2|humanoid|1/2|Boards ships. Flees if outgunned.", "Security Bot|🤖|24|15|5|2d6+2|machine|1|Immune to charm. An EMP stuns it.", "Void Creeper|🐙|38|12|6|2d8|alien|2|Clings to hulls. Weak to light.", "Star Warden|👽|70|16|7|2d10+3|alien|5|Guards ancient ruins. Hurt by psychic power."], "e": ["Boarding Party|Space Pirate x4|Pirates dock and demand cargo.", "Station Malfunction|Security Bot x2|The station AI mistakes the party for intruders.", "Ruins of the Ancients|Star Warden,Void Creeper x2|The ruins wake as the artifact whispers."], "n": ["Captain Ixa|Freighter pilot|Flies fast and never reads the manual.", "Doctor Venn|Station medic|Tinkers with cybernetics on the side.", "Zeek-9|Wise android|Collects stories from every crew."]}, "superhero": {"m": ["Henchman|🥷|10|11|3|1d6+1|human|1/8|Goes down in one solid hit.", "Mad Gadgeteer|🤖|30|14|5|2d6+2|human|2|Throws a new gadget each round.", "Rival Hero|🦹|48|15|6|2d8+2|powered|3|Matches the strongest hero power.", "Giant Robot|🤖|80|17|8|3d8|construct|6|Weak spot on the back. Crushes cars."], "e": ["Bank Heist|Henchman x5|Henchmen grab cash while hostages watch.", "Gadget Showdown|Mad Gadgeteer,Henchman x2|A genius tests his new toys on the city.", "Skyline Smash|Giant Robot|A robot rampages through downtown."], "n": ["Chief Okafor|Police chief|Trusts heroes less each day.", "Professor Quill|Science mentor|Always invents the one thing needed.", "Reporter Dash|News anchor|Might know every hero secret identity."]}};
var K='dd_ux2',cfg={lite:null,size:'1',hc:false,guideHide:false,tipHide:false};
try{Object.assign(cfg,JSON.parse(localStorage.getItem(K)||'{}'));}catch(e){}
function save(){try{localStorage.setItem(K,JSON.stringify(cfg));}catch(e){}}
function X(s){s=s==null?'':s;return (typeof esc==='function')?esc(s):String(s);}
function say(t){try{if(typeof toast==='function')toast(t);}catch(e){}}
function me(){try{return state.players.find(function(p){return p.id===myId;});}catch(e){return null;}}
function isDm(){var m=me();return !!m&&m.role==='dm';}
function theme(){return (state&&state.theme)||'fantasy';}
function rnd(a){return a[Math.floor(Math.random()*a.length)];}
function liteOn(){if(cfg.lite!==null)return !!cfg.lite;var rm=false;try{rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}return rm||(navigator.deviceMemory&&navigator.deviceMemory<=2)||false;}
function applyPrefs(){
  var h=document.documentElement;
  h.classList.toggle('lite',liteOn());h.classList.toggle('hc',!!cfg.hc);
  h.style.fontSize=cfg.size==='1'?'':(Math.round(parseFloat(cfg.size)*100)+'%');
}
var UNDO={hp:'health change',dmg:'damage',fullheal:'full heal',stat:'stat edit',addfoe:'new monster',foehp:'monster health',foeset:'monster edit',foereveal:'monster hide or reveal',foetarget:'monster target',setturn:'turn change',remove:'removed from fight',next:'next turn',endcombat:'end of combat',move:'party move',cmove:'party move',scene:'new scene',call:'roll request',clearcall:'cleared roll request',award:'reward',rest:'rest',cond:'condition',theme:'theme change'};
function undoBtn(){
  var b=document.getElementById('undoBtn');
  if(!b){b=document.createElement('button');b.id='undoBtn';b.addEventListener('click',function(){send({type:'undo'});});document.body.appendChild(b);}
  var on=isDm()&&state.undo;
  b.style.display=on?'block':'none';
  if(on)b.textContent='Undo: '+(UNDO[state.undo]||state.undo);
}
function decorChat(){
  if(!isDm())return;
  var log=document.getElementById('chatlog');if(!log)return;
  var msgs=log.querySelectorAll('.msg'),list=state.chat||[];
  if(msgs.length!==list.length)return;
  msgs.forEach(function(el,i){
    var mh=el.querySelector('.mh');
    if(mh&&!mh.querySelector('.msgdel')){var b=document.createElement('button');b.className='mini ghost msgdel';b.dataset.id=list[i].id;b.textContent='Delete';mh.appendChild(b);}
  });
}
function parseM(s){var a=s.split('|');return {name:a[0],icon:a[1],hp:+a[2],ac:+a[3],atk:+a[4],dmg:a[5],type:a[6],cr:a[7],note:a[8]||''};}
function foeMsg2(m){return {type:'addfoe',name:m.name,icon:m.icon,hp:m.hp,ac:m.ac,atk:m.atk,dmg:m.dmg,note:m.note,mtype:m.type,cr:m.cr,hidden:false,target:null};}
function runEnc(i){
  var k=KIT[theme()]||KIT.fantasy,e=k.e[i].split('|'),defs={};
  k.m.forEach(function(s){var m=parseM(s);defs[m.name]=m;});
  e[1].split(',').forEach(function(part){
    var mm=/^(.*?)(?: x(\d+))?$/.exec(part.trim()),d=defs[mm[1]],n=mm[2]?+mm[2]:1;
    if(!d)return;
    for(var j=0;j<n;j++)send(foeMsg2(d));
  });
  say('Fight added: '+e[0]);
}
function addBest(){
  var k=KIT[theme()]||KIT.fantasy,b=getBest(),have={},added=0;
  b.forEach(function(m){have[m.name]=1;});
  k.m.forEach(function(s){var m=parseM(s);if(!have[m.name]){b.push(m);added++;}});
  setBest(b);renderBest();say(added?added+' monsters added to your bestiary':'Already in your bestiary');
}
var gen={out:''};
var NAMES={
  fantasy:[['Alden','Brenna','Corwin','Dara','Elric','Fenna','Gareth','Hilda','Isolde','Joren','Kael','Lyra'],['Stonehand','Brightwood','Blackthorn','Ironbrook','Swiftwind','Oakenshield','Ravenfall','Goldmere']],
  silly:[['Bubbles','Waffles','Pickle','Noodle','Biscuit','Muffin','Sprocket','Gizmo','Doodle','Pudding'],['McFloof','Snuggleton','Wigglebottom','Von Crumb','Fizzlepop','Bumblesnatch']],
  tech:[['Nova','Cipher','Jax','Riven','Echo','Vex','Kira','Zed','Mako','Lux'],['Chen','Okoye','Voss','Tanaka','Reyes','Kovacs','Blackwell','Singh']],
  pirate:[['Red','One-Eye','Salty','Black','Calico','Barnacle','Mad','Silver'],['Jack','Anne','Morgan','Bartholomew','Mary','Tom','Blackbeard','Kidd']],
  western:[['Wyatt','Clementine','Buck','Dusty','Annie','Silas','Hattie','Cyrus','Rosalie'],['Hollis','McCoy','Burrows','Tucker','Calloway','Winslow']],
  scifi:[['Zorin','Xelia','Tarn','Quill','Orla','Brix','Naveen','Sol','Ixa','Pavo'],['of Kepler','Vance','Okonkwo','Draven','Starling','Halcyon']]
};
var STYLE={fantasy:'fantasy',spongebob:'silly',adventure:'silly',superhero:'silly',modern:'tech',cyberpunk:'tech',zombie:'tech',pirates:'pirate',western:'western',space:'scifi'};
var CUR={fantasy:'gold',spongebob:'shells',adventure:'gold',modern:'dollars',cyberpunk:'credits',pirates:'doubloons',western:'dollars',zombie:'scrap',space:'credits',superhero:'dollars'};
var LOOT=['a rusty key','a signed letter','a lucky charm','a small healing potion','a folded map','a silver ring','a strange glowing stone','a well-worn journal','a set of lockpicks','a bundle of rope','a mysterious vial','a map scrap with a red X','a carved wooden token','a spare weapon in good shape','a pouch of spices','a broken compass that still points somewhere','a letter of safe passage','a pair of fine gloves','a tiny music box','a dented flask'];
var SHOPA=['Rusty','Gilded','Sleepy','Laughing','Crooked','Silver','Lucky','Drunken','Hidden','Rowdy','Last','Golden'];
var SHOPN=['Tankard','Lantern','Anchor','Boar','Raven','Wheel','Crown','Barrel','Compass','Kettle','Spoon','Hat'];
var SHOPT=['Inn','Tavern','Shop','Cafe','Market','Workshop'];
var RUMOR=['They say something is stirring at {loc}.','{npc} has been asking about {loc} after dark.','A stranger offered {n} {cur} for a map of {loc}.','{loc} was quiet until last night. Now nobody will talk about it.','Someone saw lights moving at {loc} just before dawn.','{npc} owes a dangerous favor and {loc} is where it will be paid.','A reward of {n} {cur} is posted for news from {loc}.','The people near {loc} keep their doors locked these days.'];
function genName(){var s=NAMES[STYLE[theme()]||'fantasy'];return rnd(s[0])+' '+rnd(s[1]);}
function genLoot(){var c=CUR[theme()]||'gold',n=Math.floor(Math.random()*90)+10;return 'Loot: '+rnd(LOOT)+' and '+n+' '+c+'.';}
function genShop(){return rnd(SHOPA)+' '+rnd(SHOPN)+' '+rnd(SHOPT)+' ('+genName()+' runs it)';}
function genRumor(){var k=KIT[theme()]||KIT.fantasy,locs=THEMES[theme()].map.locs,npc=rnd(k.n).split('|')[0];return rnd(RUMOR).replace('{loc}',rnd(locs)[1]).replace('{npc}',npc).replace('{n}',Math.floor(Math.random()*90)+10).replace('{cur}',CUR[theme()]||'gold');}
function genHook(){var h=THEMES[theme()].hooks;return rnd(h);}
function showGen(t){gen.out=t;var o=document.getElementById('genOut');if(o)o.innerHTML='<div class="pc"><div class="mb">'+X(t)+'</div><button class="mini" data-kit="genScene">Use as scene</button> <button class="mini ghost" data-kit="genCopy">Copy</button></div>';}
function starterHtml(){
  var k=KIT[theme()]||KIT.fantasy;
  var h='<h2>Starter kit</h2><p class="hint">Ready-made fights, characters and generators for the current theme.</p><h3>Fights</h3>';
  h+=k.e.map(function(s,i){var a=s.split('|');return '<div class="pc"><b>'+X(a[0])+'</b><div class="hint" style="margin:2px 0">'+X(a[1])+'</div><div class="mb">'+X(a[2])+'</div><button class="mini" data-kit="enc" data-i="'+i+'">Add this fight</button></div>';}).join('');
  h+='<button data-kit="starterBest">Add this theme\'s monsters to my bestiary</button><h3>Characters to meet</h3>';
  h+=k.n.map(function(s,i){var a=s.split('|');return '<div class="pc"><b>'+X(a[0])+'</b> - '+X(a[1])+'<div class="mb">'+X(a[2])+'</div><button class="mini ghost" data-kit="npc" data-i="'+i+'">Introduce in the scene</button></div>';}).join('');
  h+='<h3>Random generators</h3><div class="row"><button class="mini" data-kit="gen" data-g="name">Name</button><button class="mini" data-kit="gen" data-g="loot">Loot</button><button class="mini" data-kit="gen" data-g="shop">Inn or shop</button><button class="mini" data-kit="gen" data-g="rumor">Rumor</button><button class="mini" data-kit="gen" data-g="hook">Story hook</button></div><div id="genOut"></div>';
  return h;
}
var starterKey='';
function starter(){
  var host=document.getElementById('t_dm');if(!host)return;
  var c=document.getElementById('starterKit');
  if(!c){c=document.createElement('div');c.className='card';c.id='starterKit';host.insertAdjacentElement('afterbegin',c);}
  c.style.display=isDm()?'block':'none';
  if(!isDm())return;
  if(starterKey!==theme()){starterKey=theme();c.innerHTML=starterHtml();}
}
function guideHtml(){
  var s=state,pl=s.players.filter(function(p){return p.role==='player';});
  var steps=[['Share the room code or invite link with your players',pl.length>0],['Pick a theme with the menu at the top',s.started||s.theme!=='fantasy'],['Press Start adventure when everyone is ready',!!s.started],['Set the first scene in Set the scene',!!s.scene&&s.scene!=='The adventure awaits...'],['Add a fight from the Starter kit or the Monster maker',!!(s.combat&&s.combat.list.some(function(x){return x.foe;}))],['Ask the players for a roll',(s.log||[]).some(function(l){return /The DM calls for/.test(l.text);})]];
  var done=steps.filter(function(x){return x[1];}).length;
  return '<h2>Quick start for the DM</h2><p class="hint">'+done+' of '+steps.length+' done</p>'+steps.map(function(x){return '<div class="step'+(x[1]?' done':'')+'"><span class="chk">'+(x[1]?'\u2713':'')+'</span>'+X(x[0])+'</div>';}).join('')+'<button class="mini ghost" data-kit="hideGuide">Hide this guide</button>';
}
function guides(){
  var dm=isDm();
  [['guideA','waiting'],['guideB','t_dm']].forEach(function(p){
    var host=document.getElementById(p[1]);if(!host)return;
    var c=document.getElementById(p[0]);
    if(!c){c=document.createElement('div');c.className='card guide';c.id=p[0];host.insertAdjacentElement('afterbegin',c);}
    var show=dm&&!cfg.guideHide;
    c.style.display=show?'block':'none';
    if(show){var h=guideHtml();if(c.dataset.h!==h){c.dataset.h=h;c.innerHTML=h;}}
  });
  var pt=document.getElementById('t_play'),t=document.getElementById('tipsP');
  if(pt&&!t){t=document.createElement('div');t.className='card';t.id='tipsP';pt.insertAdjacentElement('afterbegin',t);t.innerHTML='<h2>How to play</h2><ul class="tips"><li>Pick your class in the Party tab, then press Save.</li><li>When a fight starts, press Roll initiative.</li><li>Tap a die to roll it, or pick a skill and press Roll check.</li><li>Use Chat to whisper to the DM or one player.</li><li>Alerts for your turn are in the bell menu at the top.</li></ul><button class="mini ghost" data-kit="hideTips">Got it</button>';}
  if(t)t.style.display=(!dm&&!cfg.tipHide)?'block':'none';
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button');if(!b)return;
  if(b.classList.contains('msgdel')){if(confirm('Delete this message for everyone?'))send({type:'chatdel',id:b.dataset.id});return;}
  var a=b.dataset.kit;if(!a)return;
  if(a==='enc')runEnc(+b.dataset.i);
  else if(a==='starterBest')addBest();
  else if(a==='npc'){var k=KIT[theme()]||KIT.fantasy,x=k.n[+b.dataset.i].split('|');send({type:'scene',text:x[0]+' ('+x[1]+'): '+x[2]});say('Scene updated');}
  else if(a==='gen'){var g=b.dataset.g;showGen(g==='name'?genName():g==='loot'?genLoot():g==='shop'?genShop():g==='rumor'?genRumor():genHook());}
  else if(a==='genScene'){send({type:'scene',text:gen.out});say('Scene updated');}
  else if(a==='genCopy'){if(navigator.clipboard)navigator.clipboard.writeText(gen.out);say('Copied');}
  else if(a==='hideGuide'){cfg.guideHide=true;save();guides();}
  else if(a==='hideTips'){cfg.tipHide=true;save();guides();}
});
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button');if(!b)return;
  var oc=b.getAttribute('onclick')||'';
  var ask=/type:'endcombat'/.test(oc)?'End the fight for everyone?':/type:'remove'/.test(oc)?'Remove this from the fight?':'';
  if(ask&&!confirm(ask)){e.stopPropagation();e.preventDefault();}
},true);
function prefsUi(){
  var note=document.getElementById('uxNote');if(!note||document.getElementById('kitLite'))return;
  var h2=note.parentNode.querySelector('h2');if(h2)h2.textContent='Settings';
  note.insertAdjacentHTML('afterend','<hr><label class="l" style="display:block"><input type="checkbox" id="kitLite" style="width:auto"> Lite mode (fewer effects, easier on older phones)</label><label class="l" style="display:block">Text size <select id="kitSize" style="width:auto"><option value="1">Normal</option><option value="1.15">Large</option><option value="1.3">Extra large</option></select></label><label class="l" style="display:block"><input type="checkbox" id="kitHc" style="width:auto"> High contrast</label>');
  var l=document.getElementById('kitLite'),s=document.getElementById('kitSize'),c=document.getElementById('kitHc');
  l.checked=liteOn();s.value=cfg.size;c.checked=!!cfg.hc;
  l.addEventListener('change',function(){cfg.lite=l.checked;save();applyPrefs();});
  s.addEventListener('change',function(){cfg.size=s.value;save();applyPrefs();});
  c.addEventListener('change',function(){cfg.hc=c.checked;save();applyPrefs();});
}
var CSS="html.lite body::before,html.lite body::after{display:none!important}"
+"html.lite *,html.lite *::before,html.lite *::after{animation:none!important;transition:none!important}"
+"html.lite .card{backdrop-filter:none!important;box-shadow:0 3px 8px #0009!important}"
+"html.lite body{background:linear-gradient(180deg,var(--bg),#07050d)!important}"
+"html.lite .mapdecor{display:none}"
+"html.big,html.hc{}"
+"html.hc body{background:#000!important;color:#fff}"
+"html.hc body::before,html.hc body::after{display:none!important}"
+"html.hc .card{background:#000!important;border:2px solid #fff!important;box-shadow:none!important}"
+"html.hc .card::before,html.hc .card::after{display:none}"
+"html.hc .pc,html.hc .msg,html.hc #log,html.hc #chatlog,html.hc #presenceBar{background:#000!important;border-color:#fff!important;box-shadow:none!important}"
+"html.hc .hint{opacity:1;color:#e8e8e8}"
+"html.hc input,html.hc select,html.hc textarea{background:#fff!important;color:#000!important;border:2px solid #000!important}"
+"html.hc ::placeholder{color:#333!important}"
+"html.hc button{border:2px solid #fff!important;color:#000!important;background:#ffd400!important;text-shadow:none!important}"
+"html.hc button.ghost{background:#000!important;color:#fff!important}"
+"html.hc h1,html.hc h2,html.hc h3,html.hc .logo{color:#ffd400!important}"
+"#undoBtn{position:fixed;left:12px;bottom:14px;z-index:45;display:none;max-width:70vw;box-shadow:0 6px 18px #000a}"
+".msgdel{margin-left:6px}"
+".step{display:flex;align-items:center;gap:10px;padding:5px 0;opacity:.85}.step.done{opacity:.55;text-decoration:line-through}"
+".chk{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;border:2px solid var(--gold);flex:none;font-size:.8rem;color:var(--gold)}"
+".step.done .chk{background:var(--gold);color:#000}"
+"ul.tips{margin:6px 0 10px;padding-left:20px}ul.tips li{margin:4px 0}"
+"@media (max-width:700px){#undoBtn{bottom:98px}}";
function after(){try{applyPrefs();undoBtn();guides();starter();decorChat();}catch(e){}}
function init(){
  if(document.getElementById('kit-css'))return;
  var st=document.createElement('style');st.id='kit-css';st.textContent=CSS;document.head.appendChild(st);
  applyPrefs();prefsUi();
  if(typeof window.render==='function'){var rr=window.render;window.render=function(){try{rr();}finally{if(state)after();}};}
  try{UPDATES.unshift({id:'2026-12-29b',title:'December 29, later',items:['Settings in the bell menu: Lite mode, larger text and high contrast.','The DM gets an Undo button for the last action, can delete chat messages, and is asked before ending a fight.','New Quick start checklist for the DM, a How to play card for players, and a Starter kit with ready-made fights, characters and generators for every theme.']});showUpdates();}catch(e){}
  if(typeof state!=='undefined'&&state)after();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
