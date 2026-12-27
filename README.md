# Dungeons and Disasters

A browser-based tabletop adventure for one Dungeon Master and up to four players. No accounts and no installs. Share a room code and play.

## Features

- Lobby with room code, invite link, class picker and ready buttons
- Ten themes: Medieval Fantasy, Bikini Bottom, Land of Ooo, Modern Day, Cyberpunk, Pirate Seas, Wild West, Zombie Apocalypse, Space Opera and Superheroes
- A clickable world map for each theme. The DM taps a place to move the whole party, and can add custom places to the map
- Dice with advantage and disadvantage, skill checks, secret DM rolls and DM roll calls
- Character sheets with 13 classes, a combat tracker, initiative and a battle board
- Chat with whispers and in-character messages
- DM tools: monster maker, bestiary, Atlas, player stats and world export and import

## The tabs

The tab bar appears once the DM presses Start adventure.

| Tab | Who sees it | What it does |
| --- | --- | --- |
| Map | Everyone | The theme map. The DM taps a place to move the party. The DM can also add places and tap the map to position them |
| Play | Everyone | Current scene, roll requests, battle board with each player's health and who they fight, combat order, dice and the table log |
| Party | Everyone | Party list and your own character sheet, including the abilities and spells your DM gave you |
| Chat | Everyone | Messages, whispers and in-character speech |
| DM hub | DM only | Theme, scene, roll requests, player controls, monster maker, bestiary and fight controls |
| Atlas | Everyone | The DM builds a world of areas with icons, types (city, building, dungeon, wilderness), connections and private notes. Players only see areas the DM has revealed, and never the notes |
| Stats and foes | DM only | Edit any player's numbers, abilities and spells, and sort foes and the bestiary by health, armor, CR or type |

## Saving your world

Rooms are not saved, but the DM can keep the Atlas. In the Atlas tab, press Export world to download a file with every area, its notes and your custom map places. In a new room, press Import world and choose that file. Importing replaces the room's current Atlas and custom map places. Files up to about 90 KB are accepted.

Saved monsters in the bestiary stay in the DM's browser.

## Playing on a video call or in person

Everyone needs their own phone, tablet or computer with a browser. The game does not include voice or video, so use any call app you like next to it.

- Video call (Discord, Zoom, Meet): the DM opens the site, creates a lobby and pastes the invite link into the call chat. Each player opens the link, types a name and joins. Nobody has to share their screen, because everyone sees the same map, dice rolls and log on their own device.
- In person: each player joins from their own phone. The DM can use a laptop and cast or plug in to a TV to show the Map tab to the table.
- Up to four players and one DM can join a room.
- If the site is on a free host, it may take a minute to wake up. Open it a few minutes before the game starts.
- If someone loses connection, they can rejoin with the same name and room code from the same browser to get their seat back.
- If a network blocks the normal connection, use the Try backup mode button on the first page. In backup mode the DM must keep their tab open for the whole game.

## How it works

A small Node server (`server.js`) keeps each room in memory. Browsers connect with WebSockets. If a network blocks WebSockets, the page switches to a plain web request fallback automatically. The game rules live in `engine.js`, which both the server and the backup mode use.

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

Open `/test` on your site to check that connections work.

## Files

- `server.js` - rooms and connections
- `engine.js` - game rules, shared by the server and backup mode
- `themes.js` - theme colors, maps and story hooks, shared by the server and the page
- `index.html` - the game page
- `extras.js` - Atlas, Stats and foes tab, map places, world export and import, monster type and CR
- `test.html` - connection checker
