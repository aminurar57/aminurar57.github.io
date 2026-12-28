# Loud Miles

An endless 3D drive that runs in the browser, with [Loud Colours](https://aminurar57.github.io/loud/) on the car's screen. **[Drive](https://aminurar57.github.io/drive/)**

Drive it yourself with `W A S D`, or press `F` and let the car do it. `T` leans in to the car's screen, `V` changes the view, `Z` starts Sleep mode, and Garage has everything else. Exit, at the top left, or `Esc` pauses the drive and offers the way out. A phone, a keyboard or a game controller all work.

## How it works

| File | What it does |
|---|---|
| `js/road.js` | Builds the road from one number. The same number always gives the same road |
| `js/world.js` | The first six places, plants, signs, sky, weather and time of day |
| `js/places.js` | Seven more places, and what is built along the road: tunnels, bridges, snow galleries, waterfalls, a railway |
| `js/scenery.js` | The life in the seven new places: people, villages, crops, boats, tents, birds, mist and a speed trap |
| `js/drive.js` | Your car, the traffic and the autopilot |
| `js/cars.js` | Eight cars and the cabin, all built from numbers, with no model files |
| `js/body.js` | Everything you can change on a car: paint, wheels, body parts, the cabin and the numbers under the bonnet |
| `js/fx.js` | Smoke, dust, spray, tyre marks, birds, leaves and fireworks |
| `js/loud-engine.js` | Runs Loud Colours in a small canvas, using the same files as the full page |
| `js/screen.js` | The touchscreen and the instruments |
| `js/score.js` | The music: fifteen pieces, and the instruments that play them, all made in code |
| `js/noise.js` | Motor, wind, tyres and horn, made in code |
| `js/main.js` | Puts it together: camera, controls and settings |

**Traffic** follows the Intelligent Driver Model: each driver has a wanted speed and a wanted gap, and the pedal is a compromise between them.

**The autopilot** steers with pure pursuit, which means aiming at a point a little way along the path. It uses the same driver model for the pedal, and checks for a gap before it changes lane. The Pilot screen shows its reasons as it goes.

**Tyres** can only push so hard, and that push is shared between turning, pulling and braking. Each of the four has its own load, because weight moves forward when you brake and outwards when you turn, and its own bit of ground, so two wheels on the grass means less grip on that side. Lifting off slows the car, the petrol motor changes gear, and guard rails, trees and houses are solid. Traction and stability control catch a slide once it gets big, unless you pull the handbrake or choose the Track setup.

**Fast driving.** Steering turns less the faster you go, so a full turn of the wheel never asks for more than the tyres have. Steering help holds the curve of the road, and your keys say left or right of it. The game looks ahead at every bend, works out from the grip, the surface and the downforce how fast it can be taken, and can lift, brake, or paint arrows on the road when you are too quick. All of it can be switched off under Garage, Drive. Over a crest the car goes light, and it flies if you are fast enough. Tuck in behind a truck and there is less air to push. The Drift setup lets the tail out and helps you hold it there.

**Steering speed** has a setting for everyday speeds and another for high speed, with Relaxed, Normal and Quick to start from. At 60 km/h, holding a key moves the Comet across a lane in about a second. Drive styles such as Relax, Thrill and All me set the steering, the help, the setup and the traffic in one tap.

**Your car.** Each of the eight cars remembers its own look. There are 24 paints or any colour you like, nine finishes, 13 patterns, stripes, a race number, words along the side, 13 wheels, splitters, skirts, wings, roof loads, lamps, leather, wood, steering wheels, a charm for the mirror, and tuning for power, weight, brakes, air, gearing, balance and springs. Ready-made looks give you a start, Undo takes back the last 40 changes, and a car can be kept, or shared as a short code. The car also gets dirty on the road, until you wash it. Shut lines, patterns, numbers and dirt are drawn by the paint itself, so they cost no extra parts.

**The road surface** matters: snow, gravel, wet tar and a stream over the road each have their own grip, and so do the four kinds of tyre. In a storm the wind pushes the car sideways, except in a tunnel.

**Thirteen places.** Peaceful: Pine valley, Tea hills, Sky lake, Maple road. Long drives: Golden plains, Monsoon coast, Sea bridge. Mountains: Cliff road, High pass. Extreme: White pass. Fast: Red desert, Salt flats, Neon grid. Long drive, under Garage, Where, takes you through all of them in turn. Rough weather adds a thunderstorm, a blizzard and a dust storm to any of them.

**The supercars** each drive their own way. Bijli is electric, pulls with all four wheels and is the quickest to 100 km/h, along with Teer, which has the most grip. Raat drives its rear wheels only and likes to slide. Baaz sits in between.

**The music** has one piece for each place, a lullaby for the night and one for driving fast after dark. The instruments are formulas: a felt piano, an electric piano, nylon strings, a bamboo flute, bells, a pad and brushed drums. The chords, patterns and tunes are written down, and the band varies them as it plays. Rhythm joins in as you speed up, and the sound gets softer after dark. The lights know the exact beat.

**Sleep mode** turns any place into a slow night ride. You choose the weather, the moon, the sound and when it fades out. Touch the controls and the wheel is yours; let go and the car takes over again. When the time is up, the music and the picture stop, so the screen can go to sleep too.

**The interface** is white on dark glass, with one accent colour taken from the horizon you are driving towards. It changes with the place and the hour.

## Keeping it smooth

- Trees, grass, posts and lamps are drawn as one crowd per kind, in full detail near the car and in simple shapes further out.
- New road is built about a millisecond at a time, so no single frame waits for it.
- Every shader is built before the first drive, the number of lights never changes, and new scenes for the car's screen are prepared in the background where the browser allows it.
- The game watches its own frame times. It trims sharpness first and detail second, and remembers what suited your device.
- Garage, More, Show the frame rate prints the live numbers.

Compared with the first version, a frame needs 55 to 65% fewer triangles and roughly half the draw calls. Both were counted in the same places, at the High setting.

## How it was tested

The autopilot drove 78 simulated runs, 345 km in all: thirteen places, two road types, six cars, clear weather and storms, gentle to brisk. No collisions, no slides, never off the road.

Another test made 1,648 changes in the garage, every choice on every car, without an error.

A simulated player tested the steering: keys only, a human delay of about 0.15 seconds, accelerator held down, no traffic, three minutes per car. With the earlier steering it spent 8 to 62% of the time on the grass. With the new one, and help at its normal setting, it stayed between 0 and 3% in Pine valley and Red desert, and drove faster. With help switched off it still goes off if you never lift, as it should.

Earlier versions were checked with 120 more autopilot runs and 1,424 km, and Sleep mode for 20 simulated minutes, with no collisions and no growth in memory. One early version did spin, braking hard in a bend, which is why the brakes now favour the wheels with the most weight on them.

## Limits

- It's a game, not a driving simulator for learning to drive. The autopilot knows the exact position of every car, which no real one does.
- It has been tested in Chromium on a computer and at phone sizes, not on every phone or in Safari.
- It lowers its own sharpness on slower machines. If it still struggles, choose Light under Garage, More. If the browser has graphics acceleration turned off, it will be slow whatever you choose, and the game says so.
- Speed was measured on a computer without a graphics card, so real frame rates will differ from one device to the next.
- Lights pulse with the music. Lightning flashes too. Calm mode softens both, so please turn it on, or skip this one, if flashing light affects you.

3D drawing uses [three.js](https://threejs.org), under the MIT licence ([vendor/three-LICENSE.txt](vendor/three-LICENSE.txt)). The Hanken Grotesk typeface is under the SIL Open Font Licence ([fonts/OFL.txt](fonts/OFL.txt)). Everything else © 2026 Aminur. All rights reserved. See [LICENSE](../LICENSE).
