# Drawing toolkit: fonts, easing, tracked text, icons, glass panels
import math, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from config import FONTS as F
W,H=1080,1920
INK=(244,239,230)        # warm off-white
ACC=(235,40,45)          # cinema red
MUTE=(170,164,155)
DARK=(12,12,14)

_fc={}
def inter(size,wght=800,opsz=32):
    k=("i",size,wght)
    if k not in _fc:
        f=ImageFont.truetype(F+"Inter[opsz,wght].ttf",size)
        try: f.set_variation_by_axes([opsz,wght])
        except Exception: pass
        _fc[k]=f
    return _fc[k]
def serif(size,italic=True):
    k=("s",size,italic)
    if k not in _fc: _fc[k]=ImageFont.truetype(F+("InstrumentSerif-Italic.ttf" if italic else "InstrumentSerif-Regular.ttf"),size)
    return _fc[k]
def anton(size):
    k=("a",size)
    if k not in _fc: _fc[k]=ImageFont.truetype(F+"Anton-Regular.ttf",size)
    return _fc[k]
def unb(size,wght=800):
    k=("u",size,wght)
    if k not in _fc:
        f=ImageFont.truetype(F+"Unbounded[wght].ttf",size)
        try: f.set_variation_by_axes([wght])
        except Exception: pass
        _fc[k]=f
    return _fc[k]
def mono(size,wght=500):
    k=("m",size,wght)
    if k not in _fc:
        f=ImageFont.truetype(F+"JetBrainsMono[wght].ttf",size)
        try: f.set_variation_by_axes([wght])
        except Exception: pass
        _fc[k]=f
    return _fc[k]

def clamp(x,a=0.0,b=1.0): return max(a,min(b,x))
def prog(t,t0,d): return clamp((t-t0)/d) if d>0 else float(t>=t0)
def eoc(x): x=clamp(x); return 1-(1-x)**3
def eoq(x): x=clamp(x); return 1-(1-x)**5
def eio(x): x=clamp(x); return 4*x*x*x if x<0.5 else 1-(-2*x+2)**3/2
def eback(x,s=1.7):
    x=clamp(x); c3=s+1; return 1+c3*(x-1)**3+s*(x-1)**2
def lerp(a,b,x): return a+(b-a)*x
def env(t,t_in,t_out,din=0.3,dout=0.25):
    """0..1 visibility with eased in/out"""
    if t<t_in or t>t_out+dout: return 0.0
    from neon import flick
    return eoc(prog(t,t_in,din))*(1-eio(prog(t,t_out,dout)))*flick(t-t_in)

def text_w(s,font,track=0):
    if not s: return 0
    if track==0: return font.getlength(s)
    return sum(font.getlength(c) for c in s)+track*(len(s)-1)

def draw_text(d,xy,s,font,fill,track=0,anchor="ls"):
    """tracked text; anchor: l/m/r + s(baseline)/m(middle)"""
    x,y=xy; w=text_w(s,font,track)
    if anchor[0]=="m": x-=w/2
    elif anchor[0]=="r": x-=w
    va = "ls" if anchor[1]=="s" else "lm"
    if track==0:
        d.text((x,y),s,font=font,fill=fill,anchor=va); return w
    for c in s:
        d.text((x,y),c,font=font,fill=fill,anchor=va); x+=font.getlength(c)+track
    return w

def with_alpha(c,a): return (c[0],c[1],c[2],int(255*clamp(a)))

def shadow_layer(layer,radius=14,opacity=0.6,offset=(0,6)):
    a=layer.split()[-1]
    sh=Image.new("RGBA",layer.size,(0,0,0,0))
    blk=Image.new("RGBA",layer.size,(0,0,0,255))
    a2=a.point(lambda v:int(v*opacity)).filter(ImageFilter.GaussianBlur(radius))
    sh.paste(blk,offset,a2)
    return Image.alpha_composite(sh,layer)

def glass(d,box,alpha=1.0,r=26,fill=(3,3,5),fa=0.88,stroke=(255,255,255),sa=0.14):
    d.rounded_rectangle(box,r,fill=with_alpha(fill,fa*alpha),outline=with_alpha(stroke,sa*alpha),width=2)

# ---- line icons (drawn, 1 weight, rounded) ----
def ico_check(d,cx,cy,s,col,w=6,p=1.0):
    pts=[(cx-s*0.45,cy),(cx-s*0.12,cy+s*0.32),(cx+s*0.48,cy-s*0.34)]
    seg1=min(1,p*2); seg2=clamp(p*2-1)
    d.line([pts[0],(lerp(pts[0][0],pts[1][0],seg1),lerp(pts[0][1],pts[1][1],seg1))],fill=col,width=w,joint="curve")
    if seg2>0: d.line([pts[1],(lerp(pts[1][0],pts[2][0],seg2),lerp(pts[1][1],pts[2][1],seg2))],fill=col,width=w,joint="curve")
