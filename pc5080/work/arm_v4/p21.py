def ed(p,reps):
    s=open(p,encoding='utf8').read()
    for a,b in reps:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('src/03_hand.js',[("ax.B.clone().multiplyScalar(5),'y',32,undefined,'엄지 드럼 B','part');","ax.B.clone().multiplyScalar(-5),'y',32,undefined,'엄지 드럼 B','part');")])
ed('src/06_cables.js',[("ax.B.clone().multiplyScalar(5);","ax.B.clone().multiplyScalar(-5);"),
 ("const pre=[[W2(hand,26,0.3,10),'eye'],[W2(hand,32,-9,21.5),'eye'],[C,'eye'],","const pre=[[W2(hand,26,0.3,10),'eye'],[W2(hand,33,-8,16),'eye'],[C,'eye'],")])
ed('src/07_check.js',[("    let s=sdFore(p);for(const cv of C){if(s<-6)break;s=Math.min(s,sdCover(cv,p));}","    let s=Math.min(sdFore(p),sdThumbA(p));for(const f of FINGERS){if(s<-6)break;s=Math.min(s,sdFingerKey(p,f.key));}for(const cv of C){if(s<-6)break;s=Math.min(s,sdCover(cv,p));}")])
