import fitz, re, json, os, sys
SRC=sys.argv[1]; OUT=sys.argv[2]
HEADS=['관할등기소 및 등기의 신청','등기신청서 기재 요령','등기신청서에 첨부할 서면','등기신청서 편철순서','기타 등기원인','과태료','기타','등기신청기간','등기의 신청']
PUA=re.compile('[-\U000f0000-\U000ffffd]')
def clean(t):
    t=re.sub(r'-\s*\d+\s*-',' ',t); t=re.sub(r'\s+',' ',t); return t.strip()

NUM=re.compile(r'^([①-⑳]|\d{1,2}\.\s|[가나다라마바사]\.\s|‣|【|※|\(\d+\))')
CONT=re.compile(r'^(으로|라고|이라고|라는|이라는|등과|등의|와 같이|과 같이|로,|로\s|,)')
ORD='가나다라마바사'
def fixps(ps):
    ps=[re.sub(r'으 로','으로',x).replace('기재 합니다','기재합니다') for x in ps]
    out=[]; last=None
    for i,x in enumerate(ps):
        nxt=ps[i+1] if i+1<len(ps) else ''
        m=re.match(r'^([가나다라마바사])\.\s',x)
        if m:
            L=m.group(1); exp=ORD[ORD.index(last)+1] if (last is not None and last in ORD and ORD.index(last)+1<len(ORD)) else '가'
            if L in (exp,'가'): last=L; out.append(x); continue
            if out: out[-1]+=x; continue
        if re.match(r'^(\d{1,2}\.\s|[①-⑳])',x): last=None
        if x in ('다.','다') and out: out[-1]+=x; continue
        if CONT.match(x) and out:
            out[-1]+=('' if re.match(r'^(으로|라고|이라고|라는|이라는|로|,)',x) else ' ')+x; continue
        if out and out[-1].endswith(',') and re.match(r'^[①-⑳]',x) and len(out[-1])<20: out[-1]+=' '+x; continue
        if out and not NUM.match(x) and CONT.match(nxt):
            out[-1]+=' 「'+x+'」'; continue
        out.append(x)
    return out

def attach_items(p):
    ws=p.get_text('words'); L={}
    for w in ws: L.setdefault((w[5],w[6]),[]).append(w)
    lines=[]
    for k,v in L.items():
        v.sort(key=lambda w:w[0]); lines.append((v[0][1],v[0][0],v[-1][2],' '.join(w[4] for w in v)))
    lines.sort(key=lambda l:(round(l[0]),l[1]))
    h=[l for l in lines if re.sub(r'\s','',l[3]).startswith('첨부서면')]
    if not h: return None
    y0=h[0][0]+5; mid=(h[0][1]+h[0][2])/2; items={'L':[],'R':[]}
    for y,x0,x1,t in lines:
        if y<y0: continue
        tt=re.sub(r'\s','',t)
        if re.match(r'^\d{0,4}년월일',tt) or tt.startswith('신청인') or tt.startswith('위의') : break
        col='L' if x0<mid-20 else 'R'
        if tt.startswith('<기타>') or tt.startswith('<기 타>'): continue
        if re.match(r'^1\.',t.strip()): items[col].append(re.sub(r'^1\.\s*','',t.strip()))
        elif items[col]: items[col][-1]+=' '+t.strip()
    out=[]
    for c in 'LR':
        for it in items[c]:
            it=re.sub(r'\s*통\s*$','',it); it=re.sub(r'\s통(?=\s|$)','',it); it=re.sub(r'\s+',' ',it).strip(); it=re.sub(r'^정 관',r'정관',it); it=it.replace('인감증 명서','인감증명서').replace('전자 본인','전자본인').replace('주주 총회','주주총회').replace('사원 총회','사원총회').replace('공증 받은','공증받은').replace('인감증명 서','인감증명서').replace('전자본인 서명','전자본인서명').replace('본인서명 사실','본인서명사실').replace('사실 확인서','사실확인서')
            if it: out.append(it)
    return out
def group(t):
    if re.search(r'사단|재단|비영리|협동조합',t): return '민법법인·협동조합'
    if re.search(r'인감|증명서|사용자등록|보안매체|전자|폐인|열람',t): return '인감·증명·전자신청'
    for k,g in [('외국회사','외국회사'),('유한책임회사','유한책임회사'),('유한회사','유한회사'),('주식회사','주식회사'),('합자조합','합자조합'),('합자회사','합자회사'),('합명회사','합명회사'),
                ('지배인','지배인'),('상호','상호·개인상인'),('영업소','상호·개인상인'),('미성년자','상호·개인상인'),('법정대리인','상호·개인상인')]:
        if k in t: return g
    return '공통 서식'
