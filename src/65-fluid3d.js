// ---------- the fluid as a true volume: a small 3D fluid on the graphics chip. Physics and symbols: research/PRIMER.md
// const f=makeFluid3D(dev);  each frame: f.step(encoder,{dt,box:[x0,y0,x1,y1,depth],corner:radius (left out: .76 of the marble's, at most 60),marble:{x,y,z,vx,vy,vz,r},fingers:[same],hits:[{x,y,z,nx,ny,nz,f}]})
// f.vol: xyz = velocity in points/s, w = light. Sample at ((p.xy-box.xy)/(box.zw-box.xy), p.z/depth). Everything in world points; n points from the marble to what it hit.
// Steps longer than 1/42 s thicken in six softer passes instead of four full ones: with full ones a springy fluid flips back and forth for ever (tested).
// Call step() once per drawn frame and submit it. f.real, if set, is the time that has truly passed since it was last set, also on frames without a step: a long frame is made up for with two steps (one longer one when saving).
// Drawn more than about 90 times a second, it also steps every second frame: 60 steps a second are plenty.
// f.fit(width,height,depth) after a change of size: true means the box changed shape, the grid was rebuilt and f.vol is a new texture.
// Saving, for slow phones (params.thrift, else the global `thrift` of 80-loop.js): 1 = half the pressure sweeps, 2 = also a step only every second frame, the frame between shows the middle of the two.
// Cost, counted by hand: 42 dispatches; per cell 10 reads to carry, 18 to push, 4x8 to thicken, 7 to gather, 4x11 to smooth, 34 between grids and to size them, 14 to free = 159;
// with the two small grids about 170 x 40,960 cells = 7.0 million reads a step (the flat fluid: about 1.2 million). Not timed on any phone.
function makeFluid3D(dev,opt={}){
 const near=[32,64,20],grid=(...b)=>{const c=Math.cbrt(b[0]*b[1]*b[2]/40960);return b.map(x=>Math.max(8,Math.round(x/c/4)*4))};let f=fluidGrid(dev,{dims:near,...opt}),wait=0,late=[],half=false,told=false;
 return{get vol(){return f.vol},get dims(){return f.dims},get tune(){return f.tune},get stretch(){return f.stretch},get pressure(){return f.pressure},get excess(){return f.excess},get openings(){return f.openings},set real(x){told=true;if(x>0&&x<9)wait+=x},
  fit(...b){if(!b.every(x=>x>0))return false;const h=b.map((x,i)=>x/f.dims[i]),d=grid(...b);if(Math.max(...h)<1.4*Math.min(...h)||d.every((n,i)=>n===f.dims[i]))return false;f.destroy();f=fluidGrid(dev,{...opt,dims:d});half=false;return true},
  step(en,p){const lv=p.thrift??(typeof thrift==='undefined'?0:thrift),dt=p.dt,twin=lv>1||told&&dt>0&&dt<.0115;if(!told)wait+=dt>0&&dt<9?dt:1/120;told=false;late.push(...(p.hits||[]));late.length=Math.min(4,late.length);
   if(half){f.show(en);half=false;if(twin)return}
   const still=wait>.5,n=lv<2&&!still&&wait>.034?2:1,s=Math.min(wait/n,lv<2?1/30:1/20);for(let i=0;i<n;i++)f.step(en,{...p,dt:s,hits:i?[]:late},{few:lv>0,half:twin,still});half=twin;late=[];wait=0},
  destroy(){f.destroy()}}}
