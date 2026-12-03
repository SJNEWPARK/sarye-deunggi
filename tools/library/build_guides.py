import fitz, re, json, io
from PIL import Image
import os as _os; ROOT=_os.path.abspath(_os.path.join(_os.path.dirname(__file__),'..','..'))
SRC=ROOT+'/forms_in/'; OUT=ROOT+'/'
FORMS=[('officer','72-2','주식회사 변경 등기(이사·감사 등 변경)',2),('rep','72-1','주식회사 변경 등기(대표이사 변경)',2),('repaddr','70','주식회사 변경 등기(대표이사 주소 변경)',2),
('hq_out','66-2','주식회사 본점이전 등기(다른 관할로 이전)',2),('branch_set','67','주식회사 지점설치 등기',2),('branch_mv','68','주식회사 지점이전 등기',2),('branch_rm','69','주식회사 지점폐지 등기',2),
('rights','74-1','주식회사 변경 등기(금전출자에 의한 신주발행)',2),('found','65-1','주식회사 설립 등기(발기설립)',3),('name','71','주식회사 변경 등기(상호·목적·공고방법 변경)',2),
('dissolve','85','주식회사 해산 등기',2),('liqr','86','주식회사 청산인취임 등기',2),('liqend','88','주식회사 청산종결 등기',2)]
from guide_parse import parse_guide
out=[]
for key,no,title,npg in FORMS:
    d=fitz.open(SRC+key+'.pdf')
    gi,secs=parse_guide(d)
    imgs=[]
    for i in range(npg):
        pix=d[i].get_pixmap(dpi=85); im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
        fn=f'blank_{key}_{i+1}.jpg'; im.save(OUT+'blank/'+fn,quality=72,optimize=True); imgs.append(fn)
    out.append({'id':key,'form':'[양식 제'+no+'호]','title':title,'sections':secs,'images':imgs})
    print(key, len(secs), [x['h'][:14] for x in secs])
json.dump(out,open(OUT+'src/guides.json','w'),ensure_ascii=False)
print('chars',sum(len(' '.join(' '.join(s['ps']) for s in g['sections'])) for g in out))
