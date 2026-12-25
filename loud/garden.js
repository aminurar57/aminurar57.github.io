/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* garden.js: the Bougainvillea theme. A branch over still water, with one soft branch behind it and a few blossoms by the lens.
   The branch was modelled and lit in 3D (see docs/EDITING.md). Two pictures hold every flower: one lit by the sky, one lit by a low sun behind it. A third holds the clouds.
   Mixing the two, each in its own colour, lets the same flowers live through sunrise, day, sunset and moonlight.
   The music only touches things lightly: the glow round the sun breathes with the bass, the water glints with the high notes,
   each note of the tune warms a few petals and leaves one small ring on the water, the branch nods with the beat, and now and then a petal lets go on the first beat of a bar. */
window.GARDEN = (() => {
'use strict';
const HZ = -.42, base = document.currentScript ? document.currentScript.src : location.href, mixN = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);
/* an hour of the day (0 to 24); -1 lets the day pass slowly */
const TIMES = [['Sunset', 17.35], ['Sunrise', 6.65], ['Day', 11], ['Moonlight', 22.4], ['A slow day', -1]];
/* cloud, mist, rain, snow, wind */
const WEATHER = [['Clear', [.2, 0, 0, 0, .25]], ['Clouds', [.85, .05, 0, 0, .3]], ['Mist', [.25, 1, 0, 0, .1]], ['Rain', [.75, .4, 1, 0, .35]], ['Snow', [.55, .45, 0, 1, .2]], ['Breeze', [.4, 0, 0, 0, 1]]];
/* hour, then the sky from the horizon up in five steps, the sun, its glow, and last the light of the sky and of the sun on the flowers */
const KEYS = [
  [0, '#56648e', '#3f4d7c', '#2b3766', '#1b2550', '#101735', '#dfe6ff', '#7f97d2', [.10, .12, .22], [.34, .42, .66]],
  [4.4, '#5f658f', '#46507e', '#303a69', '#1e2853', '#121a3a', '#dfe6ff', '#7f97d2', [.11, .13, .23], [.30, .36, .58]],
  [5.5, '#e6a698', '#a87f9c', '#6d6a99', '#435081', '#263361', '#ffd9b0', '#ff9a78', [.22, .22, .34], [.40, .28, .32]],
  [6.65, '#ffe3c8', '#fac6b0', '#e0aeb9', '#a9add3', '#6c97cc', '#fff0c8', '#ffba80', [.38, .37, .47], [1.12, .80, .60]],
  [8.6, '#f6efdf', '#dfe3e2', '#b9d3e2', '#8bb8d8', '#6199c6', '#fffbea', '#ffeccb', [.62, .64, .70], [1.0, .90, .74]],
  [15, '#eef1ea', '#d3e4e8', '#abcfe2', '#7fb3d5', '#5794c3', '#fffdf2', '#fff3da', [.66, .69, .75], [.98, .91, .78]],
  [16.4, '#ffe0b4', '#f8c39f', '#d3a5a8', '#9690b0', '#5f739f', '#fff0c4', '#ffb878', [.40, .37, .45], [1.18, .84, .60]],
  [17.35, '#ffc08f', '#ee9a80', '#bb7c93', '#75698f', '#434a74', '#ffe2a8', '#ff9a5a', [.255, .23, .357], [1.15, .736, .53]],
  [18.3, '#f39a78', '#c57482', '#875f8c', '#4d4c7d', '#2a315d', '#ffb27a', '#ff7d5c', [.19, .175, .30], [.62, .34, .34]],
  [19.4, '#8d7396', '#665c8c', '#434877', '#28315f', '#161e42', '#dfe6ff', '#8f8fc8', [.13, .135, .24], [.28, .30, .48]],
  [20.8, '#56648e', '#3f4d7c', '#2b3766', '#1b2550', '#101735', '#dfe6ff', '#7f97d2', [.10, .12, .22], [.34, .42, .66]],
  [24, '#56648e', '#3f4d7c', '#2b3766', '#1b2550', '#101735', '#dfe6ff', '#7f97d2', [.10, .12, .22], [.34, .42, .66]]].map(k => k.map(v => typeof v === 'string' ? [1, 3, 5].map(i => (parseInt(v.slice(i, i + 2), 16) / 255) ** 2.2) : v));
const mix3 = (a, b, t) => a.map((v, i) => mixN(v, b[i], t));
function skyAt(h) { let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= h) i++; const a = KEYS[i], b = KEYS[i + 1], t = ease(clamp((h - a[0]) / (b[0] - a[0]))); return a.map((v, j) => Array.isArray(v) ? mix3(v, b[j], t) : v); }

