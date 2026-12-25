# Loud Colours

A full-screen music visualizer that runs in the browser. **[Turn it up](https://aminurar57.github.io/loud/)**

## Where the sound comes from

| Source | Works on |
|---|---|
| Five built-in tunes and five nature sounds, made in code and played live | Everything recent |
| YouTube and YouTube Music links, in YouTube's own player | Plays everywhere. The page can hear it in Chrome and Edge on a computer. Elsewhere, tap along or use the microphone |
| Your own songs, with their name, cover and `.lrc` lyrics if they have them | Everything recent |
| The microphone, for music in the room | Everything recent, after you allow it |
| Another browser tab | Chrome and Edge on a computer |

## How it hears a song

1. A Fourier transform splits the sound into 256 bands, spaced the way we hear pitch.
2. An automatic volume control keeps a quiet phone and a loud speaker looking alike.
3. Kick, snare and hats are sudden jumps in the low, middle and high sound.
4. For the tempo, the last eight seconds are slid over themselves (autocorrelation). The shift that lines up best is one beat.
5. A clock ticks at that tempo and leans towards the real beats. It carries on when the drums stop, and it can run early to make up for a slow Bluetooth speaker.
6. When the bass goes missing for a while and comes back, that's the drop.
7. Tempo, drumminess and brightness give a rough guess at the mood.

Written at 124, 100, 140, 72 and 104 beats a minute, the five tunes read 124.0, 99.9, 140.1, 72.0 and 104.1. Once the clock locks, after about five seconds, its ticks are steady to about 10 milliseconds.

## What you can change

36 scenes (12 from nature) and one for your own picture, 21 colour sets plus your own, 15 moods, 7 finishes, 5 layers and 5 mirrors. Words come in 7 letterings (Hindi included), 7 fills and 9 movements.

- **Heart** a scene to keep it. "My favourites" plays only those.
- **Pin** a scene and it stays. Picking one from the gallery pins it for you.
- **Tap the picture** in Fireworks, Fireflies or Laser show, and it answers.
- **Sleep timer** fades the sound and the picture away after 15, 30 or 60 minutes.

## The design

The page is black and white. The only colour is four bars that take the four colours of the picture. They're dots when it's quiet and bars when it's loud. They are the logo, the start buttons, the menu and the colour swatches.

## How a few scenes work

- **Fireworks:** real shell types (peony, chrysanthemum, willow, ring, palm, strobe). Each star slows down in the air and falls, worked out exactly for every pixel. A rocket is planned one beat ahead, so it bursts on the beat.
- **Laser show:** the looks a real show uses, changing every eight beats: fans, a tunnel, liquid sky and crossfire. The beams light up drifting haze.
- **Aurora lake:** curtains built layer by layer, with a sharp pink lower edge, green above it and violet at the top, as in the real sky.
- **Fireflies:** a flash starts somewhere on the beat and runs through the meadow, the way synchronous fireflies do it.
- **Water:** lakes and rivers look at the last picture upside down, so they reflect everything for almost nothing.

- `moods.js`: what each mood looks like
- `scenes.js`: the scenes and colours
- `garden.js`: the Bougainvillea scene
- `thumbs.jpg`: the gallery pictures, six across, in the same order as `scenes.js`
- `words.js`: the lettering
- `youtube.js`: the player

## Bougainvillea

One branch, one sun, still water. Pick sunset, sunrise, day or moonlight, or let a slow day pass. The weather can be clear, cloudy, misty, rainy, snowy or breezy. A link like `/loud/#scene=bougainvillea&time=sunrise&weather=mist` opens it ready.

The music touches it lightly: the glow round the sun breathes with the bass, the water glints with the high notes, light passes along the petals, the branch nods with the beat, and now and then one petal lets go on the first beat of a bar.

The branch was modelled and rendered in Blender by a script (`tools/bougainvillea.py`), once in the light of the sky and once with a low sun behind it. `garden.js` mixes the two in the colours of the hour. The clouds were simulated in three dimensions (`tools/clouds.c`) and are lit by the same sun, and each small wave mirrors the piece of sky it leans towards.

## Limits

- The mood is a guess from the sound. It can't hear words or feelings, and it has only been checked on these five tunes.
- Music without a clear beat can still confuse the tempo, or settle on half or double. Tap along, or pick Half or Double.
- Signing in to YouTube Music isn't possible: Google offers no way for other sites to do that. Some songs can't be played outside YouTube, because their owners said so.
- The pulse is capped at three a second, and Calm mode softens it. It still moves fast, so please skip it if flashing light affects you.

Lettering fonts are under the SIL Open Font License ([fonts/OFL.txt](fonts/OFL.txt)). Everything else © 2026 Aminur. All rights reserved. See [LICENSE](../LICENSE).
