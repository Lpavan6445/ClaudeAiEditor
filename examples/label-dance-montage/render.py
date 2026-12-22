"""Beat-synced label/dance montage. usage: render.py still t1,t2..|draft|chunk k n"""
import cv2,numpy as np,sys,os,subprocess
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1)
W,H,FPS,DUR=1080,1920,30,14.1; NF=int(DUR*FPS)
K=[.744,2.276,3.808,5.34,6.11,6.87,7.65,8.42,9.18,9.94,10.72,11.49,12.25,13.01]
# out start, anchors(out,src), label, zoom, head-anchor, style
G,V,B,O=[np.array(c,np.float32)/255 for c in ((20,225,140),(150,75,255),(30,125,255),(255,88,34))]
SEG=[
 dict(a=0,   m=[(0,5.18),(.744,5.80),(1.2,6.08),(1.51,6.34)],txt='GPT 6.3 Astra',c=G,z=1.0,push=.035),
 dict(a=1.51,m=[(1.51,7.36),(2.276,7.93),(2.75,8.16),(3.04,8.36)],txt='Fable 5.2',c=V,z=1.0,push=.035),
 dict(a=3.04,m=[(3.04,9.47),(3.808,10.12),(4.25,10.36),(4.57,10.56)],txt='Gemini Neon',c=B,z=1.0,push=.035),
 dict(a=4.57,m=[(4.57,32.56),(5.34,33.23)],txt='Opus 5.6',c=O,z=1.12,push=.12,snap=1),
 dict(a=5.34,m=[(5.34,33.23),(6.11,33.88),(6.87,34.53)],txt='Opus 5.6',c=O,z=1.22,push=.04,dance=1,snap=1),
 dict(a=6.87,m=[(6.87,3000+200.1/30),(7.65,3000+213.9/30)],txt='Opus 5.6',c=O,z=1.03,push=.06,guest=1),
 dict(a=7.65,m=[(7.65,33.23),(8.42,33.88)],txt='Opus 5.6',c=O,z=1.50,push=.05,dance=1,snap=1),
 dict(a=8.42,m=[(8.42,3000+251.1/30),(9.18,3000+264.9/30)],txt='Opus 5.6',c=O,z=1.03,push=.06,guest=1),
 dict(a=9.18,m=[(9.18,21.03),(9.94,21.63),(10.72,22.3)],txt='Opus 5.6',c=O,z=1.22,push=.08,dance=1),
 dict(a=10.72,m=[(10.72,31.35),(11.49,32.05),(12.25,32.62)],txt='Opus 5.6',c=O,z=1.34,push=.05,dance=1,snap=1),
 dict(a=12.25,m=[(12.25,22.93),(13.01,23.53),(14.2,23.82)],txt='Opus 5.6',c=O,z=1.34,push=.14,dance=1),
]
for i,s in enumerate(SEG): s['b']=SEG[i+1]['a'] if i+1<len(SEG) else DUR
def seg(t):
    return max(i for i,s in enumerate(SEG) if t>=s['a']-.012)
def src(s,t):
    x,y=zip(*s['m'])
    if s.get('snap'):   # linger on each pose at the kick, whip through the move between
        j=max(0,min(len(x)-2,sum(t>=v for v in x)-1));u=min(1,max(0,(t-x[j])/(x[j+1]-x[j])))
        u-=.60*np.sin(2*np.pi*u)/(2*np.pi);return float(y[j]+u*(y[j+1]-y[j]))
    return float(np.interp(t,x,y))
@lru_cache(16)
def load(i):
    p=f'hi/{i:05d}.jpg'; F=cv2.imread(p) if os.path.exists(p) else cv2.resize(cv2.imread(f'src/{i+1:05d}.jpg'),None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4)
    A=cv2.resize(cv2.imread(f'mat/{i:05d}.png',0),(1248,2224),interpolation=cv2.INTER_CUBIC)
    return np.dstack([F[...,::-1],A])
@lru_cache(12)
def flows(i):
    a,b=[cv2.cvtColor(cv2.resize(load(j)[...,:3],(624,1112)),7) for j in(i,i+1)]
    d=cv2.DISOpticalFlow_create(2);up=lambda f:cv2.resize(f,(1248,2224))*2
    return up(d.calc(a,b,None)),up(d.calc(b,a,None))
