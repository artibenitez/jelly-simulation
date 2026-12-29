// ---------- WebGPU: a real fluid, thousands of motes and the picture, all on the graphics chip
// ink: specks that the moving marble gathers on its front and sheds at both sides, as two thin lines in the room. The rest of the 20000 are dust
const INK=8000;
const WG_HEAD=`struct U{S:vec2f,t:f32,dt:f32,B:vec3f,fl:f32,Q:vec2f,V:vec2f,O0:vec4f,O1:vec4f,O2:vec4f,A:vec3f,gz:f32,C:vec3f,sd:f32,Z:vec2f,ce:f32,dk:f32,held:f32,calm:f32,nh:f32,pad:f32,G:array<vec4f,4>,GV:array<vec4f,4>,J:array<vec4f,4>,H:array<vec4f,8>,D:array<vec4f,64>,eye:vec3f,focal:f32,right:vec3f,_a:f32,up:vec3f,_b:f32,fwd:vec3f,_c:f32,wb:vec4f,GS:array<vec4f,4>,JW:array<vec4f,4>,MA:vec4f,MC:vec4f,HC:vec4f,HA:vec4f,HF:vec4f,HT:vec4f,WV:vec4f,WA:vec4f,ZD:vec4f,O:vec4f,OR:vec4f,OU:vec4f,X:vec4f};
@group(0) @binding(0) var<uniform> u:U;const M=${M}.;const CAM=${EYE}.;const INK=${INK}u;
fn hs(p:vec2f)->f32{return fract(sin(dot(p,vec2f(41.3,289.1)))*43758.5);}
fn ns(p:vec2f)->f32{let i=floor(p);var f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2f(1,0)),f.x),mix(hs(i+vec2f(0,1)),hs(i+vec2f(1,1)),f.x),f.y);}
// the wall: one outline for picture, specks and flow. wl = left, right, top, bottom where the wall stands beside p, bulges included, smooth between the 64 samples
fn bul(a:f32)->vec4f{let x=clamp(a,0.,1.)*63.;let i=i32(floor(x));let f=fract(x);let a0=u.D[max(i-1,0)];let a1=u.D[i];let a2=u.D[min(i+1,63)];let a3=u.D[min(i+2,63)];return a1+.5*f*(a2-a0+f*(2.*a0-5.*a1+4.*a2-a3+f*(3.*(a1-a2)+a3-a0)));}
fn rest()->vec4f{return vec4f(M,u.S.x-M,M,u.S.y-M);}
fn wl(p:vec2f)->vec4f{if(u.pad<.5){return rest();}let a=(p-M)/(u.S-2.*M);return rest()+vec4f(bul(a.y).xy,bul(a.x).zw)*vec4f(-1.,1.,-1.,1.);}
fn kr()->f32{return min(u.wb.w*.76,60.);}
fn sdw(p:vec2f,w:vec4f)->f32{let k=kr();let a=abs(p-vec2f(w.x+w.y,w.z+w.w)*.5)-vec2f(w.y-w.x,w.w-w.z)*.5+k;return length(max(a,vec2f(0.)))+min(max(a.x,a.y),0.)-k;}
fn sdb(p:vec2f)->f32{return sdw(p,wl(p));} // below zero inside
fn lies(x:vec3f)->vec2f{return u.S*.5+(x.xy-u.S*.5)*CAM/max(CAM+x.z,100.);} // where a point of the room lies in the jelly field
fn vz(x:vec3f)->f32{return dot(x-vec3f(u.S*.5,u.ZD.x*.5),u.fwd)+u.ZD.x*.5;} // depth as the viewer sees it; unturned this is z
fn on(x:vec3f)->vec3f{let a=x-u.eye;let k=u.focal/max(dot(a,u.fwd),40.);return vec3f(u.S*.5+vec2f(dot(a,u.right),dot(a,u.up))*k,k);} // on the screen, and how large
fn nrm(p:vec2f)->vec2f{let e=vec2f(1.5,0.);return normalize(vec2f(sdb(p+e.xy)-sdb(p-e.xy),sdb(p+e.yx)-sdb(p-e.yx))+1e-5);}
// the hoop: a glass ring and its arm. Distance to it; and the shell of light a pop sends through the jelly
fn hoo(p:vec3f)->f32{let d=p-u.HC.xyz;let h=dot(d,u.HA.xyz);let r=length(vec2f(length(d-u.HA.xyz*h)-u.HC.w,h))-u.HA.w;let a=u.HT.xyz-u.HF.xyz;let q=p-u.HF.xyz;let k=clamp(dot(q,a)/max(dot(a,a),1.),0.,1.)*min(u.HF.w,1.);return min(r,length(q-a*k)-u.HA.w*.62);}
fn shell(x:vec3f)->f32{if(u.WA.w<=0.){return 0.;}let l=length(x-u.WV.xyz)-u.MA.w*.6;return u.WA.w*exp(-u.WV.w*3.2)*exp(-abs(l-u.WV.w*560.)*.028);}
fn cell(x:vec3f)->vec3f{return vec3f((x.xy-M)/(u.S-2.*M),x.z/u.ZD.x);} // where a point of the room lies in the volume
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
motes:`struct P{p:vec3f,l:f32,v:vec3f,k:f32,r:vec2f,e:f32,o:f32};@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var src:texture_2d<f32>;@group(0) @binding(3) var<storage,read_write> P0:array<P>;@group(0) @binding(4) var J3:texture_3d<f32>;@group(0) @binding(5) var NZ:texture_2d<f32>;@group(0) @binding(6) var rep:sampler;override VOL:bool=true;
fn nz(p:vec2f)->f32{let i=floor(p);let f=p-i;return textureSampleLevel(NZ,rep,(i+f*f*(3.-2.*f)+.5)/256.,0.).r;} // the same soft noise as ns, one look-up
fn wind(x:vec3f)->vec3f{if(VOL){return textureSampleLevel(J3,smp,cell(x),0.).xyz+vec3f(sin(x.y*.021+u.t*.31)+sin(x.y*.008-u.t*.17),cos(x.x*.019-u.t*.23),sin(x.x*.017+u.t*.19)*.6)*7.;} // the gel is never quite still
 return vec3f(textureSampleLevel(src,smp,lies(x)/u.S,0.).xy*(CAM+x.z)/CAM*exp(-abs(x.z-clamp(u.wb.z,0.,u.ZD.x))*.005),0.);} // flat: strongest at the marble's own depth
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;let N=arrayLength(&P0);if(i>=N){return;}var p=P0[i];let NM=N-4096u;let f=f32(i);
 if(i<NM&&i>=NM-INK){let V=vec3f(u.V,u._c);let sp=max(length(V),1.);let d=V/sp;let at=u.wb.xyz;let rr=u.wb.w*1.08;
  if(f32((i-(NM-INK)+INK-u32(u._a))%INK)<u._b){var s=cross(d,normalize(at-u.eye));if(dot(s,s)<.03){s=u.right;}let x=hs(vec2f(f*.017,u.t+1.))*2.-1.;p.v=d*sqrt(1.-x*x)+normalize(s)*x;p.o=1.;p.r=vec2f(.35+1.5*pow(hs(vec2f(u.t,f*.023)),1.6),hs(vec2f(f*.0113,9.)));p.l=p.r.x;p.k=1.;}
  if(p.l<=0.){return;}
  if(p.o>.5){let o=normalize(p.v-d*min(sp*.34/u.wb.w*u.dt,.6));if(dot(o,d)>-.08&&sp>90.&&min(min(at.z,u.ZD.x-at.z),-sdw(at.xy,rest()))>-u.wb.w*.3){p.v=o;p.p=at+o*rr;p.e=smoothstep(0.,9.,-sdb(p.p.xy));P0[i]=p;return;}
   // let go somewhere along this frame's path, and carried from that very moment on: so one frame's piece of line joins the next without a step
   p.o=0.;let k=o-d*dot(o,d);let h=hs(vec2f(f*.029,u.t));p.p=at+k/max(length(k),.2)*rr-V*u.dt*h;let w=wind(p.p);p.p-=w*u.dt*(1.-h);p.v=w;if(dot(o,d)<-.6){p.l=min(p.l,.3);} // turned back at a wall: what it carried goes quickly
  }else{p.v=wind(p.p);}
  p.l-=u.dt;
 }else if(i<NM){p.l-=u.dt;if(p.l<=0.){let r=vec3f(hs(vec2f(f*.013,u.t+1.)),hs(vec2f(u.t+3.,f*.017)),hs(vec2f(f*.0191,u.t+7.)));p.p=vec3f(M+r.xy*(u.S-2.*M),8.+r.z*(u.ZD.x-16.));p.v=vec3f(0.);p.l=5.+9.*hs(vec2f(f*.031,2.));p.k=hs(vec2f(f*.0071,7.));p.r=vec2f(p.l,hs(vec2f(f*.0113,9.)));}
  p.v=mix(p.v,wind(p.p)*mix(.55,1.,p.k)+vec3f(0.,0.,sin(u.t*.23+p.k*40.)*2.5),1.-exp(-u.dt*9.));
 }else{for(var h=0;h<i32(u.nh);h++){let a=u.H[h*2];let b=u.H[h*2+1];let j=(i-NM+4096u-u32(b.z))%4096u;if(f32(j)<a.w*.5){let r=vec3f(hs(vec2f(f*.37,u.t)),hs(vec2f(u.t,f*.53)),hs(vec2f(f*.71,u.t+5.)));let an=atan2(-b.y,-b.x)+(r.x-.5)*select(2.7,6.283,dot(b.xy,b.xy)<.1);let sp=(40.+r.y*r.y*900.)*a.z;let z=clamp(u.wb.z,8.,u.ZD.x-8.);
   p.p=vec3f((a.xy-u.S*.5)*(CAM+z)/CAM+u.S*.5-b.xy*12.,z);p.v=vec3f(vec2f(cos(an),sin(an))*sp+u.V*.12,(hs(vec2f(f*.19,u.t+2.))-.5)*sp*.8);p.l=.35+r.z*.95;p.k=.5+.5*r.x;p.r=vec2f(p.l,r.y);}}
  // bits of glass, thrown off the ring when it breaks or appears
  if(u.MC.w>0.&&f32(i-NM)<u.MC.w){let g=hs(vec2f(f*.0137,u.t+2.))*6.2832;var a=cross(u.WA.xyz,vec3f(1.,0.,0.));a=normalize(a);let b=cross(u.WA.xyz,a);let o=a*cos(g)+b*sin(g);let r=vec3f(hs(vec2f(f*.41,u.t)),hs(vec2f(u.t,f*.57)),hs(vec2f(f*.73,u.t+4.)));
   p.p=u.WV.xyz+o*(u.MA.w+(r.x-.5)*8.);p.v=(o*(r.x*1.5-.45)+u.WA.xyz*(r.y-.25)*.9+cross(u.WA.xyz,o)*(r.z-.5)*.8)*(120.+620.*r.z*r.z)*(.5+.5*u.WA.w);p.l=.5+1.5*r.y;p.k=.5+.5*r.x;p.r=vec2f(p.l,.86+.14*r.z);}
  p.l-=u.dt;p.v=mix(p.v,wind(p.p),1.-exp(-u.dt*2.6));}
 p.p+=p.v*u.dt;let d=p.p-u.wb.xyz;let l=length(d);if(l<u.wb.w*1.03){p.p=u.wb.xyz+d/max(l,.01)*u.wb.w*1.03;}let sw=sdb(p.p.xy);if(sw>-6.){let n=nrm(p.p.xy);let ou=dot(p.v.xy,n);if(i>=NM&&ou>0.){p.l=min(p.l,.12);p.v*=.5;}p.p-=vec3f(n*max(sw+3.,0.),0.);p.v-=vec3f(n*max(ou,0.),0.);}
 p.p.z=clamp(p.p.z,5.,u.ZD.x-5.);p.e=smoothstep(0.,9.,-sw);P0[i]=p;}`,
dots:`struct P{p:vec3f,l:f32,v:vec3f,k:f32,r:vec2f,e:f32,o:f32};@group(0) @binding(1) var<storage,read> P0:array<P>;struct V{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) b:vec2f};
@vertex fn vs(@builtin(vertex_index) n:u32,@builtin(instance_index) i:u32)->V{let p=P0[i];let NM=arrayLength(&P0)-4096u;let ink=i<NM&&i>=NM-INK;let mo=i<NM&&!ink;var o:V;let sp=length(p.v);let nr=exp(-max(length(p.p-u.wb.xyz)-u.wb.w,0.)*.012);
 if(!mo&&p.l<=0.){o.p=vec4f(2.,2.,0.,1.);return o;}let sc=on(p.p);let s=sc.z;let w=sc.xy;let tu=smoothstep(0.,.3,1.-u.fwd.z);
 var br=0.;var z=1.05;var gt=0.;if(mo){let fade=smoothstep(0.,1.,p.l)*smoothstep(0.,1.,p.r.x-p.l);let tw=.5+.5*sin(u.t*(1.+p.r.y*3.)+p.r.y*60.);br=(.05+nr*.42*tw+min(sp*.0011,.30))*mix(.35,1.,p.k)*fade;if(p.r.y>.988){br=br*1.6+.22*tw*fade;gt=1.;z=4.5*clamp(s*1.25,.75,1.4);br*=mix(1.,.45,tu);}}
 else if(ink){if(p.l>0.){br=mix(.30,.12,p.o)*mix(1.,.8,tu)*smoothstep(0.,1.,p.l/max(p.r.x*.8,.01));z=1.1;if(p.r.y>.993){gt=1.;z=4.5;br*=1.6;}}}
 else{br=min(.6,max(p.l,0.)*1.3)*mix(1.,.6,tu);if(p.r.y>.93){gt=1.;z=4.5*smoothstep(0.,.3,p.l)*clamp(s*1.25,.75,1.4)+1.;}}
 br*=p.e*1.2*exp(-max(vz(p.p),-60.)*.0026*(380./max(u.ZD.x,380.))); // one law of depth for everything
 let mb=on(u.wb.xyz);let over=1.-smoothstep(.97,1.05,length(w-mb.xy)/(u.wb.w*mb.z)); // over the marble: what lies behind goes out at its rim, and only a few pass in front
 if(s<mb.z||(mo&&p.r.y<.93)){br*=1.-over;}
 let c=vec2f(f32(n&1u),f32(n>>1u));let q=(w+(c-.5)*z)/u.S;o.p=vec4f(q.x*2.-1.,1.-q.y*2.,0.,1.);if(br<.012){o.p=vec4f(2.,2.,0.,1.);}o.q=c-.5;o.b=vec2f(br,gt);return o;}
