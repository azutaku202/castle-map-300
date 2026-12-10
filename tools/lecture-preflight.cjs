'use strict';
// Editorial and delivery preflight. Does not modify the application or publish assets.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {inventory}=require('./lecture-voice-build.cjs');
const ROOT=path.resolve(__dirname,'..'),PROFILE='voicevox-zundamon-normal-v2',CREDIT='VOICEVOX:ずんだもん';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const chars=s=>Array.from(s).length;
const unique=a=>[...new Set(a)];
function castleData(){
 const line=fs.readFileSync(path.join(ROOT,'app.js'),'utf8').split('\n').find(l=>l.trimStart().startsWith('const CASTLE_100_LECTURES='));
 if(!line)throw Error('Missing castle lecture data');
 const data=JSON.parse(line.trim().slice('const CASTLE_100_LECTURES='.length).replace(/;$/,''));
 const a=Object.values(data).sort((x,y)=>x.num-y.num);
 if(a.length!==100||a.some((x,i)=>x.num!==i+1||!Array.isArray(x.frames)||!x.frames.length))throw Error('Invalid castle inventory');
 return a;
}
function checkAudio(dir,item){
 if(!dir)return {status:'not-checked'};
 const file=path.join(dir,item.key+'-'+item.signature+'.json');
 if(!fs.existsSync(file))return {status:'missing'};
 try{
  const raw=fs.readFileSync(file);if(raw.length>12*1024*1024)throw Error('size limit');
  const p=JSON.parse(raw);
  if(p.schema!==1||p.profile!==PROFILE||p.credit!==CREDIT||p.key!==item.key||p.signature!==item.signature||!Array.isArray(p.clips)||p.clips.length!==item.texts.length)throw Error('manifest mismatch');
  let durationMs=0,encodedBytes=0;
  for(const c of p.clips){
   if(typeof c.data!=='string'||!c.data.length||c.data.length>1000000||!/^[A-Za-z0-9+/]+={0,2}$/.test(c.data)||!Number.isFinite(c.durationMs)||c.durationMs<100||c.durationMs>120000)throw Error('invalid clip');
   const bytes=Buffer.from(c.data,'base64');if(sha(bytes)!==c.sha256)throw Error('hash mismatch');
   durationMs+=c.durationMs;encodedBytes+=bytes.length;
  }
  return {status:'verified-hash',durationMs,encodedBytes,packBytes:raw.length};
 }catch(e){return {status:'invalid',reason:e.message}}
}
function storyboard(c){
 const scenes=c.frames.map((f,i)=>{
  if(typeof f.text!=='string'||!f.text.trim()||typeof f.title!=='string')throw Error('Empty scene '+c.num+':'+i);
  const sources=(f.sources||[]).map(([label,url])=>({label,url}));
  for(const s of sources){const u=new URL(s.url);if(u.protocol!=='https:'||u.username||u.password)throw Error('Unsafe source '+s.url)}
  return {scene:i+1,title:f.title,narration:f.text,characters:chars(f.text),historicalYear:f.year??null,sites:f.sites||[],sources,
   visualPlan:f.visualPlan?[f.visualPlan]:f.year?['historical-map','year-label','castle-location']:f.title.includes('復習')?['recap','question']:['location-map','licensed-photo-or-source-illustration'],
   visualStatus:'editorial-review-required',estimatedSeconds:Math.max(3,Math.ceil(chars(f.text)/5.5)),notes:f.year?'Use dated map evidence; label representative territory and uncertainty.':'Do not imply historical appearance from a modern photo.'};
 });
 const characters=scenes.reduce((s,x)=>s+x.characters,0),sourceUrls=unique(scenes.flatMap(s=>s.sources.map(x=>x.url))),historicalMapScenes=scenes.filter(s=>s.historicalYear!==null).length;
 const flags=[];
 if(characters<1000)flags.push('expand-narration-under-1000-characters');
 if(scenes.some(x=>!x.sources.length))flags.push('missing-scene-source');
 if(sourceUrls.filter(x=>!x.startsWith('https://github.com/azutaku202/castle-map-300/')).length<2)flags.push('seek-second-independent-source');
 if(!historicalMapScenes)flags.push('plan-period-appropriate-geography');
 flags.push('verify-visual-rights-and-captions','verify-pronunciation-and-history');
 return {key:'castle-'+c.num,name:c.name,area:c.area,question:c.question,characters,sourceUrls,historicalMapScenes,estimatedSeconds:scenes.reduce((s,x)=>s+x.estimatedSeconds,0),flags,scenes};
}
function build({out,audioDir}={}){
 const inv=inventory(),castles=castleData().map(storyboard),byKey=new Map(castles.map(c=>[c.key,c]));
 const lectures=inv.map(x=>({key:x.key,name:x.name,signature:x.signature,cues:x.texts.length,characters:x.texts.reduce((s,t)=>s+chars(t),0),estimatedSeconds:Math.ceil(x.texts.reduce((s,t)=>s+chars(t),0)/5.5),audio:checkAudio(audioDir,x),editorial:byKey.has(x.key)?{flags:byKey.get(x.key).flags,sourceUrls:byKey.get(x.key).sourceUrls,historicalMapScenes:byKey.get(x.key).historicalMapScenes}:null}));
 const report={schema:1,notes:['Estimates are planning values, not real audio durations.','Source URLs are collected, not fact-checked or licensed by this tool.','No historical map does not imply a defect; use period-appropriate geography.','Audio hash verification does not establish audible speech quality.'],totals:{lectures:lectures.length,castles:castles.length,castleScenes:castles.reduce((s,c)=>s+c.scenes.length,0),castleCharacters:castles.reduce((s,c)=>s+c.characters,0),castleScenesWithSources:castles.flatMap(c=>c.scenes).filter(s=>s.sources.length).length,castleHistoricalMapScenes:castles.reduce((s,c)=>s+c.historicalMapScenes,0),castlesWithHistoricalMaps:castles.filter(c=>c.historicalMapScenes).length,uniqueSourceUrls:unique(castles.flatMap(c=>c.sourceUrls)).length,audio:Object.fromEntries(['not-checked','missing','invalid','verified-hash'].map(k=>[k,lectures.filter(x=>x.audio.status===k).length]))},priority:castles.map(({key,name,characters,flags})=>({key,name,characters,flags})).sort((a,b)=>a.characters-b.characters),lectures};
 if(out){
  fs.mkdirSync(path.join(out,'storyboards'),{recursive:true});
  const write=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');
  for(const c of castles)write(path.join(out,'storyboards',c.key+'.json'),c);
  for(const x of inv)if(!byKey.has(x.key))write(path.join(out,'storyboards',x.key+'.json'),{key:x.key,name:x.name,cues:x.texts.map((text,i)=>({cue:i+1,narration:text,visualStatus:'editorial-review-required'}))});
  write(path.join(out,'report.json'),report);
 }
 return report;
}
if(require.main===module){
 const args=process.argv.slice(2),opts={};for(let i=0;i<args.length;i++){const k=args[i];if(!['--out','--audio-dir'].includes(k)||!args[i+1]||args[i+1].startsWith('--'))throw Error('Usage: node tools/lecture-preflight.cjs [--out DIR] [--audio-dir PACKS_DIR]');opts[k==='--out'?'out':'audioDir']=path.resolve(args[++i])}
 const r=build(opts);console.log(JSON.stringify({totals:r.totals,priority:r.priority.slice(0,10)},null,2));
 if(opts.audioDir&&(r.totals.audio.missing||r.totals.audio.invalid))process.exitCode=1;
}
module.exports={build,storyboard,checkAudio};
