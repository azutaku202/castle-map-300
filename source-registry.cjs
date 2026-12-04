'use strict';
const fs=require('node:fs');
global.window=global;
for(const f of ['data.js','premium-data.js','research.js','extras.js','accuracy-data.js','museum-data.js','guide-data.js','guide.js'])require('./'+f);
const rows={};
for(const c of [...CASTLES,...CASTLE_PREMIUM_DATA.map(c=>({...c,group:4}))]){
 const a=CASTLE_GUIDE_ADDITIONS[c.id]||{},d=CASTLE_RESEARCH[c.id]||{},r=CASTLE_GUIDE.access(c),h=CASTLE_GUIDE.history(c),m=CASTLE_GUIDE.facilities(c);const map=new Map();
 const add=(raw,kind,name='')=>{try{const u=new URL(raw);if(u.protocol!=='https:'||u.username||u.password||u.port||u.hostname==='www.google.com'||u.hostname==='maps.apple.com')return;u.hash='';const url=u.href;const item=map.get(url)||{url,kinds:[],facilities:[]};if(!item.kinds.includes(kind))item.kinds.push(kind);if(name&&!item.facilities.includes(name))item.facilities.push(name);map.set(url,item);}catch{}};
 for(const x of h.items)if(x.confirmed)add(x.source,'history');add(a.timelineSource,'history');add(c.historySource,'history');add(a.accessSource,'access');add(a.walkSource,'access');add(d.accessSource,'access');add(r.source,'access');for(const x of [...(a.ratingSources||[]),...(d.ratingSources||[])])add(x,'timetable');
 for(const x of m){add(x.official,'museum',x.name);for(const u of x.sources||[])add(u,'museum');}
 for(const x of [a.official,d.official,a.museumStatusSource,d.noticeSource])add(x,'official');for(const x of [...(a.extraSources||[]),...(d.extraSources||[])])add(x,'official');for(const x of d.temporary||[])add(x.source,'official');
 rows[String(c.id)]={name:c.name,position:{lat:c.lat,lon:c.lon},aliases:[...new Set([c.name,c.group===3?c.place?.split(',')[0].trim():null].filter(Boolean))],needs:{museum:m.length===0,walk:!((Number.isFinite(a.walk)||Number.isFinite(d.walk)||Number.isFinite(CASTLE_WALK_SEGMENTS[c.id]?.minutes))&&(a.accessSource||d.accessSource)),rating:r.kind!=='verified'},sources:[...map.values()]};
}
if(Object.keys(rows).length!==383)throw Error('Expected 383 castles');fs.writeFileSync('source-registry.json',JSON.stringify({schema:1,castles:rows},null,2)+'\n');console.log('Castles:',Object.keys(rows).length,'Unique URLs:',new Set(Object.values(rows).flatMap(x=>x.sources.map(s=>s.url))).size);
