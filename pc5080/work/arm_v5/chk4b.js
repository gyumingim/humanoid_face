(function(){
const o={};try{window.__save=Object.assign({},S);const lim=Object.fromEntries(SL.map(([k,,a,b])=>[k,[a,b]]));const R=rnd(4711);const HK=['index','middle','ring','little','tA','tB','tflex'];const cnt={};let fz=0,fzb=0;
for(let i=0;i<400;i++){const p={};HK.forEach(k=>p[k]=lerp(lim[k][0],lim[k][1],R()));Object.assign(S,window.__save,p);setJoints();scene.updateMatrixWorld(true);const r=rigidPairs(30);r.list.forEach(q=>{const n=q.n.replace(/[0-9.+-]/g,'');cnt[n]=(cnt[n]||0)+1;});}
o.top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,14);
for(let i=0;i<200;i++){const p={tA:0,tB:0,tflex:0};['index','middle','ring','little'].forEach(k=>p[k]=lerp(0,95,R()));Object.assign(S,window.__save,p);setJoints();scene.updateMatrixWorld(true);if(rigidPairs(5).count)fzb++;fz++;}
o.thumb0=[fzb,fz];
// bodies of named items
o.bodies=COL.items.filter(it=>/십자|드럼|브래킷|중수판/.test(it.name)).map(it=>it.name+':'+it.body).slice(0,10);
}catch(e){o.err=e.message;}
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);
})();
