# 대법원 법인등기 양식 PDF의 글자·선 위치로 칸을 찾아 작성례를 채운다.
# 손으로 좌표를 잡지 않고, 칸 이름(상호, 본점, 등기의 사유, 등기할 사항의 각 줄, 세액, 신청인)을 찾아 그 오른쪽 칸에 쓴다.
import fitz, re, os, glob
from forms_lib import T, B, R, F, FONT, BLUE, OUT, mark, attach, _lines, erase
import os as _os; ROOT=_os.path.abspath(_os.path.join(_os.path.dirname(__file__),'..','..'))
LIB = ROOT+'/lib_in/forms/'

def form_pdf(no):
    """양식 번호('74-3')로 lib_in/forms의 PDF를 찾는다."""
    pat = re.compile(r'^' + re.escape(no) + r'(?=[\s.(가-힣])')
    hits = [f for f in os.listdir(LIB) if pat.match(f)]
    assert len(hits) == 1, (no, hits)
    return LIB + hits[0]

def nz(s): return re.sub(r'\s', '', s)

class Grid:
    def __init__(self, p):
        H = []; V = []
        for dr in p.get_drawings():
            for it in dr['items']:
                if it[0] == 'l':
                    a, b = it[1], it[2]
                    if abs(a.y - b.y) < 0.6: H.append((a.y, min(a.x, b.x), max(a.x, b.x)))
                    elif abs(a.x - b.x) < 0.6: V.append((a.x, min(a.y, b.y), max(a.y, b.y)))
                elif it[0] == 're':
                    r = it[1]
                    if r.height < 1.6: H.append(((r.y0 + r.y1) / 2, r.x0, r.x1))
                    elif r.width < 1.6: V.append(((r.x0 + r.x1) / 2, r.y0, r.y1))
                    else:
                        H += [(r.y0, r.x0, r.x1), (r.y1, r.x0, r.x1)]; V += [(r.x0, r.y0, r.y1), (r.x1, r.y0, r.y1)]
        self.H = H; self.V = V
    def up(self, x, y):
        c = [h[0] for h in self.H if h[1] - 1 <= x <= h[2] + 1 and h[0] < y - 0.5]
        return max(c) if c else None
    def down(self, x, y):
        c = [h[0] for h in self.H if h[1] - 1 <= x <= h[2] + 1 and h[0] > y + 0.5]
        return min(c) if c else None
    def left(self, x, y):
        c = [v[0] for v in self.V if v[1] - 1 <= y <= v[2] + 1 and v[0] < x - 0.5]
        return max(c) if c else None
    def right(self, x, y):
        c = [v[0] for v in self.V if v[1] - 1 <= y <= v[2] + 1 and v[0] > x + 0.5]
        return min(c) if c else None
    def cell(self, x, y):
        return (self.left(x, y), self.up(x, y), self.right(x, y), self.down(x, y))

