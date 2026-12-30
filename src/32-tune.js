// ---------- the tune of a round, Paul's second take: "Leaving the ground". Fifteen bars at 120 beats a minute are thirty seconds to the hair; every second of the clock falls on a beat
// The hook has two big leaps in a row: up a fifth, one step back, up a sixth, and there it hangs: G D C A. Stars first (0-6 s: a celesta says those four notes, slowly, over a harp), then the tune over a light gallop (6-14 s, F), then a whole tone higher with everything flying (14-22 s, G), then only its head, shorter and shorter, on a stair of chords that never turns back (22-30 s). Cut on the held dominant, one step before home
// F and G both hold every note the scores ring in (C, D, E, G, A), and it is tuned to them (520 Hz, not 523)
// the score is made of plain rows: [beat, midi note, beats long, loudness 0..1, voice, pan]
const BEAT=.5,END=60,TUNED=520/523.251;
// two faders, one for tune and glitter, one for the floor, a mark every five beats, ridden after measuring so that it only ever grows
const WHEEL=[.88,.90,.88,.96,.94,.93,.93,.93,.93,1.02,.94,.80,.72],FLOOR=[.88,.88,.88,.93,.91,.90,.90,.90,.90,.95,.88,.76,.68],ride=(F,at)=>{const x=clamp(at/5,0,11.999),i=Math.floor(x);return F[i]+(F[i+1]-F[i])*(x-i)};
const HOOK=[[0,67,1.5],[1.5,74,.5],[2,72,.5],[2.5,81,1.5],[4,79,.5],[4.5,77,.5],[5,74,1],[6,76,2]],ANSWER=[[0,67,1.5],[1.5,74,.5],[2,72,.5],[2.5,81,1],[3.5,82,.5],[4,84,.5],[4.5,83,.5],[5,79,1],[6,84,2]],
 FLIGHT=[[0,82,1.5],[1.5,79,.5],[2,84,1.5],[3.5,81,.5],[4,86,1.5],[5.5,83,.5],[6,81,2]],TUNEHEAD=[9,16,14,23]; // the hook's four notes, counted from the root under them
// [beat, beats, root, third] of every chord. Four and one, flat seven and five; the lift; flat six, flat seven, home; the stair
const CHORDS=[[0,4,46,4],[4,4,45,3],[8,4,48,5],[12,2,46,4],[14,2,41,4],[16,2,39,4],[18,2,48,4],[20,2,46,4],[22,2,45,3],[24,2,43,4],[26,2,38,4],
 [28,2,48,4],[30,2,43,4],[32,2,41,4],[34,2,50,4],[36,2,39,4],[38,2,41,4],[40,2,43,4],[42,2,50,4],[44,2,36,4],[46,2,38,4],[48,2,39,4],[50,2,41,4],[52,1,43,4],[53,1,45,4],[54,1,46,4],[55,1,48,4],[56,4,50,4]];
