// ---------- sound: glass struck inside something thick
let ac,out,noise,on=true,busy=0,busyT=0,missed=null; // busy: how much is already sounding; missed: a hit that came while the phone was still waking its audio
const KNEE=.925;
function wake(){if(!on)return;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createDynamicsCompressor();out.threshold.value=-15;out.ratio.value=8;const m=ac.createGain();m.gain.value=.85;
 // a ceiling after the compressor: straight up to KNEE, which one hit alone never reaches; only a crowd is rounded off, so it cannot clip
 const top=ac.createWaveShaper(),n=4097,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*4,a=Math.abs(x);cv[i]=a<KNEE?x:Math.sign(x)*(KNEE+(.97-KNEE)*Math.tanh((a-KNEE)/(.97-KNEE)))}top.curve=cv;const pre=ac.createGain();pre.gain.value=.25;
 out.connect(m).connect(pre).connect(top).connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state!=='running')ac.resume().then(()=>{const h=missed;missed=null;if(h&&performance.now()-h[0]<120)sound(...h[1])}).catch(()=>{})}catch(e){}}
// kind: w* walls and zg the front glass from inside, stick a finger, zb the back wall, zo out of the jelly, zf back in. deep: 0 where the marble lies or nearer, 1 at the back wall
function sound(kind,f,pan,deep=0){if(!on||!ac)return;if(ac.state!=='running'){missed=[performance.now(),[kind,f,pan,deep]];return}
 const T=ac.currentTime,p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain(),lv=ac.createGain();if(p.pan)p.pan.value=pan;
 // a hit close behind others steps back, so a marble caught between finger and wall does not rattle; a hit on its own is untouched
 busy*=Math.exp(-Math.max(0,T-busyT)/.06);busyT=T;lv.gain.value=f/(f+.6*busy)*(1-.2*deep);busy+=f;
 if(deep>.01){const d=ac.createBiquadFilter();d.type='highshelf';d.frequency.value=1400;d.gain.value=-7*deep;p.connect(d).connect(lv)}else p.connect(lv);lv.connect(out);
 const tone=(f0,f1,len,vol,to=p,at=T,up=.002)=>{const o=ac.createOscillator(),a=ac.createGain();o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+len*.6);a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),at+up);a.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(a).connect(to);o.start(at);o.stop(at+len+.02)};
 // wet air: noise through a band that slides from h0 to h1
 const breath=(h0,h1,up,len,vol)=>{const s=ac.createBufferSource(),z=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;s.loop=true;z.type='bandpass';z.Q.value=1.2;z.frequency.setValueAtTime(h0,T);z.frequency.exponentialRampToValueAtTime(h1,T+len);a.gain.setValueAtTime(.0001,T);a.gain.exponentialRampToValueAtTime(vol,T+up);a.gain.exponentialRampToValueAtTime(.0001,T+len);s.connect(z).connect(a).connect(p);s.start(T);s.stop(T+len+.02)};
 if(kind==='zo'){tone(95,250,.26,.11,p,T,.11);breath(320,1100,.12,.2,.09);tone(520,310,.13,.075,p,T+.13,.006);return} // the jelly pulls, stretches, lets go
 if(kind==='zf'){tone(120+f*70,52,.14+f*.26,.05+f*.42,p,T,.005);tone(290,520-f*110,.09+f*.09,.035+f*.12,p,T+.035+f*.03,.012);breath(900,240,.008,.07+f*.09,.02+f*.09);return} // the body goes in, then the hole closes behind it
 const w=kind!=='stick'&&kind!=='rim',back=kind==='zb';let to=p;if(back){to=ac.createBiquadFilter();to.type='lowpass';to.frequency.value=750;to.Q.value=.5;const q=ac.createGain();q.gain.value=.75;to.connect(q).connect(p)}
 const v=.07+f*.75,g=w?1050:kind==='rim'?1980:1500;if(w)tone(140+f*150,56+f*22,(.16+f*.24)*(back?1.2:1),v,to);
 [[1,1,.22],[2.32,.6,.13],[4.25,.35,.07],[6.6,.2,.04]].forEach(([r,k,l],i)=>tone(g*r,g*r*.995,l*(.5+f*.8),v*k*(w?.2:.34)*Math.pow(f+.08,i*.55),to));
 const s=ac.createBufferSource(),z=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;z.type='bandpass';z.frequency.value=700+f*5200;z.Q.value=.8;a.gain.setValueAtTime(f*f*.6+.008,T);a.gain.exponentialRampToValueAtTime(.0001,T+.014+f*.03);s.connect(z).connect(a).connect(to);s.start(T);s.stop(T+.06)}
