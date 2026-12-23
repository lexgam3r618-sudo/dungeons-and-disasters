# Dungeons and Disasters

A free multiplayer table-top role-playing game for one Dungeon Master and up to four players. Create a private room, share the 5-character code, pick a theme and start playing. It runs in the browser, with no accounts and no server.

## How to play

1. The DM opens the site, types a name and clicks **Create room**.
2. The site shows a 5-character room code. The DM sends it to the players.
3. Each player opens the same site, types a name, enters the code and clicks **Join as player**.
4. The DM picks a theme, sets the scene and the game begins.

A room holds 1 DM and 4 players. A fifth player gets a "Room full" message.

## Features

- **Private rooms:** Every room has its own random code. Only people with the code can join.
- **Ten themes:** Medieval Fantasy, Bikini Bottom, Land of Ooo, Modern Day, Cyberpunk, Pirate Seas, Wild West, Apocalypse, Space Opera and Superheroes. Each one changes the colors and suggests character classes and story hooks.
- **Dice:** d4, d6, d8, d10, d12, d20 and d100 with modifiers, advantage and disadvantage, and a spinning dice animation. A natural 20 or natural 1 is highlighted.
- **Skill checks and saves:** Pick a skill and the app adds your ability modifier for you.
- **DM roll calls:** The DM calls for a skill check with a difficulty number. Players press one button to roll and see success or failure.
- **Secret rolls:** The DM can roll where only the DM sees the result.
- **Combat tracker:** Players roll initiative, the DM adds monsters with hit points, and the app keeps turn order and rounds.
- **Character sheets:** Class, hit points, armor class and the six ability scores. The DM can raise or lower anyone's hit points.
- **Chat:** Talk to everyone, whisper to one person, or mark a message as in character.

## Important notes

- The DM's browser tab acts as the game server. **The DM must keep the tab open.** If the DM closes or refreshes it, the room ends and everyone needs a new code.
- Players connect directly to the DM through PeerJS. Some school or work networks block this kind of connection.
- Nothing is saved. Characters and logs disappear when the room closes.

## Put it online

The whole app is the single file `index.html`.

**On Render:** choose New, then Static Site, and pick this repo. Leave the Build Command blank and set the Publish Directory to a single period.

**On GitHub Pages:** open the repo settings, choose Pages, select the main branch and save. The site appears at your GitHub Pages address.

## Run it on your own computer

Download `index.html` and open it in a browser. Everyone in the game needs internet access so PeerJS can connect the players.

## Built with

Plain HTML, CSS and JavaScript, plus [PeerJS](https://peerjs.com) for the player connections.
