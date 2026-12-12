"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),crypto=require("node:crypto");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");const w={};const ctx=vm.createContext({window:w});for(const n of ["data.js","premium-data.js","castle-directory-data.js","historic-spots.js","museum-data.js","guide-data.js","research.js","accuracy-data.js"])vm.runInContext(read(n),ctx);w.CASTLE_GUIDE={history(c){const g=w.CASTLE_GUIDE_ADDITIONS?.[c.id]||{},d=w.CASTLE_RESEARCH?.[c.id]||{};return{owners:g.owners||c.owners,catalog:d.catalog,addition:g,items:[{body:g.history,source:g.historySource,confirmed:!!g.historySource},{body:d.history,source:d.historySource,confirmed:!!d.historySource}].filter(x=>x.body)}}};vm.runInContext(read("people.js"),ctx);vm.runInContext(read("related-videos.js"),ctx);const a=w.CASTLE_RELATED_VIDEOS;assert.equal(a.records().length,285);assert.equal(new Set(a.records().map(v=>v.id)).size,a.records().length);for(const [c,k,id] of [[{"name":"姫路城","area":"兵庫県"},"castle","M8YT6BYWHjU"],[{"name":"五稜郭","area":"北海道"},"castle","rs1pFzgR2_Q"],[{"name":"黒田官兵衛"},"person","Kp1OgFp-cGQ"],[{"name":"鳥取城","area":"鳥取県"},"castle","OVyuK-jsKK0"],[{"name":"岐阜城","area":"岐阜県"},"castle","SRU5aajtS1A"],[{"name":"藤堂高虎"},"person","sQBlUEdvaAE"]])assert(a.resolve(c,k).some(v=>v.id===id));assert.equal(a.resolve({name:"無関係地点",area:"東京都"},"historic").length,0);assert(!a.resolve({name:"山中城",area:"岡山県"},"castle").some(v=>v.id==="YhLHjG8MbUs"));assert.equal(a.embed("bad"),null);const report=JSON.parse(read("related-videos-report.json"));const counts=a.audit();assert.equal(counts.reduce((n,x)=>n+x.records,0),report.total);assert.equal(counts.reduce((n,x)=>n+x.records-x.missing,0),report.matched);assert.equal(counts.reduce((n,x)=>n+x.assignments,0),report.assignments);const html=read("index.html"),sw=read("sw.js"),v=JSON.parse(read("version.json"));assert(!html.includes('id="primary-learn"'));assert(html.includes("frame-src https://www.youtube-nocookie.com;"));for(const n of ["app.js","guide.js","people.js","related-videos.js","sw.js"])new vm.Script(read(n));for(const [n,x] of Object.entries(v.assets)){const b=fs.readFileSync(path.join(__dirname,n));assert.equal(b.length,x.bytes,n);assert.equal(crypto.createHash("sha256").update(b).digest("hex"),x.sha256,n)}assert(sw.includes(crypto.createHash("sha256").update(read("version.json")).digest("hex")));console.log(JSON.stringify(counts,null,2));console.log("related videos regression OK");

for(const [name,area,id] of [["弘前城","青森県","NcetoNW60TA"],["仙台城","宮城県","xNV6yTjr4wU"],["高松城","香川県","Nk_2rDKnJck"],["高崎城","群馬県","FFXfv4NVwtk"],["元屋敷陶器窯跡","岐阜県","HgAXao1f5fk"]])assert(a.resolve({name,area}).some(v=>v.id===id),name);
for(const [name,area,id] of [["高松城","岡山県","Nk_2rDKnJck"],["箕輪城","愛知県","FFXfv4NVwtk"],["無関係地点","東京都","xNV6yTjr4wU"]])assert(!a.resolve({name,area}).some(v=>v.id===id),name);
assert(a.resolve({name:"伊達政宗"},"person").some(v=>v.id==="pNXmWGt0yB4"));
if(process.argv.includes("--release")){assert.equal(report.total-(report.fullCandidateRows??report.matched),0,"Unmatched or overview-only rows remain");assert.equal(report.playbackVerified,report.videoCount,"Playback verification incomplete");}

