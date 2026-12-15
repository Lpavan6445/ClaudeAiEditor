# Studio finishing: neon glow (Deep-Glow style stacked falloff), anamorphic streaks,
# chromatic aberration, mono film grade with halation, procedural light leaks.
import numpy as np, cv2, math
W,H=1080,1920
CYAN=np.array([235,225,225],np.float32)
MAG=np.array([235,40,45],np.float32)
AMBER=np.array([255,214,180],np.float32)

def _q(img): return cv2.resize(img,(W//4,H//4),interpolation=cv2.INTER_AREA)
def _up(img,h=H): return cv2.resize(img,(W,h),interpolation=cv2.INTER_LINEAR)

def neon_composite(frame,layer,y0=0,glow=1.0,streak=0.35,shadow=0.65,ca=2):
    """frame float32 HxWx3 (modified in place region); layer PIL RGBA placed at y0"""
    a=np.asarray(layer).astype(np.float32)
    h=a.shape[0]; y1=min(H,y0+h); a=a[:y1-y0]; h=a.shape[0]
    al=a[...,3:4]/255.0
    if al.max()<0.004: return frame
    rgb=a[...,:3]
    mx=rgb.max(2,keepdims=True); mn=rgb.min(2,keepdims=True)
    sat=(mx-mn)/(mx+60)
    whiteish=np.clip(1-sat*3,0,1)                         # white/grey pixels glow cyan
    bright=mx/255.0
    gsrc=(rgb*(1-whiteish)+CYAN[None,None,:]*bright*whiteish)*al
    # core: colored strokes go white-hot in the middle
    hot=np.clip((mx-120)/135,0,1)*0.45
    core=(rgb*(1-hot)+255*hot)*(1-whiteish)+rgb*whiteish
    reg=frame[y0:y1]
    # drop shadow for separation
    if shadow>0:
        sh=cv2.GaussianBlur(al[...,0],(0,0),9)
        sh=np.roll(sh,6,axis=0)
        reg*= (1-np.clip(sh*shadow*1.4,0,0.85))[...,None]
    # glow stack at quarter res
    small=cv2.resize(gsrc,(W//4,max(1,h//4)),interpolation=cv2.INTER_AREA)
    g=np.zeros_like(small)
    for s,wt in ((1.5,1.0),(4,0.75),(10,0.55),(24,0.4)):
        g+=cv2.GaussianBlur(small,(0,0),s)*wt
    if streak>0:
        hot=np.clip(small-200,0,None)
        st=cv2.GaussianBlur(hot,(0,0),sigmaX=70,sigmaY=3.5)
        g+=st*streak*2.0*(CYAN/255)[None,None,:]
    G=cv2.resize(g,(W,h),interpolation=cv2.INTER_LINEAR)*glow
    G+=cv2.GaussianBlur(gsrc,(0,0),2.2)*0.9*glow
    # screen-add glow
    reg[:]=255-(255-reg)*np.clip(1-G/255,0,1)
    # core over, with slight chromatic aberration
    if ca:
        c=core.copy(); A=np.repeat(al,3,2)
        A[...,0]=np.roll(al[...,0],ca,axis=1); A[...,2]=np.roll(al[...,0],-ca,axis=1)
        reg[:]=reg*(1-A)+c*A
    else:
        reg[:]=reg*(1-al)+core*al
    return frame

# ---- mono grade ----
_lut=np.clip(np.interp(np.arange(256),[0,40,90,140,190,230,255],[0,6,34,92,172,228,246]),0,255).astype(np.float32)
_yy,_xx=np.mgrid[0:H,0:W].astype(np.float32)
RELIGHT=(0.22+0.78*np.exp(-(((_xx-540)/470)**2+((_yy-740)/640)**2)))
del _yy,_xx
def mono(base):
    """base float RGB -> cinematic B&W with highlight halation"""
    y=base[...,0]*0.36+base[...,1]*0.50+base[...,2]*0.14
    y=_lut[np.clip(y,0,255).astype(np.uint8)]*RELIGHT
    # halation-ish bloom on highlights (neutral, slightly cool)
    hi=np.clip(y-170,0,None)
    b=cv2.GaussianBlur(cv2.resize(hi,(W//4,H//4)),(0,0),8)
    y=y+_up(b)*0.45
    out=np.repeat(y[...,None],3,2)
    out*=np.array([0.985,1.0,1.03],np.float32)   # a hair of cool silver
    return out

# ---- light leaks ----
def light_leak(t,t0,dur=0.7,strength=1.0,seed=0,cols=(MAG,CYAN,AMBER)):
    if not (t0<=t<=t0+dur): return None
    p=(t-t0)/dur; e=math.sin(math.pi*p)**1.5*strength
    r=np.random.default_rng(seed)
    yy,xx=np.mgrid[0:H//8,0:W//8].astype(np.float32)
    img=np.zeros((H//8,W//8,3),np.float32)
    for k,c in enumerate(cols):
        sx,sy=r.uniform(-0.3,1.3),r.uniform(-0.1,1.1); vx,vy=r.uniform(-0.6,0.6),r.uniform(-0.3,0.3)
        cx=(sx+vx*p)*W/8; cy=(sy+vy*p)*H/8; rad=r.uniform(0.35,0.7)*W/8
        img+=np.exp(-(((xx-cx)/rad)**2+((yy-cy)/(rad*1.6))**2))[...,None]*c[None,None,:]
    return _up(cv2.resize(img,(W//4,H//4)))*e*0.3

def screen(frame,add):
    return 255-(255-frame)*np.clip(1-add/255,0,1)

def flick(x):
    """neon tube power-on flicker, x=seconds since on"""
    if x<0: return 0.0
    if x>0.32: return 1.0
    pat=[1,0.15,0.9,1,0.1,0.25,1,1,0.6,1]
    return pat[min(len(pat)-1,int(x/0.032))]
