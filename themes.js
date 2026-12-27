const T=(n,bg,panel,accent,classes,hooks,mbg,deco,locs)=>({n,bg,panel,accent,classes,hooks,map:{bg:mbg,deco,locs:locs.map(s=>s.split('|'))}});
const THEMES={
fantasy:T('⚔️ Medieval Fantasy','#1f1a2e','#2f2850','#f5b83d',['Fighter','Wizard','Rogue','Cleric','Ranger','Paladin'],["A dragon has been seen circling the old keep.","The king's crown has vanished and the tavern is full of suspects.","A map in a dead adventurer's pocket points to a lost dwarven vault."],['#2d4a2b','#6b8a3f'],'🌲⛰️🌿',['🏘️|Oakhaven Village|A quiet village with worried farmers.','🍺|Rusty Tankard Tavern|Rumors and ale flow freely here.','🌲|Whispering Forest|The trees seem to listen.','🏰|Ruined Keep|Crumbling walls hide old secrets.','⛰️|Dragon Peak|A mountain wrapped in smoke.','🕳️|Goblin Caves|Dark tunnels full of snarling.','🗿|Sunken Temple|An ancient shrine half under water.']),
spongebob:T('🧽 Bikini Bottom','#0b4f7a','#1478a8','#ffe43a',['Fry Cook','Karate Squirrel','Jellyfish Hunter','Grumpy Cashier','Starfish Slacker','Plankton Schemer'],["The secret formula is missing and everyone blames Plankton.","A mysterious fog rolls in and the Flying Dutchman wants a favor.","The Krusty Krab is hosting a talent show with a very strange prize."],['#0a6aa1','#46c6dc'],'🫧🐚🐠',['🍍|Pineapple House|A cozy home under the sea.','🍔|Krusty Krab|The busiest restaurant in town.','🪣|Chum Bucket|A gloomy place full of schemes.','🪼|Jellyfish Fields|Buzzing fields of jellyfish.','🏖️|Goo Lagoon|Sunny beach with surprises.','🕳️|Rock Bottom|A dark and strange trench.','👻|Dutchman Graveyard|Spooky ghost ship wrecks.']),
adventure:T('🗡️ Land of Ooo','#2a6b3a','#3f8f55','#ffd24d',['Hero Adventurer','Magic Dog','Vampire Rocker','Candy Knight','Ice Wizard','Wild Magic Kid'],["The Candy Kingdom has been turned into a giant sandwich.","A strange comet brings a mathematical monster to Ooo.","The Ice Kingdom is stealing all the music in the land."],['#7ccf80','#f6a9d2'],'🌸🍬🌈',['🌳|Tree Fort|A homey fort in a giant tree.','🍭|Candy Kingdom|Sweet and a bit panicky.','❄️|Ice Kingdom|Frozen halls and a grumpy king.','🔥|Fire Kingdom|Hot tempers and hotter lava.','💜|Lumpy Space|Lumpy things happen here.','😈|Nightosphere|A spooky, loud underworld.','🎸|Marceline Cave|Music echoes off the walls.']),
modern:T('🏙️ Modern Day','#222831','#393e46','#00adb5',['Detective','Hacker','Street Medic','Journalist','Ex-Soldier','Rich Eccentric'],["A blackout hits the city and something is moving in the subway.","A stranger leaves a locked briefcase and a phone number.","Your small town's annual festival hides a decades-old secret."],['#2b303a','#566176'],'🏢🌃🚗',['🏙️|Downtown Plaza|Busy streets and watching eyes.','🚓|Police Station|Files, coffee and locked rooms.','🚇|Old Subway Station|Flickering lights below the city.','🏥|City Hospital|Quiet halls, urgent whispers.','🎶|Night Club|Loud music, quiet deals.','🏭|Abandoned Warehouse|Something was hidden here.','🌳|Central Park|A calm place to meet.']),
cyberpunk:T('🌆 Cyberpunk','#12001f','#2b0a4a','#ff2bd6',['Netrunner','Street Samurai','Fixer','Techie','Corp Defector','Cyborg Medic'],["A corp AI has gone rogue and is hiring mercenaries.","A heist on a skyscraper vault goes sideways.","Your implants started receiving a message from a dead friend."],['#12001f','#4a0f6e'],'🌐💾🔷',['🏮|Neon Market|Black-market gear glows in the rain.','🏢|Corp Tower|Glass, guards and secrets.','💉|Back-Alley Clinic|No questions asked.','💻|The Net Cafe|Jack in and disappear.','🚢|Docks|Crates that never get opened.','🥊|Underground Fight Club|Bets, blood and bright lights.','🌃|Rooftop Safehouse|A quiet view of the city.']),
pirates:T('🏴‍☠️ Pirate Seas','#0d2b3e','#16465f','#e8c07d',['Captain','Quartermaster','Cannoneer','Sea Witch','Navigator','Stowaway'],["A ghost ship appears with your captain's name on its hull.","A kraken guards a treasure island.","The Navy offers a pardon for one impossible job."],['#0d4a73','#35aed0'],'🌊⛵🦜',['⚓|Port Haven|A rowdy harbor town.','💀|Skull Island|Nobody comes back from here.','🐙|Kraken Reef|Tentacles in the shallows.','🏴‍☠️|Smuggler Cove|Hidden docks and shady deals.','💰|Treasure Isle|X marks a very big spot.','⛈️|Storm Passage|Waves as tall as houses.','🏰|Navy Fort|Cannons point at the sea.']),
western:T('🤠 Wild West','#3b2415','#5c3a22','#e9a14a',['Gunslinger','Sheriff','Outlaw','Preacher','Prospector','Medicine Man'],["A train carrying gold vanishes from the tracks.","A ghost town comes alive every full moon.","A duel at high noon has a supernatural twist."],['#c28a4a','#ecc98a'],'🌵🐎🌾',['🤠|Dusty Town|One street, many secrets.','🍻|The Saloon|Cards, songs and fights.','⭐|Sheriff Office|Wanted posters cover the walls.','⛏️|Gold Mine|Dark shafts and big dreams.','🚂|Train Station|The 5 o'+"'"+'clock is late.','👻|Ghost Town|Doors creak with no wind.','🏜️|Canyon Hideout|The outlaws are camping here.']),
zombie:T('🧟 Apocalypse','#1a1f18','#2d3a29','#9be564',['Scavenger','Medic','Mechanic','Scout','Survivor Leader','Ex-Chef'],["A radio signal promises a safe zone 100 miles away.","Supplies are low and a locked bunker lies ahead.","A stranger in your group has been bitten and hides it."],['#2a2f26','#55663f'],'🍂🧟🦴',['⛺|Safe Camp|Walls, fires and tired faces.','🛒|Supermarket|Shelves picked clean, almost.','🏥|Hospital|Medicine and moaning in the dark.','⛽|Gas Station|Fuel, if you can reach it.','🪖|Military Bunker|Sealed tight for a reason.','🏚️|Overrun City|Do not make noise here.','📡|Radio Tower|Someone is broadcasting.']),
space:T('🚀 Space Opera','#05061a','#16194a','#6ec8ff',['Pilot','Engineer','Psychic','Bounty Hunter','Android','Diplomat'],["Your ship picks up a distress call from a long-lost fleet.","A trade deal at a space station is a trap.","An ancient alien artifact starts whispering."],['#05061a','#252a7a'],'✨⭐🌟',['🛰️|Starport Station|Ships, traders and gossip.','🪐|Red Planet|Dust storms and old mines.','☄️|Asteroid Belt|Rocks flying everywhere.','👽|Alien Ruins|Glowing symbols on the walls.','🕳️|Black Hole Lab|Science that bends time.','🌌|Nebula Market|Strange goods in colorful clouds.','🚀|Derelict Ship|Lights on, nobody home.']),
superhero:T('🦸 Superheroes','#1a1a40','#2d2d7a','#ff4d4d',['Speedster','Brawler','Mastermind','Mystic','Gadgeteer','Shapeshifter'],["A villain gives the city 24 hours to unmask a hero.","A meteor gives powers to ordinary people, including a rival.","Your team is framed for a bank robbery."],['#1d2b6b','#d4453d'],'💥⚡🌟',['🦸|Hero HQ|Your secret base.','🏦|First City Bank|A heist is underway.','⚗️|Research Lab|Experiments gone wrong.','🌆|City Rooftops|The best view for patrols.','🦹|Villain Lair|Traps in every hallway.','🏟️|Stadium|Thousands of people in danger.','🌉|Harbor Bridge|A showdown over the water.'])
};
if(typeof module!=='undefined')module.exports=THEMES;
if(typeof document!=='undefined'){
  var SKIN=`@import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700;900&display=swap');
:root{--gold:var(--accent);--gold2:color-mix(in srgb,var(--accent) 55%,#000);--parch1:#f6ead0;--parch2:#e9d6a6;--ink:#2b1d0b}
html{scroll-behavior:smooth}
body{line-height:1.45;background:
 radial-gradient(ellipse at 50% -8%,color-mix(in srgb,var(--accent) 24%,transparent),transparent 58%),
 radial-gradient(circle at 12% 105%,color-mix(in srgb,var(--panel) 85%,transparent),transparent 62%),
 radial-gradient(circle at 92% 95%,#0008,transparent 50%),
 repeating-linear-gradient(45deg,#ffffff06 0 2px,transparent 2px 7px),
 linear-gradient(180deg,var(--bg),#07050d 130%) fixed}
body::before,body::after{content:'';position:fixed;left:0;right:0;bottom:-10px;height:100vh;pointer-events:none;z-index:0;opacity:0}
body::before{background-image:radial-gradient(2px 2px at 8% 95%,#ffb347 50%,transparent 52%),radial-gradient(2.5px 2.5px at 27% 90%,#ff8c42 50%,transparent 52%),radial-gradient(1.5px 1.5px at 46% 97%,#ffd27a 50%,transparent 52%),radial-gradient(2px 2px at 68% 92%,#ff9d5c 50%,transparent 52%),radial-gradient(1.5px 1.5px at 88% 96%,#ffd27a 50%,transparent 52%);animation:embers 15s linear infinite}
body::after{background-image:radial-gradient(1.5px 1.5px at 17% 93%,#ffd27a 50%,transparent 52%),radial-gradient(2px 2px at 38% 98%,#ffb347 50%,transparent 52%),radial-gradient(2.5px 2.5px at 58% 91%,#ff8c42 50%,transparent 52%),radial-gradient(1.5px 1.5px at 79% 95%,#ffd27a 50%,transparent 52%),radial-gradient(2px 2px at 95% 90%,#ff9d5c 50%,transparent 52%);animation:embers 21s linear infinite 6s}
@keyframes embers{0%{transform:translateY(0);opacity:0}8%{opacity:.75}70%{opacity:.35}100%{transform:translateY(-105vh);opacity:0}}
.wrap{position:relative;z-index:1}
header{background:linear-gradient(180deg,#000d,#000a);border-bottom:2px solid transparent;border-image:linear-gradient(90deg,transparent,var(--gold),transparent) 1;box-shadow:0 8px 26px #000b}
.logo{font-family:'Cinzel Decorative','Cinzel',Georgia,serif;font-weight:900;letter-spacing:.05em;color:var(--gold);text-shadow:0 2px 0 #000,0 0 18px color-mix(in srgb,var(--accent) 55%,transparent)}
h1,h2,h3{font-family:'Cinzel',Georgia,serif;letter-spacing:.04em;text-shadow:0 1px 0 #000,0 0 12px color-mix(in srgb,var(--accent) 35%,transparent)}
.card{position:relative;background:linear-gradient(165deg,#ffffff12,#00000042),color-mix(in srgb,var(--panel) 88%,#000);border:1px solid color-mix(in srgb,var(--gold) 50%,transparent);border-radius:14px;box-shadow:0 12px 28px #000b,inset 0 0 0 3px #00000045,inset 0 0 0 4px color-mix(in srgb,var(--gold) 20%,transparent)}
.card::before,.card::after{content:'❖';position:absolute;top:3px;font-size:.6rem;line-height:1;color:var(--gold);opacity:.6;pointer-events:none}
.card::before{left:7px}.card::after{right:7px}
.card>h2{padding-bottom:6px;margin-bottom:10px;background:linear-gradient(90deg,var(--gold),transparent 85%) left bottom/100% 1px no-repeat}
.hero{text-align:center;margin:10px 0 18px;animation:fadeUp .6s ease both}
.heroIcons{font-size:1.7rem;letter-spacing:.5em;margin-bottom:4px;filter:drop-shadow(0 3px 6px #000);animation:floaty 4s ease-in-out infinite}
.heroTitle{font-family:'Cinzel Decorative','Cinzel',serif;font-weight:900;font-size:clamp(1.6rem,7vw,2.6rem);line-height:1.1;color:var(--gold);text-shadow:0 3px 0 #000,0 0 28px color-mix(in srgb,var(--accent) 60%,transparent)}
.heroSub{font-family:'Cinzel',serif;font-size:1.02rem;margin-top:8px;color:#f3e6bd;text-shadow:0 2px 6px #000}
.hero::after{content:'';display:block;height:2px;margin:14px auto 0;max-width:340px;background:linear-gradient(90deg,transparent,var(--gold),transparent)}
@keyframes floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.tab{animation:fadeUp .35s ease both}
button{background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 45%,#fff),var(--accent) 50%,color-mix(in srgb,var(--accent) 65%,#000));color:#241504;border:1px solid #000a;box-shadow:0 2px 0 #000a,0 5px 12px #0008,inset 0 1px 0 #fff9;text-shadow:0 1px 0 #fff7}
button:hover{filter:brightness(1.1);box-shadow:0 2px 0 #000a,0 6px 16px #000a,0 0 16px color-mix(in srgb,var(--accent) 65%,transparent),inset 0 1px 0 #fff9}
button:active{transform:translateY(2px);box-shadow:0 0 0 #000,inset 0 2px 4px #0006}
button.big,#tabs button{font-family:'Cinzel',Georgia,serif;letter-spacing:.04em}
button.ghost{background:#ffffff14;color:var(--text);border:1px solid color-mix(in srgb,var(--gold) 55%,transparent);box-shadow:none;text-shadow:none}
button.ghost:hover{background:#ffffff26;box-shadow:0 0 12px color-mix(in srgb,var(--accent) 45%,transparent)}
button.ghost.on{background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 45%,#fff),var(--accent) 55%,color-mix(in srgb,var(--accent) 65%,#000));color:#241504;border-color:#000a;box-shadow:0 2px 0 #000a,0 0 16px color-mix(in srgb,var(--accent) 55%,transparent),inset 0 1px 0 #fff9}
#dieBtns button{min-width:58px;border-radius:14px;font-family:'Cinzel',serif;font-size:1.05rem;padding:11px 14px}
#dieBtns button:hover{transform:rotate(-7deg) scale(1.1)}
input,select,textarea{background:linear-gradient(180deg,var(--parch1),var(--parch2));color:var(--ink);border:1px solid #8a6a2f;box-shadow:inset 0 2px 6px #0004}
input::placeholder,textarea::placeholder{color:#7d6a45}
input:focus,select:focus,textarea:focus{outline:none;border-color:var(--gold);box-shadow:inset 0 2px 6px #0004,0 0 0 2px var(--gold),0 0 14px color-mix(in srgb,var(--accent) 55%,transparent)}
#tabs{gap:8px;padding:4px 2px 14px;margin-bottom:12px;border-bottom:1px solid #ffffff1c}
.pc{background:linear-gradient(90deg,#00000058,#00000030);border:1px solid #ffffff14;border-left:4px solid var(--gold);border-radius:8px 12px 12px 8px;box-shadow:0 3px 8px #0005}
.turn{background:linear-gradient(90deg,color-mix(in srgb,var(--accent) 28%,#000),#00000030)!important;box-shadow:0 0 14px color-mix(in srgb,var(--accent) 40%,transparent)}
#log,#chatlog{background:#0000006e;border:1px solid #ffffff1a;box-shadow:inset 0 0 22px #000b}
.msg{border:1px solid #ffffff14;box-shadow:0 2px 6px #0005}
.bar{border:1px solid #000a;box-shadow:inset 0 1px 3px #000}
.code{background:#000b;border:1px dashed var(--gold);color:var(--gold);text-shadow:0 0 12px color-mix(in srgb,var(--accent) 60%,transparent)}
#map svg{border:2px solid var(--gold2);box-shadow:0 0 0 4px #000a,0 0 0 5px color-mix(in srgb,var(--gold) 35%,transparent),0 14px 30px #000b}
#xmap{border:1px solid var(--gold2)}
#toast{background:linear-gradient(180deg,var(--parch1),var(--parch2));color:var(--ink);border:2px solid #8a6a2f;font-family:'Cinzel',serif;box-shadow:0 8px 22px #000b}
#dice{background:radial-gradient(circle,#000b,#000f)}
#dnum{text-shadow:0 0 40px var(--accent),0 0 80px var(--accent),0 4px 0 #000}
details summary{color:var(--gold);font-family:'Cinzel',serif}
.hint{opacity:.8}
hr{border:0;height:1px;background:linear-gradient(90deg,transparent,var(--gold),transparent)}
::selection{background:var(--accent);color:#000}
*{scrollbar-width:thin;scrollbar-color:var(--gold2) #00000040}
*::-webkit-scrollbar{width:9px;height:9px}*::-webkit-scrollbar-thumb{background:var(--gold2);border-radius:9px}*::-webkit-scrollbar-track{background:#00000040}
@media (prefers-reduced-motion:reduce){body::before,body::after,.heroIcons,.hero,.tab{animation:none!important}}
`;
  document.addEventListener('DOMContentLoaded',function(){
    var st=document.createElement('style');st.id='dd-skin';st.textContent=SKIN;document.head.appendChild(st);
    var lead=document.querySelector('#lobby .lead');
    if(lead&&!document.querySelector('.hero')){
      lead.insertAdjacentHTML('beforebegin','<div class="hero"><div class="heroIcons">🐉⚔️🎲🧙🏰</div><div class="heroTitle">Dungeons and Disasters</div><div class="heroSub">Gather your party. Roll the dice. Write the legend.</div></div>');
      lead.style.display='none';
    }
    var s=document.createElement('script');s.src='extras.js';document.body.appendChild(s);
  });
}
