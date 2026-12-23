# Menuda Ola

[Play](https://s-soltys.github.io/menuda-ola/)

It is Christmas in Nerja. Gaia and Elian have a whole seaside village to themselves, a list of 17 bits of mischief, and one very loud "¡OLA!".

A co-op sandbox for two children on one screen. The picture is shared while they play together and opens into split screen when they wander apart.

## Controls

Hold each Joy-Con sideways. A pair connected as one device works as two controllers, one half per child. Any device joins by pressing a button, at any time.

| | Joy-Con (sideways) | Gamepad | Keyboard 1 | Keyboard 2 |
|---|---|---|---|---|
| Move | Stick | Stick / D-pad | WASD | Arrows |
| Grab, drop, use | Left button | X | F | J |
| Throw (hold for further), kick | Right button | B | T | I |
| ¡OLA! | Top button or shoulder | Y / LB / RB | H | L |
| Jump | Bottom button | A | G | K |
| List and pause | + or − | Start | Esc | Backspace |

Two OLAs at the same moment make a MEGA OLA. Alone, shout four times quickly.

## Who lives here

| Who | Day |
|---|---|
| Abuela | Waters the vegetables, hangs washing, sweeps, knits |
| Paco | Minds the market stalls and chases thieves |
| Luis | Carries drinks around the café terrace |
| Ramón | Reads in his favourite chair, feeds the pigeons |
| Manolo | Fishes from the very edge of the pier |
| Olga | Sunbathes, takes photos, buys ice cream |
| Lucía | Delivers post across the whole village |
| Nina | Hands out ice cream |
| Santa | On holiday in a camper van, in shorts |
| Refunfuño | A purple grump who carries presents off to his boat |

There is also Churro the dog, Canela the reindeer, pigeons, gulls and ducks. Villagers notice when their things go missing, chase, and put them back.

## Code

Three.js draws, Rapier handles the physics. Every model, texture, voice, sound effect and guitar note is generated in code; the only bundled assets are two open fonts (Baloo 2 and Patrick Hand, SIL OFL). The one borrowed tune is Jingle Bells (1857, public domain).

| Folder | What is in it |
|---|---|
| `src/core` | Modelling helper, physics, input, sound, translations (es, pl, en) |
| `src/world` | Terrain, buildings, village layout, props, pathfinding |
| `src/actors` | Character rig and looks, players, villagers and their routines, animals |
| `src/game` | Rules, to-do list, camera, effects, menus |

`npm ci`, then `npm run dev` to play locally. `npm run build && npm test` plays the production build with a simulated Joy-Con pair, finishes every task, and runs four minutes of village life. `node tests/look.mjs` saves a contact sheet to `.shots`. `npm run deploy` publishes to GitHub Pages.
