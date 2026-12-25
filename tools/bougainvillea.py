# © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE.
# bougainvillea.py: models the flowers in the Bougainvillea scene and renders them with Blender. The site doesn't need it to run.
# pip install bpy numpy scipy pillow opencv-python-headless, then, in an empty folder:
#   python3 bougainvillea.py res=2560 spp=120 out=B seed=34              the branch (about 15 minutes on two cores)
#   python3 bougainvillea.py kind=far res=768 spp=48 out=FA seed=5       the soft one behind it
#   python3 bougainvillea.py kind=near res=512 spp=48 out=NE seed=12     the blossoms by the lens
#   python3 bougainvillea.py kind=petal res=2048 spp=64 out=P seed=21    a petal turning as it falls
#   the clouds, as tools/clouds.c says, into C0.bin and C1.bin
#   python3 bougainvillea.py pack        (writes three .webp files; copy them to loud/ and raise the number after .webp? in garden.js)
import os, sys
HERE=os.getcwd()
if sys.argv[1:]==['pack']:
    import numpy as np,cv2,sys
    from PIL import Image
    def disc(a,r):
        n=int(r)*2+3; y,x=np.mgrid[:n,:n]-(n//2); k=np.clip(r+.5-np.hypot(x,y),0,1).astype('f'); return cv2.filter2D(a,-1,k/k.sum(),borderType=cv2.BORDER_REPLICATE)
    def edge(a,n):   # fade the borders so nothing is cut off hard
        h,w=a.shape[:2]; y=np.minimum(np.arange(h),np.arange(h)[::-1])[:,None]; x=np.arange(w)[None]; return a*np.minimum(np.clip(y/n,0,1),np.clip(x/n,0,1))[...,None]
    for k,name in(('amb','sky'),('sun','sun')):
        C=np.zeros((2560,2560,4),'f'); L=lambda t:np.load(f'{t}_{k}.npy').astype('f')
        b=L('B'); 
        if b.shape[1]!=2560: b=cv2.resize(b,(2560,1920),interpolation=cv2.INTER_CUBIC)
        C[:1856]=b[:1856]; C[1920:2560,:768]=edge(disc(L('FA'),7),20); C[1920:2560,800:1312]=edge(disc(L("NE"),30),40)
        p=L('P')
        for i in range(8): C[1920+256*(i//4):2176+256*(i//4),1344+256*(i%4):1600+256*(i%4)]=p[:,256*i:256*i+256]
        C=C.clip(0,1); im=(np.concatenate([np.sqrt(C[...,:3]),C[...,3:]],2)*255+.5).astype('uint8')
        Image.fromarray(im if k=='amb' else im[...,:3]).save(f'bougainvillea-{name}.webp',quality=86,method=6,exact=True)
    def cl(f,W=2048,H=1024): k=np.fromfile(f,'f').reshape(H,W,3); return np.stack([k[...,0],np.sqrt((k[...,1]/4).clip(0,1)),np.sqrt((k[...,2]/.8).clip(0,1))],2)
    try: Image.fromarray((np.concatenate([cl('C0.bin'),cl('C1.bin')],0).clip(0,1)*255+.5).astype('uint8')).save('bougainvillea-clouds.webp',quality=84,method=6)
    except FileNotFoundError: print('no clouds yet')
    sys.exit()
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from PIL import Image
def veins(N,seed,nv,cells,ang,tert):
    r=np.random.default_rng(seed); y,x=np.mgrid[0:N,0:N]/(N-1.); y=1-y   # y: base 0 to tip 1, x: -1..1
    s=(x-.5)*2
    wob=gaussian_filter(r.normal(size=(N,N)),N/18); wob/=np.abs(wob).max(); wob2=gaussian_filter(r.normal(size=(N,N)),N/30); wob2/=np.abs(wob2).max()
    a=np.abs(s+.02*wob); mid=np.exp(-(a/(.018*(1.25-y)))**2)
    f=(y-ang*a**.85*(1-.25*y))*nv+.35*wob+np.where(s>0,.5,0)
    d=np.abs(f-np.round(f)); fade=np.clip(1-a*.55,0,1)*np.clip((1-y)*3+.2,0,1)
    side=np.exp(-(d/(.055*(1.15-a*.6)))**2)*fade
    P=r.uniform(-.05,1.05,(cells,2)); q=np.stack([(x+.018*wob2).ravel(),(y+.018*wob).ravel()],1); dd,_=cKDTree(P).query(q,k=2); e=(dd[:,1]-dd[:,0]).reshape(N,N)
    net=np.exp(-(e/(.0042))**2)*tert
    v=np.clip(np.maximum(np.maximum(mid,side*.85),net),0,1)
    return gaussian_filter(v,1.1)
Image.fromarray((veins(1024,3,7,900,.62,.42)*255).astype('uint8')).save(HERE+'/v_bract.png')
Image.fromarray((veins(1024,8,8,1300,.45,.3)*255).astype('uint8')).save(HERE+'/v_leaf.png')
import bpy, math, random, sys, numpy as np
from mathutils import Vector, Matrix, Quaternion, noise
A=dict(a.split('=') for a in sys.argv[1:]); RES=int(A.get('res',900)); SPP=int(A.get('spp',48)); PASS=A.get('pass','both'); OUT=A.get('out','t'); KIND=A.get('kind','branch')
random.seed(int(A.get('seed',11))); R=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def mat(name): m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); return m,n,l
def img(p): i=bpy.data.images.load(HERE+'/'+p); i.colorspace_settings.name='Non-Color'; return i
def petal_mat():
    m,n,l=mat('bract'); out=n.new('ShaderNodeOutputMaterial'); uv=n.new('ShaderNodeUVMap'); t=n.new('ShaderNodeTexImage'); t.image=img('v_bract.png'); l.new(uv.outputs[0],t.inputs[0])
    at=n.new('ShaderNodeAttribute'); at.attribute_name='tone'; sep=n.new('ShaderNodeSeparateColor'); l.new(at.outputs['Color'],sep.inputs[0])
    # tone.r: hue between deep magenta and warm pink; tone.g: brightness; uv.y: paler throat
    ra=n.new('ShaderNodeValToRGB'); e=ra.color_ramp.elements; e[0].color=(.70,.018,.30,1); e[1].color=(.93,.120,.36,1); e_=ra.color_ramp.elements.new(.5); e_.color=(.84,.045,.34,1); l.new(sep.outputs[0],ra.inputs[0])
    sx=n.new('ShaderNodeSeparateXYZ'); l.new(uv.outputs[0],sx.inputs[0]); th=n.new('ShaderNodeMapRange'); th.inputs[1].default_value=.0; th.inputs[2].default_value=.42; th.inputs[3].default_value=.55; th.inputs[4].default_value=0; l.new(sx.outputs[1],th.inputs[0])
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; l.new(th.outputs[0],mx.inputs[0]); l.new(ra.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(.97,.52,.50,1)
    vd=n.new('ShaderNodeMix'); vd.data_type='RGBA'; vd.blend_type='MULTIPLY'; k=n.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=.62; l.new(t.outputs[0],k.inputs[0]); l.new(k.outputs[0],vd.inputs[0]); l.new(mx.outputs[2],vd.inputs[6]); vd.inputs[7].default_value=(.50,.16,.42,1)
    # each bract has its own brightness, and thin cloudy patches like real paper
    nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=9; nz.inputs['Detail'].default_value=5; gp=n.new('ShaderNodeNewGeometry'); l.new(gp.outputs['Position'],nz.inputs['Vector']); mr=n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.3; mr.inputs[2].default_value=.7; mr.inputs[3].default_value=.80; mr.inputs[4].default_value=1.14; l.new(nz.outputs[0],mr.inputs[0])
    tb=n.new('ShaderNodeMapRange'); tb.inputs[3].default_value=.72; tb.inputs[4].default_value=1.12; l.new(sep.outputs[1],tb.inputs[0]); mu=n.new('ShaderNodeMath'); mu.operation='MULTIPLY'; l.new(mr.outputs[0],mu.inputs[0]); l.new(tb.outputs[0],mu.inputs[1]); hv=n.new('ShaderNodeHueSaturation'); l.new(mu.outputs[0],hv.inputs['Value']); ag=n.new('ShaderNodeMix'); ag.data_type='RGBA'; l.new(sep.outputs[2],ag.inputs[0]); l.new(vd.outputs[2],ag.inputs[6]); ag.inputs[7].default_value=(.96,.50,.60,1); l.new(ag.outputs[2],hv.inputs['Color'])
    bu=n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=.012; l.new(t.outputs[0],bu.inputs['Height'])
    df=n.new('ShaderNodeBsdfDiffuse'); tr=n.new('ShaderNodeBsdfTranslucent'); gl=n.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.42
    for q in(df,tr): l.new(hv.outputs[0],q.inputs['Color']); l.new(bu.outputs[0],q.inputs['Normal'])
    l.new(bu.outputs[0],gl.inputs['Normal']); a=n.new('ShaderNodeMixShader'); a.inputs[0].default_value=.70; l.new(df.outputs[0],a.inputs[1]); l.new(tr.outputs[0],a.inputs[2]); b=n.new('ShaderNodeMixShader'); b.inputs[0].default_value=.055; l.new(a.outputs[0],b.inputs[1]); l.new(gl.outputs[0],b.inputs[2]); l.new(b.outputs[0],out.inputs[0]); return m
def leaf_mat():
    m,n,l=mat('leaf'); out=n.new('ShaderNodeOutputMaterial'); uv=n.new('ShaderNodeUVMap'); t=n.new('ShaderNodeTexImage'); t.image=img('v_leaf.png'); l.new(uv.outputs[0],t.inputs[0]); at=n.new('ShaderNodeAttribute'); at.attribute_name='tone'; sep=n.new('ShaderNodeSeparateColor'); l.new(at.outputs['Color'],sep.inputs[0])
    ra=n.new('ShaderNodeValToRGB'); e=ra.color_ramp.elements; e[0].color=(.030,.090,.022,1); e[1].color=(.120,.215,.040,1); l.new(sep.outputs[0],ra.inputs[0]); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; k=n.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=.6; l.new(t.outputs[0],k.inputs[0]); l.new(k.outputs[0],mx.inputs[0]); l.new(ra.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(.20,.30,.09,1)
    bu=n.new('ShaderNodeBump'); bu.invert=True; bu.inputs['Strength'].default_value=.4; bu.inputs['Distance'].default_value=.012; l.new(t.outputs[0],bu.inputs['Height']); df=n.new('ShaderNodeBsdfDiffuse'); tr=n.new('ShaderNodeBsdfTranslucent'); gl=n.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.33
    for q in(df,tr): l.new(mx.outputs[2],q.inputs['Color']); l.new(bu.outputs[0],q.inputs['Normal'])
    l.new(bu.outputs[0],gl.inputs['Normal']); a=n.new('ShaderNodeMixShader'); a.inputs[0].default_value=.42; l.new(df.outputs[0],a.inputs[1]); l.new(tr.outputs[0],a.inputs[2]); b=n.new('ShaderNodeMixShader'); b.inputs[0].default_value=.06; l.new(a.outputs[0],b.inputs[1]); l.new(gl.outputs[0],b.inputs[2]); l.new(b.outputs[0],out.inputs[0]); return m
def plain(name,c,tr=.0,rough=.7):
    m,n,l=mat(name); out=n.new('ShaderNodeOutputMaterial'); df=n.new('ShaderNodeBsdfDiffuse'); df.inputs[0].default_value=(*c,1); t=n.new('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value=(*c,1); a=n.new('ShaderNodeMixShader'); a.inputs[0].default_value=tr; l.new(df.outputs[0],a.inputs[1]); l.new(t.outputs[0],a.inputs[2]); l.new(a.outputs[0],out.inputs[0]); return m
MB,ML,MS,MT,MF=petal_mat(),leaf_mat(),plain('stem',(.105,.052,.032)),plain('tube',(.62,.20,.24),.3),plain('star',(.95,.86,.62),.35); MG=plain('green',(.16,.13,.05))
MATS=[MB,ML,MS,MT,MF,MG]
V=[];F=[];UV=[];TN=[];MI=[]
def patch(M,L,W,mi,cup,curl,rip,shape,tone,nu=22,nv=34):
    """a petal or a leaf: y runs from base to tip, z is the inner face"""
    b=len(V); p1,p2=R(0,6.28),R(0,6.28); pk=shape[0]/(shape[0]+shape[1]); mxw=pk**shape[0]*(1-pk)**shape[1]; asy=R(-.10,.10); tw=R(-.40,.40); sd=R(0,900); bend=R(-.16,.16)
    for j in range(nv+1):
        t=j/nv; tt=min(max(t,.0015),.9985); w=W*(tt**shape[0]*(1-tt)**shape[1])/mxw*(1+(.07 if mi==0 else .03)*noise.noise((t*4.2,sd,0)))
        for i in range(nu+1):
            s=i/nu*2-1; x=s*w*(1+asy*s); y=L*(t-.05*(abs(s)**1.7)*(1-t)*(1 if mi==0 else .5))
            z=curl*L*math.sin(math.pi*.5*t)**2+cup*w*(abs(s)**1.6)+rip*L*(abs(s)**2.2)*(math.sin(t*8.5+p1+s*1.2)+.6*math.sin(t*15+p2-s))*math.sin(math.pi*min(1,t*1.1))-.06*w*math.exp(-(s*7)**2)
            z+=tw*s*w*t; x+=bend*L*t*t*.5
            if mi==0: z+=L*(.050*noise.noise((s*1.5+t*1.1,t*2.2,sd))+.022*noise.noise((abs(s)*4.6-t*3.2,t*6.5,sd+3))+.009*noise.noise((abs(s)*11-t*8,t*15,sd+7)))*min(1,t*4)
            else: z+=L*.018*noise.noise((abs(s)*5-t*4,t*7,sd))
            V.append(M@Vector((x,y,z))); UV.append((s*w/W*.5+.5,t)); TN.append(tone)
    n=nu+1
    for j in range(nv):
        for i in range(nu): F.append((b+j*n+i,b+j*n+i+1,b+(j+1)*n+i+1,b+(j+1)*n+i)); MI.append(mi)
def tube(pts,rad,mi,k=8,tone=(.5,.5,.5)):
    b=len(V); up=Vector((.13,.31,.94)).normalized()
    for i,p in enumerate(pts):
        d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized(); a=d.cross(up).normalized(); c=d.cross(a)
        for q in range(k): th=q/k*2*math.pi; V.append(p+(a*math.cos(th)+c*math.sin(th))*rad(i/(len(pts)-1))); UV.append((q/k,i/len(pts))); TN.append(tone)
    for i in range(len(pts)-1):
        for q in range(k): F.append((b+i*k+q,b+i*k+(q+1)%k,b+(i+1)*k+(q+1)%k,b+(i+1)*k+q)); MI.append(mi)
def frame(ax,roll=None):
    ax=ax.normalized(); h=Vector((0,0,1)) if abs(ax.z)<.9 else Vector((1,0,0)); x=h.cross(ax).normalized(); z=x.cross(ax).normalized(); m=Matrix((x,ax,z)).transposed(); return m@Matrix.Rotation(R(0,6.28) if roll is None else roll,3,'Y')
def basis(y,z):   # columns: x, y (length), z (inner face)
    y=y.normalized(); z=(z-y*z.dot(y)).normalized(); x=y.cross(z); return Matrix((x,y,z)).transposed()
def floret(p,ax,size,young=0):
    m=frame(ax); op=math.radians(R(24,58)-14*young); hue=min(1,max(0,HUE+R(-.28,.28)))
    for k in range(3):
        th=k*2.0944+R(-.16,.16); rad=m@Vector((math.cos(th),0,math.sin(th))); a=m@Vector((0,1,0)); o=op+R(-.20,.20); y=a*math.cos(o)+rad*math.sin(o); inn=-rad*math.cos(o)+a*math.sin(o); L=size*R(.84,1.14)
        M=Matrix.Translation(p+rad*size*.035)@basis(y,inn).to_4x4(); patch(M,L,L*R(.39,.46),0,R(.08,.42),-R(-.04,.30),R(.012,.030),(.46,.92),(min(1,max(0,hue+R(-.12,.12))),R(.15,1),AGE*R(.6,1)))
    for k in range(3):   # the true flowers: a slim tube with a cream star
        th=k*2.0944+.3; rad=m@Vector((math.cos(th),0,math.sin(th))); a=m@Vector((0,1,0)); d=(a+rad*R(.12,.34)).normalized(); l=size*R(.42,.58); q=p+rad*size*.05; pts=[q+d*l*i/5+rad*size*.02*math.sin(i/5*3) for i in range(6)]; tube(pts,lambda t:size*(.016+.012*t),3)
        if R(0,1)<.72:
            e=pts[-1]; f=frame(d); c=len(V); V.append(e+d*size*.004); UV.append((.5,.5)); TN.append((.5,.5,.5)); rr=size*R(.062,.082)
            for i in range(20): r2=rr*(1 if i%4 in(0,1) else .74 if i%4==3 else .74); th2=i/20*6.283; V.append(e+f@Vector((math.cos(th2)*r2,size*.014,math.sin(th2)*r2))); UV.append((.5,.5)); TN.append((.5,.5,.5))
            for i in range(20): F.append((c,c+1+i,c+1+(i+1)%20)); MI.append(4)
def leaf(p,ax,size,face):
    ax=ax.normalized(); st=p+ax*size*.22; tube([p,p+ax*size*.12+Vector((0,-.004,0)),st],lambda t:.007,5,6); M=Matrix.Translation(st)@basis(ax,face).to_4x4(); patch(M,size,size*R(.27,.33),1,R(.10,.34),-R(.05,.24),R(.004,.014),(.62,.86),(R(0,1),R(0,1),0))
def bez(P,n):
    P=[Vector(p) for p in P]; out=[]
    for i in range(len(P)-1):
        p0=P[max(i-1,0)];p1=P[i];p2=P[i+1];p3=P[min(i+2,len(P)-1)]
        for k in range(n): t=k/n; out.append(.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    return out+[P[-1]]
CAM=Vector((0,0,1)); HUE=.45; AGE=0.
def cluster(p,d,n,size,spread=1.):
    """a spray of florets at the end of a short twig: a loose ball, open towards us"""
    global AGE
    for i in range(n):
        u=(i+.5)/n; th=i*2.39996+R(-.3,.3); el=1-1.75*u if n>1 else .2; rr=math.sqrt(max(0,1-el*el)); a=Vector((rr*math.cos(th),rr*math.sin(th),el)); ax=(d*.42*spread+a*1.05+Vector((0,-.12,.34))).normalized()
        AGE=R(.25,.8) if R(0,1)<.10 else 0.; q=p+ax*size*R(.34,.80)*(1 if n>1 else .3); tube([p,p+(q-p)*.5+Vector((0,-.014,0)),q],lambda t:.0075,5,6); floret(q,ax,size*R(.84,1.12),1 if R(0,1)<.12 else 0)
    AGE=0.
def buds(p,d,n,size):   # what hasn't opened yet: small, folded, at the very tip
    for i in range(n):
        a=Vector((R(-1,1),R(-1,1),R(-.5,1))).normalized(); ax=(d*1.3+a*.7).normalized(); q=p+ax*size*R(.3,.8); tube([p,q],lambda t:.005,5,5)
        for k in range(3): th=k*2.0944; m=frame(ax,0); rad=m@Vector((math.cos(th),0,math.sin(th))); o=R(.02,.16); M=Matrix.Translation(q)@basis(ax*math.cos(o)+rad*math.sin(o),-rad).to_4x4(); L=size*R(.40,.62); patch(M,L,L*.27,0,.5,-.05,.01,(.5,.95),(R(.5,.9),R(.6,1),.12),8,12)
def cane(P,r0,t0,nodes,sz,leaves,tipn,lng=(.10,.42),many=(3,6),side=()):
    # a long arching cane: leafy near its base, flowering more and more towards the tip, which bends under the weight
    global HUE,AGE
    main=bez(P,18); N=len(main)-1; at=lambda t:main[min(N,int(t*N))]; dr=lambda t:(main[min(N,int(t*N)+1)]-main[max(0,int(t*N)-1)]).normalized(); tube(main,lambda t:(r0*(1-t)**.9+.006)*(1+.12*math.sin(t*61)+.08*math.sin(t*143+1)),2,12)
    for k in range(nodes):
        u=(k+R(-.3,.3))/nodes; t=min(max(t0+(1-t0)*max(0,u)**.8,t0),.985); d=dr(t); a=k*2.4+R(-.5,.5); sd=Vector((-d.y,d.x,0))*math.cos(a)+Vector((0,0,1))*math.sin(a)*.85; L=R(*lng)*(1.15-.45*t); o=at(t); m1=o+(d*.45+sd*.9)*L*.55; m2=o+(d*.8+sd*.95)*L+Vector((0,-.25*L-.03,0)); tw=bez([o,m1,m2],7); tube(tw,lambda u:.010*(1-u*.5),2,7); HUE=R(.1,.9); n=random.randint(*many); cluster(tw[-1],(tw[-1]-tw[-3]).normalized(),n,sz*R(.80,1.10),1.)
        if R(0,1)<leaves: leaf(o,d*.5+sd*-.8+Vector((0,-.1,R(-.2,.4))),R(.24,.40),CAM*R(.3,1)+Vector((R(-.7,.7),R(.1,.9),0)))
        if R(0,1)<leaves*.7: leaf(tw[len(tw)//2],sd*.8+Vector((R(-.4,.4),R(-.5,.3),R(-.6,.1))),R(.20,.32),CAM*R(.3,1)+Vector((R(-.7,.7),R(.1,.9),0)))
    HUE=.65; cluster(main[-1],dr(1),tipn,sz*.80,1.4); buds(main[-1]+dr(1)*sz*.5,dr(1),5,sz*.8)
    for k in range(int(7*leaves+2)): t=t0*R(.15,1.1); d=dr(t); s_=1 if k%2 else -1; leaf(at(t),d*R(.4,.9)+Vector((-d.y,d.x,0))*s_*R(.5,1)+Vector((0,-.2,R(-.4,.5))),R(.28,.48),CAM*R(.4,1)+Vector((R(-.7,.7),R(.1,.8),0)))
    for (t,Q,k,z,tn) in side: o=at(t); cane([o]+[o+Vector(q) for q in Q],r0*.55,.22,k,sz*z,leaves*.8,tn,(.06,.24),(2,4))
if KIND=='branch':
    cane([(4.7,2.35,-.5),(3.7,2.42,-.3),(2.75,2.20,-.12),(1.95,1.74,.0),(1.25,1.10,.05),(.84,.36,.05)],.034,.36,12,.25,.75,6,(.12,.46),(3,6),
      [(.36,[(-.45,-.02,.05),(-1.02,-.30,.12),(-1.42,-.70,.10)],4,.80,4),(.50,[(.28,-.42,-.22),(.42,-.98,-.34),(.40,-1.52,-.40)],5,.84,4)])
    frameW,cx,cy,asp=4.4,1.35,1.05,.75
elif KIND=='far':   # the one behind, out of focus
    cane([(3.2,1.9,0),(2.3,1.85,0),(1.4,1.55,0),(.6,.95,0),(.22,.35,0),(.02,-.22,0)],.03,.22,13,.27,.5,6,(.10,.36),(3,6)); frameW,cx,cy,asp=3.6,.95,.55,640/768
elif KIND=='near':   # a few blossoms right by the lens
    HUE=.6; tube(bez([(1.2,1.2,-.2),(.5,.75,-.1),(0,.1,0)],10),lambda t:.03,2); cluster(Vector((0,.05,0)),Vector((-.4,-.8,.2)).normalized(),7,.34,1.2); cluster(Vector((.55,.62,-.1)),Vector((-.3,.4,.2)).normalized(),6,.34,1.2); cluster(Vector((-.32,.62,-.2)),Vector((-.8,.3,.2)).normalized(),4,.32,1.2); leaf(Vector((.4,.3,.1)),Vector((.7,-.7,.1)),.5,CAM); leaf(Vector((.2,.8,.1)),Vector((-.1,.9,.1)),.5,CAM); frameW,cx,cy,asp=2.6,.1,.35,640/512
else:   # single petals, turning as they fall
    frameW,cx,cy,asp=8.,0,0,.125
    for i in range(8):
        th=i/8*math.pi*2; M=Matrix.Translation(Vector((-3.5+i,0,0)))@Matrix.Rotation(.5+.35*math.sin(th),4,'Z')@Matrix.Rotation(th*.5+.35,4,'X')@Matrix.Rotation(.5*math.cos(th),4,'Y')@Matrix.Translation(Vector((0,-.36,0))); random.seed(5); patch(M,.74,.29,0,.28,-.16,.02,(.66,.95),(.5,.8,0))
me=bpy.data.meshes.new('b'); me.from_pydata(V,[],F); u=me.uv_layers.new(name='UVMap'); li=np.empty(len(me.loops),'i'); me.loops.foreach_get('vertex_index',li); u.data.foreach_set('uv',np.array(UV,'f')[li].ravel()); c=me.color_attributes.new('tone','FLOAT_COLOR','POINT'); c.data.foreach_set('color',np.c_[np.array(TN,'f'),np.ones(len(TN),'f')].ravel())
for m in MATS: me.materials.append(m)
me.polygons.foreach_set('material_index',MI); me.polygons.foreach_set('use_smooth',[True]*len(F)); me.update(); ob=bpy.data.objects.new('b',me); S.collection.objects.link(ob); print('faces',len(F))
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; D=7.; co.location=(cx,cy,D); cam.lens=36*D/frameW; cam.sensor_width=36
B_={'branch':float(A.get('blur',3)),'far':0,'near':0}.get(KIND,0)
if B_: cam.dof.use_dof=True; cam.dof.focus_distance=D-.12; cam.dof.aperture_fstop=1.0/B_
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; wn=W.node_tree.nodes; wl=W.node_tree.links; bg=wn['Background'] if 'Background' in wn else wn.new('ShaderNodeBackground')
tc=wn.new('ShaderNodeTexCoord'); sx=wn.new('ShaderNodeSeparateXYZ'); wl.new(tc.outputs['Generated'],sx.inputs[0]); mr=wn.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1; mr.inputs[2].default_value=1; mr.inputs[3].default_value=.10; mr.inputs[4].default_value=1.25; wl.new(sx.outputs[1],mr.inputs[0]); wl.new(mr.outputs[0],bg.inputs['Color'])
sun=bpy.data.lights.new('s','SUN'); so=bpy.data.objects.new('s',sun); S.collection.objects.link(so); sun.angle=math.radians(9); sun.energy=6.6
so.rotation_mode='QUATERNION'; so.rotation_quaternion=(-Vector((-.62,-.10,-.78))).to_track_quat('Z','Y') if 0 else Vector((-.52,-.02,-.86)).to_track_quat('Z','Y')   # the light comes from behind, low and to the left
S.render.engine='CYCLES'; C=S.cycles; C.samples=SPP; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=6; C.diffuse_bounces=4; C.transmission_bounces=4; S.render.film_transparent=True; S.render.resolution_x=RES; S.render.resolution_y=round(RES*asp); S.view_settings.view_transform='Raw'; S.render.image_settings.file_format='OPEN_EXR'; S.render.image_settings.color_mode='RGBA'; S.render.image_settings.color_depth='32'
for p in ('amb','sun'):
    if PASS not in(p,'both'): continue
    bg.inputs['Strength'].default_value=1. if p=='amb' else 0.; so.hide_render=p=='amb'; S.render.filepath=f'{HERE}/{OUT}_{p}.exr'; bpy.ops.render.render(write_still=True)
    im=bpy.data.images.load(S.render.filepath); a=np.empty(len(im.pixels),'f'); im.pixels.foreach_get(a); np.save(f'{HERE}/{OUT}_{p}.npy',a.reshape(im.size[1],im.size[0],4)[::-1])