const chapter=a.resolve({name:"エディンバラ城",area:"イギリス",group:3})[0];assert.equal(chapter.start,140);assert.equal(chapter.end,189);assert(a.embed(chapter.id,chapter.start,chapter.end).includes("start=140&end=189"));assert(!a.resolve({name:"エディンバラ城",area:"フランス",group:3}).some(v=>v.id==="lu3YXIWZN_c"));assert(a.resolve({name:"会津若松城",area:"福島県"}).some(v=>v.id==="532-M7fFjLk"));assert(a.resolve({name:"山形城",area:"山形県"}).some(v=>v.id==="mlNSpc9_5Bk"));assert(a.resolve({name:"最上義光"},"person").some(v=>v.id==="mlNSpc9_5Bk"));assert(!a.embed(chapter.id,-1,7).includes("&start="));

for(const [name,area,id] of [["根室半島チャシ跡群","北海道","M9Sl_w9eKwY"],["九戸城","岩手県","iFP-DZzUbvI"],["根城","青森県","CN1MFLRnn4s"],["盛岡城","岩手県","IGD2I29GXS0"],["三戸城","青森県","MmG3-pyvEdQ"],["津城","三重県","mCLg77miQ5c"],["今治城","愛媛県","foHHF4eQXMU"],["杵築城","大分県","lVg7Bpvp2Y0"],["王塚古墳","福岡県","FxI8sj6FUNk"]])assert(a.resolve({name,area}).some(v=>v.id===id),name);
assert(!a.resolve({name:"松山城",area:"岡山県"}).some(v=>v.id==="foHHF4eQXMU"));
assert(!a.resolve({name:"九戸城",area:"青森県"}).some(v=>v.id==="iFP-DZzUbvI"));
assert(!a.resolve({name:"上野城",area:"東京都"}).some(v=>v.id==="mCLg77miQ5c"));
const finalChapter=a.resolve({name:"松山城",area:"愛媛県"}).find(v=>v.id==="foHHF4eQXMU");assert(finalChapter.chapter&&finalChapter.start===1477&&finalChapter.end===null&&a.embed(finalChapter.id,finalChapter.start,finalChapter.end).includes("&start=1477")&&!a.embed(finalChapter.id,finalChapter.start,finalChapter.end).includes("&end="));

for(const [name,area,id] of [["金山城","群馬県","i3pYIHa-QK0"],["駿府城","静岡県","Rr0FNskNv8I"],["犬山城","愛知県","XSCygRe58dA"],["杉山城","埼玉県","rDs5gdHc7kg"],["水戸城","茨城県","8Nvjp7CilCI"],["多賀城","宮城県","xakRVFnrLso"],["二本松城","福島県","cotSp9P3eLs"],["白河小峰城","福島県","F7ICqJoZz9Q"],["赤穂城","兵庫県","3DGmEspEuzM"],["船原古墳","福岡県","0PDmz_MeEB8"],["福山城","広島県","O5G9RDy5eeQ"],["新高山城","広島県","O5G9RDy5eeQ"]])assert(a.resolve({name,area}).some(v=>v.id===id),name);
for(const [name,area,id] of [["金山城","岐阜県","i3pYIHa-QK0"],["松山城","愛媛県","eeiGyRUpE4Q"],["福山城","北海道","O5G9RDy5eeQ"],["郡山城","奈良県","O5G9RDy5eeQ"]])assert(!a.resolve({name,area}).some(v=>v.id===id),name);
const hiroshimaChapter=a.resolve({name:"福山城",area:"広島県"}).find(v=>v.id==="O5G9RDy5eeQ");assert(hiroshimaChapter.chapter&&hiroshimaChapter.start===819&&hiroshimaChapter.end===886);

assert(a.resolve({name:"金沢城石川門 表門",area:"石川県"},"historic").some(v=>v.id==="S_ZLPyIqCFA"));
assert(!a.resolve({name:"金沢城石川門 表門",area:"東京都"},"historic").some(v=>v.id==="S_ZLPyIqCFA"));
assert(a.resolve({name:"姫路城大天守",area:"兵庫県"},"historic").some(v=>v.id==="M8YT6BYWHjU"));
assert(a.resolve({name:"名古屋城",area:"愛知県"}).some(v=>v.id==="tsmJrhaWBI0"));
assert(a.resolve({name:"坂本龍馬"},"person").some(v=>v.id==="loovYAywWD0"));
assert(!a.resolve({name:"架空の城",area:"東京都",history:"徳川家康の時代。"}).some(v=>v.id==="Hk-hORWL3F4"));