/* ---------- what changes from moment to moment ---------- */
const N = 7, ASP = 1856 / 2560, st = {px: 0, py: 0, tx: 0, ty: 0, hour: 17.35, w: [...WEATHER[0][1]], breath: .3, glint: .3, nod: 0, nodV: 0, light: 0, sway: 0, drift: 0, t: 0, last: 9, shown: 0, petals: Array.from({length: N}, () => null)};
/* where petals can fall from: places on the picture, from its left and its top */
const FROM = [[.36, .80], [.40, .88], [.33, .63], [.47, .50], [.53, .37], [.63, .27], [.73, .20], [.83, .32], [.80, .66]];
/* the picture leans a little towards the pointer, near things more than far ones */
addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { st.tx = e.clientX / innerWidth * 2 - 1; st.ty = 1 - e.clientY / innerHeight * 2; } }, {passive: true});
function fall(f, x, y) { const i = st.petals.findIndex(p => !p); if (i < 0) return; const z = .7 + Math.random() * .4; st.petals[i] = {f, x: x ?? null, y: y ?? 0, z, a: Math.random() * 6.3, s: Math.random() * 9, fr: Math.random() * 8, v: 0, age: 0, land: HZ - .1 - .5 * (z - .6) - .12 * Math.random(), wet: 0}; st.last = 0; }
/* touch the flowers and a petal or two let go. Touch the water and it answers with a ring (that part is in the shader). */
function touch(x, y) { if (y < HZ) return; const b = st.box, fx = b ? (x - b[0] + b[2]) / b[2] : -1, fy = b ? (b[1] - y) / b[3] : -1; st.nodV += .9; if (FROM.some(f => Math.hypot(f[0] - fx, f[1] - fy) < .16)) { fall(null, x, y); setTimeout(() => fall(null, x + .06, y + .04), 260); } }
function step(dt, S, o) {
  const calm = !!o.calm; st.t += dt; const T = TIMES[o.time] || TIMES[0], W = (WEATHER[o.weather] || WEATHER[0])[1];
  if (T[1] < 0) { const h = st.hour; st.hour = (h + dt * ((h > 5.6 && h < 7.6) || (h > 16.2 && h < 18.6) ? .022 : .075)) % 24; } else { let e = T[1] - st.hour; e -= Math.round(e / 24) * 24; const v = e * (1 - Math.exp(-dt * .9)); st.hour = (st.hour + Math.max(-dt * 3.2, Math.min(dt * 3.2, v)) + 24) % 24; }
  for (let i = 0; i < 5; i++) st.w[i] += (W[i] - st.w[i]) * (1 - Math.exp(-dt * .6));
  const wind = st.w[4], soft = calm ? .4 : 1, ease1 = (k, v, r) => { st[k] += (v - st[k]) * (1 - Math.exp(-dt * r)); }; ease1('breath', S.quiet ? .15 : Math.min(1, S.bass), 2.2); ease1('glint', S.quiet ? .1 : Math.min(1, S.high * .8 + S.hat * .4), 5); ease1('light', S.kick * soft, S.kick * soft > st.light ? 14 : 2.6);
  if (S.hit) st.nodV += .5 * soft * (S.down ? 1 : .45); st.nodV += (-st.nod * 9 - st.nodV * 2.6) * dt; st.nod += st.nodV * dt;   // the branch is a slow spring, and each beat gives it a small push
  { const calm2 = 1 - Math.exp(-dt * 1.1); st.px += (st.tx - st.px) * calm2; st.py += (st.ty - st.py) * calm2; } st.sway += dt * (.55 + .9 * wind); st.drift += dt * (.006 + .02 * wind); st.last += dt; if (ready) st.shown = Math.min(1, st.shown + dt * .8);
  // petals: never more than a few in the air, and one at a time
  if (st.shown > .9 && st.last > (wind > .6 ? 1.6 : 3.4) && (S.hit && (S.down || !S.locked) || st.last > 9)) fall(FROM[Math.random() * FROM.length | 0]);
  st.petals.forEach((p, i) => { if (!p) return; p.age += dt; if (p.x === null) { const b = st.box || [1.83, 1.1, 2.3, 1.67]; p.x = b[0] - b[2] + p.f[0] * b[2]; p.y = b[1] - p.f[1] * b[3]; } if (!p.wet) { p.v += (.17 - p.v) * Math.min(1, dt * 1.5); const q = p.age * 1.5 + p.s; p.y -= dt * p.v * (.75 + .45 * Math.sin(q * 1.3)) * p.z * 1.2; p.x += dt * (Math.cos(q) * .13 - .03 - .20 * wind); p.fr = (p.fr + dt * (1.1 + Math.sin(q) * .7)) % 8; p.a += dt * Math.cos(q) * .8; if (p.y < p.land) p.wet = .001; } else { p.wet += dt; p.x -= dt * .010; if (p.wet > 11) st.petals[i] = null; } if (p.x < -3) st.petals[i] = null; });
}

