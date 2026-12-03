// 빌드: 같은 원고(src/core.js + src/cases*.js)에서 프로그램 사이트(docs/)와 전자책 HTML(book/)을 만듭니다.
// 사용법: node build.js   →  docs/ (GitHub Pages로 바로 공개) · book/book.html · book/byeol.html
const fs=require('fs'),path=require('path'),vm=require('vm');
const B=__dirname,SRC=B+'/src',SITE=B+'/docs',BOOK=B+'/book';
const CONFIG={
  siteUrl:process.env.SITE_URL||'https://sjnewpark.github.io/sarye-deunggi',
  repo:process.env.REPO_URL||'https://github.com/SJNEWPARK/sarye-deunggi',
  version:'2026.11.21-1',       // 내용 기준일(법령·선례 기준)
  edition:'2026. 12. 4.',       // 무료 공개판 날짜
  pdf:'pdf/sarye-deunggi-book.pdf',byeol:'pdf/sarye-deunggi-forms.pdf'
};
// 책·원고 라이선스(코드는 LICENSE의 MIT)
const LIC={short:'CC BY-NC 4.0',name:'크리에이티브 커먼즈 저작자표시-비영리 4.0 국제 라이선스',url:'https://creativecommons.org/licenses/by-nc/4.0/deed.ko'};
for(const d of [SITE,SITE+'/img',SITE+'/pdf',BOOK])fs.mkdirSync(d,{recursive:true});
const rd=f=>fs.readFileSync(f,'utf8');
const core=rd(SRC+'/core.js'),paid=JSON.parse(rd(SRC+'/case_files.json')).map(f=>rd(SRC+'/'+f)).join('\n'),app=rd(SRC+'/app.js'),css=rd(SRC+'/style.css'),GUIDES=JSON.parse(rd(SRC+'/guides.json'));

// 1) 원고 읽기
const ctx={};vm.createContext(ctx);vm.runInContext(core+'\n'+paid+'\n;this.X={ENTRIES,BYID,CASES,eff,deadline,fmtD,won,capTax,edu,ML,FEE,caseAttach,attachText};',ctx);
const X=ctx.X;
// 2-1) 법인등기 양식 191종 색인(무료, 앱에 인라인) + 등기신청안내(따로 불러옴) + 첨부서면 예시 이미지
const LIBSRC=JSON.parse(rd(SRC+'/library.json'));
const GROUPS=['주식회사','유한회사','유한책임회사','합명회사','합자회사','합자조합','외국회사','지배인','상호·개인상인','민법법인·협동조합','인감·증명·전자신청','공통 서식'];
const noToEntry={};for(const e of X.ENTRIES){const m=(e.formName||'').match(/제[\d-]+호/g)||[];for(const t of m)noToEntry[t.slice(1,-1)]=e.id;}
for(const id in X.CASES)for(const c of X.CASES[id]){const m=(c.formName||'').match(/제[\d-]+호/g)||[];for(const t of m)if(!noToEntry[t.slice(1,-1)])noToEntry[t.slice(1,-1)]=id;}
const blankByNo={};for(const g of GUIDES){const m=g.form.match(/제([\d-]+)호/);if(m)blankByNo[m[1]]=g.images;}
const LIB={groups:GROUPS.filter(g=>LIBSRC.forms.some(f=>f.group===g)),examples:LIBSRC.examples,
  forms:LIBSRC.forms.map((f,i)=>({no:f.no,t:f.title,gr:f.group,a:f.attach,g:f.sections.length?1:0,k:i,m:f.img||[],e:noToEntry[f.no]||''}))};
const LIBG={};LIBSRC.forms.forEach((f,i)=>{if(f.sections.length)LIBG[i]=f.sections;});
fs.mkdirSync(SITE+'/blank',{recursive:true});
fs.writeFileSync(SITE+'/library_guides.json',JSON.stringify(LIBG));
fs.mkdirSync(SITE+'/lib',{recursive:true});for(const f of LIBSRC.forms)for(const n of (f.img||[]))fs.copyFileSync(B+'/lib/'+n,SITE+'/lib/'+n);
for(const x of LIBSRC.examples)for(const n of x.images)fs.copyFileSync(B+'/blank/'+n,SITE+'/blank/'+n);
// 2-2) 사례 작성례 이미지(모두 공개)
for(const id in X.CASES)for(const c of X.CASES[id])for(const n of c.images)fs.copyFileSync(B+'/forms/'+n,SITE+'/img/'+n);