function score16(){const n=[],high=k=>k==='lead'||k==='bell'||k==='harp'||k==='glit',put=(at,m,len,v,k,pan=0)=>n.push([at,m,Math.min(len,END-at),v*ride(high(k)?WHEEL:FLOOR,at),k,pan]),wide=(i,w)=>(i%2?1:-1)*w;
 const sing=(at,T,up,v,oct)=>{for(const[t,m,l]of T){put(at+t,m+up,l*.97,v,'lead');if(oct)put(at+t,m+up+(oct>1?12:-12),l*.95,v*.42,'lead',oct>1?.3:-.3)}},run=(at,from,steps,count,v)=>{let m=from;for(let i=0;i<count;i++){put(at+i/count*steps[0],m,.5,v*(.6+.4*i/count),'harp',-.5+i/count);m+=steps[1+i%(steps.length-1)]}};
 for(const[at,len,r,t]of CHORDS){const up=r<44?12:0,c=[r+up+12,r+up+12+t,r+up+19];
  if(at<12){c.forEach((m,i)=>put(at,m,len*1.15,.20,'pad',wide(i,.4)));put(at,r,len,.24,'pad');[0,7,12,12+t,19,12+t,12,7].forEach((o,i)=>put(at+i*len/8,r+up+o,1.2,.20+.004*at,'harp',-.35+.1*i))}
  else{const f=at>=28,g=at>=44,k=(at-12)/48;
   // a bass that dances: root, up an octave, down to the fifth, root again before the beat
   for(let b=0;b<len;b+=2){const l=Math.min(2,len-b);for(const[x,o,v]of[[0,0,.55],[.5,12,.30],[.75,7,.34],[1,0,.46],[1.5,12,.32],[1.75,7,.30]])if(x<l)put(at+b+x,r+o,x%1?.24:.42,v*(.8+.35*k),'bass')}
   // strings: long, short short. In full flight the gaps close
   for(let b=0;b<len;b++){put(at+b,c[0],.42,.34,'string',-.3);put(at+b+.5,c[1],.20,.26,'string',.3);put(at+b+.75,c[2],.20,.30,'string',.3);if(f)put(at+b+.25,c[2],.18,.18+.10*k,'string',-.2);if(g&&at<52)put(at+b+.5,c[0]+12,.18,.22,'string',0)}
   c.forEach((m,i)=>put(at,m,len*.98,(f?.24:.12)+(g?.06:0),'brass',wide(i,.35)));
   put(at,r<42?r:r-12,.8,f?.50:.30,'timp')}}
 // stars: the four notes, and the question they leave
 [[0,67,2],[2,74,2],[4,72,1],[5,81,3],[8,79,1],[9,76,1.5]].forEach(([t,m,l])=>{put(t,m,l,.55,'bell');put(t+.75,m+12,1,.13,'bell',.5)});[[1,91],[3.5,98],[6.5,93],[8.5,96]].forEach(([t,m],i)=>put(t,m,1,.10,'glit',wide(i,.7)));
 run(10,60,[2,2,2,3,2,3],12,.42);
 // the tune, light on its feet
 sing(12,HOOK,0,.50,0);sing(20,ANSWER,0,.54,0);[12,16,20,24].forEach((t,i)=>{put(t,[89,86,89,91][i],1.5,.12,'glit',wide(i,.6));put(t+2.5,[93,91,94,93][i],1,.10,'glit',wide(i+1,.6))});
 run(26.5,62,[1.5,2,2,3,2],12,.50);
 // off the ground: a whole tone up, sung in two octaves
 sing(28,HOOK,2,.56,1);sing(36,FLIGHT,0,.60,1);for(let i=0;i<16;i++)put(28+i,[98,95,91,95][i%4],.5,.10,'glit',wide(i,.6));for(let i=0;i<32;i++)put(28+i/2,0,.1,i%2?.17:.09,'tap',.2);
 run(42.5,62,[1.5,2,2,3,2],12,.56);
 // the stair: down to the ground once more, and up without a step back, C D E flat F G A B flat C. The head of the hook in two beats, then in one; at the top the note that leans on home, and it is cut
 const step={36:48,38:50,39:51,41:53,43:55,45:57,46:58,48:60};
 for(const[at,len,r]of CHORDS.filter(c=>c[0]>=44&&c[0]<56)){const o=step[r],twin=at<50?12:-12,v=.60+.012*(at-44);if(len===2)[[0,.75],[.75,.25],[1,.5],[1.5,.5]].forEach(([t,l],i)=>{put(at+t,o+TUNEHEAD[i],l,v,'lead');put(at+t,o+TUNEHEAD[i]+twin,l,v*.45,'lead',-.3)});
  else[[0,.25,1],[.25,.25,2],[.5,.5,3]].forEach(([t,l,i])=>{put(at+t,o+TUNEHEAD[i],l,v,'lead');put(at+t,o+TUNEHEAD[i]+twin,l,v*.45,'lead',-.3)})}
 [[0,84,.5],[.5,86,.5],[1,84,.5],[1.5,86,.5],[2,88,.5],[2.5,86,.5],[3,90,1]].forEach(([t,m,l])=>{put(56+t,m,l,.74,'lead');put(56+t,m-12,l,.32,'lead',-.3)});
 for(let i=0;i<32;i++)put(44+i/2,0,.1,(i%2?.20:.12)+.004*i,'tap',.2);for(let i=0;i<16;i++)put(52+i/2,0,.1,.10+.012*i,'tap',-.2);
 for(let i=0;i<16;i++)put(44+i/2,[91,95,98,95][i%4],.4,.10+.004*i,'glit',wide(i,.6));
 for(let i=0;i<24;i++)put(52+i/6,[62,66,69,72,74,78][i%6]+(i>11?12:0),.3,.24+.008*i,'harp',wide(i,.5));for(let i=0;i<32;i++)put(56+i/8,[62,64,66,67,69,71,72,74][i%8]+12*Math.floor(i/8)-(i>23?12:0),.3,.34+.008*i,'harp',-.6+i/27);
 for(let i=0;i<16;i++)put(52+i/4,[31,33,34,36][i>>2],.3,.26+.012*i,'timp');for(let i=0;i<24;i++)put(56+i/6,38,.3,.30+.016*i,'timp');
 put(END-.02,0,.1,0,'cut');return n.sort((a,b)=>a[0]-b[0])}
