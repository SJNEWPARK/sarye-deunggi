/* ===== 사례로 쓰는 상업등기 신청서 · 공통 규칙과 무료 내용 (2026. 11. 20. 기준) ===== */
var FEE={general:{visit:7000,eform:5000,efile:2000},special:{visit:35000,eform:28000,efile:20000}};
var METHOD=[['visit','방문(서면)'],['eform','전자표준양식'],['efile','전자신청']];
var ML={visit:'방문(서면)',eform:'전자표준양식',efile:'전자신청'};
function f10(n){return Math.floor(n/10)*10;}
function won(n){return Number(n).toLocaleString('ko-KR')+'원';}
function capTax(base,heavy){var r=heavy?0.012:0.004,m=heavy?337500:112500;return Math.max(f10(base*r),m);}
function edu(t){return f10(t*0.2);}
function korMoney(n){if(!n)return '';var e=Math.floor(n/1e8),m=Math.floor((n%1e8)/1e4),r=n%1e4,s='';if(e)s+=e.toLocaleString('ko-KR')+'억 ';if(m)s+=m.toLocaleString('ko-KR')+'만 ';if(r)s+=r.toLocaleString('ko-KR');return '= '+s.trim()+' 원';}
function D(n,who,note,basis,tags){return {n:n,who:who||'',note:note||'',basis:basis||'',tags:tags||[]};}
var WD='일월화수목금토';
function parseISO(iso){var a=iso.split('-').map(Number);return new Date(Date.UTC(a[0],a[1]-1,a[2]));}
function addDays(dt,n){var r=new Date(dt.getTime());r.setUTCDate(r.getUTCDate()+n);return r;}
function fmtD(dt){return dt.getUTCFullYear()+'. '+(dt.getUTCMonth()+1)+'. '+dt.getUTCDate()+'.('+WD[dt.getUTCDay()]+')';}
function fmtISO(dt){var m=dt.getUTCMonth()+1,d=dt.getUTCDate();return dt.getUTCFullYear()+'-'+(m<10?'0':'')+m+'-'+(d<10?'0':'')+d;}
function fmtK(iso){if(!iso)return '○○○○년 ○월 ○일';var d=parseISO(iso);return d.getUTCFullYear()+'년 '+(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일';}
/* 관공서 공휴일(대체공휴일 포함). 기간 말일이 토요일·공휴일이면 다음 날로(민법 제161조).
   2026. 5. 1. 노동절·7. 17. 제헌절 공휴일 편입(관공서의 공휴일에 관한 규정 개정) 반영,
   2027년은 우주항공청 2027년도 월력요항 기준. 임시공휴일·선거일은 지정될 때 추가합니다. */
var HOLI_TO='2027-12-31';
var HOLI=['2026-01-01','2026-02-16','2026-02-17','2026-02-18','2026-03-02','2026-05-01','2026-05-05','2026-05-25','2026-06-03','2026-07-17','2026-08-17','2026-09-24','2026-09-25','2026-09-26','2026-10-05','2026-10-09','2026-12-25',
 '2027-01-01','2027-02-08','2027-02-09','2027-03-01','2027-05-03','2027-05-05','2027-05-13','2027-07-19','2027-08-16','2027-09-14','2027-09-15','2027-09-16','2027-10-04','2027-10-11','2027-12-27'];
/* 2주 기간의 마지막 날. includeFirst: 기준일이 0시부터 시작하면 그날을 넣어 셈(민법 제157조 단서) */
function deadline(iso,includeFirst){
  if(!iso)return null;
  var raw=addDays(parseISO(iso),includeFirst?13:14),dt=raw,moved=false;
  while(dt.getUTCDay()===0||dt.getUTCDay()===6||HOLI.indexOf(fmtISO(dt))>=0){dt=addDays(dt,1);moved=true;}
  return {raw:raw,dt:dt,moved:moved};
}
function monthEnd(iso){if(!iso)return '';var d=parseISO(iso);return fmtISO(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)));}
function num(v){return Number(String(v||'').replace(/[^0-9]/g,''))||0;}
/* 화면에서 숨겨진 조건은 기본값으로 되돌린 '유효 상태' */
function eff(e,s){var o={},k;for(k in s)o[k]=s[k];for(var p=0;p<3;p++){e.conds.forEach(function(c){if(c.show&&!c.show(o))o[c.k]=e.defaults[c.k];});}return o;}
var ENTRIES=[],BYID={},CASES={};
function addEntry(e){if(!BYID[e.id])ENTRIES.push(e);BYID[e.id]=e;}
function addCase(c){CASES[c.entry]=(CASES[c.entry]||[]).filter(function(x){return x.id!==c.id;}).concat([c]);}
var SEAL_RULE='인감의 제출·관리 및 인감증명서 발급에 관한 업무처리지침';