// 3) 프로그램(app.html)
const PARTS=['제1편 임원','제2편 본점·지점','제3편 자본·주식','제4편 사채','제5편 설립','제6편 정관 변경','제7편 합병·분할·조직변경','제8편 해산·청산·계속','제9편 유한회사','부록'];
// 편 안의 순서(없으면 원고 순서)
const ORDER=['officer','rep','repaddr','hq','branch','rights','inkind','reserve','stockdiv','convstock','reduce','retire','splitmerge','cb','bw','pb','coco','found','recruit','prename','arts','authshares','nopar','option','merge','split','splitmerge2','orgchg','dissolve','liqchg','liqend','revive','yu_found','yu_hq','yu_arts','yu_officer','yu_rep','yu_repaddr','yu_inc','yu_dec','yu_merge','yu_dissolve','yu_liqend','yu_revive'];
const oi=(e,i)=>{const k=ORDER.indexOf(e.id);return k<0?1000+i:k;};
const ENTRY_ORDER=X.ENTRIES.map((e,i)=>[e,i]).sort((a,b)=>(PARTS.indexOf(a[0].part)-PARTS.indexOf(b[0].part))||(oi(a[0],a[1])-oi(b[0],b[1]))).map(x=>x[0]);
for(const e of X.ENTRIES)if(PARTS.indexOf(e.part)<0)throw new Error('편 이름 확인: '+e.id+' '+e.part);
const TOC_GEN=PARTS.map(p=>({part:p,items:ENTRY_ORDER.filter(e=>e.part===p).map(e=>e.id)})).filter(g=>g.items.length);
const head=(title,desc)=>`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="index,follow">`;
fs.writeFileSync(SITE+'/app.html',head('상업등기 길잡이 · 사례로 쓰는 상업등기 신청서','등기를 고르고 사안 조건을 누르면 첨부서류·공과금·기한·신청서 작성례가 나오는 상업등기 실무 프로그램')+
`<style>${css}</style></head><body><div class="app"><aside id="toc"></aside><main id="main"></main></div><div class="toast" id="toast"></div><div id="zoom"></div>
<script>var CONFIG=${JSON.stringify({repo:CONFIG.repo,pdf:CONFIG.pdf,ver:CONFIG.version})};var LIB=${JSON.stringify(LIB)};var TOC_GEN=${JSON.stringify(TOC_GEN)};</script>
<script>${core}</script><script>${paid}</script><script>${app}</script></body></html>`);

