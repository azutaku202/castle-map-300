"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),crypto=require("node:crypto"),core=require("./zoku-lecture-core.js");
const w={};new Function("window",fs.readFileSync("data.js","utf8")+"\n"+fs.readFileSync("zoku-lecture-data.js","utf8"))(w);
const ep=core.build(w.CASTLE_ZOKU_SCRIPTS,w.CASTLES),keys=ep.map(x=>x.key);
assert.equal(ep.length,300);assert.equal(new Set(keys).size,300);
for(const kind of ["main","advanced","field"])assert.equal(ep.filter(x=>x.kind===kind).length,100);
for(const x of ep){assert.ok(x.frames.length);assert.ok(x.frames.every(f=>f.text.trim()));assert.equal(x.record.group,2);}
assert.equal(ep.filter(x=>x.kind==="advanced"&&x.frames.some(f=>f.pauseBeforeMs>0)).length,100);
const l=core.cleanLists([{id:"a",name:" test ",keys:[keys[0],keys[0],"bad",keys[1]]}],keys);assert.deepEqual(l,[{id:"a",name:"test",keys:keys.slice(0,2)}]);assert.deepEqual(core.move(l[0].keys,0,1),[keys[1],keys[0]]);assert.equal(core.nextIndex(0,2),1);assert.equal(core.nextIndex(1,2),-1);assert.equal(core.nextIndex(0,2,false),-1);
const manifest=JSON.parse(fs.readFileSync("version.json","utf8"));for(const n of ["app.js","index.html","zoku-lecture-data.js","zoku-lecture-core.js"]){const b=fs.readFileSync(n);assert.equal(manifest.assets[n].bytes,b.length);assert.equal(manifest.assets[n].sha256,crypto.createHash("sha256").update(b).digest("hex"));assert.ok(manifest.files.includes("./"+n));}
const sw=fs.readFileSync("sw.js","utf8"),app=fs.readFileSync("app.js","utf8");assert.ok(sw.includes(crypto.createHash("sha256").update(fs.readFileSync("version.json")).digest("hex")));assert.ok(app.includes("config=bindPlaylist(config)"));assert.ok(app.includes("...sequelInventory()"));
console.log("PASS: 100 castles / 300 episodes / quiz gaps / playlist storage / order / release hashes");
