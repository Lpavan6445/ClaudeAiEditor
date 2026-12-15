import subprocess, json, math, sys, time, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
from edl import keep, TOTAL, FPS, words, W as WT, CUT_OUT
from gfx import *
from neon import neon_composite, mono as mono_grade, light_leak, screen, CYAN, MAG, AMBER

from config import VIDEO as V
SW,SH=624,1112
TAIL=1.2
NOUT=int(round((TOTAL+TAIL)*FPS))
PREVIEW = sys.argv[1] if len(sys.argv)>1 else None   # "t1,t2,..." output times -> stills only

SFX=[]   # (t, kind, gain)
def sfx(t,kind,g=1.0): SFX.append((round(t,3),kind,g))

# ---------------- timeline anchors (output seconds) ----------------
def w(txt,after=0.0,n=1): return WT(txt,after,n)
T=dict(
 vanish0=w("vanished"), openai=w("OpenAI"), skydive=w("Skydive."), imagine=w("Imagine"), laptop1=w("laptop",9),
 ai1=w("AI.",10), you=w("You",11), write=w("write"), emails=w("emails,"), browse=w("browse"), record=w("record"),
 play=w("play"), games=w("games."), fully=w("fully"), basically=w("Basically,"), jarvis=w("Jarvis"),
 on_=w("On",23), startup=w("startup"), voiceos=w("VoiceOS,"), working=w("working"), months1=w("months.",29),
 and1=w("And",30), six2=w("six",31), vanish2=w("vanished",32), overnight2=w("overnight.",33), and2=w("And",34.5),
 every=w("every",36), software=w("software"), you2=w("You",39.5), building=w("building"), but=w("but",43),
 launch=w("launch"), market=w("market"), overnight3=w("overnight.",47), thats=w("That's",48), fast=w("fast",48.5),
 if_=w("If",51), follow=w("follow",53),
)
END=TOTAL+TAIL
CARDS=[
 (T['openai']-0.12, T['imagine']-0.10, "skydive","whip","whip"),
 (T['write']-0.15, T['basically']-0.10, "demo","push","whip"),
 (T['vanish2']-0.06, T['and2']-0.10, "vanish","glitch","whip"),
]
TR=0.24

# ---------------- clip zooms ----------------
clip_starts=[0.0]+CUT_OUT
def clip_index(t):
    i=0
    for k,s in enumerate(clip_starts):
        if t>=s: i=k
    return i
ZOOM=[]; prevz=1.02; alt=0
for k,s in enumerate(clip_starts):
    e=clip_starts[k+1] if k+1<len(clip_starts) else END
    if e-s<1.0 and k>0: ZOOM.append(prevz); continue
    alt^=1; z=1.02 if alt==0 else 1.15
    ZOOM.append(z); prevz=z
for k,s in enumerate(clip_starts):
    if s>=T['follow']-1.5: ZOOM[k]=1.03
BUMPS=[0.02,T['vanish0'],T['laptop1'],T['games'],T['jarvis'],T['months1'],T['overnight3'],T['fast']]
SHAKES=[T['vanish0'],T['overnight3']]
for b in BUMPS: sfx(b-0.02,"hit_soft",0.55)

def zoom_at(t):
    k=clip_index(t); s=clip_starts[k]
    z=ZOOM[k]*(1+0.010*(t-s))
    for b in BUMPS:
        if b-0.05<=t<b+1.2:
            x=t-(b-0.05)
            z*=1+0.055*(eoc(x/0.16) if x<0.16 else math.exp(-(x-0.16)*2.2))
    return z

def shake_at(t):
    for s in SHAKES:
        if s<=t<s+0.25:
            a=(1-(t-s)/0.25)*14
            return a*math.sin(t*97), a*math.cos(t*71)
    return 0.0,0.0

def saturation_at(t): return 1.0

def warp_frame(src,t):
    z=zoom_at(t); sx,sy=shake_at(t)
    s=(W/SW)*max(z,1.0)
    ax,ay=SW*0.5,SH*0.40; ox,oy=W*0.5+sx,H*0.40+sy
    M=np.float32([[s,0,ox-s*ax],[0,s,oy-s*ay]])
    return cv2.warpAffine(src,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)

# ---------------- captions ----------------
KEY=[("vanished",0),("Skydive.",5),("laptop",9),("games.",15.8),("Jarvis",21.5),("VoiceOS,",25.3),("months.",29.5),
     ("vanished",32.7),("software",36.6),("launch",44.4),("overnight.",47.2),("fast",48.9),("follow",53.5)]
for wd in words:
    wd['key']=any(wd['w']==k and wd['s']>=a and wd['s']<a+2.0 for k,a in KEY)
