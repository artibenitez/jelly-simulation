// ---------- WebGPU: a real fluid, thousands of motes and the picture, all on the graphics chip
// ink: specks that the moving marble gathers on its front and sheds at both sides, as two thin lines in the room. The rest of the 20000 are dust
const INK=8000;
const WG_HEAD=`struct U{S:vec2f,t:f32,dt:f32,B:vec3f,fl:f32,Q:vec2f,V:vec2f,padO:array<vec4f,3>,A:vec3f,gz:f32,C:vec3f,sd:f32,Z:vec2f,ce:f32,dk:f32,held:f32,calm:f32,nh:f32,pad:f32,G:array<vec4f,4>,GV:array<vec4f,4>,J:array<vec4f,4>,H:array<vec4f,8>,D:array<vec4f,64>,LN:vec4f,SP:vec3f,padA:f32,RO:vec3f,padB:f32,TX:vec3f,padC:f32,wb:vec4f,GS:array<vec4f,4>,JW:array<vec4f,4>,MA:vec4f,MC:vec4f,HC:vec4f,HA:vec4f,HF:vec4f,HT:vec4f,WV:vec4f,WA:vec4f,ZD:vec4f,O:vec4f,OR:vec4f,OU:vec4f,X:vec4f,TR:array<vec4f,14>,IM:vec4f,FX:vec4f,PD:array<vec4f,18>,RG:array<vec4f,6>}; // TR: the way the marble came, newest first (on the screen, how wide there, how hot and how stirred). IM: the last blow on the back wall: where, how old, how hard. FX: the kick of a throw; how close the ring is to full; the countdown: its figure and how solid, and how deep it hangs
@group(0) @binding(0) var<uniform> u:U;const M=${M}.;const SF=${SURF}.;const CAM=${EYE}.;const INK=${INK}u;
fn ey()->vec3f{return vec3f(u.S*.5,-CAM);} // the eye: straight in front of the window, always
fn hs(p:vec2f)->f32{return fract(sin(dot(p,vec2f(41.3,289.1)))*43758.5);}
fn ns(p:vec2f)->f32{let i=floor(p);var f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2f(1,0)),f.x),mix(hs(i+vec2f(0,1)),hs(i+vec2f(1,1)),f.x),f.y);}
// the wall: one outline for picture, specks and flow. wl = left, right, top, bottom where the wall stands beside p, bulges included, smooth between the 64 samples
fn bul(a:f32)->vec4f{let x=clamp(a,0.,1.)*63.;let i=i32(floor(x));let f=fract(x);let a0=u.D[max(i-1,0)];let a1=u.D[i];let a2=u.D[min(i+1,63)];let a3=u.D[min(i+2,63)];return a1+.5*f*(a2-a0+f*(2.*a0-5.*a1+4.*a2-a3+f*(3.*(a1-a2)+a3-a0)));}
fn rest()->vec4f{return vec4f(M,u.S.x-M,M,u.S.y-M);}
fn wl(p:vec2f)->vec4f{if(u.pad<.5){return rest();}let a=(p-M)/(u.S-2.*M);return rest()+vec4f(bul(a.y).xy,bul(a.x).zw)*vec4f(-1.,1.,-1.,1.);}
fn kr()->f32{return min(u.wb.w*.76,60.);}
fn sdw(p:vec2f,w:vec4f)->f32{let k=kr();let a=abs(p-vec2f(w.x+w.y,w.z+w.w)*.5)-vec2f(w.y-w.x,w.w-w.z)*.5+k;return length(max(a,vec2f(0.)))+min(max(a.x,a.y),0.)-k;}
fn sdb(p:vec2f)->f32{return sdw(p,wl(p));} // below zero inside
fn lies(x:vec3f)->vec2f{return u.S*.5+(x.xy-u.S*.5)*CAM/max(CAM+x.z,100.);} // where a point of the room lies in the fluid field
fn on(x:vec3f)->vec3f{let k=CAM/max(CAM+x.z,40.);return vec3f(u.S*.5+(x.xy-u.S*.5)*k,k);} // on the screen, and how large
fn nrm(p:vec2f)->vec2f{let e=vec2f(1.5,0.);return normalize(vec2f(sdb(p+e.xy)-sdb(p-e.xy),sdb(p+e.yx)-sdb(p-e.yx))+1e-5);}
// the hoop: a glass ring. Distance to it; and the shell of light a pop sends through the fluid
fn hoo(p:vec3f)->f32{let d=p-u.HC.xyz;let h=dot(d,u.HA.xyz);let r=length(vec2f(length(d-u.HA.xyz*h)-u.HC.w,h))-u.HA.w;return r;}
fn shell(x:vec3f)->f32{if(u.WA.w<=0.){return 0.;}let l=length(x-u.WV.xyz)-u.MA.w*.6;return u.WA.w*exp(-u.WV.w*3.2)*exp(-abs(l-u.WV.w*560.)*.028);}
const SKB=22.; // how far a slope of 1 in the skin shifts what lies behind it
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
shafts:WG_QUAD+`@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var LT:texture_2d<f32>;
fn sun(x:vec3f)->f32{let y=max(x.y-SF,0.);let q=vec2f(x.x-M-u.padO[2].x*y,x.z-u.padO[2].y*y)/vec2f(u.S.x-2.*M,u.ZD.x);let m=textureSampleLevel(LT,smp,q,0.);let k=y/u.S.y;return mix(mix(m.r,m.g,smoothstep(0.,.32,k)),m.b,smoothstep(.32,1.,k))*exp(-y*.0008)*smoothstep(0.,320.,u.padO[2].z-y*.85);} // how much sun a point of the room gets: straight up the sun's way to the surface, softer the deeper
// the light that the fluid throws to the eye on its way down: a few steps along the line of sight, each asks the map. Strongest towards the sun, and less and less with depth. It has no edges, so it is drawn small, a fifth as wide and as high as the picture, and laid over it
fn shafts(rd:vec2f)->f32{let K=u.padO[2].w;if(K<=0.){return 0.;}let n=u.LN.w;let h=u.S*.5-M;let end=min(1.+u.ZD.x/CAM,min(h.x/max(abs(rd.x)/CAM,1e-4),h.y/max(abs(rd.y)/CAM,1e-4))/CAM);if(end<=1.){return 0.;}
 var a=0.;var s0=1.;for(var i=1.;i<=n;i+=1.){let s1=1.+(end-1.)*pow(i/n,1.35);let s=mix(s0,s1,.5);let x=vec3f(u.S*.5+rd*s,(s-1.)*CAM);a+=max(sun(x)-.14,0.)*exp(-x.z*.0016)*(s1-s0)*CAM;s0=s1;}
 let v=normalize(vec3f(rd,CAM));let up=dot(v,-normalize(vec3f(u.padO[2].x,1.,u.padO[2].y)));let l=K*a*.00112*(.34+1.5*pow(clamp(up+.12,0.,1.),1.6));return l/(1.+.75*l);}
@fragment fn fs(o:V)->@location(0) vec4f{return vec4f(shafts(o.v*u.S-u.S*.5),0.,0.,1.);}`,
// the skin of the fluid: h how high it stands (points; a dent is below 0), g how fast. A thick sheet held at the frame: rings run through it slowly and lose themselves. G, GV: the fingers on it
// what the surface lets through, seen from above: across is x, down is the depth of the room. Open water between leaves that nobody sees, darkness under each pad, and the light gathered along its rim. r, g, b: the same, softer and softer, for places deeper and deeper down
light:WG_QUAD+`// w: how soft, in points
fn through(p:vec2f,c:f32,w:f32)->f32{let e=smoothstep(0.,14.+w*1.9,min(p.x-M,u.S.x-M-p.x)+w*.12)*smoothstep(-30.,40.,p.y)*smoothstep(0.,60.+w,u.ZD.x-p.y);var open=.05+.95*smoothstep(.46-.001*w,.63+.0015*w,c);var shade=1.;
 for(var i=0;i<i32(u.padO[1].w);i++){let a=u.PD[i*2];let d=p-a.xy;let l=length(d);let k=l-a.z;let o=max(k,0.);open+=.62*exp(-o*o/(w*w*1.6))*smoothstep(-w,w*.4,k)*min(1.,16./w+.35);
  if(k<w){let g=atan2(d.y,d.x)-a.w;let an=abs(atan2(sin(g),cos(g)));let slit=smoothstep(.16+w*.004,.10,an)*smoothstep(a.z*.12,a.z*.5,l)*max(1.-w*.018,0.);shade*=1.-.97*smoothstep(w,-w,k)*(1.-slit);}}
 open*=shade;for(var i=0;i<6;i++){let g=u.RG[i];if(g.w>0.){let k=(length(p-g.xy)-g.z*150.)/(w+4.);open+=g.w*1.3*exp(-k*k)*exp(-g.z*.9);}} // a ring on the surface gathers the light under it, and a bright hoop of it runs down with the shafts
 return min(open,1.4)*e;}
