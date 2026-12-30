// ---------- the box turns, and only for the two buttons. It has three sides: the garden in front, the gauntlet on its left, the wheel on its right. Never in play
// the live canvas rides the side that comes, a still of the last picture (#ghost) the side that leaves; the colour wheel (#dial) floats in front of its side, on the same axis. At rest there is no transform at all
// show: the side on show, 'garden' | 'gauntlet' | 'wheel'; it changes the moment the still is taken, and the next picture is of the new side. from: the one that leaves. want: what the buttons last asked for. x: how far the turn is, 0 to 1 and a hair past; v: how fast, turns a second; last: seconds, landing included
const TURN={show:'garden',from:'garden',side:'front',wheel:false,busy:false,k:1,x:1,v:0,way:1,last:.63,want:{arena:false,wheel:false}},ghost=$('ghost');
// boxAway: the round stands while the box turns and while the wheel is open. marbleHere: is there a marble on the side on show (the older engine has only the one side, and it always has it). marbleLives: and does it move, and can a hand have it
const boxAway=()=>TURN.busy||TURN.wheel,marbleHere=()=>!gpu||TURN.show==='gauntlet',marbleLives=()=>marbleHere()&&!boxAway(),inGarden=()=>!marbleHere()&&!boxAway();
// THE MOTION. A hand turns the box, evenly, in .34 s; the box is heavy, and hangs on that hand by a stiff, damped spring: so it starts late, swings a little past (1.2 degrees) and lies still. Nothing else shapes it: turned back in the middle, only the hand turns round, and the weight does the rest. The wheel hangs on the box by a stiffer one, and comes to rest last
const HEAVY={hand:.34,box:[24,.7],wheel:[38,.8],ends:.0015};
const wantShow=()=>TURN.want.wheel?'wheel':TURN.want.arena?'gauntlet':'garden',PLACE={gauntlet:-1,garden:0,wheel:1};
let leg=null,wantStill=null,stillDrawn=-1; // leg: the turn under way. to: 1 on to the new side, 0 back to the old one
// a face at an angle, in degrees, about the axis in the middle of the box; off: how far it floats before the face, in widths of the box. It is made smaller by as much as it is nearer, so that at 0 it is exactly where it lies at rest
const FAR=3,FLOAT=.16;
// back: the box steps back just so far that its nearest edge stays at the glass of the screen, so it never grows over the buttons
function face(e,deg,off=0){const w=$('stage').clientWidth,u=Math.cos(deg/57.2958),back=.5*Math.max(1,Math.abs(u)+Math.abs(Math.sin(deg/57.2958)));
 e.style.transform=`perspective(${Math.round(w*FAR)}px) translateZ(${(-w*back).toFixed(1)}px) rotateY(${deg.toFixed(3)}deg) translateZ(${(w*(.5+off)).toFixed(1)}px)${off?` scale(${(1-off/FAR).toFixed(4)})`:''}`;
 e.style.visibility=u*(FAR+back)>.5+off?'visible':'hidden';light(e,deg)} // past that angle you would see it from behind
const flat=e=>{e.style.transform=e.style.opacity=e.style.visibility='';unlight(e)};
// 80-loop.js calls this right after a picture is drawn, while the canvas still holds it. A frame the chip had no time for holds none: then the next one
function takeStill(late=false){const fresh=stats.drawn!==stillDrawn;stillDrawn=stats.drawn;if(!wantStill||!fresh&&!late)return;const f=wantStill;wantStill=null;f()}
function picture(f){askStill(ghost);wantStill=f;leg.since=performance.now()}
// the only thing the buttons do is say what they want. A press during a turn is kept: the way back is taken from the angle there is, anywhere else when it has landed
function openWheel(){TURN.want.wheel=true;turnOn()}
function closeWheel(done){if(TURN.want.wheel)early.clear();TURN.want.wheel=false;turnOn(done)}
function turnGame(on){TURN.want.wheel=false;TURN.want.arena=!!on;turnOn()}
let turnDone=null;
function turnOn(done){if(done)turnDone=done;
 if(leg){aim();return}
 if(wantShow()===TURN.show){settled();return}
 const from=TURN.show,show=wantShow();leg={from,show,x:0,v:0,y:0,u:0,h:0,h0:0,s:0,T:HEAVY.hand,to:1,at:0};TURN.busy=true;TURN.from=from;TURN.way=PLACE[show]>PLACE[from]?1:-1;TURN.k=TURN.x=TURN.v=0;letLie();
 picture(()=>{const got=makeStill(ghost);leg.one=!got;ghost.hidden=!got;if(got)TURN.show=show;if(show==='gauntlet'&&!game)atRest();$('dial').classList.toggle('on',show==='wheel'||from==='wheel');rollTo();leg.at=performance.now()});
 requestAnimationFrame(rolling)}
