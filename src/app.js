/* ===== 화면 ===== */
var ST={},TAB={},CK={};
var TOC=(typeof TOC_GEN!=='undefined')?TOC_GEN:[
  {part:'제1편 임원',items:['officer','repaddr']},
  {part:'제2편 본점·지점',items:['hq','branch']},
  {part:'제3편 자본·주식',items:['rights','~무상증자·주식배당','~자본금 감소','~전환사채·신주인수권부사채']},
  {part:'제5편 설립',items:['found','~모집설립']},
  {part:'제6편 정관 변경',items:['arts','~발행할 주식의 총수·종류주식','~1주의 금액(액면분할)']},
  {part:'제6편 외국인투자기업',items:['~외투기업 설립','~외투기업 증자','~외국인 임원']},
  {part:'제8편 해산·청산·계속',items:['dissolve','liqend','~회사 계속·휴면회사']},
  {part:'부록',items:['fees','taxes','forms']}
];
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){return null;}}
try{CK=JSON.parse(ls('rg-ck')||'{}')||{};}catch(e){CK={};}
function saveCK(){ls('rg-ck',JSON.stringify(CK));}
function st(id){if(!ST[id]){var d=BYID[id].defaults,o={};for(var k in d)o[k]=d[k];ST[id]=o;}return ST[id];}
function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function rv(h){return h.replace(/\[검토(:[^\]]*)?\]/g,function(m,a){return '<span class="rv">검토'+(a||'')+'</span>';});}
function fmt(t){return rv(esc(t)).replace(/\n/g,'<br>');}
function lab(c,s){return typeof c.l==='function'?c.l(s):c.l;}
function imgSrc(n){return 'img/'+n;}
var $=function(id){return document.getElementById(id);};
function meta(id){return BYID[id];}

function renderAccess(){
  var el=$('access');if(!el)return;
  el.innerHTML='<span class="ok">● 모두 무료</span> · <a href="'+(CONFIG.repo||'#')+'" rel="noopener">GitHub</a>'+(CONFIG.pdf?' · <a href="'+CONFIG.pdf+'">책 PDF</a>':'');
}

