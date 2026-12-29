// ---------- the one wall texture of the game: 128 x 128 dots, four squares by four, painted once at the start. Panels that were clean once: every one another grey, bevelled, riveted, scratched, and stained below its seams
// red: how light the paint is. green: how much it still shines. blue: slots with a little light behind them
const WORN=128;
function worn(){const n=WORN,d=new Uint8Array(n*n*4),A=new Float32Array(n*n),G=new Float32Array(n*n),B=new Float32Array(n*n);let s=77;const r=()=>(s=s*16807%2147483647)/2147483647,at=(x,y)=>(y%n+n)%n*n+(x%n+n)%n;
 // soft dirt in three sizes, wrapping round
 const dirt=new Float32Array(n*n);for(const[c,k]of[[8,.5],[16,.3],[64,.2]]){const g=Float32Array.from({length:c*c},r),q=n/c;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/q,Y=y/q,i=X|0,j=Y|0,u=X-i,v=Y-j,z=(a,b)=>g[(b%c)*c+a%c];dirt[y*n+x]+=k*((z(i,j)*(1-u)+z(i+1,j)*u)*(1-v)+(z(i,j+1)*(1-u)+z(i+1,j+1)*u)*v)}}
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){const tone=.42+r()*.34,kind=r(),half=r()<.4;for(let y=0;y<32;y++)for(let x=0;x<32;x++){const k=at(i*32+x,j*32+y),e=Math.min(x,y,31-x,31-y);let a=tone+(dirt[k]-.5)*.9,g=.35+(dirt[k]-.45)*1.6;
   if(e===0){a*=.25;g=0}else if(e===1){a+=x===1||y===1?.30:-.22}
   if(half&&(y===15||y===16)&&e>1)a+=y===15?-.3:.18;
   if(kind<.2&&x>7&&x<24&&y>8&&y<23){const o=(y-9)%4;a=o<2?.10:tone+.12;if(o===0&&r()<.92)B[k]=1} // slots
   else if(kind>.86&&e===6)a-=.28; // a hatch
   if((x===4||x===27)&&(y===4||y===27)){a+=.35;g=.9}if((x===5||x===28)&&(y===5||y===28))a-=.25;
   A[k]=a;G[k]=g}}
 for(let i=0;i<26;i++){let x=r()*n,y=r()*n;const a=r()*6.283,l=5+r()*26,c=r()<.7?.24:-.2;for(let t=0;t<l;t++){const k=at(Math.round(x),Math.round(y));A[k]+=c*(1-t/l);G[k]+=c;x+=Math.cos(a);y+=Math.sin(a)}} // scratches
 for(let i=0;i<34;i++){const x=(r()*n)|0,y=((r()*4)|0)*32+1,l=8+r()*24,w=r()<.3?2:1;for(let t=0;t<l;t++)for(let q=0;q<w;q++){const k=at(x+q,y+t);A[k]-=.26*(1-t/l);G[k]-=.4*(1-t/l)}} // what ran down from the seams
 for(let k=0;k<n*n;k++){d[k*4]=clamp(A[k]+(r()-.5)*.09,.03,1)*255;d[k*4+1]=clamp(G[k],0,1)*255;d[k*4+2]=B[k]*255;d[k*4+3]=255}return d}
