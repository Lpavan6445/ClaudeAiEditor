import cv2,numpy as np,onnxruntime as o
from concurrent.futures import ThreadPoolExecutor
s=o.InferenceSession('dl/rvm.onnx');rd=lambda i:cv2.imread(f'src/{i+1:05d}.jpg')
def run(idx,q):
    r=[np.zeros((1,1,1,1),np.float32)]*4;out={}
    for i in idx:
        F=rd(i)[...,::-1].astype(np.float32)/255
        _,p,*r=s.run(None,{'src':F.transpose(2,0,1)[None],'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3],'downsample_ratio':np.array([q],np.float32)});out[i]=(p[0,0]*255).astype(np.uint8)
    return out
def biggest(m):
    n,l,st,_=cv2.connectedComponentsWithStats((m>60).astype(np.uint8))
    k=1+st[1:,4].argmax();g=cv2.dilate((l==k).astype(np.uint8),np.ones((9,9)));return m*g
def show(a):return cv2.resize(a,(150,267))
rows=[]
for kind,a,b in(('cry',652,722),('dance',932,984)):
    f=list(range(a,b));A=run(f,.35);B=run(f[::-1],.35);C=run(f,.6)
    for i in f:
        old=cv2.imread(f'mat/{i:05d}.png',0);S=[A[i],B[i],C[i]]+([old] if old is not None else [])
        m=np.max(S,0) if kind=='cry' else np.median(S,0).astype(np.uint8)
        cv2.imwrite(f'mat/{i:05d}.png',biggest(m))
    pick=f[::len(f)//11][:11];rows.append(np.hstack([show((rd(i)*(cv2.imread(f'mat/{i:05d}.png',0)[...,None]/255.)+np.array([200,0,200])*(1-cv2.imread(f'mat/{i:05d}.png',0)[...,None]/255.)).astype(np.uint8)) for i in pick]))
cv2.imwrite('m3.jpg',np.vstack(rows))
