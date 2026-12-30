// ---------- the game switch. The score itself hangs in the jelly as a hologram for a moment after each basket; here it is only told to VoiceOver
{const sw=$('mode'),told=$('told');let was=0;tally=()=>{sw.setAttribute('aria-checked',game);if(score!==was){was=score;if(score)told.textContent=(SCORE.worth>2?'Curveball! ':'')+score+' points'}};
 sw.addEventListener('click',()=>{wake();setGame(!game);click(game)});if(!navigator.gpu)sw.hidden=true;tally()}

