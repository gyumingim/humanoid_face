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
// thumb CMC re-search for pad contact (index/middle ≤3, ring ≤5, little ≤8 mm, facing ≤ −0.5), capsule model (same as page pinchEval)
const o={};const T0=performance.now();
try{window.__save=Object.assign({},S);
 const KEYS=['index','middle','ring','little'],TGT={index:3,middle:3,ring:5,little:8};
 const OTH={index:{middle:12,ring:15,little:18},middle:{index:5,ring:15,little:18},ring:{index:5,middle:8,little:25},little:{index:5,middle:8,ring:15}};
 const setOthers=k=>{Object.assign(S,OTH[k]);KEYS.forEach(q=>{if(q!==k)setFinger(FG[q],S[q]*D2R);});};
 function setP(p){Object.assign(THUMB,{C:p.C.slice(),Lmc:p.Lmc,aA:{az:p.aAz,el:p.aEl},bAng:p.bAng,d0:{az:p.dAz,el:p.dEl},roll:p.roll});
   TH.root.position.set(...THUMB.C);const ax=thumbAxes();TH.ax=ax;const X=ax.d0.clone();let tt=V(0,-0.4,-1).normalize();tt.addScaledVector(X,-tt.dot(X)).normalize();
   const Y=tt.clone().negate(),Z=new THREE.Vector3().crossVectors(X,Y);TH.mc.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z).multiply(new THREE.Matrix4().makeRotationX(THUMB.roll*D2R)));
   TH.mcpG.position.set(THUMB.Lmc,0,0);TH.ip.position.set(THUMB.L[0],0,0);TH.c=fbInit(THUMB.L[0],THUMB.fb.a,THUMB.fb.b);}
 const cur=()=>({C:THUMB.C.slice(),Lmc:THUMB.Lmc,aAz:THUMB.aA.az,aEl:THUMB.aA.el,bAng:THUMB.bAng,dAz:THUMB.d0.az,dEl:THUMB.d0.el,roll:THUMB.roll});
 const lim=[[10,95],[0,80],[-20,50],[0,65]];
 function solveK(k,starts,its){let best=null;starts.forEach(s0=>{let b=pinchEval(k,...s0);for(let it=0;it<its;it++){const st=8/(it+1);let imp=true,g=0;while(imp&&g++<10){imp=false;for(let d=0;d<4;d++)for(const sg of[-1,1]){const x=b.x.slice();x[d]=clamp(x[d]+sg*st,lim[d][0],lim[d][1]);const r=pinchEval(k,...x);if(r.c<b.c-1e-4){b=r;imp=true;}}}}if(!best||b.c<best.c)best=b;});return best;}
 let seed=99;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const ST=[[50,40,10,20],[70,60,20,30],[40,70,0,40],[85,75,30,30],[60,30,30,50],[30,48,-7,0],[40,57,18,1],[33,54,-13,0]];
 function score(p,starts,its){setP(p);let sc=0;const det={};KEYS.forEach(k=>{setOthers(k);const b=solveK(k,starts,its);det[k]=[+b.d.toFixed(2),+b.dot.toFixed(2)];sc+=Math.max(0,b.d-TGT[k])*(k==='index'||k==='middle'?2:1)+3*Math.max(0,b.dot+0.5)+(b.c-b.d-3*Math.max(0,b.dot+0.5));});return {sc,det};}
 const p0=cur();const PB={C:[46.05,0.04,26.18],Lmc:45.06,aAz:-14.34,aEl:-9.38,bAng:65.6,dAz:10.42,dEl:-28.36,roll:107.6};let best={p:p0,...score(p0,ST,5)};o.start={sc:+best.sc.toFixed(2),det:best.det};{const r=score(PB,ST,5);o.pb={sc:+r.sc.toFixed(2),det:r.det};if(r.sc<best.sc)best={p:PB,...r};}
 const sig={C:4,Lmc:3,ang:8};const budget=+(new URLSearchParams(location.hash.slice(1)).get('tb')||150)*1000;let n=0;
 while(performance.now()-T0<budget){n++;const f=n<60?1:0.5;const q=JSON.parse(JSON.stringify(best.p));q.C=q.C.map(v=>v+(R()-0.5)*2*sig.C*f);q.Lmc=clamp(q.Lmc+(R()-0.5)*2*sig.Lmc*f,34,46);
   ['aAz','aEl','bAng','dAz','dEl','roll'].forEach(k=>{if(R()<0.6)q[k]+=(R()-0.5)*2*sig.ang*f;});const r=score(q,ST,5);if(r.sc<best.sc)best={p:q,...r};}
 o.n=n;o.best={sc:+best.sc.toFixed(2),det:best.det,p:best.p};
 // stability: 3 different start sets with the full page solver settings
 setP(best.p);const mk=()=>Array.from({length:16},()=>lim.map(([a,b])=>lerp(a,b,R())));const sets=[ST.concat(mk().slice(0,8)),mk(),mk()];
 o.stab=sets.map(s=>Object.fromEntries(KEYS.map(k=>{setOthers(k);const b=solveK(k,s,7);return [k,[+b.d.toFixed(2),+b.dot.toFixed(2),b.x.map(v=>+v.toFixed(1))]];})));
 setP(p0);
}catch(e){o.err=e.message+' '+e.stack;}
o.ms=Math.round(performance.now()-T0);o.errs=window.ERRS;
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);
})();
