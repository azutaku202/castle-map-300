'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const doc=JSON.parse(fs.readFileSync('lecture-support/battle-expanded-20261210.json','utf8'));
const app=fs.readFileSync('app.js','utf8');
const active=JSON.parse(app.match(/^ const BATTLE_LECTURES=(.*);$/m)[1]);
assert.equal(new Set(active.map(e=>e.id)).size,active.length);
for(const e of doc.episodes){
 const a=active.find(x=>x.id===e.id);assert.ok(a,'Missing '+e.id);
 assert.deepEqual(a.frames,e.frames);assert.equal(a.targetSeconds,e.targetSeconds);
 assert.equal(a.frames.reduce((n,f)=>n+Array.from(f.text).length,0),e.characters);
 assert.ok(e.characters>=3000);assert.ok(e.frames.length>=10);
 assert.equal(new Set(e.frames.map(f=>f.sceneId)).size,e.frames.length);
 for(const f of e.frames){
  assert.ok(f.sources.length>=2&&f.sources.every(r=>/^https:\/\//.test(r[1])));
  assert.ok(f.battleState.date&&f.battleState.actors.length&&f.battleState.note);
  assert.ok(f.siteIds.every(r=>r.id!=null&&r.name));
  assert.ok(Array.isArray(f.unlocatedSites));
  assert.equal(f.sites.length,f.siteIds.length+f.unlocatedSites.length);
 }
}
console.log(JSON.stringify({episodes:doc.episodes.length,scenes:doc.episodes.reduce((n,e)=>n+e.frames.length,0),characters:doc.episodes.reduce((n,e)=>n+e.characters,0),status:'source-to-player equality; scene-level data checked; browser and audio pending'}));
