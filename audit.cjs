'use strict';
// Deterministic inventory of the data actually shipped, not a claim that the web was revalidated.
const fs=require('node:fs');
global.window=global;
for(const f of ['data.js','premium-data.js','research.js','extras.js','accuracy-data.js','museum-data.js','guide-data.js','guide.js','people.js'])require('./'+f);
const castles=[...CASTLES,...CASTLE_PREMIUM_DATA.map(c=>({...c,group:4}))];
if(castles.length<383||new Set(castles.map(c=>String(c.id))).size!==castles.length)throw Error('Castle inventory mismatch');
const rows=castles.map(c=>{const id=String(c.id),a=CASTLE_GUIDE_ADDITIONS[id]||{},d=CASTLE_RESEARCH[id]||{},m=CASTLE_GUIDE.facilities(c),h=CASTLE_GUIDE.history(c),r=CASTLE_GUIDE.access(c),audit=CASTLE_GUIDE.audit(c);if(!audit.history||!audit.historySourced)throw Error('Lost historical record: '+id);if(audit.rating&&(!audit.ratingMonth||audit.ratingSources.length<2||!audit.route||!audit.walk))throw Error('Incomplete rating evidence: '+id);return {id,name:c.name,area:c.area,group:c.group,a,d,m,h,r,audit};});
const n=k=>rows.filter(r=>r.audit[k]).length;
const counts={castles:rows.length,history:n('history'),historySourced:n('historySourced'),museum:n('museum'),museumAbsence:n('museumAbsence'),museumDisplayUnconfirmed:n('museumDisplayUnconfirmed'),route:n('route'),walk:n('walk'),walkDistance:n('walkDistance'),walkQualitative:n('walkQualitative'),walkEvidence:rows.filter(r=>r.audit.walk||r.audit.walkDistance||r.audit.walkQualitative).length,rating:n('rating'),museumDetailsMissing:rows.filter(r=>r.audit.missing.includes('museum-details')).length,routeScopeMissing:rows.filter(r=>r.audit.missing.includes('route-scope')).length,facilities:rows.reduce((n,r)=>n+r.m.length,0),allMissing:rows.filter(r=>r.audit.missing.length).length};
console.log(JSON.stringify(counts));console.log('PEOPLE: '+JSON.stringify(CASTLE_PEOPLE.stats()));
if(process.argv.includes('--export'))fs.writeFileSync('audit-result.json',JSON.stringify({counts,rows}));
