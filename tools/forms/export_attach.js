const fs=require('fs'),vm=require('vm');const ROOT=require('path').join(__dirname,'..','..');const B=ROOT+'/src/';const ctx={};vm.createContext(ctx);
vm.runInContext(['core.js'].concat(JSON.parse(fs.readFileSync(B+'case_files.json','utf8'))).map(f=>fs.readFileSync(B+f,'utf8')).join('\n')+';this.X={CASES,caseAttach};',ctx);
const out={};for(const id in ctx.X.CASES)for(const c of ctx.X.CASES[id])for(const g of ctx.X.caseAttach(c))out[g.img]=g;
fs.writeFileSync(ROOT+'/forms/attach.json',JSON.stringify(out,null,1));
for(const k in out){console.log(k,out[k].title);out[k].items.forEach(i=>console.log('   ',i.how,i.q,i.n,i.note));}
