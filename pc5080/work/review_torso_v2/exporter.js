// Geometry exporter injected into scratch copies of torso/arm/leg pages; posts world-space meshes (in module interface frame) to the parent.
(function(){
if(window.parent===window)return;
const mod=(typeof legRoot!=='undefined')?'leg':(typeof UA_LEN!=='undefined')?'arm':'torso';
function ready(){if(mod==='leg')return typeof SKIN!=='undefined'&&SKIN&&SKIN.m;if(mod==='arm')return typeof LBS!=='undefined'&&LBS.length>0;return typeof PARTS!=='undefined'&&PARTS.length>0;}
function pack(m,kind,inv,extra){const g=m.geometry;if(!g||!g.attributes||!g.attributes.position)return null;const pa=g.attributes.position;const n=pa.count;if(!n)return null;
  m.updateMatrixWorld(true);const M4=inv.clone().multiply(m.matrixWorld);const pos=new Float32Array(n*3);const v=new THREE.Vector3();
  for(let i=0;i<n;i++){v.fromBufferAttribute(pa,i).applyMatrix4(M4);pos[3*i]=v.x;pos[3*i+1]=v.y;pos[3*i+2]=v.z;}
  const idx=g.index?new Uint32Array(g.index.array):null;const mat=Array.isArray(m.material)?m.material[0]:m.material;
  let col=null;if(mat&&mat.vertexColors&&g.attributes.color)col=new Float32Array(g.attributes.color.array);
  return Object.assign({name:m.name||'',kind,color:mat&&mat.color?mat.color.getHex():0x888888,pos,idx,col},extra||{});}
function go(){
  if(!ready()){setTimeout(go,300);return;}
  const out=[];let info={};
  try{
  if(mod==='torso'){
    setPose({});scene.updateMatrixWorld(true);const I=new THREE.Matrix4();
    out.push(pack(skin,'skin',I));
    skinMeshes.forEach(m=>{if(m===skin)return;if(m.parent===REFC&&!m.userData.ref)out.push(pack(m,'ref',I,{name:'참고 머리'}));if(m.userData.ref==='neck')out.push(pack(m,'ref',I,{name:'참고 목'}));});
    PARTS.forEach(o=>{if(o.alt||o.inBox)return;out.push(pack(o.m,o.res?'res':'mech',I,{name:o.name,deco:!!o.deco,harn:!!o.harn}));});
    info={parts:PARTS.length};
  }else if(mod==='arm'){
    Object.assign(S,ZERO,{sabd:7,elbow:6,index:10,middle:12,ring:14,little:16,tA:10,tflex:5});update();scene.updateMatrixWorld(true);
    torso.updateMatrixWorld(true);const I=torso.matrixWorld.clone().invert();
    const inTorso=m=>{let p=m.parent;while(p){if(p===torso)return true;p=p.parent;}return false;};
    skinMeshes.forEach(m=>{if(m.userData.cover)return;if(m.material===M.cup)return;out.push(pack(m,'skin',I));});
    mechMeshes.forEach(m=>{if(m.material===M.cup)return;if(m.userData.role==='shellEnv')return;const it=inTorso(m);out.push(pack(m,'mech',I,{inTorso:it}));});
    info={S:Object.assign({},S),O:flexG.getWorldPosition(new THREE.Vector3()).applyMatrix4(I).toArray()};
  }else{
    Object.keys(S).forEach(q=>S[q]=0);if(typeof groundSolve!=='undefined')groundSolve=false;pose();scene.updateMatrixWorld(true);
    legRoot.updateMatrixWorld(true);const I=legRoot.matrixWorld.clone().invert();
    skinMeshes.forEach(m=>{out.push(pack(m,'skin',I));});
    const inPelvis=m=>m.parent===pelvis;
    mechMeshes.forEach(m=>{let p=m,vis=true;while(p){if(p===chair){vis=false;break;}p=p.parent;}if(!vis)return;out.push(pack(m,'mech',I,{inPelvis:inPelvis(m)}));});
    boneMeshes.forEach(m=>out.push(pack(m,'bone',I)));
    ghostMeshes.forEach(m=>out.push(pack(m,'ghost',I)));
    info={HIP_Y,LT,LS,hipW:legRoot.getWorldPosition(new THREE.Vector3()).toArray()};
  }}catch(e){info.err=String(e&&e.stack||e);}
  const list=out.filter(Boolean);
  window.parent.postMessage({rvmod:mod,meshes:list,info},'*');
}
setTimeout(go,200);
})();
