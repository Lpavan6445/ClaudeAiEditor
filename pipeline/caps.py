# Studio caption system: hierarchy (bold sans / big italic keyword / small trailing line),
# blue gradient + shine on the keyword, deep soft shadows, motion-blur entrances.
import numpy as np, cv2, math
from PIL import Image, ImageDraw, ImageFont
from gfx import inter, clamp, prog, eoc, eio, F
W,H=1080,1920
BLUE_TOP=np.array([255,170,160],np.float32)
BLUE_MID=np.array([235,40,45],np.float32)
BLUE_BOT=np.array([150,10,20],np.float32)
_pf={}
def playfair(size,wght=800):
    k=(size,wght)
    if k not in _pf:
        f=ImageFont.truetype(F+"PlayfairDisplay-Italic[wght].ttf",size)
        try: f.set_variation_by_axes([wght])
        except Exception: pass
        _pf[k]=f
    return _pf[k]

MAXW=940
S1,S2,S3=84,168,60   # line sizes

def build(words,keys,END):
    # phrases
    ph=[];cur=[]
    for i,x in enumerate(words):
        if cur and (x['os']-cur[-1]['oe']>0.35 or len(cur)>=6): ph.append(cur);cur=[]
        cur.append(x)
        if x['w'][-1] in ".?,!": ph.append(cur);cur=[]
    if cur: ph.append(cur)
    # split so each phrase has <=1 keyword (keyword = x['key'])
    out=[]
    for p in ph:
        ks=[i for i,x in enumerate(p) if x['key']]
        while len(ks)>1:
            cut=ks[1] if ks[1]-ks[0]>1 else ks[1]
            out.append(p[:cut]); p=p[cut:]; ks=[i for i,x in enumerate(p) if x['key']]
        out.append(p)
    pages=[]
    for i,p in enumerate(out):
        st=p[0]['os']-0.06
        en=out[i+1][0]['os']-0.06 if i+1<len(out) else END
        en=min(en,p[-1]['oe']+0.7)
        pages.append((st,en,layout(p)))
    return pages

def _fit(text,fn,size,maxw):
    s=size
    while fn(s).getlength(text)>maxw and s>30: s-=2
    return s

def layout(p):
    """returns list of lines: (kind, [words], size)"""
    ki=[i for i,x in enumerate(p) if x['key']]
    lines=[]
    def sansline(ws,size,kind):
        f=inter(size,800)
        def wd(a): return f.getlength(" ".join(w['w'] for w in a))
        if wd(ws)<=MAXW*0.82 or len(ws)<2:
            s=size
            while wd(ws)>MAXW and s>40: s-=2; f2=inter(s,800); size=s; f=f2
            lines.append((kind,ws,size)); return
        best=min(range(1,len(ws)),key=lambda i:max(wd(ws[:i]),wd(ws[i:])))
        lines.append((kind,ws[:best],size)); lines.append((kind,ws[best:],size))
    if ki:
        k=ki[0]
        if p[:k]: sansline(p[:k],S1,"a")
        kw=p[k]; lines.append(("k",[kw],_fit(kw['w'],lambda s:playfair(s),S2,MAXW)))
        if p[k+1:]: sansline(p[k+1:],S3,"c")
    else:
        sansline(p,S1,"a")
    return lines

def _mblur(img,k):
    k=int(k)
    if k<2: return img
    ker=np.zeros((k,1),np.float32); ker[:,0]=1.0/k
    return cv2.filter2D(img,-1,ker)

