import fitz, sys, io
from PIL import Image
import os as _os; ROOT=_os.path.abspath(_os.path.join(_os.path.dirname(__file__),'..','..'))
SRC=ROOT+'/forms_in/'; OUT=ROOT+'/forms/'
BLUE=(0.08,0.22,0.62)
FONTF='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
FONT=fitz.Font(fontfile=FONTF)
def F(p):
    if not getattr(p,'_nf',False):
        p.insert_font(fontname='nk',fontfile=FONTF); p._nf=True
def T(p,x,y,s,fs=9):
    F(p); p.insert_text((x,y),s,fontname='nk',fontsize=fs,color=BLUE)
def B(p,r,s,fs=8.6,align=0):
    F(p); rc=p.insert_textbox(fitz.Rect(*r),s,fontname='nk',fontsize=fs,color=BLUE,align=align,lineheight=1.35)
    if rc<0: print('OVERFLOW',r,s[:30],rc)
def R(p,xr,y,s,fs=9,minx=None):  # right-align ending at xr, shrink to fit after minx
    w=FONT.text_length(s,fontsize=fs)
    while minx is not None and xr-w<minx+2 and fs>6:
        fs-=0.5; w=FONT.text_length(s,fontsize=fs)
    T(p,xr-w,y,s,fs)
_PEND={}
def mark(p,form):
    """워터마크·출처 표시는 저장할 때 그린다(책 이미지는 그 전에 따로 뽑음)"""
    _PEND[(id(p.parent),p.number)]=form
def _draw_mark(p,form):
    F(p); x,y=150,560
    p.insert_text((x,y),'작성례 · 가상 사례',fontname='nk',fontsize=46,color=(0.99,0.90,0.90),morph=(fitz.Point(x,y),fitz.Matrix(-32)),overlay=False)
    p.draw_rect(fitz.Rect(425,22,575,40),color=(0.75,0.15,0.15),width=0.8)
    p.insert_text((436,35),'작성례 · 가상 사례',fontname='nk',fontsize=9,color=(0.75,0.15,0.15))
    p.insert_text((40,826),'양식: 대법원 인터넷등기소 '+form+' · 작성례: 「사례로 쓰는 상업등기 신청서」(회사·사람·금액은 가상)',fontname='nk',fontsize=6.5,color=(0.45,0.45,0.45))
def money_row(p,ys,cells,mins):
    for (xr,s),mn in zip(cells,mins): R(p,xr,ys,s,minx=mn)
BOOKOUT=ROOT+'/forms_book/'
def book_image(p,name,dpi=180):
    """책 전용: 워터마크 없이 렌더 → 여백 자르기 → 표의 가로줄에서 위·아래 두 부분으로 나눔"""
    import os, numpy as np
    os.makedirs(BOOKOUT,exist_ok=True)
    pix=p.get_pixmap(dpi=dpi); im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
    a=np.asarray(im.convert('L'))<200
    ys=np.where(a.any(1))[0]; xs=np.where(a.any(0))[0]
    pad=14; y0=max(0,ys[0]-pad); y1=min(a.shape[0],ys[-1]+pad); x0=max(0,xs[0]-pad); x1=min(a.shape[1],xs[-1]+pad)
    im=im.crop((x0,y0,x1,y1)); a=a[y0:y1,x0:x1]; H,W=a.shape
    row=a.sum(1); lo,hi=int(H*0.36),int(H*0.64)
    rules=[y for y in range(lo,hi) if row[y]>0.55*W]
    if rules: cut=min(rules,key=lambda y:abs(y-H/2)); top,bot=cut+2,cut-1
    else: cut=lo+int(np.argmin(row[lo:hi])); top,bot=cut,cut
    im.crop((0,0,W,top)).save(BOOKOUT+name+'_a.jpg',quality=80,optimize=True)
    im.crop((0,bot,W,H)).save(BOOKOUT+name+'_b.jpg',quality=80,optimize=True)
def render(doc,pi,name):
    p=doc[pi]; book_image(p,name)
    form=_PEND.pop((id(doc),pi),None)
    if form:
        open(BOOKOUT+name+'.txt','w',encoding='utf8').write(form)
        _draw_mark(p,form)
    pix=p.get_pixmap(dpi=110); im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
    im.save(OUT+f'{name}.jpg',quality=78,optimize=True)
def save(doc,pages,name):
    for i,pi in enumerate(pages): render(doc,pi,f'{name}_{i+1}')
def submit(p,y_date,xs,date,yname,shop,hq,rep,addr,court,cs):
    (xy,xm,xd)=xs; Y,M,D=date
    R(p,xy-2,y_date,Y); R(p,xm-2,y_date,M); R(p,xd-2,y_date,D)
    T(p,cs,yname[0],shop); T(p,cs,yname[1],hq); T(p,cs,yname[2],rep); T(p,cs,yname[3],addr)
    court_mark(p,court)

def erase(p,x0,y0,x1,y1):
    """해당 없는 인쇄 글자를 줄로 긋지 않고 지운다(작성례 4차부터)"""
    p.draw_rect(fitz.Rect(x0,y0,x1,y1),color=None,fill=(1,1,1),overlay=True)

