# Loud Miles

An endless 3D drive that runs in the browser, with [Loud Colours](https://aminurar57.github.io/loud/) on the car's screen. **[Drive](https://aminurar57.github.io/drive/)**

Drive it yourself with `W A S D`, or press `F` and let the car do it. `T` leans in to the car's screen, `V` changes the view, and Garage has everything else. Exit, at the top left, or `Esc` pauses the drive and offers the way out. A phone, a keyboard or a game controller all work.

## How it works

| File | What it does |
|---|---|
| `js/road.js` | Builds the road from one number. The same number always gives the same road |
| `js/world.js` | Six places, plants, signs, sky, weather and time of day |
| `js/drive.js` | Your car, the traffic and the autopilot |
| `js/cars.js` | Five cars and the cabin, all built from numbers, with no model files |
| `js/fx.js` | Smoke, dust, spray, tyre marks, birds, leaves and fireworks |
| `js/loud-engine.js` | Runs Loud Colours in a small canvas, using the same files as the full page |
| `js/screen.js` | The touchscreen and the instruments |
| `js/noise.js` | Motor, wind, tyres and horn, made in code |
| `js/main.js` | Puts it together: camera, controls and settings |

**Traffic** follows the Intelligent Driver Model: each driver has a wanted speed and a wanted gap, and the pedal is a compromise between them.

**The autopilot** steers with pure pursuit, which means aiming at a point a little way along the path. It uses the same driver model for the pedal, and checks for a gap before it changes lane. The Pilot screen shows its reasons as it goes.

**Tyres** can only push so hard, and that push is shared between turning, pulling and braking. Weight moves forward when you brake and back when you accelerate, so the grip moves too.

## How it was tested

The final autopilot check covered 48 simulated runs over six roads, two road types and three cars, with normal and busy traffic: 561 km with no collisions and no slides. An earlier version did spin once, braking hard in a bend, which is why the brakes now favour the wheels with the most weight on them.

## Limits

- It's a game, not a driving simulator for learning to drive. The autopilot knows the exact position of every car, which no real one does.
- It has been tested in Chromium on a computer and at phone sizes, not on every phone or in Safari.
- It lowers its own sharpness on slower machines. If it still struggles, choose Light under Garage, More.
- Lights pulse with the music. Calm mode softens them, so please turn it on, or skip this one, if flashing light affects you.

3D drawing uses [three.js](https://threejs.org), under the MIT licence ([vendor/three-LICENSE.txt](vendor/three-LICENSE.txt)). Everything else © 2026 Aminur. All rights reserved. See [LICENSE](../LICENSE).
