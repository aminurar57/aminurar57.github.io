/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE.
   clouds.c: makes the clouds in the Bougainvillea scene. The site doesn't need it to run.
   gcc -O3 -march=native -ffast-math -fopenmp clouds.c -o clouds -lm
   ./clouds 2048 1024 -.12 c0.bin   (a clear evening)      ./clouds 2048 1024 .20 c1.bin   (a cloudy one)
   Each .bin holds three floats a pixel: how solid, sunlight, skylight. Stack them, keep the first, take the square root of the second over 4 and of the third over .8, and save as loud/bougainvillea-clouds.webp. */
// real 3D clouds, ray by ray, lit by a low sun behind them. Output per pixel: how solid, how much sun, how much sky.
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <omp.h>
typedef float F; static inline F fr(F x){return x-floorf(x);} static inline F cl(F x,F a,F b){return x<a?a:x>b?b:x;} static inline F ss(F a,F b,F x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline unsigned hs(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static const F G[12][3]={{1,1,0},{-1,1,0},{1,-1,0},{-1,-1,0},{1,0,1},{-1,0,1},{1,0,-1},{-1,0,-1},{0,1,1},{0,-1,1},{0,1,-1},{0,-1,-1}};
static inline F gr(int x,int y,int z,F a,F b,F c){const F*g=G[hs(x,y,z)%12];return g[0]*a+g[1]*b+g[2]*c;}
static F pn(F x,F y,F z){int X=floorf(x),Y=floorf(y),Z=floorf(z);x-=X;y-=Y;z-=Z;F u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10),w=z*z*z*(z*(z*6-15)+10);
#define L(a,b,t) ((a)+((b)-(a))*(t))
 return L(L(L(gr(X,Y,Z,x,y,z),gr(X+1,Y,Z,x-1,y,z),u),L(gr(X,Y+1,Z,x,y-1,z),gr(X+1,Y+1,Z,x-1,y-1,z),u),v),L(L(gr(X,Y,Z+1,x,y,z-1),gr(X+1,Y,Z+1,x-1,y,z-1),u),L(gr(X,Y+1,Z+1,x,y-1,z-1),gr(X+1,Y+1,Z+1,x-1,y-1,z-1),u),v),w);}
static F wo(F x,F y,F z){int X=floorf(x),Y=floorf(y),Z=floorf(z);F m=9;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){unsigned h=hs(X+i,Y+j,Z+k);F a=X+i+(h&1023)/1023.f-x,b=Y+j+((h>>10)&1023)/1023.f-y,c=Z+k+((h>>20)&1023)/1023.f-z;F d=a*a+b*b+c*c;if(d<m)m=d;}return sqrtf(m);}
F cov,B0=1.15,B1=1.75,C0=4.2,C1=4.5; int kind;
static F low(F x,F y,F z,int fine){F h=(y-B0)/(B1-B0);if(h<0||h>1)return 0;F c=pn(x*.16+7,2.3f,z*.16)*.9f+pn(x*.42,5.1f,z*.42)*.45f; F top=cl(.35f+1.5f*(c+cov),0,1);if(top<=.02f)return 0;F pr=ss(0,.10,h)*ss(top,top*.35f,h);if(pr<=0)return 0;
 F n=pn(x*1.25,y*1.7,z*1.25)*.62f+pn(x*2.6,y*3.2,z*2.6)*.30f;if(fine)n+=(.5f-wo(x*3.6,y*4.2,z*3.6))*.34f+pn(x*7,y*8,z*7)*.13f+pn(x*15,y*16,z*15)*.06f;return cl((c+cov)*1.35f+n*.95f-(1-pr)*1.15f,0,1);}
static F high(F x,F z){F wx=pn(x*.10+3,1,z*.13)*2.2f;F s=pn(x*.13f+wx*.5f,9.2f,z*.55f+wx)*.62f+pn(x*.34f+wx,3.3f,z*1.5f+wx*1.4f)*.34f+pn(x*.9f+wx,6.1f,z*3.8f)*.19f+pn(x*2.4f,8.f,z*8.5f)*.10f+pn(x*6.f,1.2f,z*19.f)*.05f;return cl(s*1.5f+cov*.55f+.02f,0,1);}
int main(int n,char**v){int W=atoi(v[1]),H=atoi(v[2]);cov=atof(v[3]);F XR=2.6,YR=2.7;float*O=calloc(W*H*3,4);F sx=-.62*.62,sy=.30*.62,sz=1;F l=sqrtf(sx*sx+sy*sy+sz*sz);sx/=l;sy/=l;sz/=l;F lx=sx,ly=.11,lz=sz;
#pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){F px=((i+.5f)/W*2-1)*XR,py=(1-(j+.5f)/H)*YR;F dx=px*.62f,dy=py*.62f+.004f,dz=1;F q=sqrtf(dx*dx+dy*dy+dz*dz);dx/=q;dy/=q;dz/=q;F mu=dx*sx+dy*sy+dz*sz;F ph=.55f*(1-.62f*.62f)/powf(1+.62f*.62f-2*.62f*mu,1.5f)+.35f;F T=1,S=0,A=0;
  F t0=B0/dy,t1=B1/dy;if(t0<46){if(t1>50)t1=50;int N=84;F st=(t1-t0)/N,jit=(hs(i,j,3)&1023)/1023.f;F far=1;for(int k=0;k<N&&T>.02f;k++){F t=t0+(k+jit)*st;F x=dx*t,y=dy*t,z=dz*t;F d=low(x,y,z,1);if(d<=.002f)continue;far=expf(-t*.030f);F e=d*far;F od=0;for(int s=1;s<=6;s++){F u=s*s*.022f+.02f;od+=low(x+lx*u,y+ly*u,z+lz*u,s<4)*(2*s-1)*.022f;}
    F bt=expf(-od*9.f)*.72f+expf(-od*2.4f)*.28f;F pw=1-expf(-d*7.f)*.6f;F hh=cl((y-B0)/(B1-B0),0,1);F ab=1-expf(-e*st*7.5f);S+=T*ab*bt*pw*ph;A+=T*ab*(.42f+.58f*hh)*(.75f+.25f*expf(-od*1.5f));T*=1-ab;}}
  F t=C0/dy;if(t<70){F d=high(dx*t,dz*t)*expf(-t*.016f);F ab=1-expf(-d*d*2.1f-d*.25f*0);S+=T*ab*.85f*ph;A+=T*ab*.8f;T*=1-ab;}
  float*o=O+(j*W+i)*3;o[0]=1-T;o[1]=S;o[2]=A;}
 FILE*f=fopen(v[4],"wb");fwrite(O,4,W*H*3,f);fclose(f);}
