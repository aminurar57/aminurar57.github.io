/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* night.js: the Night sky scene. A whole night of stars turning over a quiet place.
   This file says which skies and places there are and moves the clock. The picture itself is the shader at the end. Load it before scenes.js. */
window.NIGHT = (() => {
'use strict';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
/* a sky, from the top down: overhead, high, low, at the horizon, the glow in it, and the light that falls on the land */
const SKIES = [
  ['A whole night', null],
  ['Deep night', '#02040f #061230 #0d2748 #1c4a5e #f0b98a #9db8d8'],
  ['Violet', '#07041c #1a0f45 #41246f #8a4a8f #ffb0a8 #c3a8e8'],
  ['Teal', '#010d18 #04263a #0a4a5a #2a8180 #ffdca0 #a5e0d8'],
  ['Rose dusk', '#0a0a2a #2a1c56 #7a3a74 #e0787a #ffc48a #f0b8c0'],
  ['Ember', '#08070f #241226 #6a2a30 #d9703c #ffc070 #f0b088'],
  ['Emerald', '#010b10 #04231f #0c4a38 #3a8a5c #d8f0a0 #a8e0b8'],
  ['Blue hour', '#050d2c #0f2a62 #2a5aa0 #7fa8d0 #ffd9b8 #c0d8f8'],
  ['Lavender', '#0c0c2c #2a2860 #5f58a0 #b8a0d0 #ffd8d0 #d8d0f8'],
  ['First light', '#071030 #1f3468 #6a6a9c #f0a888 #ffe0a0 #ffd8c0'],
  ['Copper moon', '#0a0610 #1c1024 #3a2030 #7a4a3a #ffa860 #e8c0a0'],
  ['Silver', '#060a14 #141e30 #2c3c54 #6a8098 #e8f0ff #d8e4f4']].map(([n, s]) => [n, s && s.split(' ').map(hex)]);
/* the hours of a whole night, and how the sky changes over them */
const HOURS = ['Blue hour', 'Rose dusk', 'Violet', 'Deep night', 'Teal', 'Emerald', 'Deep night', 'Lavender', 'First light'].map(n => SKIES.findIndex(s => s[0] === n));
const PLACES = ['Mountain valley', 'Still lake', 'Desert', 'Pine forest', 'Camp in a meadow', 'By the sea', 'Looking straight up', 'Only sky', 'Slow tour'], TOUR = PLACES.length - 1;
/* what is up there. The number says whether it is there from the start. */
const EXTRAS = [['Milky Way', 1], ['Star circles', 0], ['Northern lights', 0], ['Moon', 0], ['Shooting stars', 1], ['Thin clouds', 0], ['Far lights', 1], ['Mist', 1]];
const only = (...n) => EXTRAS.reduce((s, e, i) => s | (n.includes(e[0]) ? 1 << i : 0), 0), ALL = EXTRAS.reduce((s, e, i) => s | (e[1] << i), 0), at = (sky, place, more) => ({nsky: SKIES.findIndex(s => s[0] === sky), nplace: PLACES.indexOf(place), ...more});
const START = {nsky: 0, nplace: 0, nwith: ALL, nturn: 40, nstar: 60, nlight: 50};
const LOOKS = [['The usual', {}],
  ['Star circles', at('Blue hour', 'Mountain valley', {nwith: only('Star circles', 'Far lights', 'Mist'), nturn: 30})],
  ['Northern lights', at('Teal', 'Still lake', {nwith: only('Northern lights', 'Shooting stars', 'Mist'), nstar: 45})],
  ['Moon on the lake', at('Silver', 'Still lake', {nwith: only('Moon', 'Thin clouds', 'Mist'), nstar: 35})],
  ['Desert of stars', at('Ember', 'Desert', {nwith: only('Milky Way', 'Shooting stars'), nstar: 80})],
  ['Tent for two', at('Violet', 'Camp in a meadow', {nwith: only('Milky Way', 'Shooting stars', 'Far lights', 'Mist')})],
  ['Forest clearing', at('Teal', 'Looking straight up', {nwith: only('Milky Way', 'Shooting stars'), nstar: 75})],
  ['Rose evening', at('Rose dusk', 'By the sea', {nwith: only('Thin clouds', 'Milky Way', 'Far lights'), nstar: 45})],
  ['Before sunrise', at('First light', 'Mountain valley', {nwith: only('Thin clouds', 'Far lights', 'Mist'), nstar: 35})],
  ['Copper moonrise', at('Copper moon', 'Desert', {nwith: only('Moon', 'Mist'), nstar: 45})],
  ['Emerald pines', at('Emerald', 'Pine forest', {nwith: only('Northern lights', 'Milky Way', 'Mist')})],
  ['Nothing but stars', at('Deep night', 'Only sky', {nwith: only('Milky Way', 'Shooting stars'), nstar: 100})],
  ['Tour of the world', at('A whole night', 'Slow tour', {})]];
const st = {turn: Math.random() * 6, air: Math.random() * 90, hour: 0, tour: 0, place: 0, first: true, stars: .6, light: .5}, sky = new Float32Array(18), have = new Float32Array(8), moon = new Float32Array(4);
/* moves the night on. Says true when the place has changed, so the picture can melt from one to the other */
function step(dt, o0 = {}) {
  const o = {...START, ...o0}, pace = .0025 + .055 * (o.nturn / 100) ** 2, k = st.first ? 1 : 1 - Math.exp(-dt * .8); st.turn += dt * pace; st.air += dt * (.25 + o.nturn / 55); st.hour += dt / 45 * (.4 + o.nturn / 66); st.tour += dt / 70;
  const s = SKIES[o.nsky] && SKIES[o.nsky][1]; let want; if (s) want = s; else { const h = st.hour % HOURS.length, i = Math.floor(h), f = clamp((h - i - .35) / .65), e = f * f * (3 - 2 * f), a = SKIES[HOURS[i]][1], b = SKIES[HOURS[(i + 1) % HOURS.length]][1]; want = a.map((c, j) => c.map((v, n) => v + (b[j][n] - v) * e)); }
  want.flat().forEach((v, i) => { sky[i] += (v - sky[i]) * k; }); for (let i = 0; i < 8; i++) have[i] += ((o.nwith >> i & 1) - have[i]) * k; st.stars += (o.nstar / 100 - st.stars) * k; st.light += (o.nlight / 100 - st.light) * k;
  const x = Math.sin(st.turn * 2.2 + .6); moon.set([x * .62, .42 + .20 * Math.cos(x * 1.5), .5 + .5 * Math.sin(st.turn * 2.2), 0]);
  const p = o.nplace === TOUR ? Math.floor(st.tour) % (TOUR - 1) : o.nplace, moved = p !== st.place && !st.first; st.place = p; st.first = false; return moved;
}
function dress(gl, u) { if (!u.Sk) return; gl.uniform3fv(u.Sk, sky); if (u.Nw) gl.uniform1fv(u.Nw, have); if (u.Ng) gl.uniform4f(u.Ng, st.turn % 6.2831853, st.air % 4000, st.place, st.stars); if (u.Nm) gl.uniform4f(u.Nm, moon[0], moon[1], moon[2], st.light); }
const names = ['Night sky'], scenes = [['Night sky', `uniform vec4 Ng,Nm;uniform float Nw[8];uniform vec3 Sk[6];
/* one star field. m: the sky, turned. n: how fine. Small stars stay sharp and never crawl */
vec3 warmth(float h){return mix(mix(vec3(1.,.78,.58),vec3(1.,.96,.92),smoothstep(0.,.4,h)),vec3(.68,.80,1.),smoothstep(.5,1.,h));}
vec3 field(vec2 m,float n,float th,float s,float low){vec2 g=m*n,i=floor(g);float h=h2(i+n);if(h<th)return vec3(0.);vec2 o=.5+(h22(i+n*3.)-.5)*.72;float d=length(g-i-o)/n,b=(h-th)/(1.-th),t=h2(i+n+5.);b=.07+.93*b*b*b*b;float w=s*(.55+.75*b),r=max(w,px*.75);float tw=1.-(.16+.34*low)*(.5+.5*sin(T*(.7+2.2*t)+t*90.));
 return warmth(h2(i+n+9.))*b*(exp(-d*d/(r*r))*min(1.,w*w/(r*r)*2.2)*2.1+b*b*.000022/(d*d+.00016))*tw*(.72+.75*sp(.04+.85*t)+.25*K);}
/* the long exposure: every star draws a piece of its circle */
vec3 circles(vec2 m,float N,float sd){float r=length(m)*N,ri=floor(r),a=atan(m.y,m.x)/TAU+.5;vec3 c=vec3(0.);float n=2.+floor(h1(ri+sd)*4.),x=a*n+h1(ri*1.7+sd)*7.,j=mod(floor(x),n),f=fract(x),h=h1(ri*3.1+j*17.+sd);if(h<.22)return c;float L=.30+.62*h1(h*91.);float o=.5+(h1(ri+j+sd*2.)-.5)*.5,d=abs(fract(r)-o)/N,w=max(.0011+.0012*h*h,px*.7);
 float t=f/L;float al=smoothstep(0.,.55,t)*smoothstep(1.,.992,t);return warmth(h1(h*57.))*exp(-d*d/(w*w))*al*(.22+1.1*h*h*h)*(.70+.9*sp(.05+.8*h)+.3*K);}
float alp(float x,float k){k+=.371;float a=1.-abs(ns(vec2(x,k*7.))*2.-1.),b=1.-abs(ns(vec2(x*2.3,k*3.))*2.-1.),d=1.-abs(ns(vec2(x*5.3,k*5.))*2.-1.);return .5*a+.24*b*a+.11*d+.055*(1.-abs(ns(vec2(x*13.,k))*2.-1.))+.030*(1.-abs(ns(vec2(x*29.,k+2.))*2.-1.))+.014*ns(vec2(x*70.,k));}
float rg(vec2 p){return 1.-abs(ns(p)*2.-1.);}
float rock(vec2 p,float k){p=p*rot(.62)*vec2(1.,.72)+k;return rg(p*5.)*.46+rg(p*rot(1.1)*12.+3.)*.28+rg(p*rot(2.)*27.+7.)*.17+rg(p*rot(.5)*58.)*.09;}
vec2 pole;float hz;
vec3 mist(){return mix(Sk[3],Sk[2],.45);}
/* everything above the land */
vec3 heavens(vec2 q,float top){float y=(q.y-hz)/(top-hz),t=sat(y);vec3 c=mix(Sk[3],Sk[2],smoothstep(.0,.20,t));c=mix(c,Sk[1],smoothstep(.14,.52,t));c=mix(c,Sk[0],smoothstep(.42,1.02,t));
 float gx=q.x-.25;c+=Sk[4]*dot(Sk[3],vec3(.30))*exp(-gx*gx*.9-max(q.y-hz,0.)*4.2)*(.85+.45*K);
 vec2 m=(q-pole)*rot(Ng.x);float low=1.-smoothstep(0.,.5,t);float day=sat(dot(c,vec3(.55)));float dim=(1.-.72*smoothstep(.10,.62,day))*(1.-.45*Nw[3])*smoothstep(-.04,.16,t);
 // the Milky Way: a bright river, clouds of stars in it, and dark dust down the middle
 float mw=0.;if(Nw[0]>.01){vec2 u=m*rot(.55);u.y-=.26+.10*sin(u.x*1.5);float wd=.21+.05*sin(u.x*2.1+1.);float b=exp(-u.y*u.y/(wd*wd));if(b>.01){float n1=fb3(u*vec2(2.1,3.)+3.),n2=fb3(u*vec2(5.,7.)+n1*2.4),core=exp(-pow(u.x-.15,2.)*1.5);float ds=fb3(u*vec2(2.8,6.5)+n2*.9+11.);float rift=smoothstep(.40,.64,ds)*exp(-pow((u.y+.015+.05*sin(u.x*4.))/(wd*.62),2.));mw=b*(.22+1.35*n1*n2+.50*core*b)*(1.-.86*rift);
  vec3 g=mix(mix(Sk[5],vec3(.55,.68,1.),.5),mix(Sk[4],vec3(1.,.80,.62),.5),sat(core*1.1*b+.15*n2));c+=g*mw*mw*(.50+.55*Nm.w)*(.85+.42*K+.25*V)*dim*Nw[0];c+=vec3(1.,.34,.52)*pow(fb3(u*6.+20.),5.)*b*.9*dim*Nw[0];c*=1.-.32*rift*b*Nw[0]*dim;}}
 // stars, from the few bright ones to the dust
 float st=Ng.w,pt=1.-.93*Nw[1];if(pt>.05){vec3 s=field(m,4.2,.80-.25*st,.0042,low)*1.9+field(m+3.1,9.,.72-.35*st,.0024,low)+field(m*rot(.7)+7.3,19.,.70-.42*st,.0016,low)*.85;s+=field(m*rot(1.9)+1.7,41.,.80-.42*st-.30*mw*Nw[0],.0011,low)*.62;if(mw*Nw[0]>.05)s+=field(m*rot(2.6)+5.,78.,.62,.0009,low)*.5*sat(mw*1.6)*Nw[0];c+=s*dim*pt*1.25;}
 if(Nw[1]>.02)c+=(circles(m,17.,3.)*1.25+circles(m,34.,11.)+circles(m,61.,29.)*.7*(.4+st))*dim*Nw[1]*(.55+.8*st);
 // northern lights
 if(Nw[2]>.01){vec3 au=vec3(0.);for(int i=0;i<2;i++){float k=float(i),x=q.x*(.80+.30*k)+k*3.7;float b0=hz+(top-hz)*(.20+.19*k)+.19*sin(x*1.25+Ng.y*.045+k*2.)+.09*ns(vec2(x*2.2,Ng.y*.07+k*7.));float d=q.y-b0;if(d<-.05)continue;float ray=.26+.80*ns(vec2(x*15.+.8*sin(Ng.y*.05+k),k*9.+Ng.y*.16));ray*=.55+.6*ns(vec2(x*2.1-Ng.y*.05,k*5.));float hgt=.46+.40*ns(vec2(x*1.3+Ng.y*.03,k*3.))+.12*K;float a=smoothstep(-.035,.02,d)*exp(-max(d,0.)/hgt*2.1)*ray*(.62+1.0*sp(fract(x*.17+.1)*.6));au+=mix(mix(vec3(.16,1.,.58),Sk[5],.18),mix(vec3(.62,.30,1.),vec3(1.,.36,.62),.4*k),smoothstep(.03,hgt*.80,d))*a*1.25;}c+=au*Nw[2]*(.42+.28*K)*(1.-.6*smoothstep(.2,.7,day));}
 // the moon, and the light round it
 if(Nw[3]>.01){vec2 v=q-vec2(Nm.x,hz+(top-hz)*Nm.y);float r=length(v),R0=.082;vec3 mc=mix(vec3(1.,.95,.86),Sk[4],.35);c+=mix(mc,Sk[5],.4)*(exp(-max(r-R0,0.)*4.2)*(.16+.12*K)+exp(-max(r-R0,0.)*22.)*.22)*Nw[3];c+=mc*exp(-pow((r-.34)*34.,2.))*.022*Nw[3];if(r<R0+.02){float cr=fb3(v*15.+4.)*.62+fb3(v*38.)*.24;float z=sqrt(max(0.,1.-r*r/(R0*R0)));c=mix(c,mc*(1.18-.75*smoothstep(.30,.68,cr))*(.62+.42*z),on(r-R0)*Nw[3]);}}
 // thin clouds, sped up like the rest of the night
 if(Nw[5]>.01){vec2 u=vec2(q.x*1.05-Ng.y*.030,(q.y-hz)*2.3/(.75+.5*t));float w=fb3(u*.9+vec2(Ng.y*.008,3.)),d=fb3(u*vec2(1.3,1.9)+w*2.1+vec2(0.,Ng.y*.012));d=d*.86+.14*fb3(u*vec2(6.,9.)+w*3.);float cl=smoothstep(.44,.80,d)*smoothstep(1.15,.35,t);vec3 g=mix(mix(Sk[2],Sk[3],.55),mix(Sk[4],Sk[5],.5),smoothstep(.50,.86,d)*.42*(1.-.5*t));if(Nw[3]>.01){float r=length(q-vec2(Nm.x,hz+(top-hz)*Nm.y));g+=Sk[5]*exp(-r*2.8)*.30*Nw[3];}c=mix(c,g,cl*.78*Nw[5]);}
 // a shooting star now and then. Each comes from the same part of the sky
 if(Nw[4]>.01)for(int i=0;i<8;i++){vec4 e=Ev[i];if(e.w<=0.||e.z<0.||e.z>1.9||e.w<.45)continue;vec2 o=vec2(e.x*1.25,mix(hz,top,.42+.62*sat(e.y+.1)));vec2 dr=normalize(o-vec2(-1.7,top*1.9));float go=1.-exp(-e.z*2.3),ln=.62*(.6+.7*fract(e.w*7.));vec2 hd=o+dr*go*ln;vec2 v=hd-q;float al=dot(v,dr),pe=abs(v.x*dr.y-v.y*dr.x),tl=go*ln*.85+.001;float f=smoothstep(1.9,.55,e.z)*smoothstep(0.,.12,e.z);float w=max(.0016,px*.7);
  c+=mix(vec3(1.),Sk[5],.4)*exp(-pe*pe/(w*w)*(1.+2.*sat(al/tl)))*step(0.,al)*pow(sat(1.-al/tl),1.6)*f*1.25*Nw[4];c+=vec3(1.,.96,.9)*.000035/(dot(v,v)+.00004)*f*smoothstep(1.1,.2,e.z)*Nw[4];}
 // each note of the tune wakes one star
 for(int i=0;i<8;i++){vec4 n=Nt[i];if(n.z<=0.||n.y>4.)continue;vec2 o=vec2((n.x-.5)*2.6*min(1.3,max(1.,R.x/R.y*.7)),mix(hz,top,.35+.55*fract(n.w*5.3)));vec2 v=q-o;float d=dot(v,v),f=n.z*smoothstep(0.,.5,n.y)*smoothstep(4.,1.2,n.y);c+=mix(warmth(n.w),Sk[4],.3)*(.00010/(d+.00005)*.55+.0016/(d+.012)*.16)*f*(1.-.6*day);}
 return c;}
/* a mountain: snow where the light falls, rock where it doesn't, and air in front of the far ones */
void peak(inout vec3 c,vec2 q,float h,float sl,float air,float snow,float k){float e=h-q.y;if(e<-px)return;vec2 w=q+.05*vec2(ns(q*6.+k)-.5,ns(q*6.+k+9.)-.5);float a0=rock(w,k),a1=rock(w+vec2(.024,.018),k);float r=a0;float lit=smoothstep(-.10,.34,(a0-a1)*1.7+clamp(sl,-1.5,1.5)*.13+.10);vec3 L=Sk[5]*(.16+.34*Nw[3]+.10*K)*(.55+.9*Nm.w)+Sk[4]*dot(Sk[3],vec3(.33))*.30;vec3 g=mix(Sk[1],Sk[2],.35)*.30;float sn=snow*smoothstep(.40,.02,e-.42*(r-.50));g+=L*lit*(.13+1.15*sn)+L*sn*.13;g=mix(g,mist()*.85,air+.55*Nw[7]*smoothstep(.05,.62,e)*air*1.6);c=mix(c,g,smoothstep(-px,px,e));}
float pine(vec2 f,float h){f.y/=h;if(f.y<0.||f.y>1.)return 1.;float t=fract(f.y*5.2+.12*sin(f.x*60./h));float w=(1.-f.y)*.21*(.62+.55*(1.-t))+.008;return (abs(f.x)/h-w)*h;}
void woods(inout vec3 c,vec2 q,float n,float gy,float hh,float k,vec3 col){float x=q.x*n+k*7.3,id=floor(x);float d=q.y-gy-.03*ns(vec2(q.x*3.,k))-.035*ns(vec2(q.x*n*1.7,k+4.))-.018*ns(vec2(q.x*n*6.,k));for(int j=-1;j<=1;j++){float i=id+float(j),r=h1(i+k*31.);float cx=i+.5+(r-.5)*.7;vec2 f=vec2((x-cx)/n-.006*sin(S*.35+i)*sat(q.y-gy),q.y-gy+.03);d=min(d,pine(f,hh*(.55+.75*h1(i*1.7+k))));}c=mix(c,col,smoothstep(px,-px,d));}
vec3 lamp(vec2 v,float r){return vec3(1.,.66,.32)*(r*r/(dot(v,v)+r*r*.6));}
vec3 look(vec2 uv,vec2 p){vec2 lim=R/min(R.x,R.y);float tall=step(lim.x,1.05),pl=Ng.z,top=lim.y;vec2 q=p;float wet=0.;
 float by=lim.y;hz=pl<.5?mix(-.60,-by*.58,tall):pl<1.5?mix(-.36,-by*.38,tall):pl<2.5?mix(-.42,-by*.50,tall):pl<3.5?mix(-.58,-by*.60,tall):pl<4.5?mix(-.52,-by*.62,tall):pl<5.5?mix(-.34,-by*.40,tall):-lim.y*1.02;pole=pl>5.5?vec2(.0,pl<6.5?.02:.0):vec2(-.22,mix(.46,by*.30,tall));
 // still water keeps the whole sky a second time
 float dep=0.;if((pl>.5&&pl<1.5||pl>4.5&&pl<5.5)&&p.y<hz){wet=1.;dep=hz-p.y;float sea=step(4.5,pl);float z=.30/(dep+.02);vec2 g=vec2(p.x*z*2.4,z*3.);float n=ns(g*vec2(1.,3.)+vec2(S*.12,S*.45))-.5+.5*(ns(g*vec2(2.7,8.)-vec2(S*.10,S*.6))-.5);q.y=hz+dep*(1.+.12*sea)+n*(.010+.05*dep)*(1.+3.2*sea);q.x+=n*.018*(1.+3.*sea);for(int i=0;i<3;i++){vec4 t=Nt[i];if(t.z<=0.||t.y>4.||sea>.5)continue;vec2 v=vec2(p.x-(t.x-.5)*1.7,(dep-.10-.35*fract(t.w*5.3))*3.6);float r=length(v);q.y+=.010*t.z*sin((r-t.y*.16)*60.)*exp(-pow((r-t.y*.16)*11.,2.))*exp(-t.y*.8);}}
 float x=q.x,e=.07;vec3 c=vec3(0.);float H3[4],D3[4];H3[0]=H3[1]=H3[2]=H3[3]=-9.;int nn=0;
 if(pl<.5){nn=3;for(int j=0;j<2;j++){float X=x+e*float(j);float v[3];v[0]=hz+.05+.44*alp(X*1.45+.9,2.)*(.50+.62*pow(smoothstep(.95,.0,abs(X-.14)),1.25));for(int i=0;i<2;i++){float k=float(i),sd=k<.5?1.:-1.,w=smoothstep(.02+.16*k,1.75-.35*k,sd*(X-.10+.20*k)+.18);v[i+1]=hz-.10-.05*k+w*(1.02-.10*k)*mix(1.,.8,tall)+.26*(alp(X*1.5+k*9.,4.+k)-.35)*sat(.25+w*1.3);}for(int i=0;i<3;i++){if(j==0)H3[i]=v[i];else D3[i]=(H3[i]-v[i])/e;}}}
 else if(pl<1.5){nn=3;for(int i=0;i<3;i++){float k=float(i),sc=1.05+.35*k,am=.46-.12*k,V0=.35+.75*smoothstep(.1,1.5,abs(x+.15-.2*k));H3[i]=hz-.015+am*alp(x*sc+k*6.1+1.2,6.+k)*V0-.03*k;D3[i]=(H3[i]-(hz-.015+am*alp((x+e)*sc+k*6.1+1.2,6.+k)*V0-.03*k))/e;}}
 float fl=pl<.5?hz-.17+.035*sin(x*2.3+1.)+.03*ns(vec2(x*7.,3.))+.008*ns(vec2(x*60.,1.)):-9.,mx=max(max(H3[0],H3[1]),max(H3[2],fl));if(pl>1.5&&pl<2.5)mx=hz-.34*mix(1.,1.25,tall);if(q.y>mx-3.*px)c=heavens(q,top);
 if(nn>0&&q.y>fl-2.*px)for(int i=0;i<3;i++){float nx=i<1?max(H3[1],H3[2]):i<2?H3[2]:-9.;if(q.y>nx-2.*px){float k=float(i);if(pl<.5)peak(c,q,H3[i],D3[i],i<1?.30:.18-.06*k,i<1?1.:.30,1.+k*1.7);else peak(c,q,H3[i],D3[i],.34-.13*k,1.-.42*k,7.+k);}}
 if(pl<.5){
  c=mix(c,mist(),.34*Nw[7]*exp(-pow((q.y-hz+.10+.03*sin(x*2.+Ng.y*.05))*8.,2.))*(.45+.9*fb3(vec2(x*1.6-Ng.y*.03,q.y*5.))));
  vec3 g=Sk[1]*.10+Sk[2]*.07*fb3(q*vec2(9.,26.));c=mix(c,g,smoothstep(-px,px,fl-q.y));
  if(Nw[6]>.01)for(int i=0;i<7;i++){float k=float(i);vec2 o=vec2(.10+(h1(k+2.)-.5)*.62,hz-.185-.05*h1(k+6.));c+=lamp(q-o,.0030+.0026*h1(k+9.))*(.30+.5*sp(.05+.1*k)+.3*K)*Nw[6];}}
 else if(pl<1.5){
  c=mix(c,mist(),.42*Nw[7]*exp(-abs(q.y-hz)*13.)*(.35+fb3(vec2(x*1.8-Ng.y*.03,q.y*7.))));}
 else if(pl<2.5){for(int i=0;i<4;i++){float k=float(i),u=x*(.85-.10*k)+k*2.7+.3;float us=u+.55*max(hz+.10-.17*k-q.y+.12,0.)*(.6+.4*sin(u*3.));float a=1.-abs(2.*ns(vec2(u*.8,k*3.+2.))-1.);float b1=1.-abs(2.*ns(vec2(us*.8,k*3.+2.))-1.);float h=hz+.13-.17*k*mix(1.,1.25,tall)+(.20+.05*k)*a*a+.05*sin(u*1.7);float a2=1.-abs(2.*ns(vec2((us+.02)*.8,k*3.+2.))-1.);float sl=(b1*b1-a2*a2)*9.;float d=h-q.y;float side=smoothstep(-.25,.45,sl+.25*sin(q.y*7.+u*2.)*exp(-d*3.));float rp=.5+.5*sin((q.y*(26.-3.*k)+u*7.+1.4*fb3(q*2.4+k))*5.);vec3 g=mix(mix(Sk[1],Sk[2],.5)*.34,mix(Sk[4],Sk[5],.45)*(.10+.24*Nw[3]+.07*K+.20*dot(Sk[3],vec3(.33)))*(.5+Nm.w),side*(.72+.22*rp*smoothstep(.0,.25,d))*exp(-d*1.1));g=mix(g,mist(),(.40-.13*k)*(.5+.5*Nw[7]));g*=1.-.10*k;g+=Sk[5]*.05*exp(-max(d,0.)*60.);c=mix(c,g,smoothstep(-px,px,d));}}
 else if(pl<3.5){float h=hz+.10+.34*alp(x*.9+5.,12.),hb=hz+.10+.34*alp((x+e)*.9+5.,12.);peak(c,q,h,(h-hb)/e,.42,.7,12.);vec3 mi=mist();
  for(int i=0;i<4;i++){float k=float(i),s=smoothstep(.2,1.5,abs(x+.1));vec3 g=mix(mi*.62,Sk[1]*.10+Sk[0]*.2,k/3.);woods(c,q,11.-2.6*k,hz+.08-.12*k*mix(1.,1.3,tall),(.15+.10*k)*(.75+(.35+.28*k)*s),k,g);if(k<3.)c=mix(c,mi,(.30-.07*k)*Nw[7]*smoothstep(hz+.12-.1*k,hz-.12-.12*k,q.y+.05*fb3(vec2(x*2.-Ng.y*.04,k))));}}
 else if(pl<4.5){float h=hz+.04+.22*alp(x*.8+8.,15.),hb=hz+.04+.22*alp((x+e)*.8+8.,15.);peak(c,q,h,(h-hb)/e,.38,.8,15.);woods(c,q,13.,hz+.02,.10,5.,mix(Sk[1]*.16,mist(),.22));
  float gy=hz-.05+.05*sin(x*1.3+.6);vec2 tp=(q-vec2(mix(.52,.30,tall),hz-.075))/.17;float a=abs(tp.x);float d=max(a*.80+tp.y*.62-.60+.05*sin(tp.y*3.1),-tp.y-.12)*.17;vec3 warm=vec3(1.,.60,.26)*(.55+.45*sp(.06)+.25*K);
  vec3 g=Sk[1]*.16+Sk[2]*.13*fb3(q*vec2(14.,30.));g+=vec3(1.,.55,.24)*.30*exp(-length((q-vec2(mix(.52,.30,tall),hz-.10))*vec2(1.,2.6))*5.)*Nw[6];c=mix(c,g,smoothstep(-px,px,gy-q.y));
  if(d<.03){vec3 tc=mix(Sk[2]*.35,mix(Sk[5],vec3(1.,.8,.6),.4)*.18,smoothstep(-.6,.6,tp.x));tc=mix(tc,warm*(.92-.62*sat(tp.y+.1))*(.72+.28*smoothstep(.0,.05,abs(tp.x+.02))),Nw[6]*smoothstep(1.05,.1,length(tp*vec2(1.,.75))));tc*=1.-.55*smoothstep(.03,.012,abs(tp.x+.02))*step(tp.y,.62);c=mix(c,tc,smoothstep(px,-px,d));}
  c+=vec3(1.,.55,.22)*exp(-max(d,0.)*9.)*.10*Nw[6]*(1.+K);
  float bl=0.;for(int i=0;i<2;i++){float k=float(i),n=74.-30.*k,u=x*n+k*5.,id=floor(u),r=h1(id+k*50.);float hh=(.06+.08*k)*(.35+r);float base=hz-.22-.17*k*mix(1.,1.5,tall)+.04*sin(x*2.+k*2.);float y=(q.y-base)/hh;float sw=.35*sin(S*.45+x*3.+r*3.)*y*y*.5;bl=max(bl,smoothstep(.0,-.12,abs(fract(u)-.5-sw*.4)-.42*(1.-y))*step(y,1.));}c=mix(c,Sk[0]*.35+Sk[1]*.02,bl);}
 else if(pl<5.5){float u=x+1.05+.5*tall,h=hz-.006+.22*smoothstep(.75,-.35,u)*(.7+.5*alp(x*2.+3.,17.));peak(c,q,h,-.6,.10,.10,17.);if(Nw[6]>.01){vec2 o=vec2(-1.05-.5*tall+.34,hz+.075);o.x=max(o.x,-lim.x+.16);vec2 v=q-o;float tw=max(abs(v.x)-.010*(1.1-v.y*4.),max(v.y,-v.y-.07));if(wet<.5)c=mix(c,Sk[5]*.22,on(tw));float ph=S*.16,bm=pow(sat(sin(ph)*.5+.5),6.);c+=lamp(v,.0065)*(.35+1.1*bm)*Nw[6];vec2 dr=vec2(cos(ph),.03);float al=dot(v,dr),pe=abs(v.x*dr.y-v.y*dr.x);c+=vec3(1.,.82,.58)*smoothstep(.015+abs(al)*.05,0.,pe)*step(0.,al)*exp(-al*1.7)*.12*Nw[6];}
  c=mix(c,mist(),.30*Nw[7]*exp(-abs(q.y-hz)*22.));}
 else if(pl<6.5){float r=length(p*vec2(1./max(1.,lim.x*.80),1./max(1.,lim.y*.80))),a=atan(p.y,p.x);float d=9.;for(int l=0;l<2;l++){float k=float(l),n=17.+8.*k,t=a/TAU*n+k*.4,i0=floor(t);for(int j=-1;j<=1;j++){float i=mod(i0+float(j),n),h=h1(i+k*40.);float da=(t-(i0+float(j)+.5+(h-.5)*.6))/n*TAU*r;float len=(.42-.10*k)*(.55+.75*h1(i*2.3+k));vec2 f=vec2(da+.008*sin(S*.3+i)*len,1.24-r);float y=f.y/len;if(y<0.||y>1.)continue;float tt=fract(y*12.+h*3.+.25*sin(f.x*90.));float w=(1.-y)*(.15+.07*h)*(.72+.42*(1.-tt)*ns(vec2(y*30.,i)));d=min(d,abs(f.x)-w);}}
  vec3 g=Sk[0]*.45+Sk[1]*.10;c=mix(c,g,smoothstep(px,-px,min(d,1.20-r)));}
 // the water: darker than the sky it carries, and brighter far away
 if(wet>.5){float sea=step(4.5,pl);c*=mix(.80,.50,sat(dep*1.1))*(1.-.12*sea);c+=mix(Sk[1],Sk[2],.4)*.05;c+=Sk[5]*.05*exp(-dep*30.);if(sea>.5){float z=.30/(dep+.02);float w=ns(vec2(p.x*z*2.,z*7.+S*.5));c+=mix(Sk[4],Sk[5],.5)*smoothstep(.70,.98,w)*.10*(.6+H)*(.4+dot(Sk[3],vec3(.6)));float sh=-.90*lim.y+.05*sin(p.x*1.6+S*.10)+.035*sin(S*.22);float f=p.y-sh;c=mix(c,Sk[1]*.22+Sk[2]*.05,smoothstep(.03,-.03,f));c+=Sk[5]*.20*exp(-pow(f*26.,2.))*(.4+.6*ns(vec2(p.x*22.,S*.3)));}}
 c=c/(1.+max(c-.80,0.)*.7);float l=dot(c,vec3(.3,.58,.12));c=max(mix(vec3(l),c,.80),0.);return -log(1.-min(c,vec3(.96)))/1.28;}
`]];
return {SKIES, PLACES, EXTRAS, LOOKS, START, scenes, names, has: n => names.includes(n), step, dress, st};
})();
