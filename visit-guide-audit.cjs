'use strict';
// Local-only catalogue audit. No requests, no edits to existing data.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
global.window=global;global.document={addEventListener(){},getElementById(){return null}};global.MutationObserver=class{observe(){} disconnect(){}};if(!global.localStorage)global.localStorage={getItem(){return null},setItem(){}};
for(const f of ['data.js','premium-data.js','research.js','extras.js','accuracy-data.js','museum-data.js','castle-directory-data.js','historic-spots.js','guide-data.js','visit-guide.js','guide.js','museums.js'])require('./'+f);
const app=fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),begin=app.indexOf('const officialFields='),end=app.indexOf('const blankExt=',begin);assert(begin>=0&&end>begin,'legacy source boundary');vm.runInNewContext(app.slice(begin,end),{window:global});assert(global.CASTLE_VISIT_LEGACY);
const rows=[],counts={},queue=[],seen=new Set(),order=['restricted','access','station','duration','place','equipment','remains','stamp','school'];
for(const [kind,items] of [['castle',[...CASTLES,...CASTLE_PREMIUM_DATA,...CASTLE_DIRECTORY_DATA]],['facility',CASTLE_MUSEUM_LAYER.catalogue()]])for(const c of items){
 const id=kind+':'+c.id;assert(!seen.has(id),'duplicate '+id);seen.add(id);
 const m=CASTLE_GUIDE.visitGuideModel(c,kind==='facility');assert.equal(m.fields.length,9);
 for(const f of m.fields){assert(f.value&&f.status);if(f.status==='sourced')assert(f.sources.length);counts[f.key]??={};counts[f.key][f.status]=(counts[f.key][f.status]||0)+1;}
 const tasks=m.fields.filter(f=>f.status!=='sourced'&&f.status!=='not_applicable').sort((a,b)=>order.indexOf(a.key)-order.indexOf(b.key));
 if(tasks.length)queue.push({id,name:c.name,area:c.area,fields:tasks.map(f=>({key:f.key,label:f.label,status:f.status,value:f.value,sourceUrls:f.sources,search:[c.name,c.area,f.query].join(' ')}))});
 rows.push({kind,...m});
}
const summary={version:require('./version.json').version,total:rows.length,fields:counts,completedAllNine:rows.filter(r=>r.coverage.sourced+r.coverage.notApplicable===9).length};
const out=process.argv[2]||'research-work';fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'visit-guide-audit.json'),JSON.stringify({summary,rows},null,2)+'\n');
fs.writeFileSync(path.join(out,'visit-guide-research-queue.json'),JSON.stringify({summary,queue},null,2)+'\n');
const cell=x=>{let s=String(x??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
const csv=[['id','name','area','field','status','value','note','source_urls','checked'],...rows.flatMap(r=>r.fields.map(f=>[r.kind+':'+r.id,r.name,r.area,f.label,f.status,f.value,f.note,f.sources.join(' | '),f.checked]))].map(r=>r.map(cell).join(',')).join('\r\n');
fs.writeFileSync(path.join(out,'visit-guide-audit.csv'),'\ufeff'+csv+'\r\n');console.log(JSON.stringify(summary));
