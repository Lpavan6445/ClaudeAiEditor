import cv2,numpy as np,onnxruntime as o,sys,os,time
from concurrent.futures import ThreadPoolExecutor
R=[(5.1,6.45),(7.3,8.5),(9.4,10.65),(11.8,12.65),(17.4,18.95),(40.7,41.65),(20.9,22.05)]
mode=sys.argv[1];os.makedirs('mat',exist_ok=True);os.makedirs('hi',exist_ok=True)
so=o.SessionOptions();so.intra_op_num_threads=4
if mode=='mat':
    s=o.InferenceSession('dl/rvm.onnx',so)
    for a,b in R:
        r=[np.zeros((1,1,1,1),np.float32)]*4
        for i in range(int(a*30)-6,int(b*30)+1):
            F=cv2.imread(f'src/{i+1:05d}.jpg')[...,::-1].astype(np.float32)/255
            f,p,*r=s.run(None,{'src':F.transpose(2,0,1)[None],'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3],'downsample_ratio':np.array([.45],np.float32)})
            if i>=int(a*30):cv2.imwrite(f'mat/{i:05d}.png',(p[0,0]*255).astype(np.uint8))
else:
    s=o.InferenceSession('dl/esr.onnx',so)
    L=[i for a,b in R for i in range(int(a*30),int(b*30)+1)]
    if mode=='t':L=[177]
    for i in L:
        out=f'hi/{i:05d}.jpg'
        if os.path.exists(out) and mode!='t':continue
        t=time.time();F=cv2.imread(f'src/{i+1:05d}.jpg');A=cv2.imread(f'mat/{i:05d}.png',0)
        ys,xs=np.where(A>40);y0,y1,x0,x1=max(0,ys.min()-12),min(960,ys.max()+12),max(0,xs.min()-12),min(624,xs.max()+12)
        c=F[y0:y1,x0:x1,::-1].astype(np.float32).transpose(2,0,1)[None]/255
        u=s.run(None,{'x':c})[0][0].transpose(1,2,0)[...,::-1].clip(0,1)*255
        B=cv2.resize(F,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4)
        u=cv2.resize(u,((x1-x0)*2,(y1-y0)*2),interpolation=cv2.INTER_AREA)
        w=np.zeros(u.shape[:2],np.float32);w[8:-8,8:-8]=1;w=cv2.GaussianBlur(w,(0,0),4)[...,None]*.7
        q=B[2*y0:2*y1,2*x0:2*x1];q[:]=(u*w+q*(1-w)).clip(0,255)
        cv2.imwrite(out,B,[1,96])
        if mode=='t':print(time.time()-t,c.shape);cv2.imwrite('cmp.jpg',np.hstack([cv2.resize(F,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)[440:1060,250:950],B[440:1060,250:950]]))
    print(len(L))
