(function(){
const OUT={};const T0=performance.now();
const base={index:0,middle:0,ring:0,little:0,tflex:0,topp:0,wflex:0,wdev:0,pron:0,sflex:15,sabd:0,srot:0,elbow:85};
const set=(o)=>{Object.assign(S,base,o||{});setJoints();scene.updateMatrixWorld(true);};
const r2=v=>+v.toFixed(2);
const sect=(name,fn)=>{try{OUT[name]=fn();}catch(e){OUT[name]='ERR '+e.message+' '+(e.stack||'').split('\n').slice(0,3).join(' | ');}};
// corrected enclosing boxes for x/z cylinders
OBB.forEach(o=>{if(!o.cyl)return;o.m.geometry.computeBoundingBox();o.half=o.m.geometry.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(0.5);});
ALLOWED.splice(0,ALLOWED.length);
const rigid=()=>{const ob=OBB.map(obbOf);const R=[];for(let i=0;i<OBB.length;i++)for(let j=i+1;j<OBB.length;j++)if(obbOverlap(ob[i],ob[j],0.2))R.push(OBB[i].name+'↔'+OBB[j].name);return R;};
// exact cylinder(axis z, torso) vs cylinder test by sampling for flexAct/rotAct/abdAct pairs
const cylPts=(o,axis)=>{const P=[];const g=o.m.geometry.parameters;const r=g.radiusTop,h=g.height;for(let a=0;a<24;a++)for(let k=-1;k<=1;k++)for(const rr of[r,r*0.5]){const c=rr*Math.cos(a*Math.PI/12),s=rr*Math.sin(a*Math.PI/12),t=k*h/2;P.push(o.m.localToWorld(axis==='x'?V(t,c,s):axis==='z'?V(c,s,t):V(c,t,s)));}return P;};
const inCyl=(o,axis,w)=>{const g=o.m.geometry.parameters;const l=o.m.worldToLocal(w.clone());const t=axis==='x'?l.x:axis==='z'?l.z:l.y;const rr=axis==='x'?Math.hypot(l.y,l.z):axis==='z'?Math.hypot(l.x,l.y):Math.hypot(l.x,l.z);return Math.abs(t)<g.height/2-0.2&&rr<g.radiusTop-0.2;};
const fA=OBB[0],aA=OBB[1],rA=OBB[2],eA=OBB[5];
const exactSh=()=>{const R=[];if(cylPts(rA,'x').some(w=>inCyl(fA,'z',w))||cylPts(fA,'z').some(w=>inCyl(rA,'x',w)))R.push('어깨 굽힘↔회전 구동기(정밀)');
  if(cylPts(rA,'x').some(w=>inCyl(aA,'x',w))||cylPts(aA,'x').some(w=>inCyl(rA,'x',w)))R.push('어깨 벌림↔회전 구동기(정밀)');
  if(cylPts(eA,'y').some(w=>inCyl(fA,'z',w)))R.push('팔꿈치 구동기↔어깨 굽힘(정밀)');return R;};
// outer race (fore) vs upper side plates
const racePts=[];for(let i=0;i<=2;i++)for(let j=0;j<=2;j++)for(let a=0;a<90;a++){const x=lerp(-254,-246,i/2),r=lerp(30,36,j/2),t=a/90*2*Math.PI;racePts.push(V(x,r*Math.cos(t),r*Math.sin(t)));}
const raceHit=()=>{const W=racePts.map(p=>fore.localToWorld(p.clone()));let n=0;[3,4].forEach(i=>{const b=obbOf(OBB[i]);W.forEach(w=>{if(pointInOBB(b,w,0.2))n++;});});return n;};
sect('I_elbowPron',()=>{const res={};for(let el=0;el<=100;el+=10){const row=[];for(let pr=-80;pr<=80;pr+=20){set({elbow:el,pron:pr});const R=rigid().filter(n=>!/어깨/.test(n));const rh=raceHit();if(R.length||rh)row.push('pron'+pr+': '+R.join(', ')+(rh?' [외륜↔옆판 '+rh+'pts]':''));}if(row.length)res['elbow'+el]=row;}return res;});
sect('I_shoulderExact',()=>{const res={};let n=0;for(let sf=-30;sf<=160;sf+=10)for(let sa=0;sa<=150;sa+=10)for(let sr=-70;sr<=60;sr+=65){set({sflex:sf,sabd:sa,srot:sr,elbow:0});n++;exactSh().forEach(k=>{res[k]=res[k]||{n:0,ex:[]};res[k].n++;if(res[k].ex.length<4)res[k].ex.push([sf,sa,sr].join('/'));});}res.N=n;return res;});
sect('I_random',()=>{let seed=777;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const lim=Object.fromEntries(SL.map(([k,,a,b])=>[k,[a,b]]));
  const names={};let nb=0;const N=400;for(let i=0;i<N;i++){const p={};['sflex','sabd','srot','elbow','pron','wflex','wdev'].forEach(k=>p[k]=Math.round(lerp(lim[k][0],lim[k][1],rnd())));set(p);
    const R=rigid().filter(n=>!/어깨 (굽힘|벌림|회전) 구동기↔어깨/.test(n)).concat(exactSh());if(raceHit())R.push('외륜↔위팔 옆판');if(R.length){nb++;R.forEach(n=>names[n]=(names[n]||0)+1);}}
  return {N,badPoses:nb,pairs:Object.entries(names).sort((a,b)=>b[1]-a[1])};});
// thumb search at the page's grid resolution, 2/3/4 DOF
sect('F2_thumb',()=>{set();const res={};
  const mcCap=()=>({p:TH.mc.localToWorld(V(THUMB.Lmc*0.6,0,0)),q:TH.mc.localToWorld(V(THUMB.Lmc,0,0)),r:CORE*THUMB.rS[0]*0.95});
  const solve=(k,zs,ys,useMc)=>{const F=FG[k];let best=[1e9];
    const ev=(fi,tf,to,cz,cy)=>{setFinger(F,fi*D2R);setThumb(tf,to);TH.mc.rotation.set(0,cy*D2R,-cz*D2R);hand.updateMatrixWorld(true);const d=pinchDist(k);
      const C=capsules();let pen=0,mpen=0;const m=mcCap();C.forEach(a=>{if(a.f!=='thumb'){const dd=segSegDist(m.p,m.q,a.p,a.q);mpen+=Math.max(0,m.r+a.r-0.3-dd);return;}C.forEach(b=>{if(b.f===a.f)return;const dd=segSegDist(a.p,a.q,b.p,b.q);pen+=Math.max(0,a.r+b.r-0.3-dd);});pen+=Math.max(0,capVsPalm(a)-0.3);});
      const dot=padNormalDot(k);return [d+1*(1+dot)+40*(pen+(useMc?mpen:0)),fi,tf,to,cz,cy,d,pen,mpen,dot];};
    for(let fi=20;fi<=95;fi+=5)for(let tf=0;tf<=60;tf+=5)for(let to=0;to<=90;to+=5)for(const cz of zs)for(const cy of ys){const r=ev(fi,tf,to,cz,cy);if(r[0]<best[0])best=r;}
    for(let it=0;it<5;it++){const b0=best.slice();const st=2.5/(it+1);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++)for(let e=-1;e<=1;e++)for(let g=-1;g<=1;g++){if(zs.length<2&&e)continue;if(ys.length<2&&g)continue;
      const r=ev(clamp(b0[1]+a*st,0,95),clamp(b0[2]+b*st,0,60),clamp(b0[3]+c*st,0,90),zs.length<2?0:clamp(b0[4]+e*st*2,zs[0],zs[zs.length-1]),ys.length<2?0:clamp(b0[5]+g*st*2,ys[0],ys[ys.length-1]));if(r[0]<best[0])best=r;}}
    return {finger:r2(best[1]),tflex:r2(best[2]),topp:r2(best[3]),cmcFlex:r2(best[4]),cmcAbd:r2(best[5]),gap:r2(best[6]),pen:r2(best[7]),mcPen:r2(best[8]),padDot:r2(best[9])};};
  const Z=[-30,-15,0,15,30,45],Y=[-40,-20,0,20,40];
  ['index','middle','ring','little'].forEach(k=>{res[k]={'2DOF page식(중수 미검사)':solve(k,[0],[0],false),'2DOF+중수 검사':solve(k,[0],[0],true),'3DOF +CMC굽힘':solve(k,Z,[0],true),'3DOF +CMC벌림':solve(k,[0],Y,true),'4DOF':solve(k,Z,Y,true)};});
  TH.mc.rotation.set(0,0,0);set();return res;});
OUT.ms=Math.round(performance.now()-T0);
const pre=document.createElement('pre');pre.id='REVIEW';pre.textContent='REVIEW_BEGIN'+JSON.stringify(OUT)+'REVIEW_END';document.body.appendChild(pre);
})();
