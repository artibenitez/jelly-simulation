// ---------- the room as the unturned eye knows it. The jelly field is a cone of rays from that eye: a point (x,y,z) looks itself up at middle+(x-middle)*EYE/(EYE+z).
// lie() is where the marble lies in that field; hits, ripples and stirring live there and never move when the box turns. seen() is for the screen only.
const lie=()=>{const s=EYE/(EYE+b.z);return{x:W/2+(b.x-W/2)*s,y:H/2+(b.y-H/2)*s,r:R*s}};
// ---------- the gel moves: a small grid of flow and light, stirred by marble, fingers and hits
const FW=32,FH=64,fx=new Float32Array(FW*FH),fy=fx.slice(),fd=fx.slice(),gx=fx.slice(),gy=fx.slice(),gd=fx.slice(),fbytes=new Uint8Array(FW*FH*4);
// the wall at rest, as a distance (below zero inside), and how much of flow and light each cell keeps beside it
const wallAt=(x,y)=>{const k=Math.min(R*.76,60),a=Math.abs(x-W/2)-W/2+M+k,c=Math.abs(y-H/2)-H/2+M+k;return Math.hypot(Math.max(a,0),Math.max(c,0))+Math.min(Math.max(a,c),0)-k};
const keep=new Float32Array(FW*FH);let keepKey='';
function walls(){const k=W+','+H;if(k===keepKey)return;keepKey=k;for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const z=clamp(-wallAt((i+.5)/FW*W,(j+.5)/FH*H)/16,0,1);keep[j*FW+i]=z*z*(3-2*z)}}
function stir(px,py,vx,vy,rad,amt,out,dt){const cx=px/W*FW-.5,cy=py/H*FH-.5,rx=rad/W*FW,ry=rad/H*FH;for(let j=Math.max(1,Math.floor(cy-ry*2));j<Math.min(FH-1,cy+ry*2);j++)for(let i=Math.max(1,Math.floor(cx-rx*2));i<Math.min(FW-1,cx+rx*2);i++){const ax=(i-cx)/rx,ay=(j-cy)/ry,d=ax*ax+ay*ay;if(d>4)continue;const k=Math.exp(-d*1.4),n=j*FW+i,l=Math.sqrt(d)+.01;const m=Math.min(1,k*dt*14);fx[n]+=(vx-fx[n])*m*(out?0:1)+ax/l*out*k;fy[n]+=(vy-fy[n])*m*(out?0:1)+ay/l*out*k;fd[n]=Math.min(1.2,fd[n]+amt*k)}}
function flow(dt){walls();const sp=Math.hypot(b.vx,b.vy);stir(lie().x,lie().y,b.vx*.62,b.vy*.62,R*1.05,Math.min(1,sp/900)*dt*7,0,dt);for(const f of fing.values()){const s=Math.hypot(f.vx,f.vy);stir(f.tx,f.ty,f.vx*.4,f.vy*.4,F*1.7,Math.min(1,s/700)*dt*7,0,dt)}
 const sx=FW/W*dt,sy=FH/H*dt,kv=Math.exp(-dt*1.05),kd=Math.exp(-dt*1.25);
 for(let j=1;j<FH-1;j++)for(let i=1;i<FW-1;i++){const n=j*FW+i,cu=(fx[n-FW]-fx[n+FW])*.5-(fy[n-1]-fy[n+1])*.5,x=clamp(i-fx[n]*sx,0,FW-1.01),y=clamp(j-fy[n]*sy,0,FH-1.01),a=x|0,c0=y|0,u=x-a,v=y-c0,m=c0*FW+a,w0=(1-u)*(1-v),w1=u*(1-v),w2=(1-u)*v,w3=u*v,S=q=>q[m]*w0+q[m+1]*w1+q[m+FW]*w2+q[m+FW+1]*w3;
  // curl keeps the swirls alive a little longer
  gx[n]=(S(fx)+fy[n]*cu*.00006*60*dt)*kv;gy[n]=(S(fy)-fx[n]*cu*.00006*60*dt)*kv;gd[n]=S(fd)*kd}
 for(let j=1;j<FH-1;j++)for(let i=1;i<FW-1;i++){const n=j*FW+i,z=.10;for(const[g,f]of[[gx,fx],[gy,fy],[gd,fd]])f[n]=(g[n]*(1-z)+(g[n-1]+g[n+1]+g[n-FW]+g[n+FW])*.25*z)*(1-(1-keep[n])*Math.min(1,dt*12))}
 for(let n=0;n<FW*FH;n++){fbytes[n*4]=clamp(128+fx[n]*.08,0,255);fbytes[n*4+1]=clamp(128+fy[n]*.08,0,255);fbytes[n*4+2]=clamp(fd[n]*212,0,255)}}

