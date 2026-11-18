(function(){const o={errs:window.ERRS};try{o.self=window.SELFTEST;const c=CHK;o.rig=c.rig&&{count:c.rig.count,list:c.rig.list.slice(0,25).map(p=>p.n+' '+p.d.toFixed(2))};
o.con=c.con&&{fails:c.con.fails,tot:c.con.tot,failN:Object.entries(c.con.failN).sort((a,b)=>b[1]-a[1]).slice(0,30).map(([n,s])=>n+' '+s.toFixed(1)),torso:c.con.torsoN};o.ss=c.ss;o.cab=c.cab;
o.col={items:COL.items.length,flex:COL.flex,shell:COL.shell,none:COL.none,noneN:COL.noneN.slice(0,10),total:COL.total};
o.tip=TIPR&&TIPR.map(r=>[r.n,r.T.toFixed(0),r.eff.toFixed(2),r.f0.toFixed(1),r.f90?r.f90.toFixed(1):'-',r.w0.toFixed(1),r.c0.toFixed(1)]);o.fist=TIPR&&TIPR.fist;
o.cabr=CABR&&{rows:CABR.rows.map(r=>[r.n,r.dL.toFixed(2),r.res.toFixed(3),r.drift.toFixed(2),r.fit,r.bend.toFixed(0)]),clear:CABR.clear,clearN:CABR.clearN,hit:CABR.hit,hitN:CABR.hitN.slice(0,10),out:CABR.out,outN:CABR.outN,th:CABR.th};
o.wr=WRR;o.bom=BOMR&&BOMR.g;o.shape=SHR&&{maxC:SHR.maxC,maxAt:SHR.maxAt,wristC:SHR.wristC,mono:SHR.mono,step:SHR.step};o.str=STR&&STR.map(r=>[r[0],r[2].toFixed(1),r[4].toFixed?r[4].toFixed(0):r[4]]);o.wl=WL;
o.dsign=DSIGN;o.wst=WST&&{P:[WST.P.xc,WST.P.slack],Q:[WST.Q.xc,WST.Q.slack]};
o.aud=AUD;}catch(e){o.err=e.message+' '+e.stack;}
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);})();
