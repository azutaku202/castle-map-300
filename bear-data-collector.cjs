'use strict';
// Independently publish compact, dated observations, not a safety forecast.
const fs=require('node:fs'),assert=require('node:assert/strict');
const DAY=86400000,today=()=>new Date().toISOString().slice(0,10),year=new Date().getUTCFullYear();
const SOURCE=[
 {area:'秋田県',name:'秋田県「クマダス」 CC BY 4.0（加工）',page:'https://ckan.pref.akita.lg.jp/dataset/050008_shizenhogoka_003',api:'https://ckan.pref.akita.lg.jp/api/3/action/package_show?id=050008_shizenhogoka_003',host:'ckan.pref.akita.lg.jp',species:true},
 {area:'山口県',name:'山口県警察「YPくまっぷ」 CC BY（加工）',page:'https://yamaguchi-opendata.jp/ckan/dataset/yp-'+year,api:'https://yamaguchi-opendata.jp/ckan/api/3/action/package_show?id=yp-'+year,host:'yamaguchi-opendata.jp',species:false}
];
function norm(x){return String(x??'').normalize('NFKC').trim();}
function date(x){const s=norm(x);let m=s.match(/(?:令和|R)\s*(\d{1,2})[年\/.\-](\d{1,2})[月\/.\-](\d{1,2})/i),year;if(m)year=2018+Number(m[1]);else{m=s.match(/(\d{4})[年\/.\-](\d{1,2})[月\/.\-](\d{1,2})/);if(!m)return '';year=Number(m[1]);}const d=[year,String(m[2]).padStart(2,'0'),String(m[3]).padStart(2,'0')].join('-');return Number.isFinite(Date.parse(d))&&new Date(Date.parse(d)).toISOString().slice(0,10)===d?d:'';}
function csv(raw){let row=[],cell='',quoted=false,rows=[];for(let i=0;i<raw.length;i++){const ch=raw[i];if(quoted){if(ch==='"'&&raw[i+1]==='"'){cell+='"';i++;}else if(ch==='"')quoted=false;else cell+=ch;}else if(ch==='"'&&!cell)quoted=true;else if(ch===','){row.push(cell);cell='';}else if(ch==='\n'){row.push(cell.replace(/\r$/,''));rows.push(row);row=[];cell='';}else cell+=ch;}if(cell||row.length){row.push(cell.replace(/\r$/,''));rows.push(row);}return rows;}
function decode(bytes){try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{return new TextDecoder('shift_jis',{fatal:true}).decode(bytes);}}
function parse(raw,spec,now=Date.now()){
 const rows=csv(raw.replace(/^\uFEFF/,''));let header=-1,idx;
 for(let i=0;i<Math.min(15,rows.length);i++){const h=rows[i].map(norm),find=re=>h.findIndex(x=>re.test(x));const lat=find(/緯度|^latitude$|^lat$/i),lon=find(/経度|^longitude$|^lon$|^lng$/i),when=find(/目撃日時|発生日時|出没日時|目撃日|発生日|出没日|年月日|^日時$|^日付$|^date$/i),kind=find(/獣種|動物種/);if(lat>=0&&lon>=0&&when>=0&&(!spec.species||kind>=0)){header=i;idx={lat,lon,when,kind};break;}}
 if(header<0)throw Error('No verified coordinate/date columns');
 const cells=new Map();let latest='',matched=0;
 for(const r of rows.slice(header+1)){if(spec.species&&!/ツキノワグマ|ヒグマ|^クマ$|^熊$/.test(norm(r[idx.kind])))continue;const d=date(r[idx.when]);if(!d||Date.parse(d)>now+DAY)continue;const a=Number(norm(r[idx.lat])),b=Number(norm(r[idx.lon]));if(!norm(r[idx.lat])||!norm(r[idx.lon])||!Number.isFinite(a)||!Number.isFinite(b)||a<24||a>46||b<122||b>150)continue;
 if(spec.area==='秋田県'&&(a<38.7||a>40.7||b<139.5||b>141.2))continue;
 if(spec.area==='山口県'&&(a<33.5||a>35||b<130.5||b>132.6))continue;
 matched++;if(d>latest)latest=d;if(now-Date.parse(d)>366*DAY)continue;const y=Math.round(a*1000),x=Math.round(b*1000),key=y+','+x,prior=cells.get(key);if(!prior||d>prior[2])cells.set(key,[y,x,d]);}
 if(!matched||!latest)throw Error('No valid observations; previous dataset kept');
 return {name:spec.name,source:spec.page,checked:today(),latest,points:[...cells.values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1])};
}