// how near it stands, 0 far off among the stars, 1 all around you
const nearBy=beat=>clamp(beat/40,0,1);
let tune=null;
function starRoom(){const n=Math.floor(ac.sampleRate*3.6),b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=(Math.random()*2-1-l)*(.55-.42*t);d[i]=l*(1-t)**2.6*(i<900?i/900:1)}}const v=ac.createConvolver();v.buffer=b;return v}
function playNote([beat,m,len,v,kind,pan=0],T){if(kind==='cut'){const g=tune.all.gain;g.setValueAtTime(LEVEL,T);g.linearRampToValueAtTime(.0001,T+.03);return}
 const f=440*TUNED*2**((m-69)/12),L=Math.max(.04,len*BEAT),near=nearBy(beat),g=ac.createGain(),wet=ac.createGain(),low=kind==='bass'||kind==='timp';let to=g;if(pan&&ac.createStereoPanner){to=ac.createStereoPanner();to.pan.value=clamp(pan,-1,1);g.connect(to)}to.connect(low?tune.floor:tune.dry);to.connect(wet).connect(tune.wet);wet.gain.value={bass:.05,timp:.16,string:.22,lead:.42,brass:.40,tap:.12}[kind]??.95-.35*near;
 const env=(vol,l,up,hold)=>{const a=ac.createGain(),p=a.gain;p.setValueAtTime(.0001,T);p.exponentialRampToValueAtTime(Math.max(.0002,vol),T+Math.min(up,l*.6));if(hold)p.setTargetAtTime(vol*.72,T+up,.25);if(hold){p.setTargetAtTime(.0001,T+l,.035)}else p.exponentialRampToValueAtTime(.0001,T+l);a.connect(g);return a};
 const osc=(type,f0,vol,l=L,up=.004,f1=f0)=>{const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,T);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,T+l);o.connect(env(vol,l,up));o.start(T);o.stop(T+l+.02)};
 // a bowed or blown voice: saws through a filter that opens with the breath
 const bow=(fs,vol,open,up,shake)=>{const z=ac.createBiquadFilter(),a=env(vol,L,up,true);z.type='lowpass';z.Q.value=.7;z.frequency.setValueAtTime(f*1.6,T);z.frequency.linearRampToValueAtTime(Math.min(9000,f*open),T+Math.min(.16,L*.6));z.connect(a);let q=null;if(shake&&L>.4){const w=ac.createOscillator();q=ac.createGain();w.frequency.value=5.6;q.gain.setValueAtTime(0,T);q.gain.linearRampToValueAtTime(f*.0075,T+Math.min(L,.55));w.connect(q);w.start(T);w.stop(T+L+.13)}
  for(const[type,k,x]of fs){const o=ac.createOscillator(),y=ac.createGain();o.type=type;o.frequency.value=f*k;y.gain.value=x;if(q)q.connect(o.frequency);o.connect(y).connect(z);o.start(T);o.stop(T+L+.13)}};
 if(kind==='lead')bow([['sawtooth',1,.6],['sawtooth',1.005,.45],['triangle',1,.5]],v*.30,5.5,.03,true);
 else if(kind==='string')bow([['sawtooth',1,.8]],v*.30,3.6,.012);
 else if(kind==='brass')bow([['sawtooth',1,1]],v*.26,2.4+1.6*near,Math.min(.35,L*.4));
 else if(kind==='bell'){osc('sine',f,v*.34,L+1.2);osc('sine',f*3.98,v*.10,.35,.001);osc('triangle',f*2,v*.05,L*.8)}
 else if(kind==='harp'){osc('triangle',f,v*.36,L+.06+.32*(1-near),.002);if(near<.9)osc('sine',f*2.01,v*.08,.16,.001)}
 else if(kind==='glit'){osc('sine',f*2,v*.32,.5-.2*near,.001)}
 else if(kind==='pad'){osc('triangle',f,v*.26,L,L*.35);osc('sine',f*1.003,v*.20,L,L*.5)}
 else if(kind==='bass'){osc('triangle',f,v*.55,L+.05,.005);osc('sawtooth',f*2,v*.055,L*.8,.004);osc('sine',f*3,v*.06,.06,.001)}
 else if(kind==='timp'){osc('sine',f*1.12,v*.75,.34,.003,f);osc('triangle',f*2.9,v*.10,.07,.001,f*2)}
 else{const s=ac.createBufferSource(),z=ac.createBiquadFilter();s.buffer=noise;z.type='highpass';z.frequency.value=5200;s.connect(z).connect(env(v,.06,.001));s.start(T);s.stop(T+.08)}}