/* 공통 서류 묶음 */
function shDocs(s,agenda){
  var L=[];
  if(s.res==='written'){
    L.push(D('서면결의서와 주주 전원의 동의서','주주 전원','각 주주가 개인인감을 날인하고 인감증명서(3개월 이내)를 붙입니다. 공증받은 의사록을 대신합니다. 안건: '+agenda,'상법 제363조 제4항, 상업등기선례 제201809-3호'));
    L.push(D('주주명부','회사','결의 당시 대표자가 등기소에 제출한 인감을 날인합니다. 경영권 분쟁 등으로 진정성이 의심되면 현실 총회와 공증 의사록을 요구받습니다.','상업등기선례 제201809-3호'));
  }else{
    L.push(D('주주총회 의사록','회사 → 공증사무소','안건: '+agenda+'. 의장과 출석한 이사가 기명날인 또는 서명하고 공증인 인증을 받습니다. 자본금 10억 원 미만 면제는 발기설립에만 적용됩니다. 공증사무소가 요구하는 주주명부·위임장 등을 함께 준비합니다.','공증인법 제66조의2 제1항, 상법 제373조, 상업등기선례 제2-36호',['공증']));
  }
  return L;
}
function personDocs(L,label,foreign,isRep){
  if(foreign){
    L.push(D(label+' 취임승낙서','취임자','본국 관청에 신고한 인감을 날인하고 그 인감증명서를 붙입니다. 인감제도가 없는 나라는 본인 서명에 대한 본국 관청의 증명서면이나 공증인의 공증서면(국내 공증도 가능)으로 대신합니다.','상업등기규칙 제104조, 제154조 제2항, 상업등기선례 제201502-1호'));
    L.push(D(label+' 신원'+(isRep?'·주소':'')+' 증명','취임자','주민등록번호 대신 생년월일을 등기하므로 여권 사본 등으로 증명합니다'+(isRep?'. 대표이사는 주소도 증명합니다. 국내에 살며 외국인등록을 했으면 외국인등록사실증명으로 족하고, 국내에 살지 않으면 해외 주소를 보여 주는 본국 서면(운전면허증·주소증명 등)을 본국 공증 뒤 아포스티유를 받거나 본국 주재 대한민국 대사관·영사관의 확인을 받아 냅니다.':'.'),''));
  }else{
    L.push(D(label+' 취임승낙서','취임자','취임 의사를 적고 반드시 개인인감(인감증명법에 따라 신고한 인감)을 날인한 뒤 3개월 이내 인감증명서를 붙입니다. 양식에는 본인서명사실확인서·전자본인서명확인서 발급증도 적혀 있습니다.','상업등기규칙 제104조 제1항, 제154조 제2항'));
    L.push(D(label+' 인감증명서','취임자','발행일부터 3개월 이내. 본인서명사실확인서나 전자본인서명확인서 발급증으로 갈음할 수 있습니다.','상업등기규칙 제52조 제4항'));
    L.push(D(label+' 주민등록표초본','취임자',isRep?'대표이사는 주민등록번호와 주소를 등기하므로 주민등록표 등·초본으로 증명합니다. 3개월 이내.':'주민등록번호 증명용, 3개월 이내. 여권·주민등록증·운전면허증 사본으로도 됩니다.',isRep?'상법 제317조 제2항 제9호':'상업등기선례 제2-30호'));
  }
}
function taxDoc(note,basis){return D('등록면허세·지방교육세 영수필확인서','회사',note,basis);}
function feeDoc(s,basis){return D('등기신청수수료 영수필확인서','회사',s.method==='visit'?'은행 또는 인터넷등기소에서 납부합니다.':'전자신청은 신청할 때 전자납부합니다.',basis);}
function poaDoc(){return D('위임장','회사','대리인이 신청할 때만. 수임인·위임인·위임 내용을 적고 등기소에 제출한 법인인감을 날인합니다.','',['해당 시']);}

