import cv2,numpy as np,onnxruntime as o
s=o.InferenceSession('dl/rvm.onnx');T=[]
for q in(.25,.35,.6):
    r=[np.zeros((1,1,1,1),np.float32)]*4
    for i in range(660,626,-1):   # run backwards: pose is easier to lock on from the end
        F=cv2.imread(f'src/{i+1:05d}.jpg')[...,::-1].astype(np.float32)/255
        f,p,*r=s.run(None,{'src':F.transpose(2,0,1)[None],'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3],'downsample_ratio':np.array([q],np.float32)})
        cv2.imwrite(f'mat/t{int(q*100)}_{i}.png',(p[0,0]*255).astype(np.uint8))
print(1)