function renderTOC(active){
  var h='<div class="brand"><a href="index.html" class="home">‹ 소개</a><h1>상업등기 길잡이</h1><p>『사례로 쓰는 상업등기 신청서』 · 2026. 11. 21. 기준</p><div id="access" class="access"></div></div>';
  h+='<div class="search"><input id="q" type="search" placeholder="찾기: 중임, 본점, 증자, 설립…" autocomplete="off"></div>';
  TOC.forEach(function(g){
    h+='<div class="grp"><h2>'+g.part+'</h2>';
    g.items.forEach(function(it){
      if(it.charAt(0)==='~'){h+='<div class="item soon" data-kw="'+esc(it.slice(1))+'"><div class="t">'+esc(it.slice(1))+'</div></div>';return;}
      var e=meta(it),cs=(CASES[it]||[]).map(function(c){return '사례 '+c.no;}).join(', ');
      h+='<a class="item'+(active===it?' on':'')+'" href="#'+it+'" data-kw="'+esc(e.title+' '+e.sub+' '+e.kw)+'"><div class="t">'+esc(e.title)+'</div><div class="s">'+esc(e.sub)+(cs?' · '+cs:'')+'</div></a>';
    });
    h+='</div>';
  });
  var q=$('q'),val=q?q.value:'';
  $('toc').innerHTML=h;renderAccess();
  var nq=$('q');nq.value=val;filterTOC(val);
  nq.addEventListener('input',function(){filterTOC(nq.value);});
}
function filterTOC(v){
  v=(v||'').trim();
  document.querySelectorAll('#toc .grp').forEach(function(g){
    var any=false;
    g.querySelectorAll('.item').forEach(function(it){var ok=!v||it.getAttribute('data-kw').indexOf(v)>=0;it.style.display=ok?'':'none';if(ok)any=true;});
    g.style.display=any?'':'none';
  });
}
function renderWelcome(){
  $('main').innerHTML='<div class="welcome"><h2>목차에서 등기를 고르세요</h2><p>각 편의 "사례" 탭에 가상 회사의 실제 진행 순서와 대법원 양식으로 만든 신청서 작성례가 있고, 조건을 바꾸면 첨부서류·공과금·기한이 그 사안에 맞게 바뀝니다.</p>'+
  '<div class="steps"><div><b>1</b>목차에서 등기 선택</div><div><b>2</b>사례를 보거나 내 사안 조건 선택</div><div><b>3</b>첨부서류 체크리스트 확인·복사</div></div>'+footNote()+'</div>';
}
function footNote(){return '<p class="foot">2026. 11. 21. 현재 법령·규칙·선례와 대법원 인터넷등기소 신청서 안내로 정리한 일반 정보입니다. 등기서류 작성·제출을 대행하는 서비스가 아니며, 개별 사건은 관할 등기소나 법무사·변호사에게 확인하세요.</p>';}
function renderDetail(e){
  var h='<div class="dhead"><a class="back" href="#">‹ 목차</a><div class="part">'+e.part+'</div><h1>'+esc(e.title)+'</h1><p class="sub">'+esc(e.sub)+'</p></div>';
  if(e.static){$('main').innerHTML=h+e.html()+footNote();if(e.bind)e.bind();return;}
  if(!TAB[e.id])TAB[e.id]=(CASES[e.id]||[]).length?'case':'docs';
  h+='<div id="conds" class="card"></div><div id="sumbar" class="sumbar"></div>';
  h+='<div class="tabs" role="tablist" id="tabs"></div><div id="panel"></div>'+footNote();
  $('main').innerHTML=h;
  renderConds(e);renderResults(e);bindDetail(e);
}
function renderConds(e){
  var s=st(e.id),v=eff(e,s),h='<div class="condhead">사안 조건</div>';
  e.conds.forEach(function(c){
    if(c.show&&!c.show(v))return;
    if(c.sep)h+='<div class="sep"></div>';
    var L=lab(c,v);
    if(c.t==='chips'){
      h+='<div class="cg"><span class="cl">'+esc(L)+'</span><div class="chips">'+(typeof c.o==='function'?c.o(v):c.o).map(function(o){return '<button type="button" class="chip" data-k="'+c.k+'" data-v="'+o[0]+'" aria-pressed="'+(s[c.k]===o[0])+'">'+esc(o[1])+'</button>';}).join('')+'</div></div>';
    }else if(c.t==='toggle'){
      h+='<label class="tg"><input type="checkbox" data-k="'+c.k+'"'+(s[c.k]?' checked':'')+'><span class="sw"></span><span>'+esc(L)+'</span></label>';
    }else if(c.t==='money'){
      h+='<div class="cg"><label class="cl" for="m-'+c.k+'">'+esc(L)+'</label><div class="money"><input id="m-'+c.k+'" data-k="'+c.k+'" data-money="1" inputmode="numeric" placeholder="예: 100,000,000" value="'+(s[c.k]?s[c.k].toLocaleString('ko-KR'):'')+'"><span class="kor" id="k-'+c.k+'">'+korMoney(s[c.k])+'</span></div></div>';
    }else if(c.t==='date'){
      h+='<div class="cg"><label class="cl" for="d-'+c.k+'">'+esc(L)+'</label><input class="dt" id="d-'+c.k+'" type="date" data-k="'+c.k+'" value="'+(s[c.k]||'')+'"></div>';
    }else if(c.t==='count'){
      h+='<div class="cg"><span class="cl">'+esc(L)+'</span><div class="stepper"><button type="button" data-step="-1" aria-label="줄이기">−</button><span>'+s[c.k]+'</span><button type="button" data-step="1" aria-label="늘리기">+</button></div>'+(c.hint?'<div class="hint">'+fmt(c.hint)+'</div>':'')+'</div>';
    }
  });
  $('conds').innerHTML=h;
}
function calc(e,state){
  var s=eff(e,state||st(e.id)),docs=e.docs(s),tx=e.tax(s),total=null;
  if(tx.lines)total=tx.lines.reduce(function(a,l){return a+l[1];},0);
  var dli=e.dl(s),dd=deadline(dli.base||s.date,dli.include);
  return {s:s,docs:docs,tx:tx,total:total,dli:dli,dd:dd,alerts:e.alerts?e.alerts(s):[]};
}
function samePreset(e,c){var s=st(e.id);for(var k in c.preset){if(s[k]!==c.preset[k])return false;}return true;}
function renderResults(e){
  var r=calc(e),tab=TAB[e.id]||'docs',cases=CASES[e.id]||[];
  var match=cases.filter(function(c){return samePreset(e,c);})[0];
  $('sumbar').innerHTML=(match?'<div class="sbcase">사례 '+match.no+' 조건으로 보는 중 · '+esc(match.company)+'</div>':'')+'<div class="sb"><b>'+r.docs.length+'건</b><span>첨부서류</span></div><div class="sb"><b>'+(r.total!=null?won(r.total):'—')+'</b><span>공과금 합계</span></div><div class="sb"><b>'+(r.dd?fmtD(r.dd.dt).replace(/^\d+\. /,''):'날짜 입력')+'</b><span>등기 기한</span></div>';
  var tabs=[['case','사례'],['docs','첨부서류'],['tax','공과금·기한'],['form','신청서 기재'],['ex','해설·보정'],['basis','근거']];
  if(!cases.length)tabs.shift();
  $('tabs').innerHTML=tabs.map(function(t){return '<button type="button" class="tab" role="tab" data-tab="'+t[0]+'" aria-selected="'+(tab===t[0])+'">'+t[1]+'</button>';}).join('');
  var h='';
  if(tab==='case'){
    cases.forEach(function(c){
      h+='<article class="case"><div class="cno">사례 '+c.no+'</div><h3>'+esc(c.title)+'</h3><p>'+fmt(c.story)+'</p>';
      h+='<table class="t">'+c.facts.map(function(f){return '<tr><th style="width:28%">'+esc(f[0])+'</th><td>'+esc(f[1])+'</td></tr>';}).join('')+'</table>';
      h+='<div class="tools"><button type="button" class="btn primary" data-preset="'+c.id+'">이 사례 조건으로 서류·공과금 보기</button></div>';
      h+='<h4>신청서 작성례 <span class="hint">대법원 '+esc(c.formName||e.formName||'양식')+' · 가상 사례</span></h4><div class="shots">'+c.images.map(function(n,i){return '<figure><img loading="lazy" src="'+imgSrc(n)+'" alt="사례 '+c.no+' 신청서 작성례 '+(i+1)+'쪽"><figcaption>'+(i+1)+'쪽 · 눌러서 크게 보기</figcaption></figure>';}).join('')+'</div>';
      h+='<h4>이 사례의 첨부서면 <span class="hint">신청서 첨부서면란과 같은 목록</span></h4>'+caseAttach(c).map(function(g,gi,A){return (A.length>1?'<div class="hint">'+esc(g.title)+'</div>':'')+'<ul class="plain">'+g.items.map(function(it){return '<li>'+esc(attachText(it))+'</li>';}).join('')+'</ul>';}).join('');
      h+='<h4>서식 작성례</h4>'+c.writs.map(function(w,i){return '<details class="writ"'+(i===0?' open':'')+'><summary>'+esc(w.t)+'</summary><pre>'+esc(w.x)+'</pre><button type="button" class="btn sm" data-copywrit="'+c.id+'|'+i+'">복사</button></details>';}).join('');
      h+='<h4>실무 메모</h4><ul class="plain">'+c.tips.map(function(t){return '<li>'+fmt(t)+'</li>';}).join('')+'</ul></article>';
    });
  }else if(tab==='docs'){
    r.alerts.forEach(function(a){h+='<div class="alert">'+rv(a)+'</div>';});
    var done=r.docs.filter(function(d){return CK[e.id+'|'+d.n];}).length;
    h+='<div class="tools"><div class="prog">준비 '+done+' / '+r.docs.length+'<div class="bar"><i style="width:'+(r.docs.length?done/r.docs.length*100:0)+'%"></i></div></div><button type="button" class="btn primary" data-act="copy">목록 복사</button><button type="button" class="btn" data-act="reset">체크 지우기</button></div><div id="copyfb"></div>';
    h+='<ol class="docs">'+r.docs.map(function(d){var key=e.id+'|'+d.n,on=!!CK[key];
      var tags=d.tags.map(function(t){return '<span class="tag '+(t==='공증'?'gz':'opt')+'">'+t+'</span>';}).join('');
      return '<li class="doc'+(on?' done':'')+'"><label><input type="checkbox" data-doc="'+esc(key)+'"'+(on?' checked':'')+'><span class="dn">'+esc(d.n)+tags+'</span></label>'+(d.who?'<div class="dw">'+esc(d.who)+'</div>':'')+(d.note?'<div class="dnote">'+fmt(d.note)+'</div>':'')+(d.basis?'<div class="dbasis">'+fmt(d.basis)+'</div>':'')+'</li>';}).join('')+'</ol>';
  }else if(tab==='tax'){
    if(r.tx.need)h+='<div class="alert">'+esc(r.tx.need)+'</div>';
    else{
      h+='<table class="t"><tr><th>항목</th><th style="text-align:right">금액</th></tr>'+r.tx.lines.map(function(l){return '<tr><td>'+esc(l[0])+'<span class="note">'+fmt(l[2])+'</span></td><td class="n">'+won(l[1])+'</td></tr>';}).join('')+'<tr class="tot"><td>합계(대리인 보수 제외)</td><td class="n">'+won(r.total)+'</td></tr></table>';
      h+='<ul class="plain">'+r.tx.extra.map(function(x){return '<li>'+fmt(x)+'</li>';}).join('')+'</ul>';
    }
    h+='<h3 class="sec">등기 기한</h3><div class="dl">';
    if(r.dd){h+='<div class="big">'+fmtD(r.dd.dt)+'까지</div>';if(r.dd.moved)h+='<div class="hint">계산상 마지막 날 '+fmtD(r.dd.raw)+'이 토요일·공휴일이라 다음 날로 넘겼습니다(민법 제161조).</div>';h+='<div class="hint">'+(fmtISO(r.dd.raw)>HOLI_TO?'2028년 이후 공휴일은 아직 반영하지 않았습니다. 주말만 넘겼으니 달력으로 확인하세요.':'관공서 공휴일·대체공휴일(2027년까지)을 반영했습니다. 임시공휴일은 따로 확인하세요.')+'</div>';}
    else h+='<div class="hint">위 조건에서 날짜를 넣으면 마지막 날을 계산합니다.</div>';
    h+='<p>'+fmt(r.dli.note)+'</p><p class="hint">'+fmt(r.dli.basis)+' · '+fmt(r.dli.fine)+'</p></div>';
  }else if(tab==='form'){
    h+='<p class="hint">'+esc(e.formName||'대법원 신청서 양식')+'의 주요 칸을 이 조건 기준으로 채운 예입니다. 해당 없는 칸은 "해당 없음"으로 적거나 지웁니다.</p>';
    h+='<table class="t">'+withAttachRow(e.form(r.s),r.docs).map(function(f){return '<tr><th style="width:30%">'+esc(f[0])+'</th><td>'+fmt(f[1])+'</td></tr>';}).join('')+'</table>';
  }else if(tab==='ex'){
    h+='<div class="ex">'+e.explain(r.s).map(function(x){return '<h3>'+esc(x.h)+'</h3>'+x.ps.map(function(p){return '<p>'+fmt(p)+'</p>';}).join('');}).join('')+'<h3>자주 보정되는 부분</h3><ol class="plain">'+e.pitfalls.map(function(p){return '<li>'+fmt(p)+'</li>';}).join('')+'</ol></div>';
  }else{
    h+='<ul class="plain">'+e.basis.map(function(b){return '<li>'+(b[1]?'<a href="'+encodeURI(b[1])+'" target="_blank" rel="noopener">'+esc(b[0])+'</a>':esc(b[0]))+'</li>';}).join('')+'</ul><p class="hint">법령 링크는 국가법령정보센터로 열립니다. 선례·예규는 대법원 종합법률정보에서 번호로 찾으세요.</p>';
  }
  $('panel').innerHTML=h;
}
function copyText(e){
  var r=calc(e),s=r.s,lines=[];
  var picked=e.conds.filter(function(c){return c.t==='chips'&&(!c.show||c.show(s))&&c.k!=='method';}).map(function(c){var o=(typeof c.o==='function'?c.o(s):c.o).filter(function(x){return x[0]===s[c.k];})[0];return o?o[1]:'';});
  e.conds.forEach(function(c){if(c.t==='toggle'&&s[c.k]&&(!c.show||c.show(s)))picked.push(lab(c,s));});
  lines.push('[첨부서류] '+e.title+' — '+picked.join(' / '));
  r.docs.forEach(function(d,i){lines.push((i+1)+'. '+d.n+(d.tags.indexOf('공증')>=0?' (공증)':'')+(d.tags.indexOf('해당 시')>=0?' (해당 시)':'')+(d.who?' — '+d.who:''));});
  if(r.total!=null)lines.push('','공과금: '+r.tx.lines.map(function(l){return l[0]+' '+won(l[1]);}).join(', ')+' / 합계 '+won(r.total)+' ('+ML[s.method]+')');
  if(r.dd)lines.push('등기 기한: '+fmtD(r.dd.dt)+'까지');
  lines.push('※ 2026. 11. 21. 기준 일반 정보입니다.');
  return lines.join('\n');
}
function toast(m){var t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('on');},1700);}
function copy(txt,fbEl){
  var fb=function(){if(!fbEl)return;fbEl.innerHTML='<div class="hint">자동 복사가 막혔습니다. 아래 글을 길게 눌러 복사하세요.</div><textarea class="copybox" readonly></textarea>';var ta=fbEl.querySelector('textarea');ta.value=txt;ta.focus();ta.select();};
  try{navigator.clipboard.writeText(txt).then(function(){toast('복사했습니다');},fb);}catch(err){fb();}
}
function bindDetail(e){
  var s=st(e.id),C=$('conds');
  C.addEventListener('click',function(ev){
    var b=ev.target.closest('.chip');
    if(b){s[b.getAttribute('data-k')]=b.getAttribute('data-v');renderConds(e);renderResults(e);return;}
    var st2=ev.target.closest('[data-step]');
    if(st2){s.count=Math.min(9,Math.max(1,s.count+Number(st2.getAttribute('data-step'))));renderConds(e);renderResults(e);}
  });
  C.addEventListener('change',function(ev){
    var t=ev.target,k=t.getAttribute('data-k');
    if(t.type==='checkbox'){s[k]=t.checked;if(k==='auth'&&t.checked&&s.count===1)s.count=2;if(k==='auth'&&!t.checked&&s.count===2)s.count=1;renderConds(e);renderResults(e);}
    else if(t.type==='date'){s[k]=t.value;renderResults(e);}
  });
  C.addEventListener('input',function(ev){
    var t=ev.target;if(!t.getAttribute('data-money'))return;
    var k=t.getAttribute('data-k');s[k]=num(t.value);$('k-'+k).textContent=korMoney(s[k]);renderResults(e);
  });
  C.addEventListener('focusout',function(ev){var t=ev.target;if(t.getAttribute&&t.getAttribute('data-money')){var v=st(e.id)[t.getAttribute('data-k')];t.value=v?v.toLocaleString('ko-KR'):'';}});
  $('tabs').addEventListener('click',function(ev){var b=ev.target.closest('[data-tab]');if(!b)return;TAB[e.id]=b.getAttribute('data-tab');renderResults(e);});
  $('panel').addEventListener('change',function(ev){var t=ev.target;if(t.getAttribute('data-doc')){var k=t.getAttribute('data-doc');if(t.checked)CK[k]=1;else delete CK[k];saveCK();renderResults(e);}});
  $('panel').addEventListener('click',function(ev){
    var p=ev.target.closest('[data-preset]');
    if(p){var c=(CASES[e.id]||[]).filter(function(x){return x.id===p.getAttribute('data-preset');})[0];var o={};for(var k in e.defaults)o[k]=e.defaults[k];for(k in c.preset)o[k]=c.preset[k];ST[e.id]=o;s=o;TAB[e.id]='docs';renderDetail(e);toast('사례 '+c.no+' 조건을 넣었습니다');return;}
    var w=ev.target.closest('[data-copywrit]');
    if(w){var a=w.getAttribute('data-copywrit').split('|'),cc=(CASES[e.id]||[]).filter(function(x){return x.id===a[0];})[0];copy(cc.writs[+a[1]].x,null);return;}
    var im=ev.target.closest('.shots img');
    if(im){openZoom(im.src);return;}
    var b=ev.target.closest('[data-act]');if(!b)return;
    if(b.getAttribute('data-act')==='reset'){Object.keys(CK).forEach(function(k){if(k.indexOf(e.id+'|')===0)delete CK[k];});saveCK();renderResults(e);return;}
    copy(copyText(e),$('copyfb'));
  });
}
function openZoom(src){var z=$('zoom');z.innerHTML='<img src="'+src+'" alt="작성례 크게 보기"><button type="button" class="btn">닫기</button>';z.classList.add('on');}
function route(){
  var id=(location.hash||'').slice(1),e=BYID[id];
  document.body.classList.toggle('detail',!!e);
  renderTOC(e?id:'');
  if(e)renderDetail(e);
  else renderWelcome();
  window.scrollTo(0,0);
}
document.addEventListener('click',function(ev){var z=ev.target.closest('#zoom');if(z){z.classList.remove('on');z.innerHTML='';}});
window.addEventListener('hashchange',route);
route();
