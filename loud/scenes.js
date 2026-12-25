/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* scenes.js: thirteen ways to see a song. Each one is a small program that runs on the graphics card, once for every pixel.
   What they can hear:  B bass, M middle, H high (0 to 1)   V loudness   K 1 on a beat, then fades   N beats so far
   sp(x) the spectrum, low to high   wv(x) the waveform   gone(x, y) the spectrum a moment ago   was(uv) the last picture */
window.SCENES = (() => {
'use strict';
const HEAD = `#version 300 es
precision highp float; uniform vec2 R; uniform float T,B,M,H,V,K,N,S,A,D; uniform vec3 C[4]; uniform sampler2D P,U,Y; uniform float Yo; out vec4 O;
#define TAU 6.2831853
#define rot(a) mat2(cos(a),-sin(a),sin(a),cos(a))
float sp(float x){return texture(U,vec2(clamp(x,.002,.998),.25)).r;}
float wv(float x){return texture(U,vec2(clamp(x,.002,.998),.75)).r*2.-1.;}
float gone(float x,float y){return texture(Y,vec2(clamp(x,.01,.99),fract(Yo-y*.8125))).r;}
vec3 was(vec2 u){return texture(P,u).rgb;}
vec3 pal(float t){t=fract(t)*4.;int i=int(t);return mix(C[i],C[(i+1)%4],smoothstep(0.,1.,fract(t)));}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h22(vec2 p){return vec2(h2(p),h2(p+37.7));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=rot(.6)*p*2.03+3.1;a*=.5;}return s;}
float line(float d,float w){float v=w/(abs(d)+w*.4);return v*sqrt(v)*.75;}
`;
const TAIL = `
void main(){vec2 uv=gl_FragCoord.xy/R,p=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);vec3 c=look(uv,p);vec3 q=was(uv);c=max(c,q*D-.004);O=vec4(mix(q,min(c,vec3(3.)),A),1.);}`;
// a feedback scene bends the last picture and draws on top of it
const L = [
['Wormhole', `vec3 look(vec2 uv,vec2 p){float r=length(p),a=atan(p.y,p.x);vec2 q=p*(.965-.035*B-.02*K);q*=rot(.012*sin(S*.35)+.02*K*sin(N*1.7));q+=.012*vec2(ns(p*2.+S*.3)-.5,ns(p*2.-S*.3+9.)-.5);
 vec3 c=was((q*min(R.x,R.y)/R)*.5+.5)*(.945-.02*r)-.004;float s=abs(a)/3.14159;float w=.34+.2*B+wv(s)*.16;c+=pal(s*.5+S*.05)*line(r-w,.009+.008*K)*.34;float w2=.12+.1*M+wv(1.-s)*.07;c+=pal(s*.5+S*.05+.5)*line(r-w2,.006)*.26;c+=pal(S*.09)*K*.05*smoothstep(.4,0.,r);return c;}`],
['Night drive', `vec3 look(vec2 uv,vec2 p){float hz=-.08;vec3 c=mix(C[1]*.55,C[0]*.12,clamp((p.y-hz)*.95,0.,1.));c+=C[2]*.5*exp(-abs(p.y-hz)*5.)*(.6+.7*B);
 vec2 st=floor(p*90.);c+=step(.9965,h2(st))*step(hz+.1,p.y)*(.5+.5*sin(T*3.+h2(st)*40.))*(.6+H);
 vec2 sp0=p-vec2(0.,hz+.42);float sr=.4+.05*K;float d=length(sp0);float cut=step(.0,sin(sp0.y*46.-S*3.)+.35+sp0.y*5.);if(d<sr)c=mix(c,mix(C[2],C[3],clamp(sp0.y/sr*.5+.5,0.,1.))*(1.1+.5*K),max(cut,step(.12,sp0.y)));c+=C[2]*.22*exp(-max(d-sr,0.)*5.)*(.7+B);
 float mn=9.;for(int i=26;i>0;i--){float z=float(i)-fract(S*2.2);float X=p.x*z*.34;float ax=abs(X);float e=smoothstep(.42,1.5,ax);float yy=float(i)/26.;float ht=gone(fract(ax*.21+h1(floor(ax*2.))*.02),1.-yy)*1.25*e+.3*e*ns(vec2(X*3.,floor(S*2.2)+float(27-i)*-1.+40.));float ly=hz-1.05/z+ht*4.4/(z+1.);if(p.y<ly){vec3 g=mix(C[0]*.05,C[1]*.16,exp(-z*.12));float ed=line(p.y-ly,.005+.003*K)*.42;float zp=1.05/max(hz-p.y,.02);float gx=line(fract(p.x*zp*1.02)-.5,.012+.006*zp)*.13*smoothstep(26.,8.,zp);c=g+pal(.35+ht*.35+S*.02)*(ed*(1.25-yy*.8)+gx*smoothstep(1.4,.2,ax)*2.*(1.-yy));}}
 return c;}`],
['Lava lamp', `vec3 look(vec2 uv,vec2 p){p.x+=.05*sin(p.y*3.+S);float f=0.;vec2 g=vec2(0);vec3 m=vec3(0);for(int i=0;i<11;i++){float k=float(i),e=sp(k/11.*.8+.02);vec2 q=vec2(sin(S*.31*(1.+h1(k))+k*2.4)*(.75*max(R.x/R.y,1.)*.75),mod(S*(.12+.12*h1(k+3.))+h1(k+9.)*3.2,3.2)-1.6);float r=.1+.1*h1(k+5.)+.2*e+.04*K;vec2 d=p-q;float v=r*r/(dot(d,d)+.002);f+=v;g+=d*v/(dot(d,d)+.01);m+=pal(k*.13+S*.02)*v;}
 m/=max(f,.001);vec3 bg=mix(C[0]*.16,C[1]*.3,uv.y+.2*sin(S*.3))+C[2]*.12*B*smoothstep(1.4,.0,length(p));float e=smoothstep(.95,1.1,f);float iv=1./max(f,1.);vec3 n=vec3(normalize(g+1e-5)*sqrt(iv),sqrt(1.-iv));float li=max(dot(n,normalize(vec3(-.45,.75,.5))),0.);vec3 c=mix(bg,m*(.3+1.05*li)+pow(max(dot(n,normalize(vec3(-.3,.5,.85))),0.),40.)*.8,e);c+=m*exp(-abs(f-1.)*7.)*(.2+.8*K);c+=m*.12*clamp(f,0.,1.);return c;}`],
['Hyperspace', `vec3 look(vec2 uv,vec2 p){float r=length(p),a=atan(p.y,p.x);vec3 c=was(.5+(uv-.5)*(.955-.05*K))*.86;for(int i=0;i<5;i++){float k=float(i);float cells=26.+k*14.;float ca=floor((a/TAU+.5)*cells),id=ca+k*97.;float ph=fract(h1(id)*7.+S*(.24+.2*h1(id+2.)));float rr=ph*ph*2.3;float len=.02+.3*ph*(.35+B);float da=(fract((a/TAU+.5)*cells)-.5)/cells*TAU*r;float s=smoothstep(.007+.009*ph,0.,abs(da))*smoothstep(rr-len,rr,r)*step(r,rr);float e=sp(fract(h1(id+5.)));c+=s*mix(pal(h1(id+8.)+S*.03),vec3(1),.35)*(.25+1.5*e)*ph*1.7;}
 c+=pal(S*.05)*(.03+.2*K)*.05/(r*r*3.+.05);c+=C[2]*.05*fbm(vec2(a*2.,1./(r+.2)+S))*V;return c;}`],
['Scope', `vec3 look(vec2 uv,vec2 p){vec2 q=p*(.985-.012*K)*rot(.006*sin(S*.2));vec3 c=was((q*min(R.x,R.y)/R)*.5+.5)*.9-.003;vec2 l=vec2(wv(0.),wv(.13));float d=9.,at=0.;for(int i=1;i<=84;i++){float t=float(i)/84.*.85;vec2 n=vec2(wv(t),wv(t+.13))*(.95+.25*K);if(i==1)l=n;vec2 pa=p-l,ba=n-l;float h=clamp(dot(pa,ba)/(dot(ba,ba)+1e-5),0.,1.);float e=length(pa-ba*h);if(e<d){d=e;at=t;}l=n;}
 c+=pal(at*.8+S*.06)*line(d,.012+.009*K)*.42;float y=abs(p.y)-.82;c+=pal(uv.x*.6+S*.05)*line(y-wv(uv.x)*.1,.007)*.3;return c;}`],
['Black hole', `vec3 look(vec2 uv,vec2 p){p*=rot(.25*sin(S*.1));float r=length(p),rs=.3+.05*B;vec3 c=vec3(0);vec2 st=p*(1.+.18/(r*r+.05));vec2 id=floor(st*60.+S*.4);c+=step(.992,h2(id))*(.4+H)*vec3(.9,.95,1.)*step(rs,r);
 for(int k=0;k<2;k++){vec2 q=k==0?vec2(p.x,p.y*3.4):vec2(p.x,(abs(p.y)-.02)*1.02);float d=length(q);float a=atan(q.y,q.x);float sw=fbm(vec2(a*1.6+S*.9-4./(d+.3),d*6.-S*.5))+.5*fbm(vec2(a*5.-S*1.7,d*16.));float band=k==0?smoothstep(rs*1.05,rs*1.5,d)*smoothstep(1.7,.45,d):smoothstep(rs*1.03,rs*1.12,d)*smoothstep(rs*1.75,rs*1.1,d)*.8;float e=sp(clamp((d-rs)*.7,0.,1.));float dop=.65+.5*sin(a+1.2);float hide=k==0&&p.y>0.&&r<rs?0.:1.;c+=pal(.1+d*.45-S*.03)*band*sw*(.6+1.9*e+.7*K)*dop*hide*1.15;}
 if(r<rs){float fr=step(p.y,0.);c*=fr;}c+=mix(C[3],vec3(1),.5)*line(r-rs*1.03,.004+.005*K)*.35;float a=atan(p.y,p.x);float ray=sp(abs(a)/3.1416);c+=pal(abs(a)*.2+S*.04)*ray*ray*exp(-(r-rs)*2.6)*smoothstep(rs,rs+.1,r)*.55;return c;}`],
['Julia', `vec3 look(vec2 uv,vec2 p){p*=rot(S*.07);p*=.92-.2*B-.05*K;float a=S*.11;vec2 k=.7885*vec2(cos(a),sin(a))*(.97+.05*sin(S*.23)+.03*M),z=p;float n=0.,tr=9.,m=0.;for(int i=0;i<70;i++){z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+k;m=dot(z,z);tr=min(tr,abs(z.x*z.y)+.05*abs(m-.4));if(m>40.)break;n+=1.;}
 float s=n-log2(max(log2(max(m,1.001)),.001))+2.;float e=sp(clamp(s/26.,0.,1.));vec3 c=pal(s*.085-S*.12)*(.05+1.1*e+.022*s)*(.55+.45*sin(s*1.6-S*2.));if(n>69.){float w=.5+.5*sin(log(tr+.0008)*7.+S*2.5);c=pal(log(tr+.0008)*.35+S*.06)*(.06+w*w*(.45+.9*B));}c+=pal(.5+S*.05)*exp(-tr*26.)*(.25+.9*K);return c*smoothstep(0.,3.,s+3.);}`],
['Ink', `vec3 look(vec2 uv,vec2 p){float e=.01;vec2 q=p*1.7+vec2(0,S*.12);float n=fbm(q+S*.13),nx=fbm(q+vec2(e,0)+S*.13),ny=fbm(q+vec2(0,e)+S*.13);vec2 v=vec2(ny-n,n-nx)/e;v+=.35*vec2(-p.y,p.x)*(.3+M);vec2 o=p-v*(.0065+.013*V);vec3 c=was((o*min(R.x,R.y)/R)*.5+.5);c=mix(c,vec3(dot(c,vec3(.33))),-.012)*(.99);c-=.0026;
 for(int i=0;i<4;i++){float k=float(i),b=N-k*0.;vec2 at=(h22(vec2(floor(b)+k*3.7,k))-.5)*vec2(R.x/min(R.x,R.y),R.y/min(R.x,R.y))*1.5;float d=length(p-at-.05*v);float s=(.04+.1*sp(.08+k*.24));c+=pal(h1(floor(b)+k))*smoothstep(s,0.,d)*(.09+.6*K)*(.4+sp(.08+k*.24));}return max(c,0.);}`],
['Speaker', `vec3 look(vec2 uv,vec2 p){float r=length(p),a=atan(p.x,p.y);vec3 c=was(.5+(uv-.5)*(1.-.02-.04*K))*.55-.01;float n=48.,s=abs(a)/3.14159,b=(floor(s*n)+.5)/n,f=abs(fract(s*n)-.5);float e=sp(b*.92+.02);float r0=.4+.07*B;float seg=(r-r0)/.056;float on=step(floor(seg),floor(e*13.))*step(0.,seg)*smoothstep(.42,.36,f)*smoothstep(.5,.36,abs(fract(seg)-.5));c=max(c,pal(b*.55+S*.04+floor(seg)*.02)*on*(1.+.5*K));float cap=smoothstep(.02,.004,abs(r-r0-.056*(e*13.+1.2)))*smoothstep(.42,.36,f);c+=vec3(1)*cap*.7;
 float cone=smoothstep(r0-.02,r0-.03,r);vec3 k=mix(C[0]*.18,C[1]*.55,smoothstep(0.,r0,r))*(.6+.4*sin(r*90.-K*7.));k+=pal(S*.05)*line(r-r0*.42-wv(s)*.05,.004)*.4;k+=C[3]*smoothstep(r0*.3,0.,r)*(.25+1.*K);c=mix(c,k,cone);c+=pal(S*.05+.3)*line(r-r0+.02,.004)*.3;return c;}`],
['Crystal cave', `float mp(vec3 q,out float g){q.xy*=rot(q.z*.18+S*.05);vec3 u=q;u.z=mod(u.z,3.)-1.5;u.xy=abs(u.xy);float s=1.;for(int i=0;i<4;i++){u=abs(u)-vec3(.62,.7,.5)*(1.+.08*B);if(u.x<u.y)u.xy=u.yx;u.xy*=rot(.52+.12*sin(S*.13));u*=1.32;s*=1.32;}float d=(length(u.xz)-.12)/s;g=length(u.yz)/s;return max(d,.95-length(q.xy)*1.35+.18*K*0.);}
 vec3 look(vec2 uv,vec2 p){vec3 ro=vec3(0,0,S*1.5),rd=normalize(vec3(p,1.25-.18*K));rd.xy*=rot(S*.06);float t=.1;vec3 c=vec3(0);for(int i=0;i<44;i++){float g;float d=mp(ro+rd*t,g);float e=sp(fract(t*.085)*.85);c+=pal(t*.07+S*.04)*(.0042+.03*e*e)/(abs(d)+.018)*exp(-t*.24)*.3;t+=max(abs(d)*.72,.018);if(t>14.)break;}c+=C[2]*K*.05;c=pow(c,vec3(1.75))*1.15;return c;}`],
['Fireworks', `vec3 look(vec2 uv,vec2 p){vec3 c=was(uv+vec2(0,.0011))*.925;for(int j=0;j<4;j++){float n=N-float(j);if(n<1.)continue;float ag=.05+(j==0?1.-K:1.)*.35+float(j)*.5+(j==0?0.:.35*(1.-K));vec2 o=(h22(vec2(n,3.1))-vec2(.5,.36))*vec2(R.x,R.y)/min(R.x,R.y)*vec2(1.5,1.2);float sz=.45+.55*h1(n+.7);float tr=exp(-ag*1.7);if(length(p-o)>1.6*sz)continue;for(int i=0;i<34;i++){float k=float(i),a=k*2.39996,sq=sqrt((k+.5)/34.);vec2 v=vec2(cos(a),sin(a))*sq*sz*(1.-exp(-ag*4.6));vec2 q=p-o-v+vec2(0,.16*ag*ag);float d=length(q);c+=mix(pal(h1(n)+.12*step(17.,k)),vec3(1),.25)*.00042/(d*d+.00016)*tr*(.3+.7*h1(k+n))*smoothstep(0.,.22,ag);}}
 float x=uv.x*36.,b=(floor(x)+.5)/36.;float e=sp(b*.9)*.34;float bd=step(uv.y,e)*smoothstep(.45,.38,abs(fract(x)-.5));c=max(c,pal(b*.5+S*.03)*bd*(.5+uv.y*1.6));return c;}`],
['Liquid chrome', `float hh(vec2 q){float w=ns(q*.9+vec2(S*.16,-S*.1));float x=ns(q*.8+2.3*w+vec2(-S*.08,S*.13));return .62*x+.38*ns(q*1.5+2.*x+S*.1);}
 vec3 look(vec2 uv,vec2 p){vec2 q=p*(1.15-.12*K);float e=.02;float a=hh(q),x=hh(q+vec2(e,0)),y=hh(q+vec2(0,e));vec3 n=normalize(vec3((a-x)/e,(a-y)/e,.95-.35*B));vec3 r=reflect(vec3(0,0,-1),n);float b=r.y*.5+.5;float s=sin(b*14.+a*12.+S*.9)*.5+.5;vec3 c=mix(C[0]*.12,pal(b*.8+a*.6+S*.03),pow(s,1.7));c+=pow(max(dot(n,normalize(vec3(-.4,.7,.6))),0.),60.)*(1.6+K)*mix(C[3],vec3(1),.6);float g=sp(clamp(a*1.25-.15,0.,1.));c*=.45+1.4*g;c+=C[2]*.2*K*s;return c;}`],
['Stained glass', `vec3 look(vec2 uv,vec2 p){float r=length(p),a=atan(p.y,p.x)+S*.05;float sg=TAU/8.;a=abs(mod(a,sg)-sg*.5);vec2 q=vec2(cos(a),sin(a))*r*(3.1-.35*K);q.x-=S*.22;vec2 i=floor(q),f=fract(q);float d1=9.,d2=9.;vec2 id=vec2(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+.42*sin(S*.6+TAU*h22(i+g));float d=length(g+o-f);if(d<d1){d2=d1;d1=d;id=i+g;}else if(d<d2)d2=d;}
 float e=sp(h2(id)*.85+.02);float ed=d2-d1;vec3 g=pal(h2(id+4.)*2.+S*.03);g*=g*1.5+.1;vec3 c=g*(.22+2.6*e*e+.18*K)*(1.-.45*d1)+g*.35*e*exp(-d1*5.);c*=smoothstep(.03,.075,ed);c+=pal(r*.4-S*.06)*line(ed-.03,.012)*.08*(1.+2.*K);c+=C[3]*exp(-r*7.)*(.3+1.1*K);return c;}`]];
/* the last step: mirrors, glow, words, colour splitting and a soft roll-off, so bright parts never turn into a white screen */
const POST = `#version 300 es
precision highp float;uniform vec2 R;uniform float T,K,B,V,Mi,Gl,Ch,Wo,Ca,Fl,Wa;uniform vec3 C[4];uniform sampler2D P,G,X;out vec4 O;
vec2 fold(vec2 p){if(Mi<.5)return p;if(Mi<1.5){p.x=abs(p.x);return p;}if(Mi<2.5)return abs(p);float n=Mi<3.5?6.:Mi<4.5?8.:12.;float a=atan(p.y,p.x),s=6.2831853/n;a=abs(mod(a+T*.04,s)-s*.5);return vec2(cos(a),sin(a))*length(p);}
void main(){float m=min(R.x,R.y);vec2 p=(gl_FragCoord.xy*2.-R)/m;vec2 q=fold(p*(1.-.035*K*(1.-Ca)));vec2 u=q*m/R*.5+.5;u=1.-abs(1.-mod(u,2.));vec2 d=(u-.5)*Ch*(.3+K)*.013;vec3 c=vec3(texture(P,u+d).r,texture(P,u).g,texture(P,u-d).b);vec3 g=texture(G,u).rgb;c+=g*Gl*(.75+.5*K);
 if(Wo>.5){vec2 w=p*(1.-.09*K);w.y+=.02*sin(w.x*3.+T*1.6)*Wa;vec2 t=w*vec2(.5*m/R.x*max(1.,R.x/m*.62),1.)*vec2(1.,.5*1.)+.5;t.y=(w.y*.5*(m/R.x)*4.*max(1.,R.x/m*.62))+.5;if(all(greaterThan(t,vec2(0)))&&all(lessThan(t,vec2(1)))){float o=.0028*(.3+K);float a=texture(X,t).r,r=texture(X,t+vec2(o,0)).r,b=texture(X,t-vec2(o,0)).r,s=texture(X,t).g;c=mix(c,c*.18,s);c+=vec3(r,a,b)*(.95+.35*K);}}
 float l=dot(c,vec3(.25,.6,.15));c=max(mix(vec3(l),c,1.45),0.);c=1.-exp(-c*1.28);c*=1.-.32*pow(length(p*m/R),2.4);c*=Fl;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+T)*43758.5)-.5)*.018;O=vec4(c,1.);}`;
const DOWN = `#version 300 es
precision highp float;uniform vec2 R;uniform sampler2D P;out vec4 O;void main(){vec2 u=gl_FragCoord.xy/R,e=.5/R;vec3 c=(texture(P,u+e).rgb+texture(P,u-e).rgb+texture(P,u+vec2(e.x,-e.y)).rgb+texture(P,u+vec2(-e.x,e.y)).rgb)*.25;float l=max(c.r,max(c.g,c.b));O=vec4(c*smoothstep(.32,1.05,l),1.);}`;
const BLUR = `#version 300 es
precision highp float;uniform vec2 R,Di;uniform sampler2D P;out vec4 O;void main(){vec2 u=gl_FragCoord.xy/R,d=Di/R;vec3 c=texture(P,u).rgb*.227;c+=(texture(P,u+d*1.385).rgb+texture(P,u-d*1.385).rgb)*.316;c+=(texture(P,u+d*3.231).rgb+texture(P,u-d*3.231).rgb)*.0703;O=vec4(c,1.);}`;
const PALETTES = [['Camp', '#2b1a5e', '#ff4f8b', '#ff9f45', '#ffd23f'], ['Neon', '#1b0c4f', '#ff2fd0', '#22e0ff', '#f2ff3a'], ['Aurora', '#0a2350', '#18e0a0', '#7a5cff', '#6affb0'], ['Embers', '#2a0810', '#e0261f', '#ff8a1f', '#ffd23a'], ['Deep sea', '#061a4a', '#0f6bff', '#19d8d0', '#7fe8ff'], ['Sweet shop', '#5a2a86', '#ff7ab8', '#7ad8ff', '#ffe066'], ['Jungle', '#0b2a1a', '#4ad03a', '#d8f23a', '#ff6a3a'], ['Moonlight', '#12163a', '#6a78c8', '#b9c6ff', '#ffffff'], ['All of them', '', '', '', '']];
return {list: L.map(([name, code]) => ({name, src: HEAD + code + TAIL})), POST, DOWN, BLUR, PALETTES, VERT: `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`};
})();