@fragment fn fs(o:V)->@location(0) vec4f{var p=vec2f(o.v.x*(u.S.x-2.*M)+M,o.v.y*u.ZD.x);let t=u.t;p+=vec2f(sin(p.y*.045+t*.7)+sin(p.x*.031-t*.53),cos(p.x*.052-t*.61)+sin(p.y*.027+t*.44))*3.2; // the slow swell bends the light, and the edges waver
 let c=ns(p*vec2f(.0140,.0078)+vec2f(t*.018,-t*.012))*.65+ns(p*vec2f(.021,.017)+vec2f(-t*.02,t*.016)+9.)*.35;
 return vec4f(vec3f(through(p,c,8.),through(p,c,18.),through(p,c,40.))*smoothstep(0.,300.,u.padO[2].z-length(p-vec2f(u.padO[0].w,u.padO[1].z))*.80),1.);}`,
skin:`@group(0) @binding(2) var src:texture_2d<f32>;@group(0) @binding(3) var dst:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec2i(textureDimensions(src));let i=vec2i(id.xy);if(any(i>=n)){return;}let a=vec2i(0);let z=n-1;let c=textureLoad(src,i,0).xy;let dt=u.padO[1].y;let dx=u.S.y/f32(n.y);
 let m=textureLoad(src,clamp(i+vec2i(1,0),a,z),0).xy+textureLoad(src,clamp(i-vec2i(1,0),a,z),0).xy+textureLoad(src,clamp(i+vec2i(0,1),a,z),0).xy+textureLoad(src,clamp(i-vec2i(0,1),a,z),0).xy-4.*c;
 var g=c.y+(m.x*(190.*190.)/(dx*dx)-c.x*40.)*dt+m.y*min(260.*dt/(dx*dx),.2);g*=exp(-dt*1.15);let p=(vec2f(i)+.5)/vec2f(n)*u.S;
 for(var k=0;k<4;k++){let v=u.GV[k];if(v.w<=0.){continue;}let b=-v.xy*u.dt;let r=p-u.G[k].xy;let s=clamp(dot(r,b)/max(dot(b,b),.01),0.,1.);let q=r-b*s;let e=exp(-dot(q,q)/1100.);let sp=length(v.xy); // it is pressed all along the way the finger went since the last picture
  g+=((-22.-min(sp,2600.)*.008-c.x)*420.*dt-g*min(22.*dt,1.))*e;}
 let edge=smoothstep(0.,16.,-sdw(p,rest()));g*=edge;textureStore(dst,i,vec4f(clamp((c.x+g*dt)*edge,-60.,60.),clamp(g,-900.,900.),0.,1.));}`,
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
 if(i<NM&&i>=NM-INK){let V=vec3f(u.V,u.padC);let sp=max(length(V),1.);let d=V/sp;let at=u.wb.xyz;let rr=u.wb.w*1.08;
  if(f32((i-(NM-INK)+INK-u32(u.padA))%INK)<u.padB){var s=cross(d,normalize(at-ey()));if(dot(s,s)<.03){s=vec3f(1.,0.,0.);}let x=hs(vec2f(f*.017,u.t+1.))*2.-1.;p.v=d*sqrt(1.-x*x)+normalize(s)*x;p.o=1.;p.r=vec2f(.35+1.5*pow(hs(vec2f(u.t,f*.023)),1.6),hs(vec2f(f*.0113,9.)));p.l=p.r.x;p.k=1.;}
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
dots:`struct P{p:vec3f,l:f32,v:vec3f,k:f32,r:vec2f,e:f32,o:f32};@group(0) @binding(1) var<storage,read> P0:array<P>;@group(0) @binding(2) var smp:sampler;@group(0) @binding(3) var SK:texture_2d<f32>;@group(0) @binding(4) var LT:texture_2d<f32>;
fn sun(x:vec3f)->f32{let y=max(x.y-SF,0.);let q=vec2f(x.x-M-u.padO[2].x*y,x.z-u.padO[2].y*y)/vec2f(u.S.x-2.*M,u.ZD.x);let m=textureSampleLevel(LT,smp,q,0.);let k=y/u.S.y;return mix(mix(m.r,m.g,smoothstep(0.,.32,k)),m.b,smoothstep(.32,1.,k))*exp(-y*.0008)*smoothstep(0.,320.,u.padO[2].z-y*.85);} // how much sun a point of the room gets: straight up the sun's way to the surface, softer the deeper
fn slope(p:vec2f)->vec2f{let e=vec2f(4.5,0.);return vec2f(textureSampleLevel(SK,smp,(p+e.xy)/u.S,0.).r-textureSampleLevel(SK,smp,(p-e.xy)/u.S,0.).r,textureSampleLevel(SK,smp,(p+e.yx)/u.S,0.).r-textureSampleLevel(SK,smp,(p-e.yx)/u.S,0.).r)/9.;}
struct V{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) b:vec2f};
@vertex fn vs(@builtin(vertex_index) n:u32,@builtin(instance_index) i:u32)->V{let p=P0[i];let NM=arrayLength(&P0)-4096u;let ink=i<NM&&i>=NM-INK;let mo=i<NM&&!ink;var o:V;let sp=length(p.v);let nr=exp(-max(length(p.p-u.wb.xyz)-u.wb.w,0.)*.012);
 if(!mo&&p.l<=0.){o.p=vec4f(2.,2.,0.,1.);return o;}let sc=on(p.p);let s=sc.z;var w=sc.xy;if(u.padO[1].x>0.){w+=slope(w)*SKB;}
 var br=0.;var z=1.05;var gt=0.;if(mo){let fade=smoothstep(0.,1.,p.l)*smoothstep(0.,1.,p.r.x-p.l);let tw=.5+.5*sin(u.t*(1.+p.r.y*3.)+p.r.y*60.);br=(.075+nr*.42*tw+min(sp*.0011,.30))*mix(.35,1.,p.k)*fade;if(p.r.y>.985){br=br*1.6+.24*tw*fade;gt=1.;z=4.5*clamp(s*1.25,.75,1.4);}}
 else if(ink){if(p.l>0.){br=mix(.30,.12,p.o)*smoothstep(0.,1.,p.l/max(p.r.x*.8,.01));z=1.1;if(p.r.y>.993){gt=1.;z=4.5;br*=1.6;}}}
 else{br=min(.6,max(p.l,0.)*1.3);if(p.r.y>.93){gt=1.;z=4.5*smoothstep(0.,.3,p.l)*clamp(s*1.25,.75,1.4)+1.;}}
 br*=p.e*1.2*exp(-max(p.p.z,-60.)*.0026*(380./max(u.ZD.x,380.))); // one law of depth for everything
 if(mo){br*=mix(1.,.85+2.3*sun(p.p),u.padO[2].w);} // dust lights up where it drifts through the sun
 let mb=on(u.wb.xyz);let over=1.-smoothstep(.97,1.05,length(w-mb.xy)/(u.wb.w*mb.z)); // over the marble: what lies behind goes out at its rim, and only a few pass in front
 if(s<mb.z||(mo&&p.r.y<.93)){br*=1.-over;}
 let c=vec2f(f32(n&1u),f32(n>>1u));let q=(w+(c-.5)*z)/u.S;o.p=vec4f(q.x*2.-1.,1.-q.y*2.,0.,1.);if(br<.012){o.p=vec4f(2.,2.,0.,1.);}o.q=c-.5;o.b=vec2f(br,gt);return o;}
@fragment fn fs(o:V)->@location(0) vec4f{let c=abs(o.q);if(o.b.y>.5&&min(c.x,c.y)>.13){discard;}return vec4f(o.b.x,0.,0.,0.);}`,
scene:WG_QUAD+`@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var K:texture_2d<f32>;@group(0) @binding(3) var F:texture_2d<f32>;@group(0) @binding(4) var J3:texture_3d<f32>;@group(0) @binding(5) var NZ:texture_2d<f32>;@group(0) @binding(6) var rep:sampler;@group(0) @binding(7) var SK:texture_2d<f32>;@group(0) @binding(8) var LT:texture_2d<f32>;@group(0) @binding(9) var SH:texture_2d<f32>;override VOL:bool=true;
fn sun(x:vec3f)->f32{let y=max(x.y-SF,0.);let q=vec2f(x.x-M-u.padO[2].x*y,x.z-u.padO[2].y*y)/vec2f(u.S.x-2.*M,u.ZD.x);let m=textureSampleLevel(LT,smp,q,0.);let k=y/u.S.y;return mix(mix(m.r,m.g,smoothstep(0.,.32,k)),m.b,smoothstep(.32,1.,k))*exp(-y*.0008)*smoothstep(0.,320.,u.padO[2].z-y*.85);} // how much sun a point of the room gets: straight up the sun's way to the surface, softer the deeper
fn slope(p:vec2f)->vec2f{let e=vec2f(4.5,0.);return vec2f(textureSampleLevel(SK,smp,(p+e.xy)/u.S,0.).r-textureSampleLevel(SK,smp,(p-e.xy)/u.S,0.).r,textureSampleLevel(SK,smp,(p+e.yx)/u.S,0.).r-textureSampleLevel(SK,smp,(p-e.yx)/u.S,0.).r)/9.;}
fn nz(p:vec2f)->f32{let i=floor(p);let f=p-i;return textureSampleLevel(NZ,rep,(i+f*f*(3.-2.*f)+.5)/256.,0.).r;} // the same soft noise as ns, one look-up
fn ln(x:f32,s:f32,w:f32)->f32{let f=abs(fract(x/s+.5)-.5)*s;return smoothstep(w,w*.35,f);}
// a line against the rounded outline (walls w), from inside. x = how far, yz = outward normal
fn side(o:vec2f,d0:vec2f,w:vec4f)->vec3f{let d=select(d0,vec2f(1e-4),abs(d0)<vec2f(1e-4));let c=vec2f(w.x+w.y,w.z+w.w)*.5;let h=vec2f(w.y-w.x,w.w-w.z)*.5;let k=kr();let f=(c-o)/d+abs(h/d);
 var t=min(f.x,f.y);let e=o+d*t-c;var n=select(vec2f(0.,sign(e.y)),vec2f(sign(e.x),0.),f.x==t);let z=abs(e)-h+k;
 if(z.x>0.&&z.y>0.){let r=o-c-sign(e)*(h-k);let A=dot(d,d);let B=dot(r,d);let q=B*B-A*(dot(r,r)-k*k);if(q<0.){return vec3f(t,n);}t=(-B+sqrt(q))/A;n=(r+d*t)/k;}return vec3f(t,n);}
// the clock of a round, huge on the back wall: ss.hh in blocks of 3 by 5, every figure as wide as the next. HF: the four figures as one number, light, alarm (0 none, above it red and as strong as the flash is now)
const FIG=array<u32,10>(${['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'].map(r=>parseInt(r,8)+'u').join()});
fn figs(q:vec2f,k0:u32,nd:u32)->f32{if(any(q<vec2f(0.))||q.y>=5.||q.x>=f32(nd*4u-1u)){return 0.;}let c=u32(q.x);if(c%4u==3u){return 0.;}let f=abs(fract(q)-.5);
 var n=u32(u.HF.x+.5);for(var i=k0+c/4u;i<3u;i++){n/=10u;}return smoothstep(.5,.45,f.x)*smoothstep(.5,.46,f.y)*f32((FIG[n%10u]>>((4u-u32(q.y))*3u+2u-c%4u))&1u);}
// on a tall wall the seconds fill it and the hundredths hang under them, .hh; on a wide one all four stand in a line
fn clock(h:vec2f)->f32{let W=u.S-2.*M;let p=h-u.S*.5;if(W.y>W.x*1.2){let A=min(W.x*.88/7.,W.y*.78/10.5);let q=p/A+vec2f(3.5,5.25);let r=(q-vec2f(2.05,7.05))/vec2f(.55,.69);
  return figs(q/vec2f(1.,1.25),0u,2u)+.72*(figs(r-vec2f(2.,0.),2u,2u)+step(0.,r.x)*step(r.x,1.)*step(4.,r.y)*step(r.y,5.));}
 let cw=min(W.x*.88/17.,W.y*.60/6.5);let q=p/vec2f(cw,cw*1.3)+vec2f(8.5,2.5);return figs(q,0u,2u)+.72*(figs(q-vec2f(10.,0.),2u,2u)+step(8.,q.x)*step(q.x,9.)*step(4.,q.y)*step(q.y,5.));}