@fragment fn fs(o:V)->@location(0) vec4f{let c=abs(o.q);if(o.b.y>.5&&min(c.x,c.y)>.13){discard;}return vec4f(o.b.x,0.,0.,0.);}`,
scene:WG_QUAD+`@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var K:texture_2d<f32>;@group(0) @binding(3) var F:texture_2d<f32>;@group(0) @binding(4) var J3:texture_3d<f32>;@group(0) @binding(5) var NZ:texture_2d<f32>;@group(0) @binding(6) var rep:sampler;override VOL:bool=true;
fn nz(p:vec2f)->f32{let i=floor(p);let f=p-i;return textureSampleLevel(NZ,rep,(i+f*f*(3.-2.*f)+.5)/256.,0.).r;} // the same soft noise as ns, one look-up
fn ln(x:f32,s:f32,w:f32)->f32{let f=abs(fract(x/s+.5)-.5)*s;return smoothstep(w,w*.35,f);}
fn dir(p:vec2f)->vec3f{return u.fwd*u.focal+u.right*(p.x-u.S.x*.5)+u.up*(p.y-u.S.y*.5);}
fn scr(v:vec2f)->vec2f{return vec2f(dot(vec3f(v,0.),u.right),dot(vec3f(v,0.),u.up));}
// a line against the rounded outline (walls w): s=1 where it leaves, s=-1 where it enters. x = how far, yz = outward normal; 1e9 = misses
fn side(o:vec2f,d0:vec2f,w:vec4f,s:f32)->vec3f{let d=select(d0,vec2f(1e-4),abs(d0)<vec2f(1e-4));let c=vec2f(w.x+w.y,w.z+w.w)*.5;let h=vec2f(w.y-w.x,w.w-w.z)*.5;let k=kr();let a=(c-o)/d;let b=abs(h/d);
 let f=a+s*b;var t=select(max(f.x,f.y),min(f.x,f.y),s>0.);if(s<0.&&t>min(a.x+b.x,a.y+b.y)){return vec3f(1e9,0.,0.);}
 let e=o+d*t-c;var n=select(vec2f(0.,sign(e.y)),vec2f(sign(e.x),0.),f.x==t);let z=abs(e)-h+k;
 if(z.x>0.&&z.y>0.){let r=o-c-sign(e)*(h-k);let A=dot(d,d);let B=dot(r,d);let q=B*B-A*(dot(r,r)-k*k);if(q<0.){return vec3f(select(t,1e9,s<0.),n);}t=(-B+s*sqrt(q))/A;n=(r+d*t)/k;}return vec3f(t,n);}
