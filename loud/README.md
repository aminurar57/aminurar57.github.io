# Loud Colours

A full-screen music visualizer that runs in the browser. **[Turn it up](https://aminurar57.github.io/loud/)**

## Where the sound comes from

| Source | Works on |
|---|---|
| Five built-in tunes and five nature sounds, made in code and played live | Everything recent |
| YouTube and YouTube Music links, in YouTube's own player | Plays everywhere. The page can hear it in Chrome and Edge on a computer. Elsewhere, tap along or use the microphone |
| Your own songs, with their name, cover and `.lrc` lyrics if they have them | Everything recent |
| The microphone, for music in the room | Everything recent, after you allow it |
| Everything the computer plays (Spotify, VLC, a game) | Chrome and Edge on Windows and ChromeOS, and on a Mac with Chrome 141 and macOS 14.2 or newer. Choose Entire screen and turn on system audio |
| Another browser tab | Chrome and Edge on a computer |
| Any sound input, such as a line-in or a virtual cable | Everything recent. Allow the microphone, then pick it under Sound |

## How it hears a song

1. A Fourier transform splits the sound into 256 bands, spaced the way we hear pitch.
2. An automatic volume control keeps a quiet phone and a loud speaker looking alike.
3. The beat is found by `ear.js`, which runs in the background on the sound's own clock, so a slow picture can't make it miss anything. Three small networks ([BeatNet](https://github.com/mjhydri/BeatNet)) say how much each moment feels like a beat, or the first beat of a bar. A tracker then follows every tempo from 55 to 214 and every place in the bar at once, in three and in four, and keeps the story that fits best. For the first beat it also listens for new chords, new bass notes and heavy drums. A song file is heard from start to end while its first seconds play, so after that every beat is known, even when the tempo moves.
4. Three fast ears listen for kick, snare and hats 200 times a second.
5. A beat can be seen coming, so the picture is timed to the moment you hear it. It waits for a slow Bluetooth speaker by itself, as far as the browser reports the delay, and starts a touch early to make up for the screen.
6. When the bass goes missing for a while and comes back, that's the drop.
7. Tempo, drumminess and brightness give a rough guess at the mood.
8. The note that jumps out of the tune is followed as it moves. Low notes land on the left, high ones on the right.

Measured on 76 clips of about a minute: real songs, made-up ones with known beats (some that speed up, slow down or wander), and some replayed as if through a microphone in a room.

| | First version | Listening live | Your own song file |
| --- | --- | --- | --- |
| Beats right, at 60 pictures a second | 72% | 92% | 94% |
| Beats right on a slow computer, at 22 | 47% | 90% | |
| Within 30 thousandths of a second | 22% | 82% | 91% |
| First beat of the bar | 25% | 71% | 76% |

Right means within 70 thousandths of a second, the usual limit in beat research, and half or double the tempo counts as right. For the real songs the answers come from another program, madmom, not from a person; three of them were half a bar out and were put right by hand. The clues for the first beat were learned from 50 of these clips, so a new song may do a little worse.

The first network (about 270 KB) is fetched while the start page is up, and two more like it once music plays, unless the browser asks to save data or the computer is slow. A browser without AudioWorklet uses the older, simpler way. Checked in Chromium, Firefox and WebKit, the engine in Safari.

## What you can change

42 scenes (11 from nature, 8 dreams) and one for your own picture, 25 colour sets plus your own, 15 moods, 7 finishes, 5 layers and 5 mirrors. Words come in 7 letterings (Hindi included), 7 fills and 9 movements.

- **Heart** a scene to keep it. "My favourites" plays only those.
- **Pin** a scene and it stays. Picking one from the gallery pins it for you.
- **Tap the picture** in Fireworks, Fireflies or Laser show, and it answers.
- **Sleep timer** fades the sound and the picture away after 15, 30 or 60 minutes.

## The design

The page is black and white. The only colour is four bars that take the four colours of the picture. They're dots when it's quiet and bars when it's loud. They are the logo, the start buttons, the menu and the colour swatches.

## Calm, Party and Dream

Calm is where everyone starts. The song becomes one slow, soft pulse every one to two seconds, whatever its tempo: it swells into the beat, peaks on it and lets go. One note at a time floats up, and each view stays three times as long.

Party follows the music as it is: every beat, notes placed on the half beat, and energy that builds over eight bars. Choose it on the start page, in the bar at the bottom, or with `V`. The loud moods (Rave, Baraat, Rock and others) turn it on. The car screen in Loud Miles has the same choice under Music.

Dream is as soft as Calm, but it wanders off into four kinds of art. Choose one under Mood, or let it drift between all four:

| Kind of art | Scenes made for it |
| --- | --- |
| Psychedelic | **Sun poster**: flat inks, thick outlines, a sun that sings. **Flower spiral**: the same garden again and again, a little smaller each time |
| Surreal | **Doorway**: a door standing on the sea, with another time of day behind it. **Sky whale**: a whale with the night on its back, over a sea of clouds |
| Visionary | **Inner light**: somebody sitting still, and the energy inside. **World tree**: light climbs from the roots of one world to the branches of the other |
| Lowbrow (pop surrealism) | **Monster choir**: seven monsters, each singing its own part of the sound. **Toadstool cat**: somebody lives in that hat |

All eight are original drawings made in code, in the spirit of those styles and not after any one work. `#dream=surreal` in a link opens that kind.

In Calm the whole picture swells together, once every one, two or four beats, or once a bar in a waltz. Pictures painted over the one before light up late, so each scene has its own head start (`LATE` in `scenes.js`) and still peaks on the beat.

Both come from one place, `tick()` in `scenes.js`, which fills `SCENES.heard`. Scenes should draw from that and never straight from the sound.

## What each part of the music does

Every scene answers six things: the kick, the snare, the hats, the notes of the tune, the place in the bar, and the wait before a drop. For example:

- **Birdsong:** each bird sings its own part of the range, and the notes float out of its beak.
- **Forest:** twelve mushrooms are a keyboard. **Stained glass:** the outer panes are the keys and the petals count the bar.
- **Snowfall:** the snowman and the trees sway in time, and the snowman throws his arms up on the snare.
- **Sand dunes:** the camels walk on the beat, and each balloon's flame lights for its own notes.
- **Beach:** a ball bounces from umbrella to umbrella on every beat, and a wave comes in every two bars.
- **Open sea:** the birds are the tune, drawn as you hear it.
- **Vinyl:** one turn is one bar. **Night drive:** you pass one gate a beat, and a brighter one on the first beat of the bar.
- **Liquid chrome:** the kick pulls spikes out of the metal. **Laser show:** every note is its own beam.

A flash check keeps the big changes of light under three a second in Party. In Calm and Dream, large flashes are gone from the scenes they pick.

## How a few scenes work

- **Fireworks:** real shell types (peony, chrysanthemum, willow, ring, palm, strobe). Each star slows down in the air and falls, worked out exactly for every pixel. A rocket is planned one beat ahead, so it bursts on the beat.
- **Laser show:** the looks a real show uses, changing every eight beats: fans, a tunnel, liquid sky and crossfire. The beams light up drifting haze.
- **Aurora lake:** curtains built layer by layer, with a sharp pink lower edge, green above it and violet at the top, as in the real sky.
- **Fireflies:** a flash starts somewhere on the beat and runs through the meadow, the way synchronous fireflies do it.
- **Water:** lakes and rivers look at the last picture upside down, so they reflect everything for almost nothing.

- `moods.js`: what each mood and each kind of Dream looks like
- `scenes.js`: the scenes and colours
- `garden.js`: the Bougainvillea scene: sky, water, weather and light
- `night.js`: the Night sky scene: its skies, places and clock
- `bloom.js`: its plant, wind and falling petals, in 3D
- `hush.js`: its sounds: water, wind, rain, birds and crickets, made by code
- `thumbs.jpg`: the gallery pictures, six across, in the same order as `scenes.js`
- `words.js`: the lettering
- `youtube.js`: the player

## Bougainvillea

A branch in flower over still water, another leaning over the lake further out, mossy stones with grass between them, lotus on their round leaves, fish under the surface, a dragonfly, an empty boat with a lantern, and hills far away. Everything is a real shape in one space, measured in metres: the eye is a foot above the water, the branch hangs a metre away, the second one is at five metres and the boat at fifty. So near things slide past far ones, a petal gets smaller as it drifts away, and the lens blurs things by their true distance.

**What you can change** (the sun and cloud button, or the Garden tab): twelve ready-made pictures, eight kinds of flower, six views (one of them a slow tour that drifts between the others), eight times of day (one follows your clock, one lets a slow day pass), six kinds of weather, and the phase of the moon. The boat, stones, birds, shooting stars, fireflies, lamps, lotus, fish, dragonfly, grass and far lights can each be there or not. Seven sliders set the wind, falling petals, blossoms, soft focus, how far the eye wanders, the ripples, and the garden's own sounds, which are off until you turn them up.

**Grow a new branch** (the button under the flowers, or J): the old one draws back and another grows in its place, a different shape each time. "Link to this look" keeps its number, so whoever opens the link gets the same branch.

**What changes by itself:** dew sits on the petals at dawn and drops of water in the rain. The lotus opens in the morning and closes at night. The boat's lantern and the lights on the far shore come on at dusk, and the Milky Way comes out when the moon is a thin crescent. Snow settles on the stones, the leaves and the flowers. "Link to this look" keeps all of this too, for example `/loud/#scene=bougainvillea&time=moonlight&flowers=white&view=close-up`.

**What the music does:** it touches things lightly. The glow round the sun breathes with the bass, the water glints with the high notes, each note of the tune warms a few flowers and leaves one small ring on the water, the branch nods with the beat, and now and then one petal lets go on the first beat of a bar.

**What you can touch:** move the pointer and the eye moves with it. Sweep through the branch and it swings. Tap the flowers and a petal or two let go. Tap the water, a ring spreads from that spot and the fish come to see what fell in.

How it works (`bloom.js`, with the sky and water in `garden.js`):

- **The plant** grows from a number, so the same number always gives the same branch: over 300 flowers on the near one, each three papery bracts round three slim tubes with cream stars. It grows as you watch: the cane first, then twigs and leaves, then buds that open one after another. No pictures of flowers are downloaded. The veins and the crumple are drawn once by the graphics card.
- **The wind** comes in gusts. The gust that swings the branch is the same one you then see running out across the water.
- **The branch** bends at every joint, each joint a spring that carries everything beyond it. Twigs swing from the branch and flowers from the twigs, each at its own pace.
- **A falling petal** is a thin plate in the air: slow when it falls flat, quick when it falls edge on, and pushed hardest on the edge that leads, which is what makes it flutter and tip over. It lands, leaves a ring, floats, and goes under after half a minute. On a stone or a lotus leaf it stays until a gust takes it. Later a new flower opens where it was.
- **The light** comes from the same sun you see. Petals glow when it shines through them and shade each other.
- **The water** mirrors the plant, the stones and the boat in the right places, and each small wave mirrors the piece of sky it leans towards. Close by you can see through it, to the bed, the net of light on it, and the fish. Small ripples run out from the stones.
- **The clouds** are a picture, simulated in three dimensions by `tools/clouds.c`.

About 300,000 triangles a picture. A slow computer gets simpler petals and fewer pixels by itself.

## Night sky

A timelapse of one long night. The stars turn slowly round a still point, the land below stays dark and small, and the colour of the sky changes so gently that you only notice it afterwards.

**What you can change** (the sun and cloud button, or the Sky tab): thirteen ready-made nights, twelve skies (the first one goes through a whole night, from the blue hour to first light), and nine places: a mountain valley, a still lake, a desert, a pine forest, a camp in a meadow, the sea, looking straight up through the trees, only sky, and a slow tour of them all. The Milky Way, star circles, northern lights, the moon, shooting stars, thin clouds, far lights and mist can each be there or not. Three sliders set how fast the night turns, how many stars there are and how much light falls on the land. D changes the sky and A the place. "Link to this look" keeps all of it, for example `/loud/#scene=night-sky&sky=violet&place=still-lake`.

**What the music does:** very little, on purpose. The Milky Way breathes with the pulse, each star listens to its own part of the sound, and each note of the tune wakes one star for a moment.

## Limits

- The mood is a guess from the sound. It can't hear words or feelings, and it has only been checked on these five tunes.
- Music without drums can still confuse it, and it can settle on half or double the tempo. The first beat of the bar is the hardest part: about three songs in ten are off by a beat or two. It usually finds the beat of a new song in two to five seconds. Tap along, or pick Half or Double.
- Signing in to YouTube Music isn't possible: Google offers no way for other sites to do that. Some songs can't be played outside YouTube, because their owners said so.
- In Party the pulse is capped at three a second, but it still flashes and moves fast. Stay in Calm if flashing light affects you, and skip it altogether if you are very sensitive.

Lettering fonts are under the SIL Open Font License ([fonts/OFL.txt](fonts/OFL.txt)). The networks in `ear-net.js`, `ear-net2.js` and `ear-net3.js` are BeatNet by Mojtaba Heydari, Frank Cwitkowitz and Zhiyao Duan (CC BY 4.0), rounded to 31 steps. Everything else © 2026 Aminur. All rights reserved. See [LICENSE](../LICENSE).