// ---------- the picture: a lit 3D tank, a refracting glass marble, dither, phosphor, bloom, tube
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}',HEAD='precision highp float;varying vec2 v;';
const SCENE=HEAD+`uniform vec2 S,Q,V;uniform vec3 B;uniform mat3 O;uniform sampler2D D,K,Y,W;uniform float t,fl,bz;uniform vec3 G[4];uniform vec4 J[4];
const float ZB=${BACK}.,CAM=${EYE}.;
float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float dd(float a,float r){return (texture2D(D,vec2(clamp(a,0.,1.)*.984+.008,(r+.5)/4.)).r-.502)*64.;}
float ln(float x,float s,float w){float f=abs(fract(x/s+.5)-.5)*s;return smoothstep(w,w*.35,f);}
float sdb(vec2 p){vec2 m=vec2(${M}.),u=(p-m)/(S-2.*m);float l=m.x-dd(u.y,0.),r=S.x-m.x+dd(u.y,1.),T=m.y-dd(u.x,2.),b=S.y-m.y+dd(u.x,3.),k=min(B.z*.95,60.);vec2 a=abs(p-vec2(l+r,T+b)*.5)-vec2(r-l,b-T)*.5+k;return length(max(a,0.))+min(max(a.x,a.y),0.)-k;}
float paint(vec3 h,vec3 n,vec3 d,vec2 gg,float lit){vec3 wt=texture2D(W,gg/200.+n.xy*vec2(.25,.5)).rgb,a=vec3(S.x*.5,${M}.,ZB*.30)-h,b=vec3(S.x*.5,${M}.,ZB*.74)-h;float da=dot(a,a),db=dot(b,b),L=max(dot(a,n),0.)/sqrt(da)/(1.+da*.000012)+max(dot(b,n),0.)/sqrt(db)/(1.+db*.000012);
 vec3 c=vec3(min(h.xy-${M}.,S-${M}.-h.xy),ZB-h.z)+abs(n)*999.;float ao=1.-.55*exp(-min(c.x,min(c.y,c.z))*.030),I=wt.r*((.055+.30*L)*ao+lit*.42)+wt.b*(.20+.10*sin(t*1.7+floor(gg.x/50.)*2.4));
 if(n.y>.5){vec2 e=abs(vec2(h.x-S.x*.5,min(abs(a.z),abs(b.z))))-vec2(38.,15.);float q=max(e.x,e.y);I+=smoothstep(1.5,-1.5,q)*(.62+.25*wt.r)+exp(-max(q,0.)*.05)*.14;}
 if(n.y<-.5)I+=wt.g*exp(-max(abs(h.x-S.x*.5)-34.,0.)*.035)*(exp(-abs(a.z)*.013)+exp(-abs(b.z)*.013))*.36;
 return mix(I,.10,1.-exp(-h.z*.0011));} // worn paint, baked light, fog: as in 70-webgpu.js
// look into the tank along a ray that starts at the glass front (z=0) and goes back
vec2 tank(vec3 o,vec3 d,float w){vec2 lo=vec2(${M}.),hi=S-${M}.;o.xy=clamp(o.xy,lo+.5,hi-.5);
 vec2 e=(mix(lo,hi,step(0.,d.xy))-o.xy)/(sign(d.xy)*max(abs(d.xy),1e-4));float zb=(ZB-o.z)/max(d.z,1e-3),T=min(min(e.x,e.y),zb);vec3 h=o+d*T;float I=0.,U=.3;vec3 n;
 n=T==zb?vec3(0,0,-1):T==e.x?vec3(-sign(d.x),0,0):vec3(0,-sign(d.y),0);
 float zs=CAM/(CAM+bz);vec2 wd=S*.5+(B.xy-S*.5)/zs;vec3 L=vec3(wd,bz)-h;float dl=length(L),lit=max(dot(L/dl,n),0.)/(1.+dl*dl*.00006);
 vec3 rm=vec3(S-2.*${M}.,ZB),sq=50.*floor(rm/50.+.5)/rm,gp=vec3(h.xy-${M}.,h.z)*sq;vec2 gg=T==zb?gp.xy:T==e.x?gp.zy:gp.xz;float gr=max(ln(gg.x,50.,w),ln(gg.y,50.,w)),mi=max(ln(gg.x,12.5,w*.7),ln(gg.y,12.5,w*.7)),near=smoothstep(4.,70.,h.z);
 float fade=exp(-h.z*.0022*380./ZB),mo=smoothstep(20.,135.,h.z);I=gr*mo*(.085+lit*.80)*fade+mi*(.018+lit*.13)*near+paint(h,n,d,gg,lit)*mix(.6,1.,near);
 {float sm=T==zb?max(-sdb(h.xy),0.):ZB-h.z;I+=exp(-sm*.45)*(.18+lit*.5)+exp(-sm*.07)*(.04+lit*.12);} // the far square, as in 70-webgpu.js
 if(T==zb){vec2 r=h.xy-wd;vec4 q=texture2D(K,vec2(h.x/S.x,1.-h.y/S.y));I+=q.b*(.34+lit*.8);
  float bd=length(r),pr=ns(h.xy*.0085+vec2(t*.05,-t*.03))*3.4+ns(h.xy*.021-vec2(t*.04))*1.1+4.6*exp(-bd*bd/(B.z*B.z*7.));I+=smoothstep(.10,.03,abs(fract(pr*2.2)-.5))*(.050+lit*.62);
  // bright pool where the glass gathers its own light
  vec2 z=(r-vec2(.5,.75)*B.z)/B.z;I+=exp(-dot(z,z)*2.6)*.16;}
 for(int i=0;i<4;i++){if(J[i].w>0.){float a=J[i].z,dist=length(h-vec3(J[i].xy,0.)),fr=dist-a*820.;
   I+=J[i].w*exp(-a*4.6)*exp(-abs(fr)*.09)*.15;}}
 return vec2(I,U);}
void main(){vec2 p=vec2(v.x,1.-v.y)*S;float sd=sdb(p);
 float I=0.,U=.3,veil=0.,zs=CAM/(CAM+bz);vec2 wd=S*.5+(B.xy-S*.5)/zs;
 if(sd<0.){float e=-sd,cm=smoothstep(0.,26.,e);
  // the gel bends what is behind it: ripples from hits, drag behind the marble, thick edges
  vec2 w=p;for(int i=0;i<4;i++){if(J[i].w>0.){vec2 q=p-J[i].xy;float d=length(q)+.01,f=d-J[i].z*820.;w+=q/d*sin(f*.075)*exp(-abs(f)*.016)*J[i].w*exp(-J[i].z*2.6)*12.*cm;}}
  vec2 q=p-B.xy;float d=length(q);w-=V*min(1.,1900./max(length(V),1.))*.030*exp(-d*d/(B.z*B.z*4.5))*cm;vec2 nn=vec2(0.);if(e<60.)nn=normalize(vec2(sdb(p+vec2(1.5,0.))-sdb(p-vec2(1.5,0.)),sdb(p+vec2(0.,1.5))-sdb(p-vec2(0.,1.5)))+1e-5);vec2 wt=w-nn*exp(-e*.075)*9.;
  vec2 z=tank(vec3(wt,0.),normalize(vec3((wt-S*.5)/CAM,1.)),1.3);I=z.x;U=z.y;
  // the gel itself: slanted strokes that swell with light and lean with the flow
  vec2 gz=vec2(10.5,7.5),ip=w/gz;ip.x+=mod(floor(ip.y),2.)*.5;vec2 id=floor(ip),cc=(id+.5);cc.x-=mod(id.y,2.)*.5;cc*=gz;
  vec4 fl4=texture2D(Y,cc/S);vec2 ve=(fl4.rg-.502)*3187.;float rr=length(cc-B.xy);
  float cur=smoothstep(.60,.88,ns(cc*vec2(.0075,.0125)+vec2(t*.13,sin(t*.11)*1.5))*.72+ns(cc*vec2(.02,.034)-vec2(t*.2,t*.06))*.36);
  float en=fl4.b*.95+cur*(.30+.30*exp(-rr*.006))+exp(-max(rr-B.z,0.)*.050)*.34;
  for(int i=0;i<4;i++){if(J[i].w>0.)en+=J[i].w*exp(-J[i].z*2.2)*exp(-abs(length(cc-J[i].xy)-J[i].z*620.)*.030)*.30;}
  en=clamp(en,0.,1.25)*smoothstep(2.,52.,-sdb(cc));vec2 di=normalize(vec2(1.,-.30)*150.+ve*sign(ve.x+150.)),qq=w-cc;float al=abs(dot(qq,di)),ac=abs(dot(qq,vec2(-di.y,di.x)));
  float ms=step(al,mix(1.2,5.8,min(en,1.)))*smoothstep(mix(.7,3.0,min(en,1.))+.7,mix(.7,3.0,min(en,1.))-.3,ac)*smoothstep(.05,.13,en)*smoothstep(3.,20.,e);
  veil=ms*(.15+.46*min(en,1.05));I=max(I*(1.-ms*.7),veil);U=mix(U,smoothstep(.70,.28,en),ms);
  float lit=.45+.55*dot(nn,normalize(vec2(-.45,-.85)));
  I+=exp(-e*.55)*smoothstep(-1.2,1.2,e)*(.30+.42*lit)+exp(-e*.09)*(.035+.07*max(lit,0.));
  float near=max(0.,1.-abs(e-(B.z+${M}.*0.))/B.z);I+=exp(-max(d-B.z,0.)*.055)*.17+exp(-e*.12)*exp(-max(d-B.z*1.1,0.)*.03)*.45;
  for(int i=0;i<4;i++){if(G[i].z>0.){float f=length(p-G[i].xy);I+=exp(-abs(f-G[i].z)*.7)*.9+exp(-f*.06)*.16;}}
 }else I=exp(-sd*.4)*.12+smoothstep(1.2,-1.2,sd)*.4;
 vec2 q=p-B.xy;float ca=cos(Q.x),sa=sin(Q.x);vec2 z=vec2(ca*q.x+sa*q.y,-sa*q.x+ca*q.y)/vec2(1.+Q.y,1.-Q.y*.6)/B.z;q=vec2(ca*z.x-sa*z.y,sa*z.x+ca*z.y);
 float r2=dot(q,q);if(r2<1.){vec3 n=vec3(q,-sqrt(1.-r2)),rd=vec3(0,0,1.);float cs=-n.z;vec3 rf=refract(rd,n,.72),ex=n-2.*dot(rf,n)*rf,no=normalize(ex),bk=refract(rf,-no,1.38);if(dot(bk,bk)<.01)bk=reflect(rf,-no);
  vec2 bg=bk.z>.05?tank(vec3(wd+ex.xy*B.z/zs,min(bz+B.z*.6,ZB-6.)),bk,2.2):vec2(.04,.3);vec3 key=normalize(vec3(-.5,-.72,-.62));
  float lam=max(dot(n,key),0.),rm=pow(1.-cs,2.6);float E=bg.x*.55*(1.-rm)+.05+lam*lam*.42+exp(-r2*5.5)*.13+rm*(.18+.50*max(dot(normalize(q+.001),vec2(-.5,-.8)),0.))+smoothstep(.985,.996,dot(n,normalize(vec3(-.40,-.54,-.74))))*1.1;
  vec3 rv=reflect(rd,n);vec2 mt=texture2D(W,rv.xy*(.5/(1.25-rv.z))+wd*vec2(.0011,-.0011)).rg;float hz=rv.y*.9+.10*sin(rv.x*3.+wd.x*.01);
  E*=1.-.42*smoothstep(-.14,.02,hz)*(1.-rm);E+=(.16+.60*rm)*(mt.r*.55+mt.g*.25)+smoothstep(-.16,-.10,hz)*(1.-smoothstep(-.08,.10,hz))*(.24+.30*rm);
  E=(E+fl*.10)*(1.-.45*bz/ZB);float A=smoothstep(1.,.95,sqrt(r2));I=mix(I,max(E,veil*bz/ZB*.9),A);U=mix(U,clamp(.25+rm*.5+bg.y*.2,0.,1.),A);}
 gl_FragColor=vec4(clamp(I*.5,0.,1.),clamp(U,0.,1.),mix(.85*exp(-max(length(p-B.xy)-B.z,0.)/(B.z*1.1)),1.,step(r2,.95)),1.);}`;
