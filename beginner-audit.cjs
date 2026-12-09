'use strict';
// Full inventory evidence audit. Missing evidence is not a completed individual review.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
global.window=global;
for(const f of ['data.js','premium-data.js','research.js','extras.js','accuracy-data.js','museum-data.js','castle-directory-data.js','historic-spots.js','guide-data.js','guide.js','museums.js'])require('./'+f);
const rows=[],counts={},coverage={},seen=new Set();
for(const [type,items] of [['castle',[...CASTLES,...CASTLE_PREMIUM_DATA,...CASTLE_DIRECTORY_DATA]],['facility',CASTLE_MUSEUM_LAYER.catalogue()]])for(const c of items){
 const a=CASTLE_GUIDE.beginnerAudit(c,type==='facility',true),id=type+':'+c.id;
 assert(!seen.has(id),'duplicate '+id);seen.add(id);assert(a.key&&a.label&&a.reason);assert(a.missing.every(k=>['position','public','access','learning','walk'].includes(k)));
 if(a.station)assert(Number.isFinite(a.station.km)&&a.station.km>=0&&a.station.km<=50);
 counts[a.key]=(counts[a.key]||0)+1;for(const k of a.missing)coverage[k]=(coverage[k]||0)+1;
 rows.push({id,name:c.name,area:c.area,type,...a});
}
assert.equal(rows.length,CASTLES.length+CASTLE_PREMIUM_DATA.length+CASTLE_DIRECTORY_DATA.length+CASTLE_MUSEUM_LAYER.catalogue().length);
const summary={version:require('./version.json').version,total:rows.length,ratings:counts,missingFields:coverage,completeEvidence:rows.filter(r=>!r.missing.length).length,stationCandidates:rows.filter(r=>r.station).length};
const folder=process.argv[2]||'research-work';fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(path.join(folder,'beginner-audit.json'),JSON.stringify({summary,rows},null,2)+'\n');
const csv=x=>'"'+String(x??'').replace(/"/g,'""')+'"';fs.writeFileSync(path.join(folder,'beginner-audit.csv'),'\ufeff'+[['id','name','area','type','rating','evidence','missing','station','straight_km','source_urls'],...rows.map(r=>[r.id,r.name,r.area,r.type,r.label,r.evidence,r.missing.join(' / '),r.station?.name,r.station?.km,r.sources.join(' / ')])].map(r=>r.map(csv).join(',')).join('\r\n')+'\r\n');
console.log(JSON.stringify(summary));