/* ---------- 제1편 임원 ---------- */
function appoint(s){return s.reason==='chung'||s.reason==='new';}
function needSH(s){return appoint(s)||(s.rep&&s.board==='no')||s.short;}
var POS={dir:'사내이사',outdir:'사외이사(기타비상무이사)',aud:'감사'};
var RSN={chung:'중임',new:'취임',resign:'사임',expire:'퇴임',death:'사망'};
addEntry({
  id:'officer',part:'제1편 임원',title:'이사·감사·대표이사 변경',sub:'취임 · 중임 · 사임 · 임기만료 퇴임 · 사망',
  kw:'임원 이사 감사 대표이사 중임 연임 취임 사임 퇴임 사망 임원변경',free:true,formName:'[양식 제72-2호] 주식회사 변경 등기(이사ㆍ감사 등 변경)',
  defaults:{reason:'chung',target:'dir',rep:false,board:'yes',res:'meet',foreign:false,short:false,method:'visit',count:1,date:''},
  conds:[
    {k:'reason',t:'chips',l:'무슨 일이 있었나요',o:[['chung','중임(연임)'],['new','새로 취임'],['resign','사임'],['expire','임기만료 퇴임'],['death','사망']]},
    {k:'target',t:'chips',l:'대상',o:[['dir','사내이사'],['outdir','사외이사·기타비상무이사'],['aud','감사']]},
    {k:'rep',t:'toggle',l:function(s){return s.reason==='chung'?'대표이사도 함께 중임':'대표이사도 바뀜(새 대표이사 선정)';},show:function(s){return s.target!=='aud';}},
    {k:'board',t:'chips',l:'이사 수',o:[['yes','3명 이상(이사회 있음)'],['no','1~2명(이사회 없음)']]},
    {k:'res',t:'chips',l:'주주총회 결의 방식',o:[['meet','총회를 열어 결의'],['written','서면결의(자본금 10억 원 미만, 주주 전원 동의)']],show:needSH},
    {k:'foreign',t:'toggle',l:'취임하는 사람이 외국인',show:function(s){return appoint(s)||s.rep||s.short;}},
    {k:'short',t:'toggle',l:'그 결과 법률·정관의 정원이 모자람',show:function(s){return s.reason==='resign'||s.reason==='expire';}},
    {k:'method',t:'chips',l:'신청 방식',o:METHOD,sep:true},
    {k:'date',t:'date',l:function(s){if(s.short)return '후임 임원의 취임일';return {chung:'중임일(임기만료일 다음 날)',new:'취임일(선임 결의와 승낙 중 늦은 날)',resign:'사임서가 회사(대표이사)에 도달한 날',expire:'임기만료일',death:'사망일'}[s.reason];}}
  ],
  alerts:function(s){
    var A=[];
    if(s.short)A.push('<b>정원 부족</b> 퇴임한 사람이 후임 취임 때까지 권리의무를 가지므로 퇴임등기만 먼저 신청할 수 없습니다. 후임 취임등기와 함께 내고, 기간은 후임 취임일부터 셉니다(상법 제386조 제1항, 대법원 2005. 3. 8.자 2004마800 전원합의체 결정).');
    if(s.reason==='chung')A.push('<b>중임일</b> 임기만료와 재선 취임 사이에 공백이 없을 때만 중임입니다. 원인일은 결의일이 아니라 임기만료일 다음 날입니다(상업등기선례 제2-27호).');
    if(s.res==='written'&&needSH(s))A.push('<b>서면결의</b> 자본금 10억 원 미만 회사만, 주주 전원이 동의해야 합니다.');
    return A;
  },
  docs:function(s){
    var L=[],pos=POS[s.target],who=s.target==='aud'?'감사':'이사';
    L.push(D('변경등기신청서','회사 또는 대리인','[양식 제72-2호]. 대표이사는 등기소에 제출한 법인인감을 날인합니다. 칸 채우는 법은 "신청서 기재" 탭과 사례 1 작성례를 보세요.',''));
    if(needSH(s)){
      var ag=[];
      if(appoint(s))ag.push(pos+' '+(s.reason==='chung'?'재선임':'선임'));
      if(s.short&&!appoint(s))ag.push('후임 '+who+' 선임');
      if(s.rep&&s.board==='no')ag.push('대표이사 선정(정관에 정한 경우)');
      L=L.concat(shDocs(s,ag.join(', ')));
    }
    if(s.rep&&s.board==='yes')L.push(D('이사회 의사록','회사 → 공증사무소','대표이사 '+(s.reason==='chung'?'재선정':'선정')+' 안건. 출석한 이사와 감사가 기명날인 또는 서명하고 공증인 인증을 받습니다.','상법 제389조 제1항, 제391조의3, 공증인법 제66조의2 제1항',['공증']));
    if(appoint(s))personDocs(L,pos,s.foreign,false);
    if(s.short&&!appoint(s))personDocs(L,'후임 '+who,s.foreign,false);
    L.push(D('정관','회사','임원 변경등기에는 정관을 꼭 붙입니다(실무). 등기소는 정관으로 임기·원수·임기 연장 규정·대표이사 선정 기관을 확인합니다. 사본에 간인하고 법인인감으로 원본대조필을 합니다.','상법 제383조 제2항·제3항, 제389조 제1항'));
    if(s.rep){
      var before=L.length;
      personDocs(L,'대표이사',s.foreign,true);
      if(appoint(s)&&s.target!=='aud'){for(var i=before;i<L.length;i++){if(/인감증명서|초본/.test(L[i].n))L[i].note+=' 이사와 대표이사를 같은 사람이 함께 맡으면 1통으로 족합니다.';}}
      if(s.reason!=='chung')L.push(D('인감신고서','새 대표이사','인감 날인란에 대표이사가 쓸 법인인감을, 개인인감 날인란에 신고인의 개인인감을 찍고 3개월 이내 인감증명서와 인감대지를 함께 냅니다.',SEAL_RULE));
    }
    if(s.reason==='resign'){
      L.push(D(pos+' 사임서','사임자','본인이 사임 의사를 적고 인감을 날인합니다. 사임은 대표이사에게 도달한 때 효력이 생기고 회사의 승낙은 필요 없습니다. 외국인은 본국 인감증명이나 서명 증명·공증으로 대신합니다.','대법원 양식 제72-2호 안내'));
      L.push(D('사임자 인감증명서','사임자','발행일부터 3개월 이내. 본인서명사실확인서나 전자본인서명확인서 발급증으로 갈음할 수 있습니다.','상업등기규칙 제52조 제4항'));
    }
    if(s.reason==='death')L.push(D('사망을 증명하는 서면','유족 또는 회사','사망 사실이 기재된 가족관계 등록사항별 증명서 또는 사망진단서.','대법원 양식 제72-2호 안내'));
    L.push(taxDoc('본점 소재지 시·군·구에 납부합니다(서울은 이택스, 그 밖은 위택스). 정액 등록면허세 납부서는 인터넷등기소에서도 출력할 수 있습니다.','지방세법 제28조 제1항 제6호 바목'));
    L.push(feeDoc(s,'등기사항증명서 등 수수료규칙 제5조의3 제2항'));
    L.push(poaDoc());
    return L;
  },
  tax:function(s){
    var t=40200,f=FEE.general[s.method];
    return {lines:[
      ['등록면허세',t,'지방세법 제28조 제1항 제6호 바목 "그 밖의 등기", 대도시 중과 대상 아님'],
      ['지방교육세',edu(t),'등록면허세의 20%(지방세법 제151조 제1항 제2호)'],
      ['등기신청수수료',f,ML[s.method]+' '+won(FEE.general[s.method])+', 1건']
    ],extra:['의사록 공증 수수료는 별도입니다.','여러 임원의 변경을 한 신청서에 넣어도 등록면허세와 신청수수료는 1건입니다(실무).']};
  },
  dl:function(s){return {include:s.reason==='chung',basis:'상법 제317조 제4항, 제183조',
    note:s.short?'정원이 모자라 후임과 함께 등기하면 기간은 후임 취임일부터 셉니다.':(s.reason==='chung'?'중임일은 0시부터 시작하므로 그날을 넣어 셉니다(민법 제157조 단서).':(s.reason==='new'?'취임일(선임 결의와 승낙 중 늦은 날) 다음 날부터 셉니다(민법 제157조).':'기준일 다음 날부터 셉니다(민법 제157조).')),
    fine:'기간을 넘기면 대표이사에게 500만 원 이하 과태료가 부과될 수 있습니다(상법 제635조 제1항 제1호).'};},
  form:function(s){
    var pos=POS[s.target].replace('(기타비상무이사)',''),r=RSN[s.reason],d=fmtK(s.date);
    var item=pos+' ○○○(주민등록번호) '+d+' '+r;
    if(s.short&&!appoint(s))item+='\n'+(s.target==='aud'?'감사':'사내이사')+' △△△(주민등록번호) ○○○○년 ○월 ○일 취임';
    if(s.rep)item+='\n대표이사 '+(s.reason==='chung'?'○○○':'△△△')+'(주민등록번호, 주소) '+d+' '+(s.reason==='chung'?'중임':'취임');
    var why={chung:'○○○○년 ○월 ○일 '+pos+' ○○○의 임기가 만료되었으나 주주총회에서 같은 사람을 다시 선임하고 그가 임기만료 전에 취임을 승낙하여 '+d+' 중임',
      new:'주주총회에서 '+pos+' △△△을 선임하고 그가 취임을 승낙하여 '+d+' 취임',
      resign:pos+' ○○○이 '+d+' 사임',expire:pos+' ○○○이 '+d+' 임기만료로 퇴임',death:pos+' ○○○이 '+d+' 사망'}[s.reason];
    return [['등기의 목적','이사ㆍ감사 등의 변경등기'],['등기의 사유',why+'하였으므로 다음 사항의 등기를 구함'],['등기할 사항',item],['과세표준 및 세액','등록면허세 40,200원 / 지방교육세 8,040원'],['신청인','주식회사 ○○, 대표이사 ○○○(주소), 등기소 제출 법인인감 날인']];
  },
  explain:function(s){
    var X=[{h:'무엇을 등기하나',ps:['이사·감사는 성명과 주민등록번호를, 대표이사는 여기에 주소까지 등기합니다(상법 제317조 제2항 제8호·제9호). 외국인은 주민등록번호 대신 생년월일을 적고, 성명은 국적과 원지음을 한글로 적은 뒤 괄호에 로마자를 병기할 수 있습니다.','변경이 생기면 본점 소재지에서 2주 안에 변경등기를 해야 합니다(같은 조 제4항, 제183조).']}];
    var R={chung:{h:'중임일 잡는 법',ps:['임기가 끝난 이사가 다시 선임되고 퇴임과 취임 사이에 공백이 없으면 중임이고, 원인일은 그 취임 일자입니다. 임기 만료 전에 다시 선임되고 만료 전에 승낙했다면 임기만료일 다음 날이 중임일입니다(상업등기선례 제2-27호).','임기가 끝나고 시간이 지나 다시 선임했다면 퇴임과 취임을 각각의 날짜로 등기합니다.','정관에 임기 연장 규정이 있으면 임기 중 마지막 결산기에 관한 정기주주총회가 끝날 때까지 임기가 늘어납니다(상법 제383조 제3항).']},
      new:{h:'취임일 잡는 법',ps:['이사의 지위는 주주총회 선임 결의와 피선임자의 승낙으로 생깁니다(대법원 2017. 3. 23. 선고 2016다251215 전원합의체 판결). 등기기간은 선임 결의와 취임승낙의 효력이 생긴 날 중 늦은 날부터 2주입니다.','이사는 3명 이상(소규모 회사는 1~2명 가능)이고 사내이사가 1명 이상 있어야 합니다. 사내이사·사외이사·기타비상무이사를 구분해 선임합니다.']},
      resign:{h:'사임의 효력',ps:['이사·감사는 언제든지 사임할 수 있고, 사임 의사표시는 대표이사에게 합니다. 도달하면 효력이 생깁니다.','사임으로 정원이 모자라면 사임한 사람이 후임 취임 때까지 권리의무를 가집니다(상법 제386조 제1항).']},
      expire:{h:'퇴임과 정원',ps:['원인일은 임기만료일입니다. 감사의 임기는 취임 후 3년 내 최종 결산기에 관한 정기주주총회 종결 시까지로 법에 정해져 있어 정관으로 바꿀 수 없습니다.','정원이 모자라면 후임이 취임할 때까지 권리의무가 있어 퇴임등기만 따로 할 수 없습니다(대법원 2005. 3. 8.자 2004마800 전원합의체 결정).']},
      death:{h:'사망',ps:['원인일은 사망일입니다. 사망한 사람에게는 권리의무가 남지 않으므로 정원이 모자라도 사망 퇴임등기를 할 수 있습니다.']}};
    X.push(R[s.reason]);
    if(s.rep)X.push({h:'대표이사',ps:s.board==='yes'?['이사회에서 대표이사를 선정합니다(상법 제389조 제1항). 정관으로 주주총회에서 선정하게 할 수도 있습니다.','대표이사는 이사 자격을 전제로 하므로 이사 임기가 끝나면 대표이사 자격도 끝납니다. 대표이사인 이사가 중임하면 대표이사 중임도 함께 등기합니다. 새 대표이사가 취임하면 인감신고서를 함께 냅니다.']:['이사가 1~2명이면 이사회가 없고 각 이사가 회사를 대표합니다(상법 제383조 제6항). 대표이사를 두려면 정관에 대표이사를 둔다는 규정과 정하는 방법·절차를 함께 정해야 합니다.']});
    if(s.res==='written'&&needSH(s))X.push({h:'서면결의',ps:['자본금 10억 원 미만 회사는 주주 전원의 동의로 서면결의를 해 주주총회를 갈음할 수 있습니다(상법 제363조 제4항). 공증 의사록 대신 주주 전원의 인감 날인 서면과 법인인감을 날인한 주주명부를 냅니다(상업등기선례 제201809-3호).']});
    if(s.foreign)X.push({h:'외국인 임원',ps:['취임승낙서에 본국 인감을 날인하고 인감증명서를 붙이거나, 본인 서명에 대한 본국 관청 증명서면 또는 공증인의 공증서면으로 대신합니다. 국내 공증인의 인증도 됩니다(상업등기선례 제201502-1호).']});
    return X;
  },
  pitfalls:['중임일을 결의일로 적음 → 임기만료일 다음 날(취임 일자)로 고칩니다.','공백이 있는데 중임으로 적음 → 퇴임과 취임을 따로 적습니다.','소규모 회사라 공증이 필요 없다고 생각함 → 10억 원 미만 면제는 발기설립만입니다. 공증을 피하려면 서면결의를 합니다.','서면결의인데 주주명부에 법인인감이 없음.','인감증명서·초본이 3개월을 넘김.','대표이사인 이사의 중임에서 대표이사 중임을 빠뜨림.','새 대표이사 취임인데 인감신고서를 내지 않음.','정원이 모자라는데 퇴임등기만 먼저 신청함.'],
  basis:[['상법 제317조, 제183조, 제383조, 제386조, 제389조, 제363조 제4항, 제373조, 제635조','https://www.law.go.kr/법령/상법'],['공증인법 제66조의2','https://www.law.go.kr/법령/공증인법'],['상업등기규칙 제52조, 제104조, 제154조','https://www.law.go.kr/법령/상업등기규칙'],['지방세법 제28조, 제151조','https://www.law.go.kr/법령/지방세법'],['대법원 인터넷등기소 [양식 제72-1호·제72-2호] 신청서 안내','https://www.iros.go.kr'],['상업등기선례 제2-27호, 제2-30호, 제2-36호, 제201502-1호, 제201809-3호',''],['대법원 2005. 3. 8.자 2004마800 전원합의체 결정, 대법원 2017. 3. 23. 선고 2016다251215 전원합의체 판결','']]
});


