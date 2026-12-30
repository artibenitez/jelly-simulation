// ---------- the box turns, and only for the two buttons: the jewel turns it to its right side, where the colour wheel is, the crown to its left side, the arena. Never in play
// one canvas is enough: as a turn begins the old picture is copied to a still that rides the leaving side, while the live one rides the side that comes. At rest there is no transform at all
const TURN={side:'front',show:'garden',wheel:false,busy:false,k:1,last:.62},ghost=$('ghost');
// boxAway: the world and the clock of a round stand while the box turns and while the wheel is open
const boxAway=()=>TURN.busy||TURN.wheel;
let wantStill=null;
const LIFT=.17; // how far the wheel floats before the glass, in widths of the box; at rest it is as large as if it did not
// a face at an angle, in degrees, about the axis in the middle of the box
function face(e,deg){const w=$('stage').clientWidth;const a=Math.abs(deg)/57.2958,back=w/2*(Math.cos(a)+Math.sin(a));e.style.transform=`perspective(${Math.round(w*3)}px) translateZ(${-back.toFixed(2)}px) rotateY(${deg.toFixed(2)}deg) translateZ(${e===$('dial')?w/2+LIFT*w:w/2}px)${e===$('dial')?` scale(${1-LIFT/3})`:''}`;e.style.visibility=Math.abs(deg)<89.5?'visible':'hidden';light(e,deg)} // the box steps back just so far that its nearest edge stays at the glass of the screen: it never grows over the buttons
const flat=e=>{e.style.transform=e.style.visibility='';unlight(e)},all=(l,f)=>l.forEach(f);
// what leaves, what comes, and which way: +1 the right side comes into view, -1 the left one
// out, come: lists, for the wheel swings with the side it floats before
function roll(out,come,way,done){$('stage').classList.add('turning');const t0=performance.now(),go=()=>{const k=Math.min(1,(performance.now()-t0)/1000/(calm?.01:TURN.last)),q=k*k*(3-2*k);TURN.k=k;all(out,e=>face(e,-way*90*q));all(come,e=>face(e,way*90*(1-q)));if(k<1)requestAnimationFrame(go);else{all(out,flat);all(come,flat);$('stage').classList.remove('turning');ghost.hidden=true;TURN.busy=false;done&&done()}};go()}
// 80-loop.js calls this right after a picture is drawn, while the canvas still holds it
function takeStill(){if(!wantStill)return;const f=wantStill;wantStill=null;ghost.width=c.width;ghost.height=c.height;ghost.getContext('2d').drawImage(c,0,0);ghost.hidden=false;f()}
const picture=f=>{wantStill=f};
function openWheel(){if(TURN.busy||TURN.wheel)return;TURN.busy=true;picture(()=>{rideCard();TURN.wheel=true;$('stage').classList.add('wheel');$('dial').classList.add('on');showSide('wheel');roll([ghost],[c,$('dial')],1)})}
function closeWheel(done){if(TURN.busy||!TURN.wheel)return;TURN.busy=true;picture(()=>{showSide(TURN.side==='arena'?'gauntlet':'garden');$('stage').classList.remove('wheel');roll([ghost,$('dial')],[c],-1,()=>{$('dial').classList.remove('on');TURN.wheel=false;done&&done()})})}
// on: to the arena. begin: what happens when it has landed
function turnGame(on){if(TURN.busy||TURN.wheel)return;TURN.busy=true;picture(()=>{rideCard();setGame(on);TURN.side=on?'arena':'front';showSide(on?'gauntlet':'garden');roll([ghost],[c],on?-1:1)})}
