(function(){
const tag=(location.hash.match(/rv=(\w+)/)||[])[1];if(!tag)return;const O={tag};const r1=v=>+(+v).toFixed(1);
const done=()=>{const pre=document.createElement('pre');pre.id='RV';pre.textContent=JSON.stringify(O);document.body.appendChild(pre);};
function setP(e){Object.keys(S).forEach(q=>S[q]=0);Object.assign(S,e);groundSolve=false;support={f:0};poseRigid();}
function setPS(e){Object.keys(S).forEach(q=>S[q]=0);Object.assign(S,e);groundSolve=false;support={f:0};pose();updateLin();updateAbd();scene.updateMatrixWorld(true);}
const want=(location.hash.match(/do=([\w,]+)/)||[])[1]||'a,b,c,d';const W=new Set(want.split(','));
try{O.err=ERR.slice(0,5);if(!PAIRS_DYN.length)prepCollision();O.static=STATIC_OVL.slice(0,10);O.Ls=LIN_SPEC.Ls;O.lin=LIN.map(l=>[r1(l.Lmin),r1(l.Lmax)]);
 if(W.has('a')){const P=[{},{hipFlex:115},{hipFlex:-30},{hipAbd:30},{hipAbd:-20},{hipFlex:90,hipAbd:-20},{hipFlex:110,hipAbd:30},{hipFlex:-30,hipAbd:30},{hipRot:40},{hipRot:-40},{hipFlex:90,hipRot:40,hipAbd:-20}];
  O.rig={};P.forEach(e=>{setP(e);const r=rigidCheck();if(r.length)O.rig[JSON.stringify(e)]=r.slice(0,4).map(r=>r.a+'|'+r.b+' '+r.d.toFixed(1));});}
 if(W.has('b')){O.grid={};let n=0,bad=0;for(let k=0;k<=125;k+=(k>=100?5:10))for(let a=-40;a<=25;a+=5){setP({knee:k,ankle:a});n++;const r=rigidCheck();if(r.length){bad++;const key=r[0].a+'|'+r[0].b;O.grid[key]=O.grid[key]||[];if(O.grid[key].length<6)O.grid[key].push([k,a,+r[0].d.toFixed(1)]);}}O.gridN=[bad,n];}
 if(W.has('c')){setPS({});const c=runChecks();O.out0=c.outN;O.outP=c.outP;O.torsoMin=c.torsoMin;O.rig0=c.rigid.length;
  const per=y=>{const e=legEnv(y);let px=null,pz=null,L=0;for(let i=0;i<=360;i++){const a=i/360*2*Math.PI,cc=Math.cos(a),s=Math.sin(a);let lo=0,hi=200;for(let k=0;k<34;k++){const m=(lo+hi)/2;if(sdSkin(e.xc+cc*m,y,e.zc+s*m)<0)lo=m;else hi=m;}const x=e.xc+cc*lo,z=e.zc+s*lo;if(px!==null)L+=Math.hypot(x-px,z-pz);px=x;pz=z;}return L;};
  let calf=[0,0],ank=[1e9,0];const PP={};for(let y=90;y<=440;y+=10){const L=per(y);PP[y]=r1(L);if(y>=230&&L>calf[0])calf=[r1(L),y];if(y<=210&&L<ank[0])ank=[r1(L),y];}O.calf=calf;O.ank=ank;O.per=PP;}
 if(W.has('d')){O.rods={};for(const k of [0,45,90])for(const a of [-40,-30,-20,0,25]){setPS({knee:k,ankle:a});const c=runChecks();const o={};Object.entries(c.outN||{}).forEach(([n,v])=>{o[n]=v;});if(Object.keys(o).length)O.rods[k+'/'+a]=o;}
  O.hipOut={};for(const e of [{hipFlex:110},{hipAbd:30},{hipAbd:-20},{hipFlex:-30},{hipFlex:90,hipAbd:-20}]){setPS(e);const c=runChecks();const o={};Object.entries(c.outN||{}).forEach(([n,v])=>{o[n]=v;});O.hipOut[JSON.stringify(e)]=o;}}
}catch(e){O.err2=String(e)+' '+(e.stack||'').slice(0,400);}
done();})();
