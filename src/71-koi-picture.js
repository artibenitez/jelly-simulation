// ---------- how the koi are drawn: light in the shape of a fish. 44-koi.js says where the eight joints of a spine are; here the shape of a carp (57-koi-mesh.js) is hung on them and bends as they bend
// It is laid over the finished room and lets some of it through. Where the marble goes through, the pieces near the hole fly apart, the rows slip, pale copies part from it, and all of it knits together as `blur` runs down
const KOI_MAX=40,koiBuf=new Float32Array(KOI_MAX*48);
// smaller and smaller pictures of the coats, each the mean of four dots of the last, so that the scales of a far fish melt instead of glittering. Four halvings: then a coat is still four rows high
function koiLevels(d){const L=[d];for(let n=256;n>=32;n/=2){const a=L[L.length-1],o=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let c=0;c<4;c++){const i=(y*2*n*2+x*2)*4+c;o[(y*n+x)*4+c]=(a[i]+a[i+4]+a[i+n*8]+a[i+n*8+4]+2)>>2}L.push(o)}return L}
WG.koi=`struct F{p:array<vec4f,8>,a:vec4f,b:vec4f,h:vec4f,g:vec4f}; // a: length, girth, coat, seed. b: presence, torn, tail nearer, the star of the end screen. h: where it was pierced. g: slip aside, light, how much of the marble's colour
@group(0) @binding(1) var<storage,read> K:array<F>;@group(0) @binding(2) var smp:sampler;@group(0) @binding(3) var coat:texture_2d<f32>;@group(0) @binding(4) var<storage,read> C:array<vec4u>;@group(0) @binding(5) var SK:texture_2d<f32>;@group(0) @binding(6) var LT:texture_2d<f32>;
fn sun(x:vec3f)->f32{let y=max(x.y-SF,0.);let q=vec2f(x.x-M-u.padO[2].x*y,x.z-u.padO[2].y*y)/vec2f(u.S.x-2.*M,u.ZD.x);let m=textureSampleLevel(LT,smp,q,0.);let k=y/u.S.y;return mix(mix(m.r,m.g,smoothstep(0.,.32,k)),m.b,smoothstep(.32,1.,k))*exp(-y*.0008)*smoothstep(0.,320.,u.padO[2].z-y*.85);} // how much sun a point of the room gets: straight up the sun's way to the surface, softer the deeper
fn slope(p:vec2f)->vec2f{let e=vec2f(4.5,0.);return vec2f(textureSampleLevel(SK,smp,(p+e.xy)/u.S,0.).r-textureSampleLevel(SK,smp,(p-e.xy)/u.S,0.).r,textureSampleLevel(SK,smp,(p+e.yx)/u.S,0.).r-textureSampleLevel(SK,smp,(p-e.yx)/u.S,0.).r)/9.;}
struct V{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) q:vec2f,@location(3) s:vec2f,@location(4) @interpolate(flat) i:u32,@location(5) wound:f32,@location(6) fin:vec2f,@location(7) m:vec3f}; // q: place on the coat. fin: how far out on a fin, and which ray. m: place on the shape, nose at -.5
// the coats: 512 x 512, a row of 64 for each of eight; columns 0..495 the body, the last 16 a fin
fn fur(k:f32,q:vec2f,l:f32)->vec4f{let e=.5*exp2(l);return textureSampleLevel(coat,smp,vec2f(clamp(q.x*496.,e,495.5-e)/512.,(k+clamp(q.y,e/64.,1.-e/64.))/8.),l);}
fn web(k:f32,q:vec2f,l:f32)->vec4f{let e=.5*exp2(l);return textureSampleLevel(coat,smp,vec2f((496.+clamp(q.x*16.,e,16.-e))/512.,(k+clamp(q.y,e/64.,1.-e/64.))/8.),l);}
fn spine(i:u32,s:f32)->vec3f{let x=clamp(s,0.,1.)*7.;let k=min(u32(x),6u);let f=x-f32(k);let b=K[i].p[k].xyz;let c=K[i].p[k+1u].xyz;var a=2.*b-c;if(k>0u){a=K[i].p[k-1u].xyz;}var d=2.*c-b;if(k<6u){d=K[i].p[k+2u].xyz;}
 return b+.5*f*(c-a+f*(2.*a-5.*b+4.*c-d+f*(3.*(b-c)+d-a)));}
struct A{o:vec3f,t:vec3f,u:vec3f,r:vec3f};
fn axes(i:u32,s:f32)->A{let o=spine(i,s);let t=normalize(spine(i,min(s+.04,1.))-spine(i,max(s-.04,0.))+vec3f(1e-4,0.,0.));var up=vec3f(0.,-1.,0.);up-=t*dot(up,t);if(dot(up,up)<.02){up=vec3f(0.,0.,-1.)-t*dot(vec3f(0.,0.,-1.),t);}up=normalize(up);return A(o,t,up,cross(t,up));}
@vertex fn vs(@builtin(vertex_index) n:u32,@builtin(instance_index) i:u32)->V{var o:V;let f=K[i];let L=f.a.x;let G=f.a.y;let sd=f.a.w*40.;let t=u.t;let c=C[n];let xy=unpack2x16snorm(c.x);let m=vec3f(xy,unpack2x16snorm(c.y).x);let fr=f32((c.y>>16u)&255u)/255.;let co=unpack4x8unorm(c.z);let nm=normalize(unpack4x8snorm(c.w).xyz);
 let S=L/.743;let s=min((m.x+.5)/.743,1.);let a=axes(i,s);let out=max(m.x-.243,0.)/.257;var P=a.o;var T=a.t; // the spine ends at the root of the tail
 if(out>0.){let turn=normalize(K[i].p[7].xyz-K[i].p[6].xyz)-normalize(K[i].p[6].xyz-K[i].p[5].xyz);T=normalize(a.t+turn*out*1.3);P+=T*out*.257*S*1.22+a.r*out*L*(.040*sin(t*2.6+sd-out*3.2+m.y*7.)+.022*sin(t*1.9+sd*2.-out*5.-m.y*12.))*out;} // the wide soft tail goes on bending
 P+=a.u*m.y*S*(.90+.18*out)+a.r*m.z*S;if(out<=0.){P+=a.r*fr*fr*G*.10*sin(t*2.1+sd-m.x*14.);if(m.y<0.){P-=a.u*fr*fr*G*.30*sin(t*1.7+sd-1.);}} // the fins breathe
 let N=normalize(T*nm.x+a.u*nm.y+a.r*nm.z);
 // torn: the body swells away from the hole, and comes home as it heals
 let bl=f.b.y;let cc=a.o;let near=exp(-dot(cc-f.h.xyz,cc-f.h.xyz)/(L*L*.032));
 if(bl>.003){P+=normalize(P-f.h.xyz+vec3f(.01))*near*bl*bl*G*(.45+.35*sin(m.x*61.+t*13.)*sin(m.y*47.-t*9.));}
 let sc=on(P);var w=sc.xy;if(u.padO[1].x>0.&&P.z>-60.){w+=slope(w)*SKB;}o.wound=bl*near;
 if(bl>.003){let y=floor(w.y/(11.*sc.z+3.));let j=hs(vec2f(y,floor(t*11.)))-.5;w.x+=(j*.35+.5*sin(w.y*.23+t*19.)*.5)*bl*bl*(.4+near)*(6.+20.*sc.z);w+=f.g.xy*(8.+26.*sc.z);}
 let ck=CAM+P.z;o.p=vec4f(w.x/u.S.x*2.-1.,1.-w.y/u.S.y*2.,0.,1.);if(ck<60.){o.p=vec4f(3.,3.,0.,1.);}o.w=P;o.n=N;o.q=co.xy;o.fin=vec2f(fr,co.z);o.m=m;o.s=w;o.i=i;return o;}
// torn, the whole fish goes out of focus: soft copies of it slide apart and back (koiList), its coat runs, and it is drawn in fine squares, a few of them missing near the hole
@fragment fn fs(o:V)->@location(0) vec4f{let f=K[o.i];let bl=f.b.y;let qx=dpdx(o.q);let qy=dpdy(o.q);let sx=dpdx(o.s.x);let sy=dpdy(o.s.y);let gx=dpdx(o.fin);let gy=dpdy(o.fin);
 var Q=o.q;var cube=1.;var gone=0.;if(bl>.003){let B=1.8+1.2*smoothstep(.1,.7,bl);let id=floor(o.s/B);let c=(id+.5)*B-o.s;Q=o.q+qx*c.x/max(abs(sx),1e-4)*sign(sx)+qy*c.y/max(abs(sy),1e-4)*sign(sy);let tick=floor(u.t*11.);let h=hs(id+vec2f(tick*3.7,tick*1.9+f.a.w*31.));cube=mix(1.,.80+.50*h*h,min(bl*1.6,1.));gone=step(h,bl*bl*.10+o.wound*.22);}let e=ey();let vd=normalize(e-o.w);let N=normalize(o.n);let fc=dot(N,vd);if(fc<0.){discard;}let fw=smoothstep(.02,.16,o.fin.x);let t=u.t;
 let near=smoothstep(.42,.95,CAM/(CAM+o.w.z));let lens=smoothstep(-150.,-330.,o.w.z);let kd=floor(f.a.z+.5);
 // torn, the coat runs: three looks at it, drawn apart along the body
 let tz=vec2f(496.,64.);let lod=clamp(.5*log2(max(dot(qx*tz,qx*tz),dot(qy*tz,qy*tz))+1e-6)-.80+bl*1.6,0.,4.);Q.x+=.045*(f.a.w-.5)*sin(3.14159*max(Q.x-.34,0.)/.66); // two of one coat are not twins: behind the gill the pattern sits a little farther on or back
 var tx=fur(kd,Q,lod);let soft=fur(kd,Q,min(lod+2.2,4.));let grain=clamp(1.+(tx.r*(1.-.5*tx.b)-soft.r*(1.-.5*soft.b))*mix(1.2,3.4,near)*(1.-bl),.25,1.9); // each scale stands out from its neighbours, whatever the patch

 if(bl>.01||lens>.01){let d=bl*.075+lens*.035;tx=(tx+fur(kd,Q+vec2f(d,0.),lod)+fur(kd,Q-vec2f(d,0.),lod))/3.;}
 let fz=vec2f(16.,64.);let tf=web(kd,o.fin,clamp(.5*log2(max(dot(gx*fz,gx*fz),dot(gy*fz,gy*fz))+1e-6)-.5,0.,2.5));
 let lm=u.wb.xyz-o.w;let ll=length(lm);let glow=exp(-max(ll-u.wb.w,0.)*.011);
 var I=0.;var a=0.;
 {let rim=pow(1.-min(fc,1.),2.6);let top=max(dot(N,normalize(vec3f(-.35,-.85,-.40))),0.);
  let sun=pow(.5+.5*sin(o.w.x*.055+2.1*sin(o.w.z*.031+t*.7)+1.7*sin(o.w.y*.043-t*.5)),7.); // light through moving water, on their backs
  let head=1.-smoothstep(.29,.36,o.q.x);let li=grain*tx.r*sqrt(tx.r)*(1.-min(mix(.45,1.15,near)*tx.b,.70)); // scales and gill: a dark net on the light
  I=li*(.05+.13*fc+.78*top*top+.14*top+sun*max(-N.y,0.)*.42+glow*(.06+.40*max(dot(N,lm/max(ll,1.)),0.)))+tx.b*(.03+.40*rim)+rim*.46+li*near*(.05+.15*fc)*(1.+.35*head)+pow(max(dot(reflect(-vd,N),normalize(vec3f(-.35,-.85,-.40))),0.),18.)*.55;
  let end=1.-.55*smoothstep(.90,1.,o.q.x);I*=end;a=tx.a*.72*end;a*=mix(1.,smoothstep(0.,.55,fc),lens); // right at the lens the outline melts
  let hold=1.-.35*o.fin.x;I=mix(I,tf.r*tf.a*(.98+.25*glow)*hold+.06*tf.a+rim*.10,fw);a=mix(a,tf.a*.50,fw);tx=mix(tx,tf,fw);
  // on the shape itself: the slit of the mouth, and the eye, small and dark, its rim no brighter than the head around it, one faint glint
  let mx=clamp(o.m.x,-.5,-.462);let mo=length(o.m.xy-vec2f(mx,-.012-.55*(mx+.5)));I*=1.-.85*exp(-mo*mo*26000.);
  let ed=(o.m.xy-vec2f(-.407,.012))/.020;let er=length(ed);if(er<1.3){let y0=mix(.02,clamp(I*.75+.05,.24,.42),smoothstep(.62,.90,er))+.34*exp(-dot(ed-vec2f(-.22,.28),ed-vec2f(-.22,.28))*24.);let k=smoothstep(1.,1.3,er);I=mix(y0,I,k);a=max(a,.85*(1.-k));tx=mix(vec4f(1.,0.,0.,1.),tx,k);}}
 // it is a hologram: fine lines that climb, a brighter one that passes from head to tail, a breath of unrest
 I*=mix(.80,.91,near)+mix(.28,.13,near)*smoothstep(.25,.75,abs(fract(o.s.y/5.2-t*.9)*2.-1.));{let sw=o.q.x-fract(t*.11+f.a.w)*2.2+.4;I+=exp(-sw*sw*900.)*.16*tx.a*(1.-fw);}I*=.95+.05*sin(t*43.+f.a.w*50.);
 // torn: squares drop out, those round the hole burn
 if(bl>.003){if(gone>.5){discard;}I*=cube*(1.+o.wound*.35+bl*.10);a*=1.-.45*o.wound;}
 // far ones sink into the dark; very near ones, coming past your head, go thin
 let z=o.w.z;let deep=exp(-max(z,0.)*.00062);var vis=f.b.x*f.g.z*smoothstep(-400.,-250.,z);
 // never over the hoop or the ring: behind them it is hidden, before them it steps back
 let mb=on(u.wb.xyz);let rs=u.wb.w*mb.z;let d=length(o.s-mb.xy);let ins=1.-smoothstep(rs-1.,rs+.8,d);let hid=step(u.wb.z-u.wb.w*sqrt(max(1.-d*d/(rs*rs),0.)),z);vis*=1.-ins*mix(.80,1.,hid);if(u.X.z>0.){vis*=1.-.85*exp(-max(abs(d-u.X.w)-3.,0.)*.30);}
 if(u.HF.w>.02){let hc=on(u.HC.xyz);let l=abs(length(o.s-hc.xy)-u.HC.w*hc.z)-u.HA.w*hc.z;let fr=step(z,u.HC.z);vis*=1.-(1.-smoothstep(.3,1.8,l))*mix(1.,.85,fr);vis*=1.-.45*fr*exp(-max(l,0.)*.09);}
 // the walls are open to them: what is outside is not there, and where a body goes through, the wall lights a thin line round it
 if(z>0.){let iw=min(-sdb(o.w.xy),u.ZD.x-z)+f.b.w*1e3;vis*=smoothstep(0.,2.5,iw);I+=.75*exp(-max(iw,0.)*.42)*tx.a;}
 let T=clamp(tx.g*(.35+.65*tx.a)*1.0+f.g.w*.8+glow*.35,0.,1.);I=I*mix(1.,.86,tx.g)*mix(deep*mix(.45,1.,u.fl),.80,f.b.w)+shell(o.w)*.25*tx.a;I*=1.+(.85*(1.-near)-.12*near)*u.padO[0].x;{let s=sun(o.w);let day=mix(1.,.52+.95*s,u.padO[2].w);let night=u.padO[0].y*.593/mix(.45,1.,u.fl);I=I*max(day,night)+u.padO[2].w*s*.16*max(-N.y,0.)*tx.a;} // in a shaft its back lights up, in a pad's shade it goes dark; but never darker than its own glow in the night before the dawn, so that no light takes light away (.593: mix(.45,1.,DAWN.dark))
 a=clamp(a*vis,0.,1.);
 return vec4f(I*vis,mix(.10,.75,1.-deep)*a,T*a,a);}`;
