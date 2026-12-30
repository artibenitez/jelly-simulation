// ---------- the round: thirty seconds to score as high as you can. The page opens as the quiet toy; only the switch starts a round
// phase: 'off' no round; 'intro' the words flash, the clock stands at 30.00, no hoop yet, but the marble is yours; 'play' the clock runs; 'last' it stands at 0.00 and a marble already in the air may still score; 'over' the end card is up
// left: seconds on the clock, your time, not the world's; age: seconds in this phase; press: 0 at the start of the round to 1 at its end, for whoever makes the hoops harder
const ROUND={phase:'off',left:30,age:0,best:0,record:false,shut:false},ROUND_LEN=30,INTRO=1.6,LAST_CALL=2.4; // shut: in the last call, no throw is in the air any more
try{const s=Math.floor(+localStorage.getItem('marble-best'));if(s>0&&s<1e4)ROUND.best=s}catch(e){}
let played=ROUND.best>0;try{played||=!!localStorage.getItem('marble-played')}catch(e){} // has a round ever been played to its end on this device? Until then the switch asks for it
const press=()=>ROUND.phase==='play'||ROUND.phase==='last'?clamp(1-ROUND.left/ROUND_LEN,0,1):0,clockText=()=>Math.max(0,ROUND.left).toFixed(2);
const inHand=()=>{const f=holder===null?null:fing.get(holder);return!!f&&!f.up}; // a finger that has just let go has thrown
let onRound=()=>{}; // tells the card, the switch and VoiceOver; see 47-share.js
function noHoop(){if(hoop&&!hoop.won){pop(.4,calm?0:350,.5);hoop=null}}
function roundTo(p){ROUND.phase=p;ROUND.age=0;
 if(p==='intro'){ROUND.left=ROUND_LEN;ROUND.record=ROUND.shut=false;score=SCORE.n=scoreOn=0;SCORE.broke=true;SCORE.age=9;verse=0;hoop=null;soon(boot)}
 if(p==='play')wait=0;
 if(p==='last'){timeUp();if(inHand()||!hoop&&SCORE.broke){ROUND.shut=true;noHoop()}}
 if(p==='over'){noHoop();played=true;try{localStorage.setItem('marble-played','1')}catch(e){}if(score>ROUND.best){ROUND.best=score;ROUND.record=true;try{localStorage.setItem('marble-best',score)}catch(e){}soon(newBest)}}
 tally();onRound()}
// hoops come while the clock runs; with no round at all only in the tests, which play on without end
const hoopsCome=()=>ROUND.phase==='play'||ROUND.phase==='off';
// s: real seconds since the last frame, by the wall clock, so a slow phone gets no longer round; a page put away stands still
function roundStep(s){if(ROUND.phase==='off')return;if(!(s>0)||s>.5)s=0;ROUND.age+=s;
 if(ROUND.phase==='intro'&&ROUND.age>=INTRO)roundTo('play');
 else if(ROUND.phase==='play'){const was=ROUND.left;ROUND.left=Math.max(0,was-s);const n=Math.ceil(ROUND.left);if(n<Math.ceil(was)&&n<=5&&n>0)tick(n);if(!ROUND.left)roundTo('last')}
 else if(ROUND.phase==='last'){if(!ROUND.shut&&inHand()){ROUND.shut=true;noHoop()} // caught again: the throw is over
  const open=hoop&&!hoop.won&&!ROUND.shut&&Math.hypot(b.vx,b.vy,b.vz)>110;if(ROUND.age>=1.1&&(ROUND.age>=LAST_CALL||!open)&&SCORE.age>1.15)roundTo('over')}}
