// ---------- the tune of a round: "The Koi Gauntlet", by the four of us. Fifteen bars at 120 beats a minute are thirty seconds: a second of the clock is two beats
// John: the shout (F# E F# A), the five-note riff that gallops against four beats, the harmony that leaves by the window (I, IV, flat VI, flat VII, and up a minor third) and the ladder at the end
// Ringo: the drums that grow up. A heartbeat, a trot at 6 s, a gallop at 10, and the turns where the rings change: 10, 14 and 20 s. Paul: the four notes that answer (up a fifth, a step back, up a sixth) and the bass that dances
// From 20 s a straight machine groove takes over: a round bass that repeats, the riff bubbling through one filter that opens, floating pads, and the shout sung by something that is nearly a voice. Our own notes throughout
// the score is made of plain rows: [beat, midi note, beats long, loudness 0..1, voice, pan]
const TUNE_BEAT=.5,TUNE_END=60,LEVEL=.38;
function score16(){const n=[],D=50,RIFF=[0,7,14,9,12],ANSWER=[[0,0,1.5],[1.5,7,.5],[2,5,.5],[2.5,14,1.4]],SHOUT=[16,14,16,19];
 const SONG=[[0,16,1],[1,14,.5],[1.5,16,.5],[2,19,2],[4,23,1.5],[5.5,21,.5],[6,17,1],[7,19,1],[8,15,1],[9,17,.5],[9.5,19,.5],[10,24,2],[12,26,1.5],[13.5,24,.5],[14,22,1],[15,17,1]];
 const RIDE=[1.20,1.67,1.29,0.89,0.98,1.05,1.12,1.46,1.17,0.86,1.12,1.04,1.04]; // a fader, a mark every five beats, set after measuring, so that it only ever grows
 const put=(at,m,len,v,k,pan=0)=>{const x=clamp(at/5,0,11.999),i=Math.floor(x);if(at<TUNE_END-.01)n.push([at,m,Math.min(len,TUNE_END-at),v*(RIDE[i]+(RIDE[i+1]-RIDE[i])*(x-i)),k,pan])};
 // chords: [beat, root above D]
 const CH=[[0,0],[4,5],[8,7],[12,0],[16,5],[20,8],[24,10],[28,3],[32,8],[36,11],[38,13],[40,6],[44,8],[48,10],[50,12],[52,14],[53,16],[54,17],[55,18],[56,19]],root=b=>{let r=0;for(const[t,x]of CH)if(t<=b+1e-6)r=x;return r},low=r=>r>8?r-12:r;
 const run=(at,r,v,len=1)=>[0,4,7,9,12,16,19,21].forEach((s,i)=>put(at+i*len/8,D+12+r+s,.25,v*(.6+.05*i),'harp',-.5+i/8));
 const timp=(at,bars,P,v)=>{for(let b=0;b<bars*4;b+=4)for(const[x,o,q]of P)put(at+b+x,D-12+low(root(at+b+x))+o,.5,v*q,'timp')};
 // 0 to 6 s: stars. A heart far below, a slow harp, and (George's idea) the shout alone at half speed on one far bell, a faint echo two octaves above. Then Paul's four notes, sung softly. One quick run of the harp sweeps into the tune, and comes back once, before the lift
 timp(0,3,[[0,0,1],[.5,0,.6]],.42);
 for(const[t,m,l]of[[0,16,2],[2,14,1],[3,16,1],[4,19,2.6]]){put(t,D+m+12,l*1.05,.46,'bell');put(t+.75,D+m+36,.6,.06,'bell',.5)}[[7,69,1.4],[8.5,76,.5],[9,74,.5],[9.5,83,2]].forEach(([t,m,l])=>put(t,m,l,.36,'lead'));
 for(let i=0;i<12;i++)put(i+.5,D+12+root(i)+[0,7,14,16][i%4],1.4,.24,'harp',i%2?.4:-.4);run(11,7,.24);
 // 6 to 14 s: the tune. It trots for two bars, then it gallops
 for(const[t,m,l]of SONG)put(12+t,D+m,l*.96,t<8?.46:.52,'lead');timp(12,2,[[0,0,1],[.5,0,.5],[2,7,.7],[2.5,7,.4]],.44);timp(20,2,[[0,0,1],[.5,0,.4],[.75,0,.5],[1,0,.7],[2,7,.9],[2.5,7,.4],[2.75,7,.5],[3,0,.7],[3.5,7,.45],[3.75,7,.5]],.46);
 run(27,10,.34);
 // 14 to 20 s: a minor third up, everybody. Two bars of the shout, then the answer, sung out
 for(const[t,m,l]of SONG.slice(0,8)){put(28+t,D+3+m,l*.96,.56,'lead');put(28+t,D-9+m,l*.96,.24,'brass')}for(const[t,m,l]of ANSWER){put(36+t,D+11+m,l,.58,'lead');put(36+t,D+23+m,l,.24,'bell',.3)}
 timp(28,3,[[0,0,1],[.5,0,.4],[.75,0,.5],[1,0,.7],[2,7,.9],[2.5,7,.4],[2.75,7,.5],[3,0,.7],[3.5,7,.45],[3.75,7,.5]],.50);
 for(let b=28;b<40;b++)if(b%2)put(b,0,.12,.24,'snap');for(let i=0;i<24;i++)put(28+i/2,0,.08,i%2?.13:.07,'hat',.2);
 // the riff: a light gallop first, then bubbling sixteenths. Its count never starts again, so it never lands on the same foot
 let k=0;for(let b=12;b<TUNE_END;b++)for(const o of b<40?[0,.5,.75]:[0,.25,.5,.75])put(b+o,D+12+low(root(b+o))+RIFF[k++%5],b<40?(o?.24:.45):.30,b<40?(.20+.005*(b-12))*(o?.8:1):.34+.006*(b-40),b<40?'gallop':'bubble',b<40?0:k%2?.35:-.35);
 // chords: brass on the way up, floating pads from 20 s
 for(let i=3;i<CH.length;i++){const[t,r]=CH[i],l=(CH[i+1]?.[0]??TUNE_END)-t;[0,4,7].forEach((x,j)=>put(t,D+low(r)+x+(t<40?0:12),l*(t<40?.97:1.06),t<40?.15+.004*(t-12):.30,t<40?'brass':'pad',(j-1)*.4))}
 // the bass: long, then dancing in octaves, then one round figure that goes round and round
 for(let b=12;b<28;b+=2)put(b,D-12+low(root(b)),1.6,.42,'bass');for(let b=28;b<40;b+=2)for(const[x,o,v]of[[0,0,.55],[.5,12,.32],[.75,7,.34],[1,0,.48],[1.5,12,.34],[1.75,7,.30]])put(b+x,D-12+low(root(b+x))+o,x%1?.24:.42,v,'bass');
 for(let b=40;b<TUNE_END;b+=4)for(const[x,o,l]of[[0,0,.7],[.75,0,.25],[1,12,.45],[1.5,7,.5],[2,0,.7],[2.75,9,.25],[3,12,.45],[3.5,7,.5]])put(b+x,D-12+low(root(b+x))+o,l,.60,'round');
 // 20 to 30 s: a straight beat under it all
 for(let b=40;b<TUNE_END;b++){put(b,33,.4,.62+.006*(b-40),'kick');if(b%2)put(b,0,.12,.28+.006*(b-40),'snap');for(let i=0;i<4;i++)if(i%2===0||b>=48)put(b+i/4,0,.08,(i===2?.20:.08)+.003*(b-40),'hat',i%2?.4:-.2)}
 // the voice in the machine: the shout, the answer, the shout on every step of the ladder, shorter and shorter, and one long note that leans on home
 [[0,1],[1,.5],[1.5,.5],[2,1.8]].forEach(([t,l],i)=>put(40+t,D+6+SHOUT[i],l*.97,.60,'voice'));for(const[t,m,l]of ANSWER)put(44+t,D+8+m,l*.97,.62,'voice');
 for(const at of[48,50]){const r=root(at);SHOUT.forEach((m,i)=>{put(at+i*.5,D+m+low(r),.47,.64,'voice');put(at+i*.5,D+12+m+low(r),.4,.20,'bell',.4)})}
 for(let at=52;at<56;at++){const r=root(at)-12;SHOUT.forEach((m,i)=>put(at+i*.25,D+m+r,.24,.68,'voice'));put(at,D+24+r+7,.8,.22,'bell',-.4)}
 put(56,D+21,4,.76,'voice');for(let i=0;i<16;i++)put(56+i/4,D+19+[0,2,7,12][i%4],.3,.20+.012*i,'bell',i%2?.5:-.5);
 for(let i=0;i<32;i++)put(56+i/8,D-5,.2,.18+.013*i,'timp');put(48,D-5,12,.40,'rise');
 put(TUNE_END-.02,0,.1,0,'cut');return n.sort((a,b)=>a[0]-b[0])}