function fluidGrid(dev,{dims,...tune}){
 const T0={nu:14,G:300,lam:.7,yield:.5,slip:.35,fade:1.05,warm:.95,cap:3000,mac:1,visc:4,cycles:1,pre:2,post:2,bottom:6},K={...T0,...tune};
 const [NX,NY,NZ]=dims,L=[0,1,2].map(l=>dims.map(n=>n>>l)),off=[0];if(dims.some(n=>n%4))throw Error('fluid3d: sizes must be multiples of 4');
 for(const d of L)off.push(off.at(-1)+d[0]*d[1]*d[2]);
 const head=`struct U{lo:vec3f,dt:f32,size:vec3f,k:f32,B:vec4f,V:vec3f,hole:f32,nu:f32,G:f32,lam:f32,yi:f32,slip:f32,fade:f32,warm:f32,cap:f32,mac:f32,p0:f32,p1:f32,p2:f32,fp:array<vec4f,4>,fv:array<vec4f,4>,hp:array<vec4f,4>,hn:array<vec4f,4>};
@group(0) @binding(0) var<uniform> u:U;const N=vec3i(${dims});const D=array<vec3i,3>(vec3i(1,0,0),vec3i(0,1,0),vec3i(0,0,1));
const C=11.;fn hh()->vec3f{return u.size/vec3f(N);} // C: the length ν and G are counted in, whatever the grid
fn at(i:vec3i)->vec3f{return u.lo+(vec3f(i)+.5)*hh();}
fn sdw(p:vec2f)->f32{let c=u.size.xy*.5;let a=abs(p-u.lo.xy-c)-c+u.k;return length(max(a,vec2f(0.)))+min(max(a.x,a.y),0.)-u.k;} // to the rounded wall, negative inside
fn sdb(p:vec3f)->f32{return length(p-u.B.xyz)-u.B.w;}
fn inn(i:vec3i)->bool{return all(i>=vec3i(0))&&all(i<N);}
fn keep(q0:vec3f)->vec3f{let m=hh()*.5;var q=clamp(q0,u.lo+m,u.lo+u.size-m);let s=sdw(q.xy)+m.x;if(s>0.){let e=vec2f(1.,0.);let g=vec2f(sdw(q.xy+e)-sdw(q.xy-e),sdw(q.xy+e.yx)-sdw(q.xy-e.yx));q=vec3f(q.xy-g*.5*s,q.z);}return q;} // fluid only ever comes from inside
fn tame(v:vec4f)->vec4f{let bad=(bitcast<vec4u>(v)&vec4u(0x7f800000u))==vec4u(0x7f800000u);let w=select(v,vec4f(0.),bad);return vec4f(w.xyz*min(1.,u.cap/max(length(w.xyz),1.)),clamp(w.w,0.,1.25));}
// the face of cell i on its low side along axis a: x = how much is open to the tank, y = how much of that the marble covers
fn face(i:vec3i,a:i32)->vec2f{if(i[a]==0||i[a]==N[a]){if(a<2||i.z>0||u.hole<=0.){return vec2f(0.);}
  let p=at(i)-vec3f(D[2])*hh()*.5;return vec2f(clamp(.5+(u.hole-length(p.xy-u.B.xy))/hh().x,0.,1.)*clamp(.5-sdw(p.xy)/hh().x,0.,1.),clamp(.5-sdb(p)/hh().x,0.,1.));}
 let p=at(i)-vec3f(D[a])*hh()*.5;let h=hh().x;return vec2f(clamp(.5-sdw(p.xy)/h,0.,1.),clamp(.5-sdb(p)/h,0.,1.));}
`,wg='@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let i=vec3i(id);let h=hh();let p=at(i);';
 const code={
 // 1. everything moves with the fluid; the stretch d grows by the motion, and is forgotten, faster past the yield strain
 carry:`@group(0) @binding(1) var sm:sampler;@group(0) @binding(2) var S:texture_3d<f32>;@group(0) @binding(3) var E:texture_3d<f32>;@group(0) @binding(4) var o:texture_storage_3d<rgba16float,write>;@group(0) @binding(5) var oe:texture_storage_3d<rgba16float,write>;
${wg}if(u.p0>0.){textureStore(o,i,vec4f(0.));textureStore(oe,i,vec4f(0.));return;}let v=textureLoad(S,i,0).xyz;let q=(keep(p-v*u.dt)-u.lo)/u.size;textureStore(o,i,textureSampleLevel(S,sm,q,0.));
 let e0=textureLoad(E,i,0).xyz;var s=0.;for(var a=0;a<3;a++){let g=textureLoad(E,min(i+D[a],N-1),0).xyz-textureLoad(E,max(i-D[a],vec3i(0)),0).xyz;s+=dot(g,g)/(4.*h[a]*h[a]);}
 let r=(1.+6.*max(0.,sqrt(s)/u.yi-1.))/u.lam;var e=textureSampleLevel(E,sm,q,0.).xyz*exp(-u.dt*r)+v*u.dt;e*=min(1.,4.*h.x/max(length(e),.01));if(sdw(p.xy)>h.x*.5){e=vec3f(0.);}
 textureStore(oe,i,tame(vec4f(e,0.)));}`,
 // 2. sharper carrying (MacCormack, held inside the values it came from), the pull of the stretched fluid, fingers, hits, light
 push:`@group(0) @binding(1) var sm:sampler;@group(0) @binding(2) var S:texture_3d<f32>;@group(0) @binding(3) var F:texture_3d<f32>;@group(0) @binding(4) var E:texture_3d<f32>;@group(0) @binding(5) var o:texture_storage_3d<rgba16float,write>;
${wg}let v0=textureLoad(S,i,0);var w=textureLoad(F,i,0);
 if(u.mac>0.){let q=keep(p-v0.xyz*u.dt);let back=textureSampleLevel(F,sm,(keep(p+v0.xyz*u.dt)-u.lo)/u.size,0.);let c=vec3i(floor((q-u.lo)/h-.5));var a=vec4f(1e9);var b=-a;
  for(var n=0;n<8;n++){let z=textureLoad(S,clamp(c+vec3i(n&1,(n>>1)&1,n>>2),vec3i(0),N-1),0);a=min(a,z);b=max(b,z);}w=clamp(w+.5*(v0-back),a,b);}
 let e0=textureLoad(E,i,0).xyz;var f=vec3f(0.);for(var a=0;a<3;a++){for(var s=-1;s<2;s+=2){let j=i+D[a]*s;var e=e0*u.slip;if(inn(j)){e=textureLoad(E,j,0).xyz;}f+=(e-e0)*(C*C)/(h[a]*h[a]);}}
 var v=w.xyz+u.dt*u.G*f;var l=w.w*exp(-u.dt*(u.fade+7.*(1.-smoothstep(0.,1.6*h.x,min(-sdw(p.xy),min(p.z,u.size.z-p.z))))));
 let sp=length(u.V);l+=min(1.,sp/900.)*exp(-max(sdb(p),0.)/(u.B.w*.45))*u.dt*5.;
 for(var n=0;n<4;n++){let g=u.fp[n];if(g.w>0.){let z=p-g.xyz;let e=exp(-dot(z,z)/(g.w*g.w*3.));v=mix(v,u.fv[n].xyz,(1.-exp(-u.dt*16.*e))*.7);l+=min(1.,length(u.fv[n].xyz)/700.)*e*u.dt*6.;}
  let H=u.hp[n];if(H.w>0.){let z=p-H.xyz;let e=exp(-dot(z,z)/(u.B.w*u.B.w*1.2));v-=u.hn[n].xyz*H.w*420.*e;l+=H.w*.55*e;}} // a hit pushes one way, back off the wall; pressure rolls it into a ring
 if(sdw(p.xy)>h.x*.5){v=vec3f(0.);l=0.;}textureStore(o,i,tame(vec4f(v,l)));}`,
 // 3. thickness: neighbours share their motion (implicit, so any thickness is safe); the springy part leans on it too
 thick:`@group(0) @binding(1) var X:texture_3d<f32>;@group(0) @binding(2) var B0:texture_3d<f32>;@group(0) @binding(3) var o:texture_storage_3d<rgba16float,write>;
${wg}let b=textureLoad(B0,i,0);let x=textureLoad(X,i,0).xyz;let k=u.dt*(u.nu+u.G*u.dt)*(C*C)/(h*h);var s=b.xyz;
 for(var a=0;a<3;a++){for(var n=-1;n<2;n+=2){let j=i+D[a]*n;var y=x*u.slip;if(inn(j)){y=textureLoad(X,j,0).xyz;}s+=k[a]*y;}}textureStore(o,i,vec4f(mix(x,s/(1.+2.*(k.x+k.y+k.z)),u.p1),b.w));}`,
 // 4. what flows in and must flow out, with the walls and the moving marble as solids that cover part of a face
 gather:`@group(0) @binding(1) var X:texture_3d<f32>;@group(0) @binding(2) var<storage,read_write> P:array<f32>;@group(0) @binding(3) var<storage,read_write> R:array<f32>;@group(0) @binding(4) var<storage,read_write> W:array<vec4f>;
${wg}if(!inn(i)){return;}let c=i.x+N.x*(i.y+N.y*i.z);let x=textureLoad(X,i,0).xyz;var lo=vec3f(0.);var dg=0.;var d=0.;
 for(var a=0;a<3;a++){for(var n=0;n<2;n++){let f=face(i+D[a]*n,a);let j=i+D[a]*(2*n-1);var y=x[a];if(inn(j)){y=(y+textureLoad(X,j,0)[a])*.5;}
   let A=f.x*(1.-f.y);let g=A/(h[a]*h[a]);dg+=g;if(n==0){lo[a]=g;}d+=f32(2*n-1)*(A*y+f.x*f.y*u.V[a])/h[a];}}
 let ok=dg*h.x*h.x>.02;W[c]=vec4f(lo,select(0.,1./max(dg,1e-9),ok));R[c]=select(0.,d,ok);P[c]=select(0.,P[c]*u.warm,ok);}`,
 // 6. take the pressure's push off; solid faces hand over their own speed
 free:`@group(0) @binding(1) var X:texture_3d<f32>;@group(0) @binding(2) var<storage,read_write> P:array<f32>;@group(0) @binding(3) var o:texture_storage_3d<rgba16float,write>;
fn pr(i:vec3i)->f32{return P[i.x+N.x*(i.y+N.y*i.z)];}
${wg}if(!inn(i)){return;}let x=textureLoad(X,i,0);var v=x.xyz;let c=pr(i);
 for(var a=0;a<3;a++){for(var n=0;n<2;n++){let f=face(i+D[a]*n,a);let j=i+D[a]*(2*n-1);var y=x[a];var q=0.;if(inn(j)){y=(y+textureLoad(X,j,0)[a])*.5;q=pr(j);}
   let g=(q-c)*f32(2*n-1)/h[a];let A=f.x*(1.-f.y);v[a]+=.5*mix(u.V[a]*step(.001,f.x*f.y)-y,-g,smoothstep(0.,.4,A));}}
 var r=vec4f(v,x.w);if(sdw(p.xy)>h.x*.5){r=vec4f(0.);}textureStore(o,i,tame(r));}`,
 // 7. only when saving: show the middle of the last state and the new one
 middle:`@group(0) @binding(1) var X:texture_3d<f32>;@group(0) @binding(2) var Y:texture_3d<f32>;@group(0) @binding(3) var o:texture_storage_3d<rgba16float,write>;
${wg}textureStore(o,i,mix(textureLoad(X,i,0),textureLoad(Y,i,0),.5));}`};
 // 5. pressure, solved on three grids at once so that a push in one end is felt at the other in the same instant
 const mh=`
@group(0) @binding(0) var<storage,read_write> P:array<f32>;@group(0) @binding(1) var<storage,read_write> R:array<f32>;@group(0) @binding(2) var<storage,read_write> W:array<vec4f>;
fn ix(i:vec3i)->i32{return of0+i.x+nx*(i.y+ny*i.z);}
fn nb(i:vec3i,c:i32)->f32{let w=W[c];var s=0.;if(i.x>0){s+=w.x*P[c-1];}if(i.y>0){s+=w.y*P[c-nx];}if(i.z>0){s+=w.z*P[c-nx*ny];}
 if(i.x+1<nx){s+=W[c+1].x*P[c+1];}if(i.y+1<ny){s+=W[c+nx].y*P[c+nx];}if(i.z+1<nz){s+=W[c+nx*ny].z*P[c+nx*ny];}return s;}
`,mg={
 smooth:`@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let j=vec3i(id);let i=vec3i(2*j.x+((j.y+j.z+col)&1),j.yz);if(i.x>=nx||i.y>=ny||i.z>=nz){return;}let c=ix(i);let g=W[c].w;if(g>0.){P[c]=(nb(i,c)-R[c])*g;}}`,
 // here nx.. is the finer grid, the ids run over the coarser one
 down:`@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let I=vec3i(id);let m=vec3i(nx,ny,nz)/2;if(any(I>=m)){return;}var r=0.;for(var n=0;n<8;n++){let i=I*2+vec3i(n&1,(n>>1)&1,n>>2);let c=ix(i);let g=W[c].w;if(g>0.){r+=R[c]-nb(i,c)+P[c]/g;}}
 let C=of1+I.x+m.x*(I.y+m.y*I.z);R[C]=select(0.,r*.125,W[C].w>0.);P[C]=0.;}`,
 sizes:`fn fw(i:vec3i,a:i32)->f32{if(i[a]>=vec3i(nx,ny,nz)[a]){return 0.;}return W[ix(i)][a];}
fn cf(I:vec3i,a:i32)->f32{var s=0.;for(var n=0;n<4;n++){var o=vec3i(0);o[(a+1)%3]=n&1;o[(a+2)%3]=n>>1;s+=fw(I*2+o,a);}return s/16.;}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let I=vec3i(id);let m=vec3i(nx,ny,nz)/2;if(any(I>=m)){return;}let l=vec3f(cf(I,0),cf(I,1),cf(I,2));let d=l.x+l.y+l.z+cf(I+vec3i(1,0,0),0)+cf(I+vec3i(0,1,0),1)+cf(I+vec3i(0,0,1),2);W[of1+I.x+m.x*(I.y+m.y*I.z)]=vec4f(l,select(0.,1./max(d,1e-12),d>1e-7));}`,
 up:`@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let i=vec3i(id);if(i.x>=nx||i.y>=ny||i.z>=nz){return;}let c=ix(i);if(W[c].w<=0.){return;}let m=vec3i(nx,ny,nz)/2;let a=i/2;let b=clamp(a+(i&vec3i(1))*2-1,vec3i(0),m-1);var s=0.;var t=0.;
 for(var n=0;n<8;n++){let o=vec3i(n&1,(n>>1)&1,n>>2);let q=select(a,b,o==vec3i(1));let C=of1+q.x+m.x*(q.y+m.y*q.z);let g=select(.75,.25,o.x>0)*select(.75,.25,o.y>0)*select(.75,.25,o.z>0);if(W[C].w>0.){s+=g*P[C];t+=g;}}if(t>0.){P[c]+=s/t;}}`};
 const TU=GPUTextureUsage,BU=GPUBufferUsage,F16='rgba16float',total=off[3];
 const tex=l=>{const t=dev.createTexture({label:l,size:dims,dimension:'3d',format:F16,usage:TU.TEXTURE_BINDING|TU.STORAGE_BINDING|TU.COPY_SRC|TU.COPY_DST});return{t,v:t.createView()}};
 const vol=tex('fluid'),E=[tex('stretch0'),tex('stretch1')],A=tex('tmpA'),B=tex('tmpB'),buf=(n,s,u=BU.STORAGE|BU.COPY_SRC)=>dev.createBuffer({label:n,size:s,usage:u});
 const Pb=buf('pressure',total*4),Rb=buf('excess',total*4),Wb=buf('openings',total*16),ua=new Float32Array(28+64),ub=[0,1].map(i=>buf('fluid'+i,ua.byteLength,BU.UNIFORM|BU.COPY_DST)),sm=dev.createSampler({magFilter:'linear',minFilter:'linear'});
 const told=(k,m)=>typeof BOOT==='undefined'?m:BOOT.read(k,m);
 const pipe={};for(const k in code)pipe[k]=dev.createComputePipeline({label:k,layout:'auto',compute:{module:told('fluid '+k,dev.createShaderModule({label:k,code:head+code[k]})),entryPoint:'main'}});
 const ml=dev.createBindGroupLayout({entries:[0,1,2].map(binding=>({binding,visibility:GPUShaderStage.COMPUTE,buffer:{type:'storage'}}))}),pl=dev.createPipelineLayout({bindGroupLayouts:[ml]}),most=(l,col)=>Object.entries({nx:L[l][0],ny:L[l][1],nz:L[l][2],of0:off[l],of1:off[l+1]??0,col:col||0}).map(([n,v])=>`const ${n}:i32=${v};`).join(''); // written into the text: Safari 26 stumbles over override constants
 const mp=(k,l,col)=>dev.createComputePipeline({label:k+l,layout:pl,compute:{module:told('fluid '+k+l,dev.createShaderModule({label:k+l,code:most(l,col)+mh+mg[k]})),entryPoint:'main'}});
 const sweep=[0,1,2].map(l=>[mp('smooth',l,0),mp('smooth',l,1)]),down=[mp('down',0),mp('down',1)],sizes=[mp('sizes',0),mp('sizes',1)],up=[mp('up',0),mp('up',1)];
 const set=(k,...r)=>dev.createBindGroup({layout:pipe[k].getBindGroupLayout(0),entries:r.map((x,binding)=>({binding,resource:x.v||(x instanceof GPUBuffer?{buffer:x}:x)}))});
 const mb=dev.createBindGroup({layout:ml,entries:[Pb,Rb,Wb].map((b,binding)=>({binding,resource:{buffer:b}}))});
 // the old stretch texture is spent after step 1 and serves as scratch until the next frame
 const sets=[0,1].map(i=>{const u=ub[i],o=E[i],n=E[i^1];return{carry:set('carry',u,sm,vol,o,A,n),push:set('push',u,sm,vol,A,n,B),t0:set('thick',u,B,B,A),t1:set('thick',u,A,B,o),t2:set('thick',u,o,B,A),gather:set('gather',u,o,Pb,Rb,Wb),free:set('free',u,o,Pb,vol),keep:set('free',u,o,Pb,B)}}),mids=set('middle',ub[0],A,B,vol);
 let flip=0;const num=(x,m)=>Number.isFinite(x)?Math.min(m,Math.max(-m,x)):0,g4=n=>Math.ceil(n/4);
 function step(en,{dt,box,corner,marble:b={},fingers=[],hits=[]},{few=false,half=false,still=false}={}){
  const h=(box[2]-box[0])/NX,s=dt>0?Math.min(dt,1/20):1/120,stiff=[box[2]-box[0],box[3]-box[1],box[4]].reduce((a,x,i)=>a+(11*dims[i]/x)**2,0),big=s>1/42,vel=o=>{const v=[num(o.vx,1e5),num(o.vy,1e5),num(o.vz,1e5)],k=Math.min(1,K.cap/Math.max(1,Math.hypot(...v)));return v.map(x=>x*k)},pos=o=>[num(o.x,1e4),num(o.y,1e4),num(o.z,1e4)],r=num(b.r,h*8),z=num(b.z,1e4);
  ua.fill(0);ua.set([box[0],box[1],0,s,box[2]-box[0],box[3]-box[1],box[4],num(corner,h*8)||Math.min(r*.76||35,60),...pos(b),r,...vel(b),r>0&&Math.abs(z)<r?Math.sqrt(r*r-z*z)+1.5*h:0,K.nu,Math.min(K.G,(big?3:.5)/(s*s*stiff)),K.lam,K.yield,K.slip,K.fade,K.warm,K.cap,still?0:K.mac,still?1:0,big?.7:1]);
  fingers.slice(0,4).forEach((f,i)=>{ua.set([...pos(f),num(f.r??24,200)],28+i*4);ua.set(vel(f),44+i*4)});hits.slice(0,4).forEach((o,i)=>{ua.set([...pos(o),Math.min(1,Math.max(0,num(o.f,1)))],60+i*4);ua.set([num(o.nx,1),num(o.ny,1),num(o.nz,1)],76+i*4)});
  dev.queue.writeBuffer(ub[flip],0,ua);const c=en.beginComputePass({label:'fluid3d'}),S=sets[flip],run=(p,g,d,half)=>{c.setPipeline(p);c.setBindGroup(0,g);c.dispatchWorkgroups(g4(half?d[0]/2:d[0]),g4(d[1]),g4(d[2]))};
  run(pipe.carry,S.carry,dims);run(pipe.push,S.push,dims);run(pipe.thick,S.t0,dims);run(pipe.thick,S.t1,dims);for(let i=2;i<(big?Math.max(6,K.visc):K.visc);i+=2){run(pipe.thick,S.t2,dims);run(pipe.thick,S.t1,dims)}run(pipe.gather,S.gather,dims);
  run(sizes[0],mb,L[1]);run(sizes[1],mb,L[2]);const sw=(l,n,a=0)=>{for(let i=0;i<n;i++){run(sweep[l][a],mb,L[l],1);run(sweep[l][a^1],mb,L[l],1)}};
  for(let i=0;i<K.cycles;i++){sw(0,few?1:K.pre);run(down[0],mb,L[1]);sw(1,few?1:K.pre);run(down[1],mb,L[2]);sw(2,K.bottom);run(up[1],mb,L[1]);sw(1,few?1:K.post,1);run(up[0],mb,L[0]);sw(0,few?1:K.post,1)}
  run(pipe.free,half?S.keep:S.free,dims);c.end();flip^=1;
  if(half){en.copyTextureToTexture({texture:vol.t},{texture:A.t},dims);const m=en.beginComputePass();m.setPipeline(pipe.middle);m.setBindGroup(0,mids);m.dispatchWorkgroups(g4(NX),g4(NY),g4(NZ));m.end()}}
 const show=en=>en.copyTextureToTexture({texture:B.t},{texture:vol.t},dims); // the newest state, kept in tmpB for one frame
 return{step,show,vol:vol.t,dims,tune:K,get stretch(){return E[flip].t},pressure:Pb,excess:Rb,openings:Wb,destroy(){for(const x of[vol,...E,A,B])x.t.destroy();for(const x of[Pb,Rb,Wb,...ub])x.destroy()}}}
