const lerp=(a,b,t)=>a+(b-a)*t;
function envAtM(keys,x){
  if(x<=keys[0].x)return {x,a:keys[0].a,b:keys[0].b};
  const n=keys.length;if(x>=keys[n-1].x){const k=keys[n-1];return {x,a:k.a,b:k.b};}
  let i=0;while(x>keys[i+1].x)i++;
  const h=keys[i+1].x-keys[i].x,t=(x-keys[i].x)/h;
  const f=(p)=>{const y0=keys[i][p]||0,y1=keys[i+1][p]||0;const sl=k=>{if(k<=0||k>=n-1)return 0;const d0=((keys[k][p]||0)-(keys[k-1][p]||0))/(keys[k].x-keys[k-1].x),d1=((keys[k+1][p]||0)-(keys[k][p]||0))/(keys[k+1].x-keys[k].x);return d0*d1<=0?0:2/(1/d0+1/d1);};
    const m0=sl(i)*h,m1=sl(i+1)*h;const t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*y0+(t3-2*t2+t)*m0+(-2*t3+3*t2)*y1+(t3-t2)*m1;};
  return {x,a:f('a'),b:f('b')};}
function superPerim(a,b,n){let P=0,px=null,py=null;for(let i=0;i<=120;i++){const t=i/120*Math.PI*2,c=Math.cos(t),s=Math.sin(t);const x=a*Math.sign(c)*Math.pow(Math.abs(c),2/n),y=b*Math.sign(s)*Math.pow(Math.abs(s),2/n);if(px!==null)P+=Math.hypot(x-px,y-py);px=x;py=y;}return P;}
const N=2.3;
const K=JSON.parse(process.argv[2]);
let mx={c:0};for(let x=-235;x<=0;x+=2){const e=envAtM(K,x);const c=superPerim(e.a,e.b,N);if(c>mx.c)mx={c,d:x+235};}
console.log('max',mx.c.toFixed(1),'@',(mx.d/235*100).toFixed(0)+'%','wrist',superPerim(envAtM(K,0).a,envAtM(K,0).b,N).toFixed(1));
let s='';for(let d=0;d<=235;d+=15){const e=envAtM(K,d-235);s+=d+':'+superPerim(e.a,e.b,N).toFixed(0)+'('+e.a.toFixed(1)+','+e.b.toFixed(1)+') ';}console.log(s);
// boxes: [name, x0,x1, z0,z1, y0,y1] in fore frame; inset
const ins=+process.argv[4]||6;
const B=JSON.parse(process.argv[3]);
B.forEach(([n,x0,x1,z0,z1,y0,y1])=>{let w=0;for(let x=x0;x<=x1;x+=1){const e=envAtM(K,x);const a=e.a-ins,b=e.b-ins;for(const z of[z0,z1])for(const y of[y0,y1]){const v=Math.pow(Math.abs(z)/a,N)+Math.pow(Math.abs(y)/b,N);w=Math.max(w,v);}}console.log(n.padEnd(10),w.toFixed(3),w<=1?'ok':'FAIL');});