let tune=null;
// what the voices share, so that a phone has little to do: the big dark room, the filter of the bubbles, a slow phaser for the pads, a mouth for the voice, and a lid each for gallop and brass
function tuneDesk(){const G=(v,to)=>{const g=ac.createGain();g.gain.value=v;if(to)g.connect(to);return g},Z=(type,f,Q,to)=>{const z=ac.createBiquadFilter();z.type=type;z.frequency.value=f;z.Q.value=Q;if(to)z.connect(to);return z};
 const all=G(LEVEL,out),duck=G(1,all),dry=Z('peaking',1000,.5,duck),floor=G(1,all),wet=G(.85),n=Math.floor(ac.sampleRate*3.2),b=ac.createBuffer(2,n,ac.sampleRate),conv=ac.createConvolver();dry.gain.value=-3;
 for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=(Math.random()*2-1-l)*(.55-.42*t);d[i]=l*(1-t)**2.6*(i<900?i/900:1)}}conv.buffer=b;wet.connect(conv).connect(duck);
 const to=send=>{const g=G(1,dry);g.connect(G(send,wet));return g},bubble=Z('lowpass',500,5,to(.25)),gallop=Z('lowpass',2200,.7,to(.28)),brass=Z('lowpass',1300,.6,to(.45)),pad=G(1),pads=to(.55),lfo=ac.createOscillator(),sway=G(500);
 let x=pad;lfo.frequency.value=.22;lfo.connect(sway);for(const f of[500,900,1500,2300]){const a=Z('allpass',f,.6);sway.connect(a.detune);x.connect(a);x=a}pad.connect(pads);x.connect(pads);lfo.start();
 const voice=G(1),said=to(.40),mouth=[[700,7,1],[1150,9,.8],[2600,9,.45]].map(([f,Q,g])=>{const z=Z('bandpass',f,Q,G(g*2.2,said));voice.connect(z);return z});const body=Z('lowpass',420,.7,G(.55,said));voice.connect(body);
 return{all,duck,dry,floor,wet,lfo,bubble,gallop,brass,pad,voice,mouth}}