def ico_lock(d,cx,cy,s,col,w=6,open_=0.0):
    bw,bh=s*0.9,s*0.7
    d.rounded_rectangle((cx-bw/2,cy-bh*0.15,cx+bw/2,cy+bh*0.85),int(s*0.12),outline=col,width=w)
    lift=open_*s*0.25
    d.arc((cx-s*0.3,cy-s*0.62-lift,cx+s*0.3,cy+s*0.02-lift),180,360,fill=col,width=w)
    d.line([(cx-s*0.3,cy-s*0.3-lift),(cx-s*0.3,cy-bh*0.15)],fill=col,width=w)
    d.line([(cx+s*0.3,cy-s*0.3-lift),(cx+s*0.3,cy-bh*0.15-lift*0.0)],fill=col,width=w)
    d.ellipse((cx-w*0.9,cy+bh*0.25,cx+w*0.9,cy+bh*0.25+w*1.8),fill=col)
def ico_wifi_off(d,cx,cy,s,col,w=6,slash=1.0):
    for i,r in enumerate([s*0.62,s*0.42,s*0.22]):
        d.arc((cx-r,cy-r+s*0.25,cx+r,cy+r+s*0.25),225,315,fill=col,width=w)
    d.ellipse((cx-w,cy+s*0.25-w,cx+w,cy+s*0.25+w),fill=col)
    if slash>0:
        x0,y0,x1,y1=cx-s*0.55,cy-s*0.5,cx+s*0.55,cy+s*0.5
        d.line([(x0,y0),(lerp(x0,x1,slash),lerp(y0,y1,slash))],fill=ACC+(255,),width=w+2)
def ico_arrow(d,x0,y,x1,col,w=6,p=1.0,head=22):
    xe=lerp(x0,x1,p)
    d.line([(x0,y),(xe,y)],fill=col,width=w)
    if p>0.15:
        d.line([(xe-head,y-head*0.8),(xe,y),(xe-head,y+head*0.8)],fill=col,width=w,joint="curve")
def ico_plus(d,cx,cy,s,col,w=5):
    d.line([(cx-s/2,cy),(cx+s/2,cy)],fill=col,width=w); d.line([(cx,cy-s/2),(cx,cy+s/2)],fill=col,width=w)

def stamp(text,size,col,angle,alpha=1.0,seed=3):
    """rubber stamp: bordered caps text with worn texture, rotated"""
    f=anton(size)
    tw=text_w(text,f,track=size*0.06); pad=size*0.32
    im=Image.new("RGBA",(int(tw+pad*2+20),int(size*1.55)),(0,0,0,0))
    d=ImageDraw.Draw(im)
    d.rounded_rectangle((8,8,im.width-8,im.height-8),int(size*0.12),outline=col+(255,),width=max(6,size//14))
    draw_text(d,(im.width/2,im.height/2+size*0.03),text,f,col+(255,),track=size*0.06,anchor="mm")
    rng=np.random.default_rng(seed)
    a=np.array(im)
    noise=rng.random(a.shape[:2])
    blot=np.array(Image.fromarray((noise*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)))/255.0
    mask=(blot>0.66)|(noise>0.99)
    a[...,3]=np.where(mask,a[...,3]*0.25,a[...,3]).astype(np.uint8)
    a[...,3]=(a[...,3]*alpha).astype(np.uint8)
    im=Image.fromarray(a).rotate(angle,resample=Image.BICUBIC,expand=True)
    return im

# film grain bank
_rng=np.random.default_rng(7)
GRAIN=[(_rng.normal(0,1,(H//2,W//2)).astype(np.float32)) for _ in range(6)]
def grain(i,amount=7.0):
    g=GRAIN[i%len(GRAIN)]
    g=np.repeat(np.repeat(g,2,0),2,1)
    return g*amount

def card_bg(t,glow=(235,40,45),gx=0.5,gy=0.42):
    """dark editorial background with drifting warm glow"""
    yy,xx=np.mgrid[0:H:4,0:W:4].astype(np.float32)
    cx=W*(gx+0.04*math.sin(t*0.9)); cy=H*(gy+0.03*math.cos(t*0.7))
    r=np.sqrt((xx-cx)**2+((yy-cy)*0.8)**2)
    g=np.exp(-(r/520)**2)[...,None]
    base=np.array(DARK,np.float32)[None,None,:]
    cx2=W*(1-gx-0.05*math.cos(t*0.8)); cy2=H*(gy+0.25)
    g2=np.exp(-(np.sqrt((xx-cx2)**2+((yy-cy2)*0.8)**2)/480)**2)[...,None]
    base=np.array((4,4,7),np.float32)[None,None,:]
    img=base+g*np.array(glow,np.float32)[None,None,:]*0.16+g2*np.array((255,200,190),np.float32)[None,None,:]*0.04
    vign=1-0.55*np.clip(np.sqrt(((xx-W/2)/W)**2+((yy-H/2)/H)**2)*1.6,0,1)[...,None]
    img=img*vign
    img=np.repeat(np.repeat(img,4,0),4,1)
    return img
