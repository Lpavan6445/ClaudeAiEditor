import cv2,numpy as np,onnxruntime as o,sys
IDX=[range(200,215),range(251,266)];ref={}
def body(F):
    G=F.copy();G[330:490,240:480]=0;return G.mean()
mn=None
for R in IDX:
    fs=[cv2.imread(f'rf/{i:04d}.png').astype(np.float32) for i in R];top=np.median(sorted(body(f) for f in fs)[-6:])
    for i,f in zip(R,fs):
        g=body(f)/top;ref[i]=(f,g);m=f[...].min(2);mn=m if mn is None else np.minimum(mn,m)
mask=np.zeros(mn.shape,np.uint8);mask[355:460,262:462]=(mn[355:460,262:462]>70)*255
mask=cv2.dilate(mask,cv2.getStructuringElement(2,(11,11)))
so=o.SessionOptions();so.intra_op_num_threads=4
s=o.InferenceSession('dl/rvm.onnx',so);esr=o.InferenceSession('dl/esr.onnx',so) if len(sys.argv)>1 else None
for R in IDX:
    r=[np.zeros((1,1,1,1),np.float32)]*4
    for w,i in [(0,R[0])]*5+[(1,i) for i in R]:
        f,g=ref[i];f=np.clip(f/min(g,1),0,255).astype(np.uint8)
        f=cv2.inpaint(f,mask,5,cv2.INPAINT_TELEA)
        if g<.9:f=cv2.bilateralFilter(f,7,14,5)
        if not esr:
            x=f[...,::-1].astype(np.float32).transpose(2,0,1)[None]/255
            _,p,*r=s.run(None,{'src':x,'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3],'downsample_ratio':np.array([.4],np.float32)})
            if w:cv2.imwrite(f'mat/{90000+i}.png',(p[0,0]*255).astype(np.uint8));cv2.imwrite(f'hi/{90000+i}.jpg',cv2.resize(f,(1248,2224),interpolation=cv2.INTER_CUBIC),[1,96])
        elif w:
            u=esr.run(None,{'x':f[...,::-1].astype(np.float32).transpose(2,0,1)[None]/255})[0][0].transpose(1,2,0)[...,::-1].clip(0,1)*255
            u=cv2.resize(u,(1248,2224),interpolation=cv2.INTER_AREA)*.75+cv2.resize(f,(1248,2224),interpolation=cv2.INTER_CUBIC)*.25
            cv2.imwrite(f'hi/{90000+i}.jpg',u.astype(np.uint8),[1,96])
