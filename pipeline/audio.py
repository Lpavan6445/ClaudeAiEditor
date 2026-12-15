import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt
SR=48000
tl=json.load(open("timeline.json")); T=tl['T']; DUR=tl['total']+0.3
N=int(DUR*SR)
rng=np.random.default_rng(1)
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],btype='band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,btype='low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,btype='high',fs=SR,output='sos'),x)
def tt(d): return np.arange(int(d*SR))/SR
def place(buf,sig,t,g=1.0,pan=0.0):
    i=int(t*SR)
    if i<0: sig=sig[-i:]; i=0
    n=min(len(sig),N-i)
    if n<=0: return
    l=np.cos((pan+1)*np.pi/4); r=np.sin((pan+1)*np.pi/4)
    if sig.ndim==1:
        buf[i:i+n,0]+=sig[:n]*g*l*1.414; buf[i:i+n,1]+=sig[:n]*g*r*1.414
    else: buf[i:i+n]+=sig[:n]*g

# ---------------- SFX ----------------
def whoosh(d=0.5,lo=300,hi=5000,pk=0.6):
    t=tt(d); n=rng.normal(0,1,len(t))
    bands=np.geomspace(lo,hi,6); out=np.zeros((len(t),2))
    pos=t/d
    for k,f in enumerate(bands):
        s=bp(n,f*0.7,min(f*1.4,20000))
        c=k/(len(bands)-1)
        w=np.exp(-((pos-c*pk*1.2)/0.25)**2)
        out[:,0]+=s*w*(1-pos*0.7); out[:,1]+=s*w*(0.3+pos*0.7)
    e=np.where(pos<pk,(pos/pk)**2,np.exp(-(pos-pk)*9))
    return out*e[:,None]*0.6
def boom(d=1.6):
    t=tt(d); f=35+75*np.exp(-t*9); ph=2*np.pi*np.cumsum(f)/SR
    s=np.sin(ph)*np.exp(-t*2.6)
    cl=lp(rng.normal(0,1,len(t)),900)*np.exp(-t*40)*0.5
    x=np.tanh((s+cl)*1.6)*0.8
    return x
def hit_soft():
    t=tt(0.35); f=60+60*np.exp(-t*25); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*12)*0.7
def stamp():
    t=tt(0.4); f=60+110*np.exp(-t*30)
    th=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*14)
    nz=bp(rng.normal(0,1,len(t)),180,2500)*np.exp(-t*35)*0.9
    return np.tanh((th+nz)*2)*0.75
def pop():
    t=tt(0.08); f=700+900*(t/0.08); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*60)*0.6
def tick():
    t=tt(0.015); return np.sin(2*np.pi*3200*t)*np.exp(-t*400)*0.6
def key():
    t=tt(0.03); return bp(rng.normal(0,1,len(t)),1800,6500)*np.exp(-t*220)*0.9
def click():
    t=tt(0.05); return (bp(rng.normal(0,1,len(t)),800,4000)*np.exp(-t*120)+np.sin(2*np.pi*1500*t)*np.exp(-t*90)*0.5)*0.8
def blip_down():
    t=tt(0.2); f=1300-900*(t/0.2); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*14)*0.45
def scratch():
    t=tt(0.38); n=rng.normal(0,1,len(t)); s=bp(n,2000,7000)
    am=0.5+0.5*np.sin(2*np.pi*22*t)
    return s*am*np.sin(np.pi*t/0.38)*0.35
def glitch():
    t=tt(0.32); out=np.zeros(len(t)); i=0
    while i<len(t):
        L=int(rng.uniform(0.012,0.04)*SR); f=rng.choice([180,440,880,1760,3500])
        seg=np.sign(np.sin(2*np.pi*f*t[:L]))*rng.uniform(0.2,0.5)
        out[i:i+L]=seg[:len(out[i:i+L])]; i+=L+int(rng.uniform(0,0.015)*SR)
    return lp(out,6000)*0.5
def sparkle():
    out=np.zeros(int(0.8*SR))
    for k in range(7):
        st=int(rng.uniform(0,0.4)*SR); t=tt(0.35); f=rng.uniform(2500,6000)
        s=np.sin(2*np.pi*f*t)*np.exp(-t*14)*0.18
        out[st:st+len(s)]+=s[:len(out)-st]
    return out
def riser(d):
    t=tt(d); n=rng.normal(0,1,len(t)); out=np.zeros(len(t)); pos=t/d
    for k,f in enumerate(np.geomspace(400,7000,8)):
        out+=bp(n,f*0.8,f*1.25)*np.exp(-((pos-k/7)/0.22)**2)
    tone=np.sin(2*np.pi*np.cumsum(220+660*pos**2)/SR)*0.15
    return (out*0.5+tone)*pos**2.2

SFXBUF=np.zeros((N,2))
GEN=dict(whoosh=lambda:whoosh(),swish_soft=lambda:whoosh(0.3,1200,9000,0.5)*0.6,boom=boom,hit_soft=hit_soft,stamp=stamp,
         pop=pop,tick=tick,key=key,click=click,blip_down=blip_down,scratch=scratch,glitch=glitch,sparkle=sparkle)
for t,kind,g in tl['sfx']:
    if kind.startswith("riser_end@"):
        e=float(kind.split("@")[1]); d=e-t
        place(SFXBUF,riser(d),t,g*0.9); continue
    s=GEN[kind]()
    pre=0.3 if kind=="whoosh" else (0.18 if kind=="swish_soft" else 0)
    place(SFXBUF,s,t-pre+0.1 if pre else t,g,pan=rng.uniform(-0.25,0.25))

