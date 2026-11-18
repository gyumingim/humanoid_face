import numpy as np, itertools
exec(open('lin5.py').read().split('res=[]')[0])
for A,B in [((50,180,35),(38,300,64)),((50,170,35),(38,300,64)),((46,170,38),(38,300,66)),((50,160,35),(38,300,64)),((44,160,40),(38,310,66)),((50,180,40),(38,310,66))]:
    A=np.array(A,float);B=np.array(B,float);Ls=[];am=1e9;asd=1e9
    for f in np.arange(-25,50.1,5):
        for s in np.linspace(-lim(f),lim(f),7):
            l=L(A,B,f,s);Ls.append(l);h=0.5
            am=min(am,abs(L(A,B,f+h,s)-L(A,B,f-h,s))/np.radians(2*h));asd=min(asd,abs(L(A,B,f,s+h)-L(A,B,f,s-h))/np.radians(2*h))
    print(A,B,round(am,1),round(asd,1),round(min(Ls)),round(max(Ls)))
