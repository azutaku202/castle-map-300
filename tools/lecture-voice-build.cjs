'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const ROOT=path.resolve(__dirname,'..');
const narratorLine=fs.readFileSync(path.join(ROOT,'app.js'),'utf8').match(/^ const NARRATORS=(.*);$/m);
if(!narratorLine)throw Error('Missing narrator profiles');
const narrators=JSON.parse(narratorLine[1]),speaker=process.env.VOICE_NARRATOR||'zundamon';
if(!Object.hasOwn(narrators,speaker))throw Error('Unknown narrator '+speaker);
const NARRATOR=narrators[speaker],PROFILE=NARRATOR.profile,CREDIT=NARRATOR.credit;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function inventory(){
 const f=fs.readFileSync(path.join(ROOT,'app.js'),'utf8'),ls=f.split('\n'),line=k=>{const s=ls.find(x=>x.includes(k));if(!s)throw Error('Missing data anchor '+k);return s};
 const lessonText=f.slice(f.lastIndexOf('},[\n')+2,f.lastIndexOf(']);')+1);
 const start=f.indexOf(' function captionChunks('),end=f.indexOf(' const VOICE_PROFILE=',start);
 if(start<0||end<start)throw Error('Missing lecture implementation');
 const code=['const lessons='+lessonText+';',line('const COURSE_GROUPS='),line('const STORY_SOURCES='),line(' for(const e of '),line(' for(const s of HISTORY_STORIES)'),line('const HISTORY_PEOPLE='),line('HISTORY_PEOPLE.push('),line('const STUDY_DEPTH='),line('const mapYears='),line('function personStories('),f.slice(start,end),
 'return {castles:Object.values(CASTLE_100_LECTURES).map(x=>({key:"castle-"+x.num,name:x.name,frames:x.frames,targetSeconds:x.targetSeconds||300,dictionary:x.readingDictionary})),courses:lessons.map(x=>({key:"course-"+x.id,name:x.title,frames:courseFrames(x)})),people:HISTORY_PEOPLE.map(x=>({key:"person-"+x.id,name:x.name,frames:personFrames(x),targetSeconds:BIOGRAPHY_LECTURES[x.id]?.targetSeconds,dictionary:BIOGRAPHY_LECTURES[x.id]?.readingDictionary})),battles:BATTLE_LECTURES.map(x=>({key:"battle-"+x.id,name:x.name,frames:x.frames,targetSeconds:x.targetSeconds,dictionary:x.dictionary})),captionChunks,lectureSpeechTexts,lectureVoiceInput,lectureCaptionPages,lectureWebVTT};'].join('\n');
 const v=new Function(code)(),w={};new Function('window',fs.readFileSync(path.join(ROOT,'data.js'),'utf8')+'\n'+fs.readFileSync(path.join(ROOT,'zoku-lecture-data.js'),'utf8'))(w);const sequel=require('../zoku-lecture-core.js').build(w.CASTLE_ZOKU_SCRIPTS,w.CASTLES).map(x=>({key:x.key,name:x.name,frames:x.frames,targetSeconds:x.targetSeconds,dictionary:x.readingDictionary})),preview=Object.values(JSON.parse(line('const BIOGRAPHY_PREVIEW=').trim().slice('const BIOGRAPHY_PREVIEW='.length).replace(/;$/,''))).map(p=>({key:'preview-'+p.id,name:p.name+'｜'+(p.extended?'詳細増補':'短編'),frames:p.frames,dictionary:{}})),all=[...v.castles,...v.courses,...v.people,...v.battles,...sequel,...preview];
 if(preview.length!==182||sequel.length!==300||v.castles.length!==100||v.courses.length!==32||v.people.length<30||v.battles.length<5||new Set(all.map(x=>x.key)).size!==all.length)throw Error('Inventory count mismatch');
 for(const x of all){x.texts=x.frames.filter(f=>f.text.trim()).flatMap(f=>{const parts=v.captionChunks(f.text);if(parts.join('')!==f.text||parts.some(p=>Array.from(p).length>86))throw Error('Caption loss '+x.key);return parts});if(!x.texts.length)throw Error('Empty lecture '+x.key);for(const t of x.texts){const p=v.lectureCaptionPages(t,32);if(p.map(s=>s.text).join('')!==t||p.some(s=>Array.from(s.text).length>32)||Math.abs(p.at(-1).to-1)>1e-9)throw Error('Display caption loss '+x.key)}x.speech=v.lectureSpeechTexts(x.texts,x.dictionary);x.signature=hash(v.lectureVoiceInput(PROFILE,x.texts,x.speech));delete x.frames;delete x.dictionary}
 return all;
}
function partitionItems(all,part,total,selection={}){
 if(!Number.isInteger(part)||!Number.isInteger(total)||total<1||part<0||part>=total)throw Error('Invalid partition');
 let items=all.filter((_,i)=>i%total===part);
 const size=Number(selection.batchSize??process.env.VOICE_BATCH_SIZE??0),batch=Number(selection.batchIndex??process.env.VOICE_BATCH_INDEX??0),only=String(selection.onlyKey??process.env.VOICE_ONLY_KEY??'');
 if(!Number.isInteger(size)||size<0||size>30||!Number.isInteger(batch)||batch<0)throw Error('Invalid voice batch');
 if(size>0){const rank=x=>x.key.startsWith('battle-')?0:x.key.startsWith('course-')?1:2;items=items.sort((a,b)=>rank(a)-rank(b)||a.texts.length-b.texts.length||a.key.localeCompare(b.key)).slice(batch*size,(batch+1)*size)}
 if(only)items=items.filter(x=>x.key===only);
 return items;
}
async function request(url,opts={}){
 let last;
 for(let attempt=0;attempt<3;attempt++){
  try{
   const res=await fetch(url,{...opts,signal:AbortSignal.timeout(120000)});
   if(res.ok)return res;
   const error=Error('VOICEVOX '+res.status+' '+url);
   if(![408,429,500,502,503,504].includes(res.status)){error.permanent=true;throw error}
   last=error;
  }catch(e){if(e.permanent)throw e;last=e}
  if(attempt<2)await new Promise(r=>setTimeout(r,1000*(attempt+1)));
 }
 throw last;
}
async function render({output,part=0,total=1,api='http://127.0.0.1:50021'}){
 if(NARRATOR.reviewRequired)throw Error('Confirm individual voice terms and update the narrator profile before rendering: '+NARRATOR.name);
 const all=inventory(),speakers=await (await request(api+'/speakers')).json(),z=speakers.find(x=>x.name===NARRATOR.name),style=z?.styles.find(x=>x.name===NARRATOR.style);if(!Number.isInteger(style?.id))throw Error('VOICEVOX speaker/style unavailable: '+NARRATOR.name+' / '+NARRATOR.style);
 const engine=await (await request(api+'/version')).json(),packs=path.join(output,'packs'),scratch=path.join(output,'.tmp');fs.mkdirSync(packs,{recursive:true});fs.mkdirSync(scratch,{recursive:true});
 const index=partitionItems(all,part,total);if(!index.length)throw Error('Empty voice batch');let made=0,reused=0;
 for(const item of index){const name=item.key+'-'+item.signature+'.json',file=path.join(packs,name),prior=process.env.VOICE_PREVIOUS?path.join(process.env.VOICE_PREVIOUS,'packs',name):file;
  let reusedPack=false;
  for(const candidate of new Set([file,prior])){try{const raw=fs.readFileSync(candidate);if(!validPack(raw,item))continue;if(candidate!==file){fs.writeFileSync(file+'.tmp',raw);fs.renameSync(file+'.tmp',file)}reused++;reusedPack=true;break}catch{}}
  if(reusedPack)continue;
  const queries=[];
  for(const text of item.speech){
   const u=new URL(api+'/audio_query');u.searchParams.set('speaker',style.id);u.searchParams.set('text',text);const q=await (await request(u,{method:'POST'})).json();q.pitchScale=speaker==='zundamon'?-0.025:0;q.intonationScale=speaker==='zundamon'?0.85:0.95;q.volumeScale=1.0;q.prePhonemeLength=0.12;q.postPhonemeLength=0.18;q.outputSamplingRate=24000;q.outputStereo=false;queries.push(q)
  }
  const duration=q=>q.prePhonemeLength+q.postPhonemeLength+(q.accent_phrases||[]).reduce((s,p)=>s+(p.moras||[]).reduce((t,m)=>t+(Number(m.consonant_length)||0)+(Number(m.vowel_length)||0),0)+(Number(p.pause_mora?.vowel_length)||0),0);
  const estimate=queries.reduce((s,q)=>s+duration(q),0),pace=item.targetSeconds&&estimate>0?Math.max(.92,Math.min(1.12,estimate/item.targetSeconds)):1;
  const clips=[];for(const q of queries){q.speedScale=pace;
   const v=new URL(api+'/synthesis');v.searchParams.set('speaker',style.id);const wav=Buffer.from(await (await request(v,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)})).arrayBuffer());
   const wavfile=path.join(scratch,'clip.wav'),mp3file=path.join(scratch,'clip.mp3');fs.writeFileSync(wavfile,wav);
   const enc=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',wavfile,'-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','40k',mp3file],{encoding:'utf8'});if(enc.status!==0)throw Error(enc.stderr||'ffmpeg failed');
   const mp3=fs.readFileSync(mp3file),probe=spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',mp3file],{encoding:'utf8'}),durationMs=Math.round(Number(probe.stdout)*1000);if(!Number.isFinite(durationMs)||durationMs<100||durationMs>120000)throw Error('Invalid narration duration');
   clips.push({data:mp3.toString('base64'),sha256:hash(mp3),textSha256:hash(item.texts[clips.length]),speechSha256:hash(item.speech[clips.length]),durationMs});
  }
  const durationSeconds=Math.round(clips.reduce((s,c)=>s+c.durationMs,0)/100)/10,pack={schema:1,profile:PROFILE,credit:CREDIT,key:item.key,signature:item.signature,engine,clips,durationSeconds,pace,targetSeconds:item.targetSeconds||null,needsDurationReview:!!item.targetSeconds&&(durationSeconds<240||durationSeconds>360)},json=JSON.stringify(pack);if(pack.needsDurationReview)console.warn("Duration review",item.name,durationSeconds,"seconds; content preserved");if(Buffer.byteLength(json)>12*1024*1024)throw Error('Voice pack size limit '+item.key);fs.writeFileSync(file+'.tmp',json);fs.renameSync(file+'.tmp',file);made++;console.log(item.key,item.name,clips.length,'cues',durationSeconds,'seconds',Buffer.byteLength(json),'bytes');
 }
 fs.rmSync(scratch,{recursive:true,force:true});console.log({part,total,made,reused});
}