// the hoop. cheer: the moment of the score, a held breath and a knock from below; crack: the glass goes, with a chord that climbs as you score; appear: a bubble pops into the jelly
function voice(pan=0){if(!on||!ac||ac.state!=='running')return null;const T=ac.currentTime,o=ac.createGain();o.gain.value=1;if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1);o.connect(p).connect(out)}else o.connect(out);return{T,tone(f0,f1,len,vol,at=0,up=.002){const a=T+at,w=ac.createOscillator(),g=ac.createGain();w.frequency.setValueAtTime(f0,a);w.frequency.exponentialRampToValueAtTime(f1,a+len*.6);g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(vol,a+up);g.gain.exponentialRampToValueAtTime(.0001,a+len);w.connect(g).connect(o);w.start(a);w.stop(a+len+.02)},
 air(h0,h1,len,vol,at=0,up=.004){const a=T+at,s=ac.createBufferSource(),z=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;z.type='bandpass';z.Q.value=1;z.frequency.setValueAtTime(h0,a);z.frequency.exponentialRampToValueAtTime(h1,a+len);g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(vol,a+up);g.gain.exponentialRampToValueAtTime(.0001,a+len);s.connect(z).connect(g).connect(o);s.start(a);s.stop(a+len+.02)}}}
const SCALE=[0,2,4,7,9],root=n=>520*2**(SCALE[n%5]/12); // the note the nth score is built on
function cheer(){const v=voice();if(!v)return;v.tone(170,62,.20,.5);v.tone(1400,1390,.10,.10);if(SCORE.worth>2)v.tone(700,1400,.13,.07,0,.05)} // a curveball leans up into the break
// far: 0 a hoop right here, 1 one at the very back. A far one rings longer, over a low octave, and its top note comes back twice out of the deep
function crack(far=0){const v=voice();if(!v)return;const g=root(SCORE.n-1);v.tone(88,40,.42,.55);if(far>.15){v.tone(g/2,g/2*.998,.9+far*.5,.10*far,.02,.02);for(const[at,l]of[[.24,.055],[.48,.026]])v.tone(g*2,g*1.996,.5,l*far,at,.012)}v.air(5200,900,.26,.22);
 [[1,.20,0],[1.5,.13,.045],[2,.11,.09],[3,.05,.12]].slice(0,SCORE.clean?4:2).forEach(([k,l,at])=>{v.tone(g*k,g*k*.998,.75+far*.3+.12*SCORE.clean,l,at,.004);v.tone(g*k*1.004,g*k,.6+far*.3,l*.5,at,.004)});
 if(SCORE.worth>2){const c=SCORE.clean?1.16:1; // a curveball: a hit from below, the whole chord standing under it, a turn that winds upward as the spin did, more glass, and a long shine. tools/cheer.py holds the ladder: straight off the rim < straight clean < any curveball < clean curveball
  v.tone(62,34,.85,.42*c,.02,.012);[[.5,.16],[1,.217],[1.5,.168],[2,.122],[2.5,.06]].forEach(([k,l],i)=>{v.tone(g*k,g*k*.999,1.7+.3*SCORE.clean,l*c,.03+i*.012,.20);v.tone(g*k*1.005,g*k*1.001,1.5+.3*SCORE.clean,l*.5*c,.03+i*.012,.26)});
  [1.5,1.6875,1.5,2,2.25,2,2.5,3].forEach((k,i)=>v.tone(g*k,g*k*.999,.34+i*.06,.085*c,.10+.075*i-.0025*i*i,.006));v.tone(g*3,g*3.02,1.5,.040*c,.62,.05);v.tone(g*4,g*3.99,1.2,.016*c,.66,.05);v.air(700,4600,.60,.06*c,.08,.42);
  for(let i=0;i<14;i++){const f=1900+Math.random()*3800;v.tone(f,f*.99,.08+Math.random()*.22,(.012+Math.random()*.022)*c,.12+Math.random()*.75,.001)}}
 for(let i=0;i<9;i++){const f=2300+Math.random()*4200;v.tone(f,f*.99,.05+Math.random()*.12,.018+Math.random()*.03,.01+Math.random()*.32,.001)}}
