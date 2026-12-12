"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),crypto=require("node:crypto");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");const w={};const ctx=vm.createContext({window:w,URL});for(const n of ["data.js","premium-data.js","castle-directory-data.js","historic-spots.js","museum-data.js","guide-data.js","research.js","accuracy-data.js"])vm.runInContext(read(n),ctx);w.CASTLE_GUIDE={history(c){const g=w.CASTLE_GUIDE_ADDITIONS?.[c.id]||{},d=w.CASTLE_RESEARCH?.[c.id]||{};return{owners:g.owners||c.owners,catalog:d.catalog,addition:g,items:[{body:g.history,source:g.historySource,confirmed:!!g.historySource},{body:d.history,source:d.historySource,confirmed:!!d.historySource}].filter(x=>x.body)}}};vm.runInContext(read("people.js"),ctx);vm.runInContext(read("related-videos.js"),ctx);const a=w.CASTLE_RELATED_VIDEOS;
const allowed=new Set(["himeji","school","tokunaga","hyogo","hirosaki","sendai","takamatsu","toki","takasaki","aizu","nemuro","mitocity","tagajo","ako","daito","kitamoto","koga","ishikawa","matsumoto","nagoya","kumamoto","smaibun","tsukuba","tamba","kama","tottoricity","mishimacity"]),records=a.records();
assert.equal(new Set(records.map(v=>v.id)).size,records.length);assert(records.every(v=>allowed.has(v.provider)));
const report=JSON.parse(read("related-videos-report.json")),counts=a.audit();
assert.equal(records.length,report.videoCount);
assert.equal(counts.reduce((n,x)=>n+x.records,0),report.total);
assert.equal(counts.reduce((n,x)=>n+x.records-x.missing,0),report.matched);
assert.equal(counts.reduce((n,x)=>n+x.assignments,0),report.assignments);
for(const [name,area,id,kind] of [["姫路城","兵庫県","M8YT6BYWHjU","castle"],["弘前城","青森県","NcetoNW60TA","castle"],["仙台城","宮城県","xNV6yTjr4wU","castle"],["高松城","香川県","Nk_2rDKnJck","castle"],["高崎城","群馬県","FFXfv4NVwtk","castle"],["会津若松城","福島県","532-M7fFjLk","castle"],["名古屋城","愛知県","tsmJrhaWBI0","castle"],["小田城","茨城県","XiEdCY6Acw0","castle"],["黒井城","兵庫県","YPRLjwi5I4k","castle"],["黒井城","兵庫県","3Y6Fu8UyOuU","castle"],["平沢官衙遺跡","茨城県","K10SJ-rsuM8","historic"],["黒田官兵衛","","Kp1OgFp-cGQ","person"]])assert(a.resolve({name,area},kind).some(v=>v.id===id),name+" "+id);
assert(!a.resolve({name:"小田城",area:"北海道"}).some(v=>v.id==="XiEdCY6Acw0"));
assert(!a.resolve({name:"高松城",area:"岡山県"}).some(v=>v.id==="Nk_2rDKnJck"));
assert.equal(a.resolve({name:"無関係地点",area:"東京都"},"historic").length,0);
assert(!records.some(v=>["historia","edomonitor","shirotube","zundacastle","hikari"].includes(v.provider)));
assert(!a.resolve({name:"江戸城",area:"東京都"}).some(v=>v.id==="Hk-hORWL3F4"||v.id==="06nAGQeGtmE"));
assert(!a.resolve({name:"駿府城",area:"静岡県",owners:"徳川家康"}).some(v=>v.id==="Hk-hORWL3F4"));
assert(!a.resolve({name:"架空の城",area:"岐阜県",history:"織田信長が攻めたと伝わる。"}).some(v=>v.id==="R61cuTNZcbM"));
const official="https://www.city.himeji.lg.jp/castle/";
const display=a.displayRows([{id:"abcdefghijk",title:"学校",provider:"school",level:"site"},{id:"bcdefghijkl",title:"行政",provider:"himeji",level:"site"},{id:"cdefghijklm",title:"未承認",provider:"historia",level:"site"}],[{id:"defghijklmn",title:"公式",source:official,officialUploader:true},{id:"efghijklmno",title:"投稿者不明",source:official,officialUploader:false},{id:"fghijklmnop",title:"非公的サイト",source:"https://example.com",officialUploader:true}]);
assert.equal(display.length,3);assert(display.slice(0,2).every(v=>v.authority==="official"));assert(!display.some(v=>["cdefghijklm","efghijklmno","fghijklmnop"].includes(v.id)));
assert.equal(a.embed("bad"),null);assert(a.embed("abcdefghijk",140,189).includes("start=140&end=189"));assert(!a.embed("abcdefghijk",-1,7).includes("&start="));
const html=read("index.html"),sw=read("sw.js"),v=JSON.parse(read("version.json"));
assert(!html.includes('id="primary-learn"'));assert(html.includes("frame-src https://www.youtube-nocookie.com;"));
for(const n of ["app.js","guide.js","people.js","related-videos.js","sw.js"])new vm.Script(read(n));
for(const [n,x] of Object.entries(v.assets)){const b=fs.readFileSync(path.join(__dirname,n));assert.equal(b.length,x.bytes,n);assert.equal(crypto.createHash("sha256").update(b).digest("hex"),x.sha256,n)}
assert(sw.includes(crypto.createHash("sha256").update(read("version.json")).digest("hex")));
if(process.argv.includes("--release")){assert.equal(report.total-(report.fullCandidateRows??report.matched),0,"Unmatched or overview-only rows remain");assert.equal(report.playbackVerified,report.videoCount,"Playback verification incomplete");}
for(const [name,area,attack,official] of [['鳥取城','鳥取県','OVyuK-jsKK0','GD67Q7VxhJY'],['山中城','静岡県','YhLHjG8MbUs','XcsdwCMFwH8']]){const c={name,area},top=a.displayRows(a.resolve(c),[],c).filter(v=>!v.supplement).slice(0,3);assert.equal(top[0].id,attack,name);assert(top.some(v=>v.id===official&&v.authority==='official'),name);}
assert.equal(a.publicMedia({name:'江戸城',area:'東京都'},'castle').length,2);
assert.equal(a.publicMedia({name:'江戸城',area:'大阪府'},'castle').length,0);
assert(!a.directTitleMatches({name:'高松城',area:'香川県'},'備中高松城の戦い'));
console.log("PASS: approved publishers, official-first order, unknown uploader rejection, relevance, chapter playback URL, manifest, "+records.length+" videos");
