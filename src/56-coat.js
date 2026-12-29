// ---------- the coats of the koi, painted once at the start: 512 x 512, eight coats of 64 rows. Along: nose to root of the tail (columns 0..495), then a fin from root to tip (496..511), its rays side by side down the rows. Down: 0 the back, half the side line, 1 the belly
// red: light. green: 1 where it wears the marble's own colour. blue: a dark net, the shadow under each scale, the gill. alpha: how solid
// 0 Kohaku: white, red saddles. 1 Sanke: and small black marks. 2 Showa: black, with red and white. 3 Asagi: a pale net on slate, colour on cheek and belly. 4 Ogon: plain metal. 5 Shusui: bare skin, two rows of big mirror scales. 6 Tancho Ginrin: glitter, one disc on the head. 7 Goshiki: dark net, clean red. What is known of each: research/koi-coats.md
const COAT=512,BODY=496;
function coats(s0=1964){const d=new Uint8Array(COAT*COAT*4),Z=BODY*64;let s=s0;const rnd=()=>(s=s*16807%2147483647)/2147483647,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
 const grid=Float32Array.from({length:4096},rnd),nz=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);const a=(j&63)*64,b=(j+1&63)*64,c=i&63,e=i+1&63;return mix(mix(grid[a+c],grid[a+e],u),mix(grid[b+c],grid[b+e],u),v)},rough=(x,y)=>nz(x,y)*.6+nz(x*2.1+9,y*2.1+5)*.28+nz(x*4.3,y*4.3+17)*.12-.5;
 const FINE=new Float32Array(Z);for(let j=0;j<64;j++)for(let i=0;i<BODY;i++)FINE[j*BODY+i]=nz(i*.11,j*.21)*.6+nz(i*.37,j*.5+20)*.4-.5;
 // where the head ends: the gill cover bulges back at the side, the nape sits farther forward
 const nape=Float32Array.from({length:64},(_,j)=>.342-.25*((j+.5)/64-.53)**2);
 // scales. The front of each is covered by the one before it, its round free edge points to the tail; rows set off by half; none quite like its neighbour. Laid from tail to head, so that the one in front comes to lie on top and throws its shadow
 let ID,LX,LY,D,SH;const ROW=[1.12,1.12,1.04,1,1.02,1.10,1.14,1.02,.94,.88,.82,.76,.70],sum=ROW.reduce((a,b)=>a+b)-ROW[0]/2;
 const lay=big=>{ID=new Int16Array(Z);[LX,LY,D,SH]=[0,0,0,0].map(()=>new Float32Array(Z));const L=[];if(big)for(const[v,h,c]of[[.075,7.6,19],[.50,6.6,17]])for(let x=.31+rnd()*.01;x<.975;){const k=1-.45*ss(.55,1,x),w=c*k*(.60+rnd()*.42);if(rnd()>(v>.3?.07:.02))L.push({x:x*BODY,y:(v+(rnd()-.5)*.014)*64,a:w*(1.12+rnd()*.25),h:h*k*(.80+rnd()*.36),r:v>.3?6:0});x+=w/BODY}
  else{let y=-ROW[0]/2;for(let r=0;r<ROW.length;r++){y+=ROW[r]/2;const cy=y/sum*64,H=ROW[r]/sum*64;y+=ROW[r]/2;let x=.262*BODY+(r&1)*5.6+rnd()*1.5;while(x<BODY+6){const u=x/BODY,w=11.6*(1-.36*ss(.5,1,u))*(.72+.28*ss(.27,.38,u))*(1-.14*ss(6,12,r))*(.93+rnd()*.14),odd=rnd()<.018;
    L.push({x:x+(rnd()-.5)*1.1,y:cy+(rnd()-.5)*.7+(r===6?1.1*ss(.5,.34,u):0),a:w*(odd?.80:1.02+rnd()*.10),h:H*(odd?.86:1.02+rnd()*.12),r,odd});x+=w}}}
  L.sort((a,b)=>b.x-a.x);ID.fill(-1);D.fill(2);SH.fill(1);
  L.forEach((q,n)=>{q.t=rnd();q.g=rnd();q.w=rnd();const lean=(rnd()-.5)*.16,x0=Math.max(0,Math.ceil(q.x-q.a*(big?1:.5))),x1=Math.min(BODY-1,q.x+q.a*1.35),y0=Math.max(0,Math.ceil(q.y-q.h*1.2)),y1=Math.min(63,q.y+q.h*1.2);
   for(let j=y0;j<=y1;j++){const ly=(j+.5-q.y)/q.h;for(let i=x0;i<=x1;i++){const lx=(i+.5-q.x)/q.a+ly*lean,e=Math.sqrt(lx*lx*(1+.12*ly*ly)+ly*ly*(big?1:.94)),p=j*BODY+i;if(e<1){ID[p]=n;LX[p]=lx;LY[p]=ly;D[p]=e;SH[p]=1}else if(e<1.34&&lx>-.1)SH[p]=Math.min(SH[p],.42+1.7*(e-1))}}});return L};
 // patches: middle along, middle down, half length, half height. Largest at the shoulder, stepping down the back; a different fish on every number
 const RED={0:[[.19,.02,.075,.27],[.47,.02,.125,.46],[.755,.0,.085,.36],[.935,.0,.028,.30]],1:[[.17,.03,.085,.31],[.44,.05,.085,.38],[.68,.0,.115,.44]],2:[[.20,.06,.055,.26],[.425,.12,.075,.38],[.625,.04,.065,.30],[.84,.10,.055,.40]],6:[[.205,.0,.052,.235]],7:[[.18,.02,.06,.24],[.46,.05,.105,.42],[.75,.05,.105,.38]]};
 const INK={1:[[.395,.17,.026,.13],[.545,.10,.036,.17],[.60,.36,.018,.09],[.79,.15,.030,.17],[.885,.32,.018,.12]],2:[[.20,.30,.032,.44],[.055,.06,.05,.20],[.345,.08,.05,.24],[.352,.66,.045,.30],[.545,.34,.060,.52],[.565,.80,.05,.26],[.715,.62,.060,.36],[.745,.02,.045,.22],[.93,.30,.055,.56]]};
 const shake=L=>L.map(([a,b,c,h])=>[a+(rnd()-.5)*.022,b+(rnd()-.5)*.03,c*(.90+rnd()*.2),h*(.88+rnd()*.24)]);
 const far=(P,x,y,w,o)=>{let m=9;for(const[a,b,c,h]of P)m=Math.min(m,Math.hypot((x-a)/c,(y-b)/h));return m>1+w*.55||m<.9-w*.55?m:m+rough(x*17+o,y*6+o*.7)*w};
 // small functions, each called for every dot, so that the browser makes them fast at once: the bare head; one dot of a coat; a fin; one row
 const F=[0,0,0],face=(x,v,r,g,b)=>{const cheek=v>.42&&x>.2&&x<.27?Math.exp(-(((x-.232-.10*(v-.62)**2)*BODY/2.8)**2))*ss(.42,.58,v)*ss(.97,.78,v):0,nose=x<.1?Math.exp(-(((x-.072)*BODY/2.6)**2+((v-.29)*64/1.5)**2)):0,lip=x<.06?Math.exp(-(((v-.56-(x-.01)*2.4)*64/1.5)**2))*ss(.058,.035,x):0;r*=(1-.22*cheek)*(1-.55*nose)*(1-.55*lip);if(x>.2)r+=.05*Math.exp(-(((x-.28)/.035)**2+((v-.55)/.2)**2));b+=.22*cheek
     const eye=Math.hypot((x-.13)*BODY/8.2,(v-.39)*64/4.9);if(eye<1.25){const pupil=1-ss(.50,.62,eye),ring=ss(.50,.64,eye)*ss(1,.86,eye),socket=ss(1.25,1,eye)*ss(.84,1,eye);r=mix(mix(r*(1-.25*socket),r*.8,ring),.03,pupil);g*=1-Math.max(pupil,ring);b=Math.max(b*(1-pupil),socket*.5);if(Math.hypot((x-.125)*BODY/2.2,(v-.36)*64/1.3)<1)r=.4}
  F[0]=r;F[1]=g;F[2]=b};
 const dot=(k,i,j,v,round,pale,L,red,ink,o)=>{const p=j*BODY+i,x=(i+.5)/BODY,n=FINE[j*BODY+(i*(k&1?1:-1)+BODY+k*61)%BODY],gx=nape[j],head=1-ss(gx-.004,gx+.005,x),gl=Math.abs((x-gx)*BODY-.6),gill=gl<5?Math.exp(-((gl/1.9)**2))*ss(.14,.30,v)*ss(1,.80,v)*.72:0;
    const id=ID[p],q=head<.5&&id>=0?L[id]:null,end=ss(.995,.955,x),deep=(1-.45*pale)*end; // deep: how clearly a scale stands out
    let R=0,K=0;if(q){R=q.red;K=q.ink}else if(head>=.5||k!==5){if(red){const m=far(red,x,v,k===6?.22:.80,o);R=ss(1.03,.95,m)*ss(.022,.045,x)}if(ink)K=ss(1.03,.95,far(ink,x,v,1.0,o))}
    if(R>0&&q===null)R*=ss(.0,.03,Math.hypot((x-.13)*1.0,(v-.39)*.36)-.022); // no red on the eye
    let r=.9,g=0,b=0,lx=0,e=2,rise=1,hem=0,dim=0,lit=0;if(q){lx=LX[p];e=D[p];rise=ss(.05,.80,lx);hem=ss(.80,.95,e);dim=1-SH[p];const h=((lx-.62)/.45)**2+(LY[p]/.95)**2;lit=h<1?(1-h)*(1-h):0;if(q.odd)r*=.93}
    const tone=q?(q.t-.5):n*.5,ray=q&&e>.35?Math.cos(LY[p]*15+q.w*6)*Math.min(1,(e-.35)*2.2)*.5:0,skin=n*.07;
    if(k<2||k===6){r=.90+skin+tone*.09;if(q)r+=(-.13+.15*rise+.05*lit-.07*hem+ray*.03)*deep;r=mix(r,.61+tone*.12+(q?-.10+.15*rise+.09*lit-.10*hem+ray*.05:n*.08),R);b=(dim*mix(.42,.85,R)+hem*mix(.03,.12,R))*deep;
     if(k===6&&q){const s1=.5+.5*Math.cos(lx*9+LY[p]*5*(q.w-.5)+q.g*6.28),on=q.t>.30?1:.25;r=mix(.66+skin+tone*.16,1.05,on*s1*s1*s1*ss(-.1,.35,lx)*(.55+.45*q.g))*mix(1,.93,hem);r=mix(r,.90,pale*.6);b=(dim*.70+hem*.08)*deep} // glitter: a bright streak on each scale, never at the same slant
    }else if(k===2){r=.90+skin+tone*.09+(q?(-.12+.15*rise-.06*hem)*deep:0);r=mix(r,.62+tone*.12+(q?-.10+.16*rise+.08*lit-.10*hem:n*.08),R);b=(dim*mix(.42,.85,R)+hem*mix(.03,.12,R))*deep}
    else if(k===3){if(q){const top=ss(.0,.20,v),net=ss(.60,.90,e);r=mix(.15+.10*top+tone*.10+.07*lit,.66+tone*.16+.10*top,net*(.55+.45*q.w*.8));r=mix(r,.60+tone*.12+.12*lit-.08*hem,R);g=R*ss(1,.96,x);b=dim*mix(.55,.8,R)*deep}else{r=.70+skin-.14*ss(.16,0,v);const c=ss(.50,.60,v+n*.10+.10*ss(.12,.30,x)-.05)*ss(.05,.12,x);g=c;r=mix(r,.60+n*.10,c)}}
    else if(k===4){const sheen=Math.exp(-(((v-.24)/.12)**2));r=.60+.17*sheen+skin*.8;if(q)r+=(-.16+.26*rise+.20*lit-.05*hem+tone*.13+ray*.06)*deep;else r+=.05+(x>.36||v>.5?0:.14)*Math.exp(-(((x-.20)/.07)**2+((v-.14)/.16)**2));g=.30*ss(.95,.45,v);b=(dim*1.15+hem*.10)*deep}
    else if(k===5){const low=ss(.60,.70,v+rough(x*14+o,2)*.24)*ss(1,.94,x)*ss(.06,.15,x);r=.50+.10*v+skin*1.4-.16*ss(.17,0,v);r=mix(r,.61+n*.12,low);g=low;if(q){r=.50+.20*ss(-.7,.5,lx)+.30*lit+tone*.16+ray*.07-.10*ss(.84,.97,e);g*=.15;b=dim*.5}else if(head<.5)b=(1-SH[p])*.75;if(head>.5)r+=.16*(1-low)}
    else{r=.24+tone*.10+.20*pale;if(q)r=mix(.13+.05*lit+tone*.06+.22*pale,.42+tone*.12+.24*pale,ss(.66,.92,e)*(.5+.5*q.w));else r=.30+skin+.22*pale;r=mix(r,.68+tone*.10+(q?-.06+.12*rise+.06*lit-.05*hem:n*.07),R);b=dim*mix(.6,1.0,R)*deep}
    if(R&&k!==3)g=Math.max(g,R);
    if(K>0){r=mix(r,.055+(q?.05*lit+.04*hem:n*.05+.03),K);g*=1-K;b*=1-.6*K}
    // the side line: one short tube on every scale of its row
    if(q&&q.r===6&&k!==5){const y=LY[p]/.42,c=Math.abs(y)<1?(1-y*y)*ss(.18,.34,lx)*ss(.86,.66,lx):0;r*=1-.20*c;b+=.26*c}
    // the bare head: brow, cheek plate, gill cover, nostrils, lips
    if(head>.5){face(x,v,r,g,b);r=F[0];g=F[1];b=F[2]}
    r=r*round*(1-.55*gill);b+=gill*.85;if(k!==4&&k!==5)g*=1-.35*gill;
    const t=((k*64+j)*COAT+i)*4;d[t]=clamp(r,0,1)*255;d[t+1]=clamp(g,0,1)*255;d[t+2]=clamp(b,0,1)*255;d[t+3]=(.80+.20*round)*255};
 // a fin: sixteen jointed rays that fork half way out, skin between them, a worn hem. Colour or black at the root where the breed has it
 const fin=(k,j,v)=>{for(let i=0;i<16;i++){const x=(i+.5)/16,w=v*16+rough(v*3+k,k*5)*.5,a=(.5+.5*Math.cos(6.2832*w))**2,f=(.5+.5*Math.cos(12.5664*w+.4))**1.5,l=mix(a,f*.85,ss(.38,.72,x))*(i%3===2?.80:1),hem=ss(1.18,.80,x+rough(v*11+k*5,k*3)*.55),m=rough(v*8,8+k*3)-x*.16;let r=(.34+.60*l)*mix(1,.66,x),g=0;
    if(k===0||k===6)g=k?0:.45*ss(.34,.04,x);if(k===1){const c=ss(.02,.10,rough(v*9,31)+.02)*ss(1,.5,x);r*=1-.72*c}if(k===2)r=mix(.05+.08*l,r,ss(.30,.52,x+m*.5));if(k===3){g=ss(.72,.18,x-m*.4);r*=.85}if(k===4){r*=1.05;g=.26}if(k===5){g=ss(.55,.12,x-m*.4);r*=.80}if(k===7)r*=mix(.45,.8,x);
    const t=((k*64+j)*COAT+BODY+i)*4;d[t]=clamp(r,0,1)*255;d[t+1]=clamp(g,0,1)*255;d[t+2]=l*.35*255;d[t+3]=clamp((.24+.54*l)*hem,0,1)*255}};
 const line=(k,j,L,red,ink,o)=>{const v=(j+.5)/64,round=.80+.20*Math.sin(Math.PI*clamp(v*1.02+.06,0,1)),pale=ss(.62,.95,v);for(let i=0;i<BODY;i++)dot(k,i,j,v,round,pale,L,red,ink,o);fin(k,j,v)};
 const all=[];for(let k=0;k<8;k++){const L=lay(k===5),red=RED[k]&&shake(RED[k]),ink=INK[k]&&shake(INK[k]),o=rnd()*50;
  // a scale is coloured whole or not at all, so the back edge of a patch is cut along scales. At its front edge red scales slip under white ones: half a tone there
  const tint=(P,q,w,soft)=>{const x=(q.x+q.a*.5)/BODY,y=q.y/64,m=far(P,x,y,w,o),e=.97+(q.g-.5)*.10;if(m<e)return 1;if(!soft)return 0;const n=far(P,x+.024,y,w,o);return n<e&&n<m?clamp(.62-(m-e)*1.1,.12,.55):0};
  for(const q of L){q.red=red&&k!==6?tint(red,q,.95,1):0;q.ink=ink?tint(ink,q,1.35,0):0;if(k===3)q.red=ss(.565,.665,q.y/64+(q.g-.5)*.10+rough(q.x*.03,3+o)*.16)}
  all.push([L,red,ink,o,ID,LX,LY,D,SH])}
 // all eight side by side, rows in leaps: so the browser has seen every kind of dot before it settles on fast code, and need not start over for each coat
 for(let m=0;m<64;m++)for(let k=0;k<8;k++){const a=all[k],j=m*27+31&63;[ID,LX,LY,D,SH]=a.slice(4);line(k,j,a[0],a[1],a[2],a[3])}
 return d}