/* ---------- 부록 ---------- */
addEntry({id:'fees',part:'부록',title:'등기신청수수료 기준표',sub:'등기사항증명서 등 수수료규칙(2025. 8. 1. 시행)',kw:'수수료 신청수수료 부록',static:true,free:true,
  html:function(){return '<table class="t"><tr><th>구분</th><th>방문</th><th>전자표준양식</th><th>전자신청</th></tr>'+
  '<tr><td>설립등기(합병·분할·조직변경 설립, 외국회사 영업소 설치 포함)<span class="note">제5조의3 제1항 제1호, 건당</span></td><td class="n">35,000원</td><td class="n">28,000원</td><td class="n">20,000원</td></tr>'+
  '<tr><td>다른 등기소 관할로 본점 이전<span class="note">제5조의3 제1항 제2호, 건당</span></td><td class="n">35,000원</td><td class="n">28,000원</td><td class="n">20,000원</td></tr>'+
  '<tr><td>외국회사 영업소를 다른 등기소 관할로 이전<span class="note">제5조의3 제1항 제3호, 건당</span></td><td class="n">35,000원</td><td class="n">28,000원</td><td class="n">20,000원</td></tr>'+
  '<tr><td>그 밖의 상업등기(임원 변경, 관할 안 본점 이전, 증자 등)<span class="note">제5조의3 제2항, 등기의 목적마다</span></td><td class="n">7,000원</td><td class="n">5,000원</td><td class="n">2,000원</td></tr>'+
  '<tr><td>받지 않는 등기: 법원 촉탁, 멸실회복, 행정구역·지번 변경, 주민등록번호 정정, 등기관 과오 경정</td><td class="n">0원</td><td class="n">0원</td><td class="n">0원</td></tr></table>'+
  '<ul class="plain"><li>민법법인·특수법인·외국법인등기도 같은 금액입니다(제5조의4 제2항, 제5조의5 제7항).</li><li>각하되어도 신청수수료는 돌려받지 못합니다(제6조 제7항).</li><li>2025. 8. 1. 이후 처음 접수되는 사건부터 적용됩니다(부칙 제2조 제2항).</li><li>2026. 11. 23.부터 등기사항증명서·인감증명서 발급·열람 수수료가 오릅니다(인터넷 발급 1,000원 → 1,400원, 방문 발급 1,200원 → 1,600원).</li></ul>';}});
