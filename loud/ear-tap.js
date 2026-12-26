/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* ear-tap.js: a tap on the sound. It passes each few milliseconds on to ear.js, stamped with the sound's own clock, and changes nothing. */
registerProcessor('ear-tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.a = new Float32Array(256); this.n = 0; this.t = 0; this.to = null; this.port.onmessage = e => { this.to = e.data; }; }
  process(inputs) {
    const c = inputs[0], L = c.length ? c[0].length : 128, k = c.length ? 1 / c.length : 0; if (!this.n) this.t = currentTime;
    for (let i = 0; i < L; i++) { let v = 0; for (let j = 0; j < c.length; j++) v += c[j][i]; this.a[this.n + i] = v * k; }
    this.n += L; if (this.n >= 256) { if (this.to) this.to.postMessage([this.t, this.a]); this.n = 0; } return true;
  }
});
