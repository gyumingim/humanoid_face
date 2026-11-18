import sys,os,pickle
T='C:/Users/a3162/Desktop/humanoid_face/tools/'
sys.path.insert(0,T); __file__=T+'build_v3.py'
src=open(T+'build_v3.py',encoding='utf-8').read()
src=src[:src.index('# ======================= servo actions')]
exec(compile(src,'b3','exec'))
keep=dict(BASE=BASE,BS=BS,NRM=NRM,tri=tri,wJ=wJ,W=W,Wn=Wn,anchor_idx=anchor_idx,ANCH=[a for a,_ in ANCH],p_c=p_c,PHI_DIR=PHI_DIR,ang_c=ang_c,p_ict=p_ict,ang_ict=ang_ict,
  EYE=EYE,LM=LM,PL=[{k:v for k,v in P_.items() if k!='d'} for P_ in PL],SEAL=SEAL,B0=B0,F=F,low=low,NB=NB)
pickle.dump(keep,open(os.path.dirname(os.path.abspath(sys.argv[0]))+'/state3.pkl','wb'))
print('ok')
