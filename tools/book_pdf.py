"""책 PDF 2단계 출력: 1차 출력에서 사례·부록의 시작 쪽을 찾아 차례에 넣고 다시 출력한다.
사용법: node build.js 다음에  python3 tools/book_pdf.py docs/pdf/sarye-deunggi-book.pdf
필요: google-chrome(헤드리스 인쇄), PyMuPDF(pip install pymupdf), 한글 글꼴(Noto Sans CJK KR)"""
import os, re, subprocess, sys, fitz
BOOK = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'book')) + os.sep
SRC = BOOK + 'book.html'
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else BOOK + 'book_out.pdf'
TMP = BOOK + '_toc.html'

def norm(t): return re.sub(r'\s+', '', t)

def pdf(html, out):
    subprocess.run(['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer',
                    '--print-to-pdf=' + out, 'file://' + html], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=900)

html = open(SRC, encoding='utf8').read()
keys = re.findall(r'<b class="pg" data-k="([^"]+)">000</b>', html)
# 본문 쪽에서 찾을 글: 사례는 "사례 N" 표지 + 제목, 부록은 "부록 X" 표지 + 제목
anchors = {}
for m in re.finditer(r'<div class="chno">(사례 (\d+)|부록 ([A-E]))</div><h1>(.*?)</h1>', html):
    k = 'c' + m.group(2) if m.group(2) else 'app' + m.group(3).lower()
    title = re.sub(r'<[^>]+>', '', m.group(4)).replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
    anchors[k] = norm(m.group(1) + title)
assert set(keys) <= set(anchors), set(keys) - set(anchors)

def find_pages(pdfpath):
    d = fitz.open(pdfpath); texts = [norm(p.get_text()) for p in d]
    start = next(i for i, t in enumerate(texts) if anchors['c1'] in t)   # 본문 시작(차례 뒤)
    res = {}
    for k in keys:
        a = anchors[k]
        hit = next((i for i in range(start, len(texts)) if a in texts[i]), None)
        if hit is None:  # 제목이 쪽을 넘어가면 앞부분만으로
            hit = next((i for i in range(start, len(texts)) if a[:18] in texts[i]), None)
        assert hit is not None, k
        res[k] = hit + 1
    return res, len(d)

cur = html; pages = None
for it in range(4):
    open(TMP, 'w', encoding='utf8').write(cur)
    pdf(TMP, OUT)
    found, n = find_pages(OUT)
    if pages == found: break
    pages = found
    cur = re.sub(r'<b class="pg" data-k="([^"]+)">[^<]*</b>', lambda m: f'<b class="pg" data-k="{m.group(1)}">{pages[m.group(1)]}</b>', html)
print('pages', n, 'iterations', it + 1)
print({k: pages[k] for k in ['c1', 'c30', 'c59', 'appa', 'appb', 'appc', 'appd', 'appe']})
