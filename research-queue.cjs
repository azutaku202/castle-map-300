'use strict';
// Review assignments, not verified facts or claims of independent human/AI workers.
const fs=require('node:fs');
const path=require('node:path');
const registry=require('./source-registry.json');
global.window=global;
for(const f of ['data.js','premium-data.js','research.js','extras.js','accuracy-data.js','museum-data.js','castle-directory-data.js','historic-spots.js','guide-data.js','guide.js','museums.js'])require('./'+f);
const out=process.argv[2]||'research-work';
const areas=new Map([...CASTLES,...CASTLE_PREMIUM_DATA].map(c=>[String(c.id),c.area]));
const tasks=[];
const priority=area=>/徳島|香川|愛媛|高知|福岡|佐賀|長崎|熊本|大分|宮崎|鹿児島|沖縄/.test(area)?0:1;
const add=(id,name,area,kind,missing,sources,weight)=>tasks.push({id,name,area,kind,missing,sources:[...new Set(sources.filter(Boolean))],weight,priority:priority(area),status:'pending_review'});
for(const [id,c] of Object.entries(registry.castles)){
 const missing=c.review.missing||[],area=areas.get(id)||'地域未確認';
 for(const [kind,keys,kinds,weight] of [['museum',['museum','museum-details','museum-current-status'],['museum','official','history'],3],['transit',['route','walking','route-scope'],['access','official'],3],['rating',['rating'],['access','timetable','official'],5],['history',['history','history-sourced'],['history','official'],3]]){
  const fields=missing.filter(m=>keys.includes(m));if(!fields.length)continue;
  add('castle:'+id+':'+kind,c.name,area,kind,fields,c.sources.filter(s=>s.kinds.some(k=>kinds.includes(k))).map(s=>s.url),weight);
 }
}
for(const m of CASTLE_MUSEUM_LAYER.catalogue()){
 const fields=['address','exhibits','hours','closed','fee'].filter(k=>!m[k]||/未確認|未照合|市町村まで確認/.test(m[k]));
 if(m.verification==='directory')fields.unshift('individual_source');
 if(!fields.length)continue;
 add('facility:'+m.id,m.name,m.area,'facility',fields,[m.official,...(m.sources||[])],2+Math.min(3,fields.length));
}
for(const [type,rows] of [['castle',[...CASTLES,...CASTLE_PREMIUM_DATA,...CASTLE_DIRECTORY_DATA]],['facility',CASTLE_MUSEUM_LAYER.catalogue()]])for(const c of rows){const a=CASTLE_GUIDE.beginnerAudit(c,type==='facility',false);if(a.missing.length)add('beginner:'+type+':'+c.id,c.name,c.area,'beginner',a.missing,a.sources,2+a.missing.length);}
if(new Set(tasks.map(t=>t.id)).size!==tasks.length)throw Error('duplicate task IDs');
// Heavy tasks go first within priority; least-loaded lane receives next task.
const lanes=Array.from({length:12},(_,i)=>({lane:i+1,weight:0,count:0}));
for(const t of tasks.sort((a,b)=>a.priority-b.priority||b.weight-a.weight||a.area.localeCompare(b.area,'ja')||a.id.localeCompare(b.id))){
 const lane=lanes.reduce((a,b)=>a.weight<=b.weight?a:b);t.lane=lane.lane;lane.weight+=t.weight;lane.count++;
}
const counts={};for(const t of tasks)counts[t.kind]=(counts[t.kind]||0)+1;
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'research-tasks.json'),JSON.stringify({version:require('./version.json').version,counts,lanes,tasks},null,2)+'\n');
const csv=x=>'"'+String(x??'').replace(/"/g,'""')+'"';
fs.writeFileSync(path.join(out,'research-tasks.csv'),'\ufeff'+[['lane','priority','id','name','area','kind','missing','status','sources'],...tasks.map(t=>[t.lane,t.priority,t.id,t.name,t.area,t.kind,t.missing.join(' / '),t.status,t.sources.join(' / ')])].map(r=>r.map(csv).join(',')).join('\r\n')+'\r\n');
console.log(JSON.stringify({total:tasks.length,counts,lanes}));