YY,XX=np.mgrid[0:2224,0:1248].astype(np.float32)
def at(ts):
    x=ts*30;i=int(x);f=x-i
    if f<.04:return load(i).astype(np.float32)
    if f>.96:return load(i+1).astype(np.float32)
    a,b=flows(i)
    p=cv2.remap(load(i),XX-a[...,0]*f,YY-a[...,1]*f,1,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    q=cv2.remap(load(i+1),XX-b[...,0]*(1-f),YY-b[...,1]*(1-f),1,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    return p*(1-f)+q*f
def blur(x,s):  # fast wide blur
    k=max(1,int(s/3)); 
    if k==1:return cv2.GaussianBlur(x,(0,0),s)
    h,w=x.shape[:2];y=cv2.resize(x,(w//k,h//k),interpolation=cv2.INTER_AREA)
    return cv2.resize(cv2.GaussianBlur(y,(0,0),s/k),(w,h))
def hit(t,tau=.13,ks=K):
    d=[t-k for k in ks if t>=k-.012]
    return float(np.exp(-max(0,min(d))/tau)) if d else 0.
def smooth(x,a,b): 
    x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
nx,ny=XX/1248,YY/2224
glowL=np.exp(-(((nx+.02)/.42)**2+((ny-.47)/.33)**2))
halo=np.exp(-(((nx-.5)/.42)**2+((ny-.27)/.24)**2))
KEY1=np.exp(-(((nx-.48)/.34)**2+((ny-.34)/.24)**2))
KEY2=np.exp(-(((nx-.5)/.26)**2+((ny-.80)/.13)**2))
GW=np.exp(-((nx-.12)/.55)**2-((ny-.35)/.45)**2)
def guest(img,A,s,t):
    c=s['c'];a=A[...,None];w=1-A;l=img@np.array([.3,.59,.11],np.float32)
    on=.8+.45*hit(t,.16)
    bg=blur(img*w[...,None],5)/(blur(w,5)[...,None]+1e-3);L=(bg@np.array([.3,.59,.11],np.float32))[...,None]
    wash=.35+.9*GW[...,None]
    room=L**1.25*1.5*(c*wash*on*.80+np.array([.20,.22,.27],np.float32))+np.clip(L-.72,0,1)*1.3
    p=blur(img,.8) if 0 else np.clip(img-.035,0,1);k=np.clip(1-l*4,0,1)[...,None];p=p*(1-k*.8)+p.mean(2,keepdims=True)*k*.8;p=p**.84*1.30;p+=(p-.30)*p*(1-np.clip(p,0,1))*.9
    edge=np.clip(blur(w,16)*2,0,1)*A
    p+=(edge*(.2+.9*np.clip(1-nx*1.1,0,1)))[...,None]*c*.26*on
    return (room*(1-a)+p*a).astype(np.float32)
def light(img,A,s,t,echo):
    """Relight: darken the room, turn the desk LED into the accent colour, keep skin natural."""
    c=s['c'];img=img/255.;a=A[...,None]
    if s.get('guest'):return guest(img,A,s,t)
    w=1-A;bg=blur(img*w[...,None],7)/(blur(w,7)[...,None]+1e-3)
    led=np.clip(bg[...,1]-np.maximum(bg[...,0],bg[...,2])-.03,0,1)
    neu=np.minimum(bg[...,1],np.maximum(bg[...,0],bg[...,2])+.03)
    L=(.35*bg[...,0]+.45*neu+.2*bg[...,2])
    on=1. 
    dt=t-s['a']
    if SEG.index(s)<4: on=float(np.interp(dt,[0,.034,.07,.10,.2,.45],[.25,1.7,.5,1.6,1.25,1]))
    if SEG.index(s)==3: on*=float(np.interp(t,[5.0,5.3],[1,.5]))
    if s.get('dance'): on=.62+.62*hit(t,.16)
    field=.10+.75*glowL+.62*halo
    tint=c*.86+.14
    lum=(L**1.7)[...,None]
    room=lum*field[...,None]*tint*1.12*on + lum*np.array([.05,.055,.075],np.float32)
    room+=(np.clip(led*1.7,0,1)**1.2)[...,None]*(c*.9+.10*np.clip(led*1.6,0,1)[...,None])*.95*on
    if echo is not None:
        for e,g in echo: room=room*(1-.25*e[...,None]*g)+e[...,None]*c*g*.55
    # subject
    p=img.copy()
    spill=np.clip(p[...,1]-np.maximum(p[...,0],p[...,2])-.01,0,1);p[...,1]-=spill*.9
    er=np.clip(blur(w,7)*3.2,0,1);cap=np.minimum(p[...,1],.42*p[...,0]+.58*p[...,2]+.005);p[...,1]+=(cap-p[...,1])*er
    l=p@np.array([.3,.59,.11],np.float32)
    # exposure shaping: face key, falloff to the legs
    key=.50+.36*KEY1
    if SEG.index(s)<3:key=key+.34*KEY2
    key=key*1.10
    p=p*key[...,None]
    p=np.clip(p,0,1.2);p=p+(.55*(p-.36))*p*(1.15-p)*1.5   # soft S curve
    p*=np.array([1.035,1.0,.955],np.float32)
    edge=np.clip(blur(w,20)*2.0,0,1)*A
    side=.35+.95*np.clip(1-nx*1.25,0,1)
    p+=(edge*side)[...,None]*c*(.14+.5*l[...,None])*.6*min(on,1.4)
    p*=(1-.10*(1-c)*np.clip(ny-.45,0,1)[...,None]*1.5)
    out=room*(1-a)+np.clip(p,0,1.4)*a
    return out.astype(np.float32)
# ---------- text
FS=212
def font(sz):return ImageFont.truetype('fonts/IS-I.ttf',sz)
@lru_cache(None)
def glyphs(txt):
    f=font(FS)
    while f.getlength(txt)>930:f=font(f.size-4)
    x0=(W-f.getlength(txt))/2;out=[]
    for i,ch in enumerate(txt):
        x=x0+f.getlength(txt[:i+1])-f.getlength(ch)
        im=Image.new('L',(W,520));ImageDraw.Draw(im).text((x,340),ch,font=f,fill=255,anchor='ls')
        out.append(np.asarray(im,np.float32)/255)
    return out
def text(s,t):
    i=SEG.index(s);g=glyphs(s['txt']);dt=t-s['a'] if i<4 else 9
    acc=np.zeros((520,W),np.float32)
    for k,m in enumerate(g):
        if s['txt'][k]==' ':continue
        u=float(np.clip((dt+.034-k*.013)/.20,0,1));u=1-(1-u)**3
        if u<=0:continue
        if u<.995:
            m=cv2.warpAffine(m,np.float32([[1,0,0],[0,1,(1-u)*95]]),(W,520))
            b=(1-u)*16
            if b>.6:m=cv2.GaussianBlur(m,(0,0),sigmaX=.6+b*.15,sigmaY=b)
        acc=np.maximum(acc,m*min(1,u*1.3))
    if i>=4:
        z=1+.085*hit(t,.12);acc=cv2.warpAffine(acc,np.float32([[z,0,W/2*(1-z)],[0,z,290*(1-z)]]),(W,520))
    return acc
def put_text(out,s,t,M):
    m=text(s,t);g=s.get('guest');y0=425 if g else 50;c=s['c']
    R=out[y0:y0+520]
    occ=(M[:520]*0+1 if g else 1-M[y0:y0+520])[...,None]                      # subject passes in front of the type
    pulse=1+.9*hit(t,.15)
    sh=blur(m,16)[...,None];R*=1-.42*sh*occ
    R+=(blur(m,34)*.75*pulse+blur(m,9)*.42)[...,None]*c*occ
    gy=np.clip((np.arange(520)-190)/160,0,1)[:,None,None]
    fill=np.array([1,.99,.965],np.float32)*(1-gy*.30)+(c*.55+.45)*gy*.30
    sw=np.exp(-(((np.arange(W)[None]-(-250+(t-s['a'])*1500)+(np.arange(520)[:,None])*.4)/85)**2)) if SEG.index(s)<5 else 0
    a=m[...,None]*occ
    R[:]=R*(1-a)+(fill+(0 if isinstance(sw,int) else sw[...,None]*c*.35))*a
# ---------- camera
def cam(s,t):
    i=SEG.index(s);u=min(1,max(0,(t-s['a'])/(s['b']-s['a'])))
    if s.get('guest'):
        z=(1.03 if i==5 else 1.24)*(1+.06*u)*(1+.05*hit(t,.11));h=hit(t,.14);r=np.random.RandomState(int(round(t*FPS)))
        return z*W/1248,.5,.33,.34,r.uniform(-1,1)*12*h,r.uniform(-1,1)*12*h,0.,0.
    z=s['z']*(1+s['push']*(u if i!=3 else u**2.4))
    z*=1+(.055 if i<4 else .075)*hit(t,.11)*(1 if i!=3 else 0)
    cx=.485 if i not in (3,4,6,9) else .455;top=.195 if i<4 else .20
    dx=dy=rot=wx=0.
    if i>=4:
        h=hit(t,.14);n=int(round(t*FPS));r=np.random.RandomState(n)
        dx+=r.uniform(-1,1)*17*h;dy+=r.uniform(-1,1)*17*h;rot+=r.uniform(-1,1)*.7*h
    # whip/zoom transitions around the three label cuts
    kinds={1:'whip',2:'whip2',3:'zoom'}
    for j,k in kinds.items():
        d=t-SEG[j]['a']
        if -.10<d<.17:
            e=((d+.10)/.10)**2.6 if d<-.012 else -(1-np.clip((d+.03)/.20,0,1))**3
            if k=='whip':wx-=e*980
            elif k=='whip2':wx+=e*980
            else:
                z*=1+(.55*e if e>0 else .38*-e)
    d=t-5.34
    if 0<=d+.012<.2: z*=1+.22*(1-min(1,max(d,0)/.2))**3
    anchor=.25 if i<4 else .27          # head-top height in output
    return z*W/1248,cx,top,anchor,dx,dy,rot,wx
def matrix(p):
    z,cx,top,anc,dx,dy,rot,_=p;r=np.deg2rad(rot);co,si=np.cos(r)*z,np.sin(r)*z
    X,Y=cx*1248,top*2224;return np.float32([[co,-si,W/2+dx-co*X+si*Y],[si,co,anc*H+dy-si*X-co*Y]])
rng=np.random.RandomState(7);GR=[cv2.GaussianBlur(rng.randn(H,W).astype(np.float32),(0,0),.9)*1.7 for _ in range(5)]
oy,ox=np.mgrid[0:H,0:W].astype(np.float32);VIG=1-.60*smooth(np.hypot((ox/W-.5)*1.05,(oy/H-.46)*.92),.30,.78)
VIG*=1-.28*smooth(oy/H,.82,1.0)
def sh1(x,d):return cv2.warpAffine(x,np.float32([[1,0,d],[0,1,0]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
def frame(n):
    t=n/FPS;i=seg(t);s=SEG[i]
    sub=[at(src(s,min(max(t+d,s['a']),s['b']))) for d in (0,.006,.012,.018)] if QUAL else [at(src(s,t))]
    x=sum(sub)/len(sub);A=np.clip((x[...,3]/255-.22)/.72,0,1)
    if s.get('guest'):A=cv2.GaussianBlur(cv2.erode(A,np.ones((7,7),np.uint8)),(0,0),1.6)
    echo=None
    if s.get('dance'):
        g=.25+.75*hit(t,.3);echo=[]
        for d,k in((.10,.62),(.20,.34)):
            if t-d>=s['a']:
                e=np.clip(load(int(round(src(s,t-d)*30)))[...,3]/255.,0,1).astype(np.float32);echo.append((blur(e,16),k*g*.75))
    im=light(x[...,:3],A,s,t,echo)
    full=np.dstack([im,A])
    ps=[cam(s,t+d) if seg(t+d)==i else cam(s,t) for d in np.linspace(-.012,.012,21)]
    if i>=4 and not 0<=t-5.34+.012<.2: ps=[ps[10]]*21      # a kick is a step, not a move: no blur across it
    mv=max(abs(ps[0][7]-ps[-1][7])+abs(ps[10][7]),abs(ps[0][0]/ps[-1][0]-1)*900)
    ms=[matrix(p) for p in (ps if mv>5 else [ps[10]])]
    if abs(ps[10][7])>1 or abs(ps[0][7]-ps[-1][7])>1:   # whip-pan: slide + directional blur, edges streak instead of mirroring
        base=cv2.warpAffine(full,ms[len(ms)//2],(W,H),borderMode=cv2.BORDER_REFLECT)
        c0=ps[10][7];sp=max(90,abs(ps[0][7]-ps[-1][7])*1.3)
        o=np.mean([cv2.warpAffine(base,np.float32([[1,0,c0+q*sp],[0,1,0]]),(W,H),borderMode=cv2.BORDER_REPLICATE) for q in np.linspace(-.5,.5,41)],0) if abs(c0)>25 else base
    else:
        o=np.mean([cv2.warpAffine(full,m,(W,H),flags=cv2.INTER_LINEAR if len(ms)>1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT) for m in ms],0)
    M=np.clip(o[...,3],0,1);o=np.ascontiguousarray(o[...,:3])
    if len(ms)==1:o+=(o-cv2.GaussianBlur(o,(0,0),1.6))*.35
    o*=VIG[...,None]
    o*=float(np.interp(t,[13.15,13.8],[1,0]))      # lights go out, the title is last to leave
    put_text(o,s,t,M)
    o=np.clip(o,0,1.6)
    br=np.clip(o-.62,0,1);o+=blur(br,12)*.16+blur(br,60)*np.array([.20,.13,.11],np.float32)
    h=hit(t,.07,[5.34,7.65,10.72,13.01]);
    if h>.05:
        d=int(round(13*h))
        if d:o=np.dstack([sh1(o[...,0],d),o[...,1],sh1(o[...,2],-d)])
    for k,am in((5.34,.55),(7.65,.16),(9.18,.18),(10.72,.14),(12.25,.14),(13.01,.22)):
        d=t-k
        if -.012<=d<.16:o+=(am*np.exp(-max(d,0)/.030))*(np.ones(3,np.float32)*.6+s['c']*.4)
    o=o+(.012,.012,.018)*(1-np.clip(o,0,1))           # lifted, slightly cool blacks
    o=np.where(o>.8,.8+.2*np.tanh((o-.8)/.2),o)
    l=o.mean(2,keepdims=True);o+=GR[n%5][...,None]*(.013*(1-.6*np.clip(l,0,1)))
    if t>13.7:o*=max(0,1-(t-13.7)/.33)
    return (np.clip(o,0,1)*255+.5).astype(np.uint8)
mode=sys.argv[1];QUAL=mode!='draft'
if __name__=='__main__':
    if mode=='still':
        from multiprocessing import Pool
        T=[float(v) for v in sys.argv[2].split(',')]
        with Pool(4) as p:r=p.map(frame,[int(round(v*FPS)) for v in T])
        for v,f in zip(T,r):cv2.imwrite(f'st_{v:.2f}.png',f[...,::-1])
        r=[cv2.resize(f,(432,768),interpolation=cv2.INTER_AREA) for f in r];r+=[r[0]*0]*(-len(r)%4)
        cv2.imwrite(sys.argv[3],np.vstack([np.hstack(r[j:j+4]) for j in range(0,len(r),4)])[...,::-1])
    else:
        k,n=int(sys.argv[2]),int(sys.argv[3]);a,b=NF*k//n,NF*(k+1)//n
        if len(sys.argv)>5:a,b=int(sys.argv[4]),int(sys.argv[5])   # explicit frame range: re-render only what changed
        p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {FPS} -i - -c:v libx264 -preset fast -qp 8 -pix_fmt yuv444p {mode}_{k:02d}.mkv'.split(),stdin=subprocess.PIPE)
        for q in range(a,b):p.stdin.write(frame(q).tobytes())
        p.stdin.close();p.wait()