const PV='attribute vec4 a;uniform vec2 S;uniform float dz;varying vec2 k;void main(){k=vec2(a.z,a.w);gl_Position=vec4(a.x/S.x*2.-1.,1.-a.y/S.y*2.,0.,1.);gl_PointSize=a.w>.5?dz*3.:dz;}';
const PF='precision highp float;varying vec2 k;void main(){vec2 c=abs(gl_PointCoord-.5);if(k.y>.5&&min(c.x,c.y)>.17)discard;gl_FragColor=vec4(k.x*.5,0.,0.,1.);}';
// ordered dither, colour ramp, overlay and phosphor afterglow
const GRADE=HEAD+`uniform sampler2D X,P;uniform vec2 Z;uniform vec3 A,C,MA,MC;uniform float dk;
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
void main(){vec4 s=texture2D(X,v);float I=s.r*2.,L=5.;I=pow(I,1.12);float i=max(0.,floor(I*L+b4(v*Z)*.99)/L);i=mix(i,I,.12);
 vec3 h=mix(mix(A,C,s.g*.8),mix(MA,MC,s.g*.8),s.b),o=i<.62?h*(i/.62):mix(h,vec3(1.),min((i-.62)/.5,1.));
  vec3 old=texture2D(P,v).rgb;gl_FragColor=vec4(max(o,old*dk*mix(vec3(1.),mix(A,MA,s.b)*1.1,.42)-.010),1.);}`;
