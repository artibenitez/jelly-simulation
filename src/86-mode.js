// ---------- the game switch. The score itself hangs in the fluid as a hologram for a moment after each basket; here it is only told to VoiceOver
{const sw=$('mode'),told=$('told'),start=$('start');let was=0;tally=()=>{sw.setAttribute('aria-checked',game);const ask=!played&&!game&&!sw.hidden;sw.classList.toggle('new',ask);start.hidden=!ask;if(score!==was){was=score;if(score)told.textContent=(SCORE.worth>2?'Curveball! ':'')+score+' points'}};
 sw.addEventListener('click',()=>{if(boxAway())return;wake();click(!game);turnGame(!game)});start.addEventListener('click',()=>sw.click());if(!navigator.gpu)sw.hidden=true;tally()}