// starts when the clock starts; tuneTo is told the clock every frame and writes the next bit of the score, a quarter second ahead, so a phone put away or a round left early leaves nothing hanging
const LEVEL=.42;
function tuneStart(){if(!on||!ac||ac.state!=='running')return;tuneStop(.05);const all=ac.createGain(),duck=ac.createGain(),dry=ac.createBiquadFilter(),floor=ac.createGain(),wet=ac.createGain();all.gain.value=LEVEL;wet.gain.value=.85;dry.type='peaking';dry.frequency.value=1000;dry.Q.value=.5;dry.gain.value=-3;dry.connect(duck);floor.connect(all);wet.connect(starRoom()).connect(duck);duck.connect(all);all.connect(out);tune={all,duck,dry,floor,wet,rows:score16(),i:0,t0:ac.currentTime+.03}}
function tuneTo(sec){if(!tune)return;const at=ac.currentTime-tune.t0;if(Math.abs(at-sec)>.12)tune.t0=ac.currentTime-sec;while(tune.i<tune.rows.length&&tune.rows[tune.i][0]*BEAT<sec+.25){const r=tune.rows[tune.i++],T=tune.t0+r[0]*BEAT;if(T>ac.currentTime-.05)playNote(r,Math.max(T,ac.currentTime))}}
// a score: the wheel steps back for half a second, the bass and the drum go on. Called from cheer()
function tuneDuck(){if(!tune)return;const g=tune.duck.gain,T=ac.currentTime;g.cancelScheduledValues(T);g.setTargetAtTime(.35,T,.02);g.setTargetAtTime(1,T+.45,.18)}
function tuneStop(fade=.6){if(!tune)return;const{all}=tune,T=ac.currentTime;tune=null;all.gain.cancelScheduledValues(T);all.gain.setValueAtTime(Math.max(.0001,all.gain.value),T);all.gain.exponentialRampToValueAtTime(.0001,T+fade);setTimeout(()=>all.disconnect(),(fade+.2)*1000)}
