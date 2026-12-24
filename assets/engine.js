/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* engine.js: a single-cylinder motorbike, made from scratch. No audio file.
   A big single "thumps" because you can hear each time it fires, so this plays every firing separately.
   The rhythm follows the revs while the note of the exhaust pipe stays put, which is what a real one does. */
window.makeEngine = (ac, out) => {
  'use strict';
  const rate = ac.sampleRate, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
  const shot = (len, fn) => { const b = ac.createBuffer(1, Math.ceil(rate * len), rate), d = b.getChannelData(0); fn(d); const e = Math.min(d.length, Math.round(rate * .012)); for (let i = 0; i < e; i++) d[d.length - 1 - i] *= i / e; return b; };
  // one firing: a pressure wave ringing in the pipe, plus a puff of gas
  const thumps = Array.from({length: 7}, () => { const k = rnd(.99, 1.01), parts = [[58, .95, 16], [87, .7, 19], [131, .62, 25], [196, .5, 33], [304, .3, 44], [452, .16, 62], [690, .08, 85]].map(([f, a, d]) => [f * k * rnd(.996, 1.004) * 6.28319, a * rnd(.92, 1.08), d]);
    return shot(.3, d => { let n = 0, n2 = 0; for (let i = 0; i < d.length; i++) { const t = i / rate, at = Math.min(1, t / .0022); let s = 0; for (const [w, a, q] of parts) s += Math.sin(w * t * (1 + .1 * Math.exp(-t * 60))) * a * Math.exp(-q * t); n += ((Math.random() * 2 - 1) - n) * .16; n2 += (n - n2) * .3; d[i] = at * (s * .42 + n * .75 * Math.exp(-t * 70) + n2 * .7 * Math.exp(-t * 24)); } }); });
  const ticks = Array.from({length: 4}, () => { const f = rnd(1900, 2700) * 6.28319; return shot(.03, d => { for (let i = 0; i < d.length; i++) { const t = i / rate; d[i] = (Math.sin(f * t) * .5 + (Math.random() - .5)) * Math.exp(-t * 230); } }); });
  // getting going: key click, fuel pump, then the starter motor heaving the piston over, faster each time
  const start = shot(1.3, d => { let n = 0, ph = 0, ph2 = 0; for (let i = 0; i < d.length; i++) { const t = i / rate; let s = 0; n += ((Math.random() * 2 - 1) - n) * .3;
      for (const [c, a] of [[.01, .5], [.045, .8], [.44, .9]]) if (t > c) s += (Math.sin(6.28319 * 1500 * (t - c)) * .5 + n) * a * Math.exp(-(t - c) * 190) + Math.sin(6.28319 * 120 * (t - c)) * a * .7 * Math.exp(-(t - c) * 45);
      if (t > .07 && t < .42) { const u = (t - .07) / .35; s += (Math.sin(6.28319 * (330 * t + 60 * t * t)) * .1 + Math.sin(6.28319 * 662 * t) * .05 + n * .06) * Math.min(1, u * 9, (1 - u) * 9); }
      if (t > .46) { const u = t - .46, hz = 5.2 + u * 3.4; ph += hz / rate; const c = ph % 1, squeeze = Math.pow(Math.sin(Math.PI * c), 2), spin = 1.18 - .42 * squeeze + u * .25; ph2 += 118 * spin / rate; const w = Math.min(1, u * 14, (1.3 - t) * 12);
        s += w * ((((ph2 % 1) * 2 - 1) * .2 + Math.sin(6.28319 * ph2 * 6.02) * .1 + Math.sin(6.28319 * ph2 * 9.1) * .05 + n * .2) * (.62 + .5 * squeeze) + Math.sin(6.28319 * 64 * t) * .5 * Math.exp(-c * 7)); }
      d[i] = s; } });

  // thump -> pipe tone -> warmth -> open air
  const bus = ac.createGain(), tone = ac.createBiquadFilter(), body = ac.createBiquadFilter(), cut = ac.createBiquadFilter(), warm = ac.createWaveShaper(), gain = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(), echo = ac.createDelay(.5), wet = ac.createGain(), soft = ac.createBiquadFilter();
  tone.type = 'lowpass'; tone.frequency.value = 900; tone.Q.value = .8; body.type = 'peaking'; body.frequency.value = 170; body.Q.value = .9; body.gain.value = 4; cut.type = 'highpass'; cut.frequency.value = 42;
  const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; c[i] = Math.tanh(x * 1.9 + .12) - Math.tanh(.12); } warm.curve = c; warm.oversample = '2x';
  echo.delayTime.value = .145; wet.gain.value = .13; soft.type = 'lowpass'; soft.frequency.value = 800; gain.gain.value = 0;
  bus.connect(body).connect(warm).connect(tone).connect(cut).connect(gain); gain.connect(pan); gain.connect(soft).connect(echo).connect(wet).connect(pan); pan.connect(out);

  // intake growl: a tone locked to the firing rate, so you hear the revs climb
  const mid = ac.createBiquadFilter(), growl = ac.createOscillator(), growlG = ac.createGain(), im = [0, .5, .9, .55, 1, .5, .72, .34, .5, .22, .3, .14, .2, .1, .12, .06, .08];
  mid.type = 'peaking'; mid.frequency.value = 400; mid.Q.value = .7; mid.gain.value = 6; tone.disconnect(); tone.connect(mid).connect(cut);
  growl.setPeriodicWave(ac.createPeriodicWave(new Float32Array(im.length), new Float32Array(im))); growl.frequency.value = 16; growlG.gain.value = 0; growl.connect(growlG).connect(body); growl.start();
  const GEARS = [0, 120, 215, 315, 415], IDLE = 980;
  let on = false, dying = 0, rpm = 0, v = 0, gear = 0, load = 0, next = 0, born = 0, shiftT = 0, was = 0, tNow = 0, pops = 0, last = -1, input = {speed: 0, air: false, pos: 0};
  const play = (buf, t, g, r = 1) => { const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = buf; s.playbackRate.value = r; a.gain.value = g; s.connect(a).connect(bus); s.start(t); };

  // moves the engine on by dt seconds: the bike's speed picks a gear, and the gear sets the revs
  function drive(dt, t) {
    const age = t - born; if (age < 1.2) { rpm = 0; return; } if (rpm < 1) rpm = 850; const blip = age < 2.75 && input.speed < 10 && !input.air;
    v += (input.speed - v) * (1 - Math.exp(-dt * (input.speed > v ? .95 : 1.9)));
    shiftT -= dt; if (shiftT <= 0) { if (gear < 4 && v > GEARS[gear + 1] - 6 && input.speed > v) { gear++; shiftT = .24; } else if (gear > 0 && v < GEARS[gear] - 38) { gear--; shiftT = .1; } }
    const lo = GEARS[gear], hi = GEARS[gear + 1] || 500; let want = v < 14 ? IDLE : 1750 + 2500 * clamp((v - lo * .72) / (hi - lo * .72), 0, 1.05), pull = input.speed > v + 8 ? 1 : v > 14 ? .42 : 0;
    if (shiftT > .1) { want *= .74; pull = 0; } if (input.air) { want = 4700; pull = .8; } if (blip) { const a = age - 1.2; want = a < .22 ? 2100 : a < .42 ? 1100 : a < .68 ? 3600 : a < .92 ? 1500 : a < 1.24 ? 4700 : IDLE; pull = (a > .42 && a < .68) || (a > .92 && a < 1.24) ? 1 : a < .22 ? .6 : 0; } if (dying) { want = 0; pull = 0; }
    rpm += (want - rpm) * (1 - Math.exp(-dt * (dying ? 3.4 : want > rpm ? 8 : 5))); load += (pull - load) * (1 - Math.exp(-dt * 9));
    if (was > .55 && load < .3 && rpm > 2300) pops = 3; was = load;
  }
  function pump(until) {
    if (!on) return;
    while (next < until) {
      if (rpm < 1) { drive(.02, next); if (rpm < 1) { next += .02; tNow = next; continue; } }
      const gap = 120 / Math.max(rpm, 330) * (1 + rnd(-1, 1) * (rpm < 1300 ? .045 : .004));   // a four-stroke fires every second turn
      let i; do i = Math.floor(Math.random() * thumps.length); while (i === last); last = i;
      const hard = .5 + .5 * load, g = (rpm < 1300 ? .82 : .66 + .12 * hard) * rnd(.9, 1.06) * (dying ? clamp(rpm / 700, .25, 1) : 1);
      play(thumps[i], next, g, 1 + clamp(rpm - 1000, 0, 4000) / 4000 * .16); play(ticks[i % 4], next + gap * .48, .05 + .03 * hard); if (rpm < 1700) play(ticks[(i + 1) % 4], next + gap * .74, .03);
      if (pops > 0 && Math.random() < .3) { play(thumps[(i + 2) % 7], next + gap * rnd(.3, .6), .55, 1.7); pops--; }
      growl.frequency.setTargetAtTime(1 / gap, next, .03); growlG.gain.setTargetAtTime(dying ? 0 : clamp((rpm - 1200) / 1500, 0, 1) * (.13 + .24 * load), next, .04);
      tone.frequency.setTargetAtTime(620 + rpm * .28 + load * 900, next, .05);
      if (dying && rpm < 420) { on = false; dying = 0; gain.gain.setTargetAtTime(0, next + .25, .12); growlG.gain.setTargetAtTime(0, next, .05); return; }
      next += gap; drive(gap, next); tNow = next;
    }
  }
  return {
    start(t = ac.currentTime) { on = true; dying = 0; rpm = v = gear = load = pops = was = shiftT = 0; born = t + .05; next = born; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(.3, t); play(start, born, .8); play(thumps[0], born + 1.12, .5, .9); },
    stop() { if (on) dying = 1; },
    set(speed, air, pos) { input.speed = speed; input.air = air; if (pan.pan) pan.pan.setTargetAtTime(clamp(pos, -1, 1) * .55, ac.currentTime, .06); },
    pump, get on() { return on; }, get rpm() { return Math.round(rpm); }, get gear() { return gear + 1; }
  };
};
