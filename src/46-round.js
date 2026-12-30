// ---------- the round: thirty seconds to score as high as you can. The page opens as the quiet toy; only the switch starts a round
// phase: 'off' no round; 'ready' the box is turning to the arena, nothing has begun; 'intro' the words flash, the clock stands at 30.00, no hoop yet, but the marble is yours; 'count' 3, 2, 1, a second each, two beats of the tune at 120, everything as in the intro; 'play' the clock and the tune run; 'last' it stands at 0.00 and a marble already in the air may still score; 'over' the end card is up
// left: seconds on the clock, your time, not the world's; age: seconds in this phase; press: 0 at the start of the round to 1 at its end, for whoever makes the hoops harder
const ROUND={phase:'off',left:30,age:0,best:0,record:false,shut:false},ROUND_LEN=30,INTRO=1.4,FIGURE=1,COUNT=3*FIGURE,LAST_CALL=2.4; // shut: in the last call, no throw is in the air any more
try{const s=Math.floor(+localStorage.getItem('marble-best'));if(s>0&&s<1e4)ROUND.best=s}catch(e){}
let played=ROUND.best>0;try{played||=!!localStorage.getItem('marble-played')}catch(e){} // has a round ever been played to its end on this device? Until then the switch asks for it
const press=()=>ROUND.phase==='play'||ROUND.phase==='last'?clamp(1-ROUND.left/ROUND_LEN,0,1):0,clockText=()=>Math.max(0,ROUND.left).toFixed(2);
const inHand=()=>{const f=holder===null?null:fing.get(holder);return!!f&&!f.up}; // a finger that has just let go has thrown
// the round and the turning box. While the box turns or the colour wheel is up, everything of a round stands: clock, words, hoops, a marble in flight, the song. It goes on from the same spot when the arena has landed. A marble in the hand is let go of, not thrown, and its charge is lost: a pause buys no aim
const roundStands=()=>boxAway()&&/intro|count|play|last/.test(ROUND.phase);let stood=false,stoodAt=[0,0];
// is there a marble on the side that is up? Without one nothing moves it, nothing hits, and a finger finds nothing
const marbleHere=()=>!gpu||sideUp()==='gauntlet';
// which side of the box is up: 'garden' (koi), 'gauntlet' (marble, hoops, clock), 'wheel'. The tests have only the gauntlet
const sideUp=()=>typeof TURN==='undefined'?'gauntlet':TURN.show||(TURN.wheel?'wheel':TURN.side==='arena'?'gauntlet':'garden');
let boxAim='',crown=()=>{}; // boxAim: where a turn is meant to go: 'wheel' (there or back), 'gauntlet', 'garden'. crown: what the crown does; Escape does it too
let onBox=()=>{}; // called every frame: tells buttons, focus and VoiceOver which side is up; see 86-mode.js
function holdRound(on){stood=on;if(on){clear();tuneStop(.12);stoodAt=[t,performance.now()];return}
 rimmed+=t-stoodAt[0];if(b.rim)b.rim+=t-stoodAt[0];b.thrown+=performance.now()-stoodAt[1];if(ROUND.phase==='play')soon(()=>{if(ROUND.phase==='play'&&!roundStands())tuneStart(ROUND_LEN-ROUND.left)})}
let onRound=()=>{}; // tells the card, the switch and VoiceOver; see 47-share.js
const figure=()=>3-Math.min(2,Math.floor(ROUND.age/FIGURE)); // which one stands there now, in 'count'
function noHoop(){if(hoop&&!hoop.won){pop(.4,calm?0:350,.5);hoop=null}}
function roundTo(p){ROUND.phase=p;ROUND.age=0;
 if(p==='intro'||p==='ready'){ROUND.left=ROUND_LEN;ROUND.record=ROUND.shut=false;score=SCORE.n=scoreOn=0;SCORE.broke=true;SCORE.age=9;verse=0;hoop=null}
 if(p==='ready'){clear();Object.assign(b,{x:W/2,y:H-M-R,z:REST,vx:0,vy:0,vz:0,spin:0,curve:0,power:0,hold:0,call:null,want:null})}if(p==='intro')soon(boot);
 if(p==='intro'||p==='ready'||p==='off')tuneStop(.15);if(p==='count')soon(()=>pip(3));
 if(p==='play'){wait=0;tuneStart()}
 if(p==='last'){tuneStop(.25);timeUp();if(inHand()||!hoop&&SCORE.broke){ROUND.shut=true;noHoop()}}
 if(p==='over'){noHoop();played=true;try{localStorage.setItem('marble-played','1')}catch(e){}if(score>ROUND.best){ROUND.best=score;ROUND.record=true;try{localStorage.setItem('marble-best',score)}catch(e){}soon(newBest)}}
 tally();onRound()}
// hoops come while the clock runs; with no round at all only in the tests, which play on without end
const hoopsCome=()=>ROUND.phase==='play'||ROUND.phase==='off';
// s: real seconds since the last frame, by the wall clock, so a slow phone gets no longer round; a page put away stands still
let onTeach=()=>{}; // 47-share.js
function roundStep(s){onTeach();if(roundStands()!==stood)holdRound(!stood);if(ROUND.phase==='off'||stood)return;if(ROUND.phase==='ready'){if(!boxAway())roundTo('intro');return}if(!(s>0)||s>.5)s=0;const before=ROUND.phase==='count'?figure():0;ROUND.age+=s;
 if(ROUND.phase==='intro'&&ROUND.age>=INTRO)roundTo('count');
 else if(ROUND.phase==='count'){if(ROUND.age>=COUNT)roundTo('play');else if(figure()<before)pip(figure())}
 else if(ROUND.phase==='play'){const was=ROUND.left;ROUND.left=Math.max(0,was-s);const n=Math.ceil(ROUND.left);if(n<Math.ceil(was)&&n<=5&&n>0)tick(n);if(!ROUND.left)roundTo('last');else tuneTo(ROUND_LEN-ROUND.left)}
 else if(ROUND.phase==='last'){if(!ROUND.shut&&inHand()){ROUND.shut=true;noHoop()} // caught again: the throw is over
  const open=hoop&&!hoop.won&&!ROUND.shut&&Math.hypot(b.vx,b.vy,b.vz)>110;if(ROUND.age>=1.1&&(ROUND.age>=LAST_CALL||!open)&&SCORE.age>1.15)roundTo('over')}}
