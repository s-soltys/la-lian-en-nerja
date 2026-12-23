# Gaia y Elian la lían en Nerja

[Play](https://s-soltys.github.io/menuda-ola/)

It is Christmas in Nerja. Gaia and Elian have a whole seaside village to themselves, a list of 30 bits of mischief, and one very loud "¡OLA!".

A co-op sandbox for two children on one screen. One camera follows both of them, and they cannot walk out of each other's picture. If one stops playing, the other can carry on and the sleeper pops up beside them.

## Controls

Hold each Joy-Con sideways. A pair connected as one device works as two controllers, one half per child. Any device joins by pressing a button, at any time.

| | Joy-Con (sideways) | Gamepad | Keyboard 1 | Keyboard 2 |
|---|---|---|---|---|
| Move | Stick | Stick / D-pad | WASD | Arrows |
| Grab, use, ride, give | Left button | X | F | J |
| Throw (hold for further), kick | Right button | B | T | I |
| ¡OLA! | Top button or shoulder | Y / LB / RB | H | L |
| Jump, get off | Bottom button | A | G | K |
| List and pause | + or − | Start | Esc | Backspace |

Two OLAs at the same moment make a MEGA OLA. Alone, shout four times quickly.

## Where to go

A small, playful version of the streets between Calle Huertos and the Balcón de Europa.

| Place | Things to try |
|---|---|
| Calle Huertos | A patio full of toys, doorbells, the abuela's garden, a small chapel square with a nativity scene, an orange grove |
| The big car park | Twelve market stalls, cars with touchy alarms, pedal cars and a circuit, a little train to ride, a churros van |
| The park | Swings, seesaw, slide, trampoline, roundabout, football, basketball hoop, tin cans, picnic, duck pond |
| Calle Pintada and the plaza | Mish Mash, where you can try on clothes, the bakery, the church bell, the fountain, the Christmas tree, a café |
| Balcón de Europa | A piano you play with your feet, two cannons (children fit), telescopes, a painter, a king who needs a hat |
| Carabeo and the beach | Santa's camper van and sleigh, a pier with a fisherman, a cave with somebody grumpy in it |

About thirty villagers live here with their own daily routines. They notice when their things go missing, chase, tidy up, answer the door, jump at loud noises, slip on banana skins, and are pleased with a present. There is also Churro the dog, Canela the reindeer, pigeons, gulls, ducks and dolphins.

## Code

Three.js draws, Rapier handles the physics.

| Folder | What is in it |
|---|---|
| `art` | Blender scripts that build every model: people, town, vehicles, plants, about 160 small things |
| `public/assets` | What those scripts produce: gzipped model packs, the height map and paving maps |
| `src/core` | The look, model loading, physics, input, sound, translations (es, pl, en) |
| `src/world` | Terrain, water, village layout, props, pathfinding |
| `src/actors` | Character rig, players, villagers, animals, things to ride |
| `src/game` | Rules, toys and contraptions, to-do list, camera, effects, menus |

`npm ci`, then `npm run dev` to play locally. `npm run build && npm test` plays the production build with a simulated Joy-Con pair, finishes every task, and runs four minutes of village life. `node tools/peek.mjs plaza:-26,16` takes a picture of any spot. `npm run deploy` publishes to GitHub Pages. To change a model, install Blender and run `tools/bl.sh art/props.py chair`.

## Credits

The street plan is a loose, shrunken sketch based on map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Fonts: Baloo 2 and Patrick Hand (SIL OFL). The one borrowed tune is Jingle Bells (1857, public domain). Everything else was made for this game.