// what a line sees of the five inner walls: light, colour, and how much of it is alarm
fn tank(o:vec3f,d:vec3f,w:f32)->vec3f{let zb=select(-o.z/min(d.z,-1e-4),(u.ZD.x-o.z)/max(d.z,1e-4),d.z>0.);var e=side(o.xy,d.xy,rest());if(u.pad>.5){e=side(o.xy,d.xy,wl(o.xy+d.xy*min(e.x,zb)));}
 let back=zb<=e.x;if(back&&d.z<=0.){return vec3f(.04,.3,0.);}let h=o+d*min(e.x,zb);var n=vec3f(0.,0.,-1.);if(!back){n=vec3f(-e.yz,0.);}
 let L=u.wb.xyz-h;let dl=length(L);let lit=max(dot(L/dl,n),0.)/(1.+dl*dl*.00006);
 // whole squares of about 50 that meet in every corner; the first ones behind the glass stay dark, or they would frame the window over and over
 let rm=vec3f(u.S-2.*M,u.ZD.x);let gp=vec3f(h.xy-M,h.z)*50.*round(rm/50.)/rm;var gg=gp.xy;if(!back){gg=select(gp.xz,gp.zy,abs(n.x)>abs(n.y));}let gr=max(ln(gg.x,50.,w),ln(gg.y,50.,w));let mi=max(ln(gg.x,12.5,w*.7),ln(gg.y,12.5,w*.7));let near=smoothstep(4.,70.,h.z);
 var I=gr*(.090+lit*.82)*exp(-h.z*.0022*(380./max(u.ZD.x,380.)))*smoothstep(20.,135.,h.z)+mi*(.018+lit*.13)*near+lit*.072;
 // the far square, where the four sides meet the back: it says how deep the room is
 let sm=max(select(u.ZD.x-h.z,-sdb(h.xy),back),0.);I+=exp(-sm*.45)*(.18+lit*.5)+exp(-sm*.07)*(.04+lit*.12);
 // on the floor: a thin ring where the marble would land (not while it is at the glass, where it says nothing), and one under the hoop. The eye needs both to judge depth, so they stay as wide on the screen however far they are
 if(u.X.x>0.&&n.y<-.5){let q=h.xz-u.wb.xz;let fk=1.+h.z/CAM;I+=u.X.x*exp(-abs(length(q)-u.wb.w*.95)*.5/fk)*.30*smoothstep(35.,110.,u.wb.z);
  let e=h.xz-u.HC.xz;let hr=length(vec2f(max(abs(e.x)-u.HC.w,0.),e.y));I+=u.X.y*exp(-hr*.34/fk)*.26;}
 I+=shell(h)*(.16+gr*.5);
 if(u.padO[2].w>0.){let s=sun(h);I+=u.padO[2].w*s*(gr*.30+mi*.06+select(.030,select(.085,.13,n.y>.5),abs(n.y)>.5))*smoothstep(10.,120.,h.z)*exp(-h.z*.0009);}
 // contours on the back wall, as on a weather map: the marble is the storm
 if(back){let r=h.xy-u.wb.xy;let bd=length(r);let pr=nz(h.xy*.0085+vec2f(u.t*.05,-u.t*.03))*3.4+nz(h.xy*.021-vec2f(u.t*.04))*1.1+4.6*exp(-bd*bd/(u.B.z*u.B.z*7.));I+=smoothstep(.08,.025,abs(fract(pr*2.2)-.5))*(.050+lit*.62);
  if(u.ZD.w<.5){I+=textureSampleLevel(K,smp,h.xy/u.S,0.).b*(.34+lit*.8);}let z=(h.xy-u.wb.xy-vec2f(.5,.75)*u.B.z)/u.B.z;I+=exp(-dot(z,z)*2.6)*.16;}
 for(var i=0;i<4;i++){let j=u.J[i];if(j.w>0.){I+=j.w*exp(-j.z*4.6)*exp(-abs(length(h-vec3f(j.xy,0.))-j.z*820.)*.09)*.15;}}
 // a hard throw is seen to land: a glow where it struck, and one ring that runs out over the wall
 if(back&&u.IM.w>.01){let l=length(h.xy-u.IM.xy);let a=u.IM.z;let k=u.IM.w;I+=k*(exp(-a*8.)*(exp(-l*l/(1400.+5200.*k))*1.15+gr*exp(-l*.008)*.5)+exp(-a*4.2)*exp(-abs(l-30.-a*(500.+500.*k))*.075)*.55);}
 var red=0.;if(u.HF.y>0.){if(back){let k=clock(h.xy)*u.HF.y;I=max(I*(1.-min(k*1.4,.8)),k);red=step(.001,u.HF.z)*smoothstep(.02,.10,k);}if(u.HF.z>0.){let k=u.HF.z*(exp(-sm*.03)*.06+exp(-sm*.2)*.20);I+=k;red=max(red,smoothstep(0.,.12,k));}} // in the last five seconds the far end of the room glows with it
 return vec3f(I,.3,red);}
// the strokes of the fluid where a line crosses depth z, looked up in the field at w. x = light, y = cover, z = colour
fn jel(w:vec2f,z:f32)->vec3f{let S=u.S;let B=u.B;let gz=vec2f(8.4,6.);let row=floor(w.y/gz.y);let sh=abs(row%2.)*.5;let cc=vec2f(floor(w.x/gz.x+sh)+.5-sh,row+.5)*gz;
  let fl=textureSampleLevel(F,smp,cc/S,0.);let rr=length(cc-B.xy);
  let cur=smoothstep(.60,.88,nz(cc*vec2f(.0075,.0125)+vec2f(u.t*.13,sin(u.t*.11)*1.5))*.72+nz(cc*vec2f(.02,.034)-vec2f(u.t*.2,u.t*.06))*.36);
  var en=fl.z*.92+cur*(.28+.30*exp(-rr*.006))+exp(-max(rr-B.z,0.)*.050)*.32;
  for(var i=0;i<4;i++){let j=u.J[i];if(j.w>0.){en+=j.w*exp(-j.z*2.2)*exp(-abs(length(cc-j.xy)-j.z*620.)*.030)*.30;}}
  en=clamp(en,0.,1.25)*smoothstep(2.,52.,-sdb(S*.5+(cc-S*.5)*(CAM+z)/CAM));let m1=min(en,1.); // strokes thin out toward the wall
  let ve=fl.xy;let di=normalize(vec2f(1.,-.30)*150.+ve*select(-1.,1.,ve.x>=-150.));let qq=w-cc;let al=abs(dot(qq,di));let ac=abs(dot(qq,vec2f(-di.y,di.x)));let tk=mix(.45,2.45,m1);let lg=mix(1.,4.7,m1);
  let ms=smoothstep(lg+.4,lg-.4,al)*smoothstep(tk+.5,tk-.35,ac)*smoothstep(.05,.13,en);return vec3f(ms*(.15+.46*min(en,1.05)),ms,smoothstep(.70,.28,en));}
// the strokes of the volume on a plane that faces the viewer. g = the point in that plane, in screen points at the marble's depth; X = the same point in the room; k = dist/focal; kn = which slice
var<private> wake:f32=0.; // how much the marble has just stirred the fluid at this dot
fn jel3(g:vec2f,X:vec3f,k:f32,kn:f32)->vec4f{let gz=vec2f(8.4,6.);let gg=g+vec2f(3.1,2.3)*kn;let row=floor(gg.y/gz.y);let sh=abs(row%2.)*.5;let qq=gg-vec2f(floor(gg.x/gz.x+sh)+.5-sh,row+.5)*gz;
  let c=X-vec3f(qq*k,0.);let wall=-sdb(c.xy);let gl=min(c.z,u.ZD.x-c.z);if(wall<3.||gl<1.){return vec4f(0.);}
  let fl=textureSampleLevel(J3,smp,cell(c),0.);let main=select(.30,1.,kn==0.);let rr=length(c-u.wb.xyz);let n0=c.xy+c.z*vec2f(.9,.6);
  let cur=smoothstep(.60,.88,nz(n0*vec2f(.0065,.0105)+vec2f(u.t*.13,sin(u.t*.11)*1.5))*.72+nz(n0*vec2f(.017,.029)-vec2f(u.t*.2,u.t*.06))*.36);
  var en=(fl.w*(.92+.7*u.padO[0].y)+wake*select(.35,1.,kn==0.)+shell(c)*.85+cur*(.28+.30*exp(-rr*.005))*main+exp(-max(rr-u.wb.w,0.)*.042)*.32)*smoothstep(3.,40.,wall);
  for(var i=0;i<4;i++){let j=u.J[i];if(j.w>0.){en+=j.w*exp(-j.z*2.2)*exp(-abs(length(c-u.JW[i].xyz)-j.z*620.)*.030)*.24*select(.35,1.,kn==0.);}} // a hit starts at the wall itself, with its sound
  en=.95*(1.-exp(-en*1.15))*smoothstep(3.,14.,wall)*smoothstep(1.,14.,gl);let m1=min(en,1.);if(en<.05){return vec4f(0.);}
  let ve=fl.xy;let di=normalize(vec2f(1.,-.30)*150.+ve*select(-1.,1.,ve.x>=-150.));let al=abs(dot(qq,di));let ac=abs(dot(qq,vec2f(-di.y,di.x)));let tk=mix(.45,2.45,m1);let lg=mix(1.,4.7,m1);
  let ms=smoothstep(lg+.4,lg-.4,al)*smoothstep(tk+.5,tk-.35,ac)*smoothstep(.05,.13,en);return vec4f(ms*(.15+.46*min(en,1.05)),ms,smoothstep(.70,.28,en),clamp(fl.w*1.6+shell(c)*1.4,0.,1.));} // w: how much of its light the marble brought
// the hologram: seven thin sheets of the same figures, one behind the other, so that they have a side when they turn
// the lily pads, seen a little from below: thin leaves of dots with a slit, the light coming faintly through between the veins and past the rim. x light, y how much it hides, z how far, in focal lengths
fn lily(rd:vec3f)->vec3f{var o=vec3f(0.,0.,1e9);let eye=ey();for(var i=0;i<i32(u.padO[1].w);i++){let a=u.PD[i*2];let b=u.PD[i*2+1];let n=vec3f(-b.x,1.,-b.y);let c=vec3f(a.x,SF+b.z,a.y);let s=dot(c-eye,n)/dot(rd,n);if(!(s>1.)||s>=o.z){continue;}
  let X=eye+rd*s-c;let w=X.xz;let l=length(w);if(l>a.z*1.02){continue;}let g=atan2(w.y,w.x)-a.w;let an=abs(atan2(sin(g),cos(g)));let q=l/a.z;let px=s*s*1.3/max(-rd.y/CAM*s,.12)*.35;
  let slit=an*l-mix(0.,.15,q)*a.z;let wave=a.z*(1.-.009*sin(an*9.+b.w*7.));let ed=min(wave-l,slit);let on=smoothstep(-.5*px,.7*px,ed);if(on<=0.){continue;}
  let k=(an/3.14159)*7.;let f=abs(fract(k)-.5)*2.;let vein=smoothstep(.9-.16*q,1.,1.-abs(f-smoothstep(.5,1.,q)*.34))*smoothstep(1.,.8,q);
  let bead=.72+.28*smoothstep(.42,.20,length(fract(w/5.2)-.5))*smoothstep(3.2,1.4,s)*1.6;let sky=mix(.35,1.,sun(vec3f(c.x,SF,c.z)+vec3f(w.x,0.,w.y)/max(l,1.)*a.z*1.22));
  let I=((.150+.06*q)*bead*(1.-.25*vein)+vein*.26*(1.-.35*q)*smoothstep(4.2,1.8,s)+exp(-ed*.42/max(px,.6))*.40+exp(-ed*.10)*.07)*sky*exp(-max(c.z,0.)*.0010);o=vec3f(I,on,s);}
 return o;}
