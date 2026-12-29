// ---------- the round: thirty seconds to score as high as you can. The toy without hoops has no clock
// phase: 'off' no game; 'intro' the words flash, the clock stands at 30.00, no hoop yet; 'play' the clock runs; 'last' it stands at 0.00 and a marble already thrown may still score; 'over' the end card is up
// left: seconds on the clock, your time, not the world's; age: seconds in this phase; press: 0 at the start of the round to 1 at its end, for whoever makes the hoops harder
const ROUND={phase:'off',left:30,age:0,best:0,record:false},ROUND_LEN=30,INTRO=1.6,LAST_CALL=1.5;
const press=()=>ROUND.phase==='play'||ROUND.phase==='last'?clamp(1-ROUND.left/ROUND_LEN,0,1):0,clockText=()=>Math.max(0,ROUND.left).toFixed(2);
function roundTo(p){ROUND.phase=p;ROUND.age=0;if(p==='intro'){ROUND.left=ROUND_LEN;ROUND.record=false;score=0}if(p==='over'&&score>ROUND.best){ROUND.best=score;ROUND.record=true}}
// s: real seconds since the last frame, by the wall clock, so a slow phone gets no longer round; a page put away stands still
function roundStep(s){if(ROUND.phase==='off')return;if(s>.5)s=0;ROUND.age+=s;
 if(ROUND.phase==='intro'&&ROUND.age>=INTRO)roundTo('play');
 else if(ROUND.phase==='play'&&(ROUND.left-=s)<=0){ROUND.left=0;roundTo('last')}
 else if(ROUND.phase==='last'&&ROUND.age>=LAST_CALL)roundTo('over')}
