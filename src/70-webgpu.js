// ---------- WebGPU: a real fluid, thousands of motes and the picture, all on the graphics chip
const WG_HEAD=`struct U{S:vec2f,t:f32,dt:f32,B:vec3f,fl:f32,Q:vec2f,V:vec2f,O0:vec4f,O1:vec4f,O2:vec4f,A:vec3f,gz:f32,C:vec3f,sd:f32,Z:vec2f,ce:f32,dk:f32,held:f32,calm:f32,nh:f32,pad:f32,G:array<vec4f,4>,GV:array<vec4f,4>,J:array<vec4f,4>,H:array<vec4f,8>,D:array<vec4f,64>};
@group(0) @binding(0) var<uniform> u:U;const M=${M}.;
fn hs(p:vec2f)->f32{return fract(sin(dot(p,vec2f(41.3,289.1)))*43758.5);}
fn ns(p:vec2f)->f32{let i=floor(p);var f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2f(1,0)),f.x),mix(hs(i+vec2f(0,1)),hs(i+vec2f(1,1)),f.x),f.y);}
// the wall: one outline for picture, specks and flow. wl = left, right, top, bottom where the wall stands beside p, bulges included, smooth between the 64 samples
fn bul(a:f32)->vec4f{let x=clamp(a,0.,1.)*63.;let i=i32(floor(x));let f=fract(x);let a0=u.D[max(i-1,0)];let a1=u.D[i];let a2=u.D[min(i+1,63)];let a3=u.D[min(i+2,63)];return a1+.5*f*(a2-a0+f*(2.*a0-5.*a1+4.*a2-a3+f*(3.*(a1-a2)+a3-a0)));}
fn rest()->vec4f{return vec4f(M,u.S.x-M,M,u.S.y-M);}
fn wl(p:vec2f)->vec4f{let a=(p-M)/(u.S-2.*M);return rest()+vec4f(bul(a.y).xy,bul(a.x).zw)*vec4f(-1.,1.,-1.,1.);}
fn kr()->f32{return min(u.B.z*.95,60.);}
fn sdw(p:vec2f,w:vec4f)->f32{let k=kr();let a=abs(p-vec2f(w.x+w.y,w.z+w.w)*.5)-vec2f(w.y-w.x,w.w-w.z)*.5+k;return length(max(a,vec2f(0.)))+min(max(a.x,a.y),0.)-k;}
fn sdb(p:vec2f)->f32{return sdw(p,wl(p));} // below zero inside
fn nrm(p:vec2f)->vec2f{let e=vec2f(1.5,0.);return normalize(vec2f(sdb(p+e.xy)-sdb(p-e.xy),sdb(p+e.yx)-sdb(p-e.yx))+1e-5);}
// the gel at the wall: it may slide along, slower the closer; it may not go through. w = wall distance at rest
fn hug(v:vec2f,p:vec2f,dt:f32)->vec2f{let s=sdw(p,rest());if(s>0.){return vec2f(0.);}if(s<-12.){return v;}let e=vec2f(1.5,0.);let n=normalize(vec2f(sdw(p+e.xy,rest())-sdw(p-e.xy,rest()),sdw(p+e.yx,rest())-sdw(p-e.yx,rest()))+1e-5);let k=smoothstep(0.,10.,-s);
 let un=dot(v,n);return (v-un*n)/(1.+dt*7.*(1.-k))+n*un*select(1.,k,un>0.);}
`,WG_QUAD=`struct V{@builtin(position) p:vec4f,@location(0) v:vec2f};
@vertex fn vs(@builtin(vertex_index) i:u32)->V{let q=vec2f(f32((i<<1u)&2u),f32(i&2u));return V(vec4f(q.x*2.-1.,1.-q.y*2.,0.,1.),q);}
`;
const WG={
// velocity in points per second, z = light carried by the gel
advect:`@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var src:texture_2d<f32>;@group(0) @binding(3) var dst:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec2f(textureDimensions(src));if(any(vec2f(id.xy)>=n)){return;}let p=(vec2f(id.xy)+.5)/n*u.S;
 let v=textureSampleLevel(src,smp,p/u.S,0.).xy;var o=p-v*u.dt;o=clamp(o,vec2f(M+3.),u.S-M-3.);let q=textureSampleLevel(src,smp,o/u.S,0.);var w=q.xy*exp(-u.dt*.62);var d=q.z*exp(-u.dt*1.05);
 let r=p-u.B.xy;let k=exp(-dot(r,r)/(u.B.z*u.B.z)*1.15);let sp=length(u.V);w=mix(w,u.V*.72,min(1.,k*u.dt*16.));d+=min(1.,sp/900.)*k*u.dt*6.5;
 for(var i=0;i<4;i++){let g=u.GV[i];if(g.w>0.){let z=p-u.G[i].xy;let e=exp(-dot(z,z)/(g.z*g.z*3.));w=mix(w,g.xy*.5,min(1.,e*u.dt*16.));d+=min(1.,length(g.xy)/700.)*e*u.dt*6.;}}
 for(var i=0;i<i32(u.nh);i++){let h=u.H[i*2];let z=p-h.xy;let l=length(z)+.01;let e=exp(-l*l/(u.B.z*u.B.z*2.));w+=z/l*h.z*460.*e*u.H[i*2+1].w;d+=h.z*.16*e*u.H[i*2+1].w;}
 w+=vec2f(sin(p.y*.021+u.t*.31)+sin(p.y*.008-u.t*.17),cos(p.x*.019-u.t*.23))*9.*u.dt; // the gel is never quite still
 let sw=sdw(p,rest());w=hug(w,p,u.dt);d*=mix(exp(-u.dt*9.),1.,smoothstep(0.,16.,-sw))*step(sw,0.);textureStore(dst,id.xy,vec4f(w,min(d,1.25),0.));}`,
diverge:`@group(0) @binding(2) var src:texture_2d<f32>;@group(0) @binding(3) var dst:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec2i(textureDimensions(src));let i=vec2i(id.xy);if(any(i>=n)){return;}let a=vec2i(0);let z=n-1;let s=vec2f(n)/u.S;
 let d=(textureLoad(src,clamp(i+vec2i(1,0),a,z),0).x-textureLoad(src,clamp(i-vec2i(1,0),a,z),0).x)*s.x+(textureLoad(src,clamp(i+vec2i(0,1),a,z),0).y-textureLoad(src,clamp(i-vec2i(0,1),a,z),0).y)*s.y;let so=step(0.,sdw((vec2f(i)+.5)/s,rest()));textureStore(dst,i,vec4f(0.,d*.5*(1.-so),so,0.));}`,
press:`@group(0) @binding(2) var src:texture_2d<f32>;@group(0) @binding(3) var dst:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec2i(textureDimensions(src));let i=vec2i(id.xy);if(any(i>=n)){return;}let a=vec2i(0);let z=n-1;let c=textureLoad(src,i,0);
 let r=textureLoad(src,clamp(i+vec2i(1,0),a,z),0);let l=textureLoad(src,clamp(i-vec2i(1,0),a,z),0);let b=textureLoad(src,clamp(i+vec2i(0,1),a,z),0);let t=textureLoad(src,clamp(i-vec2i(0,1),a,z),0);
 let p=mix(r.x,c.x,r.z)+mix(l.x,c.x,l.z)+mix(b.x,c.x,b.z)+mix(t.x,c.x,t.z);textureStore(dst,i,vec4f((p-c.y)*.25+u.t*0.,c.y,c.z,0.));}`,
project:`@group(0) @binding(2) var src:texture_2d<f32>;@group(0) @binding(3) var dst:texture_storage_2d<rgba16float,write>;@group(0) @binding(4) var pr:texture_2d<f32>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec2i(textureDimensions(src));let i=vec2i(id.xy);if(any(i>=n)){return;}let a=vec2i(0);let z=n-1;let s=u.S/vec2f(n);var v=textureLoad(src,i,0);
 let c=textureLoad(pr,i,0);let r=textureLoad(pr,clamp(i+vec2i(1,0),a,z),0);let l=textureLoad(pr,clamp(i-vec2i(1,0),a,z),0);let b=textureLoad(pr,clamp(i+vec2i(0,1),a,z),0);let t=textureLoad(pr,clamp(i-vec2i(0,1),a,z),0);
 v.x-=.5*(mix(r.x,c.x,r.z)-mix(l.x,c.x,l.z))*s.x;v.y-=.5*(mix(b.x,c.x,b.z)-mix(t.x,c.x,t.z))*s.y;let w=hug(v.xy,(vec2f(i)+.5)*s,0.);textureStore(dst,i,vec4f(w,v.zw));}`,
motes:`struct P{p:vec2f,v:vec2f,l:f32,k:f32,r:vec2f};@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var src:texture_2d<f32>;@group(0) @binding(3) var<storage,read_write> P0:array<P>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;let N=arrayLength(&P0);if(i>=N){return;}var p=P0[i];let NM=N-4096u;let f=f32(i);
 if(i<NM){p.l-=u.dt;if(p.l<=0.){let r=vec2f(hs(vec2f(f*.013,u.t+1.)),hs(vec2f(u.t+3.,f*.017)));p.p=M+r*(u.S-2.*M);p.v=vec2f(0.);p.l=5.+9.*hs(vec2f(f*.031,2.));p.k=hs(vec2f(f*.0071,7.));p.r=vec2f(p.l,hs(vec2f(f*.0113,9.)));}
  let w=textureSampleLevel(src,smp,p.p/u.S,0.).xy;p.v=mix(p.v,w*mix(.55,1.,p.k),1.-exp(-u.dt*9.));
 }else{for(var h=0;h<i32(u.nh);h++){let a=u.H[h*2];let b=u.H[h*2+1];let j=(i-NM+4096u-u32(b.z))%4096u;if(f32(j)<a.w){let r=vec3f(hs(vec2f(f*.37,u.t)),hs(vec2f(u.t,f*.53)),hs(vec2f(f*.71,u.t+5.)));let an=atan2(-b.y,-b.x)+(r.x-.5)*select(2.7,6.283,dot(b.xy,b.xy)<.1);p.p=a.xy;p.v=vec2f(cos(an),sin(an))*(40.+r.y*r.y*900.)*a.z+u.V*.12;p.l=.35+r.z*.95;p.k=.5+.5*r.x;p.r=vec2f(p.l,r.y);}}
  p.l-=u.dt;let w=textureSampleLevel(src,smp,p.p/u.S,0.).xy;p.v=mix(p.v,w,1.-exp(-u.dt*2.6));}
 p.p+=p.v*u.dt;let d=p.p-u.B.xy;let l=length(d);if(l<u.B.z*1.03){p.p=u.B.xy+d/max(l,.01)*u.B.z*1.03;}let sw=sdb(p.p);if(sw>-6.){if(i>=NM){p.l=min(p.l,.12);p.v*=.5;}let n=nrm(p.p);p.p-=n*max(sw+3.,0.);p.v-=n*max(dot(p.v,n),0.);}P0[i]=p;}`,
dots:`struct P{p:vec2f,v:vec2f,l:f32,k:f32,r:vec2f};@group(0) @binding(1) var<storage,read> P0:array<P>;struct V{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) b:vec2f};
@vertex fn vs(@builtin(vertex_index) n:u32,@builtin(instance_index) i:u32)->V{let p=P0[i];let mo=i<arrayLength(&P0)-4096u;var o:V;let sp=length(p.v);let nr=exp(-max(length(p.p-u.B.xy)-u.B.z,0.)*.014);
 var br=0.;var z=1.05;var gt=0.;if(mo){let fade=smoothstep(0.,1.,p.l)*smoothstep(0.,1.,p.r.x-p.l);let tw=.5+.5*sin(u.t*(1.+p.r.y*3.)+p.r.y*60.);br=(.05+nr*.42*tw+min(sp*.0016,.55))*mix(.35,1.,p.k)*fade;if(p.r.y>.988){br=br*1.6+.22*tw*fade;gt=1.;z=4.5;}}
 else{br=min(.85,max(p.l,0.)*1.7);if(p.r.y>.86){gt=1.;z=4.5*smoothstep(0.,.3,p.l)+1.;}}
 let c=vec2f(f32(n&1u),f32(n>>1u));var w=p.p;if(mo){w=mix(u.S*.5+(p.p-u.S*.5)*.74,p.p,mix(p.k,1.,nr));} // far motes sit deeper in the tank
 br*=smoothstep(0.,9.,-sdb(w));let q=(w+(c-.5)*z)/u.S;o.p=vec4f(q.x*2.-1.,1.-q.y*2.,0.,1.);if(br<.012||(mo&&length(w-u.B.xy)<u.B.z)){o.p=vec4f(2.,2.,0.,1.);}o.q=c-.5;o.b=vec2f(br,gt);return o;}
@fragment fn fs(o:V)->@location(0) vec4f{let c=abs(o.q);if(o.b.y>.5&&min(c.x,c.y)>.13){discard;}return vec4f(o.b.x,0.,0.,0.);}`,
scene:WG_QUAD+`@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var K:texture_2d<f32>;@group(0) @binding(3) var F:texture_2d<f32>;
const ZB=250.;const CAM=430.;fn zsc()->f32{return CAM/(CAM+u.pad);}fn wpos()->vec2f{return u.S*.5+(u.B.xy-u.S*.5)/zsc();}
fn ln(x:f32,s:f32,w:f32)->f32{let f=abs(fract(x/s+.5)-.5)*s;return smoothstep(w,w*.35,f);}
fn tank(o0:vec3f,d:vec3f,w:f32)->vec2f{var o=o0;let lo=vec2f(M);let hi=u.S-M;o=vec3f(clamp(o.xy,lo+.5,hi-.5),o.z);let sg=select(vec2f(-1.),vec2f(1.),d.xy>=vec2f(0.));
 let e=(select(lo,hi,d.xy>=vec2f(0.))-o.xy)/(sg*max(abs(d.xy),vec2f(1e-4)));let zb=(ZB-o.z)/max(d.z,1e-3);let T=min(min(e.x,e.y),zb);let h=o+d*T;var I=0.;var c=.3;var g=vec2f(0.);var n=vec3f(0.);let back=T==zb;
 if(back){g=h.xy-u.S*.5;n=vec3f(0.,0.,-1.);}else if(T==e.x){g=vec2f(h.z,h.y-u.S.y*.5);n=vec3f(-sg.x,0.,0.);}else{g=vec2f(h.x-u.S.x*.5,h.z);n=vec3f(0.,-sg.y,0.);}
 let L=vec3f(wpos(),u.pad)-h;let dl=length(L);let lit=max(dot(L/dl,n),0.)/(1.+dl*dl*.00006);
 let gr=max(ln(g.x,44.,w),ln(g.y,44.,w));let mi=max(ln(g.x,11.,w*.7),ln(g.y,11.,w*.7));let mo=smoothstep(4.,70.,h.z);I=gr*(.060+lit*.82)*exp(-h.z*.0022)*mo+mi*lit*.10*mo+lit*.072;
 if(back){let r=h.xy-wpos();let bd=length(r);let an=atan2(r.y,r.x);
  let pr=ns(h.xy*.0085+vec2f(u.t*.05,-u.t*.03))*3.4+ns(h.xy*.021-vec2f(u.t*.04))*1.1+4.6*exp(-bd*bd/(u.B.z*u.B.z*7.))+.16*sin(an*3.+bd*.045-u.t*2.)*exp(-bd*.008);
  let iso=smoothstep(.08,.025,abs(fract(pr*2.2)-.5));I+=iso*(.042+lit*.62);c+=iso*.5;I+=textureSampleLevel(K,smp,h.xy/u.S,0.).b*(.34+lit*.8);let z=(r-vec2f(.5,.75)*u.B.z)/u.B.z;I+=exp(-dot(z,z)*2.6)*.16;}
 for(var i=0;i<4;i++){let j=u.J[i];if(j.w>0.){let dist=length(h-vec3f(j.xy,0.));let fr=dist-j.z*820.;var q=g/13.;q.x+=abs(floor(q.y)%2.)*.5;let id=floor(q);let f=abs(fract(q)-.5);let ce=step(max(f.x,f.y),.40)*step(.36,hs(id+floor(j.z*20.)));
   I+=j.w*exp(-j.z*4.6)*(ce*exp(-abs(fr)*.030)*.0+exp(-abs(fr)*.09)*.15);c=mix(c,1.,ce*exp(-abs(fr)*.02));}}
 return vec2f(I,c);}
fn env(d:vec3f)->f32{var b=smoothstep(.02,.07,.34-abs(d.x+.44))*smoothstep(.02,.07,.25-abs(d.y+.60));b*=1.-.75*smoothstep(.028,.012,abs(d.x+.44))-.75*smoothstep(.028,.012,abs(d.y+.60));
 return max(b,0.)*1.25+smoothstep(0.,.03,.055-abs(d.x-.78))*smoothstep(0.,.2,.62-abs(d.y))*.75+.10*smoothstep(.2,1.,d.y);}
@fragment fn fs(o:V)->@location(0) vec4f{let p=o.v*u.S;let S=u.S;let B=u.B;let sd=sdb(p);
 var I=0.;var C=.3;var veil=0.;let pb=p-B.xy;let d=length(pb);
 if(sd<0.){let e=-sd;var w=p;let calmly=smoothstep(0.,26.,e);
  for(var i=0;i<4;i++){let j=u.J[i];if(j.w>0.){let q=p-j.xy;let m=length(q)+.01;let f=m-j.z*820.;w+=q/m*sin(f*.075)*exp(-abs(f)*.016)*j.w*exp(-j.z*2.6)*12.*calmly;}}
  w-=u.V*min(1.,1900./max(length(u.V),1.))*.030*exp(-d*d/(B.z*B.z*4.5))*calmly;var nn=vec2f(0.);if(e<60.){nn=nrm(p);}let wt=w-nn*exp(-e*.075)*9.; // the thick rim bends the room behind, gently; the gel itself is not bent
  let z=tank(vec3f(wt,0.),normalize(vec3f((wt-S*.5)/CAM,1.)),1.25);I=z.x;C=z.y;
  let gz=vec2f(8.4,6.);let row=floor(w.y/gz.y);let sh=abs(row%2.)*.5;let cc=vec2f(floor(w.x/gz.x+sh)+.5-sh,row+.5)*gz;
  let fl=textureSampleLevel(F,smp,cc/S,0.);let rr=length(cc-B.xy);
  let cur=smoothstep(.60,.88,ns(cc*vec2f(.0075,.0125)+vec2f(u.t*.13,sin(u.t*.11)*1.5))*.72+ns(cc*vec2f(.02,.034)-vec2f(u.t*.2,u.t*.06))*.36);
  var en=fl.z*.92+cur*(.28+.30*exp(-rr*.006))+exp(-max(rr-B.z,0.)*.050)*.32;
  for(var i=0;i<4;i++){let j=u.J[i];if(j.w>0.){en+=j.w*exp(-j.z*2.2)*exp(-abs(length(cc-j.xy)-j.z*620.)*.030)*.30;}}en=clamp(en,0.,1.25)*smoothstep(2.,52.,-sdb(cc));let m1=min(en,1.);
  let ve=fl.xy;let di=normalize(vec2f(1.,-.30)*150.+ve*select(-1.,1.,ve.x>=-150.));let qq=w-cc;let al=abs(dot(qq,di));let ac=abs(dot(qq,vec2f(-di.y,di.x)));let tk=mix(.45,2.45,m1);let lg=mix(1.,4.7,m1);
  let ms=smoothstep(lg+.4,lg-.4,al)*smoothstep(tk+.5,tk-.35,ac)*smoothstep(.05,.13,en)*smoothstep(3.,20.,e);veil=ms*(.15+.46*min(en,1.05));I=max(I*(1.-ms*.7),veil);C=mix(C,smoothstep(.70,.28,en),ms);
  let lit=.45+.55*dot(nn,normalize(vec2f(-.45,-.85)));I+=exp(-e*.55)*smoothstep(-1.2,1.2,e)*(.40+.50*lit)+exp(-pow((e-6.)*.22,2.))*(.03+.13*pow(max(lit,0.),2.))+exp(-e*.09)*(.035+.07*max(lit,0.));
  I+=exp(-max(d-B.z,0.)*.055)*.17+exp(-e*.12)*exp(-max(d-B.z*1.1,0.)*.03)*.45;
  for(var i=0;i<4;i++){let g=u.G[i];if(g.z>0.){let f=length(p-g.xy);I+=exp(-abs(f-g.z)*.9)*.95+exp(-abs(f-g.z-9.)*.9)*.25+exp(-f*.06)*.16;}}
 }else{I=exp(-sd*.4)*.12+smoothstep(1.2,-1.2,sd)*.5;}
 let ca=cos(u.Q.x);let sa=sin(u.Q.x);let zz=vec2f(ca*pb.x+sa*pb.y,-sa*pb.x+ca*pb.y)/vec2f(1.+u.Q.y,1.-u.Q.y*.6)/B.z;let q=vec2f(ca*zz.x-sa*zz.y,sa*zz.x+ca*zz.y);let r2=dot(q,q);
 if(r2<1.){let n=vec3f(q,-sqrt(1.-r2));let rd=vec3f(0.,0.,1.);let cs=-n.z;let rf=refract(rd,n,.72);let ex=n-2.*dot(rf,n)*rf;let no=normalize(ex);var bk=refract(rf,-no,1.38);if(dot(bk,bk)<.01){bk=reflect(rf,-no);}
  var bg=vec2f(.04,.3);if(bk.z>.05){bg=tank(vec3f(wpos()+ex.xy*B.z/zsc(),min(u.pad+B.z*.6,ZB-6.)),bk,1.7);}let key=normalize(vec3f(-.5,-.72,-.62));let lam=max(dot(n,key),0.);let rm=pow(1.-cs,2.6);
  var E=bg.x*.55*(1.-rm)+.05+lam*lam*.42+exp(-r2*5.5)*.13+rm*(.18+.50*max(dot(normalize(q+.001),vec2f(-.5,-.8)),0.))+smoothstep(.985,.996,dot(n,normalize(vec3f(-.40,-.54,-.74))))*1.1;
  E=(E+u.fl*.10)*(1.-.45*u.pad/ZB);let A=smoothstep(1.,.95,sqrt(r2));I=mix(I,max(E,veil*u.pad/ZB*.9),A);C=mix(C,clamp(.25+rm*.5+bg.y*.2,0.,1.),A);}
 return vec4f(max(I,0.),clamp(C,0.,1.),0.,1.);}`,
grade:WG_QUAD+`@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var X:texture_2d<f32>;@group(0) @binding(3) var Pv:texture_2d<f32>;
fn b2(p:vec2f)->f32{let a=floor(p);return fract(a.x*.5+a.y*a.y*.75);}fn b8(a:vec2f)->f32{return (b2(.25*a)*.25+b2(.5*a))*.25+b2(a);}
@fragment fn fs(o:V)->@location(0) vec4f{let s=textureSampleLevel(X,smp,o.v,0.);let I=pow(s.r,1.12);let L=6.;var i=max(0.,floor(I*L+b8(o.v*u.Z)*.99)/L);i=mix(i,I,.22);let h=mix(u.A,u.C,s.g*.8);
 var c=mix(h,vec3f(1.),clamp((i-.62)/.5,0.,1.));if(i<.62){c=h*(i/.62);}let old=textureSampleLevel(Pv,smp,o.v,0.).rgb;return vec4f(max(c,old*u.dk*mix(vec3f(1.),u.A*1.1,.42)-.008),1.);}`,
blur:WG_QUAD+`@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var X:texture_2d<f32>;override dx:f32=1.;override dy:f32=0.;
@fragment fn fs(o:V)->@location(0) vec4f{let d=vec2f(dx,dy)/vec2f(textureDimensions(X))*(1.+u.t*0.);var c=vec4f(0.);var s=0.;for(var i=-7;i<=7;i++){let f=f32(i);let w=exp(-f*f/18.);c+=textureSampleLevel(X,smp,o.v+d*f,0.)*w;s+=w;}return c/s;}`,
tube:WG_QUAD+`@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var X:texture_2d<f32>;@group(0) @binding(3) var Y:texture_2d<f32>;@group(0) @binding(4) var K:texture_2d<f32>;@group(0) @binding(5) var N:texture_2d<f32>;@group(0) @binding(6) var near:sampler;
fn h1(n:f32)->f32{return fract(sin(n*91.7+u.sd)*4371.3);}
@fragment fn fs(o:V)->@location(0) vec4f{let v=o.v;var q=v;let t=u.t*(1.-u.calm);let gz=u.gz;let bn=floor(q.y*38.);let on=step(1.-gz*.5,h1(bn+floor(t*22.)));q.x+=on*(h1(bn+7.)-.5)*.30*gz;q.y+=step(1.-gz*.16,h1(floor(q.x*9.)+bn*13.+floor(t*18.)))*(h1(bn+3.)-.5)*.10*gz;
 let cl=(floor(q*u.Z)+.5)/u.Z;let sh=vec2f((.40+gz*6.)/u.Z.x*(1.+on),0.);let m=textureSampleLevel(X,near,cl,0.).rgb;var p=vec3f(textureSampleLevel(X,near,cl+sh,0.).r,m.g,textureSampleLevel(X,near,cl-sh,0.).b);p=max(p,m*.9);
 let k=textureSampleLevel(N,near,q,0.);p=mix(p,mix(u.A,vec3f(1.),.62),k.r);p=mix(p,vec3f(1.,.36,.10),k.g);
 let fc=floor(o.p.xy);if(u.ce>1.5){let tr=fc.x%3.;let ph=vec3f(select(.62,1.,tr<.5),select(.62,1.,tr>.5&&tr<1.5),select(.62,1.,tr>1.5));p*=1.18*mix(vec3f(1.),ph,.62)*select(1.08,.70,fc.y%u.ce<1.);}else{p*=select(1.06,.84,fc.y%2.<1.);}
 let roll=exp(-pow((fract(v.y-t*.07)-.5)*9.,2.));var c=p*(1.+roll*.05)+textureSampleLevel(Y,smp,q,0.).rgb*.30+textureSampleLevel(K,smp,q,0.).rgb*.44;let z=v-.5;c*=1.-dot(z,z)*.5;c+=(h1(dot(fc,vec2f(1.,157.))%911.+floor(t*30.))-.5)*.016;return vec4f(c,1.);}`};