// Count only verified, current packs that appear in the published catalogue.
// Older revisions must never count as current coverage.
function catalogEntries(file){
 try{const p=JSON.parse(fs.readFileSync(file,'utf8'));if(p.schema!==1||p.complete!==true||!Array.isArray(p.files))return new Map();return new Map(p.files.filter(f=>typeof f.name==='string'&&Number.isInteger(f.bytes)&&f.bytes>0&&f.bytes<=12*1024*1024).map(f=>[f.name,f.bytes]))}catch{return new Map()}
}
function validPack(raw,item){
 try{
  if(!raw.length||raw.length>12*1024*1024)return false;
  const p=JSON.parse(raw);
  return p.schema===1&&p.profile===PROFILE&&p.credit===CREDIT&&p.key===item.key&&p.signature===item.signature&&Array.isArray(p.clips)&&p.clips.length===item.texts.length&&p.clips.every((c,i)=>typeof c.data==='string'&&c.data.length>0&&c.textSha256===hash(item.texts[i])&&c.speechSha256===hash(item.speech[i])&&Number.isFinite(c.durationMs)&&c.durationMs>=100&&c.durationMs<=120000&&hash(Buffer.from(c.data,'base64'))===c.sha256);
 }catch{return false}
}
function currentPack(root,item,entries){
 const name=item.key+'-'+item.signature+'.json';
 try{const raw=fs.readFileSync(path.join(root,'packs',name));return entries.get(name)===raw.length&&validPack(raw,item)}catch{return false}
}
function missingPrior(root,part,total,selection){
 const entries=catalogEntries(path.join(root,'availability.json'));return partitionItems(inventory(),part,total,selection).filter(x=>!currentPack(root,x,entries)).length
}
function checkCatalogue(file,part,total){
 const entries=catalogEntries(file),items=partitionItems(inventory(),part,total),missing=items.filter(x=>!entries.has(x.key+'-'+x.signature+'.json')).map(x=>x.key);
 console.log(JSON.stringify({narrator:speaker,part,total,expected:items.length,published:items.length-missing.length,missing},null,2));
 if(!items.length||missing.length)process.exitCode=1;
}
function alternateMatrix(filter=process.env.VOICE_NARRATOR_FILTER||''){
 const approved=Object.entries(narrators).filter(([id,n])=>id!=='zundamon'&&!n.reviewRequired);
 const requested=filter.split(',').map(s=>s.trim()).filter(Boolean);
 if(requested.some(id=>!approved.some(([key])=>key===id)))throw Error('Unknown or unapproved narrator in filter');
 const priority=['vv-23','metan','tsumugi','himari','kuro','sora','kotaro','akashi','sourin','usagi','vv-108','vv-107','vv-109','vv-13','vv-29','vv-24','vv-25','vv-26'];
 const rank=([id,n])=>priority.includes(id)?priority.indexOf(id):priority.length+(['ノーマル','ふつう'].includes(n.style)?0:1);
 const chosen=approved.filter(([id])=>!requested.length||requested.includes(id)).sort((a,b)=>rank(a)-rank(b)||a[0].localeCompare(b[0]));
 const include=chosen.flatMap(([id,n])=>{if(n.id!==id||!n.profile||!n.credit||!n.terms)throw Error('Incomplete narrator profile '+id);return [0,1].map(part=>({narrator:id,part}))});
 if(!include.length||include.length>256)throw Error('Invalid alternate matrix size '+include.length);
 return {include};
}
if(require.main===module){if(process.argv[2]==='--plan-alternates'){process.stdout.write(JSON.stringify(alternateMatrix()))}
 else if(process.argv[2]==='--missing-prior'||process.argv[2]==='--check-catalogue'){const file=process.argv[3],part=Number(process.argv[4]),total=Number(process.argv[5]);if(!file||!Number.isInteger(part)||!Number.isInteger(total)||part<0||part>=total)throw Error('Invalid coverage arguments');if(process.argv[2]==='--missing-prior')console.log(missingPrior(file,part,total));else checkCatalogue(file,part,total)}
 else if(process.argv[2]==='--list-speakers'){request((process.env.VOICEVOX_API||'http://127.0.0.1:50021')+'/speakers').then(r=>r.json()).then(rows=>console.log(JSON.stringify(rows.flatMap(s=>s.styles.filter(t=>!t.type||t.type==='talk').map(t=>({name:s.name,style:t.name,id:t.id,configured:Object.values(narrators).some(n=>n.name===s.name&&n.style===t.name)}))),null,2))).catch(e=>{console.error(e);process.exitCode=1})}
 else if(process.argv[2]==='--selftest'){const a=inventory();console.log(JSON.stringify({lectures:a.length,castleLectures:a.filter(x=>x.key.startsWith('castle-')).length,sequelLectures:a.filter(x=>x.key.startsWith('zoku-')).length,previewPeople:a.filter(x=>x.key.startsWith('preview-')).length,cues:a.reduce((s,x)=>s+x.texts.length,0)},null,2))}
 else if(process.argv[2]==='--inventory'){process.stdout.write(JSON.stringify(inventory().map(({key,signature,name,texts})=>({key,signature,name,cues:texts.length})),null,2))}
 else{const output=process.argv[2],part=Number(process.argv[3]||0),total=Number(process.argv[4]||1);if(!output||!Number.isInteger(part)||!Number.isInteger(total)||part<0||part>=total)throw Error('Usage: node tools/lecture-voice-build.cjs OUTPUT [PART TOTAL]');render({output,part,total}).catch(e=>{console.error(e);process.exitCode=1})}}
module.exports={inventory,partitionItems,NARRATOR,narrators,alternateMatrix,missingPrior,validPack};