// where is the box to go now? The hand turns round where it is; a shorter way takes it less long
function aim(){const to=wantShow()===leg.from?0:1;if(leg.landing||to===leg.to)return;leg.to=to;leg.h0=leg.h;leg.s=0;leg.T=HEAVY.hand*Math.sqrt(Math.max(.2,Math.abs(to-leg.h)))}
// one stretch of the turn, s seconds, in small steps, so that it is the same turn at any refresh rate
function heave(s){const n=Math.ceil(s*2000)||1,h=s/n,{box:[w,z],wheel:[a,q]}=HEAVY;for(let i=0;i<n;i++){leg.s+=h;const k=Math.min(1,leg.s/leg.T);leg.h=leg.h0+(leg.to-leg.h0)*k*k*(3-2*k);leg.v+=(w*w*(leg.h-leg.x)-2*z*w*leg.v)*h;leg.x+=leg.v*h;leg.u+=(a*a*(leg.x-leg.y)-2*q*a*leg.u)*h;leg.y+=leg.u*h}}
function rollTo(){const o=90*TURN.way,wheel=$('dial');
 if(leg.one){const q=clamp(leg.x,0,1);TURN.show=q<.5?leg.from:leg.show;if(calm)c.style.opacity=Math.abs(1-2*q).toFixed(3);else face(c,q<.5?-o*2*q:o*2*(1-q))} // no copy to be had (83-still.js): the one picture leaves, is changed at the edge, and comes
 if(calm){const y=clamp(leg.x,0,1);ghost.style.opacity=(1-y).toFixed(3);wheel.style.opacity=(leg.show==='wheel'?y:1-y).toFixed(3)} // less motion: the one fades into the other
 else{if(!leg.one){face(ghost,-o*leg.x);face(c,o*(1-leg.x))}if(leg.show==='wheel')face(wheel,o*(1-leg.y),FLOAT);else if(leg.from==='wheel')face(wheel,-o*leg.y,FLOAT)}
 TURN.x=leg.x;TURN.v=leg.v;TURN.k=clamp(leg.x,0,1)}
function rolling(){if(!leg)return;requestAnimationFrame(rolling);const now=performance.now();
 if(wantStill){if(now-leg.since>400)takeStill(true);return} // nothing is being drawn: do not wait for ever
 heave(clamp((now-leg.at)/1000,0,.1)*.63/(calm?.24:TURN.last));leg.at=now;const o=leg,e=HEAVY.ends,near=(x,v)=>Math.abs(x-o.to)<e&&Math.abs(v)<e*20;
 if(o.s>=o.T&&near(o.x,o.v)&&near(o.y,o.u)){o.x=o.y=o.to;o.v=o.u=0;o.landing=true;rollTo();
  if(o.to)landing();else{TURN.show=o.from;flat(c);flat(ghost);picture(landing)}}else rollTo()} // turned back: the still lies on top until the live picture is of the old side again
function landing(){leg=null;for(const e of[c,ghost,$('dial')])flat(e);dropStill(ghost);TURN.from=TURN.show;TURN.wheel=TURN.show==='wheel';$('dial').classList.toggle('on',TURN.wheel);TURN.busy=false;TURN.k=TURN.x=1;TURN.v=0;
 // a round begins, or ends for good, only now that its side has landed or left; turned back before that, nothing has happened to it
 if(!TURN.wheel){const on=TURN.show==='gauntlet';TURN.side=on?'arena':'front';if(on!==game){if(!on){hoop=null;b.spin=0}setGame(on)}}
 if(wantShow()!==TURN.show)turnOn();else settled()}
function settled(){const f=turnDone;turnDone=null;pickUp();f&&f()}
// ---------- the marble and the hands while the box turns
// thick fluid carries a marble that weighs almost nothing in it round with the box: by the law of its weight it would stray 2 points of 424. So it stands where it is, and the round with it: marble, hoops, clock. Koi and fluid go on
// a hand on it lets go, and that is no throw
function letLie(){clear();stirClear();early.clear();b.want=null;b.hold=b.power=b.shot=b.far=0}
// a new round finds it where any marble left alone comes to lie: on the floor, in the middle, within reach
function atRest(){Object.assign(b,{x:W/2,y:limit(1,-1),z:REST,vx:0,vy:0,vz:0,spin:0,curve:0,call:null,s:0,sv:0})}
// a finger that comes down a moment too soon, on the box and not on a button, is not lost: if it still lies there at the landing, it comes down then. The same finger that closed the wheel does not count
const early=new Map();{const S=$('stage'),mine=e=>e.target===c||e.target===ghost||e.target===$('dial');
 S.addEventListener('pointerdown',e=>{early.delete(e.pointerId);if(TURN.busy&&e.button<=0&&mine(e)){e.preventDefault();early.set(e.pointerId,e)}},true);
 addEventListener('pointermove',e=>{if(early.has(e.pointerId))early.set(e.pointerId,e)},true);for(const k of['pointerup','pointercancel'])addEventListener(k,e=>early.delete(e.pointerId),true)}
function pickUp(){if(inGarden())for(const[id,e]of early){try{c.setPointerCapture(id)}catch(_){}dabDown(e)}
 else if(marbleLives()&&early.size===1){const[id,e]=[...early][0],p=at(e),touch=e.pointerType==='touch';try{c.setPointerCapture(id)}catch(_){}hand(id,{born:performance.now(),touch,near:onMarble(p[2],p[3]),log:[[e.timeStamp,...p]]})}early.clear()}
