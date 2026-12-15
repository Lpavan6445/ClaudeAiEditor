import json, re, difflib
from config import WORK as S
segs=json.load(open(S+"/segments.json")); zw=json.load(open(S+"/zwords.json"))
# script.json maps each speech segment index (from segments.json) to the corrected text.
# Run transcribe.py first, then fix the text in script.json (names, numbers, mishears).
script={int(k):v for k,v in json.load(open(S+"/script.json")).items()}
norm=lambda w:re.sub(r"[^a-z0-9]","",w.lower())
out=[]
for i,txt in script.items():
    sg=segs[i]; z=[w for w in zw if sg['start']-0.2<=w['s']<=sg['end']+0.2]
    toks=txt.split(); a=[norm(t) for t in toks]; b=[norm(w['w']) for w in z]
    sm=difflib.SequenceMatcher(None,a,b,autojunk=False); times=[None]*len(toks)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): times[blk.a+k]=z[blk.b+k]['s']
    # fuzzy for replace ops
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if tag=='replace':
            for k in range(i1,i2):
                j=j1+int((k-i1)*(j2-j1)/(i2-i1)); times[k]=z[j]['s']
    # interpolate
    st=sg['start']; en=sg['end']
    known=[(k,t) for k,t in enumerate(times) if t is not None]
    for k in range(len(times)):
        if times[k] is None:
            prev=max([kt for kt in known if kt[0]<k],default=(-1,st),key=lambda x:x[0]); nxt=min([kt for kt in known if kt[0]>k],default=(len(times),en),key=lambda x:x[0])
            times[k]=prev[1]+(nxt[1]-prev[1])*(k-prev[0])/(nxt[0]-prev[0])
    for k in range(len(toks)):
        e=times[k+1] if k+1<len(toks) else min(en, times[k]+0.6)
        out.append(dict(seg=i,w=toks[k],s=round(times[k],3),e=round(e,3)))
json.dump(out,open(S+"/words.json","w"),indent=0)
for o in out: print(o['seg'],f"{o['s']:.2f}",o['w'])