function playNote([beat,m,len,v,kind,pan=0],T){if(kind==='cut'){const g=tune.all.gain;g.setValueAtTime(LEVEL,T);g.linearRampToValueAtTime(.0001,T+.03);return}
 const f=440*520/523.251*2**((m-69)/12),L=Math.max(.04,len*TUNE_BEAT),near=clamp(beat/TUNE_END,0,1),bus=tune[kind],g=ac.createGain(),low=/timp|bass|round|kick/.test(kind);let to=g;if(pan&&ac.createStereoPanner){to=ac.createStereoPanner();to.pan.value=pan;g.connect(to)} // tuned to the notes the scores ring in
 if(bus)to.connect(bus);else{to.connect(low?tune.floor:tune.dry);const w=ac.createGain();w.gain.value=low?.10:/snap|hat/.test(kind)?.18:1-.55*near;to.connect(w).connect(tune.wet)}
 const osc=(type,f0,vol,l=L,up=.004,f1=f0)=>{const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,T);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,T+l);a.gain.setValueAtTime(.0001,T);a.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),T+Math.min(up,l*.9));a.gain.exponentialRampToValueAtTime(.0001,T+l);o.connect(a).connect(g);o.start(T);o.stop(T+l+.02)};
 // a note that is held, by a few oscillators at once: up, stays, and off
 const hold=(types,vol,up,into=g)=>{const a=ac.createGain(),u=Math.min(up,L*.45),off=Math.min(.10,L*.3);a.gain.setValueAtTime(0,T);a.gain.linearRampToValueAtTime(vol,T+u);a.gain.linearRampToValueAtTime(vol*.8,T+L-off);a.gain.linearRampToValueAtTime(0,T+L);a.connect(into);return types.map(([t,d])=>{const o=ac.createOscillator();o.type=t;o.frequency.value=f*d;o.connect(a);o.start(T);o.stop(T+L+.02);return o})},lid=(hz,Q=.7)=>{const z=ac.createBiquadFilter();z.type='lowpass';z.Q.value=Q;z.frequency.value=hz;z.connect(g);return z};
 if(kind==='lead')hold([['triangle',1],['sawtooth',1.003],['sawtooth',.997]],v*.24,.03,lid(900+f*1.5+1500*near));
 else if(kind==='voice'){const[a,o]=hold([['sawtooth',1.002],['sawtooth',.998]],v*.38,.025);for(const x of[a,o]){x.frequency.setValueAtTime(f*.955,T);x.frequency.exponentialRampToValueAtTime(f*(x===a?1.002:.998),T+.06)} // it slides up into every note, and the mouth goes from round to wide
  const V=[[430,800,2500],[720,1150,2600],[330,2000,2900],[560,900,2600]],q=V[Math.round(beat*4)%4],w=V[(Math.round(beat*4)+1)%4];tune.mouth.forEach((z,i)=>{z.frequency.setTargetAtTime(q[i],T,.02);z.frequency.setTargetAtTime(w[i],T+L*.45,Math.max(.04,L*.18))})}
 else if(kind==='bubble'){tune.bubble.frequency.setTargetAtTime(480*14**clamp((beat-40)/19,0,1),T,.05);osc('sawtooth',f,v*1.15,L+.05);osc('square',f*.5,v*.30,L)}
 else if(kind==='pad')hold([['sawtooth',1.004],['triangle',.997]],v*.15,.5);
 else if(kind==='brass')hold([['sawtooth',1],['sawtooth',1.005]],v*.16,.09);
 else if(kind==='gallop'){osc('sawtooth',f,v*.14,L+.03);osc('triangle',f,v*.24,L+.05)}
 else if(kind==='harp'){osc('triangle',f,v*.42,L+.35);if(near<.5)osc('sine',f*2,v*.10,L*.6+.1)}
 else if(kind==='bell'){osc('sine',f,v*.34,L+.45,.002);osc('sine',f*2.76,v*.08,.14,.001)}
 else if(kind==='bass'){osc('triangle',f,v*.55,L+.05);osc('sawtooth',f,v*.10,L)}
 else if(kind==='round'){hold([['sine',1]],v*.30,.012);hold([['triangle',1],['sawtooth',2]],v*.17,.012,lid(520+500*near,2))}
 else if(kind==='timp'){osc('sine',f*1.25,v*.75,.34,.003,f);osc('triangle',f*3,v*.10,.07,.001,f*1.6)}
 else if(kind==='kick')osc('sine',f*2.6,v*.62,.24,.002,f*.85);
 else if(kind==='rise')osc('sawtooth',f,v*.07,L,L*.97,f*2);
 else{const s=ac.createBufferSource(),z=ac.createBiquadFilter(),a=ac.createGain(),l=kind==='snap'?.10:.05;s.buffer=noise;z.type='highpass';z.frequency.value=kind==='snap'?2600:6500;a.gain.setValueAtTime(v,T);a.gain.exponentialRampToValueAtTime(.0001,T+l);s.connect(z).connect(a).connect(g);s.start(T);s.stop(T+l+.02)}}
