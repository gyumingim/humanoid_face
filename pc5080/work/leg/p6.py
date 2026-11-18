p=r'C:\Users\a3162\Desktop\humanoid_face\reports\leg3d.html';s=open(p,encoding='utf-8').read()
rep=[
# keep leg weight fn accessible
("function buildSkins(){\n  const legW=v=>{const y=v.y;","function legW(v){const y=v.y;"),
("    if(y>=462)return [J_KNEE,sstep(552,462,y)];if(y>=128)return [J_KNEE,1];return [J_ANK,sstep(128,64,y),y<70];};\n  const LL=addSkin(",
 "    if(y>=462)return [J_KNEE,sstep(552,462,y)];if(y>=128)return [J_KNEE,1];return [J_ANK,sstep(128,64,y),y<70];}\nfunction buildSkins(){\n  const LL=addSkin("),
# inverse-skinning test for the leg loft
("function insideSkin(p,inset,regs){const f=regs?(li,i)=>regs.some(r=>REGF[r](li,i)):null;\n  for(let mi=0;mi<SKINS.length;mi++){",
 """let JMI=null;
function buildInv(){JMI=JM.map(arr=>arr.map(e=>new THREE.Matrix4().fromArray(e).invert()));}
function insideLoftInv(p,inset){ // invert the joint-slerp skinning: try each blend level of hip/knee/ankle, accept if the rest point is consistent and inside the rest envelope
  const q=new THREE.Vector3();
  for(const j of [J_HIP,J_KNEE,J_ANK])for(let l=0;l<NL;l+=2){q.copy(p).applyMatrix4(JMI[j][l]);const r=legW(q);const wl=l/(NL-1);
    const ok=(r[0]===j&&Math.abs(r[1]-wl)<=0.07)||(wl<0.01&&((j===J_KNEE&&r[0]===J_HIP&&r[1]>0.99)||(j===J_ANK&&r[0]===J_KNEE&&r[1]>0.99)||(j===J_HIP&&r[0]===J_HIP&&r[1]<0.01)));
    if(ok&&legInside(q,inset))return true;}
  return false;}
function insideSkin(p,inset,regs){if(insideLoftInv(p,inset))return true;
  for(let mi=1;mi<SKINS.length;mi++){"""),
("const r=nearestSkin(p,f,mi);if(r&&r.depth>=inset&&r.d<160)return true;}return false;}","const r=nearestSkin(p,null,mi);if(r&&r.depth>=inset&&r.d<60)return true;}return false;}"),
("  const R={};scene.updateMatrixWorld(true);buildGrid();","  const R={};scene.updateMatrixWorld(true);buildGrid();buildInv();"),
]
for a,b in rep:
    assert a in s, a[:80]
    s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s)
print('ok')