// what a line sees of the five inner walls; tu = how far the box is turned, 0..1
fn tank(o:vec3f,d:vec3f,w:f32,tu:f32)->vec2f{let zb=select(-o.z/min(d.z,-1e-4),(u.ZD.x-o.z)/max(d.z,1e-4),d.z>0.);var e=side(o.xy,d.xy,rest(),1.);if(u.pad>.5){e=side(o.xy,d.xy,wl(o.xy+d.xy*min(e.x,zb)),1.);}
 let back=zb<=e.x;let nf=back&&d.z<=0.;let fb=1.-smoothstep(-.35,.35,u.fwd.z);if(nf&&fb<=0.){return vec2f(.04,.3);}let h=o+d*min(e.x,zb);var I=0.;var c=.3;var g=h.xy-u.S*.5;var n=vec3f(0.,0.,select(-1.,1.,nf));if(!back){n=vec3f(-e.yz,0.);g=select(vec2f(g.x,h.z),vec2f(h.z,g.y),abs(n.x)>abs(n.y));}
 let L=u.wb.xyz-h;let dl=length(L);let lit=max(dot(L/dl,n),0.)/(1.+dl*dl*.00006);
 let mo=mix(smoothstep(4.,70.,h.z),1.,fb);let rm=vec3f(u.S-2.*M,u.ZD.x);let gp=vec3f(h.xy-M,h.z)*50.*round(rm/50.)/rm;var gg=gp.xy;if(!back){gg=select(gp.xz,gp.zy,abs(n.x)>abs(n.y));}let gr=max(ln(gg.x,50.,w),ln(gg.y,50.,w));let mi=max(ln(gg.x,12.5,w*.7),ln(gg.y,12.5,w*.7));I=gr*(.060+lit*.82)*exp(-max(vz(h),-60.)*.0022*(380./max(u.ZD.x,380.)))*mo+mi*lit*.10*mo+lit*.072;
 // the far square: where the four sides meet the back. Whole squares of about 50 that meet in every corner, and this seam, let the eye count the room
 let sm=max(select(u.ZD.x-h.z,-sdb(h.xy),back),0.);I+=(exp(-sm*.45)*(.18+lit*.5)+exp(-sm*.07)*(.04+lit*.12))*(1.-fb)*(1.-.7*tu);
 // on the floor: where the marble would land, and where the hoop stands. The eye needs both to judge depth
 if(u.X.x>0.&&n.y<-.5){let q=h.xz-u.wb.xz;let d=length(q);let R=u.wb.w;I+=u.X.x*(exp(-abs(d-R*.95)*.42)*.42+exp(-d*d/(R*R)*1.4)*.16);
  let e=h.xz-u.HC.xz;let hr=select(length(vec2f(max(abs(e.x)-u.HC.w,0.),e.y)),abs(length(e)-u.HC.w),abs(u.HA.y)>.5);I+=u.X.y*exp(-hr*.34)*.26;}
 I+=shell(h)*(.16+gr*.5);I+=tu*(gr*.045*mo+.022+.032*max(dot(n,vec3f(-.35,-.80,-.48)),0.)+.13*exp(-max(select(min(u.ZD.x-h.z,h.z+(1.-fb)*400.),-sdb(h.xy),back),0.)*.10));
 if(back){let r=h.xy-u.wb.xy;let bd=length(r);let an=atan2(r.y,r.x);
  let pr=nz(h.xy*.0085+vec2f(u.t*.05,-u.t*.03))*3.4+nz(h.xy*.021-vec2f(u.t*.04))*1.1+4.6*exp(-bd*bd/(u.B.z*u.B.z*7.))+.16*sin(an*3.+bd*.045-u.t*2.)*exp(-bd*.008);
  let iso=smoothstep(.08,.025,abs(fract(pr*2.2)-.5));I+=iso*(.042+lit*.62);c+=iso*.5;if(!nf&&u.ZD.w<.5){I+=textureSampleLevel(K,smp,h.xy/u.S,0.).b*(.34+lit*.8);}let z=(r-vec2f(.5,.75)*u.B.z)/u.B.z;I+=exp(-dot(z,z)*2.6)*.16;}
 if(nf){I=mix(.04,I,fb);c=mix(.3,c,fb);}
 for(var i=0;i<4;i++){let j=u.J[i];if(j.w>0.){I+=j.w*exp(-j.z*4.6)*exp(-abs(length(h-vec3f(j.xy,0.))-j.z*820.)*.09)*.15;}}
 return vec2f(I,c);}
