// ---- torso v2 skin port (rest pose) : torso (x right,y up,z fwd) ; leg world (X fwd, Y up(+840), Z lateral) -> torso = (Z+85, Y-840, X)
const sq=v=>v*v,g1=(x,c,s)=>Math.exp(-sq((x-c)/s)),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const sst=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const BK=[[-97,30,24,30,-6,2.0],[-85,100,56,78,-8,2.1],[-60,160,74,108,-10,2.3],[-25,180,82,116,-12,2.4],[15,176,84,108,-10,2.4],[60,164,84,96,-7,2.35],[100,148,85,85,-4,2.3],[140,140,86,84,-2,2.25],[180,134,86,81,0,2.2],[220,134,87,79,0,2.2],[260,136,88,80,0,2.25],[300,142,91,84,0,2.3]];
function spl(keys,col,x){const n=keys.length;if(x<=keys[0][0])return keys[0][col];if(x>=keys[n-1][0])return keys[n-1][col];let i=0;while(keys[i+1][0]<x)i++;
  const x0=keys[i][0],x1=keys[i+1][0],h=x1-x0,t=(x-x0)/h,v0=keys[i][col],v1=keys[i+1][col];
  const m=j=>{if(j<=0)return (keys[1][col]-keys[0][col])/(keys[1][0]-keys[0][0]);if(j>=n-1)return (keys[n-1][col]-keys[n-2][col])/(keys[n-1][0]-keys[n-2][0]);return (keys[j+1][col]-keys[j-1][col])/(keys[j+1][0]-keys[j-1][0]);};
  const m0=m(i)*h,m1=m(i+1)*h,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*v0+(t3-2*t2+t)*m0+(-2*t3+3*t2)*v1+(t3-t2)*m1;}
function tRad(y,th){const e={W:spl(BK,1,y),F:spl(BK,2,y),B:spl(BK,3,y),n:spl(BK,5,y)};const s=Math.abs(Math.sin(th)),c=Math.cos(th);const D=c>=0?e.F:e.B;
  let r=1/Math.pow(Math.pow(s/e.W,e.n)+Math.pow(Math.abs(c)/D,e.n),1/e.n);const tw=wrapA(th),at=Math.abs(tw),db=Math.PI-at;let d=0;
  d-=(5.5*g1(y,205,65))*Math.exp(-sq(db/0.10));if(y<75)d+=17*Math.exp(-sq((db-0.55)/0.48)-sq((y+20)/46))*(1-sst(45,75,y));
  d+=3*Math.exp(-sq(tw/0.9)-sq((y-95)/28));d+=2.2*Math.exp(-sq((at-0.55)/0.30)-sq((y-62)/14));d-=2.0*Math.exp(-sq((at-1.45)/0.35)-sq((y-115)/30));return r+d;}
function tGap(x,y,z){if(y<-95||y>300)return -99;const zc=spl(BK,4,y);const dx=x,dz=z-zc;return tRad(y,Math.atan2(dx,dz))-Math.hypot(dx,dz);}   // + inside (radial mm)
const tGapLeg=(p)=>tGap(Math.abs(p.z+85),p.y-840,p.x);
const legIn=(p)=>-sdSkin(p.x,p.y,p.z);