def court_mark(p,court):
    """court=(지방법원 칸 x, 등기소 칸 x, y, 법원, 등기소). 등기소가 '등기국'이면 인쇄된 '등기소'를 지우고 '등기국'으로 고쳐 쓴다"""
    x1,x2,y,c,b=court
    R(p,x1-1,y,c)
    if b=='등기국':
        ws=[w for w in p.get_text('words') if w[4]=='등기소' and abs(w[3]-y)<6 and abs(w[0]-x2)<8]
        assert ws,('등기소 글자를 찾지 못함',court)
        w=ws[0]; erase(p,w[0]-0.6,w[1]-0.4,w[2]+0.6,w[3]+0.4)
        T(p,w[0],w[3]-2.0,'등기국',fs=9)
    elif b: R(p,x2-1,y,b)


# ===== 첨부서면란: 프로그램의 사례별 첨부서면(attach.json)에서 통수와 <기타>를 채운다 =====
import json, re
ATT=json.load(open(OUT+'attach.json',encoding='utf8'))
import os
REPORT=json.load(open(OUT+'attach_report.json',encoding='utf8')) if os.path.exists(OUT+'attach_report.json') else {}
RULES=[(r'소멸회사 사원총회',r'소멸회사'),(r'존속회사 사원총회',r'합병에관한'),(r'사원총회 ?의사록',r'사원총회의사록'),(r'창립총회에 갈음',r'창립총회'),(r'보고총회에 갈음',r'보고총회'),(r'설립경과',r'설립경과보고서'),(r'공고 및 최고',r'공고(및|와)최고'),(r'변제영수증',r'변제영수증'),(r'주주총회 ?의사록',(r'주주총회의사록',r'회사의총회의사록|사원총회의사록')),(r'^이사회 ?의사록',(r'^(공증받은)?이사회의사록',r'이사회의사록')),(r'청산인회 ?의사록',r'청산인회의사록'),
 (r'발기인회 ?의사록',r'발기인회의사록'),(r'창립총회 ?의사록',r'창립총회의사록'),(r'취임승낙서$',r'취임승낙서'),(r'사임서',r'사임서'),(r'주민등록표',r'주민등록표'),
 (r'^정관(\(|$)',r'^정관(?!소정)'),(r'등록면허세',r'등록면허세영수필확인서'),(r'수수료 영수필',r'등기신청수수료영수필확인서'),
 (r'^위임장',r'위임장'),(r'^인감신고서',r'인감신고서'),(r'주식청약서',r'주식청약서'),(r'주식의 인수를 증명',r'주식의인수를증명'),
 (r'통지 또는 공고',r'통지또는공고'),(r'잔고증명서|납입금 ?보관|납입보관',r'잔고증명서|납입보관증명|납입금보관'),(r'주식발행사항',r'주식발행사항동의서'),
 (r'조사보고서',r'조사보고서'),(r'선임결정서',r'선임결정서'),(r'가족관계',r'가족관계'),(r'변제·담보|이의가 없',r'변제영수증'),(r'상환증명서',r'상환증명서'),(r'추가납입을 증명',r'추가납입을증명'),(r'사채발행변경계약서',r'사채발행변경계약서')]
def _lines(p):
    ws=p.get_text('words'); L={}
    for w in ws: L.setdefault((w[5],w[6]),[]).append(w)
    out=[]
    for k,v in L.items():
        v.sort(key=lambda w:w[0]); out.append({'y0':v[0][1],'y1':max(w[3] for w in v),'x0':v[0][0],'x1':v[-1][2],'ws':v,'t':' '.join(w[4] for w in v)})
    out.sort(key=lambda l:(round(l['y0']),l['x0'])); return out
def _items(p):
    L=_lines(p); h=[l for l in L if re.sub(r'\s','',l['t']).startswith('첨부서면')]
    assert h,'첨부서면 heading not found'
    y0=h[0]['y1']; mid=(h[0]['x0']+h[0]['x1'])/2
    items={'L':[],'R':[]}; gita=None; bottom=None
    for l in L:
        if l['y0']<y0: continue
        tt=re.sub(r'\s','',l['t'])
        if re.match(r'^\d{0,4}년월일',tt) or tt.startswith('신청인'): bottom=l['y0']; break
        col='L' if l['x0']<mid-20 else 'R'
        if tt.startswith('<기타>'): gita=l; continue
        if tt.startswith('1.'): items[col].append({'t':tt[2:],'lines':[l]})
        elif items[col]: items[col][-1]['lines'].append(l)
    res=[]
    for col in 'LR':
        for it in items[col]:
            last=it['lines'][-1]; tong=[w for w in last['ws'] if w[4]=='통']
            it['text']=re.sub(r'^1\.','',''.join(re.sub(r'\s','',x['t']) for x in it['lines']))
            it['tong']=tong[-1] if tong else None; it['col']=col; res.append(it)
    return res,gita,bottom