// the strokes of the jelly where a line crosses depth z, looked up in the field at w. x = light, y = cover, z = colour
fn jel(w:vec2f,z:f32)->vec3f{let S=u.S;let B=u.B;let gz=vec2f(8.4,6.);let row=floor(w.y/gz.y);let sh=abs(row%2.)*.5;let cc=vec2f(floor(w.x/gz.x+sh)+.5-sh,row+.5)*gz;
  let fl=textureSampleLevel(F,smp,cc/S,0.);let rr=length(cc-B.xy);
  let cur=smoothstep(.60,.88,nz(cc*vec2f(.0075,.0125)+vec2f(u.t*.13,sin(u.t*.11)*1.5))*.72+nz(cc*vec2f(.02,.034)-vec2f(u.t*.2,u.t*.06))*.36);
  var en=fl.z*.92+cur*(.28+.30*exp(-rr*.006))+exp(-max(rr-B.z,0.)*.050)*.32;
  for(var i=0;i<4;i++){let j=u.J[i];if(j.w>0.){en+=j.w*exp(-j.z*2.2)*exp(-abs(length(cc-j.xy)-j.z*620.)*.030)*.30;}}
  en=clamp(en,0.,1.25)*smoothstep(2.,52.,-sdb(S*.5+(cc-S*.5)*(CAM+z)/CAM));let m1=min(en,1.); // strokes thin out toward the wall
  let ve=fl.xy;let di=normalize(vec2f(1.,-.30)*150.+ve*select(-1.,1.,ve.x>=-150.));let qq=w-cc;let al=abs(dot(qq,di));let ac=abs(dot(qq,vec2f(-di.y,di.x)));let tk=mix(.45,2.45,m1);let lg=mix(1.,4.7,m1);
  let ms=smoothstep(lg+.4,lg-.4,al)*smoothstep(tk+.5,tk-.35,ac)*smoothstep(.05,.13,en);return vec3f(ms*(.15+.46*min(en,1.05)),ms,smoothstep(.70,.28,en));}
// the strokes of the volume on a plane that faces the viewer. g = the point in that plane, in screen points at the marble's depth; X = the same point in the room; k = dist/focal; kn = which slice
fn jel3(g:vec2f,X:vec3f,k:f32,kn:f32)->vec4f{let gz=vec2f(8.4,6.);let gg=g+vec2f(3.1,2.3)*kn;let row=floor(gg.y/gz.y);let sh=abs(row%2.)*.5;let qq=gg-vec2f(floor(gg.x/gz.x+sh)+.5-sh,row+.5)*gz;
  let c=X-(u.right*qq.x+u.up*qq.y)*k;let wall=-sdb(c.xy);let gl=min(c.z,u.ZD.x-c.z);if(wall<3.||gl<1.){return vec4f(0.);}
  let fl=textureSampleLevel(J3,smp,cell(c),0.);let main=select(.30,1.,kn==0.);let rr=length(c-u.wb.xyz);let n0=c.xy+c.z*vec2f(.9,.6);
  let cur=smoothstep(.60,.88,nz(n0*vec2f(.0065,.0105)+vec2f(u.t*.13,sin(u.t*.11)*1.5))*.72+nz(n0*vec2f(.017,.029)-vec2f(u.t*.2,u.t*.06))*.36);
  var en=(fl.w*.92+shell(c)*.85+cur*(.28+.30*exp(-rr*.005))*main+exp(-max(rr-u.wb.w,0.)*.042)*.32)*smoothstep(3.,40.,wall);
  for(var i=0;i<4;i++){let j=u.J[i];if(j.w>0.){en+=j.w*exp(-j.z*2.2)*exp(-abs(length(c-u.JW[i].xyz)-j.z*620.)*.030)*.24*select(.35,1.,kn==0.)*mix(1.,.55,smoothstep(0.,.3,1.-u.fwd.z));}} // a hit starts at the wall itself, with its sound
  en=.95*(1.-exp(-en*1.15))*smoothstep(3.,14.,wall)*smoothstep(1.,14.,gl);let m1=min(en,1.);if(en<.05){return vec4f(0.);}
  let ve=vec2f(dot(fl.xyz,u.right),dot(fl.xyz,u.up));let di=normalize(vec2f(1.,-.30)*150.+ve*select(-1.,1.,ve.x>=-150.));let al=abs(dot(qq,di));let ac=abs(dot(qq,vec2f(-di.y,di.x)));let tk=mix(.45,2.45,m1);let lg=mix(1.,4.7,m1);
  let ms=smoothstep(lg+.4,lg-.4,al)*smoothstep(tk+.5,tk-.35,ac)*smoothstep(.05,.13,en);return vec4f(ms*(.15+.46*min(en,1.05)),ms,smoothstep(.70,.28,en),clamp(fl.w*1.6+shell(c)*1.4,0.,1.));} // w: how much of its light the marble brought
// the hologram: seven thin sheets of the same figures, one behind the other, so that they have a side when they turn
fn holo(rd:vec3f,py:f32)->f32{if(u.O.w<=.001){return 0.;}let n=cross(u.OR.xyz,u.OU.xyz);let dn=dot(rd,n);if(abs(dn)<1e-3){return 0.;}var I=0.;let row=floor(py/3.);let bad=step(.93-.5*exp(-u.OU.w*7.)-.6*(1.-min(u.O.w,1.)),hs(vec2f(row*.13,floor(u.OU.w*24.))));let slip=(hs(vec2f(row,floor(u.OU.w*24.)+3.))-.5)*bad*26.;
 for(var l=0;l<7;l++){let c=u.O.xyz+n*(f32(l)-3.)*3.1;let t=dot(c-u.eye,n)/dn;let x=u.eye+rd*t-c;let q=vec2f(dot(x,u.OR.xyz)+slip,dot(x,u.OU.xyz)/max(u.O.w,.03))/u.OR.w;let v=.5+q/u.ZD.yz;if(any(v<vec2f(0.))||any(v>vec2f(1.))){continue;}
  let g=textureSampleLevel(K,smp,v,0.).b;let near=select(f32(l),6.-f32(l),dn<0.);I=max(I*.98,g*select(.20+.03*(6.-near),.92,near<.5));I+=g*.035;}
 let beat=.86+.14*sin(u.OU.w*61.);return I*beat*mix(1.,.52,step(.5,fract(py/4.-u.OU.w*5.)))*min(1.,u.O.w*1.4);}