CW=900
def build_pages():
    pages=[]; cur=[]
    def width(ws):
        tot=0
        for x in ws:
            f=serif(116) if x['key'] else unb(68)
            tot+=f.getlength(x['w'].upper() if not x['key'] else x['w'])+22
        return tot
    for i,x in enumerate(words):
        if cur and (len(cur)>=3 or width(cur+[x])>CW or x['seg']!=cur[-1]['seg'] and x['os']-cur[-1]['oe']>0.3):
            pages.append(cur); cur=[]
        cur.append(x)
        if x['w'][-1] in ".?," and len(cur)>=2: pages.append(cur); cur=[]
    if cur: pages.append(cur)
    out=[]
    for i,p in enumerate(pages):
        st=p[0]['os']-0.04
        en=pages[i+1][0]['os']-0.04 if i+1<len(pages) else END
        en=min(en,p[-1]['oe']+0.6)
        out.append((st,en,p))
    return out
PAGES=build_pages()
import caps
CPAGES=caps.build(words,None,END)
CAP_Y=1372

def draw_captions(t,vis):
    if vis<=0.01: return None
    pg=None
    for st,en,p in PAGES:
        if st<=t<en: pg=(st,en,p); break
    if not pg: return None
    st,en,p=pg
    layer=Image.new("RGBA",(W,320),(0,0,0,0)); d=ImageDraw.Draw(layer)
    items=[]
    for x in p:
        if x['key']: f=serif(116); s=x['w']; col=ACC
        else: f=unb(68); s=x['w'].upper(); col=INK
        items.append((x,f,s,col,f.getlength(s)))
    gap=22; tot=sum(i[4] for i in items)+gap*(len(items)-1)
    sc=min(1.0,CW/tot)
    xx=W/2-tot*sc/2; base=200
    fade_out=1-eio(prog(t,en-0.10,0.10)) if en<END-0.1 else 1.0
    for x,f,s,col,wd in items:
        if sc<1: f=(serif(int(116*sc)) if x['key'] else unb(int(68*sc))); wd=f.getlength(s)
        on=eoc(prog(t,x['os']-0.05,0.14))
        a=(0.30+0.70*on)*fade_out*vis*eoc(prog(t,st,0.12))
        c=col if on>0.5 else (150,150,150)
        pop=(1-eoc(prog(t,x['os']-0.05,0.2)))*10 if on>0 else 0
        d.text((xx,base-pop),s,font=f,fill=with_alpha(c,a),anchor="ls")
        xx+=wd+gap*sc
    return layer, CAP_Y-200

OVSHINY=[]
TWEET=None
TW_END=T['working']+1.0
def ov_tweet(t,d,L):
    global TWEET
    t0,t1=T['startup']-0.1,TW_END
    v=env(t,t0,t1,0.35,0.2)
    if v<=0: return 0
    if TWEET is None:
        im=Image.open(os.environ.get("REEL_TWEET","tweet.jpg")).convert("RGB")
        im=im.crop((0,0,1260,1015)).resize((900,725),Image.LANCZOS)
        m=Image.new("L",im.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,899,724),34,fill=255)
        TWEET=im.convert("RGBA"); TWEET.putalpha(m)
    sc=lerp(0.9,1.0,eoc(prog(t,t0,0.5)))*(1+0.04*prog(t,t0+0.5,3.0))
    im=TWEET
    a=np.asarray(im).copy(); a[...,3]=(a[...,3]*v).astype(np.uint8); im=Image.fromarray(a)
    im=im.resize((int(900*sc),int(725*sc)),Image.BICUBIC)
    x0=int(W/2-im.width/2); y0=int(690-im.height/2+(1-eoc(prog(t,t0,0.5)))*60)
    d.rounded_rectangle((x0-3,y0-3,x0+im.width+3,y0+im.height+3),36,outline=with_alpha((255,255,255),0.18*v),width=2)
    L.alpha_composite(im,(x0,y0))
    # red marker underline under "@VoiceOSApp IS COOKED", drawn as he says "VoiceOS"
    p=eio(prog(t,T['voiceos']-0.05,0.45))
    if p>0:
        ux0=x0+150*sc; ux1=x0+(150+420*p)*sc; uy=y0+292*sc
        d.line([(ux0,uy),(ux1,uy)],fill=with_alpha(ACC,v),width=7)
    return 0.9*v

