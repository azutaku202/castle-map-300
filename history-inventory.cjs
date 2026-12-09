'use strict';
// Reuse source-backed individual explanations already in the app without network calls.
// Do not promote catalogue metadata or a facility's exhibition list into a history.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'.');global.window=global;
for(const f of ['data.js','premium-data.js','research.js','extras.js','accuracy-data.js','museum-data.js','castle-directory-data.js','historic-spots.js','guide-data.js','guide.js','museums.js'])require(path.join(root,f));
const groups=[['castle',[...CASTLES,...CASTLE_PREMIUM_DATA,...CASTLE_DIRECTORY_DATA]],['facility',CASTLE_MUSEUM_LAYER.catalogue()]];
const records={},ids=new Set();
for(const [type,places] of groups)for(const c of places){
 const id=type+':'+c.id;assert(!ids.has(id));ids.add(id);
 const m=CASTLE_GUIDE.storyModel(c,type==='facility');
 if(m.metadata||m.unconfirmed||typeof m.text!=='string'||m.text.trim().length<28)continue;
 const source=(m.sources||[]).find(([label,url])=>typeof url==='string'&&/^https:\/\//.test(url)&&/個別資料|概要の出典/.test(label));
 if(!source)continue;
 const other=(m.sources||[]).filter(([label,url])=>typeof url==='string'&&/^https:\/\//.test(url));
 records[id]={name:c.name,area:c.area,text:m.text,source:source[1],sourceLabel:source[0],sources:other,school:m.school||'',look:m.look||'',chronology:m.chronology||[]};
}
const work=path.join(root,'research-work');fs.mkdirSync(work,{recursive:true});
fs.writeFileSync(path.join(work,'existing-individual-stories.json'),JSON.stringify(records));
console.log(JSON.stringify({all:ids.size,sourceLinkedExisting:Object.keys(records).length}));
