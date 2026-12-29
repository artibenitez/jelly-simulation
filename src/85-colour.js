// ---------- the marble's colour: a bead in the corner, and a ring of 72 ticks round the colour circle. Blue, where it began, sits at the top; the marble in the middle takes it back there
{const bead=$('bead'),dial=$('dial'),ring=$('ring'),T=72,css=c=>`rgb(${c.map(x=>Math.round(x*255))})`,names=[[8,'pink'],[40,'red'],[65,'orange'],[88,'amber'],[112,'yellow'],[133,'lime'],[156,'green'],[180,'mint'],[212,'teal'],[250,'sky blue'],[278,'blue'],[300,'violet'],[320,'purple'],[350,'magenta'],[361,'pink']],
  nameOf=h=>names.find(n=>h<n[0])[1];
 const spot=(a,r)=>`${(Math.sin(a)*r).toFixed(2)} ${(-Math.cos(a)*r).toFixed(2)}`;let s='<svg viewBox="-100 -100 200 200" aria-hidden="true">';
 for(let i=0;i<T;i++){const a=i/T*2*Math.PI;s+=`<path d="M${spot(a,78)}L${spot(a,i%6?90:94)}" stroke="${css(shades((BLUE+i*360/T)%360)[0])}" stroke-width="2.6" stroke-linecap="round"/>`}
 ring.innerHTML=s+'<path id="needle" d="M0 -68V-98" stroke="#000" stroke-width="7" stroke-linecap="round"/><path id="needle2" d="M0 -68V-98" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg><button id="again" type="button" aria-label="Back to blue"></button>';
 const N1=$('needle'),N2=$('needle2'),again=$('again');
 const show=()=>{const[a,n]=shades(tint);for(const e of[bead,again]){e.style.setProperty('--m',css(a));e.style.setProperty('--n',css(n))}const t=`rotate(${(tint-BLUE+360)%360})`;N1.setAttribute('transform',t);N2.setAttribute('transform',t);ring.setAttribute('aria-valuenow',Math.round(tint));ring.setAttribute('aria-valuetext',nameOf(tint))};
 const pick=h=>{tint=((h%360)+360)%360;const d=Math.abs(tint-BLUE);if(d<3)tint=BLUE;show();try{localStorage.setItem('marble-tint',tint.toFixed(1))}catch(e){}};
 const open=on=>{dial.classList.toggle('on',on);bead.setAttribute('aria-expanded',on);ring.tabIndex=on?0:-1;again.tabIndex=on?0:-1;hide();if(on)ring.focus({preventScroll:true});else if(dial.contains(document.activeElement))bead.focus({preventScroll:true})};
 const isOpen=()=>dial.classList.contains('on');
 bead.addEventListener('click',()=>{wake();open(!isOpen())});again.addEventListener('click',()=>pick(BLUE));
 let turn=null;const at2=e=>{const r=ring.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;return[Math.atan2(x,-y)*180/Math.PI,Math.hypot(x,y)/(r.width/2)]};
 dial.addEventListener('pointerdown',e=>{if(e.target===again)return;const[a,d]=at2(e);if(d>1.22){e.preventDefault();open(false);return}if(d<.36)return;e.preventDefault();ring.focus({preventScroll:true});turn=e.pointerId;try{dial.setPointerCapture(turn)}catch(_){}pick(BLUE+a)});
 dial.addEventListener('pointermove',e=>{if(e.pointerId===turn)pick(BLUE+at2(e)[0])});for(const k of['pointerup','pointercancel'])dial.addEventListener(k,e=>{if(e.pointerId===turn)turn=null});
 ring.addEventListener('keydown',e=>{if(e.target!==ring)return;const d={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key];if(d){e.preventDefault();pick(tint+d)}});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen())open(false)});show()}