async function startGPU(){if(!navigator.gpu)throw Error('not available');const ad=await Promise.race([navigator.gpu.requestAdapter({powerPreference:'high-performance'}),new Promise(r=>setTimeout(r,2500))]);if(!ad)throw Error('no adapter');const dev=await ad.requestDevice(),fmt=navigator.gpu.getPreferredCanvasFormat(),F16='rgba16float',TU=GPUTextureUsage;
 let dead=false;dev.lost.then(i=>{dead=true;if(i.reason!=='destroyed')startGPU().then(g=>gpu=g).catch(()=>{$('fail').hidden=false})});dev.onuncapturederror=e=>console.error(e.error.message);
 const mod={};for(const k in WG)mod[k]=dev.createShaderModule({code:WG_HEAD+WG[k],label:k});
 const comp=k=>dev.createComputePipelineAsync({layout:'auto',label:k,compute:{module:mod[k],entryPoint:'main'}}),rend=(k,f,o={})=>dev.createRenderPipelineAsync({layout:'auto',label:k,vertex:{module:mod[k],entryPoint:'vs'},fragment:{module:mod[k],entryPoint:'fs',constants:o.c,targets:[{format:f,blend:o.b}]},primitive:{topology:o.p||'triangle-list'}});
 const add={color:{srcFactor:'one',dstFactor:'one'},alpha:{srcFactor:'one',dstFactor:'one'}};
 const [advect,diverge,press,project,motes,dots,scene,grade,blurX,blurY,tube]=await Promise.all([comp('advect'),comp('diverge'),comp('press'),comp('project'),comp('motes'),rend('dots',F16,{b:add,p:'triangle-strip'}),rend('scene',F16),rend('grade',F16),rend('blur',F16,{c:{dx:1.1,dy:0}}),rend('blur',F16,{c:{dx:0,dy:1.1}}),rend('tube',fmt)]);
 const ctx=c.getContext('webgpu');if(!ctx)throw Error('no canvas');ctx.configure({device:dev,format:fmt,alphaMode:'opaque'});
 const smp=dev.createSampler({magFilter:'linear',minFilter:'linear'}),near=dev.createSampler(),ua=new Float32Array(94*4),ub=dev.createBuffer({size:ua.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),NP=20000+4096,pb=dev.createBuffer({size:NP*32,usage:GPUBufferUsage.STORAGE});
 let tx={},groups=new Map(),key='',flip=0,fl=0,spark=0;
 const T=(w,h,f,use)=>{const t=dev.createTexture({size:[Math.max(1,w),Math.max(1,h)],format:f,usage:use});return{t,v:t.createView(),w,h}};
 function alloc(){const k=[lw,lh,hw,hh,sscale].join();if(k===key)return;const same=key.split(',').slice(0,4).join()===k.split(',').slice(0,4).join();key=k;groups.clear();const R0=TU.TEXTURE_BINDING|TU.RENDER_ATTACHMENT,C0=TU.TEXTURE_BINDING|TU.STORAGE_BINDING;
  const mk=(n,...a)=>{if(tx[n])tx[n].t.destroy();tx[n]=T(...a)};mk('a',Math.ceil(lw*sscale),Math.ceil(lh*sscale),F16,R0);if(same)return;mk('g0',lw,lh,F16,R0);mk('g1',lw,lh,F16,R0);const a=Math.ceil(lw/2),b0=Math.ceil(lh/2),d=Math.ceil(lw/8),e=Math.ceil(lh/8);mk('b1',a,b0,F16,R0);mk('b2',a,b0,F16,R0);mk('c1',d,e,F16,R0);mk('c2',d,e,F16,R0);mk('k',hw,hh,'rgba8unorm',R0|TU.COPY_DST);
  const m=Math.min(1,256/Math.max(W,H)*1.6),fw=Math.round(W*.36*Math.max(m,.2)/8)*8||8,fh=Math.round(H*.36*Math.max(m,.2)/8)*8||8;for(const n of['f0','f1','p0','p1'])mk(n,fw,fh,F16,C0)}
 const bind=(p,id,r)=>{let g=groups.get(id);if(!g)groups.set(id,g=dev.createBindGroup({layout:p.getBindGroupLayout(0),entries:r.map(([b,x])=>({binding:b,resource:x}))}));return g};
 const U0=[0,{buffer:ub}];
 let busy=0,owed=0; // never queue frames faster than the chip can draw them
 return{hits:[],draw(dt){if(dead||!W)return;owed+=dt;if(busy>1)return;dt=owed;owed=0;alloc();const hits=this.hits.splice(0,4);this.hits.length=0;dt=Math.min(dt,.034);
  const[a,x,y,z]=q,m_=seen();ua.fill(0);ua.set([W,H,t%900,dt, m_.x,m_.y,m_.r,flash, b.a,b.s,b.vx,b.vy, 1-2*(y*y+z*z),2*(x*y-a*z),2*(x*z+a*y),0, 2*(x*y+a*z),1-2*(x*x+z*z),2*(y*z-a*x),0, 2*(x*z-a*y),2*(y*z+a*x),1-2*(x*x+y*y),0, ...colA,glitch, ...colB,seed, lw,lh,cell,Math.exp(-dt*20), holder===null?0:1,calm?1:0,hits.length,b.z]);
  let i=0;for(const[id,f]of fing)if(i<4){if(id!==holder)ua.set([f.tx,f.ty,F,0],40+i*4);else ua.set([f.tx,f.ty,0,0],40+i*4);ua.set([f.vx,f.vy,F,1],56+i*4);i++}
  rip.forEach((o,j)=>{if(o.a<1.6)ua.set([o.x,o.y,o.a,o.f],72+j*4)});hits.forEach((h,j)=>{ua.set([h.x,h.y,h.f,h.n,h.nx,h.ny,spark,h.w?1:.35],88+j*8);spark=(spark+h.n)%4096});for(let n=0;n<N;n++)for(let k=0;k<4;k++)ua[120+n*4+k]=wall[k].d[n];
  dev.queue.writeBuffer(ub,0,ua);dev.queue.copyExternalImageToTexture({source:hc},{texture:tx.k.t},[hw,hh]);
  const en=dev.createCommandEncoder(),cp=en.beginComputePass(),run=(p,id,r,w,h=1)=>{if((window.__skip||[]).includes(p.label))return;cp.setPipeline(p);cp.setBindGroup(0,bind(p,id,r));cp.dispatchWorkgroups(w,h)},gx=Math.ceil(tx.f0.w/8),gy=Math.ceil(tx.f0.h/8);
  const A='f'+fl,B0='f'+(fl^1);run(advect,'ad'+fl,[U0,[1,smp],[2,tx[A].v],[3,tx[B0].v]],gx,gy);run(diverge,'di'+fl,[U0,[2,tx[B0].v],[3,tx.p0.v]],gx,gy);
  for(let n=0;n<18;n++)run(press,'pr'+(n&1),[U0,[2,tx['p'+(n&1)].v],[3,tx['p'+(n&1^1)].v]],gx,gy);run(project,'pj'+fl,[U0,[2,tx[B0].v],[3,tx[A].v],[4,tx.p0.v]],gx,gy);
  run(motes,'mo'+fl,[U0,[1,smp],[2,tx[A].v],[3,{buffer:pb}]],Math.ceil(NP/64));cp.end();
  const pass=(view,load,fn)=>{const r=en.beginRenderPass({colorAttachments:[{view,loadOp:load,storeOp:'store',clearValue:[0,0,0,1]}]});fn(r);r.end()},tri=(r,p,id,e)=>{if((window.__skip||[]).includes(p.label))return;r.setPipeline(p);r.setBindGroup(0,bind(p,id,e));r.draw(3)};
  pass(tx.a.v,'clear',r=>{tri(r,scene,'sc'+fl,[U0,[1,smp],[2,tx.k.v],[3,tx[A].v]]);if((window.__skip||[]).includes('dots'))return;r.setPipeline(dots);r.setBindGroup(0,bind(dots,'do',[U0,[1,{buffer:pb}]]));r.draw(4,NP)});
  flip^=1;const G='g'+flip,O='g'+(flip^1);pass(tx[G].v,'clear',r=>tri(r,grade,'gr'+flip,[U0,[1,smp],[2,tx.a.v],[3,tx[O].v]]));
  const bl=(o,s,p,id)=>pass(tx[o].v,'clear',r=>tri(r,p,id,[U0,[1,smp],[2,tx[s].v]]));bl('b1',G,blurX,'b1'+flip);bl('b2','b1',blurY,'b2');bl('c1','b2',blurX,'c1');bl('c2','c1',blurY,'c2');
  pass(ctx.getCurrentTexture().createView(),'clear',r=>tri(r,tube,'tu'+flip,[U0,[1,smp],[2,tx[G].v],[3,tx.b2.v],[4,tx.c2.v],[5,tx.k.v],[6,near]]));
  // test hook: read a finished frame back from the graphics chip
  let shot=null;if(window.__cap){const w=c.width,h=c.height,row=Math.ceil(w*4/256)*256,o=dev.createTexture({size:[w,h],format:fmt,usage:TU.RENDER_ATTACHMENT|TU.COPY_SRC});pass(o.createView(),'clear',r=>tri(r,tube,'tu'+flip,[]));shot={f:window.__cap,w,h,row,b:dev.createBuffer({size:row*h,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})};en.copyTextureToBuffer({texture:o},{buffer:shot.b,bytesPerRow:row},[w,h]);window.__cap=null}
  dev.queue.submit([en.finish()]);busy++;dev.queue.onSubmittedWorkDone().then(()=>busy--,()=>busy--);if(shot)shot.b.mapAsync(GPUMapMode.READ).then(()=>shot.f({w:shot.w,h:shot.h,row:shot.row,bgra:fmt[0]==='b',d:new Uint8Array(shot.b.getMappedRange()).slice()}))}}}