// 4) 소개 페이지(index.html)
const COVERED=new Set(Object.values(X.CASES).flat().flatMap(c=>((c.formName||X.BYID[c.entry].formName||'').match(/제[\d-]+호/g)||[]))).size;
const AC=Object.values(X.CASES).flat(),nCo=new Set(AC.map(c=>c.company.split(' → ')[0])).size,nImg=AC.reduce((a,c)=>a+c.images.length,0),nWrit=AC.reduce((a,c)=>a+c.writs.length,0),nEnt=X.ENTRIES.filter(e=>!e.static).length;
const caseList=Object.values(X.CASES).flat().sort((a,b)=>a.no-b.no).map(c=>`<li><b>사례 ${c.no}</b> ${c.title} <span class="muted">· ${c.company}</span></li>`).join('');
fs.writeFileSync(SITE+'/index.html',head('사례로 쓰는 상업등기 신청서 — 무료 전자책 + 상업등기 길잡이 프로그램','가상 회사 사례 59개와 대법원 양식 작성례로 배우는 상업등기 실무서와, 조건별 첨부서류·공과금·기한을 계산하는 프로그램을 무료로 공개합니다')+
`<style>${css}
.land{max-width:860px;margin:0 auto;padding:28px 18px 60px}
.hero h1{font-size:30px;line-height:1.25;letter-spacing:-.6px;margin:8px 0 10px}
.hero p.lead{font-size:16.5px;color:var(--ink2);margin:0 0 16px}
.kicker{font-size:13px;font-weight:800;color:var(--accent);letter-spacing:.3px}
.btn.big{font-size:16px;padding:11px 18px;border-radius:12px;text-decoration:none;display:inline-block;margin:4px 6px 4px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin:14px 0}
.grid .card{padding:14px}
.grid .card b{display:block;margin-bottom:4px}
.land h2{font-size:21px;margin:34px 0 10px;letter-spacing:-.3px}
.muted{color:var(--muted)}
.free{font-size:11px;font-weight:700;background:var(--ok-soft);color:var(--ok);border-radius:6px;padding:0 5px}
.price{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
.price .card{padding:16px}
.price .amt{font-size:24px;font-weight:800;margin:4px 0}
.pending{color:var(--muted);font-weight:600}
.preview{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;max-width:520px}
.preview img{width:100%;border:1px solid var(--line);border-radius:8px;background:#fff}
ol.cases{padding-left:0;list-style:none}ol.cases li{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:6px}
.faq dt{font-weight:700;margin-top:12px}.faq dd{margin:4px 0 0;color:var(--ink2)}
</style></head><body><div class="land">
<section class="hero"><div class="kicker">상업등기 실무 · 2026. 11. 21. 기준 · 무료 공개</div>
<h1>사례로 쓰는 상업등기 신청서</h1>
<p class="lead">가상 회사 ${nCo}곳의 사례 ${AC.length}개를 따라가며 대법원 양식으로 신청서를 채워 보는 전자책과, 등기를 고르고 조건을 누르면 첨부서류·등록면허세·신청수수료·등기 기한이 나오는 길잡이 프로그램을 모두 무료로 공개합니다. 회원가입이나 이용코드 없이 바로 쓰고, 책은 PDF로 내려받습니다.</p>
<a class="btn primary big" href="app.html">프로그램 열기</a><a class="btn big" href="${CONFIG.pdf}">책 PDF 내려받기</a><a class="btn big" href="${CONFIG.repo}" rel="noopener">GitHub</a></section>

<h2>무엇이 들어 있나</h2>
<div class="grid">
<div class="card"><b>조건별 첨부서류</b>중임·사임·관할 외 이전·제3자배정 같은 조건을 누르면 그 사안의 서류만 남고, 서류마다 누가 준비하는지와 근거 조문이 붙습니다.</div>
<div class="card"><b>공과금과 기한 계산</b>대도시 중과, 최저세액, 방문·전자신청 수수료, 초일 산입과 주말·공휴일 이월까지 반영해 마지막 날을 계산합니다.</div>
<div class="card"><b>대법원 양식 작성례</b>인터넷등기소 공식 양식에 가상 사례를 채운 신청서 이미지 ${nImg}쪽과 의사록·통지서·공고문 등 서식 작성례 ${nWrit}개를 담았습니다.</div>
<div class="card"><b>양식 찾기</b>대법원 법인등기 신청서 양식 ${LIB.forms.length}종을 이름이나 첨부서류로 찾고, 첨부서면란과 등기신청안내 ${Object.keys(LIBG).length}종, 첨부서면 예시 ${LIB.examples.length}종을 바로 볼 수 있습니다.</div>
<div class="card"><b>보정 포인트</b>중임일을 결의일로 적는 실수, 잔고증명 기준, 관할 외 이전의 한 곳 신청(2024. 9. 20. 개정) 등 자주 돌아오는 부분을 짚습니다.</div>
</div>

<h2>담긴 사례 (${nEnt}개 등기 · ${AC.length}개 사례, 주식회사·유한회사 법인등기 양식 ${COVERED}종 작성례)</h2><ol class="cases">${caseList}</ol>
<div class="preview"><img src="img/case1_1.jpg" alt="사례 1 신청서 작성례 1쪽"><img src="img/case1_2.jpg" alt="사례 1 신청서 작성례 2쪽"></div>
<p class="muted">사례 1 작성례. 회사·사람·금액은 모두 가상입니다.</p>

<h2 id="download">내려받기</h2>
<div class="price">
<div class="card"><b>본책</b><div class="amt">PDF</div><ul class="plain"><li>사례 ${AC.length}개 · 신청서 작성례 · 부록 A~E</li><li><a href="${CONFIG.pdf}">사례로 쓰는 상업등기 신청서 내려받기</a></li></ul></div>
<div class="card"><b>별책 양식집</b><div class="amt">PDF</div><ul class="plain"><li>법인등기 신청서 양식 ${LIB.forms.length}종 · 첨부서면란 색인</li><li><a href="${CONFIG.byeol}">별책 양식집 내려받기</a></li></ul></div>
</div>
<p class="muted">책과 원고는 <a href="${LIC.url}" rel="noopener">${LIC.name}(${LIC.short})</a>로, 프로그램 코드는 MIT 라이선스로 공개합니다. 지은이와 책 이름을 밝히면 비영리 목적으로 자유롭게 복제·배포·수정할 수 있습니다. 원고와 소스는 <a href="${CONFIG.repo}" rel="noopener">GitHub</a>에 있습니다.</p>

<h2>자주 묻는 질문</h2><dl class="faq">
<dt>정말 전부 무료인가요?</dt><dd>네. 프로그램의 모든 편과 사례 ${AC.length}개, 작성례 이미지, 양식 찾기, 책 PDF까지 회원가입이나 이용코드 없이 씁니다.</dd>
<dt>내 사안에 그대로 써도 되나요?</dt><dd>조건을 바꿔 첨부서류·공과금·기한을 확인하는 데 쓰되, 실제 신청 전에는 관할 등기소 안내와 최신 법령·양식을 다시 확인하세요.</dd>
<dt>법령이 바뀌면요?</dt><dd>바뀐 내용은 GitHub 저장소에 고쳐 올리고, 화면과 책에 기준일을 표시합니다.</dd>
<dt>틀린 곳을 발견하면요?</dt><dd><a href="${CONFIG.repo}/issues" rel="noopener">GitHub 이슈</a>로 알려 주세요.</dd>
</dl>

<h2>알려 드립니다</h2>
<p class="muted">이 책과 프로그램은 2026. 11. 21. 현재 법령·규칙·선례와 대법원 인터넷등기소 신청서 안내를 바탕으로 한 일반 정보입니다. 등기서류 작성이나 제출을 대행하는 서비스가 아니며, 개별 사건은 관할 등기소나 법무사·변호사에게 확인하세요. 신청서 양식의 출처는 대법원 인터넷등기소입니다.</p>
</div></body></html>`);
fs.writeFileSync(SITE+'/_headers','/app.html\n  Cache-Control: no-cache\n');
fs.writeFileSync(SITE+'/.nojekyll','');
fs.writeFileSync(SITE+'/robots.txt','User-agent: *\nAllow: /\n');

