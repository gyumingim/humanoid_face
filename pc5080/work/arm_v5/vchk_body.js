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
