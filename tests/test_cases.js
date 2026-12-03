const fs=require('fs'),vm=require('vm');
const path=require('path');const ROOT=path.join(__dirname,'..');const B=ROOT+'/src/';
const ctx={};vm.createContext(ctx);vm.runInContext(['core.js'].concat(JSON.parse(fs.readFileSync(B+'case_files.json','utf8'))).map(f=>fs.readFileSync(B+f,'utf8')).join('\n')+';this.X={BYID,CASES,eff,deadline,fmtD,BR_NOTARY};',ctx);
const X=ctx.X;let fail=0;
function eq(a,b,m){if(a!==b){console.log('FAIL',m,a,'!=',b);fail++;}else console.log('ok',m);}
const expect={c45:[755000,'2026. 3. 23.(월)'],c46:[142000,'2026. 5. 11.(월)'],c47:[170000,'2026. 11. 24.(화)'],c48:[55240,'2026. 5. 26.(화)'],c49:[55240,'2026. 7. 28.(화)'],c50:[55240,'2026. 9. 22.(화)'],c51:[55240,'2026. 10. 27.(화)'],c52:[151000,'2026. 11. 3.(화)'],c53:[55240,'2026. 12. 21.(월)'],c54:[197240,'2026. 7. 20.(월)'],c55:[625480,'2026. 10. 26.(월)'],c56:[110480,'2026. 9. 8.(화)'],c57:[55240,'2026. 12. 15.(화)'],c58:[110480,'2026. 9. 29.(화)'],c59:[101440,'2026. 2. 23.(월)'],c43:[55240,'2026. 10. 26.(월)'],c44:[110480,'2026. 11. 19.(목)'],c36:[542240,'2026. 8. 18.(화)'],c37:[1585480,'2026. 9. 28.(월)'],c38:[7290240,'2026. 12. 15.(화)'],c39:[605240,'2027. 1. 4.(월)'],c40:[302240,'2026. 9. 8.(화)'],c41:[1105480,'2026. 11. 3.(화)'],c42:[138480,'2026. 10. 20.(화)'],c25:[55240,'2026. 5. 14.(목)'],c26:[55240,'2026. 12. 1.(화)'],c27:[247000,'2027. 1. 14.(목)'],c28:[55240,'2026. 7. 14.(화)'],c29:[55240,'2026. 11. 13.(금)'],c30:[583000,'2026. 12. 14.(월)'],c31:[55240,'2026. 6. 12.(금)'],c32:[55240,'2026. 12. 14.(월)'],c33:[55240,'2026. 7. 29.(수)'],c34:[55240,'2026. 10. 29.(목)'],c35:[16807000,'2026. 12. 17.(목)'],c15:[55240,'2026. 7. 3.(금)'],c16:[55240,'2026. 10. 2.(금)'],c17:[55240,'2026. 12. 18.(금)'],c18:[487000,'2026. 8. 5.(수)'],c19:[247000,'2026. 4. 10.(금)'],c20:[55240,'2026. 10. 14.(수)'],c21:[55240,'2026. 10. 26.(월)'],c22:[55240,'2026. 12. 29.(화)'],c23:[62240,'2026. 11. 30.(월)'],c24:[412000,'2026. 12. 4.(금)'],c10:[55240,'2026. 10. 20.(화)'],c11:[142000,'2026. 9. 14.(월)'],c12:[55240,'2026. 11. 16.(월)'],c13:[55240,'2026. 12. 14.(월)'],c14:[2435000,'2026. 11. 3.(화)'],c1:[55240,'2026. 4. 10.(금)'],c2:[170000,'2026. 5. 4.(월)'],c3:[1447000,'2026. 6. 5.(금)'],c4:[1475000,'2026. 6. 19.(금)'],c5:[55240,'2026. 7. 15.(수)'],c6:[110480,'2026. 9. 3.(목)'],c7:[55240,'2026. 9. 29.(화)'],c8:[110480,'2026. 10. 14.(수)'],c9:[55240,'2027. 1. 4.(월)']};
for(const id in X.CASES)for(const c of X.CASES[id]){
  const e=X.BYID[c.entry],s=X.eff(e,{...e.defaults,...c.preset});
  const t=e.tax(s),tot=t.lines.reduce((a,l)=>a+l[1],0),dl=e.dl(s),dd=X.deadline(dl.base||s.date,dl.include);
  eq(tot,expect[c.id][0],c.id+' 공과금');eq(X.fmtD(dd.dt),expect[c.id][1],c.id+' 기한');
  e.form(s);e.explain(s);e.alerts(s);
  console.log('  ',e.docs(s).map(d=>d.n).join(' | '));
}
// every entry with random states shouldn't throw
for(const id of ['officer','hq','rights','found','repaddr','branch','arts','dissolve','liqend']){const e=X.BYID[id];let n=0;
  for(let i=0;i<400;i++){const s={...e.defaults};for(const c of e.conds){if(c.t==='chips'){const O=typeof c.o==='function'?c.o(s):c.o;s[c.k]=O[Math.random()*O.length|0][0];}if(c.t==='toggle')s[c.k]=Math.random()<.5;if(c.t==='money')s[c.k]=[0,5e7,9e8,2e9][Math.random()*4|0];if(c.t==='date')s[c.k]=Math.random()<.5?'':'2026-11-'+(10+(Math.random()*18|0));}
    const v=X.eff(e,s);e.docs(v);e.tax(v);e.form(v);e.explain(v);e.alerts(v);e.dl(v);n++;}
  console.log('fuzz ok',id,n);}
