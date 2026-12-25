/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* moods.js: a mood picks the scenes, colours, speed and punch that suit a kind of song. Change or add one freely.
   scenes and colours are names from scenes.js. every: beats between scenes. fin: 0 clean, 1 dreamy, 2 old tape, 3 pixels, 4 comic, 5 neon lines, 6 old film.
   layer: 0 none, 1 beat rings, 2 confetti, 3 snow, 4 hearts, 5 sound frame. mirror: how often a mirror is used, 0 to 1. */
window.MOODS = (() => {
'use strict';
const list = [
  {name: 'Slow and dreamy', scenes: ['Aurora lake', 'Jellyfish', 'Ribbons', 'Ink', 'Lava lamp', 'Sky lanterns', 'Open sea', 'Fireflies'], colours: ['Aurora', 'Deep sea', 'Moonlight', 'Rose'], speed: 55, punch: 45, glow: 120, trail: 30, split: 30, every: 64, fin: 1, layer: 0, mirror: 0},
  {name: 'Love song', scenes: ['Sky lanterns', 'Heart of flowers', 'Ribbons', 'Lava lamp', 'Flower walk', 'Ink', 'Aurora lake'], colours: ['Rose', 'Camp', 'Sweet shop'], speed: 60, punch: 60, glow: 125, trail: 20, split: 30, every: 64, fin: 1, layer: 4, mirror: 0},
  {name: 'Heartbreak', scenes: ['Rain on glass', 'Ink', 'Jellyfish', 'Aurora lake', 'Snowfall'], colours: ['Wet street', 'Moonlight', 'Deep sea'], speed: 50, punch: 40, glow: 95, trail: 20, split: 20, every: 64, fin: 0, layer: 0, mirror: 0},
  {name: 'Lo-fi', scenes: ['Vinyl', 'Rain on glass', 'Lava lamp', 'Skyline', 'Night drive'], colours: ['Coffee', 'Wet street', 'Camp'], speed: 60, punch: 60, glow: 85, trail: 10, split: 60, every: 64, fin: 2, layer: 0, mirror: 0},
  {name: 'Road trip', scenes: ['Night drive', 'Hyperspace', 'Skyline', 'Wormhole', 'Mountains', 'Sand dunes'], colours: ['Camp', 'Neon', 'Deep sea', 'Embers'], speed: 110, punch: 90, glow: 100, trail: 0, split: 80, every: 32, fin: 0, layer: 0, mirror: .1},
  {name: 'House party', scenes: ['Mirrorball', 'Laser show', 'Speaker', 'Lava lamp', 'Stained glass', 'Fireworks', 'Liquid chrome'], colours: ['Sweet shop', 'Neon', 'Camp', 'All of them'], speed: 110, punch: 110, glow: 110, trail: 0, split: 100, every: 32, fin: 0, layer: 2, mirror: .25},
  {name: 'Baraat', scenes: ['Rangoli', 'Fireworks', 'Stained glass', 'Mirrorball', 'Speaker', 'Sky lanterns'], colours: ['Marigold', 'Embers', 'Camp', 'Sweet shop'], speed: 120, punch: 130, glow: 115, trail: 0, split: 60, every: 16, fin: 0, layer: 2, mirror: .3},
  {name: 'Rave', scenes: ['Laser show', 'Wormhole', 'Crystal cave', 'Hyperspace', 'Liquid chrome', 'Stained glass', 'Julia'], colours: ['Rave', 'Neon', 'All of them'], speed: 150, punch: 140, glow: 125, trail: 20, split: 150, every: 16, fin: 0, layer: 1, mirror: .55},
  {name: 'Hip-hop', scenes: ['Skyline', 'Speaker', 'Liquid chrome', 'Vinyl', 'Laser show'], colours: ['Neon', 'Coffee', 'Embers', 'Wet street'], speed: 85, punch: 140, glow: 95, trail: 0, split: 110, every: 32, fin: 0, layer: 5, mirror: .15},
  {name: 'Rock', scenes: ['Inferno', 'Speaker', 'Black hole', 'Scope', 'Hyperspace', 'Crystal cave'], colours: ['Embers', 'Marigold', 'Moonlight'], speed: 130, punch: 140, glow: 100, trail: 0, split: 130, every: 16, fin: 0, layer: 0, mirror: .15},
  {name: 'Sufi night', scenes: ['Rangoli', 'Sky lanterns', 'Stained glass', 'Ribbons', 'Aurora lake'], colours: ['Marigold', 'Rose', 'Aurora', 'Camp'], speed: 65, punch: 70, glow: 125, trail: 35, split: 20, every: 64, fin: 1, layer: 0, mirror: .2},
  {name: 'Retro games', scenes: ['Arcade', 'Night drive', 'Hyperspace', 'Speaker', 'Scope'], colours: ['Neon', 'Camp', 'Jungle', 'Rave'], speed: 100, punch: 110, glow: 90, trail: 0, split: 90, every: 32, fin: 0, layer: 0, mirror: .1},
  {name: 'Nature walk', scenes: ['Mountains', 'Forest', 'River', 'Birdsong', 'Waterfall', 'Beach', 'Sand dunes'], colours: ['Dawn', 'Pine', 'Lagoon'], speed: 60, punch: 40, glow: 60, trail: 0, split: 10, every: 64, fin: 0, layer: 0, mirror: 0},
  {name: 'Peaceful', scenes: ['Open sea', 'Snowfall', 'Fireflies', 'Aurora lake', 'Beach', 'River', 'Sky lanterns'], colours: ['Dusk', 'Winter', 'Lagoon'], speed: 45, punch: 25, glow: 70, trail: 0, split: 0, every: 64, fin: 0, layer: 0, mirror: 0},
  {name: 'Focus', scenes: ['Ribbons', 'Ink', 'Aurora lake', 'Vinyl', 'Forest', 'Open sea'], colours: ['Moonlight', 'Deep sea', 'Coffee', 'Aurora'], speed: 35, punch: 20, glow: 80, trail: 30, split: 0, every: 64, fin: 0, layer: 0, mirror: 0},
  {name: 'Bougainvillea', scenes: ['Swing by the lake', 'Heart of flowers', 'Flower walk'], colours: ['Bougainvillea'], speed: 70, punch: 80, glow: 100, trail: 0, split: 20, every: 64, fin: 0, layer: 0, mirror: 0}];
/* a rough guess from tempo, how drummy it is, and how bright it is. It's a guess: it can't hear words or feelings. */
function guess(f) {
  if (f.age < 7) return null; const b = f.bpm, d = f.perc;
  if (d < .2) return f.bright < .34 ? 'Heartbreak' : 'Slow and dreamy';
  if (d < .36) return b && b < 95 ? 'Love song' : b > 125 ? 'Road trip' : 'Lo-fi';
  if (d > .82 && b > 85 && b < 125) return 'Baraat';
  if (b >= 134) return f.bright > .47 ? 'Rock' : 'Rave';
  if (b >= 112) return 'House party';
  if (d > .56) return 'Hip-hop';
  return 'Road trip';
}
return {list, guess, find: n => list.findIndex(m => m.name === n)};
})();