const BLUR=HEAD+'uniform sampler2D X;uniform vec2 d;void main(){vec4 o=vec4(0.);float s=0.;for(int i=-6;i<=6;i++){float f=float(i),w=exp(-f*f/14.);o+=texture2D(X,v+d*f)*w;s+=w;}gl_FragColor=o/s;}';
const TUBE=HEAD+`uniform sampler2D X,Y,K,N;uniform vec2 Z;uniform vec4 LN;uniform float gz,sd,t,ce;float hs(float n){return fract(sin(n*91.7+sd)*4371.3);}
// the tube, as in 70-webgpu.js. N is what lies on the glass
void main(){vec2 z=v-.5,fc=floor(gl_FragCoord.xy);float r2=dot(z,z);vec2 b=z*(1.+${BULGE}*r2)/(1.+${BULGE}*.25),px=Z*ce;float rad=.05*min(px.x,px.y);vec2 ed=(abs(b)-.5)*px+rad;float edge=clamp(.5-(length(max(ed,0.))+min(max(ed.x,ed.y),0.)-rad),0.,1.);
 vec2 q=b+.5;float bn=floor(q.y*30.),on=step(1.-gz*.5,hs(bn+floor(t*22.)));q.x+=on*(hs(bn+7.)-.5)*.30*gz;q.y+=step(1.-gz*.16,hs(floor(q.x*9.)+bn*13.+floor(t*18.)))*(hs(bn+3.)-.5)*.10*gz;
 float ph=q.y*LN.x;q.x+=(hs(mod(floor(ph+.5),769.)+mod(floor(t*60.),61.))-.5)*.24/Z.x;
 vec2 g=q*Z,gi=floor(g+.5),s=(gi+clamp((g-gi)*ce,-.5,.5))/Z,cv=(vec2(.24+gz*4.*(1.+on),0.)+z*r2*4.6)/Z;
 vec3 p=vec3(texture2D(X,s+cv).r,texture2D(X,s).g,texture2D(X,s-cv).b);float lum=max(p.r,max(p.g,p.b)),dep=mix(.62,.14,smoothstep(.05,.95,lum));p*=(1.-dep*(.5-.5*cos(6.28318*(ph+LN.z))))/(1.-dep*.5);
 vec3 mk=mod(fc.x,2.)<1.?vec3(1.10,.90,1.10):vec3(.90,1.10,.90);if(LN.y>.5){float tr=mod(fc.x,3.);mk=vec3(tr<.5?1.32:.84,tr>.5&&tr<1.5?1.32:.84,tr>1.5?1.32:.84)*(mod(fc.y+mod(floor(fc.x/3.),2.)*3.,6.)<1.?.85:1.03);}p*=mix(mk,vec3(1.),lum*.4);
 float roll=exp(-pow((fract(v.y+t*.07)-.5)*9.,2.));vec3 hal=texture2D(K,q).rgb;float hl=dot(hal,vec3(.33));vec3 o=p*(1.+roll*.06)+texture2D(Y,q).rgb*.35+mix(hal,vec3(hl),.18)*.66;
 vec4 gs=texture2D(N,v);o=o*gs.g+vec3(.80,.90,1.)*gs.r*.15+vec3(.85,.9,1.)*gs.b*(.07+hl*.75);
 o+=(hs(mod(dot(fc,vec2(1.,157.)),911.)+floor(t*30.))-.5)*.022;gl_FragColor=vec4(o*edge,1.);}`;
