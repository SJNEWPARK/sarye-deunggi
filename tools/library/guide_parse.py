import re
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

def parse_guide(d):
    pages=[p.get_text() for p in d]
    gi=next((i for i,t in enumerate(pages) if '등기신청안내' in t.replace(' ','')),None)
    if gi is None: return None,[]
    raw=' '.join(pages[gi:])
    raw=re.sub(r'-\s*\d+\s*-',' ',raw)
    segs=[clean(s) for s in PUA.split(raw) if clean(s)]
    secs=[]
    for i,s in enumerate(segs):
        if i==0: continue
        h=None
        for hd in HEADS:
            if s.startswith(hd): h=hd; s=s[len(hd):].strip(); break
        if h is None:
            m=re.match(r'^(.{2,60}?란)\s',s) if i==1 else None
            if m: h='개요'; s=s[m.end():]
            else: h=''
        s=re.sub(r'\s(?=[①②③④⑤⑥⑦⑧⑨⑩⑪⑫])','\n',s)
        s=re.sub(r'\s(?=\d{1,2}\.\s[가-힣])','\n',s)
        s=re.sub(r'\s(?=[가나다라마바사]\.\s)','\n',s)
        s=re.sub(r'\s(?=【)','\n',s)
        ps=[x.strip() for x in s.split('\n') if x.strip()]
        if h=='' and secs: secs[-1]['ps']+=ps
        else: secs.append({'h':h,'ps':ps})
    for sec in secs: sec['ps']=fixps(sec['ps'])
    return gi,secs