def _word_img(x,kind,size,t):
    txt=x['w']
    f=playfair(size) if kind=="k" else inter(size,800 if kind=="a" else 700)
    asc,desc=f.getmetrics()
    w=int(f.getlength(txt))+int(size*0.5); h=asc+desc+int(size*0.3)
    m=Image.new("L",(w,h),0); ImageDraw.Draw(m).text((int(size*0.2),int(size*0.1)),txt,font=f,fill=255)
    mask=np.asarray(m).astype(np.float32)/255
    if kind=="k":
        yy=np.linspace(0,1,h)[:,None,None]
        grad=np.where(yy<0.5,BLUE_TOP*(1-yy*2)+BLUE_MID*(yy*2),BLUE_MID*(2-yy*2)+BLUE_BOT*(yy*2-1))
        rgb=np.broadcast_to(grad,(h,w,3)).copy()
        # shine sweep: diagonal band crossing once after entrance
        sp=prog(t,x['os']+0.12,0.55)
        if 0<sp<1:
            xx=np.arange(w)[None,:]; yv=np.arange(h)[:,None]
            c=-0.3*w+sp*1.6*w
            band=np.exp(-(((xx-c)+(yv-h/2)*0.5)/(w*0.07))**2)
            rgb=rgb+(255-rgb)*band[...,None]*0.85
        # top highlight lip
        rgb=rgb+(255-rgb)*np.clip(1-yy*4,0,1)*0.15
    else:
        col=np.array([255,255,255] if kind=="a" else [235,235,240],np.float32)
        rgb=np.broadcast_to(col,(h,w,3)).copy()
    return rgb,mask,int(size*0.2),int(size*0.1)+asc

def render(t,pages,vis):
    if vis<=0.01: return None
    pg=None
    for st,en,lines in pages:
        if st<=t<en: pg=(st,en,lines); break
    if not pg: return None
    st,en,lines=pg
    fade=1-eio(prog(t,en-0.12,0.12))
    # line heights
    gap={"a":0.98,"k":0.92,"c":1.1}
    hs=[s*gap[k] for k,_,s in lines]
    total=sum(hs)
    LH=int(total+200); top=int(LH/2-total/2)+40
    canvas=np.zeros((LH,W,3),np.float32); A=np.zeros((LH,W),np.float32)
    glowA=np.zeros((LH,W),np.float32)
    y=top
    for (kind,ws,size),hh in zip(lines,hs):
        base=y+hh*0.82
        if kind=="k": base=y+hh*0.80
        f=playfair(size) if kind=="k" else inter(size,800 if kind=="a" else 700)
        sp=f.getlength(" ")
        tw=sum(f.getlength(x['w']) for x in ws)+sp*(len(ws)-1)
        xx=W/2-tw/2
        for x in ws:
            p=prog(t,x['os']-0.08,0.24)
            if p<=0: xx+=f.getlength(x['w'])+sp; continue
            e=eoc(p)
            rgb,mask,ox,oasc=_word_img(x,kind,size,t)
            dy=(1-e)*(46 if kind!="k" else 70)
            blur=(1-e)*(38 if kind!="k" else 60)
            if kind=="k":
                sc=1+0.18*(1-eoc(prog(t,x['os']-0.08,0.32)))
                if sc>1.001:
                    nh,nw=int(mask.shape[0]*sc),int(mask.shape[1]*sc)
                    rgb=cv2.resize(rgb,(nw,nh)); mask=cv2.resize(mask,(nw,nh)); ox=int(ox*sc+(nw-mask.shape[1])/2*0); oasc=int(oasc*sc)
                    xx_adj=-(nw/sc*(sc-1))/2
                else: xx_adj=0
            else: xx_adj=0
            mask=_mblur(mask,blur); rgb=_mblur(rgb,blur)
            a=mask*e*fade*vis
            px=int(xx-ox+xx_adj); py=int(base-oasc+dy)
            h_,w_=a.shape
            y0,y1=max(0,py),min(LH,py+h_); x0,x1=max(0,px),min(W,px+w_)
            if y1>y0 and x1>x0:
                sa=a[y0-py:y1-py,x0-px:x1-px]; sr=rgb[y0-py:y1-py,x0-px:x1-px]
                canvas[y0:y1,x0:x1]=canvas[y0:y1,x0:x1]*(1-sa[...,None])+sr*sa[...,None]
                A[y0:y1,x0:x1]=A[y0:y1,x0:x1]*(1-sa)+sa
                if kind=="k": glowA[y0:y1,x0:x1]=np.maximum(glowA[y0:y1,x0:x1],sa)
            xx+=f.getlength(x['w'])+sp
        y+=hh
    return canvas,A,glowA,LH