// 5) 전자책 HTML (같은 원고에서 생성)
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const rv=h=>h.replace(/\[검토(:[^\]]*)?\]/g,(m,a)=>`<span class="rv">검토${a||''}</span>`);
const fmt=t=>rv(esc(t)).replace(/\n/g,'<br>');
const allCases=Object.values(X.CASES).flat().sort((a,b)=>a.no-b.no);
let chapters='',toc='',lastPart='';
// 4차 검토본 정리: 일반 이론·정의 위주의 해설은 빼고, 사례의 서류·기한·공과금·작성례와 바로 이어지는 해설만 남긴다([검토]가 든 해설은 그대로 둔다)
const EX_DROP=new Set(['무엇을 등기하나','대표이사는 누가 정하나','왜 등기하나','누가 정하나','관할이 바뀌는 이전','기간','등록면허세','어디에 신청하나','무상증자','주식배당','전환주식','감자의 세 가지 방법','단주','분할과 병합','전환사채','신주인수권부사채','이익참가부사채','전환형 조건부자본증권','발기설립이란','모집설립이란','왜 하나','수권주식','무액면주식','부여받을 수 없는 사람','분할의 종류','분할합병','조직변경','해산 사유','청산인','기간 점검','회사계속','유한회사','본점 이전','유한회사 이사','대표이사','증자','감자','유한회사 합병','해산','청산종결','계속']);
const exKeep=(x,s)=>/\[검토/.test(x.ps.join(''))||!(EX_DROP.has(x.h)||(x.h==='출자전환·현물출자'&&s.pay!=='inkind'));
// 근거는 사례별 핵심 2~3개(기본 법령 + 상업등기규칙·법 + 선례·예규·판례)만
const keyBasis=B=>{const idx=[0];const add=re=>{const i=B.findIndex((b,j)=>!idx.includes(j)&&re.test(b[0]));if(i>=0)idx.push(i);};
  add(/상업등기(규칙|법)|비송사건/);add(/선례|예규|판결|결정/);
  for(let j=0;idx.length<Math.min(3,B.length)&&j<B.length;j++)if(!idx.includes(j))idx.push(j);
  B.forEach((b,j)=>{if(/\[검토/.test(b[0])&&!idx.includes(j))idx.push(j);});
  return idx.filter(j=>j<B.length).sort((a,b)=>a-b).map(j=>B[j]);};
// 작성례 이미지의 양식 번호(make_forms 단계에서 기록)
const formLabel=n=>{try{return fs.readFileSync(B+'/forms_book/'+n.replace(/\.jpg$/,'.txt'),'utf8').trim();}catch(e){return '';}};
const formCases={};
for(const c of allCases)for(const n of c.images){const m=formLabel(n).match(/제([\d-]+)호/);if(m)(formCases[m[1]]=formCases[m[1]]||new Set()).add(c.no);}
const natNo=s=>String(s).split('-').map(x=>x.padStart(4,'0')).join('-');
const PG=k=>`<b class="pg" data-k="${k}">000</b>`;
for(const c of allCases){
  const e=X.BYID[c.entry],s0={...e.defaults,...c.preset},s=X.eff(e,s0);
  const docs=e.docs(s),tx=e.tax(s),dli=e.dl(s),dd=X.deadline(dli.base||s.date,dli.include),al=e.alerts?e.alerts(s):[];
  const total=tx.lines?tx.lines.reduce((a,l)=>a+l[1],0):null;
  let part='';
  if(e.part!==lastPart){toc+=`<li class="tp">${esc(e.part)}</li>`;part=`<div class="partttl${lastPart?'':' first'}">${esc(e.part)}</div>`;lastPart=e.part;}
  toc+=`<li><span>사례 ${c.no}. ${esc(c.title)}<small>${esc(e.title)}</small></span>${PG('c'+c.no)}</li>`;
  const ex=e.explain(s).filter(x=>exKeep(x,s));
  // '자주 보정되는 부분과 실무 메모' 절은 책에서 전부 뺀다(저자 결정, 다른 곳으로 옮기지 않음)
  let k=0;const H=t=>`<h2>${++k}. ${t}</h2>`;
  // 양식 표기 단일화: 이 사례의 작성례에 실제로 쓴 양식만 적는다
  const usedNos=[...new Set(c.images.map(n=>(formLabel(n).match(/제([\d-]+)호/)||[])[1]).filter(Boolean))];
  const formStr=usedNos.length?usedNos.map(no=>{const f=LIBSRC.forms.find(f=>f.no===no);return `[양식 제${no}호]`+(f?' '+f.title:'');}).join(' · '):(c.formName||e.formName||'');
  const figs=c.images.map((n,i)=>{const b=n.replace(/\.jpg$/,''),lab=formLabel(n);
    return ['a','b'].map((p,j)=>`<figure class="fp"><figcaption><span class="wm">작성례 · 가상 사례 · 실습용</span>사례 ${c.no} 신청서 ${i+1}쪽 ${j?'아래':'위'} 부분${lab?' · 양식: 대법원 인터넷등기소 '+esc(lab):''}</figcaption><img src="../forms_book/${b}_${p}.jpg"></figure>`).join('');}).join('');
  chapters+=`${part}<section class="case"><div class="chead"><div class="chno">사례 ${c.no}</div><h1>${esc(c.title)}</h1><p class="where">${esc(e.part)} · ${esc(e.title)} · ${esc(formStr)}</p></div>
${H('사례 개요')}<table>${c.facts.map(f=>`<tr><th>${esc(f[0])}</th><td>${esc(f[1])}</td></tr>`).join('')}</table><p>${fmt(c.story)}</p>
${H('등기 기한')}<p><b>${dd?X.fmtD(dd.dt)+'까지':''}</b> — ${fmt(dli.note)} ${fmt(dli.basis)}. ${fmt(dli.fine)}</p>
${al.length?'<div class="box">'+al.map(a=>'<p>'+rv(a)+'</p>').join('')+'</div>':''}
${H('필요서류')}<table class="docs"><tr><th>서류</th><th>준비</th><th>확인할 점 · 근거</th></tr>${docs.map((d,i)=>`<tr><td><b>${i+1}. ${esc(d.n)}</b>${d.tags.length?' <span class="tag">'+d.tags.join(' ')+'</span>':''}</td><td>${esc(d.who)}</td><td>${fmt(d.note)}${d.basis?'<div class="basis">'+fmt(d.basis)+'</div>':''}</td></tr>`).join('')}</table>
${H('공과금')}${tx.lines?`<table>${tx.lines.map(l=>`<tr><td>${esc(l[0])}<div class="basis">${fmt(l[2])}</div></td><td class="n">${X.won(l[1])}</td></tr>`).join('')}<tr class="tot"><td>합계(대리인 보수 제외)</td><td class="n">${X.won(total)}</td></tr></table><ul>${tx.extra.map(x=>'<li>'+fmt(x)+'</li>').join('')}</ul>`:''}
${H('신청서 작성례')}<p class="basis">대법원 인터넷등기소 ${esc(formStr)}에 이 사례를 채운 것입니다. 회사·사람·금액은 가상입니다. 글자가 잘 보이도록 신청서 한 쪽을 위·아래 두 부분으로 나누어 실었습니다.</p>
<div class="box"><b>이 사례의 첨부서면</b>(신청서 첨부서면란에 적은 것과 같습니다)${X.caseAttach(c).map((g,gi,A)=>(A.length>1?'<p><b>'+esc(g.title)+'</b></p>':'')+'<ul>'+g.items.map(it=>'<li>'+esc(X.attachText(it))+'</li>').join('')+'</ul>').join('')}</div>
${figs}
${H('의사록 등 작성례')}${c.writs.map(w=>`<h3>${esc(w.t)}</h3><pre>${esc(w.x)}</pre>`).join('')}
${ex.length?H('해설')+ex.map(x=>`<h3>${esc(x.h)}</h3>${x.ps.map(p=>'<p>'+fmt(p)+'</p>').join('')}`).join(''):''}
${H('근거')}<ul class="bs">${keyBasis(e.basis).map(b=>'<li>'+esc(b[0])+'</li>').join('')}</ul></section>`;
}
const fees=X.BYID.fees.html(),taxes=X.BYID.taxes.html();
// 부록 C: 사례에 쓰인 양식만 + 나머지 양식 찾는 방법
const usedForms=LIBSRC.forms.filter(f=>formCases[f.no]).sort((a,b)=>natNo(a.no)<natNo(b.no)?-1:1);
const appC=`<section class="app"><div class="chead"><div class="chno">부록 C</div><h1>사례에 쓰인 신청서 양식 ${usedForms.length}종</h1></div><p>이 책의 사례 ${allCases.length}개에 쓰인 대법원 인터넷등기소 법인등기 신청서 양식입니다. 작성례는 오른쪽 사례에 있습니다.</p><table class="lib"><tr><th>양식</th><th>양식 이름</th><th>사례</th></tr>${usedForms.map(f=>`<tr><th>제${esc(f.no)}호</th><td>${esc(f.title)}</td><td>${[...formCases[f.no]].sort((a,b)=>a-b).join(', ')}</td></tr>`).join('')}</table>
<h3>나머지 양식 찾기</h3><p>법인등기 신청서 양식은 모두 ${LIBSRC.forms.length}종입니다. 이 책의 사례에 쓰이지 않은 ${LIBSRC.forms.length-usedForms.length}종은 아래에서 찾습니다.</p><ul class="plain"><li><b>길잡이 프로그램</b> 부록 › 법인등기 신청서 양식 찾기: 양식 이름이나 첨부서류(예: 사원총회, 합병)로 찾고, 빈 양식·첨부서면란·공식 안내를 바로 봅니다.</li><li><b>별책 양식집</b>: ${LIBSRC.forms.length}종의 빈 양식을 분류별로 묶고 양식마다 첨부서면란을 정리했습니다.</li><li><b>대법원 인터넷등기소</b>(www.iros.go.kr): 실제로 신청하기 전에는 이곳에서 최신 양식을 내려받아 씁니다.</li></ul></section>`;
// 부록 D: 등기신청안내 전문 대신, 사례에 쓰인 양식의 핵심 기재 요령(등기의 목적·사유·등기할 사항)만
const guideForms=LIBSRC.forms.filter(f=>f.sections.length),usedG=guideForms.filter(f=>formCases[f.no]).sort((a,b)=>natNo(a.no)<natNo(b.no)?-1:1),otherG=guideForms.filter(f=>!formCases[f.no]);
const gKeep=p=>/^[④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮]/.test(p)&&!/^[④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮]\s*(등록면허세|첨부서면|신청인)/.test(p);
const appD=`<section class="app"><div class="chead"><div class="chno">부록 D</div><h1>등기신청안내 요약 — 사례별 핵심 기재 요령</h1></div><p>대법원 인터넷등기소는 법인등기 양식 ${guideForms.length}종에 등기신청안내를 붙여 두었습니다. 여기에는 이 책의 사례에 쓰인 ${usedG.length}종에서 「등기신청서 기재 요령」의 등기의 목적·등기의 사유·등기할 사항 부분만 옮겼습니다. 개요, 관할, 첨부서면, 편철 순서, 과태료 같은 나머지 안내는 인터넷등기소의 각 양식 안내(원문)나 프로그램의 양식 찾기에서 봅니다. 사례마다 필요한 서류와 기한은 각 사례에 정리했습니다.</p>
${usedG.map(f=>{const s=f.sections.find(x=>x.h==='등기신청서 기재 요령');const ps=(s?s.ps:[]).filter(gKeep);return `<div class="gd"><h3>[양식 제${esc(f.no)}호] ${esc(f.title)}<small>사례 ${[...formCases[f.no]].sort((a,b)=>a-b).join(', ')}</small></h3><ul>${ps.map(p=>'<li>'+esc(p)+'</li>').join('')}</ul></div>`;}).join('')}
<p class="basis">사례에 쓰이지 않은 양식의 안내 ${otherG.length}종(${otherG.map(f=>'제'+esc(f.no)+'호 '+esc(f.title)).join(', ')})은 인터넷등기소 원문을 보세요. 출처: 대법원 인터넷등기소 등기신청안내.</p></section>`;
// 부록 E: 사례와 이어지는 공식 예시만
const EXRE={'기간단축동의서':/기간단축|기간 단축/,'변제영수증':/변제/,'사임서':/사임서/,'신주인수청구서':/신주인수청구서/,'위임장':/^위임장/,'이사회의사록':/이사회 ?의사록/,'주주총회의사록':/주주총회 ?의사록/,'진술서':/진술서/,'최고서':/최고/,'취임승낙서':/취임승낙서/};
const exCases=x=>{const k=Object.keys(EXRE).find(k=>x.title.replace(/\s/g,'').startsWith(k));if(!k)return [];return allCases.filter(c=>X.caseAttach(c).some(g=>g.items.some(it=>EXRE[k].test(it.n)))).map(c=>c.no);};
const exUsed=LIBSRC.examples.map(x=>({x,cs:exCases(x)})).filter(o=>o.cs.length);
const appE=`<section class="app"><div class="chead"><div class="chno">부록 E</div><h1>첨부서면 공식 예시 ${exUsed.length}종</h1></div><p>대법원 인터넷등기소가 제공하는 첨부서면 예시 가운데 이 책의 사례에 나오는 서면만 실었습니다.</p>${exUsed.map(({x,cs})=>`<div class="exi"><h3>${esc(x.title)}<small>사례 ${cs.length>8?cs.slice(0,8).join(', ')+' 등 '+cs.length+'개':cs.join(', ')}</small></h3><div class="blanks ex">${x.images.map(n=>`<img src="../blank/${n}">`).join('')}</div></div>`).join('')}</section>`;
const appT=[['a','부록 A. 등기신청수수료 기준표'],['b','부록 B. 법인등기 등록면허세 기준표'],['c',`부록 C. 사례에 쓰인 신청서 양식 ${usedForms.length}종`],['d','부록 D. 등기신청안내 요약 — 사례별 핵심 기재 요령'],['e',`부록 E. 첨부서면 공식 예시 ${exUsed.length}종`]];
fs.writeFileSync(BOOK+'/book.html',`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>사례로 쓰는 상업등기 신청서</title><style>
@page{size:A4;margin:14mm 16mm 14mm 16mm;@bottom-center{content:counter(page);font-size:9pt;color:#666}}
body{font:10.5pt/1.65 "Noto Sans CJK KR","Noto Sans KR",sans-serif;color:#1c2230;word-break:keep-all;orphans:3;widows:3}
h1{font-size:19pt;line-height:1.3;margin:2mm 0 2mm;letter-spacing:-.3px;break-after:avoid}h2{font-size:13pt;margin:6mm 0 2mm;border-bottom:1.5px solid #1f5fa8;padding-bottom:1mm;color:#1f5fa8;break-after:avoid}h3{font-size:11pt;margin:4mm 0 1.5mm;break-after:avoid}
h3 small,ol.toc small{font-weight:400;color:#777;font-size:8pt;margin-left:2mm}
.ch{break-before:page}.chno{display:inline-block;background:#1f5fa8;color:#fff;font-weight:700;border-radius:3px;padding:.3mm 2.5mm;font-size:10pt}.where{color:#666;margin:0}
.partttl{break-before:auto;margin:12mm 0 0;font-size:15pt;font-weight:800;color:#1b3a6b;border-bottom:3px double #1b3a6b;padding-bottom:1mm;break-after:avoid}.partttl.first{break-before:page;margin-top:0}
section.case{margin-top:9mm;padding-top:3mm;border-top:2px solid #1f5fa8}.partttl+section.case{margin-top:4mm;border-top:0}.chead{break-inside:avoid;break-after:avoid}
section.app{margin-top:10mm;padding-top:3mm;border-top:2px solid #1f5fa8}
table{width:100%;border-collapse:collapse;margin:2mm 0;font-size:9.5pt}tr{break-inside:avoid}th,td{border:1px solid #cfd4dc;padding:1.6mm 2mm;text-align:left;vertical-align:top}th{background:#f1f3f6;width:24%}
table.docs th{width:auto}table.docs td:first-child{width:30%}table.docs td:nth-child(2){width:16%}
td.n{text-align:right;white-space:nowrap;font-weight:700}tr.tot td{font-weight:800;background:#f6f8fb}
.basis{color:#6b7280;font-size:8.5pt;margin-top:.8mm}.tag{font-size:8pt;color:#a8402c;font-weight:700}
.rv{background:#fdf1d3;color:#7d5200;font-size:8.5pt;font-weight:700;padding:0 1mm;border-radius:1mm}
.box{background:#fdf6e3;border-left:3px solid #d99a00;padding:2mm 3mm;margin:2mm 0}.box p{margin:1mm 0}
figure.fp{break-inside:avoid;margin:2mm 0 3mm;text-align:center}figure.fp img{display:inline-block;max-width:100%;max-height:120mm;width:auto;height:auto;border:1px solid #c5cad3}figure.fp figcaption{text-align:left}figure.fp figcaption{font-size:8pt;color:#555;margin:0 0 1mm}
.wm{display:inline-block;color:#a8402c;border:1px solid #a8402c;border-radius:1mm;padding:0 1.2mm;margin-right:2mm;font-weight:700}
pre{white-space:pre-wrap;font:9pt/1.6 "Noto Sans Mono CJK KR",monospace;background:#f6f7f9;border:1px solid #e2e5ea;border-radius:2mm;padding:3mm}
ul.bs{font-size:9.5pt}
.cover{height:250mm;display:flex;flex-direction:column;justify-content:center}.cover h1{font-size:30pt}.cover .sub{font-size:14pt;color:#465062}.cover .meta{margin-top:20mm;color:#465062}
.draft{display:inline-block;border:1.5px solid #a8402c;color:#a8402c;font-weight:700;padding:1mm 3mm;border-radius:2mm}
ol.toc{list-style:none;padding:0;margin:2mm 0;font-size:9.5pt;line-height:1.45}ol.toc li{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px dotted #bbb;padding:.7mm 0}ol.toc li b.pg{font-weight:600;min-width:9mm;text-align:right;flex:none}
.toc li.tp{display:block;border:0;font-weight:700;color:#1b3a6b;margin-top:2.5mm;padding-bottom:.3mm}
.plain li{margin:1mm 0}
.blanks{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin:2mm 0}.blanks img{width:100%;border:1px solid #ccc}.blanks.ex{grid-template-columns:repeat(2,1fr);max-width:130mm}.exi{break-inside:avoid}
table.lib th{width:13%;white-space:nowrap}table.lib td{font-size:9pt}table.lib td:last-child{width:16%}
.gd{break-inside:avoid}.gd ul{font-size:9pt;margin:1mm 0 3mm}.gd li{margin:.6mm 0}
.colophon{margin-top:12mm;padding-top:3mm;border-top:1px solid #bbb;font-size:8.5pt;color:#555;break-inside:avoid}
</style></head><body>
<section class="cover"><div class="draft">완전체 · 무료 공개판</div><h1>사례로 쓰는<br>상업등기 신청서</h1><div class="sub">주식회사·유한회사 법인등기 · 임원부터 합병·분할·청산까지 · 사례 ${AC.length}개</div>
<div class="meta">2026. 11. 21. 현재 법령·규칙·선례 기준<br>지은이 박성준<br>무료 공개판 · 상업등기 길잡이 프로그램과 함께</div></section>
<section class="ch"><h1>일러두기</h1><ul class="plain">
<li>이 책은 2026년 11월 21일 현재의 법령·규칙·등기예규·선례와 대법원 인터넷등기소 신청서 안내를 기준으로 썼습니다. 상업등기규칙은 2026년 11월 3일 시행본, 신청수수료는 「등기사항증명서 등 수수료규칙」(2025. 8. 1. 시행) 기준입니다.</li>
<li>사례의 회사·사람·날짜·금액은 모두 가상이고, 신청서 작성례는 인터넷등기소 공식 양식에 가상 사례를 채운 것입니다. 글자가 잘 보이도록 신청서 한 쪽을 위·아래 두 부분으로 나누어 실었습니다.</li>
<li>이 책과 프로그램은 일반적인 실무 정보이며 개별 사건의 법률 자문이나 등기서류 작성·제출 대행이 아닙니다.</li></ul>
<h1>프로그램 이용 안내</h1><p>상업등기 길잡이 프로그램은 <b>${CONFIG.siteUrl.replace(/^https:\/\//,'')}</b>에서 회원가입이나 이용코드 없이 누구나 무료로 쓸 수 있습니다. 프로그램에서는 사례의 조건을 바꿔 내 사안의 첨부서류·공과금·기한을 바로 확인할 수 있습니다. 이 책과 프로그램의 원고·소스는 <b>${CONFIG.repo.replace(/^https:\/\//,'')}</b>에 공개되어 있고, 틀린 곳 제보도 그곳에서 받습니다.</p></section>
<section class="ch"><h1>차례</h1><ol class="toc">${toc}<li class="tp">부록</li>${appT.map(([k,t])=>`<li><span>${esc(t)}</span>${PG('app'+k)}</li>`).join('')}</ol></section>
${chapters}
<section class="app"><div class="chead"><div class="chno">부록 A</div><h1>등기신청수수료 기준표</h1></div>${fees}</section>
<section class="app"><div class="chead"><div class="chno">부록 B</div><h1>법인등기 등록면허세 기준표</h1></div>${taxes}</section>${appC}${appD}${appE}
<div class="colophon"><b>판권</b><br>사례로 쓰는 상업등기 신청서 · 완전체 무료 공개판(${CONFIG.edition})<br>지은이 박성준 · 2026. 11. 21. 기준<br>신청서 양식 출처: 대법원 인터넷등기소<br>이 책은 ${LIC.name}(${LIC.short})로 공개합니다. 지은이와 책 이름을 밝히면 비영리 목적으로 자유롭게 복제·배포·수정할 수 있습니다. ${LIC.url.replace(/^https:\/\//,'')}</div>
</body></html>`);
// 3) 별책: 법인등기 신청서 양식집(빈 양식 + 첨부서면란)
{
  const FL=LIBSRC.forms,nImg=FL.reduce((a,f)=>a+(f.img||[]).length,0);
  const grp=LIB.groups.map(g=>({g,fs:FL.map((f,i)=>({f,i})).filter(x=>x.f.group===g)}));
  const toc=grp.map(x=>`<li><span>${esc(x.g)}</span><i>${x.fs.length}종</i></li>`).join('');
  const body=grp.map(x=>`<section class="ch grp"><div class="chno">별책</div><h1>${esc(x.g)}</h1><ol class="idx">${x.fs.map(y=>`<li>${y.f.no?'[제'+esc(y.f.no)+'호] ':''}${esc(y.f.title)}${y.f.sections.length&&formCases[y.f.no]?' <span class="tag">안내 요약: 본책 부록 D</span>':''}</li>`).join('')}</ol></section>`+
    x.fs.map(({f})=>`<section class="ch form"><div class="hd"><span class="chno">${esc(x.g)}</span><h2>${f.no?'[양식 제'+esc(f.no)+'호] ':''}${esc(f.title)}</h2>${f.attach.length?'<div class="att"><b>첨부서면란</b> '+f.attach.map(esc).join(' · ')+'</div>':''}</div>${(f.img||[]).map((n,j)=>`<figure class="${j?'pg':'first'}"><img src="../lib/${n}"><figcaption>${f.no?'제'+esc(f.no)+'호 ':''}${j+1}/${f.img.length}쪽 · 양식: 대법원 인터넷등기소</figcaption></figure>`).join('')}</section>`).join('')).join('');
  fs.writeFileSync(BOOK+'/byeol.html',`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>별책 — 법인등기 신청서 양식집</title><style>
@page{size:A4;margin:14mm 14mm 14mm 14mm;@bottom-center{content:counter(page)}}
body{font:10pt/1.6 "Noto Sans CJK KR","Noto Sans KR",sans-serif;color:#1c2230;word-break:keep-all}
.ch{page-break-before:always}.chno{display:inline-block;background:#1f5fa8;color:#fff;font-weight:700;border-radius:3px;padding:.2mm 2mm;font-size:8.5pt}
h1{font-size:18pt;margin:3mm 0}h2{font-size:12pt;margin:1.5mm 0 1mm}.att{font-size:8pt;color:#465062;line-height:1.5}.tag{font-size:7.5pt;color:#a8402c}
.hd{border-bottom:1.5px solid #1f5fa8;padding-bottom:1.5mm;margin-bottom:2mm}
figure{margin:0;text-align:center}figure img{max-width:100%;border:1px solid #ccc}figure.first img{max-height:205mm}figure.pg{page-break-before:always}figure.pg img{max-height:255mm}
figcaption{font-size:7.5pt;color:#777}ol.idx{columns:2;font-size:9pt;padding-left:5mm}ol.toc{list-style:none;padding:0}ol.toc li{display:flex;justify-content:space-between;border-bottom:1px dotted #bbb;padding:1.5mm 0}ol.toc li i{color:#666;font-style:normal}
.cover{height:250mm;display:flex;flex-direction:column;justify-content:center}.cover h1{font-size:28pt}.draft{display:inline-block;border:1.5px solid #a8402c;color:#a8402c;font-weight:700;padding:1mm 3mm;border-radius:2mm}
</style></head><body>
<section class="cover"><div class="draft">완전체 · 무료 공개판</div><h1>사례로 쓰는 상업등기 신청서<br>별책 · 법인등기 신청서 양식집</h1><p style="font-size:13pt;color:#465062">대법원 인터넷등기소 법인등기 신청서 양식 ${FL.length}종 · 빈 양식 ${nImg}쪽 · 첨부서면란 색인</p><p style="margin-top:18mm;color:#465062">2026. 11. 20. 내려받은 공식 양식 기준<br>지은이 박성준</p></section>
<section class="ch"><h1>일러두기</h1><ul><li>대법원 인터넷등기소가 제공하는 법인등기 신청서 양식 ${FL.length}종을 분류별로 모았습니다. 양식마다 첨부서면란에 인쇄된 서면을 맨 위에 옮기고, 이어서 빈 양식 전체를 실었습니다.</li><li>"안내 요약: 본책 부록 D" 표시가 있는 ${FL.filter(f=>f.sections.length&&formCases[f.no]).length}종은 공식 등기신청안내의 핵심 기재 요령을 본책 부록 D에 요약했습니다. 전문은 인터넷등기소 원문을 보세요.</li><li>양식은 바뀔 수 있으니 실제 신청 전에는 인터넷등기소에서 최신 양식을 내려받아 쓰세요. 프로그램의 "법인등기 신청서 양식 찾기"에서 같은 양식을 이름이나 서류로 찾을 수 있습니다.</li><li>이 별책은 일반적인 실무 정보이며 등기서류 작성·제출 대행이 아닙니다.</li></ul><h1>차례</h1><ol class="toc">${toc}</ol></section>
${body}</body></html>`);
}
console.log('built',{app:fs.statSync(SITE+'/app.html').size,index:fs.statSync(SITE+'/index.html').size,img:fs.readdirSync(SITE+'/img').length,ver:CONFIG.version});
