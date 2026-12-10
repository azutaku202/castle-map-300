"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),crypto=require("node:crypto"),core=require("./zoku-lecture-core.js");
const w={};new Function("window",fs.readFileSync("data.js","utf8")+"\n"+fs.readFileSync("zoku-lecture-data.js","utf8"))(w);
const ep=core.build(w.CASTLE_ZOKU_SCRIPTS,w.CASTLES),keys=ep.map(x=>x.key);
assert.equal(ep.length,300);assert.equal(new Set(keys).size,300);
for(const kind of ["main","advanced","field"])assert.equal(ep.filter(x=>x.kind===kind).length,100);
for(const x of ep){assert.ok(x.frames.length);assert.ok(x.frames.every(f=>f.text.trim()));assert.equal(x.record.group,2);}
assert.equal(ep.filter(x=>x.kind==="advanced"&&x.frames.some(f=>f.pauseBeforeMs>0)).length,100);
const l=core.cleanLists([{id:"a",name:" test ",keys:[keys[0],keys[0],"bad",keys[1]]}],keys);assert.deepEqual(l,[{id:"watch-later",name:"あとで見る",keys:[]},{id:"a",name:"test",keys:keys.slice(0,2)}]);assert.deepEqual(core.move(l[1].keys,0,1),[keys[1],keys[0]]);assert.equal(core.nextIndex(0,2),1);assert.equal(core.nextIndex(1,2),-1);assert.equal(core.nextIndex(0,2,false),-1);
const manifest=JSON.parse(fs.readFileSync("version.json","utf8"));for(const n of ["app.js","index.html","zoku-lecture-data.js","zoku-lecture-core.js"]){const b=fs.readFileSync(n);assert.equal(manifest.assets[n].bytes,b.length);assert.equal(manifest.assets[n].sha256,crypto.createHash("sha256").update(b).digest("hex"));assert.ok(manifest.files.includes("./"+n));}
const sw=fs.readFileSync("sw.js","utf8"),app=fs.readFileSync("app.js","utf8");assert.ok(sw.includes(crypto.createHash("sha256").update(fs.readFileSync("version.json")).digest("hex")));assert.ok(app.includes("config=bindPlaylist(config)"));assert.ok(app.includes("...sequelInventory()"));
console.log("PASS: 100 castles / 300 episodes / quiz gaps / playlist storage / order / release hashes");

assert.equal(core.cleanQueue({name:"test",keys:["invalid",keys[0],keys[1]],index:1},keys).index,0);
assert.equal(core.cleanQueue({name:"test",keys:[keys[0]],index:0,done:true},keys),null);
assert.equal(core.nextIndex(1,2,true,true),0);assert.equal(core.nextIndex(1,2,true,false),-1);
assert.equal(core.stateOf({stamp:"old",pos:1,fraction:.5},"new",3,null).kind,"new");assert.equal(core.stateOf({stamp:"ok",pos:1,fraction:.5},"ok",3,null).kind,"progress");assert.equal(core.stateOf(null,"ok",3,{stamp:"ok",updated:10}).kind,"done");
assert.equal(core.selectCatalog([{name:"鮫ヶ尾城",area:"新潟県",kind:"zoku"}],{query:"鮫ケ尾 新潟",kind:"zoku"}).length,1);
const previews=JSON.parse(app.match(/^ const BIOGRAPHY_PREVIEW=(.*);$/m)[1]);assert.equal(Object.keys(previews).length,182);assert.equal(Object.values(previews).filter(x=>x.extended).length,12);for(const id of ["yoshimoto","katsuyori","nagamasa","mitsunari","ryuzoji","kondo","hijikata"]){const p=previews[id];assert.ok(p.extended&&p.characters>=700&&p.frames.length>=8);assert.ok(p.frames.every(f=>f.text.trim()&&f.sources.length));assert.ok(p.frames.slice(-2).some(f=>/戦後|死後|その後|継承|終結/.test(f.title+f.text)));}
const {inventory}=require("./tools/lecture-voice-build.cjs"),inventoryRows=inventory();assert.equal(inventoryRows.filter(x=>x.key.startsWith("zoku-")).length,300);assert.equal(inventoryRows.filter(x=>x.key.startsWith("preview-")).length,182);
console.log("PASS: catalog, history, queue resume, repeat, expanded biographies, voice inventory");

