// ---------- the tune of a round: sixteen bars at 128 beats a minute are thirty seconds to the hair, so the music is the clock. A tumble of notes, our own, that starts alone, slow and far away, and closes in
// the score is made of plain rows: [beat, midi note, beats long, loudness 0..1, voice]. Voices: bell, bass, pad, thump, hat, rise
const BEAT=60/128,CELL=[74,81,77,85,76,82,69,80]; // D A F C# E Bb A G#: it never lands
function score16(){const n=[],put=(...a)=>n.push(a);
 // the climb: how many half tones up the whole thing stands in each bar
 const UP=[0,0,0,0, 0,0,1,1, 2,2,3,3, 4,5,6,7];
 for(let bar=0;bar<16;bar++){const u=UP[bar],at=bar*4;
  // the tumble: a note a beat, then two, then four; it gets louder and drier as it comes nearer
  const per=bar<2?1:bar<8?2:4,v=.30+.028*bar;for(let i=0;i<4*per;i++){const k=(bar*3+i)%8,o=bar>=12&&i%4===0?12:0;put(at+i/per,CELL[k]+u+o,bar<4?1.6:.42,v*(i%per?.72:1),'bell')}
  if(bar%4===0&&bar<12)put(at,38+u,16,.34,'pad');if(bar>=12)put(at,38+u,4,.40,'pad');
  if(bar>=4&&bar<8)for(const b of[0,.5,2,2.5])put(at+b,36,.3,b%2?.26:.42,'thump'); // a heart
  if(bar>=8)for(let b=0;b<4;b+=bar<12?1:.5)put(at+b,36,.3,b%1?.36:.55,'thump');
  if(bar>=8)for(let b=0;b<4;b+=.5)put(at+b,(b===3.5?39:b===2.5?44:38)-0+u,.4,.36+.02*(bar-8),'bass');
  if(bar>=10)for(let b=.25;b<4;b+=.5)put(at+b,0,.1,.10+.012*(bar-10),'hat')}
 put(56,50,8,.5,'rise');return n.sort((a,b)=>a[0]-b[0])}
// how near the tune stands, 0 far off in a big dark room, 1 at your ear: less echo, more edge
const nearBy=beat=>clamp(beat/64,0,1);
let tune=null;
function room(){const n=ac.sampleRate*3.2,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=(Math.random()*2-1-l)*(.55-.42*t);d[i]=l*(1-t)**2.6*(i<900?i/900:1)}}const v=ac.createConvolver();v.buffer=b;return v}
function playNote([beat,m,len,v,kind],T){const f=440*2**((m-69)/12),L=len*BEAT,near=nearBy(beat),g=ac.createGain(),wet=ac.createGain();g.connect(tune.dry);g.connect(wet).connect(tune.wet);wet.gain.value=kind==='thump'||kind==='bass'?.10:.95-.70*near;
 const osc=(type,f0,vol,l=L,up=.004,f1=f0)=>{const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,T);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,T+l);a.gain.setValueAtTime(.0001,T);a.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),T+up);a.gain.exponentialRampToValueAtTime(.0001,T+l);o.connect(a).connect(g);o.start(T);o.stop(T+l+.02)};
 if(kind==='bell'){osc('triangle',f,v*.30,L+.25);osc('sine',f*2.01,v*.09,L*.6+.05);osc('square',f,v*.05*near,L*.5+.03)}
 else if(kind==='bass'){osc('triangle',f,v*.5,L+.05);osc('sawtooth',f,v*.10*near,L)}
 else if(kind==='pad'){osc('triangle',f,v*.30,L,L*.35);osc('sine',f*1.503,v*.16,L,L*.5);osc('sine',f*2.005,v*.10,L,L*.6)}
 else if(kind==='thump')osc('sine',118,v*.8,.22,.003,44);
 else if(kind==='rise')osc('sawtooth',f,v*.09,L,L*.95,f*4);
 else{const s=ac.createBufferSource(),z=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;z.type='highpass';z.frequency.value=6500;a.gain.setValueAtTime(v,T);a.gain.exponentialRampToValueAtTime(.0001,T+.045);s.connect(z).connect(a).connect(g);s.start(T);s.stop(T+.06)}}
// starts when the clock starts; tuneTo is told the clock every frame and writes the next bit of the score, a quarter second ahead, so a phone put away or a round left early leaves nothing hanging
function tuneStart(){if(!on||!ac||ac.state!=='running')return;tuneStop(.05);const all=ac.createGain(),dry=ac.createGain(),wet=ac.createGain();all.gain.value=.42;wet.gain.value=.8;dry.connect(all);wet.connect(room()).connect(all);all.connect(out);tune={all,dry,wet,rows:score16(),i:0,t0:ac.currentTime+.03}}
function tuneTo(sec){if(!tune)return;const at=ac.currentTime-tune.t0;if(Math.abs(at-sec)>.12)tune.t0=ac.currentTime-sec;while(tune.i<tune.rows.length&&tune.rows[tune.i][0]*BEAT<sec+.25){const r=tune.rows[tune.i++],T=tune.t0+r[0]*BEAT;if(T>ac.currentTime-.05)playNote(r,Math.max(T,ac.currentTime))}}
function tuneStop(fade=.6){if(!tune)return;const{all}=tune,T=ac.currentTime;tune=null;all.gain.cancelScheduledValues(T);all.gain.setValueAtTime(all.gain.value,T);all.gain.exponentialRampToValueAtTime(.0001,T+fade);setTimeout(()=>all.disconnect(),(fade+.2)*1000)}
