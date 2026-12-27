# Learning ML one camp at a time

My portfolio, built as a place you can walk around. **[aminurar57.github.io](https://aminurar57.github.io)**

It's a personal project, made in my own time with public data. It shows what I can do today with data, machine learning and product design, and it's where I put things as I finish them.

## What's here

| | What it does | Try it |
|---|---|---|
| **Film and Series Explorer** | Search about 3,600 films and 1,000 series and see the closest matches as bubbles. Tested on 515 films the tuning never saw | [Open](https://aminurar57.github.io/explorer/) |
| **Loud Colours** | A full-screen music visualizer. It hears any app on your computer, a browser tab, YouTube, the room or your own songs, finds the beat and the notes, matches the mood and draws 42 scenes that play along, from laser shows to a bougainvillea branch at sunset to a whale in the clouds | [Turn it up](https://aminurar57.github.io/loud/) |
| **Loud Miles** | An endless 3D drive with Loud Colours on the car's screen, traffic, tyre physics and an autopilot that explains itself | [Drive](https://aminurar57.github.io/drive/) |
| **The camp** | A playable mountain scene with a hiker, a dog called Grumpy and a motorbike | [Play](https://aminurar57.github.io/#play) |
| **One more turn** | An endless ride. The road writes itself and adjusts to how you ride | [Ride](https://aminurar57.github.io/#ride) |
| **Cosy mode** | A quiet riverside evening with a clock, for a spare screen or for sleep | [Settle in](https://aminurar57.github.io/#cosy) |

## The part I'd point you to first

The explorer answers one question: *if you liked this, what is most like it?* It turns story, people, genre and setting into numbers (TF-IDF), compares them (cosine similarity) and explains each match.

I tested it against real viewers' ratings. People who liked a film also liked its 12 suggestions **1.93 times** as often as random films. Matching on genre alone gets 1.54 times.

It has limits, and they're written down: series are untested, because the ratings data has almost none. The method, full results and known limits are in [explorer/README.md](explorer/README.md).

## How I work

- **Build it, look at it, change it.** The site has been redrawn again and again. Flowers and butterflies went in and came out again.
- **Test before trusting.** Half the test films were kept out of the tuning.
- **Say what doesn't work.** Every project lists its limits.
- **Keep it simple to look after.** All the site's text is in one file, with no build step and nothing to install.

I built this with Claude as my coding partner. I set the direction, chose the data, made the design calls, and decided what stayed and what went.

## Private and safe by design

- **Strict Content Security Policy:** only this site's own scripts, styles and fonts can load. No inline scripts, no outside requests.
- **Everything from `content.js` is escaped** before it reaches the page, and links are restricted to `https:`, `mailto:`, `#` or relative paths.
- **No forms, cookies, analytics or servers,** so there's nothing to leak.
- **One library:** Loud Miles uses [three.js](https://threejs.org) for 3D. A fixed copy lives in this repo, so nothing loads from elsewhere.
- **One exception, by choice:** Loud Colours can load YouTube's own player, only when a visitor asks for a song.
- **Loud Colours and Loud Miles ask before they listen.** The sound only draws the picture. It's never sent anywhere, and nothing is kept unless you press record.
- External links open with `rel="noopener noreferrer"`.


## Using this code

You're welcome to read it, learn from it and link to it. Please don't copy or republish it. The code, artwork, writing and game are © 2026 Aminur, all rights reserved. See [LICENSE](LICENSE). Fonts, film data and three.js (MIT) belong to their own sources, credited there.

Notes for editing the site are in [docs/EDITING.md](docs/EDITING.md).
