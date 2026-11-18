(function(){
const tag=(location.hash.match(/rv=(\w+)/)||[])[1];if(!tag)return;const O={tag};
const done=()=>{const pre=document.createElement('pre');pre.id='RV';pre.textContent=JSON.stringify(O);document.body.appendChild(pre);};
const r1=v=>+(+v).toFixed(1);
//TORSO
function setP(e){Object.keys(S).forEach(q=>S[q]=0);Object.assign(S,e);groundSolve=false;support={f:0};poseRigid();}
try{
 if(typeof prepCollision==='function'&&!PAIRS_DYN.length)prepCollision();
 // 1 knee limit vs ankle
 O.kneeLim={};
 for(const an of [0,-10,-20,-30,-40]){let lim=null,who=null;for(let k=90;k<=128;k+=2){setP({knee:k,ankle:an});const rc=rigidCheck();if(rc.length){lim=k;who=rc.slice(0,3).map(r=>r.a+'|'+r.b+' '+r.d.toFixed(1));break;}}O.kneeLim[an]=[lim,who];}
 // 2 hip back: leg skin vs torso skin at hip height, leg z=0 (torso x 85)
 setP({});const back=y=>{let lo=0,hi=300;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(sdSkin(-m,y,0)<0)lo=m;else hi=m;}return lo;};
 O.hipBack={};[800,820,840,860].forEach(y=>{O.hipBack[y]={leg:r1(back(y)),torso:r1(tGap(85,y-840,0)+0)};});
 // torso back depth along -z at x 85
 [800,820,840,860].forEach(y=>{let lo=0,hi=300;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(tGap(85,y-840,-m)>0)lo=m;else hi=m;}O.hipBack[y].torso=r1(lo);});
 // 3 perimeters
 function per(y){const e=legEnv(y);let px=null,pz=null,L=0;for(let i=0;i<=360;i++){const a=i/360*2*Math.PI,c=Math.cos(a),s=Math.sin(a);let lo=0,hi=200;
   for(let k=0;k<36;k++){const m=(lo+hi)/2;if(sdSkin(e.xc+c*m,y,e.zc+s*m)<0)lo=m;else hi=m;}const x=e.xc+c*lo,z=e.zc+s*lo;if(px!==null)L+=Math.hypot(x-px,z-pz);px=x;pz=z;}return L;}
 let calf=[0,0],ank=[1e9,0];for(let y=90;y<=420;y+=5){const L=per(y);if(y>=250&&L>calf[0])calf=[r1(L),y];if(y<=220&&L<ank[0])ank=[r1(L),y];}O.calf=calf;O.ank=ank;
 // 4 rods / coupler outside skin
 const outOf=(e,re)=>{Object.keys(S).forEach(q=>S[q]=0);Object.assign(S,e);groundSolve=false;support={f:0};pose();updateLin();scene.updateMatrixWorld(true);const c=runChecks();const o={};Object.entries(c.outN||{}).forEach(([k,v])=>{if(re.test(k))o[k]=v;});return o;};
 O.rods={};[-20,-30,-40].forEach(a=>O.rods[a]=outOf({ankle:a},/로드|볼나사|이음/));
 O.coup={};[30,60,90].forEach(k=>O.coup[k]=outOf({knee:k},/연결봉|크랭크|로커/));
 // 5 mass
 computeBOM();let np=0;PARTS.forEach(p=>{if(p.ghost)return;if(p.mass){np+=p.mass;return;}np+=partVol(p)*(DENS[matKey(p.m.material)]||2.8)/1e6;});O.mass={tot:r1(BOM.tot*10)/10,noPocketParts:r1(np*100)/100};
 O.stressN=stressRows().length;O.stressNames=stressRows().map(r=>r[0]||r.n).slice(0,30);
}catch(e){O.err=String(e)+' '+(e.stack||'').slice(0,300);}
done();})();
