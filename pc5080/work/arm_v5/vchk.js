(function(){
// real skin-mesh distance helpers (method from review_arm_v4/revA.js): point-triangle distance + winding number
const pose=p=>{Object.assign(S,window.__save,p);setJoints();scene.updateMatrixWorld(true);updateCables(false);deformSkin();scene.updateMatrixWorld(true);};
 // ---- triangle soup of a skin mesh in world coords ----
 function tris(m){const g=m.geometry,pa=g.attributes.position.array,ix=g.index.array;m.updateMatrixWorld();const e=m.matrixWorld.elements;const n=ix.length/3;const T=new Float64Array(n*9),C=new Float64Array(n*4);
   const ident=Math.abs(e[0]-1)<1e-9&&Math.abs(e[5]-1)<1e-9&&Math.abs(e[10]-1)<1e-9&&Math.abs(e[12])<1e-9&&Math.abs(e[13])<1e-9&&Math.abs(e[14])<1e-9;
   for(let t=0;t<n;t++){for(let k=0;k<3;k++){const i=ix[t*3+k]*3;let x=pa[i],y=pa[i+1],z=pa[i+2];if(!ident){const X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14];x=X;y=Y;z=Z;}T[t*9+k*3]=x;T[t*9+k*3+1]=y;T[t*9+k*3+2]=z;}
     const cx=(T[t*9]+T[t*9+3]+T[t*9+6])/3,cy=(T[t*9+1]+T[t*9+4]+T[t*9+7])/3,cz=(T[t*9+2]+T[t*9+5]+T[t*9+8])/3;let r=0;for(let k=0;k<3;k++){r=Math.max(r,Math.hypot(T[t*9+k*3]-cx,T[t*9+k*3+1]-cy,T[t*9+k*3+2]-cz));}C[t*4]=cx;C[t*4+1]=cy;C[t*4+2]=cz;C[t*4+3]=r;}
   return {T,C,n};}
 function ptTri(px,py,pz,T,o){const ax=T[o],ay=T[o+1],az=T[o+2],bx=T[o+3],by=T[o+4],bz=T[o+5],cx=T[o+6],cy=T[o+7],cz=T[o+8];
   const abx=bx-ax,aby=by-ay,abz=bz-az,acx=cx-ax,acy=cy-ay,acz=cz-az,apx=px-ax,apy=py-ay,apz=pz-az;
   const d1=abx*apx+aby*apy+abz*apz,d2=acx*apx+acy*apy+acz*apz;if(d1<=0&&d2<=0)return apx*apx+apy*apy+apz*apz;
   const bpx=px-bx,bpy=py-by,bpz=pz-bz;const d3=abx*bpx+aby*bpy+abz*bpz,d4=acx*bpx+acy*bpy+acz*bpz;if(d3>=0&&d4<=d3)return bpx*bpx+bpy*bpy+bpz*bpz;
   const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){const v=d1/(d1-d3);const x=apx-v*abx,y=apy-v*aby,z=apz-v*abz;return x*x+y*y+z*z;}
   const cpx=px-cx,cpy=py-cy,cpz=pz-cz;const d5=abx*cpx+aby*cpy+abz*cpz,d6=acx*cpx+acy*cpy+acz*cpz;if(d6>=0&&d5<=d6)return cpx*cpx+cpy*cpy+cpz*cpz;
   const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){const w=d2/(d2-d6);const x=apx-w*acx,y=apy-w*acy,z=apz-w*acz;return x*x+y*y+z*z;}
   const va=d3*d6-d5*d4;if(va<=0&&(d4-d3)>=0&&(d5-d6)>=0){const w=(d4-d3)/((d4-d3)+(d5-d6));const x=bpx-w*(cx-bx),y=bpy-w*(cy-by),z=bpz-w*(cz-bz);return x*x+y*y+z*z;}
   const den=1/(va+vb+vc),v=vb*den,w=vc*den;const x=apx-abx*v-acx*w,y=apy-aby*v-acy*w,z=apz-abz*v-acz*w;return x*x+y*y+z*z;}
 function dist(M,p){let best=1e9;const C=M.C,T=M.T;for(let t=0;t<M.n;t++){const dx=C[t*4]-p.x,dy=C[t*4+1]-p.y,dz=C[t*4+2]-p.z;const lim=best+C[t*4+3];if(dx>lim||dx<-lim||dy>lim||dy<-lim||dz>lim||dz<-lim)continue;const d=Math.sqrt(ptTri(p.x,p.y,p.z,T,t*9));if(d<best)best=d;}return best;}
 function wind(M,p){let s=0;const T=M.T;for(let t=0;t<M.n;t++){const o=t*9;const ax=T[o]-p.x,ay=T[o+1]-p.y,az=T[o+2]-p.z,bx=T[o+3]-p.x,by=T[o+4]-p.y,bz=T[o+5]-p.z,cx=T[o+6]-p.x,cy=T[o+7]-p.y,cz=T[o+8]-p.z;
   const la=Math.sqrt(ax*ax+ay*ay+az*az),lb=Math.sqrt(bx*bx+by*by+bz*bz),lc=Math.sqrt(cx*cx+cy*cy+cz*cz);const det=ax*(by*cz-bz*cy)-ay*(bx*cz-bz*cx)+az*(bx*cy-by*cx);
   const den=la*lb*lc+(ax*bx+ay*by+az*bz)*lc+(bx*cx+by*cy+bz*cz)*la+(cx*ax+cy*ay+cz*az)*lb;s+=2*Math.atan2(det,den);}return Math.abs(s)/(4*Math.PI);}
 const meshOf=n=>LBSN[n]?LBSN[n].m:n==='torso'?torsoShell:n==='cap'?shirtCap:null;
 // signed depth below the union of drawn skin meshes (positive = under the skin)
 function depth(p,Ms){let dIn=-1,dOut=1e9;for(const M of Ms){const d=dist(M,p);if(d>60)continue;const w=wind(M,p);if(w>0.5){if(d>dIn)dIn=d;}else if(d<dOut)dOut=d;}return dIn>=0?dIn:-dOut;}
 function corners(pr){const P=[];if(pr.t==='box'){for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1])P.push(V(a*pr.hx,b*pr.hy,c*pr.hz));}return P;}
 function ptsOf(it,maxN){const L=it.loc;const st=Math.max(1,Math.floor(L.length/maxN));const P=[];for(let i=0;i<L.length;i+=st)P.push(L[i]);return P.concat(corners(it.pr));}
 function runPose(name,p,filter,maxN){pose(p);const cache={};const get=n=>{if(cache[n]===undefined){const m=meshOf(n);cache[n]=m?tris(m):null;}return cache[n];};
   const rows=[];let nOut=0,nShort=0,tot=0;const _p=new THREE.Vector3();
   COL.items.forEach(it=>{if(it.body==='몸통')return;if(filter&&!filter(it))return;const Ms=coversFor(it.body).map(get).filter(Boolean);if(!Ms.length)return;
     let fa=it.m.parent,inF=false;while(fa){if(fa.userData.finger)inF=true;fa=fa.parent;}const isF=inF||/검지|중지|약지|소지|엄지/.test(it.body);
     let w=1e9,wm=0,wx=0;for(const l of ptsOf(it,maxN||24)){_p.copy(l).applyMatrix4(it.m.matrixWorld);const d=depth(_p,Ms);const mg=marginFor(it,isF,_p);if(d-mg<w-wm){w=d;wm=mg;wx=fore.worldToLocal(_p.clone()).x;}}
     tot++;if(w<0)nOut++;if(w<wm)nShort++;rows.push([it.name,it.body,+w.toFixed(2),wm,+wx.toFixed(0)]);});
   rows.sort((a,b)=>(a[2]-a[3])-(b[2]-b[3]));const bc=containCheck();
   return {tot,nOut,nShort,worst:rows.filter(r=>r[2]<r[3]).slice(0,60),builder:{fails:bc.fails,tot:bc.tot,outside:bc.outside,outN:Object.entries(bc.outN).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([n,v])=>n+' '+v.toFixed(1)),failN:Object.entries(bc.failN).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([n,v])=>n+' '+v.toFixed(1))}};}