// Display selection must not drop valid alternatives or duplicate an official upload.
{
 const rows=a.displayRows([{id:"abcdefghijk",title:"A",provider:"school",level:"site"},{id:"bcdefghijkl",title:"B",provider:"tokunaga",level:"person"},{id:"cdefghijklm",title:"C",provider:"school",level:"event"},{id:"defghijklmn",title:"D",provider:"himeji",level:"site"}],[{id:"abcdefghijk",title:"Official A",officialUploader:true},{id:"efghijklmno",title:"Official site E",officialUploader:false}]);
 assert.equal(rows.length,5);assert.equal(rows[0].id,"abcdefghijk");assert.equal(new Set(rows.map(x=>x.id)).size,5);assert.equal(rows.slice(0,3).length,3);assert.equal(rows.slice(3).length,2);assert.equal(a.displayRows([]).length,0);
}

// CREATOR_RELEVANCE_TEST: prevent general biography from replacing direct local events.
{
const edo=a.resolve({id:21,name:"江戸城",area:"東京都"}),main=a.displayRows(edo).filter(v=>!v.supplement).slice(0,3);
assert.equal(main.length,3);for(const id of ["06nAGQeGtmE","ZxIy3tSFmBU","WOWV-l71Bk4"])assert(main.some(v=>v.id===id),id);
assert(!edo.some(v=>v.id==="Hk-hORWL3F4"));assert(!a.resolve({name:"駿府城",area:"静岡県",owners:"徳川家康"}).some(v=>v.id==="Hk-hORWL3F4"));assert(a.resolve({name:"徳川家康"},"person").some(v=>v.id==="Hk-hORWL3F4"));
assert(!a.resolve({name:"架空の城",area:"岐阜県",history:"織田信長が攻めたと伝わる。"}).some(v=>v.id==="R61cuTNZcbM"));
assert(!a.resolve({name:"江戸城",area:"大阪府"}).some(v=>["06nAGQeGtmE","ZxIy3tSFmBU","WOWV-l71Bk4"].includes(v.id)));
}

// Remote title relevance, compound castle names and event search.
{
 const edo={id:21,name:'江戸城',area:'東京都'},remote=[{id:'abcdefghijk',title:'徳川家康の生涯（前編）',officialUploader:true},{id:'bcdefghijkl',title:'江戸城の歴史',officialUploader:true}];
 assert.equal(a.displayRows([],remote,edo).length,1);assert.equal(a.displayRows([],remote,edo)[0].id,'bcdefghijkl');assert(!a.directTitleMatches({name:'高松城',area:'香川県'},'備中高松城の戦い'));assert(a.directTitleMatches(edo,'江戸城の天下普請'));assert(a.eventSearchTerms(edo,'castle').includes('桜田門外の変'));
 const all=a.displayRows(a.resolve(edo),remote,edo),main=all.filter(v=>!v.supplement).slice(0,3);assert.equal(main[0].id,'WOWV-l71Bk4');assert(main.some(v=>v.id==='bcdefghijkl'));for(const id of ['06nAGQeGtmE','ZxIy3tSFmBU','WOWV-l71Bk4'])assert(all.some(v=>v.id===id),id);
}

// Castle attack first; preserve at least one verified public-sector video in the top 3.
{
 const cases=[['鳥取城','鳥取県','OVyuK-jsKK0','GD67Q7VxhJY'],['山中城','静岡県','YhLHjG8MbUs','XcsdwCMFwH8']];
 for(const [name,area,attack,official] of cases){const c={name,area},rows=a.displayRows(a.resolve(c),[],c),top=rows.filter(v=>!v.supplement).slice(0,3);assert.equal(top[0].id,attack,name);assert(top.some(v=>v.id===official&&v.authority==='official'),name);}
 const edo={name:'江戸城',area:'東京都'},rows=a.displayRows(a.resolve(edo),[],edo);assert.equal(rows[0].id,'WOWV-l71Bk4');assert.equal(a.publicMedia(edo,'castle').length,2);assert.equal(a.publicMedia({...edo,area:'大阪府'},'castle').length,0);
 const od={name:'小田原城',area:'神奈川県'};assert(a.displayRows(a.resolve(od),[],od)[0].attack==='direct');
 const y=a.resolve({name:'山中城',area:'静岡県'}).find(v=>v.id==='XcsdwCMFwH8');assert.equal(y.start,232);assert.equal(y.end,342);
}
