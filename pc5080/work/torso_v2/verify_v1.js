(function(){const O={};
O.obb=OBB.length;O.caps=CAPS.length;O.mech=mechMeshes.length;
O.perim={waist180:perimeter(180),hip_m22:perimeter(-22),bust372:perimeter(372),under318:perimeter(318)};
let mn=1e9;for(let y=100;y<=260;y+=2)mn=Math.min(mn,perimeter(y));O.perim.minWaist=mn;
let mx=0;for(let y=-60;y<=40;y+=2)mx=Math.max(mx,perimeter(y));O.perim.maxHip=mx;
const set=e=>{Object.assign(S,{twist:0,flex:0,side:0,shL:0,shR:0,breath:0},e);limitPose(S);applyPose();return runChecks();};
const P=[['bow45',{flex:45}],['bow50s25',{flex:50,side:25}],['shrug15',{shL:15,shR:15}],['tw35f50',{twist:35,flex:50}]];
O.c5={};P.forEach(([n,e])=>{const c=set(e);O.c5[n]=[+c.strainMin.toFixed(2),+c.strainMax.toFixed(2)];});
let seed=7;const r=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};let sf=0,cf=0,N=60;
for(let i=0;i<N;i++){const e={};SL.forEach(([k,,a,b])=>e[k]=a+(b-a)*r());const c=set(e);if(c.strainMax>1.6)sf++;if(c.strainMin<0.3)cf++;}
O.rand={N,stretchFail:sf,compFail:cf};
const A=analyse('A'),B=analyse('B');O.ana={armMin:A.armMin,armMinS:A.armMinS,Lmin:A.Lmin,Lmax:A.Lmax,BworstFs:B.worstFs,BworstFp:B.worstFp,lamB:B.lam};
const d=document.createElement('pre');d.id='VV';d.textContent='VB'+JSON.stringify(O)+'VE';document.body.appendChild(d);})();
