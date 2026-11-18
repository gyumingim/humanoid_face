(function(){
const tag=(location.hash.match(/rv=(\w+)/)||[])[1];if(!tag)return;const O={tag};const r1=v=>+(+v).toFixed(1);
const done=()=>{const pre=document.createElement('pre');pre.id='RV';pre.textContent=JSON.stringify(O);document.body.appendChild(pre);};
function setP(e){Object.keys(S).forEach(q=>S[q]=0);Object.assign(S,e);groundSolve=false;support={f:0};poseRigid();}
try{const pts=[];const M=6;
 const grab=(filter)=>{PARTS.forEach(p=>{if(p.ghost||!filter(p))return;partCache(p);p._S.forEach(q=>{const w=q.clone().applyMatrix4(p._W);pts.push([w.x,w.y,w.z,p.name]);});});};
 const inFoot=p=>isUnder(p.m,foot)||isUnder(p.m,ankleP);
 setP({});grab(p=>!inFoot(p)&&!isUnder(p.m,rollG)&&p.m.parent!==pelvis);
 for(const a of [-40,-30,-20,25]){setP({ankle:a});grab(p=>/발목 로드|이음/.test(p.name));}
 setP({});
 O.fit={};for(let y=70;y<=720;y+=10){const P=pts.filter(q=>Math.abs(q[1]-y)<=5);if(!P.length)continue;const e=legEnv(y);let best=null;
  for(let xc=-26;xc<=8;xc+=2)for(let zc=-12;zc<=10;zc+=2){for(let b=24;b<=95;b+=1){let a=0,ok=true;for(const q of P){let dx=q[0]-xc,dz=q[2]-zc;const r=Math.hypot(dx,dz)||1;dx*=(r+M)/r;dz*=(r+M)/r;const n=legN(y);const t=Math.pow(Math.abs(dz)/b,n);if(t>=0.999){ok=false;break;}a=Math.max(a,Math.abs(dx)/Math.pow(1-t,1/n));}
    if(!ok)continue;a=Math.max(a,20);const per=Math.PI*(3*(a+b)-Math.sqrt((3*a+b)*(a+3*b)));if(!best||per<best.per)best={a:r1(a),b,xc,zc,per:r1(per)};break;}}
  const who={};P.forEach(q=>{who[q[3]]=1;});O.fit[y]={cur:[r1(e.a),r1(e.b),r1(e.xc),r1(e.zc)],need:best,parts:Object.keys(who).slice(0,6)};}
}catch(e){O.err2=String(e)+' '+(e.stack||'').slice(0,400);}
done();})();
