// ---------- one room, and what it is just now. place: 'garden' or 'gauntlet'; the crown changes it on the spot, and nothing in the room is moved or put away: same water, pads, light and marble. wheel: the color wheel is up, over whichever of the two
const ROOM={place:'garden',wheel:false};
// inGarden: the garden's rules hold: koi answer, no hoops, no clock (the older engine has no koi, and so no garden). marbleLives: the marble moves and a hand can have it; it stands only with a round that stands behind the wheel (roundStands, 46-round.js)
const inGarden=()=>!!gpu&&ROOM.place==='garden',marbleLives=()=>!roundStands();
// a hand on the marble lets go, and that is no throw; no finger is left on the water
function letLie(){clear();stirClear();b.want=null;b.hold=b.power=b.shot=b.far=0}
function setPlace(on){if(ROOM.wheel)setWheel(false);if(on===(ROOM.place==='gauntlet'))return;stirClear();ROOM.place=on?'gauntlet':'garden';setGame(on)}
function setWheel(on){if(on===ROOM.wheel)return;ROOM.wheel=on;if(on)letLie();$('dial').classList.toggle('on',on)}
