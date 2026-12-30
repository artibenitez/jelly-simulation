// ---------- waking up: a phone may need many seconds to build the programs of the picture, or refuse one. Either way it is said, never left black
// step: a mark with its time; bad: something the chip refused. #check in the address shows it all as text, to be read out or photographed
const BOOT={t0:performance.now(),log:[],bad:[],n:0,of:14,done:false,check:/check/.test(location.hash),
 step(s){this.log.push(((performance.now()-this.t0)/1000).toFixed(1)+'s '+s);this.show()},
 err(s){s=String(s).replace(/\s+/g,' ').slice(0,400);if(this.bad.length<6&&!this.bad.includes(s)){this.bad.push(s);this.log.push('!! '+s)}this.show()},
 show(){const e=$('boot');if(this.check){e.hidden=false;e.className='check';e.textContent='THE KOI GAUNTLET, CHECK\n'+navigator.userAgent+'\n'+this.log.join('\n')}
  else if(!this.done&&performance.now()-this.t0>700){e.hidden=false;e.textContent='LOADING SIMULATION '+Math.round(this.n/this.of*100)+'%'+(performance.now()-this.t0>9000?'\nThe first time can take a while on this phone.':'')}else e.hidden=true}};
BOOT.tick=setInterval(()=>BOOT.done&&!BOOT.check?clearInterval(BOOT.tick):BOOT.show(),500);
addEventListener('error',e=>BOOT.err(e.message));addEventListener('unhandledrejection',e=>BOOT.err(e.reason&&e.reason.message||e.reason));
const inTime=(p,s,what)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error(what+' took more than '+s+' s')),s*1000))]);
// the last resort: the plain marble of the older engine, which needs a fresh page because a canvas serves one engine for life
function plain(why){BOOT.err(why);if(BOOT.check)return;location.hash='webgl';location.reload()}
