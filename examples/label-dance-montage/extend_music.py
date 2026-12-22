"""Extend the track by one 4-kick loop and let the last hit ring out."""
import soundfile as sf,numpy as np
from scipy.signal import fftconvolve
y,sr=sf.read('r48.wav');m=y.mean(1)
s=int(9.90*sr);n=int(.35*sr);best=max(range(int(3.070*sr),int(3.079*sr)),key=lambda L:float(m[s-n:s]@m[s-n-L:s-L]))
L=best;print('loop',L/sr);x=int(.012*sr)
f=np.linspace(0,1,2*x)[:,None]
out=np.concatenate([y[:s-x],y[s-x:s+x]*(1-f)+y[s-x-L:s+x-L]*f,y[s+x-L:]]);end=len(out)/sr;print('dry end',end)
T=int(14.1*sr);o=np.zeros((T,2));o[:len(out)]=out
k=int((9.94+L/sr)*sr)                       # last kick
g=np.ones(T);a=k+int(.10*sr);b=len(out);g[a:b]=np.cos(np.linspace(0,np.pi/2,b-a))**1.2;g[b:]=0;o*=g[:,None]
rng=np.random.RandomState(1);t=np.arange(int(1.6*sr))/sr
ir=rng.randn(len(t),2)*np.exp(-t/.30)[:,None];ir=np.apply_along_axis(lambda v:np.convolve(v,np.ones(9)/9,'same'),0,ir);ir/=np.sqrt((ir**2).sum(0))
send=np.zeros_like(o);q=k-int(.02*sr);send[q:]=o[q:]
w=np.stack([fftconvolve(send[:,c],ir[:,c])[:T] for c in(0,1)],1);o+=w*.32
fo=np.ones(T);z=int(13.6*sr);fo[z:]=np.linspace(1,0,T-z)**1.5;o*=fo[:,None]
p=np.abs(o).max();print('peak',p, 'orig',np.abs(y).max());o*=min(1,.97/p)
sf.write('music.wav',o,sr)
d=np.abs(np.diff(o.mean(1)));print('step at splice',d[s-200:s+200].max(),'typical',np.percentile(d[s-sr:s+sr],99.9))
