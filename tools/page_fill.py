import fitz, sys, numpy as np
d=fitz.open(sys.argv[1]); res=[]
for i,p in enumerate(d):
    pix=p.get_pixmap(dpi=30,colorspace=fitz.csGRAY); a=np.frombuffer(pix.samples,dtype=np.uint8).reshape(pix.height,pix.width)
    H=pix.height; foot=int(H*(1-14/297))   # 아래 여백(쪽번호) 제외
    rows=np.where((a[:foot]<235).any(1))[0]
    low=rows[-1] if len(rows) else 0
    top=int(H*14/297)
    res.append((i+1,(low-top)/(foot-top)))
bad=[(n,round(f,2)) for n,f in res if f<0.6]
print('pages',len(d),'under 60%:',len(bad));print(bad)
print('mean fill',round(sum(f for _,f in res)/len(res),3))