addEntry({id:'taxes',part:'부록',title:'법인등기 등록면허세 기준표',sub:'지방세법 제28조 제1항 제6호, 제2항',kw:'등록면허세 지방교육세 세금 중과 부록',static:true,free:true,
  html:function(){return '<table class="t"><tr><th>등기</th><th>세율·세액</th><th>대도시 중과</th></tr>'+
  '<tr><td>영리법인 설립·자본 증가<span class="note">가목</span></td><td>납입 금액의 0.4%, 최저 112,500원</td><td>3배(1.2%, 최저 337,500원)</td></tr>'+
  '<tr><td>본점 이전<span class="note">라목</span></td><td>건당 112,500원</td><td>대도시 밖 → 대도시 전입은 설립으로 보아 중과</td></tr>'+
  '<tr><td>지점 설치<span class="note">마목</span></td><td>건당 40,200원</td><td>3배(120,600원)</td></tr>'+
  '<tr><td>그 밖의 등기(임원 변경, 상호·목적 변경 등)<span class="note">바목</span></td><td>건당 40,200원</td><td>해당 없음</td></tr></table>'+
  '<ul class="plain"><li>지방교육세는 등록면허세의 20%입니다(지방세법 제151조 제1항 제2호).</li><li>대도시는 수도권정비계획법상 과밀억제권역이고 산업단지는 빠집니다. 대도시에서 설립한 법인이나 대도시로 전입한 법인이 5년 안에 증자해도 3배입니다.</li><li>중과 제외 업종이 있습니다(지방세법 시행령 제26조 제1항).</li><li>자본 관련 변경(발행할 주식의 총수 등)을 증자등기와 함께 내도 등록면허세는 증자 몫만 냅니다.</li></ul>';}});

