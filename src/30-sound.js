// ---------- sound: glass struck inside something thick
let ac,out,noise,on=true;
function wake(){if(!on)return;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createDynamicsCompressor();out.threshold.value=-15;out.ratio.value=8;const m=ac.createGain();m.gain.value=.85;out.connect(m).connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}}
function sound(w,f,pan){if(!on||!ac||ac.state!=='running')return;const T=ac.currentTime,p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();if(p.pan)p.pan.value=pan;p.connect(out);
 const tone=(f0,f1,len,vol)=>{const o=ac.createOscillator(),a=ac.createGain();o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(f1,T+len*.6);a.gain.setValueAtTime(.0001,T);a.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),T+.002);a.gain.exponentialRampToValueAtTime(.0001,T+len);o.connect(a).connect(p);o.start(T);o.stop(T+len+.02)};
 const v=.07+f*.75,g=w?1050:1500;if(w)tone(140+f*150,56+f*22,.16+f*.24,v);
 [[1,1,.22],[2.32,.6,.13],[4.25,.35,.07],[6.6,.2,.04]].forEach(([r,k,l],i)=>tone(g*r,g*r*.995,l*(.5+f*.8),v*k*(w?.2:.34)*Math.pow(f+.08,i*.55)));
 const s=ac.createBufferSource(),z=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;z.type='bandpass';z.frequency.value=700+f*5200;z.Q.value=.8;a.gain.setValueAtTime(f*f*.6+.008,T);a.gain.exponentialRampToValueAtTime(.0001,T+.014+f*.03);s.connect(z).connect(a).connect(p);s.start(T);s.stop(T+.06)}