// 청산종결 기간 점검
const L=X.BYID.liqend;let a=L.alerts({...L.defaults,liqDate:'2026-09-30',noticeDate:'2026-10-07',date:'2026-11-15'}).join(' ');
eq(/너무 이름/.test(a)&&/신고기간/.test(a),true,'청산종결 2개월·신고기간 경고');
a=L.alerts({...L.defaults,liqDate:'2026-09-30',noticeDate:'2026-10-07',date:'2026-12-21'}).join(' ');eq(/너무 이름/.test(a),false,'사례9 기간 통과');
// 지점 대도시 설치 중과
const Bt=X.BYID.branch.tax(X.eff(X.BYID.branch,{...X.BYID.branch.defaults,metro:true,count:2}));eq(Bt.lines[0][1],241200,'대도시 지점 2건 120,600×2');
// 행정구역 변경 면제
const Rt=X.BYID.repaddr.tax(X.eff(X.BYID.repaddr,{...X.BYID.repaddr.defaults,cause:'admin'}));eq(Rt.lines.reduce((x,l)=>x+l[1],0),0,'행정구역 변경 0원');
// 상호·목적·공고 3건
const At=X.BYID.arts.tax(X.eff(X.BYID.arts,{...X.BYID.arts.defaults,purpose:true,notice:true}));eq(At.lines.reduce((x,l)=>x+l[1],0),120600+24120+21000,'정관 3건');
// 지점: 결정서·유한회사·정관 변경 공증
// 임원변경: 정관은 어떤 사유든 필수(해당 시 아님)
{const O=X.BYID.officer;for(const r of ['chung','new','resign','expire','death']){const d=O.docs(X.eff(O,{...O.defaults,reason:r})).find(x=>x.n==='정관');eq(!!d&&!d.tags.includes('해당 시'),true,'임원변경('+r+') 정관 필수');}}
const Br=X.BYID.branch,bd=st=>Br.docs(X.eff(Br,{...Br.defaults,...st}));
let d=bd({board:'no'});eq(d.some(x=>/결정서/.test(x.n)&&!x.tags.includes('공증')),true,'소규모 주식회사 결정서·공증 없음');
d=bd({org:'yu',board:'no'});eq(d.some(x=>/결정서/.test(x.n)&&/과반수/.test(x.who)),true,'유한회사 이사 과반수 결정서');
d=bd({org:'yu',board:'yes',arts:true});eq(d.some(x=>x.n==='사원총회 의사록'&&x.tags.includes('공증')),true,'유한회사 정관 변경 사원총회 의사록 공증');
eq(d.some(x=>x.n==='이사회 의사록'&&x.tags.includes('공증')),true,'정관 변경 동반 시 이사회 의사록도 공증');
d=bd({board:'yes'});eq(d.some(x=>x.n==='이사회 의사록'&&x.tags.includes('공증')),X.BR_NOTARY==='practice','정관 변경 없는 이사회 의사록 공증 표시는 기준에 따름');
eq(Br.form(X.eff(Br,{...Br.defaults,org:'yu',board:'no'}))[1][1].includes('이사 과반수의 결정'),true,'유한회사 등기의 사유');
// 작성례 첨부서면란 = 프로그램 사례별 첨부서면
const ATT=JSON.parse(fs.readFileSync(ROOT+'/forms/attach.json','utf8')),REP=JSON.parse(fs.readFileSync(ROOT+'/forms/attach_report.json','utf8'));
const X2={};vm.runInContext(';this.Y={caseAttach};',ctx);
for(const id in X.CASES)for(const c of X.CASES[id])for(const g of ctx.Y.caseAttach(c)){
  eq(JSON.stringify(ATT[g.img]&&ATT[g.img].items),JSON.stringify(g.items),g.img+' 이미지용 목록 최신');
  const r=(REP[g.img]||[]).filter(x=>x[0]!=='__struck__');eq(r.length,g.items.length,g.img+' 모든 서류가 첨부서면란에 반영');
  eq(r.filter(x=>x[1]==='attach'&&x[2]==='기타').length,0,g.img+' 인쇄된 줄이 있는 서류는 그 줄에 통수');}
console.log(fail?fail+' FAILED':'ALL PASS');
