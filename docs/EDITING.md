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
| Change the headline | edit `headline`; a `\|` starts a new line on wide screens |
| Change what is said when someone moves the sun | edit `sky` inside `talk` |
| Add an AI fact | add a line to `facts` |
| Add a favourite film or series | add its title to `favourites` (the explorer updates at once) |
| Change the 20 front-page bubbles | edit `bubbles`, then run `explorer/model/5_preview.py` |
| Change the playlist on the radio | edit `recap` |
| Offer a playlist in Loud Colours | add `{ name, url }` to `loudPlaylists` (public or unlisted) |
| Change what a mood looks like | edit `loud/moods.js` |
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

**Controls:** `A` `D` or arrows walk (hold to run), `W` jump, `F` throw a stick, `E` use whatever is nearby. On the bike: `S` wheelie (or burnout when still), `W` jump, `W` again in the air for a backflip, `S` in the air for a front flip. On a phone there's a thumb pad. Drag the sun (or the moon) to change the time of day, click it to swap day and night, or focus it and use the arrow keys. Twelve missions, nine hidden gems, a start-lights reaction game, three radio stations and a few cheat codes. Progress stays in the visitor's own browser.

**Full screen:** the button by Missions offers "Just play", "Endless ride" and "Cosy mode", a quiet camp by the river for a spare monitor or for falling asleep: a big clock and date, five settings with their own sounds (campfire, rain, river, snow, forest), and a sleep mode with a sound timer. The light follows the real time of day. It keeps the screen awake while it is open. Direct links: `/#play`, `/#cosy`, `/#cosy-rain` (or `river`, `snow`, `forest`) and `/#sleep`. The code is in `assets/cosy.js`, and every sound is made in the browser.

**Endless ride:** `/#ride`, or the full-screen button. A road that writes itself as you go: `assets/ride.js` picks each stretch from a dozen patterns and adjusts to how well you ride. The story, the tea stalls and the small talk are in `content.js` under `ride`.

**Loud Miles:** `/drive/`. A link like `/drive/#coast-1234` opens that place and that road. Its files are listed in `drive/README.md`.

## The mountain and the light

The valley behind the front page is painted by `assets/valley.js`, with no picture files. A background worker grows the land from noise and wears it down with simulated rain, it is drawn once in 3D, and then only the light changes. The colours for each hour are the rows of `DAY` in that file.

- The four camps on the peak are the four stages of `roadmap`, and the lit one is where today falls. With more or fewer than four stages the camps are hidden.
- Computers without a graphics card, and visitors who ask for less motion, get a still painting. Browsers without WebGL 2 get flat hills. The camp is the same in all of them.

## Files

```
index.html        page shell and meta tags (for LinkedIn and Google previews)
content.js        ← ALL your content. Edit this.
assets/app.js     renders the page and runs the mountain scene
assets/valley.js  the mountains, lake, sky and light behind the front page
assets/theme.js   day / night, remembered per visitor
assets/engine.js  the motorbike's sound, made in the browser (no audio files)
assets/cosy.js    Cosy mode
assets/ride.js    the endless ride
assets/party.js   the surprise after all 12 missions (preview it at /#bravo)
assets/preview.js the bubble preview in the projects section
explorer/         the film and series explorer: page, data and Python model
loud/             the music visualizer: sound.js listens, scenes.js draws, moods.js matches songs to looks, words.js does the lettering, youtube.js is the player, loud.js runs the page, grumpy.js is the dog, thumbs.jpg holds the gallery pictures in the same order as scenes.js
drive/            Loud Miles, the endless drive. It borrows sound.js, scenes.js, moods.js and words.js from loud/, so after changing those, open /drive/ and check the car's screen
assets/site.css   design
assets/fonts/     National Park, Hanken Grotesk and DM Mono, self-hosted (SIL Open Font License, see OFL.txt)
favicon.svg       tab icon
og.jpg            link preview image (1200×630)
404.html          "page not found" page
.nojekyll         tells GitHub Pages to serve the files as they are
```
