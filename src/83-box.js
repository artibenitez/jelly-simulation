// ---------- the box as a thing: what makes two flat pictures the sides of one solid block of dark glass while it turns. 84-turn.js moves the sides and tells light() at what angle each one stands
// is the marble in the picture? Only in the gauntlet; the older engine has nothing but the marble, and keeps it
const ballOn=()=>!(gpu&&gpu.dev)||TURN.show==='gauntlet';
// what the live canvas shows changed under it: the next picture keeps no afterglow of the last one. r: how large the wheel is that floats before the glass, in points of the world; its light and its shadow fall on the box
const SCENE_CUT={now:true,r:0};
function showSide(s){TURN.show=s;SCENE_CUT.now=true;SCENE_CUT.r=s==='wheel'?$('ring').offsetWidth/2/zoom:0}
// two panes, one over each side: a dusk that falls from the far edge, a sheen that slides over the glass, and the lit edge where the sides meet. Only their opacity and place change, so nothing is painted again
const PANES=[0,1].map(()=>{const p=document.createElement('div');p.className='pane';p.setAttribute('aria-hidden','true');p.innerHTML='<i class="dusk"></i><i class="sheen"></i><i class="rim"></i>';p.hidden=true;$('dial').before(p);return p});
// deg: 0 it faces you; above 0 it stands to the right of the edge, below 0 to the left of it
function light(e,deg){const a=Math.abs(deg)/57.2958,s=Math.sin(a);if(e===$('dial')){$('shade').style.opacity=(.8*s**1.3).toFixed(3);return}
 const p=PANES[e===c?0:1],[dusk,sheen,rim]=p.querySelectorAll(':scope>i');p.hidden=a<.001;if(p.hidden)return;p.classList.toggle('right',deg>0);p.style.transform=e.style.transform;p.style.visibility=e.style.visibility;
 dusk.style.opacity=Math.min(1,1.15*s**1.3).toFixed(3);sheen.style.transform=`translateX(${(-70+170*(deg>0?1-s:s)).toFixed(1)}%)`;sheen.style.opacity=Math.sin(2*a).toFixed(3);rim.style.opacity=Math.min(1,1.3*Math.sin(2*a)).toFixed(3);
 if(e===c){const card=$('end');card.style.transform=e.style.transform;card.style.visibility=e.style.visibility}}
function unlight(e){if(e===$('dial')){$('shade').style.opacity=0;return}const p=PANES[e===c?0:1];p.hidden=true;p.querySelector('.card')?.remove();if(e===c){const s=$('end').style;s.transform=s.visibility=''}}
// the score card is lettering over the canvas, so the still does not have it: a copy rides away with it. Call it as the still is taken, before the card itself goes
function rideCard(){const card=$('end');if(card.hidden)return;const d=card.cloneNode(true);d.classList.add('card');d.removeAttribute('role');d.inert=true;PANES[1].prepend(d)}
