# Loud Miles

An endless 3D drive that runs in the browser, with [Loud Colours](https://aminurar57.github.io/loud/) on the car's screen. **[Drive](https://aminurar57.github.io/drive/)**

Drive it yourself with `W A S D`, or press `F` and let the car do it. `T` leans in to the car's screen, `V` changes the view, `Z` starts Sleep mode, and Garage has everything else. Exit, at the top left, or `Esc` pauses the drive and offers the way out. A phone, a keyboard or a game controller all work.

## How it works

| File | What it does |
|---|---|
| `js/road.js` | Builds the road from one number. The same number always gives the same road |
| `js/world.js` | Six places, plants, signs, sky, weather and time of day |
| `js/drive.js` | Your car, the traffic and the autopilot |
| `js/cars.js` | Eight cars and the cabin, all built from numbers, with no model files |
| `js/fx.js` | Smoke, dust, spray, tyre marks, birds, leaves and fireworks |
| `js/loud-engine.js` | Runs Loud Colours in a small canvas, using the same files as the full page |
| `js/screen.js` | The touchscreen and the instruments |
| `js/score.js` | The music: seven pieces, and the instruments that play them, all made in code |
| `js/noise.js` | Motor, wind, tyres and horn, made in code |
| `js/main.js` | Puts it together: camera, controls and settings |

**Traffic** follows the Intelligent Driver Model: each driver has a wanted speed and a wanted gap, and the pedal is a compromise between them.

**The autopilot** steers with pure pursuit, which means aiming at a point a little way along the path. It uses the same driver model for the pedal, and checks for a gap before it changes lane. The Pilot screen shows its reasons as it goes.

**Tyres** can only push so hard, and that push is shared between turning, pulling and braking. Each of the four has its own load, because weight moves forward when you brake and outwards when you turn, and its own bit of ground, so two wheels on the grass means less grip on that side. Lifting off slows the car, the petrol motor changes gear, and guard rails, trees and houses are solid. Traction and stability control catch a slide once it gets big, unless you pull the handbrake or choose the Track setup.

**The supercars** each drive their own way. Bijli is electric, pulls with all four wheels and is the quickest to 100 km/h, along with Teer, which has the most grip. Raat drives its rear wheels only and likes to slide. Baaz sits in between.

**The music** has one piece for each place and a lullaby for the night. The instruments are formulas: a felt piano, an electric piano, nylon strings, a bamboo flute, bells, a pad and brushed drums. The chords, patterns and tunes are written down, and the band varies them as it plays. Rhythm joins in as you speed up, and the sound gets softer after dark. The lights know the exact beat.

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

The final autopilot check covered 48 simulated runs over six roads, two road types and three cars, with normal and busy traffic: 561 km with no collisions and no slides, and it was run again after the tyre model changed. The three newer supercars were then checked with 72 more runs and 863 km, again with no collisions. Sleep mode was run for 20 simulated minutes with no collisions and no growth in memory. An earlier version did spin once, braking hard in a bend, which is why the brakes now favour the wheels with the most weight on them.

## Limits

- It's a game, not a driving simulator for learning to drive. The autopilot knows the exact position of every car, which no real one does.
- It has been tested in Chromium on a computer and at phone sizes, not on every phone or in Safari.
- It lowers its own sharpness on slower machines. If it still struggles, choose Light under Garage, More. If the browser has graphics acceleration turned off, it will be slow whatever you choose, and the game says so.
- Speed was measured on a computer without a graphics card, so real frame rates will differ from one device to the next.
- Lights pulse with the music. Calm mode softens them, so please turn it on, or skip this one, if flashing light affects you.

3D drawing uses [three.js](https://threejs.org), under the MIT licence ([vendor/three-LICENSE.txt](vendor/three-LICENSE.txt)). The Hanken Grotesk typeface is under the SIL Open Font Licence ([fonts/OFL.txt](fonts/OFL.txt)). Everything else © 2026 Aminur. All rights reserved. See [LICENSE](../LICENSE).
