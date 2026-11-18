import sys; sys.path.insert(0,sys.argv[1]); from ld import *
byid={a['id']:a for a in ACT}
def tip(a,c,th):
    S=a['srv']; sh=np.array(S['shaft']); u0=np.array(S['u0']) if S.get('u0') else np.array(S['R'])[:,0]
    off=(np.array(c['tip0'])-sh)@u0 if c.get('tip0') else a['horn']*c['sign']
    return sh+hornu(a,th)*off
def pull(a,c,th): return np.linalg.norm(tip(a,c,th)-np.array(c['S']))-c['L0']
print('servo: cable pulls at +deg and -deg (mm); co-contraction = antagonist also >0.5 mm; need vs can')
for a in ACT:
    if a['kind']=='jaw' or not a.get('srv'): continue
    th=np.deg2rad(a['deg']); row=[]
    for ci in a['cables']:
        c=CAB[ci]
        if not c['ok']: continue
        p,pm=pull(a,c,th),pull(a,c,-th)
        own=p if c['sign']>0 else pm; anti=pm if c['sign']>0 else p
        # slack needed on antagonist: negative pull = slack
        row.append(f"{'+' if c['sign']>0 else '-'}{c.get('eye','')}: own {own:5.1f} need {c['need']:5.1f} {'SHORT' if own<c['need']-0.05 else ''} anti {anti:5.1f}{' CO-PULL' if anti>0.5 else ''}")
    print(f"{a['id']:10s} horn {a['horn']:2d} | "+' | '.join(row))
# force at horn tip: MG90S stall 1.8 kgcm @4.8V -> N
for h in (8,10,12,14,16,20): print('horn',h,'mm stall force',round(1.8*0.0980665/(h/1000),1),'N ; 30% usable',round(0.3*1.8*0.0980665/(h/1000),1))
# jaw-follow slack list in surprise
M=json.load(open(ROOT+'build/meas_v3.json',encoding='utf-8'))
print('surprise js',M['presets']['surprise']['DYN']['js']); print('surprise skinOut',M['presets']['surprise']['DYN']['skinOut'],'wire2',M['presets']['surprise']['DYN']['wire2'])
print('neutral skinOut',M['presets']['neutral']['DYN']['skinOut'],'wire2',M['presets']['neutral']['DYN']['wire2'])
print('smile skinOut',M['presets']['smile']['DYN']['skinOut'])
