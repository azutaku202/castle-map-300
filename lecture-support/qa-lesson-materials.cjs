'use strict';
// Independent QA. No publish or network. Reads app voice inventory for exact text/signature.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function analyzeLesson(l){
 const warnings=[],counts={scenes:0,characters:0,estimatedSeconds:0};
 const entries=Object.entries(l.readingDictionary||{}),used=new Set(),changes=[];
 let end=0;const seen=new Set();
 for(const s of l.scenes){counts.scenes++;if(s.startSeconds!==end||s.endSeconds<=s.startSeconds)warnings.push({scene:s.id,issue:"noncontiguous-planned-timing"});end=s.endSeconds;
  const n=Array.from(s.narration||"").length;counts.characters+=n;if(n!==s.characters)warnings.push({scene:s.id,issue:"character-count-mismatch"});
  if(!s.narration?.trim()||!s.visualPlan?.trim()||!s.sources?.length)warnings.push({scene:s.id,issue:"missing-scene-field"});
  if(s.sources?.some(u=>!l.sourceUrls.includes(u)||!/^https:\/\//.test(u)))warnings.push({scene:s.id,issue:"source-not-listed"});
  const duration=Array.from(s.narration||"").reduce((t,c)=>t+(/\p{Script=Han}/u.test(c)?0.275:/[。！？]/.test(c)?0.38:/[、・]/.test(c)?0.21:/[0-9]/.test(c)?0.25:0.17),0)+0.7;
  counts.estimatedSeconds+=duration;const ratio=duration/(s.endSeconds-s.startSeconds);
  if(ratio>1.25||ratio<.5)warnings.push({scene:s.id,issue:"planned-scene-pacing-review",heuristicSeconds:Math.round(duration),plannedSeconds:s.endSeconds-s.startSeconds});
  if(seen.has(s.narration))warnings.push({scene:s.id,issue:"duplicate-narration"});seen.add(s.narration);
  for(const [term,reading] of entries){if(!term||typeof reading!=="string"||!reading.trim())warnings.push({scene:s.id,issue:"invalid-reading-entry",term});else if(s.narration.includes(term))used.add(term)}
 }
 for(const [term,reading] of entries)if(!used.has(term))changes.push({term,reading,issue:"not-used-in-this-script; may belong to supplementary labels"});
 if(counts.characters!==l.characters)warnings.push({issue:"total-character-count-mismatch"});
 if(end!==l.targetSeconds||counts.scenes!==6)warnings.push({issue:"unexpected-scene-layout"});
 counts.estimatedSeconds=Math.round(counts.estimatedSeconds);
 return {number:l.number,title:l.title,counts,targetSeconds:l.targetSeconds,readingEntries:entries.length,usedReadings:used.size,unusedReadingReview:changes,flags:warnings,actualDurationSeconds:null,publicationReady:false};
}
function auditAudio(item,pack,profile,sha256){
 if(!pack)return {status:"missing"};
 if(pack.schema!==1||pack.profile!==profile||pack.credit!=="VOICEVOX:ずんだもん"||pack.key!==item.key||pack.signature!==item.signature||!Array.isArray(pack.clips)||pack.clips.length!==item.texts.length)return {status:"invalid",reason:"pack identity, profile or clip count mismatch"};
 let elapsed=0;const cues=[],warnings=[];
 for(let i=0;i<item.texts.length;i++){
  const c=pack.clips[i],display=item.texts[i],speech=item.speech?.[i]??display;
  if(typeof display!=="string"||!display.trim()||!Number.isInteger(c?.durationMs)||c.durationMs<100||c.durationMs>120000||typeof c.data!=="string"||!/^[A-Za-z0-9+/]+={0,2}$/.test(c.data)||c.data.length%4!==0||typeof c.sha256!=="string"||sha256(c.data)!==c.sha256)return {status:"invalid",reason:"invalid clip "+i};
  const len=Array.from(display).length;const cps=len/(c.durationMs/1000);
  if(len>44)warnings.push({cue:i+1,issue:"mobile-caption-length-review",characters:len});
  if(cps>10)warnings.push({cue:i+1,issue:"fast-caption-review",charactersPerSecond:Math.round(cps*10)/10});
  cues.push({id:i+1,startMs:elapsed,endMs:elapsed+c.durationMs,display,speech});
  elapsed+=c.durationMs;
 }
 const target=item.targetSeconds??null;if(target&&(elapsed<240000||elapsed>360000))warnings.push({issue:"actual-duration-outside-4-to-6-minutes",actualSeconds:elapsed/1000,targetSeconds:target});
 return {status:"integrity-verified-not-listened",durationMs:elapsed,targetSeconds:target,cues,warnings};
}
function makeVtt(cues){
 const stamp=ms=>{const h=Math.floor(ms/3600000),m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60;return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}.${String(ms%1000).padStart(3,"0")}`};
 const safe=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\r\n?/g,"\n").replace(/\n{2,}/g,"\n");
 return "WEBVTT\n\n"+cues.map(c=>`${c.id}\n${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${safe(c.display)}\n`).join("\n");
}
if(require.main===module){const args=process.argv.slice(2),opts={};for(let i=0;i<args.length;i++){const k=args[i];if(!['--audio-dir','--out','--profile'].includes(k)||!args[i+1]||args[i+1].startsWith('--'))throw Error('Usage: node lecture-support/qa-lesson-materials.cjs [--audio-dir DIR] [--out DIR] [--profile PROFILE]');opts[k.slice(2)]=args[++i];}
const dir=__dirname,out=opts.out||path.join(dir,'generated-qa');fs.mkdirSync(out,{recursive:true});
const files=fs.readdirSync(dir).filter(n=>n==='expanded-scripts.json'||/^editorial-batch-.*\.json$/.test(n)).sort();
const drafts=files.flatMap(file=>JSON.parse(fs.readFileSync(path.join(dir,file),'utf8')).lessons.map(l=>({file,...analyzeLesson(l)})));
const report={drafts,notes:['All versions audited separately; conflicts never silently resolved.','Pacing heuristic is not a measured voice duration.','VTT is generated only for exact published inventory and hash-verified clips. Listening and device testing remain necessary.'],audio:[]};
if(opts['audio-dir']){const inventory=require('../tools/lecture-voice-build.cjs').inventory();const voiceCode=fs.readFileSync(path.join(dir,'../tools/lecture-voice-build.cjs'),'utf8');const profile=opts.profile||voiceCode.match(/PROFILE='([^']+)'/)?.[1];if(!profile)throw Error('Profile not found');const hash=s=>crypto.createHash('sha256').update(Buffer.from(s,'base64')).digest('hex');const captionsDir=path.join(out,'captions');fs.mkdirSync(captionsDir,{recursive:true});for(const item of inventory){const file=path.join(opts['audio-dir'],item.key+'-'+item.signature+'.json');let r;try{r=auditAudio(item,fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):null,profile,hash)}catch(e){r={status:'invalid',reason:e.message}}if(r.cues){const vtt=makeVtt(r.cues);fs.writeFileSync(path.join(captionsDir,item.key+'.vtt'),vtt);const cueFile=path.join(captionsDir,item.key+'.json');fs.writeFileSync(cueFile,JSON.stringify(r.cues,null,2));}report.audio.push({key:item.key,name:item.name,...r,cues:r.cues?.length||0});}}
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({drafts:drafts.length,uniqueCastles:new Set(drafts.map(x=>x.number)).size,audioStatuses:report.audio.reduce((a,x)=>(a[x.status]=(a[x.status]||0)+1,a),{})},null,2));if(report.audio.some(x=>x.status==='invalid'))process.exitCode=1;}
module.exports={analyzeLesson,auditAudio,makeVtt};