def ov_hook(t,d,L):
    t0,t1=0.0,T['openai']-0.2
    v=env(t,t0,t1,0.15,0.2)
    if v<=0: return 0
    V0=T['vanish0']
    fill=eoq(prog(t,0.08,max(0.6,V0-0.2)))
    drain=eio(prog(t,V0,0.35))
    p=fill*(1-drain)
    x0,y0,x1,y1=80,150,1000,470
    glass(d,(x0,y0,x1,y1),v,r=30,fa=0.88)
    draw_text(d,(x0+48,y0+70),"6 MONTHS OF WORK",mono(32,700),with_alpha(INK,v),track=5)
    pct=int(round(p*100))
    col=INK if t<V0 else ACC
    d.text((x1-48,y0+205),f"{pct}%",font=anton(150),fill=with_alpha(col,v),anchor="rs")
    bx0,bx1,by=x0+48,x1-48,y0+262
    d.rounded_rectangle((bx0,by-18,bx1,by+18),18,fill=with_alpha((255,255,255),0.10*v))
    if p>0.01: d.rounded_rectangle((bx0,by-18,bx0+(bx1-bx0)*p,by+18),18,fill=with_alpha(ACC,v))
    if t>=V0:
        a=eoc(prog(t,V0+0.15,0.3))*v
        draw_text(d,(x0+48,y0+205),"DELETED",anton(110),with_alpha(ACC,a),track=4)
    else:
        a=v*(0.55+0.45*math.sin(t*9))
        d.ellipse((x0+50,y0+150,x0+74,y0+174),fill=with_alpha(ACC,a))
        draw_text(d,(x0+88,y0+172),"BUILDING",mono(30,700),with_alpha(MUTE,v),track=4)
    return v

def ico_laptop(d,cx,cy,s,col,w=6,p=1.0):
    sw,sh=s*1.3,s*0.82
    d.rounded_rectangle((cx-sw/2,cy-sh/2-s*0.12,cx+sw/2,cy+sh/2-s*0.12),int(s*0.07),outline=col,width=w)
    d.line([(cx-sw*0.62,cy+sh/2-s*0.02),(cx+sw*0.62,cy+sh/2-s*0.02)],fill=col,width=w+2)
    if p>0: # cursor sparkle "AI"
        draw_text(d,(cx,cy-s*0.05),"AI",inter(int(s*0.36),850),col,anchor="mm")

def ov_imagine(t,d,L):
    t0,t1=T['imagine']-0.06,T['write']-0.3
    v=env(t,t0,t1,0.35,0.22)
    if v<=0: return 0
    up=(1-eoc(prog(t,t0,0.45)))*30
    ico_laptop(d,W/2,330+up,150,with_alpha(INK,v),w=6)
    if t>=T['laptop1']-0.1:
        a=eoc(prog(t,T['laptop1']-0.1,0.3))*v
        draw_text(d,(W/2,520+up),"YOUR ENTIRE LAPTOP  ·  ONE VOICE",mono(28,700),with_alpha(ACC,a),track=4,anchor="ms")
    return v

def ov_jarvis(t,d,L):
    t0,t1=T['basically']-0.06,T['on_']-0.2
    v=env(t,t0,t1,0.3,0.22)
    if v<=0: return 0
    draw_text(d,(W/2,250),"LIKE HAVING A PERSONAL",mono(30,700),with_alpha(INK,0.9*v),track=5,anchor="ms")
    if t>=T['jarvis']-0.12:
        a=eoc(prog(t,T['jarvis']-0.12,0.3))*v
        OVSHINY.append(("Jarvis",caps.playfair(200),W/2,450+(1-a)*30,T['jarvis']-0.12,a))
    return v

def ov_voiceos(t,d,L):
    t0,t1=TW_END+0.05,T['vanish2']-0.1
    v=env(t,t0,t1,0.35,0.2)
    if v<=0: return 0
    up=(1-eoc(prog(t,t0,0.45)))*30
    x0,y0,x1,y1=90,160+up,990,520+up
    glass(d,(x0,y0,x1,y1),v,r=30)
    draw_text(d,(x0+44,y0+62),"MEANWHILE, A STARTUP",mono(26,700),with_alpha(MUTE,v),track=4)
    if True:
        a=v
        d.text((x0+44,y0+150),"VoiceOS",font=inter(84,850),fill=with_alpha(INK,a),anchor="ls")
        f=mono(24,700); tw=text_w("SAME IDEA",f,3)
        d.rounded_rectangle((x1-tw-84,y0+100,x1-44,y0+148),24,outline=with_alpha(ACC,a),width=3)
        draw_text(d,(x1-tw-64,y0+132),"SAME IDEA",f,with_alpha(ACC,a),track=3)
    # 6-month progress bar
    if True:
        a=v
        p=eoq(prog(t,t0+0.2,T['months1']+0.3-(t0+0.2)))
        bx0,bx1,by=x0+44,x1-44,y0+235
        d.rounded_rectangle((bx0,by-12,bx1,by+12),12,fill=with_alpha((255,255,255),0.10*a))
        if p>0.01: d.rounded_rectangle((bx0,by-12,bx0+(bx1-bx0)*p,by+12),12,fill=with_alpha(ACC,a))
        for m in range(1,7):
            xm=bx0+(bx1-bx0)*m/6
            on=p*6>=m-0.05
            draw_text(d,(xm-4,by+62),f"M{m}",mono(24,700),with_alpha(INK if on else MUTE,a*(1 if on else 0.5)),anchor="rs")
        mo=min(6,int(p*6+0.001))
        draw_text(d,(bx0,by-34),f"{mo} MONTHS OF WORK",mono(26,700),with_alpha(INK,a),track=3)
    return v

