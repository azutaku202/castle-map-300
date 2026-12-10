"use strict";
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.CASTLE_ZOKU_CORE=api;})(typeof window==="object"?window:globalThis,function(){
 const variants=[["main","本編",s=>s],["advanced","発展編",s=>s.advanced_episode],["field","遺構観察",s=>s.field_guide_episode]];
 const normalize=s=>String(s||"").replace(/[ヶケ]/g,"ケ");
 const list=x=>Array.isArray(x)?x:[];
 function build(doc,records){
  if(!doc||!Array.isArray(doc.scripts)||doc.scripts.length!==100)return [];
  const byNum=new Map(list(records).filter(c=>c.group===2).map(c=>[Number(c.num),c]));
  const out=[];
  for(const s of doc.scripts){
   const c=byNum.get(s.number);
   if(!c||normalize(c.name)!==normalize(s.name))throw Error("Castle script mismatch: "+s.number);
   const refs=list(s.sources).filter(r=>typeof r.url==="string"&&/^https:\/\//.test(r.url)).map(r=>[r.title||[r.type,r.scope].filter(Boolean).join("｜")||"台本の参考資料",r.url]);
   const related=list(s.advanced_episode?.related_castles).map(r=>byNum.get(Number(r.number))?.name||r.name).filter(Boolean);
   for(const [kind,label,pick] of variants){
    const ep=pick(s),key="zoku-"+s.number+"-"+kind,frames=[];let pause=0,end=0;
    for(const scene of list(ep?.scenes)){
     if(scene.start_sec!==end||scene.end_sec<=scene.start_sec)throw Error("Invalid timeline: "+key);end=scene.end_sec;
     if(!scene.narration?.trim()){pause+=1000*(scene.end_sec-scene.start_sec);continue}
     const text=scene.narration,title=scene.section||label,years=[...new Set([...text.matchAll(/(?:^|[^0-9])([1-9][0-9]{2,3})年/g)].map(m=>Number(m[1])))],mapYears=years.filter(y=>y>=1467&&y<=1615),compare=/勢力|比較|関係/.test(title),visual=/現存|遺構・位置|見学/.test(title)?"photo":compare?"compare":"location";
     const f={title,text,sites:[c.name],siteRecord:c,sources:refs,visual,relatedNames:compare?related:[],dateEvents:years,zoku:true,visualPlan:scene.visual_direction||"",pauseBeforeMs:pause};
     if(compare&&mapYears.length){f.visual="power";f.mapEvents=mapYears;f.map={lesson:{id:key},year:mapYears[0]};f.year=mapYears[0];}
     const answer=scene.voice_parts?.[1]?.text,idx=answer?text.lastIndexOf(answer):-1,wait=Number(scene.quiz_timing?.pause_sec||0);
     if(idx>0&&wait>0){frames.push({...f,text:text.slice(0,idx)});frames.push({...f,title:"確認問題・解答",text:text.slice(idx),pauseBeforeMs:wait*1000});}
     else frames.push(f);
     pause=0;
    }
    if(end!==ep.target_duration_sec||!frames.length)throw Error("Invalid episode: "+key);
    if(frames.map(f=>f.text).join("")!==ep.scenes.map(x=>x.narration).join(""))throw Error("Narration loss: "+key);
    out.push({key,num:s.number,kind,label,name:c.name+"｜"+label,title:ep.title||s.title,area:c.area,record:c,frames,refs,related,quiz:ep.quiz||null,targetSeconds:ep.target_duration_sec,readingDictionary:{},reading:s.reading,readingCandidates:list(s.pronunciation_candidates),timeline:list(s.timeline),sourceStatus:ep.source_check_status||s.verification_status||"個別校閲前",sourceNote:s.verification_note||"",diagramFocus:s.map_plan?.diagram_focus||"",sourceVersion:doc.version});
   }
  }
  if(out.length!==300||new Set(out.map(x=>x.key)).size!==300)throw Error("Invalid sequel lecture count");
  return out;
 }
 function cleanLists(value,keys){
  const valid=new Set(keys),seen=new Set(),out=[];
  for(const x of list(value).slice(0,100)){if(typeof x?.id!=="string"||!x.id||seen.has(x.id)||typeof x.name!=="string"||!x.name.trim())continue;seen.add(x.id);out.push({id:x.id,name:x.name.trim().slice(0,80),keys:[...new Set(list(x.keys).filter(k=>valid.has(k)))].slice(0,1000)});}
  if(!out.some(x=>x.id==="watch-later"))out.unshift({id:"watch-later",name:"あとで見る",keys:[]});return out.slice(0,100);
 }
 function move(keys,index,delta){const out=keys.slice(),next=index+delta;if(index<0||index>=out.length||next<0||next>=out.length)return out;[out[index],out[next]]=[out[next],out[index]];return out;}
 function nextIndex(index,length,auto=true,repeat=false){return !auto||index<0||!length?-1:index+1<length?index+1:repeat?0:-1;}

 function cleanQueue(raw,validKeys){
  if(!raw||typeof raw.name!=="string"||!raw.name.trim()||!Array.isArray(raw.keys)||!Number.isInteger(raw.index)||raw.index<0||raw.index>=raw.keys.length||raw.done)return null;
  const valid=new Set(validKeys),current=raw.keys[raw.index],keys=[...new Set(raw.keys.filter(k=>valid.has(k)))].slice(0,1000),index=keys.indexOf(current);
  if(index<0)return null;return {name:raw.name.trim().slice(0,100),keys,index,auto:raw.auto!==false,repeat:raw.repeat===true,updated:Number.isFinite(raw.updated)?raw.updated:0};
 }
 function shuffle(keys,random=Math.random){const out=keys.slice();for(let i=out.length-1;i>0;i--){const j=Math.max(0,Math.min(i,Math.floor(random()*(i+1))));[out[i],out[j]]=[out[j],out[i]]}return out;}
 function stateOf(raw,stamp,count,complete){
  if(!raw||raw.stamp!==stamp||!Number.isInteger(raw.pos)||raw.pos<0||raw.pos>=count||!Number.isFinite(raw.fraction)||raw.fraction<0||raw.fraction>=1)raw=null;
  const watched=complete?.stamp===stamp||raw?.done===true,progress=raw?Math.max(0,Math.min(1,(raw.pos+raw.fraction)/Math.max(1,count))):0,updated=Math.max(Number(raw?.updated)||0,complete?.stamp===stamp?Number(complete.updated)||0:0);
  return {kind:watched?"done":progress>0?"progress":"new",progress:watched?1:progress,updated};
 }
 function selectCatalog(items,{query="",kind="all",state="all"}={},getState=()=>({kind:"new"})){
  const normalize=x=>String(x??"").normalize("NFKC").toLowerCase().replace(/[ヶケ]/g,"ケ").replace(/\s+/g," ").trim(),terms=normalize(query).split(" ").filter(Boolean);
  return items.filter(x=>(kind==="all"||kind===x.kind)&&(state==="all"||getState(x).kind===state)&&terms.every(t=>normalize([x.name,x.title,x.area,x.searchText,x.key].filter(Boolean).join(" ")).includes(t)));
 }
 return {build,cleanLists,move,nextIndex,normalize,cleanQueue,shuffle,stateOf,selectCatalog};
});
