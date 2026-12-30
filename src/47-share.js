// ---------- after the round: a screen worth a screenshot, with two buttons: play again, and send to a friend. Nothing leaves the phone by itself: the player picks the friend and presses send. No server, nothing collected; the best score stays on this device
const LINK='https://artibenitez.github.io/koi-gauntlet/',shareText=()=>score?`I scored ${score} in THE KOI GAUNTLET. You get 30 seconds. Beat me:`:'THE KOI GAUNTLET beat me: 30 seconds, no points. Your turn:';
// words in the toy's own dots, as a small drawing
const dots=s=>{let x=0,p='';for(const ch of s){(FONT[ch]||[]).forEach((r,j)=>{const w=gw(ch);for(let i=0;i<w;i++)if(r>>(w-1-i)&1)p+=`M${x+i} ${j}h.88v.88h-.88z`});x+=gw(ch)+1}return`<svg viewBox="0 0 ${x-1} 5" aria-hidden="true"><path d="${p}"/></svg>`};
{const card=$('end'),a=$('endsend'),box=$('endtext'),say=t=>{$('endsay').textContent=t},ua=navigator.userAgent||'',apple=/iP(hone|ad|od)/.test(ua)||/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1,phone=apple||/Android/.test(ua);
 let framed=true,nothing=false;try{framed=window.top!==window}catch(e){}
 const whole=()=>shareText()+'\n'+LINK; // the link alone on the last line, so that the message shows a preview of it
 // the last way: into the clipboard; and where even that is shut, the words themselves, marked and ready
 const copy=t=>{const hand=()=>{box.hidden=false;box.value=whole();box.focus({preventScroll:true});box.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}if(ok)box.hidden=true;say(ok?t:'Copying is blocked here. Copy the text above.')};let p;try{p=navigator.clipboard.writeText(whole())}catch(e){hand();return}p.then(()=>say(t),hand)};
 a.addEventListener('click',e=>{if(ROUND.phase!=='over'||ROUND.age<.45||ROOM.wheel){e.preventDefault();return}detent();
  if(phone){ // a real link, so the phone itself opens a new message, already written
   if(framed||nothing){copy('Copied. If no message opens, paste it into one.');return}say('');setTimeout(()=>{if(!document.hidden&&ROUND.phase==='over'){nothing=true;say('No message? Tap again to copy it.')}},2500);return}
  e.preventDefault();const paste=()=>copy('Copied. Paste it to a friend.');if(!navigator.share){paste();return}
  let p;try{p=navigator.share({text:shareText(),url:LINK})}catch(x){p=Promise.reject(x)}Promise.resolve(p).then(()=>say(''),x=>{if(!x||x.name!=='AbortError')paste()})});
 $('endagain').addEventListener('click',()=>{if(ROUND.phase!=='over'||ROUND.age<.45||ROOM.wheel)return;wake();click(true);roundTo('intro')}); // a flick still under way must not press a button
 addEventListener('keydown',e=>{if(e.key==='Escape'&&ROOM.place==='gauntlet'&&!ROOM.wheel)crown()});
 onRound=()=>{const up=ROUND.phase==='over',told=$('told');if(ROUND.phase==='intro')told.textContent='Get ready. 30 seconds.';if(ROUND.phase==='play')told.textContent='Go.';if(ROUND.phase==='last')told.textContent='Time is up.';
  if(!up){if(!card.hidden){if(card.contains(document.activeElement))$('mode').focus({preventScroll:true});card.hidden=true}return}
  $('endname').innerHTML=dots('THE KOI GAUNTLET');box.hidden=true;nothing=false;say('');a.href='sms:'+(apple?'&':'?')+'body='+encodeURIComponent(whole()); // an iPhone wants the & form, Android the ?
  $('endhead').textContent=score+(score===1?' point':' points')+' in 30 seconds';$('endscore').innerHTML=dots(String(score));$('endscore').className='n'+Math.min(3,String(score).length);$('endbest').innerHTML=ROUND.record?dots('NEW BEST'):dots('BEST '+ROUND.best);$('endbest').setAttribute('aria-label',ROUND.record?'New best':'Best '+ROUND.best);card.classList.toggle('record',ROUND.record);
  card.hidden=false;$('endhead').focus({preventScroll:true})}}
// the lesson, for whoever has never finished a round: GRAB on 3, SPIN on 2, FLICK on 1, all in one spot, between the figure and the marble (lesson, 50-overlay.js). A word goes before its figure flies past your head. It costs none of the thirty seconds. After the first round it is gone
{const el=$('teach'),WORDS=['GRAB','SPIN','FLICK'];let told='';onTeach=()=>{const w=ROUND.phase==='count'&&teaches()?WORDS[3-figure()]:'';if(w!==told){told=w;el.hidden=!w;if(w)el.innerHTML=dots(w)}if(!w)return;
 const{h,y}=lesson(),p=shown(0,y);el.style.top=(p[1]-h*zoom/2).toFixed(1)+'px';el.firstChild.style.height=(h*zoom).toFixed(1)+'px';el.style.opacity=clamp((.82-ROUND.age%FIGURE/FIGURE)/.08,0,1).toFixed(2)}}