class Form:
    def __init__(self, no):
        self.no = no; self.doc = fitz.open(form_pdf(no)); self.pages = []
        for i, p in enumerate(self.doc):
            t = nz(p.get_text())
            if '신청서작성요령' in t or '등기의목적' in t or '첨부서면' in t: self.pages.append(i)
        # 안내 페이지가 붙은 PDF: 신청서 쪽만 쓴다(첫 '등기의목적'부터 '첨부서면'이 있는 쪽까지)
        first = next(i for i in self.pages if '등기의목적' in nz(self.doc[i].get_text()))
        last = next(i for i in self.pages if i >= first and '첨부서면' in nz(self.doc[i].get_text()))
        self.pages = list(range(first, last + 1))
        self.grids = {i: Grid(self.doc[i]) for i in self.pages}
        self.used = set()
    # ---- 칸 찾기 ----
    def labels(self, i):
        """같은 칸에 든 글줄을 묶어 (칸, 이어 붙인 글) 목록을 돌려준다."""
        p = self.doc[i]; g = self.grids[i]; cells = {}
        for l in _lines(p):
            cx = (l['x0'] + l['x1']) / 2; cy = (l['y0'] + l['y1']) / 2
            c = g.cell(l['x0'] + 1, cy)
            if None in c: continue
            k = tuple(round(v, 1) for v in c)
            cells.setdefault(k, []).append(l)
        return [(k, nz(''.join(l['t'] for l in v)), v) for k, v in sorted(cells.items(), key=lambda kv: (kv[0][1], kv[0][0]))]
    def find(self, pat, nth=0, page=None):
        hits = []
        for i in ([page] if page is not None else self.pages):
            for k, t, ls in self.labels(i):
                if re.search(pat, t): hits.append((i, k, t, ls))
        assert len(hits) > nth, ('label not found', self.no, pat)
        return hits[nth]
    def value_cell(self, pat, nth=0, page=None):
        i, k, t, ls = self.find(pat, nth, page); g = self.grids[i]
        x0, y0, x1, y1 = k; cy = (y0 + y1) / 2
        r = g.right(x1 + 0.5, cy)
        if r is None: r = max(v[0] for v in g.V)
        top = g.up(x1 + 3, cy) or y0; bot = g.down(x1 + 3, cy) or y1
        return i, (x1, top, r, bot)
    def fill(self, pat, s, nth=0, fs=9.2, min_fs=6.2, pad=(5, 4), page=None, align=0):
        if s is None: return
        i, (x0, y0, x1, y1) = self.value_cell(pat, nth, page)
        self.box(i, (x0 + pad[0], y0 + pad[1], x1 - pad[0], y1 - pad[1] + 2), s, fs, min_fs, align)
    def box(self, i, r, s, fs=9.2, min_fs=6.2, align=0):
        p = self.doc[i]; F(p); rect = fitz.Rect(*r)
        # 한 줄짜리 칸은 세로 가운데에 쓴다
        f = fs
        while True:
            lines = self._wrap(s, rect.width, f)
            hgt = len(lines) * f * 1.35
            if hgt <= rect.height + 2 or f <= min_fs: break
            f -= 0.4
        if hgt > rect.height + 2: print('OVERFLOW', self.no, s[:30])
        gap = max(0, (rect.height - hgt) / 2)
        if rect.height > hgt * 2.2 and len(lines) > 1: gap = min(gap, 6)   # 큰 칸에 여러 줄이면 위에서부터
        y = rect.y0 + gap + f * 1.02
        for ln in lines:
            x = rect.x0 if align == 0 else rect.x0 + (rect.width - FONT.text_length(ln, fontsize=f)) / 2
            p.insert_text((x, y), ln, fontname='nk', fontsize=f, color=BLUE); y += f * 1.35
    def _wrap(self, s, w, fs):
        out = []
        for para in s.split('\n'):
            cur = ''
            for ch in para:
                if FONT.text_length(cur + ch, fontsize=fs) > w - 1 and cur:
                    # 낱말 중간에서 끊지 않도록 마지막 공백에서 자른다
                    j = cur.rfind(' ')
                    if j > len(cur) * 0.5: out.append(cur[:j]); cur = cur[j + 1:] + ch
                    else: out.append(cur); cur = ch
                else: cur += ch
            out.append(cur)
        return out
    # ---- 글자 단위 위치 ----
    def words_line(self, pat, page=None, nth=0):
        hits = []
        for i in ([page] if page is not None else self.pages):
            for l in _lines(self.doc[i]):
                if re.search(pat, nz(l['t'])): hits.append((i, l))
        assert len(hits) > nth, ('line not found', self.no, pat)
        return hits[nth]
    def money(self, label, val, page=None):
        """'등록면허세 금 원' 같은 줄에서 label 뒤 첫 '원' 앞에 금액을 오른쪽 맞춤으로 쓴다."""
        if val is None: return
        for i in ([page] if page is not None else self.pages):
            ws = self.doc[i].get_text('words')
            # 띄어 쓴 라벨('세 액 합 계')도 찾도록 같은 줄 낱말을 이어 본다
            rows = {}
            for w in ws: rows.setdefault(round((w[1] + w[3]) / 2 / 2.5), []).append(w)
            for key, row in rows.items():
                row = sorted(row + rows.get(key + 1, []) + rows.get(key - 1, []), key=lambda w: w[0])
                for j in range(len(row)):
                    acc = ''
                    for k in range(j, min(j + 6, len(row))):
                        acc += row[k][4]
                        if acc == label:
                            end = row[k]
                            won = next((x for x in row[k + 1:] if x[4] == '원' and abs(x[1] - end[1]) < 3), None)
                            geum = next((x for x in row[k + 1:] if x[4] == '금' and abs(x[1] - end[1]) < 3), None)
                            if won is None: break
                            s = val if isinstance(val, str) else format(val, ',')
                            R(self.doc[i], won[0] - 3, won[3] - 2.0, s, fs=9, minx=(geum[2] if geum else end[2]))
                            return
                        if not label.startswith(acc): break
        raise AssertionError(('money label not found', self.no, label))
    def date(self, Y, M, D, page=None):
        i = page if page is not None else self.pages[-1]
        for l in _lines(self.doc[i]):
            t = [w[4] for w in l['ws']]
            if t == ['년', '월', '일']:
                p = self.doc[i]; y = l['ws'][0][3] - 2.0
                for w, v in zip(l['ws'], (Y, M, D)): R(p, w[0] - 3, y, v, fs=9)
                return
        raise AssertionError(('date not found', self.no))
    def applicant(self, shop, hq, role, name, addr, court, branch):
        i = self.pages[-1]; p = self.doc[i]; L = _lines(p)
        k = next(j for j, l in enumerate(L) if nz(l['t']).startswith('신청인'))
        x = L[k]['x1'] + 14
        def put(l, s, after=None, before=None):
            ws = l['ws']; y = ws[0][3] - 2.0
            if after:
                a = next(w for w in ws if w[4] == after)
                xs = a[2] + 12
            else: xs = x
            if before:
                b = next(w for w in ws if w[4] == before); R(p, b[0] - 8, y, s, fs=9, minx=xs - 12)
            else: T(p, max(xs, x), y, s)
        put(L[k], shop)
        rest = L[k + 1:]
        hql = next(l for l in rest if nz(l['t']) in ('본점', '주사무소', '영업소'))
        put(hql, hq)
        rl = next(l for l in rest if nz(l['t']).startswith(nz(role)) or nz(l['t']).startswith('대표'))
        put(rl, name)
        al = next(l for l in rest if l['y0'] > rl['y0'] and nz(l['t']) == '주소')
        put(al, addr)
        cl = next(l for l in L if '지방법원' in l['t'] and '귀중' in l['t'])
        ws = cl['ws']; jf = next(w for w in ws if w[4] == '지방법원'); dg = next(w for w in ws if w[4] == '등기소')
        R(p, jf[0] - 1, jf[3] - 2.0, court, fs=9, minx=jf[0] - 120)
        if branch == '등기국':   # 광역 등기국: 인쇄된 '등기소'를 지우고 그 자리에 '등기국'을 쓴다
            erase(p, dg[0] - 0.6, dg[1] - 0.4, dg[2] + 0.6, dg[3] + 0.4)
            T(p, dg[0], dg[3] - 2.0, '등기국', fs=9)
        elif branch: R(p, dg[0] - 1, dg[3] - 2.0, branch, fs=9, minx=jf[2])
    def payno(self, s='(납부 후 기재)'):
        try: self.fill(r'^등기신청수수료납부번호', s, fs=8)
        except AssertionError: pass
    def save(self, name):
        from PIL import Image
        from forms_lib import render
        for n, pi in enumerate(self.pages):
            mark(self.doc[pi], '[양식 제' + self.no + '호]')
            render(self.doc, pi, f'{name}_{n + 1}')
        return len(self.pages)

