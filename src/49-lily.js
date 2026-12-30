// ---------- lily pads: 7 light, round, stiff leaves on the surface of the fluid, at the top of the box. The same school on every side. They belong to the water, not to the round: like the koi they go on while the box turns and while the wheel is open
// for whoever draws them: PADS = [{x,z,r,turn,tilt:[a,b],dip,vx,vz,spin,seed}]. The leaf is flat; its height at dx,dz from its middle is padY(p,dx,dz) = SURF + dip + a*dx + b*dz (y grows downwards, dip > 0: pressed under). turn: which way its slit points, radians in the x-z plane, from x towards z. seed: 0 to 1, its own
// RINGS: the rings that go out on the surface from a touch, a hit or a flick: {x,z,age (seconds of the world),f 0..1}; age counts on, the oldest is replaced
const LILY={sizes:[62,34,50,27,56,40,31],under:18,m:.16,e:0},SURF=M+LILY.under,PADS=[],RINGS=Array.from({length:6},()=>({x:0,z:0,age:99,f:0}));
const padY=(p,dx,dz)=>SURF+p.dip+p.tilt[0]*dx+p.tilt[1]*dz;
let lilyDice=1+Math.floor(performance.now()*977)%2147483000,lilyW=0; // a dice of their own: they never change where a hoop comes
const lilyRnd=(a=0,b=1)=>{lilyDice=lilyDice*16807%2147483647;return a+(b-a)*lilyDice/2147483647};
function lilySow(){PADS.length=0;lilyW=W;const n=LILY.sizes.length;LILY.sizes.forEach((r,i)=>{const z=clamp(BACK*(i+.5+lilyRnd(-.25,.25))/n,r+8,BACK-r-8),x=W/2+(i%2?1:-1)*lilyRnd(.12,.5)*(W-2*M-2*r-8);PADS.push({x,z,r,turn:lilyRnd(0,6.283),tilt:[0,0],dip:0,vx:0,vz:0,spin:0,seed:lilyRnd(),vd:0,vt:[0,0],m:LILY.m*(r/50)**2})})}
function lilyStep(dt){if(!W)return;if(!PADS.length)lilySow();for(const o of RINGS)o.age+=dt}