def _core(name): return re.sub(r'[^가-힣]','',name)
def _target(its,name):
    for dr,ir in RULES:
        if re.search(dr,name):
            for one in (ir if isinstance(ir,tuple) else (ir,)):
                for it in its:
                    if re.search(one,it['text'].replace('⋅','').replace('·','').replace('(사원)','')): return _tong(it)
            return None
    # 규칙이 없는 서류: 이름 앞부분(한글 6자)이 인쇄된 줄에 있으면 그 줄
    c=_core(name)[:6]
    if len(c)>=4:
        for it in its:
            if c in _core(it['text']): return _tong(it)
    return None
def _tong(it):
    # 인쇄된 줄에 '통' 글자가 없으면(양식 글이 잘린 경우) 줄 끝에 통수를 쓴다
    if it['tong'] is None:
        l=it['lines'][-1]; it['tong']=(l['x1']+14,l['y0'],l['x1']+20,l['y1'])
    return it
def attach(p,img,notes=(),fs=7):
    g=ATT[img]; its,gita,bottom=_items(p); hit={}; gt=[]; rep=[]
    for a in g['items']:
        if a['how']=='incl': rep.append((a['n'],'incl','취임승낙서 줄에 포함')); continue
        if a['how']=='merge': gt.append(a['note2'] if a.get('note2') else a['n']+': '+a['note']); rep.append((a['n'],'merge','기타')); continue
        tgt=_target(its,a['n'])
        if a['how']=='cite':
            ttl=a['note'].split('에 붙인')[0]
            if tgt:
                w=tgt['tong']; R(p,w[0]-1,w[3]-2.2,'원용',fs=7)
                if not any(x.startswith('원용:') for x in gt): gt.append('원용: '+ttl+'에 붙인 것(상업등기규칙 제53조 제2항)')
            else: gt.append(a['n']+': '+ttl+'에 붙인 것 원용')
            rep.append((a['n'],'cite',tgt['text'][:24] if tgt else '기타')); continue
        if tgt is None:
            gt.append(a['n']+' '+str(a['q'])+'통')
            c4=_core(a['n'])[:4]
            near=any(c4 and c4 in _core(it['text']) for it in its)   # 비슷한 인쇄 줄이 있는데 못 찾았으면 의심
            rep.append((a['n'],'attach','기타' if near else '기타(인쇄 줄 없음)')); continue
        hit.setdefault(id(tgt),[tgt,[]])[1].append(a); rep.append((a['n'],'attach',tgt['text'][:24]))
    used=set(id(t) for t,_ in hit.values())
    for a2 in g['items']:
        if a2['how']=='merge':
            t2=_target(its,a2['n']) or next((it for it in its if re.sub(r'[^가-힣]','',a2['n'])[:6] in it['text'] or ('자격증명' in it['text'] and '자격' in a2['n'])),None)
            if t2 and t2['tong'] is not None and id(t2) not in used:
                w=t2['tong']; R(p,w[0]-1,w[3]-2.2,'갈음',fs=7); used.add(id(t2))
            continue
        if a2['how']=='cite':
            t2=_target(its,a2['n'])
            if t2: used.add(id(t2))
    struck=[]
    for it in its:
        if id(it) in used: continue
        for l in it['lines']:
            erase(p,l['x0']-0.8,l['y0']-0.6,l['x1']+0.8,l['y1']+0.6)
        struck.append(it['text'][:20])
    rep.append(('__struck__','strike','|'.join(struck)))
    for tgt,lst in hit.values():
        w=tgt['tong']; qs=[x['q'] for x in lst]
        v=str(qs[0]) if len(qs)==1 else ('각 '+str(qs[0]) if len(set(qs))==1 else '+'.join(map(str,qs)))
        R(p,w[0]-1,w[3]-2.2,v,fs=9 if len(v)<3 else 7.5)
    gt+=list(notes)
    if gt:
        F(p)
        if gita is not None:
            tw=[w for w in gita['ws'] if '타' in w[4]][-1]
            side='R' if gita['x0']>250 else 'L'
            right=max([it['tong'][2] for it in its if it['tong'] and it['col']==side]+[tw[2]+120])
            x=tw[2]+5; y=tw[3]-2.2
        else:   # <기타> 칸이 없는 양식: 오른쪽 열 마지막 줄 아래에 '1. ○○ 1통'으로 덧붙인다
            rc=[it for it in its if it['col']=='R'] or its
            last=max(rc,key=lambda it:it['lines'][-1]['y1'])
            x=last['lines'][0]['x0']; right=max(it['tong'][2] for it in rc if it['tong']); y=last['lines'][-1]['y1']+12
            gt=['1. '+g for g in gt]
        for line in gt:
            for seg in _wrap(line,right-x,fs):
                p.insert_text((x,y),seg,fontname='nk',fontsize=fs,color=BLUE); y+=fs+3.2
        if bottom and y-fs>bottom: print('기타 OVERFLOW',img,round(y),round(bottom))
    REPORT[img]=rep
    json.dump(REPORT,open(OUT+'attach_report.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
def _wrap(s,w,fs):
    out=[];cur=''
    for ch in s:
        if FONT.text_length(cur+ch,fontsize=fs)>w: out.append(cur);cur=ch
        else: cur+=ch
    if cur: out.append(cur)
    return out
