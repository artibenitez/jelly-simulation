// ---------- how the koi are drawn: light in the shape of a fish. 44-koi.js says where the eight joints of a spine are; here a small mesh is hung on them, all of it reckoned on the chip from nothing but the number of the corner: a body of rings, two barbels, five fins and the tail
// It is laid over the finished room and lets some of it through. Where the marble goes through, the pieces near the hole fly apart, the rows slip, pale copies part from it, and all of it knits together as `blur` runs down
const KOI_ROWS=22,KOI_ROUND=12,KOI_CELLS=KOI_ROWS*KOI_ROUND+4+8+50+18+9+30+96,KOI_MAX=40,koiBuf=new Float32Array(KOI_MAX*48);
WG.koi=`struct F{p:array<vec4f,8>,a:vec4f,b:vec4f,h:vec4f,g:vec4f}; // a: length, girth, coat, seed. b: presence, torn, tail nearer, unused. h: where it was pierced. g: slip aside, light, how much of the marble's colour
@group(0) @binding(1) var<storage,read> K:array<F>;@group(0) @binding(2) var smp:sampler;@group(0) @binding(3) var coat:texture_2d<f32>;
struct V{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) q:vec2f,@location(3) s:vec2f,@location(4) @interpolate(flat) i:vec2u,@location(5) wound:f32};
const NC=${KOI_CELLS}u;const BR=${KOI_ROWS}u;const BC=${KOI_ROUND}u;
fn h3(c:f32,s:f32)->vec3f{return fract(sin(vec3f(c*12.99+s,c*78.23+s*3.1,c*37.72+s*7.7))*43758.5);}
fn spine(i:u32,s:f32)->vec3f{let x=clamp(s,0.,1.)*7.;let k=min(u32(x),6u);let f=x-f32(k);let b=K[i].p[k].xyz;let c=K[i].p[k+1u].xyz;var a=2.*b-c;if(k>0u){a=K[i].p[k-1u].xyz;}var d=2.*c-b;if(k<6u){d=K[i].p[k+2u].xyz;}
 return b+.5*f*(c-a+f*(2.*a-5.*b+4.*c-d+f*(3.*(b-c)+d-a)));}
struct A{o:vec3f,t:vec3f,u:vec3f,r:vec3f};
fn axes(i:u32,s:f32)->A{let o=spine(i,s);let t=normalize(spine(i,min(s+.04,1.))-spine(i,max(s-.04,0.))+vec3f(1e-4,0.,0.));var up=vec3f(0.,-1.,0.);up-=t*dot(up,t);if(dot(up,up)<.02){up=vec3f(0.,0.,-1.)-t*dot(vec3f(0.,0.,-1.),t);}up=normalize(up);return A(o,t,up,cross(t,up));}
// half its height along the body, as a share of the girth: a round snout, the shoulder at a third, a strong root of the tail
fn prof(s:f32)->f32{let r=1.-pow(1.-min(s/.36,1.),1.75);return pow(max(r,0.),.80)*mix(1.,.29,pow(smoothstep(.32,.97,s),.95));}
@vertex fn vs(@builtin(vertex_index) n:u32,@builtin(instance_index) i:u32)->V{var o:V;let f=K[i];let L=f.a.x;let G=f.a.y;let sd=f.a.w*40.;let t=u.t;var c=n/6u;let rev=f.b.z>.5;if(rev){c=NC-1u-c;} // what is farther is drawn first
 let k=n%6u;let e=vec2f(f32(k==1u||k==3u||k==4u),f32(k==2u||k==4u||k==5u));var P=vec3f(0.);var N=vec3f(0.);var q=vec2f(0.);var kind=1u;var row=0.;var m=c;let eyes=select(2u+BR*BC,0u,rev); // the eyes, last over the body whichever end is nearer
 if(c<2u||(c>=2u+BR*BC&&c<4u+BR*BC)){if(c<eyes||c>eyes+1u){o.p=vec4f(3.,3.,0.,1.);return o;}let side=select(-1.,1.,c==eyes);let a=axes(i,.088);row=.088;let w=prof(.088)*G;let out=normalize(a.r*side+a.u*.22-a.t*.38);let c0=a.o+a.r*side*w*.80+a.u*w*.24;let vd=normalize(ey()-c0);
  let ex=normalize(cross(vec3f(0.,1.,0.),vd));let ey2=cross(vd,ex);let z=G*.155*smoothstep(-.42,-.02,dot(out,vd));P=c0+vd*G*.05+(ex*(e.x-.5)+ey2*(e.y-.5))*2.*z;q=e*2.-1.;N=vd;kind=3u;}
 else{m=c-2u;if(c>=4u+BR*BC){m=c-4u;}
 if(m<BR*BC){let g=vec2f(f32(m/BC),f32(m%BC));let x=(g.x+e.x)/f32(BR);let s=x*(.55+.45*x);row=g.x/f32(BR);let an=(g.y+e.y)/f32(BC)*6.28318;let a=axes(i,s);let ca=cos(an);let sa=sin(an);let h=prof(s)*G*select(1.,1.10,ca<0.);let w=prof(s)*G*(.70+.16*exp(-pow((s-.15)*7.,2.)));
  P=a.o+a.u*ca*h+a.r*sa*w;let sl=(prof(min(s+.02,1.))-prof(max(s-.02,0.)))*G/(.04*L);N=normalize(normalize(a.u*ca*w+a.r*sa*h+a.u*1e-4)-a.t*sl);q=vec2f(s,abs(1.-abs(1.-(g.y+e.y)/f32(BC)*2.)));kind=0u;}
 else{m-=BR*BC;var side=0.;
  if(m<8u){side=select(-1.,1.,m<4u);let r=(f32(m%4u)+e.x)/4.;let a=axes(i,.035);let l=L*.115;row=.03;P=a.o-a.u*G*.16+a.r*side*G*.20-a.t*l*r*.45-a.u*l*r*(.55+.25*r)+a.r*side*l*r*(.5+.12*sin(t*2.+sd+side))+a.u*(e.y-.5)*L*.017*(1.-r*.6);q=vec2f(r,.5);kind=2u;}
  else{m-=8u;var cols=1u;var part=0u; // each fin: q.x root to tip, q.y across its rays
   if(m<50u){part=1u;cols=5u;side=select(-1.,1.,m<25u);m=m%25u;}else if(m<68u){m-=50u;part=2u;cols=3u;side=select(-1.,1.,m<9u);m=m%9u;}else if(m<77u){m-=68u;part=3u;cols=3u;}else if(m<107u){m-=77u;part=4u;cols=10u;}else{m-=107u;part=5u;cols=12u;}
   let y=(f32(m%cols)+e.y)/f32(cols);let nr=select(select(3.,5.,part==1u),8.,part==5u);let r=(f32(m/cols)+e.x)/nr;q=vec2f(r,y);
   if(part==1u){let a=axes(i,.245);row=.245;let beat=sin(t*1.7+sd)*.22+.1;let an=mix(.05,1.25,y);let out=normalize(a.r*side*(.85-beat*.3)-a.u*(.42+beat));P=a.o-a.u*G*.42+a.r*side*G*.55+(out*cos(an)+a.t*sin(an))*r*L*.235*(.80+.35*sin(y*3.14))-a.u*r*r*G*.18*sin(t*1.7+sd-1.);N=a.u;}
   else if(part==2u){let a=axes(i,.53);row=.53;let an=mix(.25,1.25,y);P=a.o-a.u*G*.78+a.r*side*G*.28+(normalize(a.r*side*.6-a.u*.8)*cos(an)+a.t*sin(an))*r*L*.10;N=a.r;}
   else if(part==3u){let a=axes(i,.76+y*.09);row=.8;P=a.o-a.u*(prof(.76+y*.09)*G*.92+r*L*.085*(1.-.45*y))+a.t*r*L*.055;N=a.r;}
   else if(part==4u){let s=.31+y*.38;let a=axes(i,s);row=s;let hi=G*(.62*smoothstep(0.,.14,y)*(1.-.62*y)+.10);P=a.o+a.u*(prof(s)*G*.94+r*hi)+a.t*r*hi*.75+a.r*r*r*G*.10*sin(t*2.1+sd-y*5.);N=a.r;}
   else{let a=axes(i,1.);row=1.;let b=y*2.-1.;let turn=normalize(K[i].p[7].xyz-K[i].p[6].xyz)-normalize(K[i].p[6].xyz-K[i].p[5].xyz);let d=normalize(a.t+turn*r*1.3);let an=b*(.52+.20*r);let l=L*.47*(.50+.48*pow(abs(b),1.25))*r; // the wide soft tail: it goes on bending where the spine stops
    P=a.o-a.t*L*.02+d*cos(an)*l+a.u*(sin(an)*l+b*G*.24)+a.r*r*L*(.040*sin(t*2.6+sd-r*3.2+b*1.7)+.022*sin(t*1.9+sd*2.-r*5.-b*3.));N=a.r;}
  }}}
 // torn: pieces near the hole fly outward and hang there, nearer to home the more it has healed
 let bl=f.b.y;let cc=spine(i,row);let near=exp(-dot(cc-f.h.xyz,cc-f.h.xyz)/(L*L*.032));let z3=h3(f32(c),floor(f.a.w*97.));
 if(bl>.003){let away=normalize(P-f.h.xyz+vec3f(.01));P+=(normalize(cc-f.h.xyz+(z3-.5)*G*4.)*(.15+2.1*z3.x*z3.x*z3.y)+away*.35)*near*bl*bl*G*(1.0+f.g.w*1.2);}
 let sc=on(P);var w=sc.xy;o.wound=bl*near;
 if(bl>.003){let y=floor(w.y/(11.*sc.z+3.));let j=hs(vec2f(y,floor(t*11.)))-.5;w.x+=(j*.35+.5*sin(w.y*.23+t*19.)*.5)*bl*bl*(.4+near)*(6.+20.*sc.z);w+=f.g.xy*(8.+26.*sc.z);}
 let ck=CAM+P.z;o.p=vec4f(w.x/u.S.x*2.-1.,1.-w.y/u.S.y*2.,0.,1.);if(ck<60.){o.p=vec4f(3.,3.,0.,1.);}o.w=P;o.n=N;o.q=q;o.s=w;o.i=vec2u(i,kind);return o;}
// torn, the whole fish goes out of focus: soft copies of it slide apart and back (koiList), its coat runs, and it is drawn in fine squares, a few of them missing near the hole
@fragment fn fs(o:V)->@location(0) vec4f{let f=K[o.i.x];let bl=f.b.y;let qx=dpdx(o.q);let qy=dpdy(o.q);let sx=dpdx(o.s.x);let sy=dpdy(o.s.y);
 var Q=o.q;var cube=1.;var gone=0.;if(bl>.003){let B=2.+2.*smoothstep(.1,.7,bl);let id=floor(o.s/B);let c=(id+.5)*B-o.s;Q=o.q+qx*c.x/max(abs(sx),1e-4)*sign(sx)+qy*c.y/max(abs(sy),1e-4)*sign(sy);let tick=floor(u.t*11.);let h=hs(id+vec2f(tick*3.7,tick*1.9+f.a.w*31.));cube=mix(1.,.70+.75*h*h,min(bl*1.6,1.));gone=step(h,bl*bl*.10+o.wound*.22);}let e=ey();let vd=normalize(e-o.w);let N=normalize(o.n);let fc=dot(N,vd);if(o.i.y==0u&&fc<0.){discard;}let t=u.t;
 let near=smoothstep(.42,.95,CAM/(CAM+o.w.z));let lens=smoothstep(-150.,-330.,o.w.z);let row=(floor(f.a.z+.5)+clamp(Q.y,.012,.988))/4.;var tx:vec4f;
 // torn, the coat runs: three looks at it, drawn apart along the body
 if(o.i.y==0u){let x=.5/256.+Q.x*247./256.;tx=textureSampleLevel(coat,smp,vec2f(x,row),0.);if(bl>.01||lens>.01){let d=bl*.075+lens*.035;tx=(tx+textureSampleLevel(coat,smp,vec2f(clamp(x+d,.002,.966),row),0.)+textureSampleLevel(coat,smp,vec2f(clamp(x-d,.002,.966),row),0.))/3.;}}
 else{tx=textureSampleLevel(coat,smp,vec2f((248.5+Q.x*7.)/256.,row),0.);if(o.i.y==2u){tx=vec4f(.75,0.,.2,.7*(1.-Q.x*.6));}}
 let lm=u.wb.xyz-o.w;let ll=length(lm);let glow=exp(-max(ll-u.wb.w,0.)*.011);
 var I=0.;var a=0.;
 if(o.i.y==3u){let l=length(o.q);if(l>1.){discard;}I=mix(.03,.62,smoothstep(.50,.62,l)*(1.-smoothstep(.78,1.,l)*.75))+.9*exp(-dot(o.q-vec2f(-.24,-.28),o.q-vec2f(-.24,-.28))*40.);a=.9*(1.-smoothstep(.86,1.,l));tx=vec4f(1.,0.,0.,1.);} // an eye: a dark bead in a bright ring, one glint
 else
 if(o.i.y==0u){let rim=pow(1.-min(fc,1.),2.6);let top=max(dot(N,normalize(vec3f(-.35,-.85,-.40))),0.);
  let web=pow(.5+.5*sin(o.w.x*.055+2.1*sin(o.w.z*.031+t*.7)+1.7*sin(o.w.y*.043-t*.5)),7.); // light through moving water, on their backs
  let head=1.-smoothstep(.15,.23,o.q.x);let li=tx.r*sqrt(tx.r)*(1.-min(mix(.35,1.35,near)*tx.b,.72)); // scales and gill: a dark net on the light
  I=li*(.05+.13*fc+.78*top*top+.14*top+web*max(-N.y,0.)*.42+glow*(.06+.40*max(dot(N,lm/max(ll,1.)),0.)))+tx.b*(.03+.40*rim)+rim*.46+li*head*near*(.10+.30*fc)+pow(max(dot(reflect(-vd,N),normalize(vec3f(-.35,-.85,-.40))),0.),18.)*.55;
  let end=1.-.7*smoothstep(.90,1.,o.q.x);I*=end;a=tx.a*.72*end;
  let sn=o.q.x;I=mix(I,.02,(1.-smoothstep(.010,.020,sn))*.9);I+=.34*exp(-pow((sn-.030)/.008,2.))*(1.-lens);a*=mix(1.,smoothstep(0.,.55,fc),lens);
  let ed=vec2f((o.q.x-.077)*1.7,(o.q.y-.38)*.42)/.032;let er=length(ed);if(er<1.25){let ey0=mix(.03,.95,smoothstep(.55,.70,er)*(1.-smoothstep(1.,1.25,er)*.8))+.9*exp(-dot(ed-vec2f(-.22,-.25),ed-vec2f(-.22,-.25))*22.);I=mix(ey0,I,smoothstep(1.05,1.25,er));a=max(a,.8);}} // the eye: a dark bead in a bright ring, one glint. Above: the mouth, dark, with pale lips; right at the lens the outline melts
 else{let hold=1.-.35*o.q.x;I=tx.r*tx.a*(.98+.25*glow)*hold+.06*tx.a;a=tx.a*.50;}
 // it is a hologram: fine lines that climb, a brighter one that passes from head to tail, a breath of unrest
 I*=.80+.28*smoothstep(.25,.75,abs(fract(o.s.y/5.2-t*.9)*2.-1.));if(o.i.y==0u){let sw=o.q.x-fract(t*.11+f.a.w)*2.2+.4;I+=exp(-sw*sw*900.)*.16*tx.a;}I*=.95+.05*sin(t*43.+f.a.w*50.);
 // torn: squares drop out, those round the hole burn
 if(bl>.003){if(gone>.5){discard;}I*=cube*(1.+o.wound*.9+bl*.45);a*=1.-.45*o.wound;}
 // far ones sink into the dark; very near ones, coming past your head, go thin
 let z=o.w.z;let deep=exp(-max(z,0.)*.00062);var vis=f.b.x*f.g.z*smoothstep(-400.,-250.,z);
 // never over the hoop or the ring: behind them it is hidden, before them it steps back
 let mb=on(u.wb.xyz);let rs=u.wb.w*mb.z;let d=length(o.s-mb.xy);let ins=1.-smoothstep(rs-1.,rs+.8,d);let hid=step(u.wb.z-u.wb.w*sqrt(max(1.-d*d/(rs*rs),0.)),z);vis*=1.-ins*mix(.80,1.,hid);if(u.X.z>0.){vis*=1.-.85*exp(-max(abs(d-u.X.w)-3.,0.)*.30);}
 if(u.HF.w>.02){let hc=on(u.HC.xyz);let l=abs(length(o.s-hc.xy)-u.HC.w*hc.z)-u.HA.w*hc.z;let fr=step(z,u.HC.z);vis*=1.-(1.-smoothstep(.3,1.8,l))*mix(1.,.85,fr);vis*=1.-.45*fr*exp(-max(l,0.)*.09);}
 // the walls are open to them: what is outside is not there, and where a body goes through, the wall lights a thin line round it
 if(z>0.){let iw=min(-sdb(o.w.xy),u.ZD.x-z);vis*=smoothstep(0.,2.5,iw);I+=.75*exp(-max(iw,0.)*.42)*tx.a;}
 let T=clamp(tx.g*(.35+.65*tx.a)*1.0+f.g.w*.8+glow*.35,0.,1.);I=I*mix(1.,.86,tx.g)*deep*mix(.45,1.,u.fl)+shell(o.w)*.25*tx.a;a=clamp(a*vis,0.,1.);
 return vec4f(I*vis,mix(.10,.75,1.-deep)*a,T*a,a);}`;
