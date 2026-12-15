import json, subprocess, re
from config import WORK as S
FPS=30
import os as _os
_w=json.load(open(S+"/words.json"))
# cut point: end of the last spoken word you keep (override with REEL_END seconds, e.g. to drop a trailing "thank you")
END=float(_os.environ.get("REEL_END", _w[-1]['e']+0.25))
sil=[]
out=subprocess.run(["ffmpeg","-i",S+"/audio16k.wav","-af","silencedetect=n=-33dB:d=0.30","-f","null","-"],capture_output=True,text=True).stderr
for m in re.finditer(r"silence_end: ([0-9.]+) \| silence_duration: ([0-9.]+)",out):
    e=float(m.group(1)); d=float(m.group(2)); sil.append((e-d,e))
cuts=[]
for s,e in sil:
    a,b=s+0.08,e-0.10
    if b-a>0.10 and a<END: cuts.append((a,b))
keep=[]; t=0.0
for a,b in cuts:
    keep.append((t,a)); t=b
keep.append((t,END))
# frame-align
keep=[(round(a*FPS)/FPS, round(b*FPS)/FPS) for a,b in keep if b-a>0.05]
def s2o(ts):
    """source time -> output time"""
    o=0.0
    for a,b in keep:
        if ts<a: return o
        if ts<=b: return o+(ts-a)
        o+=b-a
    return o
TOTAL=sum(b-a for a,b in keep)
CUT_OUT=[]  # output times where cuts happen
o=0
for a,b in keep[:-1]:
    o+=b-a; CUT_OUT.append(o)
words=json.load(open(S+"/words.json"))
# monotonic fix
for i in range(1,len(words)):
    if words[i]['s']<words[i-1]['s']: words[i]['s']=words[i-1]['s']+0.05
for w in words:
    w['os']=s2o(w['s']); w['oe']=s2o(max(w['e'],w['s']+0.1))
def W(text, after=0.0, n=1):
    """output start time of the n-th word matching text whose source time>=after"""
    k=0
    for w in words:
        if w['s']>=after and w['w'].lower().strip('.,?!"')==text.lower().strip('.,?!"'):
            k+=1
            if k==n: return w['os']
    raise KeyError(text)
if __name__=="__main__":
    print(len(keep),"clips; total",round(TOTAL,2),"s (from",END,")")
    print(keep)