function appear(){const v=voice();if(!v)return;v.tone(130,420,.13,.20,0,.05);v.tone(840,830,.32,.06,.07,.004);v.tone(1950,1940,.2,.03,.075,.003);v.air(300,1500,.12,.05,0,.05)}
function crackle(){const v=voice();if(!v)return;v.air(4200,900,.16,.09);for(let i=0;i<6;i++){const f=2400+Math.random()*3800;v.tone(f,f*.99,.05+Math.random()*.1,.012+Math.random()*.02,Math.random()*.16,.001)}}
// the spin of the marble, 0..1, told every frame: a soft whirr that climbs and beats faster as it winds up, and runs down with it. Each word keeps it going for a quarter of a second only, so it can never hang when the page sleeps
let whirr=null,whirrAt=0;
function spin(k){k=on&&ac&&ac.state==='running'?clamp(k,0,1):0;if(!ac)return;const T=ac.currentTime;if(!whirr){if(k<.04||!noise)return;const o=ac.createOscillator(),o2=ac.createOscillator(),n=ac.createBufferSource(),z=ac.createBiquadFilter(),g=ac.createGain(),ng=ac.createGain(),og=ac.createGain(),beat=ac.createOscillator(),bg=ac.createGain(),am=ac.createGain();
  n.buffer=noise;n.loop=true;z.type='bandpass';z.Q.value=2.2;ng.gain.value=.8;og.gain.value=.5;am.gain.value=.6;bg.gain.value=.4;g.gain.value=.0001;o.type=o2.type='sine';o.connect(og);o2.connect(og);og.connect(am);n.connect(z).connect(ng).connect(am);beat.connect(bg).connect(am.gain);am.connect(g).connect(out);for(const x of[o,o2,n,beat])x.start(T);whirr={o,o2,n,z,g,beat};whirrAt=0}
 if(k<.02&&T-whirrAt>.6){for(const x of[whirr.o,whirr.o2,whirr.n,whirr.beat])x.stop(T);whirr.g.disconnect();whirr=null;return}if(k<.02||T-whirrAt<.05)return;whirrAt=T;const f=196*2**(k*1.17),to=(p,v)=>p.setTargetAtTime(v,T,.06);
 to(whirr.o.frequency,f);to(whirr.o2.frequency,f*1.503);to(whirr.z.frequency,500+1500*k);to(whirr.beat.frequency,5+15*k);const p=whirr.g.gain;p.cancelScheduledValues(T);p.setTargetAtTime(.055*k**1.3,T,.05);p.setTargetAtTime(0,T+.25,.08)}
// the koi are light, so nothing knocks. koi: one is torn, f 0..1 how hard: its two voices slip apart, a few grains scatter, and they slide home as it knits together. slip: a new one glides past your ear, hardly there. pan -1..1
let koiAt=-9;
function koi(f=1,pan=0){const v=voice(pan);if(!v||v.T-koiAt<.14)return;koiAt=v.T;const g=root(SCORE.n)*2,l=.018+.030*clamp(f,0,1);v.tone(g,g*.90,.30,l,0,.012);v.tone(g*1.006,g*1.09,.30,l*.7,0,.012);v.air(3600,1100,.24,l*.8,0,.03);
 for(let i=0;i<5;i++)v.tone(g*(1.5+Math.random()*1.6),g*1.4,.05+Math.random()*.05,l*.35,.03+Math.random()*.24,.004);v.tone(g*.91,g,.62,l*.75,.30,.16);v.tone(g*1.08,g*1.003,.62,l*.5,.30,.16)}
function slip(pan=0){const v=voice(pan);if(!v)return;v.air(260,620,.85,.020,0,.38);v.air(700,240,.9,.012,.4,.2);v.tone(196,165,1.0,.012,.05,.4)}
// the switch and the dial are things: a click, and the small tick of a detent
function click(on){const v=voice();if(!v)return;v.tone(on?310:240,on?210:150,.035,.16);v.air(2600,1800,.02,.12);v.tone(on?2900:2300,on?2850:2250,.018,.05,.012)}
function detent(){const v=voice();if(!v)return;v.air(3400,2600,.010,.05);v.tone(1700,1500,.012,.018)}
// the power ring climbs the same five-note scale as the scores; full, it rings the fifth of the chord your next score will answer with. The throw is a breath as strong as it is, over before a quick one arrives
function charge(k){const v=voice();if(!v)return;if(k<8){const f=260*2**(SCALE[k%5]/12+(k>4?1:0));v.tone(f,f*1.01,.06,.035+.006*k,0,.004)}else{const f=1.5*root(SCORE.n);v.tone(f,f*.995,.35,.09);v.tone(f*2,f*1.99,.22,.04)}}
function whoosh(q){const v=voice();if(!v)return;v.air(420+q*500,160,.115+q*.055,.05+q*.16);v.tone(150+q*70,70,.09+q*.05,.08+q*.2)}
