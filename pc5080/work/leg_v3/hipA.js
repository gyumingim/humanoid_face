const {tGap}=require('./tp.js');
// min torso-skin gap over a cylinder about x axis (radius r, x0..x1) rotated: static
function cylMin(r,x0,x1,cy=0,cz=0){let m=1e9,at=null;for(let x=x0;x<=x1;x+=2)for(let a=0;a<360;a+=3){const y=cy+r*Math.cos(a*Math.PI/180),z=cz+r*Math.sin(a*Math.PI/180);const g=tGap(x,y,z);if(g<m){m=g;at=[x,+y.toFixed(0),+z.toFixed(0)];}}return [+m.toFixed(1),at];}
console.log('AK80 Ø98 x8..70',cylMin(49,8,70));
console.log('reserve r52 x5..73',cylMin(52,5,73));
console.log('sweep r49 x70..142',cylMin(49,70,142));
// flange disk Ø80 center (54,57,0) y 53..61
let m=1e9;for(let a=0;a<360;a+=5)for(const y of [53,61]){const x=54+40*Math.cos(a*Math.PI/180),z=40*Math.sin(a*Math.PI/180);m=Math.min(m,tGap(x,y,z));}console.log('flange',m.toFixed(1));
// back plate
m=1e9;for(const x of[2,8])for(let y=-45;y<=61;y+=4)for(const z of[-42,42])m=Math.min(m,tGap(x,y,z));console.log('backplate',m.toFixed(1));
// torso bottom profile at x=85: lowest y inside (z=0), and at x=130,170
for(const x of [20,60,85,110,130,150,170]){let lo=null;for(let y=-97;y<=20;y+=1){if(tGap(x,y,0)>0){lo=y;break;}}console.log('x',x,'torso skin bottom y',lo);}