let prog={},fb={},quad,pts,dtex,htex,ftex,wtex,gtex,gkey='',ok=false,flip=0;
function make(vs,fs){const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);const u={};return{p,u:n=>n in u?u[n]:u[n]=gl.getUniformLocation(p,n)}}
const par=f=>{for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x)};
function init(){prog={s:make(VS,SCENE),p:make(PV,PF),g:make(VS,GRADE),b:make(VS,BLUR),t:make(VS,TUBE)};quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);pts=gl.createBuffer();
 dtex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,dtex);par(gl.LINEAR);ftex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ftex);par(gl.LINEAR);wtex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,wtex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,WORN,WORN,0,gl.RGBA,gl.UNSIGNED_BYTE,worn());for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,x);htex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,htex);par(gl.NEAREST);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gtex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,gtex);par(gl.LINEAR);gkey='';fb={}}
function target(n,w,h,f){let o=fb[n];if(o&&o.w===w&&o.h===h)return o;if(o){gl.deleteTexture(o.x);gl.deleteFramebuffer(o.f)}o={w,h,x:gl.createTexture(),f:gl.createFramebuffer()};gl.bindTexture(gl.TEXTURE_2D,o.x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);par(f);gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.x,0);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return fb[n]=o}
function full(p,o){gl.useProgram(p.p);gl.bindFramebuffer(gl.FRAMEBUFFER,o?o.f:null);gl.viewport(0,0,o?o.w:c.width,o?o.h:c.height);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}
const tex=(p,n,x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(p.u(n),i)},dbytes=new Uint8Array(N*4),fg=new Float32Array(12),im=new Float32Array(16);
function draw(dt){
 const lin=gl.LINEAR,A=target('a',Math.ceil(lw*sscale),Math.ceil(lh*sscale),lin);flip^=1;const G=target('g'+flip,lw,lh,lin),Pv=target('g'+(flip^1),lw,lh,lin),h2=[Math.ceil(lw/2),Math.ceil(lh/2)],h6=[Math.ceil(lw/6),Math.ceil(lh/6)],b1=target('b1',...h2,lin),b2=target('b2',...h2,lin),c1=target('c1',...h6,lin),c2=target('c2',...h6,lin);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,htex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,hc);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
 let p=prog.s;for(let i=0;i<4;i++)for(let n=0;n<N;n++)dbytes[i*N+n]=clamp(Math.round(128+wall[i].d[n]*3.98),0,255);
 full(p,A);tex(p,'K',htex,1);tex(p,'D',dtex,0);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,N,4,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,dbytes);
 tex(p,'W',wtex,3);tex(p,'Y',ftex,2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,FW,FH,0,gl.RGBA,gl.UNSIGNED_BYTE,fbytes);gl.uniform2f(p.u('S'),W,H);const m_=lie();gl.uniform1f(p.u('bz'),b.z);gl.uniform3f(p.u('B'),m_.x,m_.y,m_.r);gl.uniform2f(p.u('Q'),b.a,b.s);gl.uniform2f(p.u('V'),b.vx,b.vy);gl.uniform1f(p.u('t'),t%900);gl.uniform1f(p.u('fl'),flash);
 const[a,x,y,z]=q;gl.uniformMatrix3fv(p.u('O'),false,[1-2*(y*y+z*z),2*(x*y-a*z),2*(x*z+a*y),2*(x*y+a*z),1-2*(x*x+z*z),2*(y*z-a*x),2*(x*z-a*y),2*(y*z+a*x),1-2*(x*x+y*y)]);
 fg.fill(0);let i=0;for(const[id,f]of fing)if(id!==holder&&i<4)fg.set([f.tx,f.ty,F],i++*3);gl.uniform3fv(p.u('G[0]'),fg);im.fill(0);rip.forEach((o,j)=>{if(o.a<1.6)im.set([o.x,o.y,o.a,o.f],j*4)});gl.uniform4fv(p.u('J[0]'),im);gl.drawArrays(gl.TRIANGLES,0,3);
 let n=0;P.forEach((o,j)=>{if(o.l<=0||Math.hypot(o.x-lie().x,o.y-lie().y)<lie().r*1.02)return;const mote=j<NM,sp=Math.hypot(o.vx,o.vy),nr=Math.exp(-(Math.hypot(o.x-b.x,o.y-b.y)-R)*.012),br=mote?clamp(.05+(.16+nr*.5)*(.5+.5*Math.sin(t*(1+o.k*2)+o.k*60))**2+sp*.0045,0,1.2):Math.min(1.4,o.l*2.2);pbuf.set([o.x,o.y,br*clamp(-wallAt(o.x,o.y)/9,0,1),o.g&&br>.34?1:0],n++*4)});
 p=prog.p;gl.useProgram(p.p);gl.uniform2f(p.u('S'),W,H);gl.uniform1f(p.u('dz'),Math.max(1,Math.round(1.4*A.w/W)));gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindBuffer(gl.ARRAY_BUFFER,pts);gl.bufferData(gl.ARRAY_BUFFER,pbuf,gl.DYNAMIC_DRAW);const al=gl.getAttribLocation(p.p,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,4,gl.FLOAT,false,0,0);gl.drawArrays(gl.POINTS,0,n);gl.disable(gl.BLEND);
 p=prog.g;full(p,G);tex(p,'X',A.x,0);tex(p,'P',Pv.x,2);gl.uniform2f(p.u('Z'),lw,lh);gl.uniform3fv(p.u('A'),colA);gl.uniform3fv(p.u('C'),colB);gl.uniform3fv(p.u('MA'),marA);gl.uniform3fv(p.u('MC'),marB);gl.uniform1f(p.u('dk'),Math.exp(-dt*20));gl.drawArrays(gl.TRIANGLES,0,3);
 p=prog.b;const bl=(o,s,dx,dy)=>{full(p,o);tex(p,'X',s.x,0);gl.uniform2f(p.u('d'),dx,dy);gl.drawArrays(gl.TRIANGLES,0,3)};bl(b1,G,1.9/W,0);bl(b2,b1,0,1.9/H);bl(c1,b2,7.5/W,0);bl(c2,c1,0,7.5/H); // in points of the room: as wide on every screen
 p=prog.t;if(gkey!==c.width+','+c.height){gkey=c.width+','+c.height;gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,gtex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,onGlass(c.width/2,c.height/2));gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)}
 full(p,null);tex(p,'X',G.x,0);tex(p,'Y',b2.x,1);tex(p,'K',c2.x,2);tex(p,'N',gtex,3);gl.uniform4fv(p.u('LN'),beam(flip));gl.uniform2f(p.u('Z'),lw,lh);gl.uniform1f(p.u('gz'),glitch);gl.uniform1f(p.u('ce'),cell);gl.uniform1f(p.u('sd'),seed);gl.uniform1f(p.u('t'),calm?0:t%60);gl.drawArrays(gl.TRIANGLES,0,3)}

function startGL(){gl=c.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl){$('fail').hidden=false;return}init();ok=true}