const compiled=JSON.parse(app.match(/^ const BATTLE_LECTURES=(.*);$/m)[1]);
const compilation=JSON.parse(fs.readFileSync("lecture-support/cross-conversation-compiled-pack.json","utf8"));
assert.equal(compiled.length,30);assert.equal(new Set(compiled.map(x=>x.id)).size,compiled.length);
for(const x of compilation.adopted){const e=x.id.startsWith("battle-")?compiled.find(y=>"battle-"+y.id===x.id):previews[x.id.slice(8)];assert.ok(e);if(x.id!=="battle-odawara-1590"){assert.equal(e.frames.length,x.frames);assert.equal(e.frames.reduce((n,f)=>n+f.text.length,0),x.characters);}assert.ok(e.frames.every(f=>f.text.trim()&&f.sources.length));}
const courseMeta=[...app.matchAll(/"id":\s*"([^"]+)",\s*"unit":\s*(\d+),\s*"period":\s*"([^"]+)",\s*"title":\s*"([^"]+)"/g)].map(m=>({id:m[1],unit:+m[2],period:m[3],title:m[4]}));
const peopleMeta=JSON.parse(app.match(/^ const HISTORY_PEOPLE=(.*);$/m)[1]);const addition=app.match(/^ HISTORY_PEOPLE\.push\(\.\.\.(\[.*\])\);$/m);if(addition)peopleMeta.push(...JSON.parse(addition[1]));for(const x of Object.values(JSON.parse(app.match(/^ const BIOGRAPHY_LECTURES=(.*);$/m)[1])))if(!peopleMeta.some(p=>p.id===x.person.id))peopleMeta.push(x.person);
const courseItems=[...courseMeta.map(x=>({key:"course-"+x.id,kind:"course"})),...compiled.map(x=>({key:"battle-"+x.id,kind:"battle"})),...peopleMeta.map(x=>({key:"person-"+x.id,kind:"person"})),...Object.values(previews).map(x=>({key:"preview-"+x.id,kind:"preview"}))];
const chapters=core.buildCurriculum(courseItems,courseMeta,compiled,peopleMeta,previews),chapterKeys=chapters.flatMap(x=>x.keys);
assert.equal(chapterKeys.length,courseItems.length);assert.equal(new Set(chapterKeys).size,courseItems.length);assert.equal(courseMeta.length,32);
for(const id of ["battle-toba-fushimi","battle-asahiyama","battle-hatamaki","battle-aizu-war","battle-hakodate-war","preview-enomoto","preview-matsudaira-katamori"])assert.ok(chapters.find(x=>x.id==="restoration").keys.includes(id));
for(const id of ["battle-sekigahara","battle-ueda-1600","battle-dewa-1600","battle-otsu-1600","battle-ishigakibaru"])assert.ok(chapters.find(x=>x.id==="ieyasu").keys.includes(id));
assert.ok(app.includes("curriculumHome(body)"));console.log("PASS: cross-conversation compilation, narration retention, chapter coverage and stable keys");

const secondPack=JSON.parse(fs.readFileSync("lecture-support/second-cross-conversation-pack.json","utf8"));
const secondAudit=JSON.parse(fs.readFileSync("lecture-support/second-cross-conversation-audit.json","utf8"));
const compiledCastles=JSON.parse(app.match(/^ const CASTLE_100_LECTURES=(.*);$/m)[1]);
assert.equal(Object.keys(compiledCastles).length,100);
for(const x of secondPack.castles){const c=compiledCastles[x.number];assert.equal(c.frames.map(f=>f.text).join(""),x.script.scenes.map(f=>f.narration).join(""));assert.equal(c.characterCount,x.characters);assert.ok(c.frames.every(f=>f.sources.length&&f.text.trim()));}
const odawara=compiled.find(x=>x.id==="odawara-1590");assert.equal(odawara.frames.map(f=>f.text).join(""),secondPack.additionalBattleDrafts.find(x=>x.id==="odawara-1590").frames.map(f=>f.text).join(""));
assert.equal(secondAudit.counts.adopted,22);assert.equal(secondAudit.conversationRecovery.boshin.reported,66);assert.equal(secondAudit.conversationRecovery.general.reported,51);
console.log("PASS: second compilation: 21 castle drafts and Odawara full narration retained");

const wave=JSON.parse(fs.readFileSync('lecture-support/longform-wave-001.json','utf8'));for(const e of wave.episodes){const b=compiled.find(x=>x.id===e.id);assert.equal(b.frames.map(f=>f.text).join(''),e.frames.map(f=>f.text).join(''));assert.ok(b.frames.reduce((n,f)=>n+Array.from(f.text).length,0)>=4000);assert.equal(b.editorialStatus,'source-informed-longform-draft');}console.log('PASS: independently authored longform battle scripts installed');
