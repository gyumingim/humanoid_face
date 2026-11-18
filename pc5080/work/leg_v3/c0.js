(function(){
const tag=(location.hash.match(/rv=(\w+)/)||[])[1];if(!tag)return;const O={tag};
const done=()=>{const pre=document.createElement('pre');pre.id='RV';pre.textContent=JSON.stringify(O);document.body.appendChild(pre);};
//TORSO
function setP(e){Object.keys(S).forEach(q=>S[q]=0);Object.assign(S,e);groundSolve=false;support={f:0};poseRigid();}
try{O.err=ERR.slice(0,5);if(!PAIRS_DYN.length)prepCollision();O.static=STATIC_OVL.slice(0,10);
 const P=[{},{hipFlex:110},{hipFlex:-30},{hipAbd:30},{hipAbd:-20},{hipFlex:90,hipAbd:-20},{hipFlex:110,hipAbd:30},{hipRot:40},{hipRot:-40},{knee:120},{knee:125,ankle:-40},{knee:125,ankle:25}];
 O.rig={};P.forEach(e=>{setP(e);O.rig[JSON.stringify(e)]=rigidCheck().slice(0,4).map(r=>r.a+'|'+r.b+' '+r.d.toFixed(1));});
 setP({});O.abd={L:ABL.L,nut:ABL.nut};
}catch(e){O.err2=String(e)+' '+(e.stack||'').slice(0,400);}
done();})();
