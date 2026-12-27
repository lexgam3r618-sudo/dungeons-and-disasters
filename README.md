# Dungeons and Disasters

A browser-based tabletop adventure for one Dungeon Master and up to four players. No accounts and no installs. Share a room code and play.

## Features

- Lobby with room code, invite link and ready buttons
- Ten themes: Medieval Fantasy, Bikini Bottom, Land of Ooo, Modern Day, Cyberpunk, Pirate Seas, Wild West, Zombie Apocalypse, Space Opera and Superheroes, plus any themes the DM makes
- A clickable world map for each theme. The DM taps a place to move the whole party
- Dice with advantage and disadvantage, skill checks, secret DM rolls and DM roll calls
- Character sheets, combat tracker and initiative
- Chat with whispers and in-character messages

## DM tools

- **Atlas tab.** Build the world as you play. Each area has an icon, a kind (city, building, dungeon and so on), a description for the players and private DM notes. Put buildings inside areas, connect areas to each other, and drag them around a map. Reveal an area when the party finds it, and send the party there with one tap. Use Save world to file and Load world from file to keep your world between sessions.
- **Stats and foes tab (DM only).** See and edit every player's health, armor, ability scores, notes, abilities and spells. Foes and your saved bestiary can be sorted by health, armor, challenge rating (CR), type or name. The monster maker has Type and CR fields.
- **Themes tab (DM only).** Make your own theme with a name, icon, colors, classes, story ideas and seven map places. Use it for the whole room, or delete it later. Custom themes are saved in the world file.
- **Players** can write their own abilities and spells on the Party tab.

## Playing together

The game runs in a browser, so it works on a video call and in person.

- **Video call:** The DM shares the room code or invite link in the call chat. Everyone opens it in their own browser. The DM does not need to share their screen.
- **In person:** Everyone joins from their own phone or laptop. One screen on the table is optional.
- A room holds one DM and up to four players.

## How it works

A small Node server (`server.js`) keeps each room in memory. Browsers connect with WebSockets. If a network blocks WebSockets, the page switches to a plain web request fallback automatically.

Rooms are not saved. If the server restarts or sleeps, rooms are lost. Use Save world to file in the Atlas tab to keep your areas and themes. A player who loses connection can rejoin with the same name and room code from the same browser.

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
- `engine.js` - game rules for one room
- `themes.js` - theme colors, maps and story hooks, shared by the server and the page. It also loads `extras.js`
- `extras.js` - the Atlas, Stats and foes, and Themes tabs
- `index.html` - the game page
- `test.html` - connection checker
