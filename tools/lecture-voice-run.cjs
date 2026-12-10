'use strict';
// A single failed lecture must not stop other lectures from being generated or published.
const {spawnSync}=require('node:child_process'),path=require('node:path');
const {inventory,partitionItems,missingPrior,NARRATOR}=require('./lecture-voice-build.cjs');
function runPartition({all,part,total,batchSize=6,previous='',run,missing=()=>1,log=console}){
 if(!Number.isInteger(batchSize)||batchSize<1||batchSize>30)throw Error('Invalid batch size');
 const rows=partitionItems(all,part,total,{batchSize:0,onlyKey:''});
 if(!rows.length)throw Error('Empty voice partition');
 const failed=[],count=Math.ceil(rows.length/batchSize);let completed=0,reused=0;
 for(let batchIndex=0;batchIndex<count;batchIndex++){
  const selection={batchSize,batchIndex,onlyKey:''},items=partitionItems(all,part,total,selection);
  if(previous&&missing(selection)===0){reused+=items.length;continue}
  const attempt=selection=>{run('build',selection);run('publish',selection)};
  try{attempt(selection);completed+=items.length;continue}catch(e){log.warn('Batch '+batchIndex+' failed; retrying individual lectures',String(e.message||e))}
  for(const item of items){
   const one={...selection,onlyKey:item.key};
   if(previous&&missing(one)===0){reused++;continue}
   let error;
   for(let retry=0;retry<2;retry++)try{attempt(one);error=null;completed++;break}catch(e){error=e;log.warn('Lecture '+item.key+' attempt '+(retry+1)+' failed',String(e.message||e))}
   if(error)failed.push({key:item.key,error:String(error.message||error).slice(0,300)});
  }
 }
 return {expected:rows.length,completed,reused,failed};
}
function cli(){
 const output=process.argv[2],part=Number(process.argv[3]),total=Number(process.argv[4]),batchSize=Number(process.env.VOICE_BATCH_SIZE||6),previous=process.env.VOICE_PREVIOUS||'';
 if(!output||!Number.isInteger(part)||!Number.isInteger(total)||part<0||part>=total)throw Error('Usage: lecture-voice-run.cjs OUTPUT PART TOTAL');
 if(NARRATOR.reviewRequired)throw Error('Narrator terms are not cleared');
 const tools=__dirname,all=inventory();
 const result=runPartition({all,part,total,batchSize,previous,missing:s=>missingPrior(previous,part,total,s),run:(kind,s)=>{
  const script=kind==='build'?'lecture-voice-build.cjs':'lecture-voice-publish.cjs',dir=kind==='build'?output:path.join(output,'packs');
  const env={...process.env,VOICE_BATCH_SIZE:String(s.batchSize),VOICE_BATCH_INDEX:String(s.batchIndex),VOICE_ONLY_KEY:s.onlyKey};
  const child=spawnSync(process.execPath,[path.join(tools,script),dir,String(part),String(total)],{env,stdio:'inherit'});
  if(child.error||child.status!==0)throw Error(kind+' failed: '+(child.error?.message||child.signal||child.status));
 }});
 console.log(JSON.stringify({narrator:NARRATOR.id,part,total,...result},null,2));
 if(result.failed.length)process.exitCode=1;
}
if(require.main===module)cli();
module.exports={runPartition};
