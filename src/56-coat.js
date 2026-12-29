// ---------- the coats of the koi, painted once at the start: 256 x 256, four coats of 64 rows. Along: nose to root of the tail (columns 0..247); down: back, side line at half, belly; the same on both sides
// red: light. green: 1 where it wears the marble's own colour. blue: edges of scales, gill, eye ring. alpha: how solid. Columns 248..255: a fin, root to tip, its rays side by side down the rows
// 0 white with three patches; 1 white with patches and black flecks; 2 plain metal; 3 dark with a pale net, and colour on cheek and belly
const COAT=256,BODY=248;
function coats(){const d=new Uint8Array(COAT*COAT*4);let s=1964;const rnd=()=>(s=s*16807%2147483647)/2147483647,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
 const grid=Float32Array.from({length:4096},rnd),nz=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ss(0,1,x-i),v=ss(0,1,y-j),g=(a,b)=>grid[(b&63)*64+(a&63)];return mix(mix(g(i,j),g(i+1,j),u),mix(g(i,j+1),g(i+1,j+1),u),v)},rough=(x,y)=>nz(x,y)*.6+nz(x*2.1+9,y*2.1+5)*.28+nz(x*4.3,y*4.3+17)*.12-.5;
 // patches: middle along, middle down, half length, half height. They sit on the back like saddles and end in a torn edge
 const RED=[[[.155,.02,.055,.30],[.40,.0,.125,.50],[.70,.02,.095,.42],[.905,.0,.035,.30]],[[.135,.06,.075,.36],[.485,.0,.13,.44],[.80,.03,.085,.46]]],INK=[[.075,.12,.022,.11],[.27,.20,.034,.19],[.355,.45,.022,.13],[.575,.33,.045,.17],[.665,.10,.03,.15],[.715,.52,.018,.09],[.885,.24,.034,.21],[.95,.42,.016,.10]];
 const spot=(L,x,y,k,e,w=1.05)=>{let m=9;for(const[a,b,c,h]of L)m=Math.min(m,Math.hypot((x-a)/c,(y-b)/h));m+=rough(x*21+k*31,y*7.5+k*13)*w;return 1-ss(1-e,1+e,m)};
 // scales, the same net for all four: rows set like roof tiles, each a round edge that lies over the next
 const E0=new Float32Array(64*BODY),S0=E0.slice();for(let j=0;j<64;j++)for(let i=0;i<BODY;i++){
  const cw=7.6,ch=64/9,row=j/ch,rr=Math.floor(row);let edge=0,shade=0;for(let q=-1;q<2;q++){const cy=(rr+q+.5)*ch,cx=(Math.floor((i-((rr+q)&1)*cw/2)/cw)+.5)*cw+((rr+q)&1)*cw/2;for(const o of[-cw,0]){const r=Math.hypot((i-cx-o)/1.02,j-cy);if(i>cx+o-1&&Math.abs(j-cy)<=ch*.62){const e=Math.exp(-(((r-cw*.62)/.95)**2));if(e>edge)edge=e;if(r<cw*.62)shade=Math.max(shade,1-r/(cw*.62))}}}
  E0[j*BODY+i]=edge;S0[j*BODY+i]=shade}
 for(let k=0;k<4;k++)for(let j=0;j<64;j++){const v=(j+.5)/64;for(let i=0;i<BODY;i++){const x=(i+.5)/BODY,n=rough(x*34+k*7,v*13);
   // the head: bare, behind it the gill cover, a crescent that opens toward the tail
   const gx=.205-.20*(v-.50)**2,gill=Math.exp(-(((x-gx)*BODY/1.35)**2))*ss(.17,.32,v)*ss(.98,.84,v),head=1-ss(gx-.012,gx+.012,x);
   let edge=E0[j*BODY+i],shade=S0[j*BODY+i];
   const on=(1-head)*ss(.985,.93,x)*ss(1,.86,v)*mix(1,.72,ss(.55,.9,v));edge*=on;shade*=on;
   const round=.72+.28*Math.sin(Math.PI*clamp(v*1.02+.06,0,1)),line=Math.exp(-(((v-.5-.018*Math.sin(x*9))*64/.8)**2))*(i%8<4?1:.25)*(1-head)*.5;
   let r,g=0,b=edge*.42+gill*.9+line*.4,a=1;
   if(k<2){const p=spot(RED[k],x,v,k+1,.10)*ss(.03,.055,x)*ss(.985,.96,x);g=p;r=mix(.93+n*.10,.60+n*.12,p)*round+shade*.06-edge*mix(.10,.17,p);if(k===1){const f=spot(INK,x,v,5,.10,2.1);r=mix(r,.045+shade*.05,f);g*=1-f;b*=1-f*.45}}
   else if(k===2){const back=ss(.42,.02,v);r=(.60+.26*Math.exp(-(((v-.27)/.13)**2))+n*.08)*round-back*.12+shade*.20-edge*.24+head*.10;b=edge*.78+gill*.9+line*.3;g=.16*ss(.75,.35,v)}
   else{const low=ss(.60,.76,v+rough(x*15,3)*.22),cheek=head*ss(.40,.58,v+n*.2);r=(.20+shade*.15+n*.08)*mix(1,1.35,ss(.1,.5,v))+edge*.34;r=mix(r,.58+n*.1,head*.85*(1-ss(.16,.0,v)*.5));g=Math.max(low*(1-head),cheek)*ss(.99,.9,x);r=mix(r,.60+n*.12,g);b=edge*mix(.95,.4,low)+gill*.8+line*.3}
   r*=1-gill*.55;
   // the eye, the nostril, the corner of the mouth
   const ex=(x-.072)*BODY,ey=(v-.41)*64,eye=Math.hypot(ex,ey);if(eye<4.6){const pupil=1-ss(2.0,2.9,eye),ring=Math.exp(-(((eye-3.4)/.8)**2));r=mix(mix(r,.80,ring),.02,pupil);g*=1-Math.max(pupil,ring);b=Math.max(b*(1-pupil),ring);if(Math.hypot(ex+.9,ey+1)<.95)r=1}
   r*=1-.5*Math.exp(-(((x-.030)*BODY/1.2)**2+((v-.30)*64/1.4)**2));r*=1-.6*Math.exp(-(((v-.60-(x)*1.1)*64/1.1)**2))*ss(.052,.03,x);
   a=.80+.20*round;const q=((k*64+j)*COAT+i)*4;d[q]=clamp(r,0,1)*255;d[q+1]=clamp(g,0,1)*255;d[q+2]=clamp(b,0,1)*255;d[q+3]=a*255}
  // the fin: eleven rays that fork and thin out, a skin between them, a torn hem
  for(let i=0;i<8;i++){const x=(i+.5)/8,ray=.5+.5*Math.cos(6.2832*11*v),fork=.5+.5*Math.cos(6.2832*22*v),l=mix(ray**3,fork**2,ss(.45,.95,x)),hem=ss(1.12,.72,x+rough(v*9+k*5,k*3)*.5);let r=(.30+.62*l)*mix(1,.62,x),g=0;
   if(k===1){const m=ss(.12,-.06,rough(v*7,8+k)+x*.10);r*=mix(1,.28,m*ss(.9,.3,x))}if(k===2)r*=.9;if(k===3){r*=.62;g=ss(.7,.15,x)}if(k===0)g=.35*ss(.45,.05,x);
   const q=((k*64+j)*COAT+BODY+i)*4;d[q]=clamp(r,0,1)*255;d[q+1]=g*255;d[q+2]=l*.55*255;d[q+3]=(.26+.50*l)*hem*255}}
 return d}
