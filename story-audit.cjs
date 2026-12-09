'use strict';
// Coverage audit; metadata and related regional themes are never counted as an individual story.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
global.window=global;
for(const f of ['data.js','premium-data.js','research.js','extras.js','accuracy-data.js','museum-data.js','castle-directory-data.js','historic-spots.js','guide-data.js','guide.js','museums.js'])require('./'+f);
const groups=[['castle',[...CASTLES,...CASTLE_PREMIUM_DATA,...CASTLE_DIRECTORY_DATA]],['facility',CASTLE_MUSEUM_LAYER.catalogue()]];
const rows=[],ids=new Set();
for(const [type,places] of groups)for(const c of places){
 const id=type+':'+c.id;assert(!ids.has(id),'duplicate '+id);ids.add(id);
 const m=CASTLE_GUIDE.storyModel(c,type==='facility'),regional=CASTLE_GUIDE.heritageContext(c),sources=(m.sources||[]).filter(([label,u])=>typeof u==='string'&&/^https:\/\//.test(u)&&/個別資料|概要の出典/.test(label));
 const gaps=[];
 if(m.metadata||!m.text?.trim())gaps.push('individual_history');
 if(m.unconfirmed||!sources.length)gaps.push('source');
 if(!m.school?.trim())gaps.push('school_context');
 if(!m.look?.trim())gaps.push('site_specific_observation');
 // A chronological statement is not necessarily a complete history. This check only detects absence.
 if(!m.chronology?.length&&!/(?:[0-9０-９]{3,4}年|[0-9０-９]{1,2}世紀|時代|(?:元和|慶長|寛永|天正|永禄|文禄|享保|寛政|嘉永|安政|慶応|明治|大正|昭和)[元一二三四五六七八九十0-9０-９]+年)/.test(m.text||''))gaps.push('historical_time');
 const classification=m.metadata?'metadata_only':m.unconfirmed||!sources.length?'reference':'sourced';
 assert(m.metadata?(!m.text&&!m.paragraphs?.length):!!m.text,'placeholder or empty story '+id);
 rows.push({id,name:c.name,area:c.area,type,classification,regionalContext:!!regional,gaps,sourceUrls:[...new Set([...(m.sources||[]).map(x=>x[1]),c.official,c.source,...(c.sources||[])].filter(x=>typeof x==='string'&&/^https:\/\//.test(x)))],paragraphCount:m.paragraphs?.length||0});
}
const counts={},gapCounts={};for(const r of rows){counts[r.classification]=(counts[r.classification]||0)+1;for(const g of r.gaps)gapCounts[g]=(gapCounts[g]||0)+1}
const summary={total:rows.length,rawRegisteredRecords:CASTLES.length+CASTLE_PREMIUM_DATA.length+CASTLE_DIRECTORY_DATA.length+CASTLE_MUSEUMS.length+CASTLE_HISTORIC_SPOTS.filter(m=>!CASTLE_DIRECTORY_DATA.some(c=>c.legacyHistoricId===m.id)).length+CASTLE_BATTLE_DIRECTORY.length,counts,gapCounts,linkedRegionalContext:rows.filter(r=>r.regionalContext).length,passesStructuralGate:rows.filter(r=>!r.gaps.length).length,requiresFurtherWork:rows.filter(r=>r.gaps.length).length,notice:'Structural checks are not a substitute for individual source verification.'};
const out=process.argv.find(x=>!x.startsWith('--')&&x!==process.argv[0]&&x!==process.argv[1])||'research-work';fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'story-coverage.json'),JSON.stringify({summary,rows},null,2)+'\n');
const csv=x=>'"'+String(x??'').replace(/"/g,'""')+'"';
fs.writeFileSync(path.join(out,'story-coverage.csv'),'\ufeff'+[['id','name','area','classification','missing','source_urls'],...rows.map(r=>[r.id,r.name,r.area,r.classification,r.gaps.join(' / '),r.sourceUrls.join(' / ')])].map(r=>r.map(csv).join(',')).join('\r\n')+'\r\n');
console.log(JSON.stringify(summary));
if(process.argv.includes('--strict')&&summary.requiresFurtherWork){console.error('Incomplete individual history coverage; release blocked.');process.exitCode=1;}
