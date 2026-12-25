# Loud Colours

A full-screen music visualizer that runs in the browser. **[Turn it up](https://aminurar57.github.io/loud/)**

## Where the sound comes from

| Source | Works on |
|---|---|
| Three built-in tunes, written in code and played live | Everything recent |
| Your own songs, one or several | Everything recent |
| The microphone, for music in the room | Everything recent, after you allow it |
| A browser tab, without a microphone | Chrome and Edge on a computer |

## How it hears a beat

1. A Fourier transform splits the sound into 256 bands, spaced the way we hear pitch.
2. An automatic volume control keeps a quiet phone and a loud speaker looking alike.
3. A beat is a sudden jump in low sound, compared with the last second or so.
4. For the tempo, the last eight seconds are slid over themselves (autocorrelation). The shift that lines up best is one beat.

On the three built-in tunes, written at 124, 100 and 140 beats a minute, it reads 124.1, 100.0 and 139.6.

## How it draws

Each scene is a small program that runs on the graphics card, once for every pixel. It gets the spectrum, the waveform, the beat and the previous picture. Slower machines draw fewer pixels to stay smooth.

## Limits

- Music without a clear low beat, such as a solo voice or slow strings, moves the colours but confuses the tempo.
- It may settle on half or double the real tempo.
- Phones and Safari can't share a tab's sound, so use the microphone or a song file there.
- The pulse is capped at three a second, and Calm mode softens it. It still moves fast, so please skip it if flashing light affects you.

© 2026 Aminur. All rights reserved. See [LICENSE](../LICENSE).