def ov_software(t,d,L):
    t0,t1=T['every']-0.08,T['you2']-0.2
    v=env(t,t0,t1,0.3,0.22)
    if v<=0: return 0
    up=(1-eoc(prog(t,t0,0.4)))*30
    cx,cy,s=W/2,250+up,110
    pts=[(cx,cy-s*0.5),(cx+s*0.58,cy+s*0.5),(cx-s*0.58,cy+s*0.5)]
    d.polygon(pts,outline=with_alpha(ACC,v),width=7)
    d.line([(cx,cy-s*0.12),(cx,cy+s*0.2)],fill=with_alpha(ACC,v),width=8)
    d.ellipse((cx-6,cy+s*0.3,cx+6,cy+s*0.42),fill=with_alpha(ACC,v))
    if t>=T['software']-0.1:
        a=eoc(prog(t,T['software']-0.1,0.3))*v
        draw_text(d,(W/2,420+up),"EVERY SOFTWARE COMPANY",inter(54,850),with_alpha(INK,a),track=3,anchor="ms")
        d.text((W/2,490+up),"should be thinking about this",font=serif(60),fill=with_alpha(INK,0.85*a),anchor="ms")
    return v

def ov_compare(t,d,L):
    t0,t1=T['building']-0.12,T['thats']-0.2
    v=env(t,t0,t1,0.35,0.22)
    if v<=0: return 0
    tiles=[(T['building']-0.12,"YOU","Months","of building",MUTE),(T['launch']-0.12,"THEM","One","AI launch",ACC)]
    for i,(st,lab,big,small,col) in enumerate(tiles):
        a=eoc(prog(t,st,0.4))*v
        if a<=0: continue
        x0=86+i*468; dy=(1-eoc(prog(t,st,0.45)))*40
        glass(d,(x0,176+dy,x0+440,470+dy),a,fa=0.85)
        draw_text(d,(x0+220,236+dy),lab,mono(26,700),with_alpha(col,a),track=6,anchor="ms")
        d.text((x0+220,350+dy),big,font=inter(86,850),fill=with_alpha(INK,a),anchor="ms")
        d.text((x0+220,420+dy),small,font=serif(56),fill=with_alpha(INK,0.85*a),anchor="ms")
    if t>=T['launch']:
        a=eoc(prog(t,T['launch'],0.3))*v
        draw_text(d,(W/2,338),"vs",serif(64),with_alpha(ACC,a),anchor="ms")
    if t>=T['overnight3']-0.05:
        p=prog(t,T['overnight3']-0.05,0.12); sc=lerp(1.8,1.0,eoc(p))
        st=stamp("OVERNIGHT",70,ACC,-8,alpha=eoc(p)*v,seed=11)
        if sc!=1: st=st.resize((int(st.width*sc),int(st.height*sc)),Image.BICUBIC)
        L.alpha_composite(st,(int(W/2-st.width/2),int(505-st.height/2)))
    return v

def ov_cta(t,d,L):
    t0=T['if_']-0.06
    v=eoc(prog(t,t0,0.35))
    if v<=0: return 0
    sc=eback(prog(t,t0,0.45),1.4)
    f=inter(46,750); s="Follow for daily tech updates"; tw=f.getlength(s)
    bw=tw+150
    tmp=Image.new("RGBA",(int(bw+20),120),(0,0,0,0)); td=ImageDraw.Draw(tmp)
    glass(td,(10,10,bw+10,110),v,r=50,fa=0.85)
    td.ellipse((30,25,100,95),fill=with_alpha(ACC,v)); ico_plus(td,65,60,30,with_alpha(INK,v),w=6)
    td.text((122,76),s,font=f,fill=with_alpha(INK,v),anchor="ls")
    if sc!=1: tmp=tmp.resize((max(1,int(tmp.width*sc)),max(1,int(tmp.height*sc))),Image.BICUBIC)
    L.alpha_composite(tmp,(int(W/2-tmp.width/2),int(260-tmp.height/2)))
    return v

OVERLAYS=[ov_tweet,ov_hook,ov_imagine,ov_jarvis,ov_voiceos,ov_software,ov_compare,ov_cta]

