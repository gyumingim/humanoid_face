import sys; sys.argv=['x']; HERE=sys.path[0]
src=open(HERE+'/proto2.py',encoding='utf-8').read().split("if __name__=='__main__':")[0]
exec(src)
pidx={P_['k']:i for i,P_ in enumerate(PL)}
def core(P_,thr=None):
    if thr is None: return P_['vs'][:P_['ncore']]
    return np.where(W[pidx[P_['k']]]>thr)[0]
import builtins
for thr in (None,0.5,0.25):
    for prm in [(1,5,0.05,2,0.0005),(1,5,0.02,2,0.0001)]:
        globals()['core']=(lambda P_,t=thr: core.__wrapped__(P_,t)) if False else (lambda P_,t=thr: (P_['vs'][:P_['ncore']] if t is None else np.where(W[pidx[P_['k']]]>t)[0]))
        out=[]; E=[]
        for k,pre in PRE.items():
            e,rms,u,tg=solve2(prm,pre); E.append(e); out.append(f'{k}: {e.mean():.2f}/{e.max():.1f}(LM{int(e.argmax())})')
        print(thr,prm,' | '.join(out),flush=True)
        if thr==0.25 and prm[3]==2 and prm[2]==0.05:
            e=E[0]; o=np.argsort(-e)[:12]; print('  smile worst',[(int(i),round(float(e[i]),1)) for i in o])