/* ---------- pictures ---------- */
const kept = new WeakMap(), pics = []; let ready = false, asked = false;
function load() { if (asked) return; asked = true; let n = 0; ['sky', 'sun', 'clouds'].forEach((k, i) => { const m = new Image(); m.decoding = 'async'; m.onload = () => { pics[i] = m; if (++n === 3) ready = true; }; m.src = new URL(`bougainvillea-${k}.webp?2`, base).href; }); }
function textures(gl) {
  let k = kept.get(gl); if (!k) { k = {t: [0, 1, 2].map(() => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return t; }), full: false}; kept.set(gl, k); }
  if (!k.full && ready) { k.t.forEach((t, i) => { gl.activeTexture(gl.TEXTURE6 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, pics[i]); gl.generateMipmap(gl.TEXTURE_2D); for (const [n, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, i > 1 ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, n, v); }); k.full = true; }
  return k.t;
}
/* hands the hour, the weather and the music to the scene */
function dress(gl, u) {
  if (!u.Sk) return false; load(); textures(gl).forEach((x, i) => { gl.activeTexture(gl.TEXTURE6 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); gl.uniform1i(u.Ga, 6); gl.uniform1i(u.Gb, 7); gl.uniform1i(u.Gc, 8);
  const vw = [gl.canvas.width, gl.canvas.height], m = Math.min(vw[0], vw[1]), Lx = vw[0] / m, Ly = vw[1] / m, tall = clamp((Ly - 1) * 1.1), bw = mixN(Math.min(2.34, Lx * 1.42), 2.06, tall), bh = bw * ASP, top = mixN(1.12, Ly - .04, tall), live = gl.canvas.isConnected; st.box = [Lx + .06, top, bw, bh];
  const s = skyAt(st.hour), h = st.hour, [cl, mi, ra, sn, wi] = st.w, grey = clamp(cl * .55 - .1 + ra * .3), el = Math.sin(Math.PI * (h - 6) / 12), sx = mixN(-.62, -.3, tall), md = (((h - 18.9) + 24) % 24) / 10.4, moonUp = md < 1 ? Math.sin(Math.PI * md) : -.3, sun = [sx, HZ + 1.83 * el + 2.2 * tall * Math.max(0, el) ** 3], moon = [sx + .1, HZ + .78 * moonUp], day = clamp((el + .16) * 6), night = clamp((Math.abs(h - 12) - 6.6) / 1.5);
  const dull = (v, a) => { const l = v[0] * .3 + v[1] * .58 + v[2] * .12; return v.map((x, i) => mixN(x, l * [1, .985, 1.03][i], a)); }, dim = 1 - .28 * ra - .1 * cl; const sky = s.slice(1, 6).map(v => dull(v, grey * .6).map(x => x * dim)), onSky = dull(s[8], grey * .5).map(v => v * (1 + .25 * grey)), onSun = s[9].map(v => v * (1 - .62 * clamp(cl * .7 - .1 + ra * .35 + mi * .25)));
  gl.uniform3fv(u.Sk, [...sky.flat(), ...s[6], ...s[7], ...onSky, ...onSun]); const f = (n, ...a) => { if (u[n]) gl[`uniform${a.length}f`](u[n], ...a); };
  f('Wa', cl, mi, ra, sn); f('Su', ...sun, ...moon); f('Da', night, st.breath, st.glint, st.light); f('Mo', st.sway % 6283, st.drift % 1000, st.nod, wi); f('Bx', ...st.box); f('Dy', day, st.shown); f('Pa', live ? st.px : 0, live ? st.py : 0, mixN(-.60, -.30, tall), tall);
  if (u.Pt) { const a = [], b = []; for (const p of st.petals) { if (p && p.x !== null) { const fade = p.wet ? clamp((11 - p.wet) / 4) : clamp(p.age * 2); a.push(p.x, p.wet ? p.land : p.y, p.wet ? 7 : p.fr, .185 * p.z); b.push(p.a, fade, p.wet, 0); } else { a.push(0, 0, 0, 0); b.push(0, 0, 0, 0); } } gl.uniform4fv(u.Pt, a); gl.uniform4fv(u.Pq, b); }
  return true;
}

/* ---------- the scene ---------- */
const scenes = [['Bougainvillea', `
uniform vec4 Wa,Su,Da,Mo,Bx,Pt[${N}],Pq[${N}];uniform vec2 Dy;uniform vec4 Pa;uniform vec3 Sk[9];uniform sampler2D Ga,Gb,Gc;
/* Wa cloud mist rain snow   Su sun, moon   Da night breath glint light   Mo sway drift nod wind   Bx where the branch hangs   Dy day, faded in   Pa leaning x y, where the branch is mirrored, how tall the screen is   Sk sky x5, sun, glow, sky's light, sun's light */
const float HZ=${HZ};
/* undo the last step's own colouring, so what is painted here is what is seen */
vec3 seen(vec3 c,vec2 p){float g=dot(c,vec3(.3,.58,.12));c=max(mix(vec3(g),c,1.05),0.);c=mix(c,.62+.38*(1.-exp(-(c-.62)/.38)),step(.62,c));c=min(pow(c,vec3(1./2.2)),.975);c=-log(1.-c)/1.28;float l=dot(c,vec3(.3,.58,.12));return max(mix(vec3(l),c,.70),0.);}
vec3 air(float y){float t=(y-HZ)/1.42;vec3 c=mix(Sk[0],Sk[1],smoothstep(0.,.26,t));c=mix(c,Sk[2],smoothstep(.14,.55,t));c=mix(c,Sk[3],smoothstep(.40,.92,t));return mix(c,Sk[4],smoothstep(.75,1.4,t));}
vec3 haze(){return mix(Sk[0],Sk[1],.42);}
/* the clouds were made in three dimensions and lit from behind by a low sun. Red is how solid they are, green the sunlight in them, blue the light of the sky */
vec3 cloud(vec2 q,float soft){float x=(q.x+Mo.y*2.2)/5.2+.5,y=clamp(1.-pow(max((q.y-HZ)/2.7,1e-5),.625),.002,.997)*.5;vec3 a=textureLod(Gc,vec2(x,y),soft).rgb,b=textureLod(Gc,vec2(x,y+.5),soft).rgb;float w=smoothstep(.25,.85,Wa.x);vec3 k=mix(a*vec3(.92,1.,1.),b,w);k*=Dy.y;return vec3(k.r,k.g*k.g*4.,k.b*k.b*.8);}
/* hills far across the water, each row paler than the one in front */
float ridge(float x,float k,int n){float h=0.,a=.5;x=x*(.8+.5*k)+k*17.3;for(int i=0;i<n;i++){h+=a*(1.-abs(2.*ns(vec2(x,k*9.1))-1.));x=x*2.07+3.1;a*=.47;}return h;}
void hills(inout vec3 c,vec2 q,float disc){float y=q.y-HZ;if(y>.21)return;int n=disc>.5?5:2;vec3 far=mix(Sk[0],Sk[1],.55);for(int i=0;i<3;i++){float k=float(2-i),x=q.x-Pa.x*(.006+.004*float(i));float m=smoothstep(-.15,1.5,x+.25*k)*(.55+.45*k)+smoothstep(.55,2.1,-x-.1*k)*(.75-.2*k);if(m<.02)continue;float h=(ridge(x,k,n)*.30-.085)*m*(.62+.2*k);float e=disc>.5?1.6/min(R.x,R.y):.016;
 vec3 back=mix(c,far,.35);vec3 g=mix(mix(Sk[3],Sk[4],.45)*.60,back*vec3(.86,.88,.95),.30+.20*k);g=mix(g,mix(back,far,.5),exp(-max(y,0.)*22.)*(.50+.12*k));g+=Sk[6]*.10*exp(-abs(q.x-Su.x)*1.6)*Dy.x;c=mix(c,g,smoothstep(e,-e,y-h)*step(.004,h)*(1.-.85*Wa.y));}}
/* the sky with its clouds. The sun's glow is part of the air, so it also shows on the water */
vec3 heaven(vec2 q,float disc){float y=q.y-HZ;vec3 c=air(q.y);float d=length(q-Su.xy),m=length(q-Su.zw),br=.86+.34*Da.y,dim=1.-.62*smoothstep(.3,1.,Wa.x)-.2*Wa.y;vec3 k=cloud(q,disc>.5?max(log2(790./min(R.x,R.y)),0.):4.3);
 if(Da.x>.01&&disc>.5){vec2 g=q*46.,i=floor(g);vec2 o=fract(g)-.5-(h22(i)-.5)*.7;float h=h2(i+3.);c+=vec3(.75,.82,1.)*step(.955,h)*smoothstep(.10,.0,length(o))*(.25+.9*(h-.955)*22.)*(.75+.25*sin(T*.9+h*400.))*Da.x*smoothstep(.08,.7,y)*(1.-Wa.y)*.5;}
 c+=Sk[6]*(.80*exp(-d*9.)+.40*exp(-d*3.2)+.17*exp(-d*1.0))*br*Dy.x*max(dim,.25);c+=vec3(.42,.52,.80)*(.30*exp(-m*6.)+.14*exp(-m*3.)+.06*exp(-m*1.2))*br*Da.x*max(dim,.25);
 if(disc>.5){float soft=mix(.007,.05,Wa.y),r=.112;float in_=clamp(1.-d*d/(r*r),0.,1.);float low=smoothstep(.34,.0,q.y-HZ);vec3 sun=mix(Sk[5]*vec3(1.6,.95,.62),Sk[5]*vec3(2.7,2.5,2.45),pow(in_,.55)*(1.-.45*low))*mix(1.,.45,Wa.y);c=mix(c,max(sun,c),smoothstep(r+soft,r-soft,d)*Dy.x);
  float mr=.092,mi=clamp(1.-m*m/(mr*mr),0.,1.);vec2 mq=(q-Su.zw)*20.;c=mix(c,vec3(.95,.96,1.)*(.58+.30*pow(mi,.35)+.26*(fbm(mq*.55+7.)-.45)),smoothstep(mr+soft*.35,mr-soft*.35,m)*Da.x*(1.-.35*Wa.y));}
 vec3 sl=mix(mix(Sk[6],Sk[0],.5)*.66*max(1.-.45*Wa.z,.3)*(1.-.35*Wa.x*Wa.x),vec3(.30,.38,.62)*.34,Da.x),am=mix(Sk[3],Sk[2],.30)*mix(.86,.72,Wa.x);
 c=c*(1.-k.r)+k.g*sl*(1.+.18*Da.y)*(1.+.9*exp(-d*2.6)*Dy.x)+k.b*am;hills(c,q,disc);return c;}
/* noise that also knows its own slope */
vec2 slope(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);float a=h2(i),b=h2(i+vec2(1,0)),c=h2(i+vec2(0,1)),d=h2(i+1.);return du*vec2(b-a+(a-b-c+d)*u.y,c-a+(a-b-c+d)*u.x);}
/* the water: small waves at their true distance. Each one mirrors the piece of sky it leans towards; waves too small to see blur the sun's path instead */
void branch(inout vec3 c,vec2 p,float lod,float dim);
vec3 sea(vec2 p){float dd=HZ-p.y,D0=dd*.62+.0015,D=dd/(1.+1.1*dd*clamp(R.y/min(R.x,R.y)-1.,0.,1.))*.62+.0015,z=.34/D0,X=p.x*.62*z,dz=z*z/.34*1.24/min(R.x,R.y);vec2 w=vec2(0);float rest=.00035+.0006*Mo.w;float f=1.1,a=.0110*(1.+.7*Mo.w);vec2 q=vec2(X,z);mat2 tw=rot(.55);
 for(int i=0;i<6;i++){float k=float(i),far=exp(-pow(f*dz*1.1,2.));vec2 s=slope(q*vec2(f*.55,f)+vec2(.23,.41)*T*(.55+.28*k)+k*17.);w+=s*a*far;rest+=a*a*.30*(1.-far);q=tw*q;f*=2.05;a*=1.06;}
 for(int i=0;i<${N};i++){if(Pq[i].z>0.){vec2 o=(p-Pt[i].xy)*vec2(1.,3.1);float r=length(o)+1e-4,t=Pq[i].z,u=(r-t*.085)*22.;w+=o/r*cos((r-t*.085)*95.)*exp(-u*u)*exp(-t*.75)*.10;}}
 for(int i=0;i<4;i++){float t=Nt[i].y;if(t>3.||t<=0.)continue;vec2 o=(p-vec2(mix(-.75,.85,Nt[i].x),HZ-.13-.20*Nt[i].w))*vec2(1.,3.4);float r=length(o)+1e-4,u=(r-t*.075)*26.;w+=o/r*cos((r-t*.075)*105.)*exp(-u*u)*exp(-t*1.1)*smoothstep(0.,.15,t)*.055*Nt[i].z*Bt.z;}
 if(Tp.w>0.&&Tp.z<5.&&Tp.y<HZ){vec2 o=(p-Tp.xy)*vec2(1.,3.4);float t=Tp.z,r=length(o)+1e-4,u=(r-t*.13)*15.;w+=o/r*cos((r-t*.13)*80.)*exp(-u*u)*exp(-t*.8)*.13;}
 if(Wa.z>.02){float ly=22.*log(HZ-p.y+.055),zz=1./(HZ-p.y+.09);for(int l=0;l<2;l++){float k=float(l);vec2 g=vec2(p.x*(1.6+.55*zz)*(3.+2.*k),ly*(.75+.4*k));vec2 i=floor(g);float t0=T*.9+h2(i+k*9.),t=fract(t0);vec2 o=fract(g)-.5-(h22(i+floor(t0))-.5)*.4;float r=length(o)+1e-4;w+=o/r*smoothstep(.08,.0,abs(r-t*.4))*(1.-t)*.09*Wa.z;}rest+=.0008*Wa.z;}
 /* close by, look at the sky a little more softly, so ripples read as light and not as lines */
 float e=D+1.7*w.y;e=sqrt(e*e+.0009);vec3 c=heaven(vec2(p.x+w.x*.7,HZ+e/.62+.012),0.);float F=.03+.97*pow(1.-clamp(D+w.y*.8,0.,1.),4.2);vec3 deep=mix(Sk[3],Sk[4],.4)*.42+Sk[1]*.05;c=mix(deep,c,F*.94);{vec2 m=vec2(p.x+w.x*1.5,2.*Pa.z-p.y+w.y*2.4);vec3 b=c;branch(b,m,3.1,.80);c=mix(c,b,.62*smoothstep(HZ,HZ-.30,p.y)*(1.-.5*Wa.z)*(1.-.6*Wa.y));}
 /* the path of light */
 vec2 L=Dy.x>Da.x?Su.xy:Su.zw;float E=(L.y-HZ)*mix(.62,.40,Da.x),up=smoothstep(-.06,.03,E);vec2 n=vec2((L.x-p.x)*.62/(D+max(E,.02)),(E-D)*.5);vec2 dv=w-n*vec2(.55,1.);float v=rest+.0016;float g=exp(-dv.x*dv.x/(v*9.)-dv.y*dv.y/(v*2.6));
 vec3 lc=mix(vec3(.50,.60,.88)*.62,mix(Sk[6],Sk[5],.35)*1.35,step(Da.x,Dy.x));c+=lc*g*up*(.80+.55*Da.z)*mix(1.,.42,smoothstep(.3,1.,Wa.x))*(1.-.55*Wa.y)*mix(1.,.45,smoothstep(.5,1.4,E));return c;}
/* the two pictures of the branch, in the colours of the hour. Bright petals keep their detail instead of burning out */
void lays(inout vec3 c,vec4 a,vec3 b,float dim){float al=a.a;vec3 k=a.rgb*a.rgb*Sk[7]*1.32+b*b*Sk[8]*dim*1.72;float m=max(k.r,max(k.g,k.b)),h=max(m-.44,0.);float t=m>.44?.44+.46*(1.-exp(-h/.46)):m;k*=t/max(m,1e-4);k+=(dot(k,vec3(.3,.58,.12))*1.6-k)*clamp(h*.32,0.,.26);
 k=mix(k,haze()*al,Wa.y*.20);k=mix(k,mix(k,vec3(.9,.94,1.)*(Sk[7]*1.2+Sk[8]*.12)*al,.5),Wa.w*smoothstep(.10,.34,a.r*a.r)*.42);float rim=al*(1.-al)*4.;k+=mix(Sk[0],Sk[6],.5)*rim*.05;c=c*(1.-al*Dy.y)+k*Dy.y;}
void lay(inout vec3 c,vec2 q,float dim){lays(c,texture(Ga,q,-.35),texture(Gb,q,-.35).rgb,dim);}
void branch(inout vec3 c,vec2 p,float lod,float dim){vec2 q=vec2((p.x-(Bx.x-Bx.z))/Bx.z,(Bx.y-p.y)/Bx.w);if(q.x<=0.||q.x>=1.||q.y<=0.||q.y>=.985)return;q.y*=.725;lays(c,textureLod(Ga,q,lod),textureLod(Gb,q,lod).rgb,dim);}
/* a soft piece from the lower part of the picture: at is its corner and size there, o its place on the screen */
void soft(inout vec3 c,vec2 p,vec4 o,vec4 at,float dim){vec2 q=vec2((p.x-o.x)/o.z,(o.y-p.y)/o.w);if(q.x<=0.||q.x>=1.||q.y<=0.||q.y>=1.)return;q=(at.xy+q*at.zw)/2560.;lays(c,textureLod(Ga,q,0.),textureLod(Gb,q,0.).rgb,dim);}
vec2 cell(float f,vec2 q){return (vec2(1344.+256.*mod(f,4.),1920.+256.*floor(f/4.))+vec2(q.x,1.-q.y)*256.)/2560.;}
vec3 look(vec2 uv,vec2 p){vec3 c=p.y<HZ?sea(p):heaven(p,1.);float hy=abs(p.y-HZ);c=mix(c,haze()*1.02,.42*exp(-hy*26.));
 if(Wa.y>.01){float m=fbm(vec2(p.x*.8+T*.018,(p.y-HZ)*2.2-T*.006));c=mix(c,haze()*(.94+.14*m),Wa.y*clamp(exp(-hy*1.5)*(.72+.6*m),0.,.97));}
 /* the branch behind, out of focus */
 {vec3 b0=mix(c,air(p.y),.5);vec2 s=p-Pa.xy*.010-vec2(.010*sin(Mo.x*.7+2.),.006*sin(Mo.x*.9))*(1.+Mo.w);float z=mix(1.34,1.12,Pa.w);soft(c,s,vec4(Bx.x-z*.80,Bx.y-.10,z,z*.8333),vec4(0.,1920.,768.,640.),.86);c=mix(b0,c,.80);}
 /* petals that have reached the water, then the ones still in the air */
 for(int i=0;i<${N};i++){if(Pq[i].y<=0.)continue;float s=Pt[i].w;vec2 o=p-Pt[i].xy;bool w=Pq[i].z>0.;if(w)o.y=(o.y-.004*sin(T*1.1+Pq[i].x))*2.9;if(dot(o,o)>s*s*.5)continue;o*=rot(Pq[i].x);vec2 q=o/s+.5;if(q.x<.02||q.x>.98||q.y<.02||q.y>.98)continue;float f=floor(Pt[i].z),k=w?0.:smoothstep(.15,.85,Pt[i].z-f);vec3 b=c;vec2 at=cell(mod(f,8.),q),a2=cell(mod(f+1.,8.),q);vec3 c1=c,c2=c;lay(c1,at,1.05);lay(c2,a2,1.05);c=mix(b,mix(c1,c2,k),Pq[i].y);}
 /* the branch, moving more the further it is from where it grows */
 vec2 pl=p-Pa.xy*.020;vec2 q=vec2((pl.x-(Bx.x-Bx.z))/Bx.z,(Bx.y-pl.y)/Bx.w);if(q.x>-.05&&q.y<1.05&&q.y>-.05){float far=clamp((1.-q.x)*.75+q.y*.45,0.,1.4);far*=far;float am=.0045+.011*Mo.w;vec2 v=vec2(sin(Mo.x+q.y*1.6)+.4*sin(Mo.x*1.7+q.x*4.),.7*sin(Mo.x*.83+1.+q.x*2.)+.35*sin(Mo.x*2.1+q.y*5.))*am*far;v.y-=Mo.z*.030*far;v+=vec2(sin(Mo.x*2.6+q.x*19.+q.y*7.),cos(Mo.x*2.3+q.y*17.))*(.0006+.0011*Mo.w);q+=v;
  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<.985){float along=clamp(q.y*.6+(1.-q.x)*.4,0.,1.);float tune=0.;for(int i=0;i<5;i++){float t=Nt[i].y,d=(along-mix(.78,.12,Nt[i].x))*6.5;tune+=exp(-d*d)*smoothstep(0.,.14,t)*exp(-t*1.5)*Nt[i].z;}lay(c,vec2(q.x,q.y*.725),.93+.20*sp(.05+along*.6)+.22*Da.w+.42*min(tune,1.4)*Bt.z);}}
 if(Wa.z>.02){vec2 g0=p;g0.x+=p.y*(.05+.10*Mo.w);for(int l=0;l<3;l++){float k=float(l);vec2 g=g0*vec2(34.-8.*k,1.5-.2*k);float i=floor(g.x);g.y+=T*(3.4-.4*k)+h1(i+k*31.)*9.;float r=h2(vec2(i,floor(g.y))+k*17.);if(r>.42)continue;vec2 f=fract(g);c+=mix(Sk[0],vec3(1.),.25)*smoothstep(.10,.0,abs(f.x-.5-(r-.2)*.8))*smoothstep(.1,.8,f.y)*smoothstep(1.,.92,f.y)*(.045+.02*k)*Wa.z;}}
 if(Wa.w>.02){for(int l=0;l<5;l++){float k=float(l);vec2 g=p*(7.6-1.15*k);g.y+=T*(.34+.03*k);g.x+=.4*sin(T*.22+k*2.+g.y*.5)+k*5.+T*.12*Mo.w;vec2 i=floor(g),f=fract(g)-.5-(h22(i)-.5)*.66;c=mix(c,vec3(.95,.97,1.)*(Sk[7]*1.1+Sk[8]*.45+.06),smoothstep(.045+.035*h2(i+3.),.01,length(f))*step(h2(i+k*7.),.42*Wa.w)*(.45+.09*k));}}
 /* a few blossoms right by the lens, soft as breath */
 {vec2 s=p-Pa.xy*.055-vec2(.020*sin(Mo.x*.8),.013*sin(Mo.x*1.1+1.))*(1.+Mo.w);float z=mix(.86,.74,Pa.w);soft(c,s,vec4(Bx.x-z*.64,Bx.y+z*.34,z,z*1.25),vec4(800.,1920.,512.,640.),.62);}
 /* specks in the light, only where the sun or moon is */
 if(min(length(p-Su.xy)+9.*step(Dy.x,.02),length(p-Su.zw)+9.*step(Da.x,.02))<1.25)for(int i=0;i<11;i++){float k=float(i),h=h1(k*7.3+1.),t=T*(.010+.012*h1(k+4.))+h;vec2 o=vec2((fract(h1(k*3.1)+t*.6)-.5)*2.6*max(1.,Bx.x-.06),mix(-.55,.75,fract(t+h1(k*5.7)))+.03*sin(T*.4+k));o+=Pa.xy*(.02+.04*h);float r=.0045+.011*h*h,l=length(p-o),nr=Dy.x*exp(-length(o-Su.xy)*1.5)+.8*Da.x*exp(-length(o-Su.zw)*1.3);c+=mix(Sk[6],Sk[5],.6)*smoothstep(r,r*.45,l)*nr*(.16+.20*Da.z)*(.5+.5*sin(T*.7+k*2.4))*(1.-Wa.z)*(1.-Wa.w)*(1.-.6*Wa.y);}
 /* light spilling softly over everything near the sun */
 float sd=length(p-Su.xy);c+=Sk[6]*(.085*exp(-sd*1.25)+.05*exp(-sd*3.))*Dy.x*(.8+.4*Da.y)*(1.-.5*Wa.x);return seen(c,p);}`]];
const names = scenes.map(s => s[0]);
return {TIMES, WEATHER, scenes, names, has: n => names.includes(n), step, touch, dress, st, forget: gl => kept.delete(gl), ready: load, get loaded() { return ready; }, get hour() { return st.hour; }};
})();
