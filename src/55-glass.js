// ---------- the front of the tube: what lies on the glass and never moves. Painted once for each size of screen, read with one look-up. Red: a dark room mirrored in it. Green: how much light comes through (less in the corners). Blue: dust, two hairs and a wiped finger mark, lit by the picture behind
function onGlass(w,h){const C=(w,h)=>{const o=document.createElement('canvas');o.width=Math.max(1,Math.round(w));o.height=Math.max(1,Math.round(h));return o},o=C(w,h),g=o.getContext('2d'),m=Math.min(w,h);let s=41;const rnd=()=>(s=s*16807%2147483647)/2147483647;w=o.width;h=o.height;
 g.fillStyle='#0f0';g.fillRect(0,0,w,h);
 g.globalCompositeOperation='multiply';g.save();g.translate(w/2,h/2);g.scale(w/2,h/2);const v=g.createRadialGradient(0,0,.35,0,0,1.42);v.addColorStop(0,'#fff');v.addColorStop(.5,'#fff0ff');v.addColorStop(1,'#ffb4ff');g.fillStyle=v;g.fillRect(-1,-1,2,2);g.restore();
 // soft things are painted tiny and drawn large: blur() is missing in some browsers
 const soft=(k,paint)=>{const q=C(w/m*k,h/m*k),x=q.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,q.width,q.height);x.scale(k,k);paint(x,w/m,h/m);const z=C(q.width*3,q.height*3),y=z.getContext('2d');y.imageSmoothingEnabled=true;y.drawImage(q,0,0,z.width,z.height);g.globalCompositeOperation='lighter';g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(z,0,0,w,h)};
 soft(34,(x,X,Y)=>{const a=x.createLinearGradient(0,0,X*.7,Y*.6);a.addColorStop(0,'rgb(46,0,0)');a.addColorStop(1,'rgb(8,0,0)');x.fillStyle=a;x.fillRect(0,0,X,Y); // the room, a little lighter up left
  x.translate(X-.30,.20);x.transform(1,.10,-.16,1,0,0);x.fillStyle='rgb(92,0,0)';for(const i of[0,1])for(const j of[0,1])x.fillRect(-.115+i*.12,-.13+j*.145,.105,.128)}); // a window behind you, four panes
 soft(60,(x,X,Y)=>{x.lineCap='round';for(let i=0;i<5;i++){x.strokeStyle=`rgba(0,0,${26+i*7},.5)`;x.lineWidth=.028;x.beginPath();x.arc(X*.24,Y*.98,.30+i*.034,-1.35+i*.05,-.35+i*.07);x.stroke()}});
 g.globalCompositeOperation='lighter';const u=m/393;for(let i=0,n=Math.round(150*w*h/(m*m*1.8));i<n;i++){const k=rnd();g.fillStyle=`rgb(0,0,${Math.round(50+170*k*k)})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,u*(.35+.75*rnd()*k),u*(.3+.4*rnd()),rnd()*3,0,7);g.fill()}
 g.lineWidth=u*.5;g.strokeStyle='rgb(0,0,110)';for(let i=0;i<3;i++){const x=w*(.15+.7*rnd()),y=h*(.1+.8*rnd()),a=rnd()*6,l=u*(9+9*rnd());g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*Math.cos(a),y+l*Math.sin(a),x+l*1.3*Math.cos(a+.9),y+l*1.3*Math.sin(a+.9));g.stroke()}
 return o}
// lines of the tube, whether the screen is fine enough for three stripes, and the half-line twitch of interlace
const beam=odd=>{const p=dpr>=1.5?4:3;return[c.height/p,dpr>=1.5?1:0,calm?0:odd?.09:-.09,0]};
