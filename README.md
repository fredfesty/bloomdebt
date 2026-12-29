# Bloomdebt

A 3D vertical shoot 'em up in one HTML file. The plants in the great glasshouse have stopped paying rent, and you are the bailiff's pilot.

You fly the Summons up through four overgrown houses, collect what is owed in coins, and spend it with Mrs. Crimp at the County Counter between visits. Nothing you buy replaces anything else. It all stacks, until you are firing staples, paper darts, rubber stamps and noon itself at an angry flower.

**Play:** https://fredfesty.github.io/bloomdebt/

![Title screen: the name in topiary and flowers above the palm court](docs/title.jpg)

You need a computer with a keyboard, a gamepad, a joystick or a mouse for the menus. Touch controls are included too. To play offline, download `index.html` and double-click it.

## Controls

| Key | Gamepad | Action |
|---|---|---|
| Arrows or W A S D | Stick or D-pad | Fly |
| Space, Z, J or Ctrl | A, RB or RT | Hold to fire everything you own |
| X, K or Shift | B or X | Final Notice: clears the room. At the counter: sell |
| C, L or T | Y or LB | Ship speed: steady, brisk or urgent. The game remembers it |
| P or Esc | Start | Pause |
| M / F / G / V | | Sound / full screen / graphics quality / old television |

**Joystick:** button 1 fires, button 2 is the Final Notice, button 3 changes the ship speed and button 4 pauses. Press a button once after loading the page, or the browser will not notice the joystick.

**Touch:** drag anywhere to fly. The ship fires by itself.

Music and effects have separate volumes in the settings.

## How to stay solvent

- Coins drift down the screen. Go and get them.
- Shoot down a whole formation and it leaves a writ, worth far more than coins.
- Parcels hold repairs or a burst of overtime.
- Anything you own can be sold again at sixty percent. Buying the wrong thing is allowed.
- Walls only scratch you. Do not let the scenery squeeze you off the bottom.
- The game saves at every counter. If you run out of launches you can try the visit again, or go back to the counter with a little help from the hardship fund.
- Three difficulties: Trainee, Bailiff and Merciless.

## The houses

Four houses, eight visits and eight tenants who are very far behind.

**The Palm Court**

![The Summons between planters and tiled floors](docs/palm.jpg)

**The Mushroom Cellar**

![Glowing mushrooms in the dark](docs/cellar.jpg)

**The Cactus Gallery**

![Dandelions and a spitting squash above hot sand](docs/cactus.jpg)

**The Frost House**

![Fully equipped above the ice](docs/frost.jpg)

**The Landlady**

![The last tenant opens](docs/boss.jpg)

**The County Counter**

![Mrs. Crimp behind her cards](docs/shop.jpg)

## How it is made

No libraries, no downloaded models, pictures or samples. `tools/models` sculpts every model from code, `src/gfx` draws them with WebGL2, and `src/audio/synth.js` plays its own instruments and writes the music when the page loads.

```
node tools/bake.mjs        # sculpt the models (cached in assets/cache)
node tools/build.mjs       # pack everything into index.html
node tools/play.mjs 4 1 .6 # bots play whole games: count, difficulty, skill
node tools/fuzz.mjs        # random input and wild shopping
node tools/flow.mjs keys   # menus with real key presses (also: mouse, touch, over, end)
node tools/sticks.mjs      # simulated gamepads and joysticks
node tools/audiotest.mjs out  # songs and effects as WAV files
```

The browser tools need Chrome. Pads, joysticks and touch were tested with simulated devices only.
