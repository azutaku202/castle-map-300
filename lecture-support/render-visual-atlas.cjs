'use strict';
const fs=require('node:fs'),path=require('node:path');
function render(d){
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
 const p={bg:"#102331",ink:"#f4f4ed",muted:"#bbced5",green:"#2c685b",blue:"#215b79",gold:"#e5b65f",line:"#90a9b5",panel:"#193a4a",earth:"#a08056"};
 const a=[];
 const rect=(x,y,w,h,fill,stroke="none",rx=12,sw=2)=>a.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`);
 const line=(x,y,x2,y2,stroke=p.line,sw=4,dash="")=>a.push(`<path d="M${x} ${y} L${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="${sw}"${dash?` stroke-dasharray="${dash}"`:""}/>`);
 const txt=(x,y,t,size=24,fill=p.ink,anchor="middle",weight=600)=>a.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}">${esc(t)}</text>`);
 const ellipse=(cx,cy,rx,ry,fill,stroke="none",sw=3)=>a.push(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`);
 const box=(x,y,w,h,title,sub="",fill=p.panel)=>{rect(x,y,w,h,fill,p.line,13);txt(x+w/2,y+(sub?Math.min(39,h*.43):h/2+9),title,Math.min(29,Math.floor(w/Math.max(4,Array.from(title).length)*1.55)));if(sub)txt(x+w/2,y+h-17,sub,Math.min(21,Math.floor(w/Math.max(4,Array.from(sub).length)*1.35)),p.muted,"middle",500)};
 const path=(dd,fill,stroke="none",sw=2)=>a.push(`<path d="${dd}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`);
 rect(0,0,960,540,p.bg,"none",0);
 txt(32,30,`日本100名城 No.${String(d.number).padStart(2,"0")}   ｜   ${d.period}`,19,p.muted,"start",500);
 txt(32,76,d.title,36,p.ink,"start",700);
 line(32,93,928,93,p.line,1);
 if(d.kind==="timeline"){
   const count=d.items.length,cols=count===5?3:2,w=cols===3?282:433,h=132;
   d.items.forEach(([yr,title,sub],i)=>{let x=38+(i%cols)*(w+18),y=112+Math.floor(i/cols)*150;rect(x,y,w,h,p.panel,p.line);txt(x+18,y+29,yr,21,p.gold,"start");txt(x+18,y+72,title,Math.min(30,Math.floor((w-36)/Array.from(title).length*1.35)),p.ink,"start");txt(x+18,y+107,sub,Math.min(22,Math.floor((w-36)/Array.from(sub).length*1.35)),p.muted,"start",500)});
 }else if(d.kind==="groups"){
   d.items.forEach(([t,s],i)=>box(38+(i%3)*302,116+Math.floor(i/3)*152,280,132,t,s));
 }else if(d.kind==="star"){
   const pts=(r1,r2)=>Array.from({length:10},(_,i)=>{let angle=-Math.PI/2+i*Math.PI/5,rr=i%2?r2:r1;return `${320+rr*Math.cos(angle)},${272+rr*Math.sin(angle)}`}).join(" ");
   a.push(`<polygon points="${pts(168,116)}" fill="${p.blue}" stroke="${p.line}" stroke-width="3"/><polygon points="${pts(143,92)}" fill="${p.green}" stroke="${p.gold}" stroke-width="4"/>`);
   box(253,247,134,53,"奉行所","","#1c4d41");
   path("M320 424 L287 451 L353 451 Z",p.earth,p.gold,2);
   txt(580,150,"稜堡　5か所",31,p.gold,"start");txt(580,206,"水堀・土塁",29,p.ink,"start");txt(580,263,"郭内：箱館奉行所",27,p.ink,"start");txt(580,321,"半月堡　1か所",29,p.gold,"start");txt(580,365,"※方位・形状は模式化",20,p.muted,"start");
 }else if(d.kind==="tagajo"){
   rect(100,112,760,330,"#284c43",p.gold,2,3);
   rect(347,144,266,158,p.panel,p.ink,0,3);
   box(410,161,140,43,"正殿","","#335969");box(356,212,98,42,"脇殿");box(506,212,98,42,"脇殿");
   txt(480,287,"政庁 103m × 116m",21,p.gold);
   rect(458,302,44,140,"#99855a","none",0);rect(432,411,96,40,p.green,p.gold,6);txt(480,438,"南門",22);
   txt(218,167,"外郭 約1km",24,p.gold);txt(218,213,"役所・居住施設",20);txt(742,192,"東門・西門あり",20);txt(742,228,"北門は未確認",20,p.muted);
   txt(741,385,"縮尺は誇張",19,p.muted);
 }else if(d.kind==="mito"){
   txt(44,134,"西",24,p.gold,"start");txt(916,134,"東",24,p.gold,"end");
   txt(480,157,"上市台地の横断模式図",23,p.muted);
   const names=["三の丸","二の丸","本丸","下の丸"];
   let base=380;
   for(let i=0;i<4;i++){let x=52+i*222,top=226+i*12;path(`M${x} ${base} L${x} ${top+22} L${x+22} ${top} L${x+174} ${top} L${x+192} ${top+22} L${x+192} ${base} Z`,p.earth,p.gold,2);txt(x+96,top-15,names[i],27);if(i<3){txt(x+207,418,"堀切",20,p.gold);}}
   txt(480,451,"土塁・堀切の高さと長さは実際の比率ではない",20,p.muted);
 }else if(d.kind==="branch"){
   const cx=480,cy=270;ellipse(cx,cy,180,125,"#234638",p.line,2);
   line(480,270,480,152,p.gold,7);line(480,270,200,270,p.gold,7);line(480,270,480,390,p.gold,7);
   box(390,110,180,78,"北城","北");box(98,228,180,82,"西城","西");box(375,228,210,84,"実城","山頂239m","#326b56");box(356,365,248,78,"八王子山ノ砦","南");txt(680,252,"尾根を利用",26,p.gold);txt(680,285,"方位関係のみ",20,p.muted);
 }else if(d.kind==="zones"){
   d.items.forEach(([t,s],i)=>{let x=46+i*294,y=154;box(x,y,280,190,t,s,["#24586d","#2b6050","#705b36"][i]);txt(x+140,400,["人々の暮らし","領主の政務・生活","山上の守り"][i],22,p.muted)});
 }else if(d.kind==="matsumoto"){
   const early="#285c75",late="#75613b";
   line(214,248,300,248,p.line,12);line(434,248,510,248,p.line,12);line(625,290,680,350,p.gold,12);line(770,350,825,350,p.gold,12);
   box(44,184,176,124,"乾小天守","初期",early);box(270,209,175,78,"渡櫓","初期",early);box(490,155,180,156,"大天守","初期・五重六階",early);box(665,315,132,90,"辰巳附櫓","増築",late);box(810,315,115,90,"月見櫓","増築",late);
   rect(46,417,24,24,early,p.line,2);txt(81,436,"1593〜1594年頃",20,p.ink,"start");rect(495,417,24,24,late,p.line,2);txt(530,436,"1633〜1638年",20,p.ink,"start");
 }else if(d.kind==="floors"){
   txt(210,133,"外観：5重",28,p.gold);txt(680,133,"内部：6階",28,p.gold);
   for(let i=0;i<5;i++){let w=140+i*34,y=149+i*60;path(`M${210-w/2} ${y+37} L${210} ${y} L${210+w/2} ${y+37} Z`,p.green,p.line,2);rect(210-w*.32,y+37,w*.64,19,"#3e5a61","none",0)}
   for(let i=0;i<6;i++){let y=148+i*48;rect(545,y,270,43,i===3?"#776139":p.panel,p.line,2);txt(680,y+29,`${6-i}階${i===3?"（小屋裏）":""}`,24,i===3?p.gold:p.ink);}
   txt(480,455,"屋根の数と床の数は同じではない",23,p.muted);
 }else if(d.kind==="layers"){
   rect(55,120,850,82,p.panel,p.line);txt(480,152,"昭和：1931年再建天守",30,p.gold);txt(480,181,"地上に建つ近代の建物",21,p.muted);
   rect(55,212,850,93,"#294c5a",p.line,0);txt(480,248,"徳川期：現地の堀と石垣",28);txt(480,278,"1620年から再築",21,p.muted);
   rect(55,306,850,65,"#866e4e",p.line,0);txt(480,346,"徳川期の盛り土（厚さは模式化）",23);
   rect(55,372,850,74,"#685241",p.gold,0);txt(480,404,"豊臣期：地中に残された石垣",27,p.gold);txt(480,430,"1984年に発掘で確認",20);
 }else if(d.kind==="himeji"){
   line(480,267,480,162,p.line,8);line(480,267,230,267,p.line,8);line(480,267,730,267,p.line,8);
   box(382,111,196,85,"乾小天守");box(128,223,204,88,"西小天守");box(628,223,204,88,"東小天守");
   box(375,211,210,115,"大天守","五重六階","#326757");txt(480,366,"渡櫓でつながる天守群",26,p.gold);txt(480,406,"各線は接続関係の概念表現（個別の渡櫓位置ではない）",19,p.muted);
 }else if(d.kind==="water"){
   rect(40,110,880,60,p.blue,p.line,8);txt(480,150,"瀬戸内海（北側）",27);
   rect(76,174,808,272,p.blue,p.line,0);rect(103,192,754,236,p.green,"none",0);
   rect(160,215,640,192,p.blue,"none",0);rect(192,240,576,143,p.green,"none",0);
   rect(260,256,440,115,p.blue,"none",0);rect(294,280,372,66,"#677046","none",0);
   txt(480,323,"本丸・二の丸",27);txt(480,275,"内堀",20);txt(480,237,"中堀",20);txt(480,193,"外堀",20);
   txt(480,418,"外曲輪",23);txt(732,371,"三の丸など",19,p.ink);txt(480,467,"海水を引き込んだ堀の包含関係",20,p.muted);
 }else if(d.kind==="yuzuki"){
   ellipse(480,283,408,163,p.blue,p.line);ellipse(480,283,378,141,p.green);ellipse(480,244,215,95,p.blue);ellipse(480,244,178,69,p.earth);
   txt(480,251,"中央の丘陵",28);txt(480,164,"内堀",20);txt(480,132,"外堀",20);
   box(185,345,275,67,"家臣団居住区","西側",p.panel);box(500,345,275,67,"上級武士居住区","東側",p.panel);txt(480,443,"南部発掘区域の解釈を概念化",20,p.gold);
 }
 line(32,480,928,480,p.line,1);
 txt(32,503,d.caption,Math.min(20,Math.floor(896/Array.from(d.caption).length*1.1)),p.ink,"start");
 txt(32,527,"説明用の模式図 ｜ 実測縄張り・復元図ではない ｜ 出典は教材資料欄へ",17,p.muted,"start",500);
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${960}" height="${540}" viewBox="0 0 960 540" role="img" aria-label="${esc(d.title)}" font-family="system-ui, sans-serif">${a.join("")}</svg>`;
}
const atlas=JSON.parse(fs.readFileSync(path.join(__dirname,'visual-atlas.json'),'utf8'));const out=process.argv[2]||path.join(__dirname,'generated-visuals');fs.mkdirSync(out,{recursive:true});const ids=new Set();for(const item of atlas.records){if(!/^[a-z0-9-]+$/.test(item.id)||ids.has(item.id)||!item.sources.length)throw Error('Invalid asset '+item.id);ids.add(item.id);const svg=render(item);if(svg!==item.svg)throw Error('Stale asset '+item.id);if(/<script|<foreignObject|<image|href=|url\(/i.test(svg))throw Error('External or active SVG content');fs.writeFileSync(path.join(out,item.id+'.svg'),svg+'\n');}console.log(JSON.stringify({assets:ids.size,bytes:atlas.records.reduce((n,x)=>n+Buffer.byteLength(x.svg),0)}));