def make(no, name, d):
    """d: shop regno hq reason items{라벨정규식:글} etc tax{reg,edu,rural,sum,fee,base} attach notes date(Y,M,D) app{role,name,addr} court branch purpose"""
    f = Form(no)
    def opt(pat, s, **kw):
        try: f.fill(pat, s, **kw)
        except AssertionError: pass
    if d.get('top', True):
        f.fill(r'^상호$', d['shop'], fs=9.5)
        opt(r'^등기번호$', d.get('regno', '000000'), fs=9.5)
        f.fill(d.get('hq_label', r'^(본점|종전본점)$'), d['hq'], fs=9.5)
    if d.get('purpose') or d.get('purpose_add'):
        i, (x0, y0, x1, y1) = f.value_cell(r'^등기의목적$')
        printed = [t for k, t, ls in f.labels(i) if abs(k[0] - x0) < 2 and k[1] <= (y0 + y1) / 2 <= k[3]]
        if not printed and d.get('purpose'): f.fill(r'^등기의목적$', d['purpose'], fs=9.5)
        elif printed and d.get('purpose_add'):   # 인쇄된 목적 아래에 덧붙인다
            f.box(i, (x0 + 5, (y0 + y1) / 2 + 3, x1 - 5, y1 - 1), d['purpose_add'], fs=8.6)
        elif printed and d.get('purpose'): print('NOTE 인쇄된 등기의 목적 유지:', f.no, printed[0])
    f.fill(r'^등기의사유$', d['reason'], fs=9.2)
    for pat, s in d.get('items', {}).items():
        nth = 0
        if isinstance(s, tuple): s, nth = s
        f.fill(pat, s, nth=nth, fs=9.2)
    if 'free' in d:
        i, k, t, ls = f.find(r'^등기할사항$'); g = f.grids[i]
        x0, y0, x1, y1 = k; bot = g.down((x0 + x1) / 2, y1 + 2)
        f.box(i, (x0 + 8, y1 + 6, x1 - 8, bot - 4), d['free'], fs=9.2)
    if d.get('etc', '해당 없음') is not None:
        try: f.fill(r'^기타$', d.get('etc', '해당 없음'), fs=9)
        except AssertionError:
            try: f.fill(r'^기타\(', d.get('etc', '해당 없음'), fs=9)
            except AssertionError: pass
    t = d['tax']
    f.money('등록면허세', t.get('reg')); f.money('지방교육세', t.get('edu'))
    f.money('농어촌특별세', t.get('rural', '-'))
    s = t.get('sum', (t.get('reg') or 0) + (t.get('edu') or 0))
    f.money('세액합계', s); f.money('등기신청수수료', t.get('fee', 7000))
    if t.get('base') is not None:
        try: f.money('과세표준액', t['base'])
        except AssertionError: pass
    f.payno()
    attach(f.doc[f.pages[-1]], d['attach'], notes=d.get('notes', ()))
    f.date(*d['date'])
    a = d['app']
    if not d.get('no_app'):
        f.applicant(d['shop'], d.get('app_hq', d['hq']), a.get('role', '대표이사'), a['name'], a['addr'], d['court'], d['branch'])
    for hook in d.get('hooks', []): hook(f)
    return f.save(name)