fn holo(rd:vec3f,py:f32)->f32{if(u.O.w<=.001){return 0.;}let n=cross(u.OR.xyz,u.OU.xyz);let dn=dot(rd,n);if(abs(dn)<1e-3){return 0.;}var I=0.;let row=floor(py/3.);let bad=step(.93-.5*exp(-u.OU.w*7.)-.6*(1.-min(u.O.w,1.)),hs(vec2f(row*.13,floor(u.OU.w*24.))));let slip=(hs(vec2f(row,floor(u.OU.w*24.)+3.))-.5)*bad*26.;
 for(var l=0;l<7;l++){let c=u.O.xyz+n*(f32(l)-3.)*3.1;let t=dot(c-ey(),n)/dn;let x=ey()+rd*t-c;let q=vec2f(dot(x,u.OR.xyz)+slip,dot(x,u.OU.xyz)/max(u.O.w,.03))/u.OR.w;let v=.5+q/u.ZD.yz;if(any(v<vec2f(0.))||any(v>vec2f(1.))){continue;}
  let g=textureSampleLevel(K,smp,v,0.).b;let near=select(f32(l),6.-f32(l),dn<0.);I=max(I*.98,g*select(.20+.03*(6.-near),.92,near<.5));I+=g*.035;}
 let beat=.86+.14*sin(u.OU.w*61.);return I*beat*mix(1.,.52,step(.5,fract(py/4.-u.OU.w*5.)))*min(1.,u.O.w*1.4);}
