const $=i=>document.getElementById(i),c=$('c'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),M=20,N=64,F=24;
let gl=null,gpu=null; // one of these draws: WebGPU where the phone has it, WebGL otherwise
const BACK=250,EYE=430,REST=105,OUT=-135; // depths: back wall, viewer, where it lies, how far it can be lifted out
let W=0,H=0,R=50,born=false,t=0,holder=null,b={x:0,y:0,vx:0,vy:0,s:0,sv:0,a:0,z:105,vz:0,lift:0},q=[1,0,0,0],fing=new Map(),last={},flash=0,glitch=0,swap=-9,pal=0,seed=1;
const wall=[0,1,2,3].map(()=>({d:new Float32Array(N),w:new Float32Array(N)}));
const PAL=[[[.40,.52,1],[.17,.20,.80]]]; // ultramarine and lavender; one palette, no colour jumps
let colA=[...PAL[0][0]],colB=[...PAL[0][1]];
// motes drifting in the jelly, then sparks thrown off by hits
const NM=300,NS=220,P=[];for(let i=0;i<NM+NS;i++)P.push({x:0,y:0,hx:Math.random(),hy:Math.random(),vx:0,vy:0,l:i<NM?1:0,k:Math.random(),g:Math.random()<.07});
const pbuf=new Float32Array((NM+NS)*4);let ns=0;

