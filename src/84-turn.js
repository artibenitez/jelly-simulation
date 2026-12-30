// ---------- the box turns, and only for the two buttons: the jewel turns it to its right side, where the colour wheel is, the crown to its left side, the arena. Never in play
// one canvas is enough: as a turn begins the old picture is copied to a still that rides the leaving side, while the live one rides the side that comes. At rest there is no transform at all
const TURN={side:'front',wheel:false,busy:false,k:1,last:.62},ghost=$('ghost');
// boxAway: the world and the clock of a round stand while the box turns and while the wheel is open
const boxAway=()=>TURN.busy||TURN.wheel;
let wantStill=null;
// a face at an angle, in degrees, about the axis in the middle of the box
function face(e,deg){const w=$('stage').clientWidth;e.style.transform=`perspective(${Math.round(w*3)}px) translateZ(${-w/2}px) rotateY(${deg.toFixed(2)}deg) translateZ(${w/2}px)`;e.style.opacity=Math.max(0,Math.cos(deg/57.2958)).toFixed(3);e.style.visibility=Math.abs(deg)<89.5?'visible':'hidden'}
const flat=e=>{e.style.transform=e.style.opacity=e.style.visibility=''};
// what leaves, what comes, and which way: +1 the right side comes into view, -1 the left one
function roll(out,come,way,done){const t0=performance.now(),go=()=>{const k=Math.min(1,(performance.now()-t0)/1000/(calm?.01:TURN.last)),q=k*k*(3-2*k);TURN.k=k;face(out,-way*90*q);face(come,way*90*(1-q));if(k<1)requestAnimationFrame(go);else{flat(out);flat(come);ghost.hidden=true;TURN.busy=false;done&&done()}};go()}
// 80-loop.js calls this right after a picture is drawn, while the canvas still holds it
function takeStill(){if(!wantStill)return;const f=wantStill;wantStill=null;ghost.width=c.width;ghost.height=c.height;ghost.getContext('2d').drawImage(c,0,0);ghost.hidden=false;f()}
const picture=f=>{wantStill=f};
function openWheel(){if(TURN.busy||TURN.wheel)return;TURN.busy=true;picture(()=>{c.style.visibility='hidden';TURN.wheel=true;$('dial').classList.add('on');roll(ghost,$('dial'),1,()=>{ghost.hidden=true})})}
function closeWheel(done){if(TURN.busy||!TURN.wheel)return;TURN.busy=true;c.style.visibility='';roll($('dial'),c,-1,()=>{$('dial').classList.remove('on');TURN.wheel=false;done&&done()})}
// on: to the arena. begin: what happens when it has landed
function turnGame(on){if(TURN.busy||TURN.wheel)return;TURN.busy=true;picture(()=>{setGame(on);TURN.side=on?'arena':'front';roll(ghost,c,on?-1:1)})}
