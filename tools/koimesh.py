"""usage: koimesh.py  Packs tools/koi.glb (made with Higgsfield's text to 3D for this game) into src/57-koi-mesh.js: 16 bytes a corner (place, fin, coat, light) and the triangles, as base64.
Nose at -x, up +y"""
import json,struct,base64,pathlib,numpy as np
H=pathlib.Path(__file__).resolve().parent;d=(H/'koi.glb').read_bytes();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);B=d[28+n:]
T={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4',5122:'<i2',5120:'i1'};C={'SCALAR':1,'VEC2':2,'VEC3':3}
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=np.dtype(T[a['componentType']]);c=C[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride',0) or t.itemsize*c
    x=np.stack([np.frombuffer(B,t,c,o+k*s) for k in range(a['count'])]).astype(float)
    return x/{'i2':32767,'i1':127}.get(t.str[1:],1) if a.get('normalized') else x
p=j['meshes'][0]['primitives'][0];P=acc(p['attributes']['POSITION']);I=acc(p['indices']).astype(int).reshape(-1,3)
key,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.reshape(-1);I=inv[I];P=key;I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]
fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);N=np.zeros_like(P);[np.add.at(N,I[:,k],fn) for k in range(3)];N/=np.linalg.norm(N,axis=1)[:,None]+1e-12
px=lambda a:np.array(a,float);X=(px([1430,1480,1540,1640,1700,1780,1830,1880,1905])-1750)/644;top=(350-px([345,318,290,272,270,278,298,322,320]))/644;bot=(350-px([368,402,414,436,447,440,418,392,390]))/644
t=np.interp(P[:,0],X,top);b=np.interp(P[:,0],X,bot);part=np.zeros(len(P),int);part[P[:,1]>t+.014]=2;part[P[:,1]<b-.014]=3;part[(part==2)&(P[:,0]>.11)]=3;part[P[:,0]>.243]=1;part[(P[:,0]<-.27)]=0
s=np.clip((P[:,0]+.5)/.74,0,1);u=s;m=(t+b)/2;h=(t-b)/2+1e-6;W=np.interp(P[:,0],X,px([14,30,38,48,49,40,25,14,10])/644)
v=np.abs(np.arctan2(np.abs(P[:,2])/W,(P[:,1]-m)/h))/np.pi
# how far out on a fin (0 on the body, 1 at the hem), and which of its rays: up and down the back fin, fanned from the root for the others and the tail
ro=np.hypot(P[:,2]/W,(P[:,1]-m)/h);tail=P[:,0]>.243;f=np.where(tail,(P[:,0]-.243)/.257,np.where(P[:,0]<-.27,0,(ro-1.10)/.95)).clip(0,1)
fan=np.arctan2(-(P[:,1]+.10),P[:,0]+.23)/1.6;ray=np.where(tail,.5+P[:,1]/(2*(.055+(P[:,0]-.243)*.85)),np.where(P[:,1]>m,(P[:,0]+.22)/.36,fan)).clip(0,1)
out=bytearray()
for i in range(len(P)):out+=struct.pack('<hhhBxBBBxbbbx',*[int(round(x*32767)) for x in P[i]],*[int(round(x[i]*255)) for x in (f,u,v,ray)],*[int(round(x*127)) for x in N[i]])
# the triangles twice: nose first, and tail first, so that what is nearer is always drawn later; the fins under the belly last in both
low=((part==3)&(P[:,1]<0))[I].any(1);cx=P[I][:,:,0].mean(1);a=np.lexsort((cx,low));z=np.lexsort((-cx,low));ix=I[np.r_[a,z]].astype('<u2').tobytes()
(H.parent/'src/57-koi-mesh.js').write_text('// ---------- the shape of a koi, packed by tools/koimesh.py from tools/koi.glb: %d corners of 16 bytes, %d triangles in two orders\nconst KOI_TRIS=%d,KOI_SHAPE="%s",KOI_FACES="%s";\n'%(len(P),len(I),len(I),base64.b64encode(out).decode(),base64.b64encode(ix).decode()))
print(len(P),'corners',len(I),'triangles',len(out)+len(ix),'bytes')
