import subprocess, json, math, sys, time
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
 dollar=w("$12.9"), but=w("But"), pirates0=w("pirates"), there=w("There"),
 ow=w("open-weight"), these=w("These",10.5), free1=w("free,",10), dl=w("download"), laptop=w("laptop."),
 its=w("It's"), local=w("local",15), chatgpt=w("ChatGPT"), without=w("without"), almost=w("Almost"),
 osrc=w("open-source"), hf1=w("Hugging",25), now=w("Now"), two=w("two"), first=w("First"),
 proposing=w("proposing"), restr1=w("restrictions",30), second=w("Second"), buying=w("buying"),
 hf2=w("Hugging",35.5), face2=w("Face.",36), for_=w("For",37), says=w("says"), but2=w("But",40),
 change=w("change"), mind=w("mind?"), thats=w("That's"), worried=w("worried"), so=w("So",47),
 called3=w("called",49), bay=w("Hugging",49.5), basically=w("Basically"), pirated=w("pirated"),
 hf_of=w("Hugging",52.5), logos=w("logo's"), copied=w("copied"), it_has=w("It",56.5),
 n148=w("148,000"), even2=w("Even",60), restr2=w("restrictions",61), still=w("still",64),
 dl2=w("download",65), torrents=w("torrents."), every=w("Every"), free2=w("free,",71),
 pirates3=w("pirates",72.9), follow=w("Follow"), comment=w("Comment"), link=w("LINK,"), dm=w("DM"),
)
END=TOTAL+TAIL

