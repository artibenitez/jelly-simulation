// ---------- the box as a thing: what makes two flat pictures the sides of one solid block of dark glass while it turns. 84-turn.js moves the sides and tells light() at what angle each one stands
// two panes, one over each side: a dusk that falls from the far edge, a sheen that slides over the glass, and the lit edge where the sides meet. Only their opacity and place change, so nothing is painted again
const PANES=[0,1].map(()=>{const p=document.createElement('div');p.className='pane';p.setAttribute('aria-hidden','true');p.innerHTML='<i class="dusk"></i><i class="sheen"></i><i class="rim"></i>';p.hidden=true;$('dial').before(p);return p});
// deg: 0 it faces you; above 0 it stands to the right of the edge, below 0 to the left of it. The score card is lettering over the canvas: it rides with the gauntlet, whether that side comes or goes
function light(e,deg){const a=Math.abs(deg)/57.2958,s=Math.min(1,Math.sin(a)),both=Math.max(0,Math.sin(2*a));if(e===$('dial')){$('shade').style.opacity=(.8*s**1.3).toFixed(3);return}
 const p=PANES[e===c?0:1],[dusk,sheen,rim]=p.children,{transform,visibility}=e.style;p.hidden=false;p.classList.toggle('right',deg>0);Object.assign(p.style,{transform,visibility});
 dusk.style.opacity=Math.min(1,1.15*s**1.3).toFixed(3);sheen.style.transform=`translateX(${(-70+170*(deg>0?1-s:s)).toFixed(1)}%)`;sheen.style.opacity=both.toFixed(3);rim.style.opacity=both.toFixed(3);
 if((e===c?TURN.show:TURN.from)==='gauntlet')Object.assign($('end').style,{transform,visibility,opacity:(1-.8*Math.min(1,1.15*s**1.3)).toFixed(3)})}
function unlight(e){if(e===$('dial')){$('shade').style.opacity=0;return}PANES[e===c?0:1].hidden=true;Object.assign($('end').style,{transform:'',opacity:'',visibility:TURN.show==='gauntlet'?'':'hidden'})}
// ---------- the skin of the fluid, in the garden: a real sheet, heavy and slow, that a finger dents and drags. 70-webgpu.js lets it swing (WG.skin) and bends the room and the fish behind it. calm for how long: after SKIN.rests seconds it lies flat and costs nothing
const SKIN={rests:8,quiet:99,cell:6};