def composite(frame,t,pages,vis,cy=1290):
    r=render(t,pages,vis)
    if r is None: return frame
    canvas,A,glowA,LH=r
    y0=int(cy-LH/2); y1=y0+LH
    if y0<0 or y1>H: return frame
    reg=frame[y0:y1]
    # deep soft shadow (two layers) + subtle blue bloom under keyword
    s1=np.roll(cv2.GaussianBlur(A,(0,0),3),3,axis=0)
    s2=np.roll(cv2.GaussianBlur(A,(0,0),18),12,axis=0)
    reg*=(1-np.clip(s1*0.55+s2*0.75,0,0.9))[...,None]
    g=cv2.GaussianBlur(glowA,(0,0),22)*0.55
    reg[:]=255-(255-reg)*(1-np.clip(g[...,None]*BLUE_MID[None,None,:]/255,0,1))
    reg[:]=reg*(1-A[...,None])+canvas*A[...,None]
    return frame

def shiny(frame,text,font,cx,base,t,t_on,alpha=1.0,glow=0.6):
    """Draw text with the studio red gradient + one-time shine sweep + bloom + deep shadow.
    cx = horizontal centre, base = baseline y (frame coords)."""
    if alpha<=0.01: return frame
    asc,desc=font.getmetrics(); pad=int(font.size*0.4)
    w=int(font.getlength(text))+pad*2; h=asc+desc+pad*2
    m=Image.new("L",(w,h),0); ImageDraw.Draw(m).text((pad,pad),text,font=font,fill=255)
    mask=np.asarray(m).astype(np.float32)/255
    yy=np.linspace(0,1,h)[:,None,None]
    # gradient spans the glyph box (pad..pad+asc+desc)
    gy=np.clip((yy*h-pad)/(asc+desc),0,1)
    rgb=np.where(gy<0.5,BLUE_TOP*(1-gy*2)+BLUE_MID*(gy*2),BLUE_MID*(2-gy*2)+BLUE_BOT*(gy*2-1))
    rgb=np.broadcast_to(rgb,(h,w,3)).copy()
    sp=prog(t,t_on+0.1,0.7)
    if 0<sp<1:
        xx=np.arange(w)[None,:]; yv=np.arange(h)[:,None]
        c=-0.3*w+sp*1.6*w
        band=np.exp(-(((xx-c)+(yv-h/2)*0.5)/(w*0.07))**2)
        rgb=rgb+(255-rgb)*band[...,None]*0.85
    rgb=rgb+(255-rgb)*np.clip(1-gy*4,0,1)*0.15
    a=mask*alpha
    px=int(cx-w/2); py=int(base-asc-pad)
    H_,W_=frame.shape[:2]
    y0,y1=max(0,py),min(H_,py+h); x0,x1=max(0,px),min(W_,px+w)
    if y1<=y0 or x1<=x0: return frame
    sa=a[y0-py:y1-py,x0-px:x1-px]; sr=rgb[y0-py:y1-py,x0-px:x1-px]
    # shadow + bloom on a padded region
    P=60; Y0,Y1=max(0,y0-P),min(H_,y1+P); X0,X1=max(0,x0-P),min(W_,x1+P)
    big=np.zeros((Y1-Y0,X1-X0),np.float32); big[y0-Y0:y1-Y0,x0-X0:x1-X0]=sa
    reg=frame[Y0:Y1,X0:X1]
    s2=np.roll(cv2.GaussianBlur(big,(0,0),16),10,axis=0)
    reg*=(1-np.clip(s2*0.8,0,0.85))[...,None]
    g=cv2.GaussianBlur(big,(0,0),20)*glow
    reg[:]=255-(255-reg)*(1-np.clip(g[...,None]*BLUE_MID[None,None,:]/255,0,1))
    sub=frame[y0:y1,x0:x1]
    sub[:]=sub*(1-sa[...,None])+sr*sa[...,None]
    return frame
