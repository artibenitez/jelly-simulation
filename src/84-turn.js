// ---------- the box turns, and only for the two buttons: the jewel turns it to its right side, where the colour wheel is, the crown to its left side, the arena. Never in play
// one canvas is enough: the old picture rides the leaving side as a still (83-still.js), while the live one comes. At rest there is no transform at all
const TURN={show:'garden',side:'front',wheel:false,busy:false,k:1,last:.62,fade:.18},ghost=$('ghost');
// boxAway: the world and the clock of a round stand while the box turns and while the wheel is open
const boxAway=()=>TURN.busy||TURN.wheel;
let wantStill=null,wantAt=0;
// a face at an angle, in degrees, about the axis in the middle of the box
function face(e,deg){const w=$('stage').clientWidth;e.style.transform=`perspective(${Math.round(w*3)}px) translateZ(${-w/2}px) rotateY(${deg.toFixed(2)}deg) translateZ(${w/2}px)`;e.style.opacity=Math.max(0,Math.cos(deg/57.2958)).toFixed(3);e.style.visibility=Math.abs(deg)<89.5?'visible':'hidden'}
const flat=e=>{e.style.transform=e.style.opacity=e.style.visibility=''};
// what leaves, what comes, and which way: +1 the right side comes into view, -1 the left one. The same thing twice: there is no still, so it leaves, is changed at the edge (swap), and comes. Reduced motion: no turn, a quick fade
function roll(out,come,way,done,swap){const t0=performance.now(),one=out===come,go=()=>{const k=Math.min(1,(performance.now()-t0)/1000/(calm?TURN.fade:TURN.last)),q=k*k*(3-2*k);TURN.k=k;if(swap&&k>=.5){swap();swap=null}
  if(calm){if(one)out.style.opacity=Math.abs(1-2*q);else out.style.opacity=1-q}
  else if(one)face(out,q<.5?-way*180*q:way*180*(1-q));else{face(out,-way*90*q);face(come,way*90*(1-q))}
  if(k<1)requestAnimationFrame(go);else{flat(out);flat(come);dropStill(ghost);TURN.busy=false;done&&done()}};go()}
// 80-loop.js calls this after every frame. drawn: the canvas holds a new picture. When none comes, as after a lost chip, it goes on without
function takeStill(drawn){if(!wantStill||!drawn&&performance.now()-wantAt<250)return;const f=wantStill;wantStill=null;const ok=drawn&&makeStill(ghost);ghost.hidden=!ok;f(ok)}
const picture=f=>{wantStill=f;wantAt=performance.now()};
// every turn is the same: the old side leaves as a still, the new one comes live. change: what is another there. show: which side the picture is of, for the koi and the rest
function turn(way,change,done){TURN.busy=true;picture(ok=>{if(ok){change();roll(ghost,c,way,done)}else roll(c,c,way,done,change)})}
const home=()=>TURN.side==='arena'?'gauntlet':'garden';
function openWheel(){if(boxAway())return;turn(1,()=>{TURN.wheel=true;TURN.show='wheel';$('dial').classList.add('on')})}
function closeWheel(done){if(TURN.busy||!TURN.wheel)return;$('dial').classList.remove('on');turn(-1,()=>{TURN.wheel=false;TURN.show=home()},done)}
// on: to the arena
function turnGame(on){if(boxAway())return;turn(on?-1:1,()=>{setGame(on);TURN.side=on?'arena':'front';TURN.show=home()})}
