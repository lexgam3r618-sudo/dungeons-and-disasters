# Dungeons and Disasters

A browser-based tabletop adventure for one Dungeon Master and up to four players. No accounts and no installs. Share a room code and play.

## Features

- Lobby with room code, invite link, class picker and ready buttons
- Ten themes: Medieval Fantasy, Bikini Bottom, Land of Ooo, Modern Day, Cyberpunk, Pirate Seas, Wild West, Zombie Apocalypse, Space Opera and Superheroes. Each theme has its own fonts, textures, scenery banner and effects
- A clickable world map for each theme. The DM taps a place to move the whole party, and can add custom places
- Dice with advantage and disadvantage, skill checks, secret DM rolls and DM roll calls
- Character sheets with 13 classes, plus an Adventure sheet with gold, XP and level, conditions, spell slots, death saves and an inventory
- Combat tracker, initiative, a battle board and an optional grid battle map where everyone moves their own token
- Chat with whispers and in-character messages, and voice chat in the browser
- Online dots, alerts for your turn and whispers, and a phone layout with a bottom tab bar
- Settings for Lite mode, larger text and high contrast
- DM tools: Rules tools, Undo, monster maker, bestiary, Starter kit, Quick start checklist, Atlas, player stats, pictures and world export and import

## The tabs

The tab bar appears once the DM presses Start adventure. On phones it moves to the bottom of the screen.

| Tab | Who sees it | What it does |
| --- | --- | --- |
| Map | Everyone | The theme map. The DM taps a place to move the party and can add places |
| Play | Everyone | A picture from the DM, the current scene, roll requests, the battle board, the battle map, combat order, dice and the table log |
| Party | Everyone | Party list, your character sheet and your Adventure sheet |
| Chat | Everyone | Voice chat, messages, whispers and in-character speech. The DM can delete messages |
| DM hub | DM only | Quick start checklist, Starter kit, theme, scene, pictures and battle map, roll requests, player controls, Rules tools, monster maker, bestiary and fight controls |
| Atlas | Everyone | The DM builds a world of areas with icons, types, connections and private notes. Players only see areas the DM has revealed, and never the notes |
| Stats and foes | DM only | Edit any player's numbers, abilities and spells, and sort foes and the bestiary by health, armor, CR or type |

## For players

- Pick a class in the Party tab, then press Save.
- When a fight starts, press Roll initiative.
- The Adventure sheet under your character tracks gold, XP, spell slots, death saves and your inventory. Your DM sets conditions.
- The gold ring on the battle map shows whose turn it is. Tap your token, then tap a square to move.
- A green dot next to a name means that person is online.

## For the DM

- The Quick start checklist at the top of the DM hub walks you through your first game.
- The Starter kit has ready-made fights, characters to meet and random generators (names, loot, inns and shops, rumors and story hooks) for the current theme.
- Rules tools: damage and heal buttons, conditions on players and monsters, death saves, XP and gold rewards, and short and long rests.
- The Undo button in the bottom-left corner reverses your last action, such as damage, a monster, a turn or a scene change. It does not cover the Atlas, map places, chat, inventory, spell slots or death saves.
- Pictures: paste an https link to show an image to everyone. The battle map can also have a background picture link.
- You are asked to confirm before ending a fight or removing something from a fight.

## Voice chat

Open the Chat tab, press Join voice and allow the microphone. Voices go directly between browsers (WebRTC). The server only passes the connection setup messages. Headphones help prevent echo.

Some networks, such as phone data or strict school and work networks, block direct connections. Those players need a relay (TURN) server. To add one, set these environment variables on your host and restart:

| Variable | Example |
| --- | --- |
| `TURN_URLS` | `turn:relay.example.com:3478,turns:relay.example.com:443` |
| `TURN_USER` | Your relay user name |
| `TURN_PASS` | Your relay password |

The page asks `/api/ice` for these settings, so anyone who can open your site can read them. Use a relay account you do not mind sharing. Voice chat is switched off in backup mode and on the GitHub Pages copy. Players connected directly can see each other's network address.

## Settings and alerts

The bell button in the header opens Settings:

- Play a sound and vibrate for your turn, roll requests, whispers and the start of the adventure. The browser tab title also flashes when you are on another tab. Phones allow sound only after you tap the page once, and iPhones do not vibrate.
- Lite mode turns off particles, animations and blur effects for older phones. It starts on automatically for devices that ask for reduced motion or have little memory.
- Text size: Normal, Large or Extra large.
- High contrast.

These settings are saved in your browser.

## Saving your world

Rooms are not saved, but the DM can keep the Atlas. In the Atlas tab, press Export world to download a file with every area, its notes and your custom map places. In a new room, press Import world and choose that file. Importing replaces the room's current Atlas and custom map places. Files up to about 90 KB are accepted.

Saved monsters in the bestiary stay in the DM's browser. Player characters, health, inventories, fights and the battle map are not saved when a room ends.

## Playing on a video call or in person

Everyone needs their own phone, tablet or computer with a browser.

- Voice: use the built-in voice chat in the Chat tab, or any call app you like next to the game.
- Video call (Discord, Zoom, Meet): the DM opens the site, creates a lobby and pastes the invite link into the call chat. Nobody has to share their screen, because everyone sees the same map, dice rolls and log on their own device.
- In person: each player joins from their own phone. The DM can use a laptop and cast or plug in to a TV to show the Map tab to the table.
- Up to four players and one DM can join a room.
- If the site is on a free host, it may take a minute to wake up. Open it a few minutes before the game starts.
- If someone loses connection, they can rejoin with the same name and room code from the same browser to get their seat back.
- If a network blocks the normal connection, use the Try backup mode button on the first page. In backup mode the DM must keep their tab open for the whole game. The backup mode uses a free public relay and the room code is the only password, so keep private details out of chat. Whispers are not truly private there.

## How it works

A small Node server (`server.js`) keeps each room in memory. Browsers connect with WebSockets. If a network blocks WebSockets, the page switches to a plain web request fallback automatically. The game rules live in `engine.js`, which both the server and the backup mode use.

The server sends `extras.js` joined with `ux.js`, `kit.js` and every file named `addon-*.js`, so new screens can be added by dropping in a new `addon-` file.

Rooms are not saved. If the server restarts or sleeps, rooms are lost. Use Export world to keep your Atlas.

## Run it locally

```
npm install
node server.js
```

Then open http://localhost:3000

## Deploy on Render

1. Create a new Web Service from this repository
2. Runtime: Node
3. Build command: `npm install`
4. Start command: `node server.js`
5. Optional, for voice chat relays: add `TURN_URLS`, `TURN_USER` and `TURN_PASS` under Environment

Open `/test` on your site to check that connections work.

## Files

- `server.js` - rooms, connections, voice setup relay and the `/api/ice` address
- `engine.js` - game rules, shared by the server and backup mode
- `themes.js` - theme colors, maps, story hooks and the themed look
- `index.html` - the game page
- `extras.js` - Atlas, Stats and foes tab, map places, world export and import, monster type and CR
- `ux.js` - online dots, alerts, settings button and the phone tab bar
- `kit.js` - Lite mode, text size and contrast, Undo, message deleting, Quick start, tips, Starter kit and generators
- `addon-rules.js` - Adventure sheet and Rules tools
- `addon-map.js` - scene pictures and the battle map
- `addon-voice.js` - voice chat
- `addon-zlog.js` - the combined update log entry for December 29
- `test.html` - connection checker
