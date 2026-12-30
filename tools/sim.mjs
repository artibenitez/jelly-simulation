// Plays the toy without a picture: real source, fake page, exact clock. Used by camera.mjs and feel.mjs
import fs from 'fs';import vm from 'vm';
export function load(root,{w=424,h=760,seed=7,calm=false,game=false,back=0}={}){
 let now=1000,raf=[],s=seed;const on={},doc={},win={},hits=[];
 const el=()=>({style:{},append(){},setAttribute(){},remove(){},addEventListener(){},getContext:()=>ctx,setPointerCapture(){},getBoundingClientRect:()=>({left:0,top:0,width:w,height:h,right:w,bottom:h})}),ctx=new Proxy({},{get:()=>()=>{},set:()=>true});
 const canvas={...el(),addEventListener:(k,f)=>(on[k]??=[]).push(f)},made=[];
 const M={};for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=()=>{s=(s*16807)%2147483647;return s/2147483647};
 const g={console,Math:M,performance:{now:()=>now},requestAnimationFrame:f=>raf.push(f),matchMedia:()=>({matches:calm}),devicePixelRatio:2,location:{hash:''},navigator:{vibrate:n=>{hits.push([Math.round(now),n]);return true}},ResizeObserver:class{observe(){}},
  document:{hidden:false,getElementById:i=>i==='c'?canvas:el(),createElement:t=>{const o={...el(),tag:t,a:{},setAttribute(k,v){this.a[k]=v},addEventListener(k,f){this.click=f}};made.push(o);return o},addEventListener:(k,f)=>(doc[k]??=[]).push(f)},addEventListener:(k,f)=>(win[k]??=[]).push(f)};g.window=g;g.innerHeight=h+48;g.__game=game;
 vm.createContext(g);const src=fs.readdirSync(root+'/src').filter(f=>/^\d.*\.js$/.test(f)&&!/^(6|7|47|84|85|86)/.test(f)).sort().map(f=>fs.readFileSync(root+'/src/'+f,'utf8')).join('\n').replace(/BACK=\d+/,x=>back?'BACK='+back:x);
 vm.runInContext('{let ok=false;'+((fs.readFileSync(root+'/src/60-webgl.js','utf8').match(/^const lie=.*$/m)||[''])[0])+'\nconst TURN={side:\'arena\',show:\'gauntlet\'};function boxAway(){return false};function marbleLives(){return true};function marbleHere(){return true};function takeStill(){};function startGL(){};function init(){};async function startGPU(){return{hits:[],draw(){this.hits.length=0}}}\n'+src+'\nwindow.__in={b,fing,step,seen,clear:()=>{fing.clear();holder=null},ev:s=>eval(s)}}',g);
 const J=()=>g.__koi(),fire=(k,o)=>{for(const f of on[k]||[])f({preventDefault(){},timeStamp:now,pointerId:1,pointerType:'mouse',button:0,buttons:1,clientX:0,clientY:0,...o})};
 const sim={g,J,hits,made,b:g.__in.b,ev:g.__in.ev,get now(){return now},wait:ms=>{now+=ms},fire,frame(dt){now+=dt;const q=raf;raf=[];for(const f of q)f(now)},run(ms,hz=60,each){const d=1000/hz,n=Math.round(ms/d);for(let i=0;i<n;i++){each&&each(i*d,i);sim.frame(d)}},
  // down and move take points of the picture as if the glass were flat, and touch the spot of the bulging glass where that point is seen. touch() takes the raw spot
  spot:(x,y)=>g.__in.ev(`shown((${x}-offX)/zoom,(${y}-offY)/zoom)`),touch:(k,x,y,id=1,o={})=>fire('pointer'+k,{clientX:x,clientY:y,pointerId:id,...o}),down(x,y,id,o){this.touch('down',...this.spot(x,y),id,o)},move(x,y,id,o){this.touch('move',...this.spot(x,y),id,o)},up:(id=1,o={})=>fire('pointerup',{pointerId:id,buttons:0,...o}),cancel:(id=1,o={})=>fire('pointercancel',{pointerId:id,...o}),
  resize(a,b){w=a;h=b;g.innerHeight=h+48;g.__in.ev('size()')},key:(key,shiftKey=false)=>fire('keydown',{key,shiftKey}),hide(){g.document.hidden=true;for(const f of doc.visibilitychange)f();g.document.hidden=false}};
 return new Promise(r=>setImmediate(()=>{sim.frame(16);sim.frame(16);r(sim)}))}