@fragment fn fs(o:V)->@location(0) vec4f{let p=o.v*u.S;let S=u.S;let B=u.B;let R=u.wb.w;let rd=vec3f(p-S*.5,CAM);let eye=ey();
 let sd=sdb(p);let face=sd<0.; // the window
 let mb=on(u.wb.xyz);let rs=R*mb.z;let pm=p-mb.xy;let d=length(pm); // distance from the marble's middle, in points on the screen
 // the hoop, walked along the line of sight before the fluid is laid over it: th how far, ho how much of this dot it covers, hI its light, hG its glow
 var th=1e9;var ho=0.;var hI=0.;var hG=0.;var cut=1.;if(u.HF.w>.02){let rn=normalize(rd);let k0=length(rd);let mid=u.HC.xyz;let br=u.HC.w+u.HA.w+34.;let oc=mid-eye;let tc=dot(oc,rn);let mm=dot(oc,oc)-tc*tc;
  if(mm<br*br){let hw=sqrt(br*br-mm);var s=max(tc-hw,1.);var dm=1e3;var sm=s;for(var i=0;i<34;i++){let q=hoo(eye+rn*s);if(q<dm){dm=q;sm=s;}if(q<.25||s>tc+hw){break;}s+=max(q*.92,.4);}
   let px=max(sm/k0,.2);ho=1.-smoothstep(-.2,1.1,dm/px);hG=exp(-max(dm,0.)/px*.075)*(.07+.24*u.HT.w);
   // what makes it more than a circle. All of it lies outside the hole and none of it can be touched
   {let x=eye+rd*((u.HC.z+CAM)/CAM);let v=x.xy-u.HC.xy;let l=length(v);let a=atan2(v.y,v.x);let one=(u.HC.z+CAM)/CAM;let lit=u.HT.x;
    let gap=abs(fract((a+u.t*.12)/.7854)-.5);let edge=(.5-gap)*.7854*u.HC.w; // eight blocks of glass that turn slowly; the gaps close, and it is one whole ring, while a throw let go now would score
    cut=mix(smoothstep(one*.5,one*1.5,edge-u.HA.w*.22+one*.5),1.,smoothstep(.2,.8,lit));hG+=smoothstep(one*1.1,one*.2,abs(l-u.HC.w-u.HA.w-3.))*(.26+.5*lit);
    let run=fract((a-u.t*1.1)/6.28318);hG+=pow(run,14.)*smoothstep(u.HA.w+one,u.HA.w*.4,abs(l-u.HC.w))*.45;} // a light runs round it
   ho*=cut;
   if(ho>.01){th=sm/k0;let x=eye+rn*sm;let e=vec2f(.6,0.);let n=normalize(vec3f(hoo(x+e.xyy)-hoo(x-e.xyy),hoo(x+e.yxy)-hoo(x-e.yxy),hoo(x+e.yyx)-hoo(x-e.yyx))+1e-5);let ed=1.-abs(n.z);let lm=u.wb.xyz-x;let ll=length(lm);
    hI=.10+.62*ed*ed+pow(max(dot(n,normalize(vec3f(-.45,-.75,-.55))),0.),10.)*.95+.16*max(-n.y,0.)+max(dot(n,lm/ll),0.)*.9*exp(-max(ll-u.wb.w,0.)*.012)+u.HT.w*.75;}}}
 var I=0.;var C=.3;let mar=1.-u.padO[0].y;var T=mar*.85*exp(-max(d-rs,0.)/(rs*1.1));var veil=0.;var G=0.;var red=0.;
 // the marble: always a perfect circle on the screen (true perspective would stretch it into an egg away from the middle), squashed along the last hit
 let an=vec2f(cos(u.Q.x),sin(u.Q.x));let qs=u.Q.y;let ql=vec2f(dot(pm,an)/(1.+qs),dot(pm,vec2f(-an.y,an.x))/(1.-qs*.6))/rs;let q=an*ql.x+vec2f(-an.y,an.x)*ql.y;
 let r2=dot(q,q)+9.*u.padO[0].y;var tm=1e9;if(r2<1.){tm=1./mb.z-R*sqrt(1.-r2)/CAM;}
 // the way it came: a hot thread in a paler sheath, along where it truly went, so that a throw too quick for the eye is still seen
 var tr=0.;var hot=0.;if(u.TR[1].w>0.){for(var i=0;i<13;i++){let A=u.TR[i];let Z=u.TR[i+1];if(Z.w<=0.){break;}let ba=Z.xy-A.xy;let k=clamp(dot(p-A.xy,ba)/max(dot(ba,ba),.01),0.,1.);let w=max(mix(A.z,Z.z,k),.8);let q=length(p-A.xy-ba*k)/w;if(q>4.5){continue;}
   let ha=mix(floor(A.w)/255.,floor(Z.w)/255.,k);let st=mix(fract(A.w),fract(Z.w),k);tr=max(tr,ha*(exp(-q*q*(15.-6.*ha))*(.25+1.15*ha)+exp(-q*q*1.6)*.20));hot=max(hot,ha*exp(-q*q*2.));wake=max(wake,st*exp(-q*q*.42)*1.1);}}
 var sl=vec2f(0.);var hh=0.; // the slope of the skin here, and its height
 if(face){let e=-sd;let calmly=smoothstep(0.,26.,e);let zm=clamp(u.wb.z,20.,u.ZD.x-30.);
  // the gel bends what is behind it: ripples from hits, drag behind the marble
  let q0=lies(eye+rd*((CAM+zm)/CAM));var w=vec2f(0.);
  for(var i=0;i<4;i++){let j=u.J[i];if(j.w>0.){let q=q0-j.xy;let l=length(q)+.01;let f=l-j.z*820.;w+=q/l*sin(f*.075)*exp(-abs(f)*.016)*j.w*exp(-j.z*2.6)*12.*calmly;}} // above 13 the picture would fold
  let qb=q0-B.xy;w-=u.V*min(1.,1900./max(length(u.V),1.))*.030*exp(-dot(qb,qb)/(B.z*B.z*4.5))*calmly;
  if(u.padO[1].x>0.){sl=slope(p);hh=textureSampleLevel(SK,smp,p/u.S,0.).r;w-=sl*SKB*calmly;}
  var nn=vec2f(0.);if(e<60.){nn=nrm(p);}let p1=p+w;let r1=vec3f(p1-S*.5,CAM);
  if(r2>.9||tm>=1e8){let z=tank(eye,normalize(r1-vec3f(nn*exp(-e*.075)*9.,0.)),1.05);I=z.x;C=z.y;red=z.z;
   if(u.HF.y>0.&&u.HF.w>.02){let hc=on(u.HC.xyz);I*=mix(1.,mix(.40,1.,smoothstep(1.2,1.6,length(p-hc.xy)/(u.HC.w*hc.z))),min(u.HF.w,1.));}} // the clock steps back where the hoop hangs before it
  // the thick rim bends the room behind, gently; the gel itself is not bent
  // the fluid: planes facing the viewer, a quarter of the box apart. One rides at the marble's depth and takes the others with it; they fade in and out at both ends
  var put=ho<=.01;
  if(VOL){let D=u.ZD.x;let gp=D*.25;let sm=clamp(u.wb.z,D*.08,D*.88);let km=(CAM+sm)/CAM;
   for(var j=i32(floor((D-sm)/gp));j>=i32(ceil(-sm/gp));j--){let s=sm+f32(j)*gp;let k=(CAM+s)/CAM;let X=eye+r1*k;if((k>tm&&r2<.85)||sdw(X.xy,rest())>18.){continue;}
    if(!put&&k<th){put=true;red*=1.-ho;I=mix(I,max(I*.75,hI),ho);C=mix(C,.02,ho);T*=1.-ho*.75;}
    let z=jel3((p1-S*.5)*k/km,X,km,f32(j));let q=smoothstep(0.,40.,s)*smoothstep(0.,30.,D-s)*min(exp(-s*.0026*(380./max(D,380.)))*1.3,1.1)*smoothstep(1.,14.,e);
    let c=z.y*min(q,1.);let v=z.x*q;I=max(I*(1.-c*.8),v);red*=1.-c*.7;C=mix(C,z.z,c);T=max(T,z.w*c);if(k<tm){veil=max(veil,v);}}
  }else{ // flat: one layer of strokes just behind the glass
   let X=eye+r1*((CAM+10.)/CAM);let sw=-sdb(X.xy);if(sw>0.){let k=jel(lies(X),10.);let f=smoothstep(1.,16.,sw)*smoothstep(1.,14.,e);let v=k.x*f;I=max(I*(1.-k.y*f*.7),v);C=mix(C,k.z,k.y*f);veil=v;}}
  if(!put){red*=1.-ho;I=mix(I,max(I*.75,hI),ho);C=mix(C,.02,ho);T*=1.-ho*.75;}red*=1.-clamp(hG*2.2,0.,1.);I+=hG;
  I+=mar*exp(-max(d-rs,0.)*.055)*.17;
  {let a=tr*(1.-.9*ho);I+=a;T=max(T,min(max(a*2.,hot),1.));red*=1.-min(a*1.5,1.);}
  // the edge of the glass: one line, brighter toward the lamp, and a breath of light behind it
  let lit=.45+.55*dot(nn,normalize(vec2f(-.45,-.85)));G=exp(-e*.9)*smoothstep(-.3,.5,e)*(.44+.58*lit)+exp(-e*.09)*(.035+.07*max(lit,0.))+mar*exp(-e*.12)*exp(-max(d-rs*1.1,0.)*.03)*.45;
  for(var i=0;i<4;i++){let g=u.GS[i];if(g.z>0.){let f=length(p-g.xy);I+=exp(-abs(f-g.z)*.9)*.95+exp(-f*.06)*.16;}}
 }
 else{G=exp(-sd*.4)*.12;}
 if(tm<1.){I+=G;G=0.;} // the marble stands out of the glass
 // what the last few pictures leave behind a fast marble: four pale copies, each fainter
 {let V3=vec3f(u.V,u.padC);let go=smoothstep(260.,900.,length(V3))*(1.-smoothstep(2200.,4200.,length(V3)));if(go>0.&&tm>=1e8){let bend=vec3f(V3.z,0.,-V3.x)*u.SP.x*.00095*length(V3);for(var i=1;i<5;i++){let ta=.013*f32(i);let g=on(u.wb.xyz-V3*ta+bend*.5*ta*ta);let l=length(p-g.xy)/(R*g.z);let a=smoothstep(1.02,.94,l)*(.05+.22*l*l*l)*go*(1.-f32(i)*.2);I+=a;T=max(T,min(a*7.,1.));}}}
 let spa=abs(u.SP.x);
 {let far=mar*exp(-max(d-rs,0.)*.012);let k=mix(u.fl,1.,max(.55*far,clamp(shell(eye+rd/mb.z),0.,1.)));I*=k;G*=k;} // fl: how much light the room has; between hoops it dims, the marble and the wave keep theirs
 if(tm<1e8){let cs=sqrt(1.-r2);let n=vec3f(q,-cs);let rf=refract(vec3f(0.,0.,1.),n,.72);let ex=n-2.*dot(rf,n)*rf;let no=normalize(ex);var bk=refract(rf,-no,1.38);if(dot(bk,bk)<.01){bk=reflect(rf,-no);}
  let bg=tank(u.wb.xyz+ex*R,bk,1.7);let key=normalize(vec3f(-.5,-.72,-.62));let lam=max(dot(n,key),0.);let rm=pow(1.-cs,2.6);let dz=u.wb.z/u.ZD.x;
  var E=bg.x*.55*(1.-rm)+.05+lam*lam*.42+exp(-r2*5.5)*.13+rm*(.18+.50*max(dot(normalize(q+.001),vec2f(-.5,-.8)),0.))+smoothstep(.985,.996,dot(n,normalize(vec3f(-.40,-.54,-.74))))*1.1;
  // spun: a spiral of three bright arms in the glass and nowhere else, turning the way the marble turns, clockwise or counterclockwise, its arms trailing; a dark twin behind each
  if(spa>.03){let sg=sign(u.SP.x);let rr=sqrt(r2);let ph=3.*(atan2(q.y,q.x)-u.SP.y+sg*1.25*rr);let k=min(spa*1.6,1.)*smoothstep(.10,.34,rr)*smoothstep(1.,.86,rr);let c1=.5+.5*cos(ph);let c2=.5+.5*cos(ph+sg*1.15);E=E*(1.-.62*k*pow(c2,3.))+k*(.95*pow(c1,8.)+.20*pow(c1,2.5));}
  {let s=sun(u.wb.xyz-vec3f(0.,R,0.));E+=u.padO[2].w*s*1.1*pow(max(dot(n,-normalize(vec3f(u.padO[2].x,1.,u.padO[2].y+.25))),0.),1.5);} // the sun on its back, when it lies in it
  E=(E+max(u.HT.w-.5,0.)*.35)*(1.-.45*dz);let A=smoothstep(1.,.95,sqrt(r2))*(1.-ho*step(th,tm));red*=1.-A;I=mix(I,max(E,veil*max(dz,0.)*.9),A);C=mix(C,clamp(.25+rm*.5+bg.y*.2,0.,1.),A);T=mix(T,1.,A);}
 // the pads, before or behind the marble; never over the hoop, and pale in front of its glow
 if(face){let le=lily(rd);if(le.y>0.&&(tm>=1e8||le.z<tm)){let a=le.y*(1.-ho)*(1.-.7*clamp(hG*3.,0.,1.));let k=mix(.9,.5,u.padO[2].w);I=mix(I,I*.12+le.x*(.30+.70*u.padO[2].w)*mix(.45,1.,u.fl),a);C=mix(C,.62,a);T*=1.-a;red*=1.-a;}
  // the light in the fluid itself
  I+=textureSampleLevel(SH,smp,o.v,0.).r*(1.-.75*ho)*select(1.,.35,tm<1e8);}
 // the power ring round the marble: X.w its radius (90-input.js), and the wider it opens the finer and quieter it is, so the light stays the same; it fills clockwise from the top, and burns when it is full
 if(u.X.z>0.){let full=step(.999,u.X.z);let wide=min(1.,(rs+9.)/u.X.w);let rr=u.X.w+full*sin(u.t*26.)*1.2;let band=1.-smoothstep(1.9*wide,3.1*wide,abs(d-rr));let an=fract(atan2(pm.x,-pm.y)/6.28318+1.);let on=1.-smoothstep(u.X.z-.004,u.X.z+.004,an);
  let tick=step(.10,abs(fract(an*8.+.5)-.5)*2.);let m=band*wide*(.13+on*(.55+.35*u.X.z+.5*full))*mix(.35,1.,tick);let halo=exp(-abs(d-rr)*.16)*on*wide*wide*wide*(.10+.22*full);red*=1.-band;I=max(I*(1.-band*.7),m)+halo;T=max(T,max(band,min(halo*3.,1.)));C=mix(C,mix(.35,0.,u.X.z),band);}
 // a flare across the picture when the ring is full, as cheap lenses and cheap games have it
 if(u.X.z>.6){let f=smoothstep(.6,1.,u.X.z);let a=exp(-abs(pm.y)*.55)*exp(-abs(pm.x)*.014)*.34*f*step(rs,d);I+=a;T=max(T,min(a*4.,1.));}
 let hol=holo(rd,p.y);I=I*(1.-.6*min(hol,1.))+hol;T=max(T,min(hol*2.,1.));C=mix(C,.12,min(hol*2.,1.));
 // the words of a round, on the glass: typed on, torn a little while they come and go, folded into a line at the end. RO.y how much is typed (0..2 lines), RO.z how far it is folded open; TX: half the width of either line, and their middle; HT.z half the way between them
 if(u.RO.z>0.){let row=floor(p.y/4.);let beat=floor(u.t*16.);let raw=1.-smoothstep(.25,1.,u.RO.z)+.22*smoothstep(2.,1.8,u.RO.y);let tear=raw*.8+.12*step(.975,hs(vec2f(row*.31,beat)));let sl=(hs(vec2f(row,beat+3.))-.5)*tear*.16*(1.-u.calm);
  let y=u.TX.z+(o.v.y-u.TX.z)/max(u.RO.z,.02);let v=vec2f(o.v.x+sl,y);let two=step(u.TX.z,y);let hf=mix(u.TX.x,u.TX.y,two);let at=(v.x-.5+hf)/(2.*hf);let ty=clamp(u.RO.y-two,0.,1.);
  let dimmed=.28*u.RO.z*step(u.RO.y,2.5);I*=1.-dimmed;G*=1.-dimmed; // the whole room dims behind them, no black band
  if(all(v>vec2f(0.))&&all(v<vec2f(1.))){let g=textureSampleLevel(K,smp,v,0.).r*step(at,ty);let gh=textureSampleLevel(K,smp,v+vec2f(.007,0.),0.).r*step(at,ty);let cur=step(ty,at)*step(at,ty+.055)*step(.02,ty)*step(ty,.99)*step(abs(y-u.TX.z-mix(-1.,1.,two)*u.HT.z),.68*u.HT.z);
   let k=max(g*(.86+.14*step(.5,fract(p.y/4.))),cur*.8);I=max(I,k*1.05);I+=max(gh-g,0.)*.34;T=mix(T,0.,g);C=mix(C,0.,g);red*=1.-g;}}
 // the countdown: one figure of glass blocks as large as the room allows, five thin sheets deep, so that it has a side as it comes. The marble hides what hangs behind it
 if(u.FX.z>.5){let n=u32(u.FX.z);let al=fract(u.FX.z)/.98;I*=1.-.28*al;G*=1.-.28*al;let c=min(u.S.x*.215,u.S.y*.115);var k=0.;for(var i=4;i>=0;i--){let far=(CAM+u.FX.w+f32(i)*9.)/CAM;if(far<.12){continue;}let q=(p-S*.5)*far/c+vec2f(1.5,2.5);if(any(q<vec2f(0.))||q.x>=3.||q.y>=5.){continue;}
   let e=abs(fract(q)-.5);let on=f32((FIG[n]>>((4u-u32(q.y))*3u+2u-u32(q.x)))&1u)*smoothstep(.5,.475,max(e.x,e.y))*select(1.,step(far,1./mb.z),tm<1e8);let edge=smoothstep(.40,.47,max(e.x,e.y));if(on>0.){k=max(k*(1.-on*.5),on*select(.07+.13*edge,.20+.80*edge+.10*smoothstep(-.5,.5,.5-fract(q.y)),i==0));}}
  k*=al*(.88+.12*step(.5,fract(p.y/4.)));I=max(I*(1.-min(k,1.)*.6),k);let m=min(k*2.2,1.);T=mix(T,0.,m);C=mix(C,0.,m);red*=1.-m;}
 // the skin shines as a wet thing does: a glint only where it leans just so towards the lamp, a crescent in a dent (by day half as bright as in the dark, where it is the invitation), thin arcs on the rings; and the pit of a dent is dark
 if(u.padO[1].x>0.){let q=(sl-vec2f(-.10,-.21))/.075;let r=(sl-vec2f(-.022,-.052))/.021;let brk=.55+.45*nz(p*.09+vec2f(u.t*.3,0.));
  I=I*(1.-.65*clamp(-hh*.045,0.,1.))+brk*(mix(.48,.24,smoothstep(0.,600.,u.padO[2].z))*max(exp(-dot(q,q))-.001,0.)+.17*max(exp(-dot(r,r))-.002,0.)+.10*max(dot(sl,vec2f(-.42,-.90)),0.));}
 // the wheel floats before the glass: under it lies its shadow, round it the light of its lamps, in the marble's colour
 if(u.padO[0].z>0.){let W=u.padO[0].z;let l=length(p-S*.5);let lo=length(p-S*.5-vec2f(0.,W*.10));let sh=smoothstep(W*1.12,W*.92,lo)*smoothstep(W*.34,W*.50,lo);I*=1.-.75*sh;G*=1.-.75*sh;let g=exp(-max(l-W,0.)*.030)*.060*step(sd,0.);I+=g;T=max(T,min(1.,g*13.));}
 return vec4f(max(I+G,0.),clamp(C,0.,1.),clamp(T,0.,1.),1.-clamp(red,0.,1.));}`,
grade:WG_QUAD+`@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var X:texture_2d<f32>;@group(0) @binding(3) var Pv:texture_2d<f32>;
fn b2(p:vec2f)->f32{let a=floor(p);return fract(a.x*.5+a.y*a.y*.75);}fn b4(a:vec2f)->f32{return b2(.5*a)*.25+b2(a);}
@fragment fn fs(o:V)->@location(0) vec4f{let s=textureSampleLevel(X,smp,o.v,0.);let I=pow(s.r,1.12);let L=7.;var i=max(0.,floor(I*L+b4(o.v*u.Z)*.99)/L);i=mix(i,I,.14);let mt=min(s.b,1.);var h=mix(mix(u.A,u.C,s.g*.8),mix(u.MA.rgb,u.MC.rgb,s.g*.8),mt);let al=clamp(1.-s.a,0.,1.);h=mix(h,vec3f(1.,.035,.05),al); // the alarm has a red of its own, that no marble wears

 var c=mix(h,mix(vec3f(1.),vec3f(1.,.30,.24),al),clamp((i-.62)/.5,0.,1.));if(i<.62){c=h*(i/.62);}let old=textureSampleLevel(Pv,smp,o.v,0.).rgb;return vec4f(max(c,old*u.dk*mix(vec3f(1.),mix(u.A,u.MA.rgb,s.b)*1.1,.42)-.008),1.);}`,
// the bloom's reach is measured in points of the room, not in dots, so it is as wide and as round on every screen
blur:WG_QUAD+`@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var X:texture_2d<f32>;override dx:f32=1.;override dy:f32=0.;
@fragment fn fs(o:V)->@location(0) vec4f{let d=vec2f(dx,dy)/u.S;var c=vec4f(0.);var s=0.;for(var i=-7;i<=7;i++){let f=f32(i);let w=exp(-f*f/18.);c+=textureSampleLevel(X,smp,o.v+d*f,0.)*w;s+=w;}return c/s;}`,
// the tube. X the picture, Y its glow in the phosphor, K its glow in the thick glass, D what lies on the glass (55-glass.js). Six look-ups for each point of the screen
tube:WG_QUAD+`@group(0) @binding(1) var smp:sampler;@group(0) @binding(2) var X:texture_2d<f32>;@group(0) @binding(3) var Y:texture_2d<f32>;@group(0) @binding(4) var K:texture_2d<f32>;@group(0) @binding(5) var D:texture_2d<f32>;
fn h1(n:f32)->f32{return fract(sin(n*91.7+u.sd)*4371.3);}
@fragment fn fs(o:V)->@location(0) vec4f{let v=o.v;let z=v-.5;let r2=dot(z,z);let t=u.t*(1.-u.calm);let gz=u.gz;let fc=floor(o.p.xy);
 var q=.5+(v-.5)*(1.-u.FX.x);let bn=floor(q.y*38.);let on=step(1.-gz*.5,h1(bn+floor(t*22.)));q.x+=on*(h1(bn+7.)-.5)*.30*gz;q.y+=step(1.-gz*.16,h1(floor(q.x*9.)+bn*13.+floor(t*18.)))*(h1(bn+3.)-.5)*.10*gz;
 let ph=q.y*u.LN.x;q.x+=(h1(floor(ph+.5)%769.+floor(t*60.)%61.)-.5)*.24/u.Z.x; // no line starts exactly under the last
 // square dots with soft edges, one screen pixel wide: they stay even at any size. Red and blue miss green a little, more towards the corners
 let g=q*u.Z;let gi=floor(g+.5);let s=(gi+clamp((g-gi)*u.ce,vec2f(-.5),vec2f(.5)))/u.Z;let cv=(vec2f(.24+gz*6.*(1.+on),0.)+z*r2*4.6)/u.Z;
 var p=vec3f(textureSampleLevel(X,smp,s+cv,0.).r,textureSampleLevel(X,smp,s,0.).g,textureSampleLevel(X,smp,s-cv,0.).b);let lum=max(p.r,max(p.g,p.b));
 // the beam: thin lines where it is dark, fat ones that close the gaps where it is bright. The light stays the same
 let dep=mix(.62,.14,smoothstep(.05,.95,lum));p*=(1.-dep*(.5-.5*cos(6.28318*(ph+u.LN.z))))/(1.-dep*.5);
 // the slot mask, fixed to the glass: three stripes, every other triad half a slot lower
 var mk=select(vec3f(.90,1.10,.90),vec3f(1.10,.90,1.10),fc.x%2.<1.);if(u.LN.y>.5){let tr=fc.x%3.;mk=vec3f(select(.84,1.32,tr<.5),select(.84,1.32,tr>.5&&tr<1.5),select(.84,1.32,tr>1.5))*select(1.03,.85,(fc.y+floor(fc.x/3.)%2.*3.)%6.<1.);}p*=mix(mk,vec3f(1.),lum*.4);
 let roll=exp(-pow((fract(v.y-t*.07)-.5)*9.,2.));let hal=textureSampleLevel(K,smp,q,0.).rgb;let hl=dot(hal,vec3f(.33));var c=p*(1.+roll*.06)+textureSampleLevel(Y,smp,q,0.).rgb*.35+mix(hal,vec3f(hl),.18)*.66;
 let gl=textureSampleLevel(D,smp,v,0.);c=c*gl.g+vec3f(.85,.9,1.)*gl.b*(.07+hl*.75);
 c+=(h1(dot(fc,vec2f(1.,157.))%911.+floor(t*30.))-.5)*.022;return vec4f(c,1.);}`};
async function startGPU(){if(!navigator.gpu)throw Error('not available');const ad=await Promise.race([navigator.gpu.requestAdapter({powerPreference:'high-performance'}),new Promise(r=>setTimeout(r,2500))]);if(!ad)throw Error('no adapter');{const i=ad.info||{};BOOT.step('adapter '+[i.vendor,i.architecture,i.device,i.description].filter(Boolean).join(' '))}const dev=await inTime(ad.requestDevice(),8,'the device'),fmt=navigator.gpu.getPreferredCanvasFormat(),F16='rgba16float',TU=GPUTextureUsage;
 let dead=false;dev.lost.then(i=>{dead=true;BOOT.err('chip lost: '+i.reason+' '+i.message);const again=n=>startGPU().then(g=>gpu=g).catch(()=>{n?setTimeout(again,1000,n-1):$('fail').hidden=false});if(i.reason!=='destroyed')again(5)});dev.addEventListener('uncapturederror',e=>{console.error(e.error.message);BOOT.err(e.error.message)});BOOT.step('device');
 // numbers a program is built with are written into its text: 'override' constants are not to be trusted in Safari 26
 const mod=(k,o={})=>BOOT.read(k,dev.createShaderModule({label:k,code:WG_HEAD+WG[k].replace(/override (\w+):(\w+)=([^;]*);/g,(m,n,t,d)=>`const ${n}:${t}=${n in o?t==='f32'?Number(o[n]).toFixed(3):o[n]:d};`)}));
 const built=(k,p)=>p.then(x=>{BOOT.n++;BOOT.step('built '+k);return x},e=>{BOOT.err(k+': '+e.message);throw e});
 const comp=k=>built(k,dev.createComputePipelineAsync({layout:'auto',label:k,compute:{module:mod(k),entryPoint:'main'}})),rend=(k,f,o={})=>{const m=mod(k,o.c);return built(k,dev.createRenderPipelineAsync({layout:'auto',label:k,vertex:{module:m,entryPoint:'vs'},fragment:{module:m,entryPoint:'fs',targets:[{format:f,blend:o.b}]},primitive:{topology:o.p||'triangle-list'}}))};
 const add={color:{srcFactor:'one',dstFactor:'one'},alpha:{srcFactor:'one',dstFactor:'one'}};
 const over={color:{srcFactor:'one',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}};
 const [advect,diverge,press,skin,lightMap,shaftMap,project,motes,dots,scene,grade,blurX,blurY,wideX,wideY,tube,koi]=await inTime(Promise.all([comp('advect'),comp('diverge'),comp('press'),comp('skin'),rend('light',F16),rend('shafts',F16),comp('project'),comp('motes'),rend('dots',F16,{b:add,p:'triangle-strip'}),rend('scene',F16),rend('grade',F16),rend('blur',F16,{c:{dx:1.9,dy:0}}),rend('blur',F16,{c:{dx:0,dy:1.9}}),rend('blur',F16,{c:{dx:6.5,dy:0}}),rend('blur',F16,{c:{dx:0,dy:6.5}}),rend('tube',fmt),rend('koi',F16,{b:over})]),60,'building the programs');
 const ctx=c.getContext('webgpu');if(!ctx)throw Error('no canvas');ctx.configure({device:dev,format:fmt,alphaMode:'opaque'});
 const smp=dev.createSampler({magFilter:'linear',minFilter:'linear'}),rep=dev.createSampler({magFilter:'linear',minFilter:'linear',addressModeU:'repeat',addressModeV:'repeat'}),ua=new Float32Array(160*4),ub=dev.createBuffer({size:ua.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),NP=20000+4096,pb=dev.createBuffer({size:NP*48,usage:GPUBufferUsage.STORAGE});
 // 256 x 256 random heights, whole numbers of 1/1024 so that half floats hold them exactly
 const nt=dev.createTexture({size:[256,256],format:'r16float',usage:TU.TEXTURE_BINDING|TU.COPY_DST}),half=x=>{if(!x)return 0;const e=Math.floor(Math.log2(x));return(e+15<<10)|Math.round((x/2**e-1)*1024)};dev.queue.writeTexture({texture:nt},Uint16Array.from({length:65536},()=>half(Math.floor(Math.random()*1024)/1024)),{bytesPerRow:512},[256,256]);const NZ=nt.createView();
 // the fluid itself: the volume of 65-fluid3d.js. window.__flat=1 brings back the flat one of release 1.0, for looking at the two side by side; its two programs are only built when asked for
 let f3=null;try{f3=makeFluid3D(dev)}catch(e){console.info('flat fluid:',e.message);BOOT.err('fluid: '+e.message)}BOOT.step('fluid');
 const none=dev.createTexture({size:[1,1,1],dimension:'3d',format:F16,usage:TU.TEXTURE_BINDING}).createView();let J3=f3?f3.vol.createView():none,old=null;
 const flatOnes=()=>old||(old={motes:dev.createComputePipeline({layout:'auto',label:'motes',compute:{module:mod('motes',{VOL:false}),entryPoint:'main'}}),scene:dev.createRenderPipeline({layout:'auto',label:'scene',vertex:{module:mod('scene',{VOL:false}),entryPoint:'vs'},fragment:{module:mod('scene',{VOL:false}),entryPoint:'fs',targets:[{format:F16}]},primitive:{topology:'triangle-list'}})});
 // the koi: their list of this frame, and their coats
 const kb=dev.createBuffer({size:koiBuf.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),ct=dev.createTexture({size:[512,512],mipLevelCount:5,format:'rgba8unorm',usage:TU.TEXTURE_BINDING|TU.COPY_DST}),fine=dev.createSampler({magFilter:'linear',minFilter:'linear',mipmapFilter:'linear'});koiLevels(coats()).forEach((d,i)=>dev.queue.writeTexture({texture:ct,mipLevel:i},d,{bytesPerRow:2048>>i},[512>>i,512>>i]));
 const CT=ct.createView(),fill=(s,usage)=>{const d=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),e=new Uint8Array(d.length+3&~3),b=dev.createBuffer({size:e.length,usage:usage|GPUBufferUsage.COPY_DST});e.set(d);dev.queue.writeBuffer(b,0,e);return b},km=fill(KOI_SHAPE,GPUBufferUsage.STORAGE),ki=fill(KOI_FACES,GPUBufferUsage.INDEX);
 let tx={},groups=new Map(),key='',flip=0,fl=0,spark=0;
 const T=(w,h,f,use)=>{const t=dev.createTexture({size:[Math.max(1,w),Math.max(1,h)],format:f,usage:use});return{t,v:t.createView(),w,h}};
 function alloc(){const k=[lw,lh,hw,hh,sscale].join();if(k===key)return;const same=key.split(',').slice(0,4).join()===k.split(',').slice(0,4).join();key=k;groups.clear();const R0=TU.TEXTURE_BINDING|TU.RENDER_ATTACHMENT,C0=TU.TEXTURE_BINDING|TU.STORAGE_BINDING;
  const mk=(n,...a)=>{if(tx[n])tx[n].t.destroy();tx[n]=T(...a)};mk('a',Math.ceil(lw*sscale),Math.ceil(lh*sscale),F16,R0);if(same)return;mk('g0',lw,lh,F16,R0);mk('g1',lw,lh,F16,R0);const a=Math.ceil(lw/2),b0=Math.ceil(lh/2),d=Math.ceil(lw/8),e=Math.ceil(lh/8);mk('b1',a,b0,F16,R0);mk('b2',a,b0,F16,R0);mk('c1',d,e,F16,R0);mk('c2',d,e,F16,R0);mk('k',hw,hh,'rgba8unorm',R0|TU.COPY_DST);inked='';{const o=onGlass(c.width/2,c.height/2);mk('d',o.width,o.height,'rgba8unorm',R0|TU.COPY_DST);dev.queue.copyExternalImageToTexture({source:o},{texture:tx.d.t},[o.width,o.height])}
  const m=Math.min(1,256/Math.max(W,H)*1.6),fw=Math.round(W*.36*Math.max(m,.2)/8)*8||8,fh=Math.round(H*.36*Math.max(m,.2)/8)*8||8;for(const n of['f0','f1','p0','p1'])mk(n,fw,fh,F16,C0);for(const n of['s0','s1'])mk(n,Math.ceil(W/SKIN.cell),Math.ceil(H/SKIN.cell),F16,C0);SKIN.quiet=99;if(!tx.l)mk('l',64,160,F16,R0);mk('h',Math.ceil(lw/5),Math.ceil(lh/5),F16,R0)}
 const bind=(p,id,r)=>{let g=groups.get(id);if(!g)groups.set(id,g=dev.createBindGroup({layout:p.getBindGroupLayout(0),entries:r.map(([b,x])=>({binding:b,resource:x}))}));return g};
 const U0=[0,{buffer:ub}];
 // is there really a picture? One of the first frames is read back; a black one, or a refusal, is not taken for a picture
 let seenN=0;function firstLight(){if(++seenN===4)window.__cap=o=>{let m=0;for(let i=0;i<o.d.length;i+=16)m=Math.max(m,o.d[i],o.d[i+1],o.d[i+2]);BOOT.step('picture '+o.w+'x'+o.h+', brightest '+m);if(m<12)plain('the picture stays black');else{BOOT.done=true;BOOT.show()}};
  if(seenN===6)setTimeout(()=>{if(!BOOT.done&&!dead)plain('no picture after 12 s')},12000)}
 let side0='',wheelR=0,inked='',busy=0,owed=0,held0=0,whirl=0,seenSpin=0,inkAt=0,inkDue=0,room=1,kickAt=9,kickBy=0,was=0,from={x:0,y:0,z:0},blow={x:0,y:0,age:9,by:0};const way=[];
 // how strong a speed is, 0 a weak throw, 1 a full one, by the arm's own ladder; squared, so half a load stays clearly less than a whole one
 const might=v=>clamp(Math.log(Math.max(v,1)/THROW.min)/Math.log(THROW.max/THROW.min),0,1),HOT=.30,STIR=.9; // seconds the thread glows, at most, and the fluid stays stirred // never queue frames faster than the chip can draw them
 return{dev,hits:[],draw(dt,real=dt){if(dead||!W)return;owed+=dt;held0+=real;this.busy=busy;if(busy>2)return;stats.drawn++;const ball=marbleHere(),shown=TURN.show;dt=owed;owed=0;real=held0;held0=0;alloc();if(f3){f3.real=dt;if(f3.fit(W-2*M,H-2*M,BACK)){J3=f3.vol.createView();groups.clear()}}const hits=ball?this.hits.splice(0,4):[];this.hits.length=0;dt=Math.min(dt,.034);
  const m_=lie(),mz=(EYE+b.z)/EYE; // mz: from the glass to the plane of the marble
  ua.fill(0);ua.set([W,H,t%900,dt, m_.x,m_.y,m_.r,room=ROUND.phase==='over'?room+(.92-room)*(1-Math.exp(-real*4)):dim, b.a,b.s,b.vx,b.vy, ...Array(12).fill(0), ...colA,glitch, ...colB,seed, lw,lh,cell,window.__clean||shown!==side0?0:Math.exp(-real*20), holder===null?0:1,calm?1:0,hits.length,wall.some(w=>w.d.some(x=>Math.abs(x)>.12))?1:0]);
  let i=0;for(const[id,f]of fing)if(i<4){ua.set([f.tx,f.ty,id!==holder?F:0,0],40+i*4);ua.set([f.vx,f.vy,F,1],56+i*4);ua.set([f.tx,f.ty,id!==holder?F:0,0],396+i*4);i++}
  rip.forEach((o,j)=>{if(o.a<1.6){ua.set([o.x,o.y,o.a,o.f],72+j*4);ua.set([o.wx,o.wy,o.wz,0],412+j*4)}});hits.forEach((h,j)=>{ua.set([h.x,h.y,h.f,h.n,h.nx,h.ny,spark,h.w?1:.35],88+j*8);spark=(spark+h.n)%4096});for(let n=0;n<N;n++)for(let k=0;k<4;k++)ua[120+n*4+k]=wall[k].d[n];
  // the way it came: a point every so often, the corners at the walls, and always where it is now
  {const v=Math.hypot(b.vx,b.vy,b.vz),h=might(v)**1.7,mine=holder!==null,now={x:b.x,y:b.y,z:b.z,age:0,h:v<900?0:mine?.26:.30+.70*h,w:v<900?0:mine?.12:.22+.55*h};
   for(const o of way)o.age+=real;blow.age+=real;kickAt+=real;
   if(!mine&&v>was*1.5&&v>THROW.min*.9){const q=might(v);if(q>.55){kickAt=0;kickBy=(q-.55)/.45}way.length=0;way.push({...from,age:0,h:now.h,w:now.w})}
   for(const o of hits)if(o.w&&o.n>0){way.unshift({x:o.wx-o.rx*R,y:o.wy-o.ry*R,z:o.wz-o.nz*R,age:0,h:Math.max(now.h,way[0]?way[0].h:0),w:Math.max(now.w,way[0]?way[0].w:0)});if(o.nz>0){const q=might(was);if(q>.15)blow={x:o.wx,y:o.wy,age:0,by:q**2.2*(calm?.5:1)}}}
   was=v;from={x:b.x,y:b.y,z:b.z};while(way.length&&way[way.length-1].age>STIR)way.pop();
   [now,...way].slice(0,14).forEach((o,i)=>{const k=EYE/Math.max(60,EYE+o.z),p={x:W/2+(o.x-W/2)*k,y:H/2+(o.y-H/2)*k,s:k},g=o.h*Math.max(0,1-o.age/(HOT*(.55+.45*o.h)))**1.5,s=o.w*Math.max(0,1-o.age/STIR);if(g>0||s>0)ua.set([p.x,p.y,R*p.s,Math.floor(clamp(g,0,1)*255)+Math.min(.99,Math.max(s,.001))],480+i*4)});
   if(now.w>0&&(!way.length||Math.hypot(way[0].x-b.x,way[0].y-b.y,way[0].z-b.z)>110)){way.unshift(now);if(way.length>13)way.length=13}
   ua.set([blow.x,blow.y,blow.age,blow.age<1.2?blow.by:0],536);const k=kickAt<.5&&!calm?.024*kickBy*Math.min(1,kickAt/.03)*Math.exp(-Math.max(0,kickAt-.03)/.075):0;ua.set([k,0,...countdown()],540)}
  ua.set(beam(flip),376);{const k=Math.exp(-dt*(holder!==null?7:1.2)),keep=(old,now)=>now*old<0||Math.abs(now)>=Math.abs(old*k)?now:old*k;seenSpin=keep(seenSpin,b.spin||0)}whirl=(whirl+(seenSpin?Math.sign(seenSpin)*(3+8*Math.abs(seenSpin)):0)*dt)%6.2831853;ua.set([seenSpin,whirl],380); // the eye keeps the whirl a little longer than the fluid lets it push
 ua.set([b.x,b.y,b.z,R],392);ua.set([...marA,0,...marB,0],428);
  ua[476]=game?Math.min(1,.35+(holder!==null?.65:0)+Math.hypot(b.vx,b.vy,b.vz)/900):0;ua[477]=hoop&&!hoop.won?Math.min(1,hoop.grow):0;ua[478]=holder!==null&&b.power>0?b.power:0;ua[479]=ringAt();ua[460]=BACK;ua[461]=hw;ua[462]=hh;{const o=hologram();if(o){ua.set([...o.at,o.open,...o.right,o.cell/HOLO.z,...o.up,o.a],464)}ua[463]=scoreOn>.02?1:0}
  
  // the hoop. 436: centre, ring; 440: axis, tube; 447: how far it has come, 451: its light. The wave of a pop. 452: centre, age; 456: axis, strength; 431: its ring; 435: bits of glass to throw now
  if(hoop){const g=clamp(hoop.grow,0,1.15),sh=hoop.won&&!calm?Math.max(0,1-SCORE.age/.14)*3.2:0,j=[0,1,2].map(()=>(Math.random()-.5)*2*sh);ua.set([...hoop.c.map((x,i)=>x+j[i]),hoop.Q*(.25+.75*g),...hoop.axis,hoop.T*Math.min(1,g*1.4),0,0,0,g,hoop.lit||0,0,0,hoop.hit*.7+.22+(hoop.won?.5+SCORE.age*5:Math.max(0,1-WAVE.age*2.4)*.6)],436)}
  {const w=wallClock(),f=words();ua[444]=w.n;ua[445]=w.light;ua[446]=w.alarm;if(f){ua[385]=f.typed;ua[386]=f.open;ua.set(f.box,388);ua[450]=f.half}}
  if(WAVE.age<1.8){ua.set([...WAVE.at,Math.max(WAVE.age,.0001),...WAVE.axis,WAVE.amp],452);ua[431]=WAVE.Q;ua[435]=WAVE.shards;WAVE.shards=0}
  const go=marbleLives()?Math.hypot(b.vx,b.vy,b.vz):0;inkDue=go>140?inkDue+Math.min(go*4,7000)*clamp((go-140)/300,0,1)*(calm?.4:1)*dt:0;const drops=Math.floor(inkDue);inkDue-=drops;ua[383]=inkAt;ua[387]=drops;ua[391]=b.vz;inkAt=(inkAt+drops)%INK;
  // the garden and the wheel's side: no marble, and nothing of it. Its place is taken by a lamp above the ceiling, which nobody sees; padO: light from above, no marble, the wheel's size; is the skin awake, one step of it
  if(shown!==side0){side0=shown;wheelR=shown==='wheel'?$('ring').offsetWidth/2/zoom:0}
  if(!ball){ua.set([W/2,-600,R,shown==='wheel'?.68:1,0,0,0,0,1,1,wheelR],4);ua[36]=ua[38]=0;ua.fill(0,40,88);ua.fill(0,412,428);ua.fill(0,380,384);ua[387]=ua[391]=0;ua.set([W*(.5+.22*Math.sin(t*.05)),-110,520+160*Math.sin(t*.037)],392);ua[435]=0;ua.fill(0,436,450);ua.fill(0,451,460);ua[463]=0;ua.fill(0,464,544);way.length=0;was=0;if(shown==='wheel')ua.fill(0,384,387)}
  // the fingers on the skin are those of 48-stir.js. Four even steps a picture, so it is the same sheet at any refresh rate
  {let n=0;if(shown==='garden')for(const f of dabs.values())if(f.down&&n<4){ua.set([f.x,f.y,F,0],40+n*4);ua.set([f.v[0],f.v[1],F,1],56+n*4);n++}SKIN.quiet=n?0:SKIN.quiet+real;SKIN.on=!ball&&SKIN.quiet<SKIN.rests;ua[16]=SKIN.on?1:0;ua[17]=dt/4}
  // the sun and the pads. padO[2]: how it leans, how far the dawn has come (points from the touched place), how strong; LN.w: steps along each line of sight
  {const L=PADS,k=DAWN.k,q=k*k*(3-2*k),[a,c]=LEAN(),at=DAWN.at||[W/2,30];ua[19]=Math.min(9,L.length);ua.set([a,c,DAWN.at?2600*(.12*k+.88*q):0,SUNS[shown]*Math.min(1,k*4)],20);ua[379]=lightSteps;if(shown==='garden')ua[7]=DAWN.dark+(1-DAWN.dark)*q;L.slice(0,9).forEach((p,i)=>ua.set([p.x,p.z,p.r,p.turn,p.tilt[0],p.tilt[1],p.dip,p.seed??i],544+i*8));RINGS.slice(0,6).forEach((o,i)=>o.age<6&&ua.set([o.x,o.z,o.age,o.f],616+i*4));ua[15]=at[0];ua[18]=at[1]}
  dev.queue.writeBuffer(ub,0,ua);if(inked!==written){dev.queue.copyExternalImageToTexture({source:hc},{texture:tx.k.t},[hw,hh]);inked=written} // copying is slow on phones: only when the lettering is another
  
  const vol=f3&&!window.__flat,en=dev.createCommandEncoder();
  const both=window.__both;if(f3&&(vol||both)){const fingers=[],live=marbleLives()?1:0;for(const f of fing.values())fingers.push({x:W/2+(f.tx-W/2)*mz,y:H/2+(f.ty-H/2)*mz,z:b.z,vx:f.vx*mz*.7,vy:f.vy*mz*.7,vz:0,r:F});fingers.push(...stirring()); // the garden's fingers, 48-stir.js
   f3.step(en,{dt,box:[M,M,W-M,H-M,BACK],corner:Math.min(R*.76,60),marble:marbleHere()?{x:b.x,y:b.y,z:b.z,vx:b.vx*live,vy:b.vy*live,vz:b.vz*live,r:R}:{},fingers,hits:hits.map(h=>({x:h.wx,y:h.wy,z:h.wz,nx:h.rx,ny:h.ry,nz:h.nz,f:h.f*(h.w?1:.35)}))})}
  const cp=en.beginComputePass(),run=(p,id,r,w,h=1)=>{if((window.__skip||[]).includes(p.label))return;cp.setPipeline(p);cp.setBindGroup(0,bind(p,id,r));cp.dispatchWorkgroups(w,h)},gx=Math.ceil(tx.f0.w/8),gy=Math.ceil(tx.f0.h/8);
  const A='f'+fl,B0='f'+(fl^1);if(!vol||both){run(advect,'ad'+fl,[U0,[1,smp],[2,tx[A].v],[3,tx[B0].v]],gx,gy);run(diverge,'di'+fl,[U0,[2,tx[B0].v],[3,tx.p0.v]],gx,gy);
  for(let n=0;n<18;n++)run(press,'pr'+(n&1),[U0,[2,tx['p'+(n&1)].v],[3,tx['p'+(n&1^1)].v]],gx,gy);run(project,'pj'+fl,[U0,[2,tx[B0].v],[3,tx[A].v],[4,tx.p0.v]],gx,gy);}
  if(SKIN.on)for(let n=0;n<4;n++)run(skin,'sk'+(n&1),[U0,[2,tx['s'+(n&1)].v],[3,tx['s'+(n&1^1)].v]],Math.ceil(tx.s0.w/8),Math.ceil(tx.s0.h/8));
  const P2=vol?{motes,scene}:flatOnes(),kind=vol?'v':'f';run(P2.motes,'mo'+kind,[U0,[1,smp],[2,tx[A].v],[3,{buffer:pb}],[4,J3]],Math.ceil(NP/64));cp.end();
  const pass=(view,load,fn)=>{const r=en.beginRenderPass({colorAttachments:[{view,loadOp:load,storeOp:'store',clearValue:[0,0,0,1]}]});fn(r);r.end()},tri=(r,p,id,e)=>{if((window.__skip||[]).includes(p.label))return;r.setPipeline(p);r.setBindGroup(0,bind(p,id,e));r.draw(3)};
  pass(tx.l.v,'clear',r=>tri(r,lightMap,'li',[U0]));pass(tx.h.v,'clear',r=>tri(r,shaftMap,'sh',[U0,[1,smp],[2,tx.l.v]]));
  pass(tx.a.v,'clear',r=>{tri(r,P2.scene,'sc'+kind,[U0,[1,smp],[2,tx.k.v],[3,tx[A].v],[4,J3],[5,NZ],[6,rep],[7,tx.s0.v],[8,tx.l.v],[9,tx.h.v]]);const nk=(window.__skip||[]).includes('koi')?0:koiList();if(nk){dev.queue.writeBuffer(kb,0,koiBuf,0,nk*48);r.setPipeline(koi);r.setBindGroup(0,bind(koi,'koi',[U0,[1,{buffer:kb}],[2,fine],[3,CT],[4,{buffer:km}],[5,tx.s0.v],[6,tx.l.v]]));r.setIndexBuffer(ki,'uint16');for(let i=0;i<nk;i++)r.drawIndexed(KOI_TRIS*3,1,koiBuf[i*48+38]?KOI_TRIS*3:0,0,i)}if((window.__skip||[]).includes('dots'))return;r.setPipeline(dots);r.setBindGroup(0,bind(dots,'do',[U0,[1,{buffer:pb}],[2,smp],[3,tx.s0.v],[4,tx.l.v]]));r.draw(4,NP)});
  flip^=1;const G='g'+flip,O='g'+(flip^1);pass(tx[G].v,'clear',r=>tri(r,grade,'gr'+flip,[U0,[1,smp],[2,tx.a.v],[3,tx[O].v]]));
  const bl=(o,s,p,id)=>pass(tx[o].v,'clear',r=>tri(r,p,id,[U0,[1,smp],[2,tx[s].v]]));bl('b1',G,blurX,'b1'+flip);bl('b2','b1',blurY,'b2');bl('c1','b2',wideX,'c1');bl('c2','c1',wideY,'c2');
  pass(ctx.getCurrentTexture().createView(),'clear',r=>tri(r,tube,'tu'+flip,[U0,[1,smp],[2,tx[G].v],[3,tx.b2.v],[4,tx.c2.v],[5,tx.d.v]]));
  // the still for a turn of the box: the same last step once more, into a canvas of its own (83-still.js)
  if(this.still){const g=this.still;this.still=null;try{g.width=c.width;g.height=c.height;const x=g.getContext('webgpu');x.configure({device:dev,format:fmt,alphaMode:'opaque'});pass(x.getCurrentTexture().createView(),'clear',r=>tri(r,tube,'tu'+flip,[]));this.gave=true}catch(e){BOOT.err('still: '+e.message)}}
  // test hook: read a finished frame back from the graphics chip
  let shot=null;if(window.__cap){const w=c.width,h=c.height,row=Math.ceil(w*4/256)*256,o=dev.createTexture({size:[w,h],format:fmt,usage:TU.RENDER_ATTACHMENT|TU.COPY_SRC});pass(o.createView(),'clear',r=>tri(r,tube,'tu'+flip,[]));shot={f:window.__cap,w,h,row,b:dev.createBuffer({size:row*h,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})};en.copyTextureToBuffer({texture:o},{buffer:shot.b,bytesPerRow:row},[w,h]);window.__cap=null}
  dev.queue.submit([en.finish()]);busy++;dev.queue.onSubmittedWorkDone().then(()=>busy--,()=>busy--);if(!BOOT.done)firstLight();if(shot)shot.b.mapAsync(GPUMapMode.READ).then(()=>shot.f({w:shot.w,h:shot.h,row:shot.row,bgra:fmt[0]==='b',d:new Uint8Array(shot.b.getMappedRange()).slice()}))}}}