// v5 verification on the DRAWN skin meshes (point–triangle distance + winding number), criterion 1/2 of critique §8
const o={};const T0=performance.now();
try{window.__save=Object.assign({},S);
 function secR(){const L=LBSN.forearm;const a=L.m.geometry.attributes.position.array;const inv=new THREE.Matrix4().copy(fore.matrixWorld).invert();const v=new THREE.Vector3();const bins={};
   for(let k=0;k<a.length;k+=3){v.set(a[k],a[k+1],a[k+2]).applyMatrix4(inv);const d=v.x+FA_LEN;if(d<-10||d>140)continue;const b=Math.round(d/10)*10;const r=Math.hypot(v.y,v.z);if(bins[b]===undefined||r<bins[b])bins[b]=r;}
   return Object.fromEntries(Object.entries(bins).map(([k,r])=>[k,+r.toFixed(1)]));}
 o.sec={};for(const p of[0,80,-80]){pose({pron:p});o.sec[p]=secR();}
 for(const p of[0,80]){pose({pron:p,elbow:135});o.sec['e135_'+p]=secR();}
 const sm=r=>({tot:r.tot,nOut:r.nOut,nShort:r.nShort,worst:r.worst.slice(0,8).map(w=>w[0]+' '+w[2]+'/'+w[3]+' @x'+w[4])});
 const arm=it=>/위팔|팔꿈치요크|아래팔|캐리지|어깨|회전전/.test(it.body),wr=it=>/아래팔|손목|손$|캐리지|차동/.test(it.body);
 const P=[['rest',{},null],['fist',Object.assign({},HAND_PRE.fist[1]),null],['elb135',{elbow:135},arm],
   ['w70_-20',{wflex:70,wdev:-20},wr],['w70_30',{wflex:70,wdev:30},wr],['w-55_-20',{wflex:-55,wdev:-20},wr],['w-55_30',{wflex:-55,wdev:30},wr],
   ['pron80',{pron:80},arm],['pron-80',{pron:-80},arm],['e135p80',{elbow:135,pron:80},arm],['e135p-80',{elbow:135,pron:-80},arm],['down_p80',{sflex:0,sabd:4,elbow:8,pron:80},arm],['abd90',{sabd:90,sflex:0,elbow:0},arm]];
 o.poses={};for(const [n,p,f] of P)o.poses[n]=sm(runPose(n,p,f,20));
 pose({});
}catch(e){o.err=e.message+' '+e.stack;}
o.ms=Math.round(performance.now()-T0);o.errs=window.ERRS;
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);
})();
