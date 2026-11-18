(function(){const o={errs:window.ERRS};try{const p=hand.localToWorld(V(39.5,-3.1,3.9));o.palm=sdPalm(p);o.fore=sdFore(p);o.th=sdThumbA(p);o.f=FINGERS.map(f=>sdFingerKey(p,f.key));o.palm2=sdPalm(hand.localToWorld(V(40,0,0)));o.N=Array.from(PALM_REST.N.slice(0,9));o.n=PALM_REST.P.length;
}catch(e){o.err=e.message+' '+e.stack;}
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);})();