# full-screen cards: (start, end, name, transition_in, transition_out)
CARDS=[
 (T['ow']-0.12, T['these']-0.06, "openweight","whip","whip"),
 (T['two']-0.10, T['first']-0.08, "two","push","whip"),
 (T['bay']-0.04, T['hf_of']-0.10, "bay","glitch","whip"),
 (T['dl2']-0.10, T['every']-0.08, "torrent","whip","push"),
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
# tension section: progressively tighter
for k,s in enumerate(clip_starts):
    if T['but2']-0.05<=s<T['so']-0.05: ZOOM[k]=1.18+0.04*min(3,(s-T['but2'])/1.5)
    if T['every']-0.05<=s<T['follow']-0.05: ZOOM[k]=1.06
    if s>=T['follow']-0.05: ZOOM[k]=1.03
BUMPS=[T['dollar'],T['pirates0'],T['laptop'],T['mind'],T['logos'],T['n148'],T['pirates3'],T['free2']]
SHAKES=[T['pirates0'],T['copied']]
for b in BUMPS: sfx(b-0.02,"hit_soft",0.55)

def zoom_at(t):
    k=clip_index(t); s=clip_starts[k]
    z=ZOOM[k]*(1+0.010*(t-s))
    if T['every']<=t<T['follow']: z=1.04+0.018*(t-T['every'])   # slow cinematic push on the closing line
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

def saturation_at(t):
    a=eio(prog(t,T['but2'],0.8))
    b=1-eio(prog(t,T['bay']-0.05,0.25))
    return 1-0.6*min(a,b)

def warp_frame(src,t):
    z=zoom_at(t); sx,sy=shake_at(t)
    s=(W/SW)*max(z,1.0)
    ax,ay=SW*0.5,SH*0.40; ox,oy=W*0.5+sx,H*0.40+sy
    M=np.float32([[s,0,ox-s*ax],[0,s,oy-s*ay]])
    return cv2.warpAffine(src,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)

# ---------------- captions ----------------
KEY=[("$12.9",0),("billion",0),("pirates",3),("free.",6.5),("open-weight",9),("laptop.",14),("local",15.5),
     ("internet.",20),("Hugging",26),("Face.",26.3),("two",27),("restrictions",31),("buying",35.5),("open.",39.5),
     ("mind?",42.5),("pirates",45),("worried",46),("pirated",51.5),("logo's",54),("148,000",58),("torrents.",66.5),
     ("free,",71),("pirates",72.9),("show",73.5),("up.",73.9),("LINK,",77)]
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

# ---------------- top overlays ----------------
def ov_hook(t,d,L):
    t0,t1=0.05,T['but']-0.08
    v=env(t,t0,t1,0.35,0.22)
    if v<=0: return 0
    up=(1-eoc(prog(t,t0,0.4)))*20 - eio(prog(t,t1,0.22))*30
    draw_text(d,(W/2,238+up),"NVIDIA   ×   HUGGING FACE",mono(30,600),with_alpha(INK,0.85*v),track=5,anchor="ms")
    d.line([(W/2-60,262+up),(W/2+60,262+up)],fill=with_alpha(ACC,v),width=3)
    cv=env(t,T['dollar']-0.06,t1,0.25,0.22)
    if cv>0:
        val=12.9*eoq(prog(t,T['dollar']-0.06,1.1))
        s1=f"${val:.1f}"; f=anton(250)
        wd=text_w(s1,f,4)+text_w("B",f)
        sc=lerp(1.12,1.0,eoc(prog(t,T['dollar']-0.06,0.35)))
        # draw onto temp for scale
        tmp=Image.new("RGBA",(int(wd+60),320),(0,0,0,0)); td=ImageDraw.Draw(tmp)
        x=draw_text(td,(30,280),s1,f,with_alpha(INK,cv),track=4)
        td.text((30+x+4,280),"B",font=f,fill=with_alpha(ACC,cv),anchor="ls")
        if sc!=1.0: tmp=tmp.resize((int(tmp.width*sc),int(tmp.height*sc)),Image.BICUBIC)
        L.alpha_composite(tmp,(int(W/2-tmp.width/2),int(560+up-tmp.height*0.875)))
    return v

def ov_stamp(t,d,L):
    t0=T['pirates0']-0.04; t1=T['there']-0.30
    if not (t0<=t<=t1+0.25): return 0
    p=prog(t,t0,0.13); sc=lerp(1.9,1.0,eoc(p)); a=eoc(p)*(1-eio(prog(t,t1,0.25)))
    st=stamp("PIRATED",150,ACC,7,alpha=a)
    if sc!=1: st=st.resize((int(st.width*sc),int(st.height*sc)),Image.BICUBIC)
    L.alpha_composite(st,(int(W/2-st.width/2),int(380-st.height/2)))
    if T['free1']>0:
        fv=env(t,w("free.",6.5)-0.05,t1,0.25,0.25)
        if fv>0: draw_text(d,(W/2,590),"COPIED  ·  SHARED  ·  FREE",mono(30,600),with_alpha(INK,fv),track=4,anchor="ms")
    return a

def ov_checklist(t,d,L):
    t0,t1=T['these']-0.06,T['its']-0.16
    v=env(t,t0,t1,0.35,0.25)
    if v<=0: return 0
    sl=(1-eoc(prog(t,t0,0.45)))*-60
    rows=[(T['free1'],"Free"),(T['dl'],"Download it"),(T['laptop']-0.25,"Run it on your laptop")]
    vis=[r for r in rows if t>=r[0]-0.08]
    h=78+len(rows)*92
    x0=96+sl
    glass(d,(x0,168,x0+640,168+h),v)
    draw_text(d,(x0+40,226),"OPEN-WEIGHT MODELS",mono(26,600),with_alpha(ACC,v),track=4)
    for i,(rt,txt) in enumerate(rows):
        a=eoc(prog(t,rt-0.08,0.3))*v
        if a<=0: continue
        y=290+i*92; dx=(1-eoc(prog(t,rt-0.08,0.35)))*30
        d.ellipse((x0+40,y-26,x0+92,y+26),outline=with_alpha(ACC,a),width=4)
        ico_check(d,x0+66,y+1,30,with_alpha(ACC,a),w=5,p=eoc(prog(t,rt,0.3)))
        d.text((x0+118+dx,y+16),txt,font=inter(46,700),fill=with_alpha(INK,a),anchor="ls")
        if t>=rt-0.08 and t<rt: pass
    return v

def ov_terminal(t,d,L):
    t0,t1=T['its']-0.06,T['almost']-0.18
    v=env(t,t0,t1,0.35,0.25)
    if v<=0: return 0
    up=(1-eoc(prog(t,t0,0.45)))*40
    x0,y0,x1,y1=100,160+up,980,560+up
    glass(d,(x0,y0,x1,y1),v,fa=0.74)
    for i in range(3): d.ellipse((x0+30+i*30,y0+28,x0+46+i*30,y0+44),fill=with_alpha(MUTE,0.45*v))
    draw_text(d,((x0+x1)/2,y0+44),"local-ai  —  ~/laptop",mono(24,500),with_alpha(MUTE,0.8*v),anchor="ms")
    d.line([(x0,y0+70),(x1,y0+70)],fill=with_alpha(INK,0.10*v),width=2)
    lines=[(T['its']+0.15,"$ run model --local",INK),(T['chatgpt']-0.05,"> ChatGPT-style AI, on-device",INK),(T['chatgpt']+0.9,"> no account. no cloud.",MUTE)]
    y=y0+138; last=None
    for st,txt,col in lines:
        if t<st: break
        n=min(len(txt),int((t-st)*42)+1)
        d.text((x0+44,y),txt[:n],font=mono(36,500),fill=with_alpha(col,v),anchor="ls")
        last=(x0+44+mono(36,500).getlength(txt[:n])+6,y); y+=62
    if t>=T['without']-0.08:
        a=eoc(prog(t,T['without']-0.08,0.3))*v
        yy=y1-56
        ico_wifi_off(d,x0+72,yy-8,56,with_alpha(INK,a),w=5,slash=eoc(prog(t,T['without'],0.3)))
        draw_text(d,(x0+128,yy+12),"OFFLINE  ·  NO INTERNET NEEDED",mono(30,700),with_alpha(ACC,a),track=2)
    elif last and int(t*2)%2==0:
        d.rectangle((last[0],last[1]-32,last[0]+18,last[1]+4),fill=with_alpha(ACC,v))
    return v

def ov_hf(t,d,L):
    t0,t1=T['osrc']-0.06,T['now']-0.14
    v=env(t,t0,t1,0.35,0.22)
    if v<=0: return 0
    draw_text(d,(W/2,236),"WHERE OPEN MODELS LIVE",mono(30,600),with_alpha(INK,0.85*v),track=5,anchor="ms")
    if t>=T['hf1']-0.08:
        p=eoc(prog(t,T['hf1']-0.08,0.45))
        f=serif(168); s="Hugging Face"; wd=f.getlength(s)
        tmp=Image.new("RGBA",(int(wd+40),230),(0,0,0,0)); td=ImageDraw.Draw(tmp)
        td.text((20,170+(1-p)*120),s,font=f,fill=with_alpha(INK,v),anchor="ls")   # mask reveal from below
        L.alpha_composite(tmp,(int(W/2-tmp.width/2),262))
        u=eoc(prog(t,T['hf1']+0.25,0.5))
        d.line([(W/2-wd/2,468),(W/2-wd/2+wd*u,468)],fill=with_alpha(ACC,v),width=5)
    return v

def ov_first(t,d,L):
    t0,t1=T['first']-0.06,T['second']-0.16
    v=env(t,t0,t1,0.35,0.22)
    if v<=0: return 0
    sl=(1-eoc(prog(t,t0,0.4)))*-50
    d.text((110+sl,236),"01",font=mono(40,700),fill=with_alpha(ACC,v),anchor="ls")
    d.line([(178+sl,222),(300+sl,222)],fill=with_alpha(ACC,v*0.8),width=3)
    d.text((110+sl,322),"U.S. restrictions",font=inter(70,820),fill=with_alpha(INK,v),anchor="ls")
    d.text((110+sl,386),"on open-weight AI models",font=serif(60),fill=with_alpha(INK,0.85*v),anchor="ls")
    if t>=T['proposing']-0.08:
        a=eoc(prog(t,T['proposing']-0.08,0.3))*v
        f=mono(28,700); tw=text_w("PROPOSED",f,4)
        d.rounded_rectangle((110,420,110+tw+44,474),27,outline=with_alpha(ACC,a),width=3)
        draw_text(d,(132,457),"PROPOSED",f,with_alpha(ACC,a),track=4)
    if t>=T['restr1']-0.1:
        a=eoc(prog(t,T['restr1']-0.1,0.3))*v
        ico_lock(d,890,290,120,with_alpha(INK,a),w=7,open_=1-eback(prog(t,T['restr1']+0.1,0.35)))
    return v

def ov_second(t,d,L):
    t0,t1=T['second']-0.06,T['for_']-0.16
    v=env(t,t0,t1,0.35,0.22)
    if v<=0: return 0
    sl=(1-eoc(prog(t,t0,0.4)))*-50
    d.text((110+sl,236),"02",font=mono(40,700),fill=with_alpha(ACC,v),anchor="ls")
    d.line([(178+sl,222),(300+sl,222)],fill=with_alpha(ACC,v*0.8),width=3)
    draw_text(d,(110+sl,350),"NVIDIA",inter(76,850),with_alpha(INK,v),track=3)
    if t>=T['buying']-0.1:
        ico_arrow(d,410,324,540,with_alpha(ACC,v),w=6,p=eoc(prog(t,T['buying']-0.1,0.35)))
    if t>=T['hf2']-0.08:
        a=eoc(prog(t,T['hf2']-0.08,0.3))*v
        d.text((570+(1-a)*20,352),"Hugging Face",font=serif(84),fill=with_alpha(INK,a),anchor="ls")
    if t>=T['face2']-0.05:
        a=eoc(prog(t,T['face2']-0.05,0.3))*v
        f=mono(28,700); s="$12.9B  ACQUISITION"; tw=text_w(s,f,3)
        d.rounded_rectangle((110,404,110+tw+44,458),27,fill=with_alpha(ACC,a))
        draw_text(d,(132,441),s,f,with_alpha(DARK,a),track=3)
    return v

def ov_quote(t,d,L):
    t0,t1=T['says']-0.1,T['thats']-0.25
    v=env(t,t0,t1,0.4,0.3)
    if v<=0: return 0
    up=(1-eoc(prog(t,t0,0.5)))*30
    dim=1-0.55*eoc(prog(t,T['change']+0.25,0.4))
    glass(d,(96,166+up,984,520+up),v,fa=0.55)
    d.text((140,268+up),"“",font=serif(150),fill=with_alpha(ACC,v),anchor="ls")
    l1,l2="It will still","stay open.”"
    f=serif(104)
    d.text((210,300+up),l1,font=f,fill=with_alpha(INK,v*dim),anchor="ls")
    d.text((210,400+up),l2,font=f,fill=with_alpha(INK,v*dim),anchor="ls")
    draw_text(d,(212,470+up),"— NVIDIA, FOR NOW",mono(28,600),with_alpha(MUTE,v),track=4)
    if t>=T['change']-0.05:
        for i,(ln,y) in enumerate([(l1,268),(l2,368)]):
            p=eio(prog(t,T['change']-0.05+i*0.18,0.35)); wd=f.getlength(ln)
            if p>0: d.line([(204,y+up),(204+(wd+12)*p,y+up)],fill=with_alpha(ACC,v),width=8)
    return v

def ov_compare(t,d,L):
    t0,t1=T['hf_of']-0.12,T['it_has']-0.16
    v=env(t,t0,t1,0.35,0.22)
    if v<=0: return 0
    for i,(lab,name,col) in enumerate([("ORIGINAL","Hugging Face",MUTE),("THE COPY","Hugging Bay",ACC)]):
        a=eoc(prog(t,t0+i*0.12,0.4))*v
        x0=86+i*468; dy=(1-eoc(prog(t,t0+i*0.12,0.45)))*40
        glass(d,(x0,176+dy,x0+440,446+dy),a,fa=0.66)
        draw_text(d,(x0+220,236+dy),lab,mono(26,700),with_alpha(col,a),track=5,anchor="ms")
        d.text((x0+220,350+dy),name,font=serif(76),fill=with_alpha(INK,a),anchor="ms")
        d.line([(x0+170,400+dy),(x0+270,400+dy)],fill=with_alpha(col,a*0.7),width=3)
    if t>=T['copied']-0.05:
        p=prog(t,T['copied']-0.05,0.12); sc=lerp(1.8,1.0,eoc(p))
        st=stamp("COPIED",96,ACC,-9,alpha=eoc(p)*v,seed=11)
        if sc!=1: st=st.resize((int(st.width*sc),int(st.height*sc)),Image.BICUBIC)
        L.alpha_composite(st,(int(774-st.width/2),int(420-st.height/2)))
    return v

def ov_count(t,d,L):
    t0,t1=T['it_has']-0.06,T['even2']-0.16
    v=env(t,t0,t1,0.35,0.22)
    if v<=0: return 0
    draw_text(d,(W/2,236),"MODELS ON HUGGING BAY",mono(30,600),with_alpha(INK,0.85*v),track=5,anchor="ms")
    d.line([(W/2-60,262),(W/2+60,262)],fill=with_alpha(ACC,v),width=3)
    p=eoq(prog(t,T['n148']-0.15,1.2)) if t>=T['n148']-0.15 else 0
    n=int(round(148000*p/100)*100) if p<1 else 148000
    s=f"{n:,}"; f=anton(240)
    cvv=eoc(prog(t,T['n148']-0.15,0.2))*v
    if cvv>0: d.text((W/2,530),s,font=f,fill=with_alpha(INK,cvv),anchor="ms")
    if p>=1:
        a=eoc(prog(t,T['n148']+1.05,0.3))*v
        draw_text(d,(W/2,598),"AND COUNTING",mono(28,700),with_alpha(ACC,a),track=6,anchor="ms")
    return v

def ov_restrict2(t,d,L):
    t0,t1=T['restr2']-0.08,T['dl2']-0.12
    v=env(t,t0,t1,0.3,0.2)
    if v<=0: return 0
    f=mono(30,700); s="EVEN IF THE U.S. RESTRICTS IT"; tw=text_w(s,f,3)
    x0=W/2-(tw+120)/2; up=(1-eoc(prog(t,t0,0.4)))*24
    glass(d,(x0,200+up,x0+tw+120,280+up),v,r=40)
    ico_lock(d,x0+52,236+up,40,with_alpha(ACC,v),w=4)
    draw_text(d,(x0+92,252+up),s,f,with_alpha(INK,v),track=3)
    return v

def ov_cta(t,d,L):
    t0=T['follow']-0.06
    v=eoc(prog(t,t0,0.35))
    if v<=0: return 0
    sc=eback(prog(t,t0,0.45),1.4)
    f=inter(46,750); s="Follow for more tech"; tw=f.getlength(s)
    bw=tw+150; x0=W/2-bw/2
    tmp=Image.new("RGBA",(int(bw+20),120),(0,0,0,0)); td=ImageDraw.Draw(tmp)
    glass(td,(10,10,bw+10,110),v,r=50,fa=0.7)
    td.ellipse((30,25,100,95),fill=with_alpha(ACC,v)); ico_plus(td,65,60,30,with_alpha(DARK,v),w=6)
    td.text((122,76),s,font=f,fill=with_alpha(INK,v),anchor="ls")
    if sc!=1: tmp=tmp.resize((max(1,int(tmp.width*sc)),max(1,int(tmp.height*sc))),Image.BICUBIC)
    L.alpha_composite(tmp,(int(W/2-tmp.width/2),int(250-tmp.height/2)))
    if t>=T['comment']-0.08:
        a=eoc(prog(t,T['comment']-0.08,0.35)); up=(1-a)*40
        bx0,by0,bx1,by1=W/2-330,340+up,W/2+330,520+up
        glass(d,(bx0,by0,bx1,by1),a,r=36,fa=0.7)
        d.polygon([(bx0+70,by1-2),(bx0+70,by1+34),(bx0+112,by1-2)],fill=with_alpha((14,14,16),0.7*a))
        d.text((bx0+48,by0+74),"Comment",font=inter(40,600),fill=with_alpha(MUTE,a),anchor="ls")
        word="LINK"; n=0
        if t>=T['link']-0.05: n=min(4,int((t-(T['link']-0.05))*16)+1)
        d.text((bx0+48,by0+148),word[:n],font=anton(84),fill=with_alpha(ACC,a),anchor="ls")
        cx=bx0+48+anton(84).getlength(word[:n])+8
        if n<4 or int(t*2)%2==0: d.rectangle((cx,by0+80,cx+6,by0+150),fill=with_alpha(INK,a))
        if t>=T['dm']-0.1:
            b=eoc(prog(t,T['dm']-0.1,0.3))*a
            draw_text(d,(bx1-40,by0+142),"I'LL DM YOU →",mono(28,700),with_alpha(INK,b),track=3,anchor="rs")
    return v

OVERLAYS=[ov_hook,ov_stamp,ov_checklist,ov_terminal,ov_hf,ov_first,ov_second,ov_quote,ov_compare,ov_count,ov_restrict2,ov_cta]

# ---------------- full-screen cards ----------------
WEIGHTS=None
def card_openweight(t,lt,fi):
    global WEIGHTS
    img=card_bg(t)
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    if WEIGHTS is None:
        r=np.random.default_rng(3); WEIGHTS=[" ".join(f"{v:+.2f}" for v in r.normal(0,0.6,9)) for _ in range(40)]
    off=(lt*40)%56
    for i,row in enumerate(WEIGHTS):
        y=i*56-off
        d.text((30,y),row,font=mono(30,400),fill=(244,239,230,14 if i%3 else 26))
    def item(dt,draw):
        a=eoc(prog(lt,0.05+dt,0.4)); return a,(1-eoc(prog(lt,0.05+dt,0.5)))*40
    a,dy=item(0.0,None); draw_text(d,(W/2,720+dy),"WHAT ARE",mono(32,700),with_alpha(ACC,a),track=7,anchor="ms")
    a,dy=item(0.08,None); SHINY.append(("Open-weight",caps.playfair(148),W/2,935+dy,t-lt+0.1,a))
    a,dy=item(0.16,None); draw_text(d,(W/2,1068+dy),"MODELS?",inter(118,880),with_alpha(INK,a),track=14,anchor="ms")
    a,dy=item(0.3,None)
    d.line([(W/2-90,1124+dy),(W/2+90,1124+dy)],fill=with_alpha(ACC,a),width=4)
    draw_text(d,(W/2,1196+dy),"the AI's brain, published for anyone",mono(30,500),with_alpha(MUTE,a),anchor="ms")
    return img,L

def card_two(t,lt,fi):
    img=card_bg(t,gy=0.5)
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    a=eoc(prog(lt,0.05,0.35)); sc=lerp(1.3,1.0,eoq(prog(lt,0.0,0.5)))
    draw_text(d,(W/2,610),"MEANWHILE",mono(32,700),with_alpha(INK,a*0.8),track=8,anchor="ms")
    SHINY.append(("2",caps.playfair(int(620*sc)),W/2,1170,t-lt+0.05,a))
    b=eoc(prog(lt,0.2,0.4))
    d.text((W/2,1330+(1-b)*30),"things are happening",font=serif(104),fill=with_alpha(INK,b),anchor="ms")
    return img,L

def card_bay(t,lt,fi):
    img=card_bg(t,glow=(235,40,45),gy=0.48)
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    a=eoc(prog(lt,0.0,0.2))
    draw_text(d,(W/2,700),"MEET",mono(34,700),with_alpha(ACC,a),track=10,anchor="ms")
    d.text((W/2,930+(1-a)*30),"Hugging",font=inter(190,850),fill=with_alpha(INK,a),anchor="ms")
    ba=eoc(prog(lt,0.08,0.3))
    SHINY.append(("Bay",caps.playfair(int(380*lerp(1.15,1.0,eoc(prog(lt,0.08,0.4))))),W/2,1235+(1-ba)*40,t-lt+0.1,ba))
    b=eoc(prog(t,T['pirated']-0.1,0.4))
    d.text((W/2,1395+(1-b)*24),"a pirate copy of Hugging Face",font=serif(76),fill=with_alpha(INK,b),anchor="ms")
    return img,L

NODES=None
def card_torrent(t,lt,fi):
    global NODES
    img=card_bg(t,gy=0.5)
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    cx,cy=W/2,1010
    if NODES is None:
        r=np.random.default_rng(9); NODES=[]
        while len(NODES)<22:
            x=r.uniform(-1,1); y=r.uniform(-1,1)
            if x*x+y*y>1: continue
            px,py=cx+x*400,cy+y*330
            if all(math.dist((px,py),n[:2])>95 for n in NODES): NODES.append((px,py,r.uniform(0,0.5)))
        global EDGES
        EDGES=set()
        for i,n in enumerate(NODES):
            ds=sorted(range(len(NODES)),key=lambda j:math.dist(n[:2],NODES[j][:2]))[1:4]
            for j in ds: EDGES.add((min(i,j),max(i,j)))
        EDGES=[(i,j,r.uniform(0,1)) for i,j in sorted(EDGES)]
    for i,j,ph in EDGES:
        a=eoc(prog(lt,0.15+max(NODES[i][2],NODES[j][2]),0.4))
        if a<=0: continue
        (x0,y0,_),(x1,y1,_)=NODES[i],NODES[j]
        d.line([(x0,y0),(x1,y1)],fill=with_alpha(INK,0.16*a),width=2)
        q=(lt*0.9+ph)%1.0
        px,py=lerp(x0,x1,q),lerp(y0,y1,q)
        d.ellipse((px-5,py-5,px+5,py+5),fill=with_alpha(ACC,a))
    for x,y,dl in NODES:
        a=eback(prog(lt,0.05+dl,0.35))
        if a<=0: continue
        rr=13*a
        d.ellipse((x-rr,y-rr,x+rr,y+rr),fill=with_alpha(INK,min(1,a)))
    a=eoc(prog(lt,0.0,0.35))
    draw_text(d,(W/2,520),"DOWNLOADED THROUGH",mono(30,700),with_alpha(MUTE,a),track=6,anchor="ms")
    SHINY.append(("torrents",caps.playfair(160),W/2,670,t-lt+0.1,a))
    b=eoc(prog(lt,0.6,0.4))
    draw_text(d,(W/2,1420),"PEER  ·  TO  ·  PEER",inter(44,800),with_alpha(ACC,b),track=6,anchor="ms")
    draw_text(d,(W/2,1482),"no single server to shut down",mono(30,500),with_alpha(MUTE,b),anchor="ms")
    return img,L

SHINY=[]
CARD_FN=dict(openweight=card_openweight,two=card_two,bay=card_bay,torrent=card_torrent)

def render_card(name,t,lt,fi):
    SHINY.clear()
    img,L=CARD_FN[name](t,lt,fi)
    img=neon_composite(img.astype(np.float32),L,0,glow=0.55,streak=0.0,shadow=0.5,ca=0)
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
    else:
        frame=base
    # overlays (on video only)
    if cardvis<0.98:
        L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
        topv=0
        for f in OVERLAYS: topv=max(topv,f(t,d,L) or 0)
        if topv>0:
            frame=frame*(1-TOPG*topv*(1-cardvis))
            if cardvis>0:
                arr=np.asarray(L).copy(); arr[...,3]=(arr[...,3]*(1-cardvis)).astype(np.uint8); L=Image.fromarray(arr)
            frame=neon_composite(frame,L,0,glow=0.35,streak=0.0,ca=0)
        frame=frame*(1-BOTG*(1-cardvis))
        frame=caps.composite(frame,t,CPAGES,1-cardvis)
    for (lt0,ld,lsg,lsd) in LEAKS:
        lk=light_leak(t,lt0,ld,lsg,lsd)
        if lk is not None: frame=screen(frame,lk)
    # fade from/to black
    if t<0.12: frame*=eoc(t/0.12)
    if t>END-0.5: frame*=1-eio(prog(t,END-0.5,0.5))
    return np.clip(frame,0,255).astype(np.uint8)

yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
VIG=(1-0.38*np.clip((np.sqrt(((xx-W/2)/(W*0.75))**2+((yy-H*0.42)/(H*0.72))**2)-0.45)/0.6,0,1)**1.6)[...,None]
BOTG=(0.5*np.exp(-((yy-1290)/300)**2))[...,None]
TOPG=(0.55*np.clip(1-yy/700,0,1)**1.4)[...,None]
del yy,xx

# SFX for cards & overlays
for (s,e,n,ti,to) in CARDS:
    sfx(s-0.2,"whoosh",0.9 if ti=="whip" else 0.7)
    sfx(e-0.16,"whoosh",0.65)
    if n=="bay": sfx(s,"boom",1.0); sfx(s-0.02,"glitch",0.8); sfx(T['so']-0.2,"riser_end@"+str(round(s,3)),0.7)
    if n=="two": sfx(s,"boom",0.7)
    if n=="torrent": sfx(s+0.3,"sparkle",0.4)
sfx(T['dollar']-0.06,"boom",0.85)
sfx(T['pirates0']-0.03,"stamp",1.0); sfx(T['copied']-0.03,"stamp",0.85)
for k in ['free1','dl','laptop']: sfx(T[k]-0.08 if k!='laptop' else T[k]-0.33,"pop",0.55)
sfx(T['without']-0.05,"blip_down",0.5)
sfx(T['hf1']-0.1,"swish_soft",0.5); sfx(T['first']-0.1,"swish_soft",0.5); sfx(T['second']-0.1,"swish_soft",0.5)
sfx(T['restr1'],"click",0.6); sfx(T['buying']-0.1,"swish_soft",0.4); sfx(T['face2']-0.05,"pop",0.5)
sfx(T['says']-0.15,"swish_soft",0.45); sfx(T['change']-0.05,"scratch",0.5)
sfx(T['hf_of']-0.15,"swish_soft",0.5); sfx(T['it_has']-0.1,"swish_soft",0.45); sfx(T['restr2']-0.1,"swish_soft",0.4)
for i in range(12): sfx(T['n148']-0.15+i*0.09*(1+i*0.08),"tick",0.22)
sfx(T['follow']-0.06,"pop",0.6); sfx(T['comment']-0.08,"swish_soft",0.45)
for i in range(4): sfx(T['link']-0.05+i/16,"key",0.35)
sfx(T['pirates3'],"boom",0.6)
for st,L_ in [(T['its']+0.15,19),(T['chatgpt']-0.05,29),(T['chatgpt']+0.9,23)]:
    for i in range(0,L_,2): sfx(st+i/42,"key",0.16)

LEAKS=[(0.0,0.9,0.9,1),(T['dollar']-0.1,0.7,0.6,2),(T['pirates0']-0.05,0.6,0.7,3)]
for i,(cs_,ce_,n_,ti_,to_) in enumerate(CARDS):
    LEAKS.append((cs_-0.3,0.65,0.9 if n_!='bay' else 1.2,10+i)); LEAKS.append((ce_-0.3,0.6,0.6,20+i))
LEAKS+= [(T['first']-0.2,0.5,0.4,31),(T['second']-0.2,0.5,0.4,32),(T['copied']-0.05,0.5,0.6,33),(T['n148']-0.1,0.8,0.5,34),(T['follow']-0.2,0.8,0.7,35),(T['pirates3']-0.1,0.7,0.5,36)]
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
    enc=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
        "-vf","unsharp=5:5:0.45:5:5:0,noise=alls=2:allf=t","-c:v","libx264","-preset","slow","-crf","19","-pix_fmt","yuv420p","video_only.mp4"],stdin=subprocess.PIPE)
    t0=time.time()
    for fi,src in enumerate(kept_stream()):
        if fi>=NOUT: break
        enc.stdin.write(compose(fi/FPS,fi,src).tobytes())
        if fi%150==0: print(fi,"/",NOUT,round(time.time()-t0,1),"s",flush=True)
    enc.stdin.close(); enc.wait(); print("done",time.time()-t0)