// starts when the clock starts, or in the middle, sec seconds in, when a round goes on after standing still: long notes that would be sounding there are taken up again for what is left of them; tuneTo is told the clock every frame and writes the next bit of the score, a quarter second ahead, so a phone put away or a round left early leaves nothing hanging
function tuneStart(sec=0){if(!on||!ac||ac.state!=='running')return;tuneStop(.05);tune={...tuneDesk(),rows:score16(),i:0,t0:ac.currentTime+.03-sec};if(sec>0){const at=sec/TUNE_BEAT,r=tune.rows,k=r.findIndex(x=>x[0]>=at),old=r.slice(0,k<0?r.length:k).filter(x=>x[2]>=2&&x[0]+x[2]>at+.5).map(([a,m,l,...q])=>[at,m,a+l-at,...q]);tune.rows=[...old,...r.slice(k<0?r.length:k)]}}
function tuneTo(sec){if(!tune)return;const at=ac.currentTime-tune.t0;if(Math.abs(at-sec)>.12)tune.t0=ac.currentTime-sec;while(tune.i<tune.rows.length&&tune.rows[tune.i][0]*TUNE_BEAT<sec+.25){const r=tune.rows[tune.i++],T=tune.t0+r[0]*TUNE_BEAT;if(T>ac.currentTime-.05)playNote(r,Math.max(T,ac.currentTime))}}
// a score: the tune steps back for half a second, the bass and the drum go on. Called from cheer()
function tuneDuck(){if(!tune)return;const g=tune.duck.gain,T=ac.currentTime;g.cancelScheduledValues(T);g.setTargetAtTime(.35,T,.02);g.setTargetAtTime(1,T+.45,.18)}
function tuneStop(fade=.6){if(!tune)return;const{all,lfo}=tune,T=ac.currentTime;tune=null;lfo.stop(T+fade+.1);all.gain.cancelScheduledValues(T);all.gain.setValueAtTime(Math.max(.0001,all.gain.value),T);all.gain.exponentialRampToValueAtTime(.0001,T+fade);setTimeout(()=>all.disconnect(),(fade+.2)*1000)}
