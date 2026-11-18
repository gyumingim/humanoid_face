const fs=require('fs'),vm=require('vm');const S=process.argv[2];
function el(){return new Proxy({style:{},get children(){return this._c||(this._c=[el(),el(),el()])},classList:{add(){},remove(){}},appendChild(){},insertBefore(){},addEventListener(){},querySelectorAll(){return[]},clientWidth:800,clientHeight:600,getContext(){return null}},{get(t,k){return k in t?t[k]:undefined},set(t,k,v){t[k]=v;return true}})}
const ctx={console,Math,performance:{now:()=>Date.now()},window:{devicePixelRatio:1,addEventListener(){}},document:{getElementById:()=>el(),createElement:()=>el(),activeElement:null,createElementNS:()=>el()},requestAnimationFrame:()=>{} ,self:{}};
ctx.self=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(S+'/dl3/three.min.js','utf8'),ctx);
vm.runInContext('THREE.WebGLRenderer=function(){this.domElement={style:{},addEventListener(){},removeEventListener(){},ownerDocument:document,getRootNode(){return document}};this.setPixelRatio=()=>{};this.setSize=()=>{};this.render=()=>{}};THREE.OrbitControls=function(c){this.target=new THREE.Vector3();this.update=()=>{};};',ctx);
let src=fs.readFileSync(S+'/draft3d_inline.js','utf8');
src=src.replace('requestAnimationFrame(frame);\n})();','globalThis.__t={ACT,apply,PLATES,sp,NV,PRE,setTargets,frame};\n})();');
vm.runInContext(src,ctx);const T=ctx.__t;
console.log('servos',T.ACT.length,'verts',T.NV);
T.ACT.forEach(a=>a.v=0);T.apply();const b=Float32Array.from(T.sp.array);
for(const n of Object.keys(T.PRE)){T.ACT.forEach(a=>a.v=T.PRE[n][a.id]||0);T.apply();let m=0,nan=0;for(let i=0;i<b.length;i++){const d=Math.abs(T.sp.array[i]-b[i]);if(isNaN(T.sp.array[i]))nan++;m=Math.max(m,d)}console.log(n,'maxSkinDisp',m.toFixed(1),'nan',nan)}
let ys=[],zs=[];for(let i=0;i<b.length;i+=3){ys.push(b[i+1]);zs.push(b[i+2])}console.log('y',Math.min(...ys).toFixed(0),Math.max(...ys).toFixed(0),'z',Math.min(...zs).toFixed(0),Math.max(...zs).toFixed(0));