# ---------------- MUSIC ----------------
BPM=96; beat=60/BPM; bar=4*beat
def nf(m): return 440*2**((m-69)/12)
PROG=[(57,[57,60,64,69]),(53,[53,57,60,65]),(48,[55,60,64,67]),(52,[52,59,64,67])]  # Am F C Em
t_all=np.arange(N)/SR
def saw(f,t,nh=14):
    s=np.zeros_like(t)
    for h in range(1,nh+1):
        if f*h>16000: break
        s+=np.sin(2*np.pi*f*h*t)/h
    return s
pad=np.zeros((N,2)); bass=np.zeros(N); kick=np.zeros(N); hats=np.zeros(N); pluck=np.zeros((N,2))
nb=int(DUR/bar)+1
for b in range(nb):
    root,ch=PROG[b%4]; st=b*bar; i0=int(st*SR); L=int(bar*SR)+int(0.6*SR)
    t=np.arange(L)/SR
    envp=np.minimum(1,t/0.5)*np.exp(-np.maximum(0,t-bar)*6)
    for m in ch:
        f=nf(m)
        l=saw(f*0.997,t); r=saw(f*1.003,t)
        seg=np.stack([l,r],1)*envp[:,None]*0.05
        n=min(L,N-i0)
        if n>0: pad[i0:i0+n]+=seg[:n]
    # bass 8ths
    for k in range(8):
        s=st+k*beat/2; i=int(s*SR); d=int(beat/2*SR)
        tb=np.arange(d)/SR; fb=nf(root-24)
        sig=(np.sin(2*np.pi*fb*tb)+0.25*np.sin(4*np.pi*fb*tb))*np.exp(-tb*5)*(1 if k%2==0 else 0.7)
        n=min(d,N-i)
        if n>0: bass[i:i+n]+=sig[:n]*0.5
    # kick on 1 and 3, hats on 8th offbeats
    for k in range(4):
        s=st+k*beat; i=int(s*SR)
        if k in (0,2):
            tk=tt(0.4); fk=45+90*np.exp(-tk*30); sig=np.sin(2*np.pi*np.cumsum(fk)/SR)*np.exp(-tk*8)
            n=min(len(sig),N-i)
            if n>0: kick[i:i+n]+=sig[:n]*0.8
        for off in (0.5,):
            j=int((s+off*beat)*SR); th=tt(0.06)
            sig=hp(rng.normal(0,1,len(th)),7000)*np.exp(-th*70)
            n=min(len(sig),N-j)
            if n>0: hats[j:j+n]+=sig[:n]*0.18
    # pluck arp 8ths
    arp=[ch[0]+12,ch[2]+12,ch[1]+12,ch[3]+12,ch[2]+12,ch[1]+12,ch[3]+12,ch[2]+24]
    for k,m in enumerate(arp):
        s=st+k*beat/2; i=int(s*SR); tp=tt(0.5); f=nf(m)
        sig=(np.sin(2*np.pi*f*tp)+0.3*np.sin(4*np.pi*f*tp))*np.exp(-tp*9)*0.12
        pan=-0.4 if k%2 else 0.4
        n=min(len(sig),N-i)
        if n>0:
            pluck[i:i+n,0]+=sig[:n]*(1-pan)/2*1.4; pluck[i:i+n,1]+=sig[:n]*(1+pan)/2*1.4
pad=np.stack([lp(pad[:,0],1400),lp(pad[:,1],1400)],1)
pad_dark=np.stack([lp(pad[:,0],380),lp(pad[:,1],380)],1)
pluck=np.stack([lp(pluck[:,0],3500),lp(pluck[:,1],3500)],1)

# section automation (0..1 gains over time)
def ramp(a,b,d=0.3):  # 0 before a, 1 between, fades
    x=np.clip((t_all-a)/d,0,1)*np.clip((b-t_all)/d,0,1); return x
tension=ramp(T['but2'],T['bay']-0.02,0.5)
groove=1-tension
closing=ramp(T['every'],T['follow'],0.6)
g_kick=groove*(1-closing)*np.clip(t_all/0.8,0,1)
g_kick[:int(T['dollar']*SR)]=0
g_hat=groove*(1-closing)
g_pluck=groove
g_bass=groove*(1-0.5*closing)
mix=np.zeros((N,2))
mix+=pad*(groove*(1+0.6*closing))[:,None]*1.0
mix+=pad_dark*tension[:,None]*1.6
mix+=pluck*g_pluck[:,None]
for x,g in [(bass,g_bass*0.9+tension*0.5),(kick,g_kick),(hats,g_hat)]:
    mix[:,0]+=x*g; mix[:,1]+=x*g
# kick sidechain pump on pad/pluck
pump=np.ones(N)
for b in range(nb):
    for k in (0,2):
        i=int((b*bar+k*beat)*SR); d=int(0.25*SR); n=min(d,N-i)
        if n>0: pump[i:i+n]=np.minimum(pump[i:i+n],1-0.5*np.exp(-np.arange(n)/SR*14))
mix*=(1-(1-pump)*g_kick)[:,None]
fade=np.clip((DUR-0.2-t_all)/1.4,0,1); fi=np.clip(t_all/0.4,0,1)
mix*=(fade*fi)[:,None]
mix/=np.max(np.abs(mix))+1e-9
sf.write("music.wav",(mix*0.8).astype(np.float32),SR)
SFXBUF/=max(1.0,np.max(np.abs(SFXBUF)))
sf.write("sfx.wav",(SFXBUF*0.9).astype(np.float32),SR)
print("ok",DUR)