@fragment fn fs(o:V)->@location(0) vec4f{let p=o.v*u.S;let S=u.S;let B=u.B;let R=u.wb.w;let rd=dir(p);let tu=smoothstep(0.,.05,1.-u.fwd.z);
 // where the line meets the box: the front glass, or a side when the box is turned
 var sd=1e3;var te=1e9;var en=vec3f(0.);var sn=vec2f(0.);let fro=rd.z>1.;if(fro){te=-u.eye.z/rd.z;en=u.eye+rd*te;sd=sdb(en.xy);}let face=sd<0.;var inn=face;var bk0=-1.; // bk0: seen through the back, and how far from its edge
 if(!face&&tu>0.){var s=side(u.eye.xy,rd.xy,rest(),-1.);if(s.x<1e8){if(u.pad>.5){let a=side(u.eye.xy,rd.xy,wl(u.eye.xy+rd.xy*s.x),-1.);if(a.x<1e8){s=a;}}let x=u.eye+rd*s.x;if(x.z>0.&&x.z<u.ZD.x){inn=true;te=s.x;en=x;sn=s.yz;}}
  if(!inn&&rd.z<-1.){let t=(u.ZD.x-u.eye.z)/rd.z;let x=u.eye+rd*t;let k=-sdb(x.xy);if(k>0.){inn=true;te=t;en=x;bk0=k;}}}
 let mb=on(u.wb.xyz);let rs=R*mb.z;let pm=p-mb.xy;let d=length(pm); // distance from the marble's middle, in points on the screen
 // the hoop, walked along the line of sight before the jelly is laid over it: th how far, ho how much of this dot it covers, hI its light, hG its glow
 var th=1e9;var ho=0.;var hI=0.;var hG=0.;if(u.HF.w>.02){let rn=normalize(rd);let k0=length(rd);let mid=(u.HC.xyz+u.HF.xyz)*.5;let br=max(length(u.HC.xyz-mid),length(u.HF.xyz-mid))+u.HC.w+u.HA.w+30.;let oc=mid-u.eye;let tc=dot(oc,rn);let mm=dot(oc,oc)-tc*tc;
  if(mm<br*br){let hw=sqrt(br*br-mm);var s=max(tc-hw,1.);var dm=1e3;var sm=s;for(var i=0;i<34;i++){let q=hoo(u.eye+rn*s);if(q<dm){dm=q;sm=s;}if(q<.25||s>tc+hw){break;}s+=max(q*.92,.4);}
   let px=max(sm/k0,.2);ho=1.-smoothstep(-.2,1.1,dm/px);hG=exp(-max(dm,0.)/px*.075)*(.07+.55*u.HT.w);
   if(ho>.01){th=sm/k0;let x=u.eye+rn*sm;let e=vec2f(.6,0.);let n=normalize(vec3f(hoo(x+e.xyy)-hoo(x-e.xyy),hoo(x+e.yxy)-hoo(x-e.yxy),hoo(x+e.yyx)-hoo(x-e.yyx))+1e-5);let v3=vec3f(dot(n,u.right),dot(n,u.up),dot(n,u.fwd));let ed=1.-abs(v3.z);let lm=u.wb.xyz-x;let ll=length(lm);
    hI=.10+.62*ed*ed+pow(max(dot(v3,normalize(vec3f(-.45,-.75,-.55))),0.),10.)*.95+.16*max(-v3.y,0.)+max(dot(n,lm/ll),0.)*.9*exp(-max(ll-u.wb.w,0.)*.012)+u.HT.w*.75;}}}
 var I=0.;var C=.3;var T=.85*exp(-max(d-rs,0.)/(rs*1.1));var veil=0.;var G=0.;
 // the marble: always a perfect circle on the screen (true perspective would stretch it into an egg away from the middle), squashed along the last hit
 let ax=scr(vec2f(cos(u.Q.x),sin(u.Q.x)));let al=length(ax);let an=ax/max(al,1e-3);let qs=u.Q.y*al;let ql=vec2f(dot(pm,an)/(1.+qs),dot(pm,vec2f(-an.y,an.x))/(1.-qs*.6))/rs;let q=an*ql.x+vec2f(-an.y,an.x)*ql.y;
 let r2=dot(q,q);var tm=1e9;if(r2<1.&&mb.z<u.focal/41.){tm=1./mb.z-R*sqrt(1.-r2)/u.focal;}
 let dn=normalize(rd);if(inn){let e=select(en.z,-sd,face);let calmly=smoothstep(0.,26.,e);let zm=clamp(u.wb.z,20.,u.ZD.x-30.);
  // the gel bends what is behind it: ripples from hits, drag behind the marble
  let q0=lies(u.eye+rd*(dot(vec3f(u.wb.xy,zm)-u.eye,u.fwd)/u.focal));var w=vec2f(0.);
  for(var i=0;i<4;i++){let j=u.J[i];if(j.w>0.){let q=q0-j.xy;let l=length(q)+.01;let f=l-j.z*820.;w+=q/l*sin(f*.075)*exp(-abs(f)*.016)*j.w*exp(-j.z*2.6)*12.*calmly;}} // above 13 the picture would fold
  let qb=q0-B.xy;w-=u.V*min(1.,1900./max(length(u.V),1.))*.030*exp(-dot(qb,qb)/(B.z*B.z*4.5))*calmly;
  var nn=vec2f(0.);if(face&&e<60.){nn=nrm(en.xy);}let p1=p+scr(w)*mix(1.,.45,tu);
  if(r2>.9||tm>=1e8){let z=tank(u.eye,normalize(dir(p1-scr(nn)*exp(-e*.075)*9.)),1.25,tu);I=z.x;C=z.y;} // the thick rim bends the room behind, gently; the gel itself is not bent
  // the jelly: planes facing the viewer, a quarter of the box apart. One rides at the marble's depth and takes the others with it; they fade in and out at both ends. More planes when turned, but a line meets about four at most
  var put=ho<=.01;
  if(VOL){let r1=dir(p1);let ext=u.ZD.x*.5*abs(u.fwd.z)+(S.x*.5-M)*abs(u.fwd.x)+(S.y*.5-M)*abs(u.fwd.y);let lo=u.ZD.x*.5-ext;let gp=max(u.ZD.x*.25,ext*2./6.);let sm=clamp(vz(u.wb.xyz),lo+ext*.16,lo+ext*1.76);let j0=i32(ceil((lo-sm)/gp));let d0=dot(vec3f(S*.5,u.ZD.x*.5)-u.eye,u.fwd)-u.ZD.x*.5;let km=(d0+sm)/u.focal;
   for(var j=i32(floor((lo+2.*ext-sm)/gp));j>=j0;j--){let s=sm+f32(j)*gp;let k=(d0+s)/u.focal;let X=u.eye+r1*k;if(X.z<0.||X.z>u.ZD.x||(k>tm&&r2<.85)||sdw(X.xy,rest())>18.){continue;}
    if(!put&&k<th){put=true;I=mix(I,max(I*.75,hI),ho);C=mix(C,.02,ho);T*=1.-ho*.75;}
    let z=jel3((p1-S*.5)*k/km,X,km,f32(j));let q=smoothstep(0.,40.,s-lo)*smoothstep(0.,30.,lo+2.*ext-s)*min(exp(-max(s,-60.)*.0026*(380./max(u.ZD.x,380.)))*1.3,1.1)*smoothstep(1.,14.,e+20.*tu);
    let c=z.y*min(q,1.);let v=z.x*q;I=max(I*(1.-c*.8),v);C=mix(C,z.z,c);T=max(T,z.w*c);if(k<tm){veil=max(veil,v);}}
  }else{
  // flat: strokes at three depths, the bright one at the marble's own. Unturned all three fall on each other, so one is enough
  let r1=dir(p1);let gl=smoothstep(.12,.45,r1.z/length(r1));
  for(var i=select(0,2,tu>0.);i>=0;i--){var zz=10.;var wt=mix(1.,.28,tu);if(i==1){zz=zm;wt=1.;}if(i==2){zz=205.;}let t1=(zz-u.eye.z)/r1.z;let X=u.eye+r1*t1;let sw=-sdb(X.xy);if(sw<=0.){continue;}
   let k=jel(lies(X),zz);let c=k.y*wt*gl*smoothstep(1.,16.,sw)*smoothstep(1.,14.,e+20.*tu);let v=k.x*wt*gl*smoothstep(1.,16.,sw)*smoothstep(1.,14.,e+20.*tu);I=max(I*(1.-c*.7),v);C=mix(C,k.z,c);if(t1<tm||tu<=0.){veil=max(veil,v);}}}
  if(!put){I=mix(I,max(I*.75,hI),ho);C=mix(C,.02,ho);T*=1.-ho*.75;}I+=hG;
  I+=exp(-max(d-rs,0.)*.055)*.17;
  if(face){let lit=.45+.55*dot(scr(nn),normalize(vec2f(-.45,-.85)));
   G=exp(-e*.9)*smoothstep(-.3,.5,e)*(.44+.58*lit)+exp(-pow((e-7.)*.5,2.))*(.04+.22*pow(max(lit,0.),2.))+exp(-e*.09)*(.035+.07*max(lit,0.))+exp(-e*.12)*exp(-max(d-rs*1.1,0.)*.03)*.45;G*=1.-.90*tu;
  }else if(bk0>0.){G=exp(-bk0*.35)*.09;
  }else{let fb=1.-smoothstep(-.35,.35,u.fwd.z);G=exp(-en.z*mix(.12,.35,fb))*mix(.015,.09,fb)+exp(-(u.ZD.x-en.z)*.35)*.09+pow(1.-abs(dot(dn.xy,sn)),4.)*.02;} // a side seen from outside: clear glass, only its edges
  for(var i=0;i<4;i++){let g=u.GS[i];if(g.z>0.){let f=length(p-g.xy);I+=exp(-abs(f-g.z)*.9)*.95+exp(-abs(f-g.z-9.)*.9)*.25+exp(-f*.06)*.16;}}
 }
 if(!face){G+=exp(-max(sd,0.)*.4)*.12*(1.-.9*tu);}
 if(tm<te){I+=G;G=0.;}
 {let far=exp(-max(d-rs,0.)*.012);let k=mix(u.fl,1.,max(.55*far,clamp(shell(u.eye+rd/mb.z),0.,1.)));I*=k;G*=k;} // fl: how much light the room has; between hoops it dims, the marble and the wave keep theirs
 if(tm<1e8){let cs=sqrt(1.-r2);let n=u.right*q.x+u.up*q.y-u.fwd*cs;let rf=refract(u.fwd,n,.72);let ex=n-2.*dot(rf,n)*rf;let no=normalize(ex);var bk=refract(rf,-no,1.38);if(dot(bk,bk)<.01){bk=reflect(rf,-no);}
  let bg=tank(u.wb.xyz+ex*R,bk,1.7,tu);let nv=vec3f(q,-cs);let key=normalize(vec3f(-.5,-.72,-.62));let lam=max(dot(nv,key),0.);let rm=pow(1.-cs,2.6);let dz=clamp(vz(u.wb.xyz),-u.ZD.x*.6,u.ZD.x)/u.ZD.x; // the lamp stays with the viewer, the room turns
  var E=bg.x*.55*(1.-rm)+.05+lam*lam*.42+exp(-r2*5.5)*.13+rm*(.18+.50*max(dot(normalize(q+.001),vec2f(-.5,-.8)),0.))+smoothstep(.985,.996,dot(nv,normalize(vec3f(-.40,-.54,-.74))))*1.1;
  E=(E+max(u.HT.w-.5,0.)*.35)*(1.-.45*dz);let A=smoothstep(1.,.95,sqrt(r2))*(1.-ho*step(th,tm));I=mix(I,max(E,veil*max(dz,0.)*.9),A);C=mix(C,clamp(.25+rm*.5+bg.y*.2,0.,1.),A);T=mix(T,1.,A);}
 // the power ring round the marble: X.w its radius (90-input.js), and the wider it opens the finer and quieter it is, so the light stays the same; it fills clockwise from the top, and burns when it is full
 if(u.X.z>0.){let full=step(.999,u.X.z);let wide=min(1.,(rs+9.)/u.X.w);let rr=u.X.w+full*sin(u.t*26.)*1.2;let band=1.-smoothstep(1.9*wide,3.1*wide,abs(d-rr));let an=fract(atan2(pm.x,-pm.y)/6.28318+1.);let on=1.-smoothstep(u.X.z-.004,u.X.z+.004,an);
  let tick=step(.10,abs(fract(an*8.+.5)-.5)*2.);let m=band*wide*(.13+on*(.55+.35*u.X.z+.5*full))*mix(.35,1.,tick);let halo=exp(-abs(d-rr)*.16)*on*wide*wide*wide*(.10+.22*full);I=max(I*(1.-band*.7),m)+halo;T=max(T,max(band,min(halo*3.,1.)));C=mix(C,mix(.35,0.,u.X.z),band);}
 let hol=holo(rd,p.y);I=I*(1.-.6*min(hol,1.))+hol;T=max(T,min(hol*2.,1.));C=mix(C,.12,min(hol*2.,1.));
 return vec4f(max(I+G,0.),clamp(C,0.,1.),clamp(T,0.,1.),1.);}`,
grade:WG_QUAD+`@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var X:texture_2d<f32>;@group(0) @binding(3) var Pv:texture_2d<f32>;
fn b2(p:vec2f)->f32{let a=floor(p);return fract(a.x*.5+a.y*a.y*.75);}fn b8(a:vec2f)->f32{return (b2(.25*a)*.25+b2(.5*a))*.25+b2(a);}
@fragment fn fs(o:V)->@location(0) vec4f{let s=textureSampleLevel(X,smp,o.v,0.);let I=pow(s.r,1.12);let L=6.;var i=max(0.,floor(I*L+b8(o.v*u.Z)*.99)/L);i=mix(i,I,.22);let h=mix(mix(u.A,u.C,s.g*.8),mix(u.MA.rgb,u.MC.rgb,s.g*.8),s.b);
 var c=mix(h,vec3f(1.),clamp((i-.62)/.5,0.,1.));if(i<.62){c=h*(i/.62);}let old=textureSampleLevel(Pv,smp,o.v,0.).rgb;return vec4f(max(c,old*u.dk*mix(vec3f(1.),mix(u.A,u.MA.rgb,s.b)*1.1,.42)-.008),1.);}`,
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
 let dead=false;dev.lost.then(i=>{dead=true;const again=n=>startGPU().then(g=>gpu=g).catch(()=>{n?setTimeout(again,1000,n-1):$('fail').hidden=false});if(i.reason!=='destroyed')again(5)});dev.onuncapturederror=e=>console.error(e.error.message);
 const mod={};for(const k in WG)mod[k]=dev.createShaderModule({code:WG_HEAD+WG[k],label:k});
 const comp=k=>dev.createComputePipelineAsync({layout:'auto',label:k,compute:{module:mod[k],entryPoint:'main'}}),rend=(k,f,o={})=>dev.createRenderPipelineAsync({layout:'auto',label:k,vertex:{module:mod[k],entryPoint:'vs'},fragment:{module:mod[k],entryPoint:'fs',constants:o.c,targets:[{format:f,blend:o.b}]},primitive:{topology:o.p||'triangle-list'}});
 const add={color:{srcFactor:'one',dstFactor:'one'},alpha:{srcFactor:'one',dstFactor:'one'}};
 const [advect,diverge,press,project,motes,dots,scene,grade,blurX,blurY,tube]=await Promise.all([comp('advect'),comp('diverge'),comp('press'),comp('project'),comp('motes'),rend('dots',F16,{b:add,p:'triangle-strip'}),rend('scene',F16),rend('grade',F16),rend('blur',F16,{c:{dx:1.1,dy:0}}),rend('blur',F16,{c:{dx:0,dy:1.1}}),rend('tube',fmt)]);
 const ctx=c.getContext('webgpu');if(!ctx)throw Error('no canvas');ctx.configure({device:dev,format:fmt,alphaMode:'opaque'});
 const smp=dev.createSampler({magFilter:'linear',minFilter:'linear'}),near=dev.createSampler(),rep=dev.createSampler({magFilter:'linear',minFilter:'linear',addressModeU:'repeat',addressModeV:'repeat'}),ua=new Float32Array(120*4),ub=dev.createBuffer({size:ua.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),NP=20000+4096,pb=dev.createBuffer({size:NP*48,usage:GPUBufferUsage.STORAGE});
 // 256 x 256 random heights, whole numbers of 1/1024 so that half floats hold them exactly
 const nt=dev.createTexture({size:[256,256],format:'r16float',usage:TU.TEXTURE_BINDING|TU.COPY_DST}),half=x=>{if(!x)return 0;const e=Math.floor(Math.log2(x));return(e+15<<10)|Math.round((x/2**e-1)*1024)};dev.queue.writeTexture({texture:nt},Uint16Array.from({length:65536},()=>half(Math.floor(Math.random()*1024)/1024)),{bytesPerRow:512},[256,256]);const NZ=nt.createView();
 // the jelly itself: the volume of 65-fluid3d.js. window.__flat=1 brings back the flat one of release 1.0, for looking at the two side by side; its two programs are only built when asked for
 let f3=null;try{f3=makeFluid3D(dev)}catch(e){console.info('flat jelly:',e.message)}
 const none=dev.createTexture({size:[1,1,1],dimension:'3d',format:F16,usage:TU.TEXTURE_BINDING}).createView();let J3=f3?f3.vol.createView():none,old=null;
 const flatOnes=()=>old||(old={motes:dev.createComputePipeline({layout:'auto',label:'motes',compute:{module:mod.motes,entryPoint:'main',constants:{VOL:0}}}),scene:dev.createRenderPipeline({layout:'auto',label:'scene',vertex:{module:mod.scene,entryPoint:'vs'},fragment:{module:mod.scene,entryPoint:'fs',constants:{VOL:0},targets:[{format:F16}]},primitive:{topology:'triangle-list'}})});
 let tx={},groups=new Map(),key='',flip=0,fl=0,spark=0;
 const T=(w,h,f,use)=>{const t=dev.createTexture({size:[Math.max(1,w),Math.max(1,h)],format:f,usage:use});return{t,v:t.createView(),w,h}};
 function alloc(){const k=[lw,lh,hw,hh,sscale].join();if(k===key)return;const same=key.split(',').slice(0,4).join()===k.split(',').slice(0,4).join();key=k;groups.clear();const R0=TU.TEXTURE_BINDING|TU.RENDER_ATTACHMENT,C0=TU.TEXTURE_BINDING|TU.STORAGE_BINDING;
  const mk=(n,...a)=>{if(tx[n])tx[n].t.destroy();tx[n]=T(...a)};mk('a',Math.ceil(lw*sscale),Math.ceil(lh*sscale),F16,R0);if(same)return;mk('g0',lw,lh,F16,R0);mk('g1',lw,lh,F16,R0);const a=Math.ceil(lw/2),b0=Math.ceil(lh/2),d=Math.ceil(lw/8),e=Math.ceil(lh/8);mk('b1',a,b0,F16,R0);mk('b2',a,b0,F16,R0);mk('c1',d,e,F16,R0);mk('c2',d,e,F16,R0);mk('k',hw,hh,'rgba8unorm',R0|TU.COPY_DST);
  const m=Math.min(1,256/Math.max(W,H)*1.6),fw=Math.round(W*.36*Math.max(m,.2)/8)*8||8,fh=Math.round(H*.36*Math.max(m,.2)/8)*8||8;for(const n of['f0','f1','p0','p1'])mk(n,fw,fh,F16,C0)}
 const bind=(p,id,r)=>{let g=groups.get(id);if(!g)groups.set(id,g=dev.createBindGroup({layout:p.getBindGroupLayout(0),entries:r.map(([b,x])=>({binding:b,resource:x}))}));return g};
 const U0=[0,{buffer:ub}];
 let inked=false,busy=0,owed=0,held0=0,inkAt=0,inkDue=0; // never queue frames faster than the chip can draw them
 return{dev,hits:[],draw(dt,real=dt){if(dead||!W)return;owed+=dt;held0+=real;this.busy=busy;if(busy>2)return;stats.drawn++;dt=owed;owed=0;real=held0;held0=0;alloc();if(f3){f3.real=dt;if(f3.fit(W-2*M,H-2*M,BACK)){J3=f3.vol.createView();groups.clear()}}const hits=this.hits.splice(0,4);this.hits.length=0;dt=Math.min(dt,.034);
  const[a,x,y,z]=q,m_=lie(),vw=viewNow(),mz=dt3([b.x-vw.eye[0],b.y-vw.eye[1],b.z-vw.eye[2]],vw.fwd)/vw.focal;
  // a finger on the glass, carried to the plane through the marble that faces the viewer, then into the jelly field. Unturned: itself
  const into=(sx,sy)=>{const p=[0,1,2].map(i=>vw.eye[i]+(vw.fwd[i]*vw.focal+vw.right[i]*(sx-W/2)+vw.up[i]*(sy-H/2))*mz),s=EYE/Math.max(EYE+p[2],100);return[W/2+(p[0]-W/2)*s,H/2+(p[1]-H/2)*s]};
  ua.fill(0);ua.set([W,H,t%900,dt, m_.x,m_.y,m_.r,dim, b.a,b.s,b.vx,b.vy, 1-2*(y*y+z*z),2*(x*y-a*z),2*(x*z+a*y),0, 2*(x*y+a*z),1-2*(x*x+z*z),2*(y*z-a*x),0, 2*(x*z-a*y),2*(y*z+a*x),1-2*(x*x+y*y),0, ...colA,glitch, ...colB,seed, lw,lh,cell,window.__clean?0:Math.exp(-real*20), holder===null?0:1,calm?1:0,hits.length,wall.some(w=>w.d.some(x=>Math.abs(x)>.12))?1:0]);
  let i=0;for(const[id,f]of fing)if(i<4){const g=into(f.tx,f.ty),o=into(f.tx-f.vx/60,f.ty-f.vy/60);ua.set([...g,id!==holder?F:0,0],40+i*4);ua.set([(g[0]-o[0])*60,(g[1]-o[1])*60,F,1],56+i*4);ua.set([f.tx,f.ty,id!==holder?F:0,0],396+i*4);i++}
  rip.forEach((o,j)=>{if(o.a<1.6){ua.set([o.x,o.y,o.a,o.f],72+j*4);ua.set([o.wx,o.wy,o.wz,0],412+j*4)}});hits.forEach((h,j)=>{ua.set([h.x,h.y,h.f,h.n,h.nx,h.ny,spark,h.w?1:.35],88+j*8);spark=(spark+h.n)%4096});for(let n=0;n<N;n++)for(let k=0;k<4;k++)ua[120+n*4+k]=wall[k].d[n];
  ua.set([...vw.eye,vw.focal,...vw.right,0,...vw.up,0,...vw.fwd,0,b.x,b.y,b.z,R],376);ua.set([...marA,0,...marB,0],428);
  ua[476]=game?Math.min(1,.35+(holder!==null?.65:0)+Math.hypot(b.vx,b.vy,b.vz)/900):0;ua[477]=hoop&&!hoop.won?Math.min(1,hoop.grow):0;ua[478]=holder!==null&&b.power>0?b.power:0;ua[479]=ringAt();ua[460]=BACK;ua[461]=hw;ua[462]=hh;{const o=hologram();if(o){ua.set([...o.at,o.open,...o.right,o.cell/HOLO.z,...o.up,o.a],464)}ua[463]=scoreOn>.02?1:0}
  // the hoop. 436: centre, ring; 440: axis, tube; 444: arm from, shown; 448: arm to, light. The wave of a pop. 452: centre, age; 456: axis, strength; 431: its ring; 435: bits of glass to throw now
  if(hoop){const g=clamp(hoop.grow,0,1.15),sh=hoop.won&&!calm?Math.max(0,1-SCORE.age/.14)*3.2:0,j=[0,1,2].map(()=>(Math.random()-.5)*2*sh);ua.set([...hoop.c.map((x,i)=>x+j[i]),hoop.Q*(.25+.75*g),...hoop.axis,hoop.T*Math.min(1,g*1.4),...hoop.from,g,...hoop.to.map((x,i)=>x+j[i]),hoop.hit*.7+(hoop.lit||0)*.34+(hoop.won?.5+SCORE.age*5:Math.max(0,1-WAVE.age*2.4)*.6)],436)}
  if(WAVE.age<1.8){ua.set([...WAVE.at,Math.max(WAVE.age,.0001),...WAVE.axis,WAVE.amp],452);ua[431]=WAVE.Q;ua[435]=WAVE.shards;WAVE.shards=0}
  const go=Math.hypot(b.vx,b.vy,b.vz);inkDue=go>140?inkDue+Math.min(go*4,7000)*clamp((go-140)/300,0,1)*(calm?.4:1)*dt:0;const drops=Math.floor(inkDue);inkDue-=drops;ua[383]=inkAt;ua[387]=drops;ua[391]=b.vz;inkAt=(inkAt+drops)%INK;
  dev.queue.writeBuffer(ub,0,ua);if(hintOn>.02||scoreOn>.02||inked){dev.queue.copyExternalImageToTexture({source:hc},{texture:tx.k.t},[hw,hh]);inked=hintOn>.02||scoreOn>.02} // copying is slow on phones: only while there is lettering, and once more to clear it
  
  const vol=f3&&!window.__flat,en=dev.createCommandEncoder();
  const both=window.__both;if(f3&&(vol||both)){const w=(sx,sy)=>[0,1,2].map(i=>vw.eye[i]+(vw.fwd[i]*vw.focal+vw.right[i]*(sx-W/2)+vw.up[i]*(sy-H/2))*mz),fingers=[];
   for(const f of fing.values()){const p=w(f.tx,f.ty),v=[0,1,2].map(i=>(vw.right[i]*f.vx+vw.up[i]*f.vy)*mz*.7);fingers.push({x:p[0],y:p[1],z:p[2],vx:v[0],vy:v[1],vz:v[2],r:F})}
   f3.step(en,{dt,box:[M,M,W-M,H-M,BACK],marble:{x:b.x,y:b.y,z:b.z,vx:b.vx,vy:b.vy,vz:b.vz,r:R},fingers,hits:hits.map(h=>({x:h.wx,y:h.wy,z:h.wz,nx:h.rx,ny:h.ry,nz:h.nz,f:h.f*(h.w?1:.35)}))})}
  const cp=en.beginComputePass(),run=(p,id,r,w,h=1)=>{if((window.__skip||[]).includes(p.label))return;cp.setPipeline(p);cp.setBindGroup(0,bind(p,id,r));cp.dispatchWorkgroups(w,h)},gx=Math.ceil(tx.f0.w/8),gy=Math.ceil(tx.f0.h/8);
  const A='f'+fl,B0='f'+(fl^1);if(!vol||both){run(advect,'ad'+fl,[U0,[1,smp],[2,tx[A].v],[3,tx[B0].v]],gx,gy);run(diverge,'di'+fl,[U0,[2,tx[B0].v],[3,tx.p0.v]],gx,gy);
  for(let n=0;n<18;n++)run(press,'pr'+(n&1),[U0,[2,tx['p'+(n&1)].v],[3,tx['p'+(n&1^1)].v]],gx,gy);run(project,'pj'+fl,[U0,[2,tx[B0].v],[3,tx[A].v],[4,tx.p0.v]],gx,gy);}
  const P2=vol?{motes,scene}:flatOnes(),kind=vol?'v':'f';run(P2.motes,'mo'+kind,[U0,[1,smp],[2,tx[A].v],[3,{buffer:pb}],[4,J3]],Math.ceil(NP/64));cp.end();
  const pass=(view,load,fn)=>{const r=en.beginRenderPass({colorAttachments:[{view,loadOp:load,storeOp:'store',clearValue:[0,0,0,1]}]});fn(r);r.end()},tri=(r,p,id,e)=>{if((window.__skip||[]).includes(p.label))return;r.setPipeline(p);r.setBindGroup(0,bind(p,id,e));r.draw(3)};
  pass(tx.a.v,'clear',r=>{tri(r,P2.scene,'sc'+kind,[U0,[1,smp],[2,tx.k.v],[3,tx[A].v],[4,J3],[5,NZ],[6,rep]]);if((window.__skip||[]).includes('dots'))return;r.setPipeline(dots);r.setBindGroup(0,bind(dots,'do',[U0,[1,{buffer:pb}]]));r.draw(4,NP)});
  flip^=1;const G='g'+flip,O='g'+(flip^1);pass(tx[G].v,'clear',r=>tri(r,grade,'gr'+flip,[U0,[1,smp],[2,tx.a.v],[3,tx[O].v]]));
  const bl=(o,s,p,id)=>pass(tx[o].v,'clear',r=>tri(r,p,id,[U0,[1,smp],[2,tx[s].v]]));bl('b1',G,blurX,'b1'+flip);bl('b2','b1',blurY,'b2');bl('c1','b2',blurX,'c1');bl('c2','c1',blurY,'c2');
  pass(ctx.getCurrentTexture().createView(),'clear',r=>tri(r,tube,'tu'+flip,[U0,[1,smp],[2,tx[G].v],[3,tx.b2.v],[4,tx.c2.v],[5,tx.k.v],[6,near]]));
  // test hook: read a finished frame back from the graphics chip
  let shot=null;if(window.__cap){const w=c.width,h=c.height,row=Math.ceil(w*4/256)*256,o=dev.createTexture({size:[w,h],format:fmt,usage:TU.RENDER_ATTACHMENT|TU.COPY_SRC});pass(o.createView(),'clear',r=>tri(r,tube,'tu'+flip,[]));shot={f:window.__cap,w,h,row,b:dev.createBuffer({size:row*h,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})};en.copyTextureToBuffer({texture:o},{buffer:shot.b,bytesPerRow:row},[w,h]);window.__cap=null}
  dev.queue.submit([en.finish()]);busy++;dev.queue.onSubmittedWorkDone().then(()=>busy--,()=>busy--);if(shot)shot.b.mapAsync(GPUMapMode.READ).then(()=>shot.f({w:shot.w,h:shot.h,row:shot.row,bgra:fmt[0]==='b',d:new Uint8Array(shot.b.getMappedRange()).slice()}))}}}
