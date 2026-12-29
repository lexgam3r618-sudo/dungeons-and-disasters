(function(){
if(typeof UPDATES==='undefined')return;
for(var i=UPDATES.length-1;i>=0;i--){if(/^2026-12-29/.test(UPDATES[i].id))UPDATES.splice(i,1);}
UPDATES.unshift({id:'2026-12-29',title:'December 29',items:[
'Voice chat: press Join voice at the top of the game and talk with your party in the browser. Headphones help. Some networks may need a relay server.',
'Online dots show who is connected. You get alerts for your turn, roll requests and whispers, with sound, vibration and a flashing tab. Open the bell menu for settings.',
'Phone layout with a bottom tab bar, drawn icons and bigger buttons. Settings also has Lite mode, larger text and high contrast.',
'Players have an Adventure sheet with gold, XP, conditions, spell slots, death saves and an inventory.',
'The DM has Rules tools (damage, heal, conditions, death saves, rewards and rests), an Undo button, message deleting, a Quick start checklist and a Starter kit of fights, characters and generators for every theme.',
'The DM can show a picture to everyone and turn on a battle map where everyone moves their own token.'
]});
try{showUpdates();}catch(e){}
})();