addEntry({id:'forms',part:'부록',title:'법인등기 신청서 양식 찾기',sub:'대법원 법인등기 양식 191종 · 첨부서면 · 등기신청안내 · 첨부서면 예시',kw:'양식 찾기 서식 첨부서면 등기신청안내 부록 공식 유한회사 합명 합자 지배인 사단법인',static:true,free:true,
  html:function(){
    var L=(typeof LIB!=='undefined')?LIB:{forms:[],groups:[],examples:[]};
    return '<p class="hint">대법원 인터넷등기소 법인등기 신청서 양식 '+L.forms.length+'종의 첨부서면란과, 양식에 붙은 등기신청안내 '+L.forms.filter(function(f){return f.g;}).length+'종을 옮겼습니다(2026. 11. 21. 내려받은 공식 자료). 이 프로그램에서 다루는 등기는 "열기"로 바로 갑니다.</p>'+
      '<div class="libbar"><input id="libq" type="search" placeholder="양식 이름이나 서류로 찾기 (예: 합병, 사원총회, 지배인)" aria-label="양식 찾기"></div>'+
      '<div class="chips" id="libg">'+['전체'].concat(L.groups).concat(['첨부서면 예시']).map(function(g,i){return '<button type="button" class="chip" data-lg="'+esc(g)+'" aria-pressed="'+(i===0)+'">'+esc(g)+'</button>';}).join('')+'</div>'+
      '<div id="libn" class="hint"></div><div id="libl"></div>';
  },
  bind:function(){
    var L=LIB,grp='전체',q='';
    function draw(){
      var el=$('libl'),h='',n=0;
      if(grp==='첨부서면 예시'){
        h=L.examples.map(function(x){return '<details class="writ"><summary>'+esc(x.title)+' <span class="hint">공식 예시</span></summary><div class="shots">'+x.images.map(function(m){return '<figure><img loading="lazy" src="blank/'+m+'" alt="'+esc(x.title)+' 공식 예시"></figure>';}).join('')+'</div></details>';}).join('');
        $('libn').textContent='인터넷등기소 첨부서면 예시 '+L.examples.length+'종';el.innerHTML=h;return;
      }
      var words=q.trim().split(/\s+/).filter(Boolean);
      L.forms.forEach(function(f,i){
        if(grp!=='전체'&&f.gr!==grp)return;
        var hay=(f.no+' '+f.t+' '+f.a.join(' ')).replace(/\s/g,'');
        if(words.some(function(w){return hay.indexOf(w)<0;}))return;
        n++;
        h+='<details class="writ lib" data-i="'+i+'"><summary>'+(f.no?'[양식 제'+esc(f.no)+'호] ':'')+esc(f.t)+(f.g?' <span class="tag opt">안내</span>':'')+(f.e?' <span class="tag gz">프로그램</span>':'')+'</summary><div class="libbody"></div></details>';
      });
      $('libn').textContent=n+'종';el.innerHTML=h||'<p class="hint">찾는 양식이 없습니다. 다른 낱말로 찾아 보세요.</p>';
    }
    function fill(d){
      var f=L.forms[+d.getAttribute('data-i')],b=d.querySelector('.libbody');if(b.getAttribute('data-done'))return;b.setAttribute('data-done','1');
      var h=(f.e?'<div class="tools"><a class="btn primary" href="#'+f.e+'">이 등기 열기</a></div>':'');
      if(f.m&&f.m.length)h+='<h4>빈 양식 <span class="hint">'+f.m.length+'쪽 · 눌러서 크게 보기</span></h4><div class="shots">'+f.m.map(function(m,j){return '<figure><img loading="lazy" src="lib/'+m+'" alt="'+esc(f.t)+' 빈 양식 '+(j+1)+'쪽"></figure>';}).join('')+'</div>';
      h+='<h4>신청서 첨부서면란 <span class="hint">양식에 인쇄된 칸 전체입니다. 사안에 해당하는 서면만 내고 나머지는 지웁니다.</span></h4>'+(f.a.length?'<ol class="plain">'+f.a.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>':'<p class="hint">첨부서면란이 없는 서식입니다.</p>');
      if(f.g){h+='<div class="hint">등기신청안내 불러오는 중…</div>';b.innerHTML=h;
        loadGuides().then(function(G){var S=G[f.k]||[];b.querySelector('.hint:last-child').outerHTML=S.map(function(x){return '<h4>'+esc(x.h)+'</h4>'+x.ps.map(function(p){return '<p>'+esc(p)+'</p>';}).join('');}).join('');})
          .catch(function(){b.querySelector('.hint:last-child').textContent='등기신청안내를 불러오지 못했습니다. 연결을 확인하고 다시 열어 주세요.';});
      }else b.innerHTML=h+'<p class="hint">이 양식에는 별도의 등기신청안내가 없습니다.</p>';
    }
    $('libq').addEventListener('input',function(){q=this.value;draw();});
    $('libg').addEventListener('click',function(ev){var t=ev.target.closest('[data-lg]');if(!t)return;grp=t.getAttribute('data-lg');[].forEach.call(this.querySelectorAll('[data-lg]'),function(x){x.setAttribute('aria-pressed',x===t);});draw();});
    $('libl').addEventListener('toggle',function(ev){var d=ev.target;if(d.open&&d.classList.contains('lib'))fill(d);},true);
    $('libl').addEventListener('click',function(ev){var im=ev.target.closest('.shots img');if(im&&typeof openZoom==='function')openZoom(im.src);});
    draw();
  }});
var _GP=null;function loadGuides(){if(!_GP)_GP=fetch('library_guides.json?v='+((typeof CONFIG!=='undefined'&&CONFIG.ver)||'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).catch(function(e){_GP=null;throw e;});return _GP;}

/* ---------- 사례 1 ---------- */
addCase({id:'c1',no:1,entry:'officer',title:'임기가 끝나는 사내이사를 다시 선임하는 경우(중임)',company:'주식회사 한빛테크',
  preset:{reason:'chung',target:'dir',rep:false,board:'yes',res:'meet',foreign:false,short:false,method:'visit',count:1,date:'2026-03-28'},
  facts:[['회사','주식회사 한빛테크 (비상장, 본점 서울특별시)'],['자본금','5억 원'],['기관','이사 3명(대표이사 박서연, 사내이사 김민준·이도윤), 감사 1명, 이사회 설치'],['정관','이사 임기 3년, 임기 연장 규정 없음'],['대상 이사','사내이사 김민준: 2023. 3. 28. 취임, 2026. 3. 27. 임기만료'],['결의','2026. 3. 20. 임시주주총회에서 김민준을 다시 사내이사로 선임'],['취임승낙','김민준이 같은 날(임기만료 전) 승낙'],['신청','2026. 3. 30. 방문신청']],
  story:'한빛테크는 사내이사 김민준의 임기가 끝나기 일주일 전에 임시주주총회를 열어 그를 다시 선임했습니다. 임기가 끝나는 날과 새 임기가 시작하는 날 사이에 공백이 없으므로 등기 원인은 중임이고, 중임일은 결의일(3월 20일)이 아니라 임기만료일 다음 날인 3월 28일입니다. 등기 마감은 4월 10일입니다.',
  images:['case1_1.jpg','case1_2.jpg'],
  writs:[{t:'임시주주총회 의사록',x:'임시주주총회 의사록\n\n1. 일시: 2026년 3월 20일 오전 10시\n2. 장소: 서울특별시 ○○구 ○○로 00, 본점 회의실\n3. 발행주식 총수: 100,000주 (주주 총수 5명)\n4. 출석 주주: 5명, 출석 주주의 주식 수 100,000주\n\n대표이사 박서연은 정관에 따라 의장이 되어, 위와 같이 주주가 출석하여\n총회가 적법하게 성립하였음을 알리고 개회를 선언하였다.\n\n제1호 의안: 이사 선임의 건\n의장은 사내이사 김민준의 임기가 2026년 3월 27일 만료됨을 설명하고,\n그를 사내이사로 다시 선임할 것을 물었다. 출석 주주 전원이 찬성하여\n다음 사람을 사내이사로 선임하였다.\n\n    사내이사 김민준(800101-1******)\n\n피선임자는 이 자리에서 취임을 승낙하였다.\n\n의장은 의안 심의를 마쳤음을 알리고 오전 10시 30분 폐회를 선언하였다.\n위 의사의 경과와 결과를 분명히 하기 위하여 이 의사록을 작성하고\n의장과 출석한 이사가 기명날인한다.\n\n2026년 3월 20일\n주식회사 한빛테크\n의장 대표이사  박서연  (인)\n      사내이사  김민준  (인)\n      사내이사  이도윤  (인)'},
    {t:'취임승낙서',x:'취임승낙서\n\n본인은 2026년 3월 20일 개최된 주식회사 한빛테크 임시주주총회에서\n사내이사로 다시 선임되었으므로 그 취임을 승낙합니다.\n\n2026년 3월 20일\n\n사내이사     김민준  (개인인감 날인)\n주민등록번호 800101-1******\n주소         서울특별시 ○○구 ○○로 00\n\n주식회사 한빛테크 귀중'}],
  tips:['자본금 5억 원이라도 현실 총회 의사록은 공증이 필요합니다. 공증을 피하려면 주주 전원 서면결의(상법 제363조 제4항)를 씁니다.','김민준이 대표이사를 겸했다면 이사회에서 대표이사로 다시 선정하고 대표이사 중임도 함께 등기합니다.']
});

/* ===== 사례별 신청서 첨부서면: 필요서류 목록에서 바로 만든다(작성례 이미지·책·프로그램이 같은 목록을 씀) =====
   c.use   : '해당 시' 서류 중 이 사례에서 실제로 붙이는 것
   c.qty   : 통수(기본 1)
   c.merge : 따로 붙이지 않고 다른 서면으로 갈음하는 것 {서류명 일부: 기타란 문구}
   c.split : 신청서가 여럿일 때 [{img, title, take:[서류명 일부], cite:[원용할 서류명 일부]}] */
/* 받침에 따라 조사를 붙인다: josa('문재경','은','는') → 문재경은, josa('행사','으로','로') → 행사로 */
function josa(w,a,b){w=String(w);var c=w.charCodeAt(w.length-1)-0xAC00,bat=c>=0&&c<11172&&c%28!==0;if(a==='으로'&&c%28===8)bat=false;return w+(bat?a:b);}
function caseAttach(c){
  var e=BYID[c.entry],s=eff(e,Object.assign({},e.defaults,c.preset)),docs=e.docs(s);
  function has(n,arr){return (arr||[]).some(function(k){return n.indexOf(k)>=0;});}
  function q(n){for(var k in (c.qty||{}))if(n.indexOf(k)>=0)return c.qty[k];return 1;}
  var base=docs.filter(function(d){return !/등기신청서$/.test(d.n)&&d.tags.indexOf('함께 제출')<0&&(d.tags.indexOf('해당 시')<0||has(d.n,c.use));});
  function item(d,how,note){return {n:d.n,q:how==='attach'?q(d.n):0,how:how,note:note||''};}
  function build(list,cite){
    return list.map(function(d){
      for(var k in (c.merge||{}))if(d.n.indexOf(k)>=0)return item(d,'merge',c.merge[k]);
      if(has(d.n,cite))return item(d,'cite',cite.title+'에 붙인 것을 원용(상업등기규칙 제53조 제2항)');
      if(/^사임자 인감증명서$/.test(d.n)&&base.some(function(x){return /사임서$/.test(x.n);}))return item(d,'incl','사임서에 붙임');
      if(/인감증명서$/.test(d.n)&&base.some(function(x){return /취임승낙서$/.test(x.n);}))return item(d,'incl','취임승낙서에 붙임');
      return item(d,'attach');
    });
  }
  var first=c.images[0].replace(/_\d+\.jpg$/,'');
  if(!c.split)return [{img:first,title:(e.formName||'신청서'),items:build(base,null)}];
  return c.split.map(function(g,i){
    var list=base.filter(function(d){return has(d.n,g.take)||has(d.n,g.cite);}),cite=null;
    if(g.cite){cite=g.cite.slice();cite.title=c.split[0].title;}
    return {img:g.img,title:g.title,items:build(list,cite)};
  });
}
function attachText(it){return it.how==='attach'?it.n+' '+it.q+'통':it.n+' — '+it.note;}
/* 신청서 기재 탭의 첨부서면 칸: 필요서류 목록에서 만든다 */
function attachRow(docs){
  var hasSeal=docs.some(function(d){return /취임승낙서$/.test(d.n);});
  return docs.filter(function(d){return !/등기신청서$/.test(d.n)&&d.tags.indexOf('함께 제출')<0&&!(hasSeal&&/인감증명서$/.test(d.n));}).map(function(d){
    return d.n+(hasSeal&&/취임승낙서$/.test(d.n)?'(인감증명서 포함)':'')+(d.tags.indexOf('해당 시')>=0?'(해당 시)':'')+(d.tags.indexOf('공증')>=0?'(공증)':'');
  }).join('\n');
}
function withAttachRow(rows,docs){
  var R=rows.filter(function(r){return r[0]!=='첨부서면';}),i=R.map(function(r){return r[0];}).indexOf('신청인');
  R.splice(i<0?R.length:i,0,['첨부서면',attachRow(docs)]);return R;
}
