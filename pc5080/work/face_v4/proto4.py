import sys; sys.argv=['x']; HERE=sys.path[0]
src=open(HERE+'/proto2.py',encoding='utf-8').read().split("if __name__=='__main__':")[0]
src=src.replace("kb=np.where(np.isfinite(d),k0/np.maximum(d,1.5)**p,kfree)","kb=np.where(np.isfinite(d),k0/np.maximum(d,1.5)**p,kfree); kb[onM]*=KM")
exec(src)
pidx={P_['k']:i for i,P_ in enumerate(PL)}
def core(P_): return np.where(W[pidx[P_['k']]]>0.25)[0]
for KM,prm,lx in [(1,(1,5,0.05,2,0.0005),12),(20,(1,5,0.05,2,0.0005),12),(100,(1,5,0.05,2,0.0005),12),(20,(1,30,0.05,2,0.0005),12),(20,(1,5,0.05,2,0.0005),30),(20,(1,30,0.02,2,0.00002),12),(20,(0.3,30,0.05,2,0.0002),12)]:
    out=[];allE=[]
    for k,pre in PRE.items():
        e,rms,u,tg=solve2(prm,pre,lx); allE.append(e); out.append(f'{k}: {e.mean():.2f}/{e.max():.1f}(LM{int(e.argmax())})')
    print(KM,prm,lx,'avg %.2f'%np.mean([e.mean() for e in allE]),' | '.join(out),flush=True)
