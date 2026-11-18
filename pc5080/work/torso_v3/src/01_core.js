const D2R=Math.PI/180, R2D=180/Math.PI, G=9.81;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const sq=v=>v*v;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const g1=(x,c,s)=>Math.exp(-sq((x-c)/s));
const f0=v=>v.toFixed(0), f1=v=>v.toFixed(1), f2=v=>v.toFixed(2);

// ================= renderer / scene =================
const canvas=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=0.78;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.localClippingEnabled=true;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(30,1,5,12000);
const controls=new THREE.OrbitControls(camera,canvas);
controls.enableDamping=true;
if(THREE.RoomEnvironment){const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new THREE.RoomEnvironment(),0.04).texture;}
function cssVar(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
scene.add(new THREE.HemisphereLight(0xf4f6ff,0x3a3530,0.25));
const key=new THREE.DirectionalLight(0xfff1e0,1.15);
key.castShadow=true;key.shadow.mapSize.set(2048,2048);
Object.assign(key.shadow.camera,{left:-700,right:700,top:700,bottom:-700,near:100,far:5000});
key.shadow.bias=-0.0004;key.shadow.normalBias=0.8;
scene.add(key);scene.add(key.target);
const fill=new THREE.DirectionalLight(0xdde8ff,0.45);fill.position.set(-900,300,900);scene.add(fill);
const rim=new THREE.DirectionalLight(0xffffff,0.6);rim.position.set(-600,800,-1200);scene.add(rim);
const floorMat=new THREE.MeshStandardMaterial({color:0x959ea8,roughness:0.95});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(8000,8000),floorMat);
floor.rotation.x=-Math.PI/2;floor.position.y=-840;floor.receiveShadow=true;scene.add(floor);
function applyTheme(){scene.background=new THREE.Color(cssVar('--scene'));floorMat.color.set(cssVar('--floor'));}

// ================= materials =================
const M={
  pla:new THREE.MeshPhysicalMaterial({color:0xe9e4d8,roughness:0.5,clearcoat:0.15,clearcoatRoughness:0.6}),
  bone:new THREE.MeshPhysicalMaterial({color:0xeee6d2,roughness:0.55,clearcoat:0.1,side:THREE.DoubleSide}),
  tpu:new THREE.MeshPhysicalMaterial({color:0x9fc7d8,roughness:0.5}),
  plaGrey:new THREE.MeshPhysicalMaterial({color:0x8d939b,roughness:0.55,clearcoat:0.1}),
  alu:new THREE.MeshStandardMaterial({color:0xb9c0c8,metalness:0.9,roughness:0.35}),
  steel:new THREE.MeshStandardMaterial({color:0x9aa3ad,metalness:1,roughness:0.3}),
  dark:new THREE.MeshStandardMaterial({color:0x2c2f34,metalness:0.55,roughness:0.4}),
  battery:new THREE.MeshPhysicalMaterial({color:0x2f7d4f,roughness:0.45,clearcoat:0.3}),
  pcb:new THREE.MeshPhysicalMaterial({color:0x1f5f3a,roughness:0.5}),
  comp:new THREE.MeshPhysicalMaterial({color:0x2a3e6a,roughness:0.4,clearcoat:0.3}),
  servo:new THREE.MeshPhysicalMaterial({color:0x1e2023,roughness:0.45,clearcoat:0.3}),
  linA:new THREE.MeshPhysicalMaterial({color:0x3a6fb8,roughness:0.35,clearcoat:0.4}),
  wire:new THREE.MeshStandardMaterial({color:0xe0a020,roughness:0.6}),
  wire2:new THREE.MeshStandardMaterial({color:0xd04a8a,roughness:0.6}),
  wire3:new THREE.MeshStandardMaterial({color:0x7a52c8,roughness:0.6}),
  airIn:new THREE.MeshPhysicalMaterial({color:0x4aa3ff,roughness:0.4,transparent:true,opacity:0.6,depthWrite:false}),
  airOut:new THREE.MeshPhysicalMaterial({color:0xff6a3d,roughness:0.4,transparent:true,opacity:0.6,depthWrite:false}),
  cable:new THREE.MeshStandardMaterial({color:0x222222,roughness:0.7}),
  ghost:new THREE.MeshPhysicalMaterial({color:0x7d8794,roughness:0.6,transparent:true,opacity:0.35,depthWrite:false}),
  cg:new THREE.MeshBasicMaterial({color:0xff2d55,depthTest:false}),
  cg2:new THREE.MeshBasicMaterial({color:0xffb800,depthTest:false}),
  skin:new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:0.6,clearcoat:0,envMapIntensity:0.35}),
  skin2:new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:0.6,clearcoat:0,envMapIntensity:0.35,side:THREE.DoubleSide}),
  cut:new THREE.MeshPhysicalMaterial({color:0xb86a5a,roughness:0.7,side:THREE.DoubleSide}),
  res:new THREE.MeshPhysicalMaterial({color:0xff9f1c,roughness:0.6,transparent:true,opacity:0.22,depthWrite:false,side:THREE.DoubleSide}),
  resEdge:new THREE.LineBasicMaterial({color:0xd07a00}),
  brake:new THREE.MeshPhysicalMaterial({color:0xb8322a,roughness:0.45,clearcoat:0.3}),
  ref:new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:0.62,envMapIntensity:0.35}),
  foam:new THREE.MeshPhysicalMaterial({color:0xd9d3a0,roughness:0.9,transparent:true,opacity:0.5,depthWrite:false}),
};
const SKINMATS=[M.skin,M.skin2,M.cut,M.ref];
const ALLMATS=Object.values(M);
const SKIN_RGB=new THREE.Color(0xd29a7e).convertSRGBToLinear();
const SUIT_RGB=new THREE.Color(0x4b525c).convertSRGBToLinear();
const CUT_RGB=new THREE.Color(0xb86a5a).convertSRGBToLinear();

