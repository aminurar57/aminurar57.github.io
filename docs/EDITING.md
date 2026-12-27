# Editing and controls

Notes for keeping the site up to date.

## Editing the text

All the text on the site lives in **`content.js`**. You don't need to touch anything else.

**In the browser, with no tools needed:**
1. Open `content.js` on GitHub and click the pencil icon (Edit).
2. Change the text between the quotes. Keep the commas and brackets.
3. Click **Commit changes**. The site updates in about a minute.

Common edits:
| I want to… | In `content.js`… |
|---|---|
| Mark a project as shipped | set `status: "live"` and fill `repo`, `demo` and `post` |
| Rename the dog or change what you both say | edit `dog`, `quips`, `talk` and `chats` near the top |
| Add an AI fact | add a line to `facts` |
| Add a favourite film or series | add its title to `favourites` (the explorer updates at once) |
| Change the 20 front-page bubbles | edit `bubbles`, then run `explorer/model/5_preview.py` |
| Change the playlist on the radio | edit `recap` |
| Offer a playlist in Loud Colours | add `{ name, url }` to `loudPlaylists` (public or unlisted) |
| Change what a mood looks like | edit `loud/moods.js` |
| Change Bougainvillea's choices | edit the lists at the top of `loud/garden.js`: `TIMES`, `WEATHER`, `FLOWERS`, `VIEWS`, `EXTRAS`, `LOOKS` (the ready-made ones), and `KEYS` for the sky colours. Add new ones at the end, because saved gardens remember a choice by its place in the list |
| Change the garden's sounds | edit `loud/hush.js`: water, wind, rain, birds and crickets, all made by code |
| Change the plant itself | edit `PLANTS` in `loud/bloom.js`: where each branch grows, how many flowers it carries and how stiff it is |
| Hide the bubble preview | delete the `mini: "bubbles"` line; `explorer/model/5_preview.py` picks the titles |
| Move a skill on the route | change its month in `learning`; it sits under the `roadmap` stage that month falls in |
| Add a new project | replace one of the `status: "soon"` placeholder blocks in `projects` |
| Add a note of your own | copy a folder in `notes/`, change the words, and add a line to `notes` with `url: "notes/your-folder/"` |
| Add a LinkedIn post | copy a line in `notes`, paste it at the top, and set `date`, `title`, `url` |
| Add an email | set `links.email` (optional; it's visible to spam bots) |
| Update skills | edit `toolkit` (in use) or `learning` (`[skill, "Mon YYYY"]`) |

**Before every commit:** public or synthetic data only, and nothing from work beyond the job title.

**If you see "The camp is being tidied up" after an edit,** a comma or quote is missing in `content.js`. GitHub checks every change and emails you when something is wrong. The Actions tab names the line. Fix it there, or revert the last commit (History → … → Revert).

To run the same check yourself: `node tools/check.mjs`.

## Controls and modes

**Controls:** `A` `D` or arrows walk (hold to run), `W` jump, `F` throw a stick, `E` use whatever is nearby. On the bike: `S` wheelie (or burnout when still), `W` jump, `W` again in the air for a backflip, `S` in the air for a front flip. On a phone there's a thumb pad. Ten missions, nine hidden gems, a start-lights reaction game, three radio stations and a few cheat codes. Progress stays in the visitor's own browser.

**Full screen:** the button by Missions offers "Just play", "Endless ride" and "Cosy mode", a quiet camp by the river for a spare monitor or for falling asleep: a big clock and date, five settings with their own sounds (campfire, rain, river, snow, forest), and a sleep mode with a sound timer. The light follows the real time of day. It keeps the screen awake while it is open. Direct links: `/#play`, `/#cosy`, `/#cosy-rain` (or `river`, `snow`, `forest`) and `/#sleep`. The code is in `assets/cosy.js`, and every sound is made in the browser.

**Endless ride:** `/#ride`, or the full-screen button. A road that writes itself as you go: `assets/ride.js` picks each stretch from a dozen patterns and adjusts to how well you ride. The story, the tea stalls and the small talk are in `content.js` under `ride`.

**Loud Miles:** `/drive/`. A link like `/drive/#coast-1234` opens that place and that road. Its files are listed in `drive/README.md`.

## Files

```
index.html        page shell and meta tags (for LinkedIn and Google previews)
content.js        ← ALL your content. Edit this.
assets/shell.js   shared by every page, runs first: day or night, moving from page to page, the loading line
assets/shell.css  shared by every page: the typeface, page transitions, Grumpy running while things load
assets/grumpy-run.svg  that Grumpy
assets/kit.js     small helpers, and the words at the top of the home page
assets/page.js    the rest of the home page: content.js becomes sections, plus the menu and day/night
assets/cast.js    the drawings: hiker, Grumpy, bike
assets/camp.js    the playable camp: input, physics, missions, radio
assets/engine.js  the motorbike's sound, made in the browser (no audio files)
assets/cosy.js    Cosy mode
assets/ride.js    the endless ride
assets/party.js   the surprise after all 10 missions (preview it at /#bravo)
assets/preview.js the bubble preview in the projects section
explorer/         the film and series explorer: page, data and Python model
loud/             the music visualizer: sound.js listens, ear.js finds the beat in the background (ear-tap.js hands it the sound, ear-net.js, ear-net2.js and ear-net3.js are what it has learned), scenes.js draws, garden.js is the Bougainvillea scene, bloom.js its plant, in 3D, and hush.js its sounds (only the clouds are a picture, made by tools/clouds.c and tools/clouds.py), moods.js matches songs to looks, words.js does the lettering, youtube.js is the player, loud.js runs the page, grumpy.js is the dog, thumbs.jpg holds the gallery pictures in the same order as scenes.js
drive/            Loud Miles, the endless drive. It borrows sound.js, ear.js, bloom.js, garden.js, scenes.js, moods.js and words.js from loud/, so after changing those, open /drive/ and check the car's screen
assets/site.css   design of the home page, notes and explorer
assets/extras.css design of Cosy mode, the ride and the surprise (loads with them)
assets/fonts/     Hanken Grotesk and DM Mono, self-hosted (SIL Open Font License, see OFL.txt)
favicon.svg       tab icon
sw.js             makes second visits quick, and lets the site open without a connection
og.jpg            link preview image (1200×630)
404.html          "page not found" page
.nojekyll         tells GitHub Pages to serve the files as they are
```

## How the pages hang together

Every page loads `assets/shell.js` and `assets/shell.css` first. A new page joins in with a few attributes:

- `data-go="loud/"` on a card: it grows into that page. `data-stage="in"` marks what it grows into, `data-stage="out"` what shrinks back into the card.
- `data-home` on the link back: it goes back to exactly where the visitor was, if that's where they came from.
- `<div class="ld" id="ld" data-say="While downloading|While starting">`: Grumpy's loading line. Scripts need `defer` or `data-run`, and big ones `data-kb` (their size once compressed), so the percentage is true. The page calls `SHELL.ready()` when it can be used, and `SHELL.say(words, share)` before a slow step.
- `<link rel="preload" as="script" data-run href="big.js">`: a heavy script. It is fetched early, but starts only once the page is on the screen, so nothing stutters on the way in. They run in the order they're written.
- `data-early` round some buttons: a press before the page is ready is kept and carried out.
- `SHELL.wait(words, true)` covers the screen for something that loads later; without `true` it's a small note. Finish with `.done()` or `.fail(words, again)`.

`sw.js` keeps what a visitor has already fetched, so a second visit opens at once, even without a connection. It relies on the `?v=` numbers, so always raise them. To switch it off, replace the file with the single line `registration.unregister()`; don't just delete it.

The pictures on the project cards are listed under `looks` in `content.js`. Each needs a `-wide.webp` (1600 × 900) and a `-tall.webp` (780 × 1040), and its link opens the project on that very view (`loud/#start=night-sky`, `drive/#neon-57`).

Anything that opens or closes uses `hidden`. The style sheets ease it in and out, so scripts only set `hidden`.