// the star of the end screen: one bright koi that swims slow rounds inside the ring of the card, always in the room under the figures, near you one way and farther off on the way back. It bends along its own way, and only the picture knows it
const STAR={f:null,at:null,key:''};
function star(){if(ROUND.phase!=='over'||$('end').hidden){STAR.f=null;return null}
 const key=W+','+H+','+offX+','+offY;if(!STAR.f||STAR.key!==key){const e=$('endhoop').getBoundingClientRect(),c0=$('stage').getBoundingClientRect(),z=230,k=(EYE+z)/EYE,x=(e.left+e.width/2-c0.left-offX)/zoom,y=(e.top+e.height/2-c0.top-offY)/zoom,r=e.width*.44/zoom*k;
  STAR.key=key;STAR.at=[W/2+(x-W/2)*k,H/2+(y-H/2)*k,z,r];if(!STAR.f){STAR.f={p:new Float32Array(24),kind:[0,2,1,7][score%4],seed:.5,fade:0,blur:0,hit:[0,0,0],star:true}}STAR.f.len=r*.86;STAR.f.girth=STAR.f.len*.13}
 const f=STAR.f,[cx,cy,cz,r]=STAR.at,low=.69,way=a=>{const z=cz-r*.55*Math.sin(a),k=(EYE+z)/(EYE+cz);return[cx-r*.50*Math.cos(a),cy+(low+.05*Math.sin(a))*r*(k*.55+.45),z]},slope=a=>Math.hypot(r*.50*Math.sin(a),r*.55*Math.cos(a));
 f.fade=clamp(ROUND.age*3,0,1);const m=ROUND.age*(calm?.22:.40)-.45;let a=m+.35*Math.cos(m)+Math.PI/2-.35; // broadside, close by, from the first second; slower where it is near
 for(let i=0;i<8;i++){const q=way(a),n=way(a+.02),dx=n[0]-q[0],dz=n[2]-q[2],l=Math.hypot(dx,dz)||1,w=f.len*.050*(i/7)**1.4*Math.sin(t*3.1-i*.72);f.p.set([q[0]-dz/l*w,q[1],q[2]+dx/l*w],i*3);a-=f.len/7/slope(a)}
 return f}