# ---------------- B-roll (screen recording) ----------------
BV=os.environ.get("REEL_BROLL","broll.mp4")   # screen recording used as B-roll
_clips={}
def load_clip(key,ss,dur,speed,crop,size):
    if key in _clips: return _clips[key]
    x,y,cw,ch=crop; ow,oh=size
    vf=f"setpts=PTS/{speed},fps=30,crop={cw}:{ch}:{x}:{y},scale={ow}:{oh}:flags=lanczos"
    p=subprocess.run(["ffmpeg","-v","error","-ss",str(ss),"-t",str(dur),"-i",BV,"-an","-vf",vf,"-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True)
    a=np.frombuffer(p.stdout,np.uint8).reshape(-1,oh,ow,3)
    _clips[key]=a; return a

WIN_W,WIN_H=960,544
def _round_mask(w,h,r):
    m=Image.new("L",(w,h),0); ImageDraw.Draw(m).rounded_rectangle((0,0,w-1,h-1),r,fill=255)
    return np.asarray(m).astype(np.float32)/255
RMASK=_round_mask(WIN_W,WIN_H,28)

def place_window(img,win,cy,alpha=1.0,scale=1.0):
    """win: HxWx3 uint8/float at WIN size. Composite as floating window with deep shadow."""
    if scale!=1.0:
        nw,nh=int(WIN_W*scale),int(WIN_H*scale)
        win=cv2.resize(win.astype(np.float32),(nw,nh)); m=cv2.resize(RMASK,(nw,nh))
    else: nw,nh=WIN_W,WIN_H; m=RMASK
    x0=int(W/2-nw/2); y0=int(cy-nh/2)
    sh=np.zeros((H,W),np.float32); sh[y0:y0+nh,x0:x0+nw]=m
    sh=cv2.GaussianBlur(sh,(0,0),40); sh=np.roll(sh,30,axis=0)
    img*=(1-np.clip(sh*0.85*alpha,0,0.9))[...,None]
    a=m[...,None]*alpha
    reg=img[y0:y0+nh,x0:x0+nw]
    reg[:]=reg*(1-a)+win.astype(np.float32)*a
    # hairline border
    b=Image.new("L",(nw,nh),0); ImageDraw.Draw(b).rounded_rectangle((0,0,nw-1,nh-1),28,outline=255,width=2)
    ba=np.asarray(b).astype(np.float32)[...,None]/255*0.25*alpha
    reg[:]=reg*(1-ba)+255*ba
    return img

def kenburns(fr,z,fx=0.5,fy=0.5):
    h,w=fr.shape[:2]
    if z<=1.001: return fr
    cw,ch=w/z,h/z; x=(w-cw)*fx; y=(h-ch)*fy
    M=np.float32([[z,0,-x*z],[0,z,-y*z]])
    return cv2.warpAffine(fr,M,(w,h),flags=cv2.INTER_CUBIC)

BROWSER=(384,44,856,482)          # Chrome window inside the 1280x720 recording
GAME=(440,104,640,363)            # tight crop around the 2048 board (16:9)

def card_skydive(t,lt,fi):
    img=card_bg(t,gy=0.40)
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    a=eoc(prog(lt,0.05,0.35))
    draw_text(d,(W/2,330),"OPENAI JUST LAUNCHED",mono(32,700),with_alpha(INK,a*0.85),track=7,anchor="ms")
    SHINY.append(("Skydive",caps.playfair(210),W/2,540+(1-a)*30,t-lt+0.15,a))
    clip=load_clip("sky",2.95,0.2,1.0,BROWSER,(WIN_W,WIN_H))
    fr=kenburns(clip[0],1.0+0.28*eio(prog(lt,0.1,3.0)),0.5,0.42)
    WINDOWS.append((fr,900,eoc(prog(lt,0.1,0.4)),lerp(0.92,1.0,eoc(prog(lt,0.1,0.5)))))
    return img,L

def card_demo(t,lt,fi):
    img=card_bg(t,gy=0.38)
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    a=eoc(prog(lt,0.05,0.35))
    draw_text(d,(W/2,215),"JUST ASK. IT DOES IT.",mono(30,700),with_alpha(INK,a*0.85),track=6,anchor="ms")
    # 2x2 capability pills ticking with the voice
    items=[(T['write'],"Write emails"),(T['browse'],"Browse websites"),(T['record'],"Record screen"),(T['play'],"Play games")]
    for i,(st,txt) in enumerate(items):
        b=eoc(prog(t,st-0.1,0.3))
        if b<=0: continue
        cx=W/2+(-232 if i%2==0 else 232); cy=300+(i//2)*96
        f=inter(38,750); tw=f.getlength(txt); bw=tw+100
        d.rounded_rectangle((cx-bw/2,cy-36,cx+bw/2,cy+36),36,fill=with_alpha((10,10,12),0.85*b),outline=with_alpha(ACC if t>=st+0.15 else INK,0.6*b),width=2)
        d.ellipse((cx-bw/2+20,cy-14,cx-bw/2+48,cy+14),fill=with_alpha(ACC,b))
        ico_check(d,cx-bw/2+34,cy+1,16,with_alpha(INK,b),w=3,p=eoc(prog(t,st,0.3)))
        d.text((cx-bw/2+62,cy+13),txt,font=f,fill=with_alpha(INK,b),anchor="ls")
    # window: first the AI searching (real speed), then the AI playing 2048 (2x)
    T1=T['play']-0.35   # switch to gameplay when he says "play games"
    if t<T1:
        clip=load_clip("search",2.6,3.6,1.0,BROWSER,(WIN_W,WIN_H))
        fr=clip[min(len(clip)-1,int(lt*30))]
        fr=kenburns(fr,1.0+0.08*lt/3,0.3,0.1)
    else:
        clip=load_clip("game",23.5,11.0,2.0,GAME,(WIN_W,WIN_H))
        fr=clip[min(len(clip)-1,int((t-T1)*30))]
    WINDOWS.append((fr,880,eoc(prog(lt,0.1,0.4)),lerp(0.92,1.0,eoc(prog(lt,0.1,0.5)))))
    if t>=T1:
        b=eoc(prog(t,T1,0.3))*a
        f=mono(26,700); s="AI PLAYING ON ITS OWN  ·  2× SPEED"; tw=text_w(s,f,3)
        x0=W/2-(tw+80)/2
        d.rounded_rectangle((x0,1180,x0+tw+80,1236),28,fill=with_alpha((10,10,12),0.85*b))
        d.ellipse((x0+24,1198,x0+44,1218),fill=with_alpha(ACC,b*(0.55+0.45*math.sin(t*9))))
        draw_text(d,(x0+58,1218),s,f,with_alpha(INK,b),track=3)
    return img,L

def card_vanish(t,lt,fi):
    img=card_bg(t,gy=0.48)
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    a=eoc(prog(lt,0.0,0.2))
    f=inter(96,850); s="6 months of work"; tw=f.getlength(s)
    d.text((W/2,760),s,font=f,fill=with_alpha(INK,a*lerp(1,0.55,eoc(prog(lt,0.35,0.4)))),anchor="ms")
    p=eio(prog(lt,0.15,0.4))
    if p>0: d.line([(W/2-tw/2-10,728),(W/2-tw/2-10+(tw+20)*p,728)],fill=with_alpha(ACC,a),width=10)
    SHINY.append(("vanished",caps.playfair(230),W/2,1010,t-lt+0.1,eoc(prog(lt,0.05,0.25))))
    b=eoc(prog(t,T['overnight2']-0.1,0.3))
    draw_text(d,(W/2,1130+(1-b)*24),"OVERNIGHT.",inter(84,850),with_alpha(INK,b),track=12,anchor="ms")
    return img,L

WINDOWS=[]
SHINY=[]
CARD_FN=dict(skydive=card_skydive,demo=card_demo,vanish=card_vanish)
BROLL_CARDS={"skydive","demo"}

def render_card(name,t,lt,fi):
    SHINY.clear(); WINDOWS.clear()
    img,L=CARD_FN[name](t,lt,fi)
    img=img.astype(np.float32)
    for (wf,wcy,wa,wsc) in WINDOWS: img=place_window(img,wf,wcy,wa,wsc)
    img=neon_composite(img,L,0,glow=0.55,streak=0.0,shadow=0.5,ca=0)
    for (tx,fo,cx_,by_,ton,al) in SHINY: img=caps.shiny(img,tx,fo,cx_,by_,t,ton,al)
    img+=grain(fi,3.5)[...,None]
    return np.clip(img,0,255)

def hblur(img,k):
    k=int(k)
    if k<3: return img
    return cv2.blur(img,(k,1))

def glitch(img,strength,seed):
    if strength<=0.01: return img
    r=np.random.default_rng(seed)
    out=img.copy(); dx=int(24*strength)
    out[...,0]=np.roll(img[...,0],dx,axis=1); out[...,2]=np.roll(img[...,2],-dx,axis=1)
    for _ in range(int(10*strength)+1):
        y=r.integers(0,H-80); h=r.integers(10,90); s=int(r.integers(-80,80)*strength)
        out[y:y+h]=np.roll(out[y:y+h],s,axis=1)
    return out

def scale_img(img,s):
    M=np.float32([[s,0,W/2-s*W/2],[0,s,H/2-s*H/2]])
    return cv2.warpAffine(img,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)

def blend(a,b,x): return a*(1-x)+b*x

def apply_transition(kind,va,vb,p,entering):
    """va=outgoing frame, vb=incoming. p 0..1"""
    if kind=="whip":
        e=eio(p); sh=int(W*e); k=int(110*math.sin(math.pi*p))+1
        A=np.roll(va,-sh,axis=1); B=np.roll(vb,W-sh,axis=1)
        out=A.copy(); out[:, W-sh:]=B[:, W-sh:] if sh>0 else out[:, W:]
        out=hblur(out,k); c=int(k/5)
        if c>0: out[...,0]=np.roll(out[...,0],c,axis=1); out[...,2]=np.roll(out[...,2],-c,axis=1)
        return out
    if kind=="push":
        e=eio(p)
        A=scale_img(va,1+0.5*e); B=scale_img(vb,1.18-0.18*e)
        out=blend(A,B,eio(clamp((p-0.25)/0.5)))
        return cv2.GaussianBlur(out,(0,0),1+10*math.sin(math.pi*p))
    if kind=="glitch":
        out=va if p<0.5 else vb
        out=glitch(out,math.sin(math.pi*p)*1.4,int(p*30))
        fl=max(0,1-abs(p-0.5)*5)*0.55
        return blend(out,np.full_like(out,255),fl)
    return vb

def card_state(t):
    """returns list of (name,card_start,card_end,tin,tout) active, plus video visibility"""
    for (s,e,n,ti,to) in CARDS:
        if s-TR/2<=t<=e+TR/2: return (s,e,n,ti,to)
    return None

# ---------------- main loop ----------------
def frame_sources():
    cmd=["ffmpeg","-v","error","-i",V,"-vf",
         "hqdn3d=1.5:1.5:4:4,eq=contrast=1.07:saturation=1.08:gamma=0.98,"
         "colorbalance=rs=-0.03:gs=-0.01:bs=0.04:rh=0.04:gh=0.01:bh=-0.03,"
         "curves=all='0/0.03 0.25/0.22 0.72/0.76 1/0.96'",
         "-f","rawvideo","-pix_fmt","rgb24","-"]
    p=subprocess.Popen(cmd,stdout=subprocess.PIPE,bufsize=10**8)
    i=0; fsz=SW*SH*3
    while True:
        b=p.stdout.read(fsz)
        if len(b)<fsz: break
        yield i/FPS, np.frombuffer(b,np.uint8).reshape(SH,SW,3)
        i+=1

def kept_stream():
    ki=0; last=None
    for ts,fr in frame_sources():
        while ki<len(keep) and ts>=keep[ki][1]-1e-6: ki+=1
        if ki>=len(keep): break
        if ts>=keep[ki][0]-1e-6:
            last=fr; yield fr
    while True: yield last

def compose(t,fi,src):
    base=warp_frame(src,t).astype(np.float32)
    base=mono_grade(base)
    sat=saturation_at(t)
    if sat<0.999: base*=lerp(0.72,1.0,(sat-0.4)/0.6)
    # vignette (static)
    base*=VIG
    cs=card_state(t); cardvis=0.0
    if cs:
        s,e,n,ti,to=cs
        lt=t-s
        if s+TR/2<=t<=e-TR/2:
            out=render_card(n,t,lt,fi); cardvis=1
        elif t<s+TR/2:
            p=(t-(s-TR/2))/TR
            out=apply_transition(ti,base,render_card(n,t,max(0,lt),fi),p,True); cardvis=p
        else:
            p=(t-(e-TR/2))/TR
            out=apply_transition(to,render_card(n,t,lt,fi),base,p,False); cardvis=1-p
        frame=out
        if n in BROLL_CARDS:
            frame=caps.composite(frame,t,CPAGES,1.0,cy=1460)
    else:
        frame=base
    # overlays (on video only)
    if cardvis<0.98:
        L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
        topv=0
        OVSHINY.clear()
        for f in OVERLAYS: topv=max(topv,f(t,d,L) or 0)
        if topv>0:
            frame=frame*(1-TOPG*topv*(1-cardvis))
            if cardvis>0:
                arr=np.asarray(L).copy(); arr[...,3]=(arr[...,3]*(1-cardvis)).astype(np.uint8); L=Image.fromarray(arr)
            frame=neon_composite(frame,L,0,glow=0.35,streak=0.0,ca=0)
            for (tx,fo,cx_,by_,ton,al) in OVSHINY: frame=caps.shiny(frame,tx,fo,cx_,by_,t,ton,al*(1-cardvis))
        frame=frame*(1-BOTG*(1-cardvis))
        frame=caps.composite(frame,t,CPAGES,1-cardvis)
    for (lt0,ld,lsg,lsd) in LEAKS:
        lk=light_leak(t,lt0,ld,lsg,lsd)
        if lk is not None: frame=screen(frame,lk)
    gs=0.0
    if t<0.28: gs=1.3*(1-t/0.28)
    V0=T['vanish0']
    if V0-0.02<=t<V0+0.25: gs=max(gs,1.1*(1-(t-V0)/0.27))
    if gs>0.02:
        frame=glitch(frame,gs,int(t*97))
        if t<0.07: frame=blend(frame,np.full_like(frame,255),0.35)
    if t>END-0.5: frame*=1-eio(prog(t,END-0.5,0.5))
    return np.clip(frame,0,255).astype(np.uint8)

yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
VIG=(1-0.38*np.clip((np.sqrt(((xx-W/2)/(W*0.75))**2+((yy-H*0.42)/(H*0.72))**2)-0.45)/0.6,0,1)**1.6)[...,None]
BOTG=(0.5*np.exp(-((yy-1290)/300)**2))[...,None]
TOPG=(0.55*np.clip(1-yy/700,0,1)**1.4)[...,None]
del yy,xx


for (s,e,n,ti,to) in CARDS:
    sfx(s-0.2,"whoosh",0.9); sfx(e-0.16,"whoosh",0.65)
sfx(0.0,"boom",0.9); sfx(0.0,"glitch",0.8)
for k in range(8): sfx(0.1+(T['vanish0']-0.3)*(1-(1-(k+1)/8)**0.35),"tick",0.3)
sfx(T['vanish0']-0.03,"boom",1.0); sfx(T['vanish0']-0.05,"glitch",0.8)
sfx(T['skydive']-0.1,"sparkle",0.5)
for k in ['write','browse','record','play']: sfx(T[k]-0.1,"pop",0.5)
sfx(T['jarvis']-0.1,"swish_soft",0.5); sfx(T['voiceos']-0.1,"pop",0.5)
sfx(T['startup']-0.15,"whoosh",0.6); sfx(T['voiceos']-0.05,"scratch",0.4)
for m in range(6): sfx(T['working']+1.25+(T['months1']+0.3-T['working']-1.25)*(1-(1-(m+1)/6)**0.2),"tick",0.3)
sfx(T['and1'],"riser_end@"+str(round(T['vanish2']-0.06,3)),0.7)
sfx(T['vanish2']-0.06,"boom",1.0); sfx(T['vanish2']-0.08,"glitch",0.8); sfx(T['vanish2']+0.15,"scratch",0.5)
sfx(T['every']-0.1,"swish_soft",0.45); sfx(T['building']-0.15,"swish_soft",0.45); sfx(T['launch']-0.15,"swish_soft",0.45)
sfx(T['overnight3']-0.04,"stamp",0.9)
sfx(T['if_']-0.06,"pop",0.6)
LEAKS=[(0.0,0.9,0.8,1),(T['vanish0']-0.1,0.6,0.6,2)]
for i,(cs_,ce_,n_,ti_,to_) in enumerate(CARDS):
    LEAKS.append((cs_-0.3,0.65,0.8,10+i)); LEAKS.append((ce_-0.3,0.6,0.5,20+i))
LEAKS+=[(T['jarvis']-0.15,0.6,0.5,31),(T['overnight3']-0.05,0.6,0.6,32),(T['if_']-0.2,0.8,0.6,33)]

if __name__=="__main__":
    if PREVIEW:
        ts=[float(x) for x in PREVIEW.split(",")]
        need={int(round(x*FPS)):x for x in ts}
        for fi,src in enumerate(kept_stream()):
            if fi in need:
                img=compose(need[fi],fi,src); Image.fromarray(img).save(f"prev_{need[fi]:.2f}.jpg",quality=88)
                del need[fi]
            if not need: break
        sys.exit()
    json.dump(dict(sfx=SFX,T=T,cards=CARDS,total=END),open("timeline.json","w"),indent=0)
    import os
    ci,cn=(int(x) for x in os.environ.get("CHUNK","0/1").split("/"))
    fa,fb=NOUT*ci//cn, NOUT*(ci+1)//cn
    outname=f"chunk_{ci}.mp4" if cn>1 else "video_only.mp4"
    enc=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
        "-vf","unsharp=5:5:0.45:5:5:0,noise=alls=2:allf=t","-c:v","libx264","-preset","slow","-crf","19","-pix_fmt","yuv420p",outname],stdin=subprocess.PIPE)
    t0=time.time()
    for fi,src in enumerate(kept_stream()):
        if fi>=fb: break
        if fi<fa: continue
        enc.stdin.write(compose(fi/FPS,fi,src).tobytes())
        if fi%150==0: print(fi,"/",NOUT,round(time.time()-t0,1),"s",flush=True)
    enc.stdin.close(); enc.wait(); print("done",time.time()-t0)