// the list for this frame: far ones first; a torn one brings pale copies, two of them in the marble's colour, that part from it and come home
function koiList(){let n=0;const L=typeof KOI==='undefined'?[]:KOI,put=(f,x,y,l,m)=>{if(n>=KOI_MAX)return;const o=n++*48,p=f.p,e=(i)=>Math.hypot(p[i*3]-W/2,p[i*3+1]-H/2,p[i*3+2]+EYE);for(let i=0;i<8;i++)koiBuf.set([p[i*3],p[i*3+1],p[i*3+2],0],o+i*4);const h=f.hit||[0,0,0];koiBuf.set([f.len,f.girth,f.kind,f.seed, f.fade,f.blur,e(7)>e(0)?1:0,0, h[0],h[1],h[2],0, x,y,l,m],o+32)};
 for(const f of[...L].filter(f=>f.fade>.01).sort((a,b)=>b.p[11]-a.p[11])){const u=clamp(f.blur,0,1);if(u>.02){const e=u*u*(3-2*u),k=calm?.5:1,n=thrift<1&&koiDetail>.7?3:koiDetail>.3?2:1; // the blur: pairs of copies, wider and paler outward, trembling; the outer pair in the marble's colour
  for(let i=n;i>0;i--){const w=e*i/n*(.92+.08*Math.sin(t*23+i*2+f.seed*9)),l=k*Math.min(1,u*2.2)*(.62-.13*i);put(f,-w,.16*w*Math.sin(t*9+i),l,i===n?1:0);put(f,w,-.16*w*Math.sin(t*9+i),l,i===n?1:0)}}put(f,0,0,1-.45*u,0)}
 return n}
