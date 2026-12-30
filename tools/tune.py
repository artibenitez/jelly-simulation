"""Renders the tune of a round (src/32-tune.js) offline to a wav and measures it by the second. usage: tune.py OUT.wav [TUNE.js]"""
import sys,base64,pathlib,wave,numpy as np
from playwright.sync_api import sync_playwright
SR=44100;root=pathlib.Path(__file__).parent.parent;js=(root/'src/30-sound.js').read_text()+pathlib.Path(sys.argv[2] if len(sys.argv)>2 else root/'src/32-tune.js').read_text()
PAGE="""{let seed=7;Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),SCORE={n:1,worth:2,clean:1};let calm=false,b={};
"""+js.replace("ac.state!=='running'","false")+"""
window.go=async sr=>{const o=new OfflineAudioContext(2,33*sr,sr),keep=window.AudioContext;window.AudioContext=function(){return o};o.resume=()=>Promise.resolve();wake();window.AudioContext=keep;tuneStart();const T=tune.t0;for(const r of tune.rows)playNote(r,T+r[0]*TUNE_BEAT);
 const r=await o.startRendering(),f=new Float32Array(r.length*2);f.set(r.getChannelData(0));f.set(r.getChannelData(1),r.length);const q=new Uint8Array(f.buffer);let s='';for(let i=0;i<q.length;i+=32768)s+=String.fromCharCode(...q.subarray(i,i+32768));return btoa(s)}}"""
with sync_playwright() as p:
    br=p.chromium.launch();g=br.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('about:blank');g.add_script_tag(content=PAGE);x=np.frombuffer(base64.b64decode(g.evaluate('sr=>go(sr)',SR)),'<f4').reshape(2,-1);br.close()
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x.T,-1,1)*32767).round().astype('<i2').tobytes());w.close()
m=x.mean(0);print('peak',round(20*np.log10(abs(x).max()),1),'dB; loudness every 2.5 s:',[round(10*np.log10((m[int(i*2.5*SR):int((i+1)*2.5*SR)]**2).mean()+1e-9),1) for i in range(13)])
