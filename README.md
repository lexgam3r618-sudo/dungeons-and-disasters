# Dungeons and Disasters

A browser-based tabletop adventure for one Dungeon Master and up to four players. No accounts and no installs. Share a room code and play.

## Features

- Lobby with room code, invite link and ready buttons
- Ten themes: Medieval Fantasy, Bikini Bottom, Land of Ooo, Modern Day, Cyberpunk, Pirate Seas, Wild West, Zombie Apocalypse, Space Opera and Superheroes
- A clickable world map for each theme. The DM taps a place to move the whole party
- Dice with advantage and disadvantage, skill checks, secret DM rolls and DM roll calls
- Character sheets, combat tracker and initiative
- Chat with whispers and in-character messages

## How it works

A small Node server (`server.js`) keeps each room in memory. Browsers connect with WebSockets. If a network blocks WebSockets, the page switches to a plain web request fallback automatically.

Rooms are not saved. If the server restarts or sleeps, rooms are lost. A player who loses connection can rejoin with the same name and room code from the same browser.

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

- `server.js` - rooms, game rules and connections
- `themes.js` - theme colors, maps and story hooks, shared by the server and the page
- `index.html` - the game page
- `test.html` - connection checker