// Build a nationwide, compact historic range index from the official 5 km survey.
// The publisher downloads the official ZIP; uncertain column layouts fail closed.
function meshRangeFromCSV(raw){
 const rows=csv(raw.replace(/^\uFEFF/,''));const h=rows.shift().map(norm),mi=h.findIndex(x=>/^(?:5kmmesh|5km_mesh|meshcode|mesh_code|mesh|メッシュコード|5kmメッシュ)$/i.test(x)),vi=h.findIndex(x=>/^(?:2015[-_〜～]2018|H27[-_]H30|生息情報|分布情報|presence)$/i.test(x));
 if(mi<0||vi<0)throw Error('Unrecognised bear range fields: '+h.join(','));
 const found=new Set();let valid=0;
 for(const r of rows){const code=norm(r[mi]),value=norm(r[vi]);if(!/^\d{4}[0-7]{2}[1-4]$/.test(code))continue;if(value==='0'||value==='1')valid++;if(value==='1')found.add(code);}
 if(valid<1000||found.size<1000||found.size>40000)throw Error('Invalid nationwide range coverage');
 return {survey:'2015-2018',source:'https://www.biodic.go.jp/youchui/youchui_top.html',license:'CC BY 4.0; Ministry of the Environment Biodiversity Center, 2019, processed into mesh codes',meshes:[...found].sort()};
}
async function read(url,host,max=12000000){const u=new URL(url);if(u.protocol!=='https:'||u.hostname!==host||u.username||u.password)throw Error('Unapproved host');const r=await fetch(u,{signal:AbortSignal.timeout(45000),redirect:'error',headers:{'User-Agent':'CastleBearOpenData/1.0 (https://github.com/azutaku202/castle-map-300)'}});if(!r.ok||Number(r.headers.get('content-length'))>max)throw Error('HTTP '+r.status);const reader=r.body.getReader();let parts=[],n=0;try{for(;;){const x=await reader.read();if(x.done)break;n+=x.value.length;if(n>max)throw Error('File too large');parts.push(Buffer.from(x.value));}}finally{await reader.cancel().catch(()=>{});}return Buffer.concat(parts);}
async function collect(spec){const j=JSON.parse((await read(spec.api,spec.host,2000000)).toString('utf8'));if(!j.success||!/cc.?by|creative commons attribution/i.test(String(j.result?.license_id)+' '+String(j.result?.license_title)))throw Error('License not verified');const resource=j.result.resources.find(x=>String(x.format).toLowerCase()==='csv');if(!resource)throw Error('No CSV resource');return parse(decode(await read(resource.url,spec.host)),spec);}
if(process.argv.includes('--selftest')){
 const now=Date.parse('2026-12-10'),raw='獣種,目撃日時,x(緯度),y(経度)\nツキノワグマ,2026/11/30,39.7,140.1\nイノシシ,2026/12/01,39.7,140.2\nツキノワグマ,2026/11/29,39.7001,140.1001\n';const a=parse(raw,SOURCE[0],now);assert.equal(a.points.length,1);assert.deepEqual(a.points[0],[39700,140100,'2026-11-30']);assert.equal(date('令和8年12月1日'),'2026-12-01');assert.throws(()=>parse('氏名,住所\nA,B',SOURCE[0],now));console.log('PASS bear CSV/date/species/coordinate/dedup');process.exit(0);
}
(async()=>{const file=process.argv[2]||'bear-data.json';let previous={},range=null;try{const p=JSON.parse(fs.readFileSync(file));if(p.schema===1){previous=p.areas||{};range=p.range||null;}}catch{}if(process.env.BEAR_RANGE_CSV){try{range=meshRangeFromCSV(fs.readFileSync(process.env.BEAR_RANGE_CSV,'utf8'));console.log('Historical range meshes',range.meshes.length);}catch(e){console.warn('Historical range not updated:',String(e?.message||e));}}const areas={...previous};let succeeded=0;for(const spec of SOURCE){try{areas[spec.area]=await collect(spec);succeeded++;console.log(spec.area,areas[spec.area].points.length,areas[spec.area].latest);}catch(e){console.warn(spec.area,String(e?.message||e));}}if(!succeeded&&!range)throw Error('No source updated; old feed preserved');const raw=JSON.stringify({schema:1,generated:today(),areas,...(range?{range}:{})});if(raw.length>4000000)throw Error('Feed too large');fs.writeFileSync(file+'.tmp',raw);fs.renameSync(file+'.tmp',file);})().catch(e=>{console.error(e);process.exitCode=1;});
