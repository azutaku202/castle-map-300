'use strict';
const fs=require('node:fs'),path=require('node:path'),ROOT=path.resolve(__dirname,'..');
function compilePreviews(docs){
 const out={},safe=u=>typeof u==='string'&&/^https:\/\/[^\s]+$/.test(u),uniq=a=>[...new Set(a)];
 for(const {file,doc} of docs){
  if(doc.schema!==1||!Array.isArray(doc.episodes))throw Error('Invalid preview source '+file);
  for(const p of doc.episodes){
   if(!/^[a-z0-9-]+$/.test(p.id)||p.key!=='person-'+p.id||out[p.id]&&p.replaces!==out[p.id].sourceFile+'#'+p.id||!p.name||!Array.isArray(p.scenes)||!p.scenes.length)throw Error('Invalid preview '+p.id);
   const refs=(p.sourceUrls||[]).filter(x=>safe(x.url)).map(x=>[x.label||'背景資料',x.url]);if(!refs.length)throw Error('Missing reference '+p.id);
   const extended=!!out[p.id];const sites=uniq(p.sites||[]),related=uniq(p.related||[]);
   const frames=p.scenes.map((s,i)=>{
    if(typeof s.narration!=='string'||!s.narration.trim()||typeof s.title!=='string'||!s.sources?.length||s.sources.some(x=>!safe(x.url)))throw Error('Invalid scene '+p.id+':'+i);
    const match=n=>s.narration.includes(n)||s.visualPlan?.includes(n),local=sites.filter(match),dates=uniq([...s.narration.matchAll(/(?:^|[^0-9])([1-9][0-9]{2,3})年/g)].map(m=>Number(m[1]))),labels=uniq([...dates.map(y=>y+'年'),...related.filter(match),...local]);
    return {title:s.title,text:s.narration,sources:s.sources.map(x=>[x.label||'背景資料',x.url]),sites:local.length?local:(i===0?sites:[]),visual:i===4&&local.length?'photo':'location',dateEvents:dates,mapEvents:/戦国|安土桃山/.test(p.category||'')?dates.filter(y=>y>=1467&&y<=1615):[],visualPlan:s.visualPlan||'',studyCard:labels.length?{type:'biography',labels,keywords:labels.map(x=>[x]),layout:'cards'}:null};
   });
   const chars=frames.reduce((n,f)=>n+Array.from(f.text).length,0);if(chars!==p.characters)throw Error('Preview narration length '+p.id);
   const aliases=uniq([p.name.replace(/[（(].*$/,''),...(p.name.match(/[（(]([^）)]+)[）)]/)?.[1]||'').split('・')]).filter(x=>x&&x!==p.name);
   out[p.id]={id:p.id,name:p.name,aliases,category:p.category||'時代・人物',life:p.life,title:p.title,sites,related,refs,research:p.individualResearch&&safe(p.individualResearch.url)?[p.individualResearch.label||'個別調査先',p.individualResearch.url]:null,frames,characters:chars,sourceFile:file,extended,readingCandidates:p.readingDictionary||{},status:p.status||'claim-level review pending'};
  }
 }
 return out;
}
function run(mode='--check'){
 const audit=JSON.parse(fs.readFileSync(path.join(ROOT,'lecture-support','biography-preview-audit.json'),'utf8')),file=path.join(ROOT,'app.js'),docs=audit.files.map(f=>({file:f,doc:JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'))})),data=compilePreviews(docs);
 // The cross-conversation compiler adopted these two source-linked expanded previews
 // after the original preview audit. Rebuild them from the restored original source.
 const importedFile='lecture-support/boshin-biographies-expanded.json';
 const imported=JSON.parse(fs.readFileSync(path.join(ROOT,importedFile),'utf8'));
 const compilation=JSON.parse(fs.readFileSync(path.join(ROOT,'lecture-support/cross-conversation-compiled-pack.json'),'utf8'));
 const adopted=compilation.adopted.filter(x=>x.id.startsWith('preview-')&&x.source?.endsWith('/'+importedFile));
 const seen=new Set(),safe=u=>typeof u==='string'&&/^https:\/\/[^\s]+$/.test(u);
 if(imported.schema!==1||!Array.isArray(imported.episodes)||imported.episodes.length!==adopted.length)throw Error('Invalid imported previews');
 for(const p of imported.episodes){
  const record=adopted.find(x=>x.id==='preview-'+p.id);
  if(!record||seen.has(p.id)||!data[p.id]||!p.extended||p.sourceFile!==importedFile||!safe(record.source)||!p.frames?.length||p.frames.length!==record.frames||p.characters!==record.characters||p.frames.reduce((n,f)=>n+Array.from(f.text).length,0)!==p.characters||p.frames.some(f=>!f.text?.trim()||!f.sources?.length||f.sources.some(s=>!safe(s[1]))))throw Error('Invalid imported preview '+p.id);
  seen.add(p.id);data[p.id]={...p,compiledFrom:record.source};
 }
 const app=fs.readFileSync(file,'utf8'),match=/^ const BIOGRAPHY_PREVIEW=.*;$/m,line=' const BIOGRAPHY_PREVIEW='+JSON.stringify(data)+';';
 if(!match.test(app))throw Error('Missing preview anchor');
 if(mode==='--apply'){const next=app.replace(match,()=>line);new Function(next);fs.writeFileSync(file,next)}
 else if(mode==='--check'){if(app.match(match)[0]!==line)throw Error('Preview source mismatch')}
 else throw Error('Use --apply or --check');
 console.log(JSON.stringify({previewPeople:Object.keys(data).length,scenes:Object.values(data).reduce((n,p)=>n+p.frames.length,0)}));
}
if(require.main===module)run(process.argv[2]);
module.exports={compilePreviews};