// the list for this frame: far ones first; a torn one brings pale copies, two of them in the marble's colour, that part from it and come home
function koiList(){let n=0;const s=star(),L=s?[...KOI,s]:KOI,put=(f,x,y,l,m)=>{if(n>=KOI_MAX)return;const o=n++*48,p=f.p,e=(i)=>Math.hypot(p[i*3]-W/2,p[i*3+1]-H/2,p[i*3+2]+EYE);for(let i=0;i<8;i++)koiBuf.set([p[i*3],p[i*3+1],p[i*3+2],0],o+i*4);const h=f.hit||[0,0,0];koiBuf.set([f.len,f.girth,f.kind,f.seed, f.fade,f.blur,e(7)>e(0)?1:0,f.star?1:0, h[0],h[1],h[2],0, x,y,l,m],o+32)};
 for(const f of[...L].filter(f=>f.fade>.01).sort((a,b)=>b.p[11]-a.p[11])){const u=clamp(f.blur,0,1);if(u>.02){const e=u*u*(3-2*u),k=calm?.5:1,n=thrift<1&&koiDetail>.7?3:koiDetail>.3?2:1; // the blur: pairs of copies, wider and paler outward, trembling; the outer pair in the marble's colour
  for(let i=n;i>0;i--){const w=e*i/n*(.92+.08*Math.sin(t*23+i*2+f.seed*9)),l=k*Math.min(1,u*2.2)*(.34-.07*i);put(f,-w,.16*w*Math.sin(t*9+i),l,i===n?1:0);put(f,w,-.16*w*Math.sin(t*9+i),l,i===n?1:0)}}put(f,0,0,(1-.45*u)*(s&&!f.star?.6:1),0)}
 return n}
