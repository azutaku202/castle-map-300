'use strict';
const fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
function compileBiography(source){
 if(source.schema!==1||!Array.isArray(source.episodes))throw Error('Invalid biography source');
 const out={},unique=a=>[...new Set(a)],valid=u=>typeof u==='string'&&/^https:\/\/[^\s]+$/.test(u);
 for(const p of source.episodes){
  if(!/^[a-z0-9-]+$/.test(p.id)||p.key!=='person-'+p.id||out[p.id]||!p.name||!Array.isArray(p.scenes)||p.scenes.length!==6||p.targetSeconds!==300)throw Error('Invalid biography '+p.id);
  let end=0;const refs=(p.sourceUrls||[]).map(x=>[x.label,x.url]);if(!refs.length||refs.some(x=>!valid(x[1])))throw Error('Biography references '+p.id);
  const locations=unique(p.sites||[]),related=unique(p.related||[]);
  const frames=p.scenes.map((s,i)=>{
   if(s.startSeconds!==end||s.endSeconds<=end||typeof s.narration!=='string'||!s.narration.trim()||!s.sources?.length||s.sources.some(x=>!valid(x.url)||!refs.some(r=>r[1]===x.url)))throw Error('Invalid scene '+p.id+':'+i);
   end=s.endSeconds;const matching=n=>s.narration.includes(n)||s.visualPlan?.includes(n),local=locations.filter(matching),persons=related.filter(matching);
   const dates=unique([...s.narration.matchAll(/(?:^|[^0-9])([1-9][0-9]{2,3})年/g)].map(m=>Number(m[1])));
   const mapEvents=/^戦国/.test(p.category)?dates.filter(y=>y>=1467&&y<=1615):[];
   const cards=unique([...dates.map(y=>y+'年'),...persons,...local]);
   return {title:s.title,text:s.narration,sources:s.sources.map(x=>[x.label,x.url]),sites:local.length?local:(i===0?locations:[]),visual:i===4?'photo':'location',visualPlan:s.visualPlan,plannedStart:s.startSeconds,plannedEnd:s.endSeconds,dateEvents:dates,mapEvents,studyCard:cards.length?{type:'biography',labels:cards,keywords:cards.map(x=>[x]),layout:'cards'}:null};
  });
  if(end!==300||frames.reduce((n,f)=>n+Array.from(f.text).length,0)!==p.characters)throw Error('Biography length '+p.id);
  const aliases=unique([p.name.replace(/[（(].*$/,''),...(p.name.match(/[（(]([^）)]+)[）)]/)?.[1]||'').split('・')]).filter(x=>x&&x!==p.name);
  const person={id:p.id,name:p.name,aliases,era:p.category,life:p.life,lead:p.title,sites:locations,related,stories:[],chapters:frames.map(f=>[f.dateEvents.map(y=>y+'年').join('・')||'時代・背景',f.title,f.text]),source:refs[0],note:'出典に基づく詳細台本。史実、実音声、資料画像の校閲は別途必要。'};
  out[p.id]={person,title:p.title,refs,frames,readingDictionary:p.readingDictionary||{},targetSeconds:300,characters:p.characters,status:p.status};
 }
 return out;
}
function run(mode='--check'){
 const p=path.join(ROOT,'app.js'),app=fs.readFileSync(p,'utf8'),data=compileBiography(JSON.parse(fs.readFileSync(path.join(ROOT,'lecture-support','biography-scripts.json'),'utf8')));
 const match=/^ const BIOGRAPHY_LECTURES=.*;$/m,line=' const BIOGRAPHY_LECTURES='+JSON.stringify(data)+';';
 if(!match.test(app))throw Error('Biography data anchor missing');
 if(mode==='--apply'){const next=app.replace(match,()=>line);new Function(next);fs.writeFileSync(p,next)}
 else if(mode==='--check'){if(app.match(match)[0]!==line)throw Error('Biography scripts are stale')}
 else throw Error('Use --apply or --check');
 console.log(JSON.stringify({biographies:Object.keys(data).length,scenes:Object.values(data).reduce((n,x)=>n+x.frames.length,0)},null,2));
}
if(require.main===module)run(process.argv[2]);
module.exports={compileBiography};