from PIL import Image
LIBIMG=sys.argv[5] if len(sys.argv)>5 else None
if LIBIMG: os.makedirs(LIBIMG,exist_ok=True)
out=[]
for fn in sorted(os.listdir(SRC),key=lambda f:[int(x) if x.isdigit() else x for x in re.split(r'(\d+)',f)]):
    if not fn.lower().endswith('.pdf'): continue
    stem=fn[:-4]; m=re.match(r'^\s*(\d+(?:-\d+)?)\s*(\([\d-]+\))?\s*\.?\s*(.*)$',stem)
    no,title=(m.group(1),m.group(3).strip()) if m else ('',stem)
    title=title.replace('ㆍ','·').replace('증명서20발급','증명서 발급').replace('_',' ')
    title=re.sub(r'(주식회사|유한회사|유한책임회사|합명회사|합자회사|외국회사)(?=[가-힣])',r'\1 ',title)
    title=re.sub(r'(설립|변경|본점이전|지점설치|지점이전|지점폐지|해산|청산인|청산종결|계속|합병|분할)등기',r'\1 등기',title).replace('  ',' ').replace('회사 가 ','회사가 ').strip()
    d=fitz.open(os.path.join(SRC,fn)); pages=[p.get_text() for p in d]
    gi=next((i for i,t in enumerate(pages) if '등기신청안내' in t.replace(' ','')),None)
    secs=[]
    if gi is not None:
        raw=' '.join(pages[gi:]); raw=re.sub(r'-\s*\d+\s*-',' ',raw)
        segs=[clean(x) for x in PUA.split(raw) if clean(x)]
        for i,sg in enumerate(segs):
            if i==0: continue
            h=None
            for hd in HEADS:
                if sg.startswith(hd): h=hd; sg=sg[len(hd):].strip(); break
            if h is None:
                mm=re.match(r'^(.{2,60}?란)\s',sg) if i==1 else None
                if mm: h='개요'; sg=sg[mm.end():]
                else: h=''
            sg=re.sub(r'\s(?=[①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮])','\n',sg)
            sg=re.sub(r'\s(?=\d{1,2}\.\s[가-힣])','\n',sg)
            sg=re.sub(r'\s(?=[가나다라마바사]\.\s)','\n',sg)
            sg=re.sub(r'\s(?=【)','\n',sg)
            ps=[x.strip() for x in sg.split('\n') if x.strip()]
            if h=='' and secs: secs[-1]['ps']+=ps
            else: secs.append({'h':h or '개요','ps':ps})
        for sec in secs: sec['ps']=fixps(sec['ps'])
    fp=range(gi if gi is not None else len(d))
    att=None
    for i in fp:
        att=attach_items(d[i])
        if att is not None: break
    imgs=[]
    if LIBIMG:
        for j in fp:
            pix=d[j].get_pixmap(dpi=96,colorspace=fitz.csGRAY); im=Image.frombytes('L',(pix.width,pix.height),pix.samples)
            nm=f'L{len(out)+1:03d}_{j+1}.jpg'; im.save(os.path.join(LIBIMG,nm),quality=70,optimize=True); imgs.append(nm)
    out.append({'no':no,'title':title,'group':group(title),'file':fn,'pages':len(d),'formPages':(gi if gi is not None else len(d)),'attach':att or [],'sections':secs,'img':imgs})
EX=sys.argv[3] if len(sys.argv)>3 else None
exs=[]
if EX:
    from PIL import Image
    BL=sys.argv[4]
    for i,fn in enumerate(sorted(os.listdir(EX))):
        if not fn.lower().endswith('.pdf'): continue
        d=fitz.open(os.path.join(EX,fn)); imgs=[]
        for j,pg in enumerate(d):
            pix=pg.get_pixmap(dpi=85); im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
            nm=f'ex_{i+1:02d}_{j+1}.jpg'; im.save(os.path.join(BL,nm),quality=72,optimize=True); imgs.append(nm)
        exs.append({'title':re.sub(r'\(1\)$','',fn[:-4]),'images':imgs})
json.dump({'forms':out,'examples':exs},open(OUT,'w',encoding='utf8'),ensure_ascii=False)
print(len(out),'forms;',sum(1 for x in out if x['sections']),'with guide;',sum(1 for x in out if x['attach']),'with attach list; chars',sum(len(' '.join(' '.join(s['ps']) for s in x['sections'])) for x in out))
import collections; print(collections.Counter(x['group'] for x in out))
