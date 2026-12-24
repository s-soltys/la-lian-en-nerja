# Gaia y Elian la lían en Nerja

[Play](https://s-soltys.github.io/la-lian-en-nerja/)

It is Christmas in Nerja. Gaia and Elian have a whole seaside village to themselves, a list of 40 bits of mischief, and one very loud "¡HOLA!".

A co-op sandbox for two children on one screen. One camera follows both of them, and neither can walk out of the picture unless the other moves with them.

## Controls

Hold each Joy-Con sideways. A pair connected as one device works as two controllers, one half per child. Any device joins by pressing a button, at any time.

| | Joy-Con (sideways) | Gamepad | Keyboard 1 | Keyboard 2 |
|---|---|---|---|---|
| Move | Stick | Stick / D-pad | WASD | Arrows |
| Grab, use, ride, give | Left button | X | F | J |
| Throw (hold for further), kick | Right button | B | T | I |
| ¡HOLA! | Top button or shoulder | Y / LB / RB | H | L |
| Jump, get off | Bottom button | A | G | K |
| List and pause | + or − | Start | Esc | Backspace |

Two HOLAs at the same moment — or three fast presses — make a MEGA HOLA (with a brief rest before the next one). Shouting takes breath, so nobody can do it all the time.

Grab next to a bike, scooter, skateboard or space hopper gets on, and grab again gets off. Jump next to a cart or a flamingo climbs in. HOLA while holding something uses it: radios change the song, ketchup squirts, fizzy bottles go off after three shakes.

## Where to go

A small, playful version of the streets between Calle Huertos and the Balcón de Europa.

| Place | Things to try |
|---|---|
| Calle Huertos | El Sevillano with its beer garden, a stage and a piñata, a patio full of toys, doorbells, the abuela's garden, a chapel square with a nativity scene, a skate track with ramps and giant dominoes |
| The big car park | Twelve market stalls, cars with touchy alarms, pedal cars and a circuit, a little train to ride, a churros van |
| The park | Swings, seesaw, slide, trampoline, roundabout, football, basketball hoop, tin cans, picnic, duck pond, and up the hill an orange grove with a windmill you can ride and hens that lay eggs when startled |
| Calle Pintada and the plaza | A bowling alley, a birthday party with a bouncy castle, Mish Mash, where you can try on clothes, the bakery, the church bell, the fountain, the Christmas tree, a café |
| Balcón de Europa | A piano you play with your feet, two cannons (children fit), telescopes, a painter, a king who needs a hat |
| Carabeo and the beach | Santa's camper van and sleigh, a pier with a fisherman, a cave with somebody grumpy in it, a sandcastle contest |

## The winter level

Hold the stick sideways on the title screen, or pick it with the mouse, and the game moves to a small, invented corner of Piła in the snow, with its own list of tasks and everything said and written in Polish.

| Place | Things to try |
|---|---|
| The house | A cutaway home full of toys: a children's room, a kitchen with pierogi on the go, a fireplace, a Christmas tree, a garage |
| The yard and garden | Hens, racing pigeons to let out, snowballs, a snowman, and Frózia the black cat |
| The street | A shop with doughnuts, a bus stop, a Christmas tree seller, doorbells |
| The stadium | Football, a running track, volleyball, a hall and an ice rink |
| The forest | A sledging hill, a campfire, animal tracks, Santa's sleigh |

## Who lives there

Forty-seven villagers live in Nerja with their own voices and daily routines. They notice when their things go missing, chase, tidy up, answer the door, jump at loud noises, slip on banana skins, get covered in cream, and are pleased with a present. There are also three dogs who fetch, three cats, two donkeys, hens, Canela the reindeer, pigeons, gulls, ducks and dolphins. Piła has thirty-seven people of its own.

## Code

Three.js draws, Rapier handles the physics.

| Folder | What is in it |
|---|---|
| `art` | Blender scripts that build every model: people, town, vehicles, plants, about 200 small things. Also the scripts that recorded the voices and sounds |
| `public/assets` | What those scripts produce: gzipped model packs, the height map and paving maps |
| `public/audio` | Voices, songs and sound effects |
| `src/core` | The look, model loading, physics, input, sound, translations (es, pl, en) |
| `src/world` | Terrain, water, village layout, props, pathfinding |
| `src/actors` | Character rig, players, villagers, animals, things to ride |
| `src/game` | Rules, toys and contraptions, to-do list, camera, effects, menus |

`npm ci`, then `npm run dev` to play locally. `npm run build && npm test` plays the production build with a simulated Joy-Con pair, finishes every task, runs four minutes of village life, and then plays alone on the keyboard. The picture gets simpler by itself on a slow computer. `node tools/peek.mjs plaza:-26,16` takes a picture of any spot. `npm run deploy` publishes to GitHub Pages. To change a model, install Blender and run `tools/bl.sh art/props.py chair`.

## Credits

The street plan is a loose, shrunken sketch based on map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Fonts: Baloo 2 and Patrick Hand (SIL OFL). The one borrowed tune is Jingle Bells (1857, public domain).

The voices, songs and most sound effects were made with AI models through OpenRouter: Inworld TTS 2 (villagers), Seed Audio 1.5 (children and sound effects) and Lyria 4 (songs). Nobody was recorded for this game. Everything else was made for this game.
