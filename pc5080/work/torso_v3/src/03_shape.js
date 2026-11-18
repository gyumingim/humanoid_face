
// ================= body shape (가정: 165 cm 성인 여성; 허리둘레 ~700, 엉덩이둘레 ~935 로 v1 보다 키움) =================
// [y, half-width W, front depth F, back depth B, centre z, superellipse n]
const BK=[
 [-97, 30, 24, 30,-6,2.0],[-85,100, 56, 78,-8,2.1],[-60,160, 74,108,-10,2.3],[-25,180, 82,116,-12,2.4],[ 15,176, 84,108,-10,2.4],
 [ 60,164, 84, 96,-7,2.35],[100,148, 85, 85,-4,2.3],[140,140, 86, 84,-2,2.25],[180,134, 86, 81, 0,2.2],[220,134, 87, 79, 0,2.2],
 [260,136, 88, 80, 0,2.25],[300,142, 91, 84, 0,2.3],[340,147, 94, 89, 0,2.3],[380,150, 95, 91, 0,2.3],[420,151, 93, 92, 0,2.3],
 [455,152, 89, 89,-3,2.3],[485,152, 84, 84,-7,2.3],[505,143, 70, 77,-10,2.2],[522,112, 54, 63,-12,2.0],[540,82, 51, 57,-14,2.0],
 [556,62, 51, 54,-14,2.0],[575,54, 51, 52,-11,2.0],[607,53, 50, 50,-6,2.0]];
function sect(y){return {W:spl(BK,1,y),F:spl(BK,2,y),B:spl(BK,3,y),zc:spl(BK,4,y),n:spl(BK,5,y)};}
function rSE(e,th){const s=Math.abs(Math.sin(th)),c=Math.cos(th);const D=c>=0?e.F:e.B;return 1/Math.pow(Math.pow(s/e.W,e.n)+Math.pow(Math.abs(c)/D,e.n),1/e.n);}
// shoulder (deltoid) lobe: part of the one-piece torso skin (no stuck-on cap). centre x ±163, z −4, radius rd(y). 가정
const LOBE={x:157,z:-2,on:true,tuck:3}; // v3: deltoid skin belongs to the arm module; the torso skin runs 3 mm under it
const NECK={seam:573,tuck:3};           // v3: torso skin runs 3 mm under the head-module neck skin above y 573
function rdLobe(y){if(LOBE.on===false||y<=412||y>=522)return 0;if(y>486)return Math.sqrt(Math.max(0,36*36-sq(y-486)));return spl([[412,0],[422,30],[434,42],[466,42],[486,36]],1,y);} // 위쪽은 둥근 돔 (반지름 36)
function rLobe(y,th,zc){const rd=rdLobe(y);if(rd<=0)return 0;const s=Math.sin(th);const cx=(s>=0?1:-1)*LOBE.x,cz=LOBE.z-zc;
  const dx=Math.sin(th),dz=Math.cos(th);const b=dx*cx+dz*cz,c2=cx*cx+cz*cz-rd*rd,disc=b*b-c2;return disc>0?b+Math.sqrt(disc):0;}
function smax(a,b,k){if(b<=0)return a;return 0.5*(a+b+Math.sqrt((a-b)*(a-b)+k*k));}
function rBase(e,th,y){const a=rSE(e,th);if(y===undefined)return a;const l=rLobe(y,th,e.zc);return l>0?smax(a,l-LOBE.tuck,22):a;}
function rBaseArm(e,th,y){const a=rSE(e,th);const l=rLobe(y,th,e.zc);return l>0?smax(a,l,22):a;} // arm-owned outer deltoid surface (reference)
function rBump(y,th,noTuck){ // radial skin features (mm). th: 0 front, +pi/2 = +x (model right)
  const tw=wrapA(th),at=Math.abs(tw),db=Math.PI-at;
  let d=0;
  if(!noTuck&&y>NECK.seam-6)d-=NECK.tuck*sstep(NECK.seam-3,NECK.seam+3,y);                 // neck tuck under the head skin
  if(y<-40)d-=3.5*Math.exp(-sq((db-0.62)/0.42)-sq((y+74)/5));                              // gluteal fold (leg seam hides here)
  if(y<0&&y>-96){const ag=lerp(0.95,0.32,clamp((-6-y)/84,0,1));d-=2.2*Math.exp(-sq((at-ag)/0.07))*sstep(-96,-80,y)*(1-sstep(-12,-2,y));} // groin crease
  d-=(5.5*g1(y,205,65)+3.6*g1(y,395,75))*Math.exp(-sq(db/0.10));            // spine groove
  d+=4.5*Math.exp(-sq((db-0.62)/0.26)-sq((y-418)/48));                       // shoulder blades
  d+=2.0*Math.exp(-sq((db-0.40)/0.10)-sq((y-420)/55));                       // medial border
  if(y<75)d+=17*Math.exp(-sq((db-0.55)/0.48)-sq((y+20)/46))*(1-sstep(45,75,y)); // buttocks
  d-=5*Math.exp(-sq(tw/0.05)-sq((y-150)/5.5));                               // navel
  d-=1.2*Math.exp(-sq(tw/0.05))*g1(y,250,55);                                // linea alba
  d+=3*Math.exp(-sq(tw/0.9)-sq((y-95)/28));                                  // lower abdomen
  d+=2.2*Math.exp(-sq((at-0.55)/0.30)-sq((y-62)/14));                        // iliac crest hint (front-side)
  d-=1.8*Math.exp(-sq((at-0.62)/0.32)-sq((y-292)/12));                       // lower rib margin
  d-=8*Math.exp(-sq(tw/0.17)-sq((y-523)/9));                                 // suprasternal notch
  if(at>0.1&&at<1.35){const yc=507+6*(at-0.12);const w=sstep(0.1,0.3,at)*(1-sstep(0.85,1.15,at));
    d+=2.6*w*Math.exp(-sq((y-yc)/7)); d-=1.6*w*Math.exp(-sq((y-(yc-17))/8));} // collarbone ridge + hollow
  d+=3.2*Math.exp(-sq((at-0.62)/0.30)-sq((y-548)/22))*(1-0.6*Math.max(0,Math.cos(th)));  // trapezius slope
  d-=2.0*Math.exp(-sq((at-1.45)/0.35)-sq((y-115)/30));                       // waist side
  return d;
}
function bustDz(x,y){let d=0;for(const s of[1,-1]){const sy=y<372?36:44;d+=30*Math.exp(-sq((x-s*86)/50)-sq((y-372)/sy));}return d;}
// spine centre-line z (lordosis / kyphosis stronger than v1)
const ZS=[[-20,-78],[40,-72],[100,-48],[150,-27],[190,-18],[240,-26],[290,-38],[350,-45],[410,-47],[470,-44],[530,-35],[565,-27],[610,-18]];
function zs(y){return spl(ZS,1,y);}
function zsd(y){return (zs(y+1)-zs(y-1))/2;}
const c0=y=>V(0,y,zs(y));
function rFull(y,th){const e=sect(y);return rBase(e,th,y)+rBump(y,th);}
function skinPt(y,th,inset){const e=sect(y);const r=rBase(e,th,y)+rBump(y,th)-inset;return V(r*Math.sin(th),y,e.zc+r*Math.cos(th));}
function wallPt(y,th,inset){const e=sect(y);const r=rBase(e,th)-inset;return V(r*Math.sin(th),y,e.zc+r*Math.cos(th));}
