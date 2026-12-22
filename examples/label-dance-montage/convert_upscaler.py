import zipfile,pickle,numpy as np,onnx
from onnx import helper as h,numpy_helper as nh,TensorProto as T
z=zipfile.ZipFile('dl/esr.pth');root=[n for n in z.namelist() if n.endswith('data.pkl')][0][:-8]
class S:pass
def rebuild(st,off,size,stride,*a):
    return st[off:off+int(np.prod(size))].reshape(size).copy()
class U(pickle.Unpickler):
    def find_class(s,m,n):
        if n=='_rebuild_tensor_v2':return rebuild
        if n=='OrderedDict':
            import collections;return collections.OrderedDict
        if n in('FloatStorage','HalfStorage'):return {'FloatStorage':np.float32,'HalfStorage':np.float16}[n]
        raise Exception((m,n))
    def persistent_load(s,p):return np.frombuffer(z.read(root+'data/'+p[2]),p[1]).astype(np.float32)
d=U(z.open(root+'data.pkl')).load();d=d.get('params_ema',d.get('params',d))
N=[];I=[];x='x';ids=sorted({int(k.split('.')[1]) for k in d})
for i in ids:
    w=d[f'body.{i}.weight'];I.append(nh.from_array(w if w.ndim==4 else w.reshape(-1,1,1),f'w{i}'))
    if w.ndim==4:
        I.append(nh.from_array(d[f'body.{i}.bias'],f'b{i}'));N.append(h.make_node('Conv',[x,f'w{i}',f'b{i}'],[f'o{i}'],kernel_shape=[3,3],pads=[1]*4))
    else:N.append(h.make_node('PRelu',[x,f'w{i}'],[f'o{i}']))
    x=f'o{i}'
N.append(h.make_node('DepthToSpace',[x],['ps'],blocksize=4,mode='CRD'))
I.append(nh.from_array(np.array([1,1,4,4],np.float32),'sc'))
N.append(h.make_node('Resize',['x','','sc'],['up'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor'))
N.append(h.make_node('Add',['ps','up'],['y']))
v=lambda n:h.make_tensor_value_info(n,T.FLOAT,[1,3,None,None])
m=h.make_model(h.make_graph(N,'g',[v('x')],[v('y')],I),opset_imports=[h.make_opsetid('',16)]);m.ir_version=8
onnx.checker.check_model(m);onnx.save(m,'dl/esr.onnx');print(len(ids))
