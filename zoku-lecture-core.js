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

 const CURRICULUM=[
 ["origins","日本列島と古代国家","method paleolithic jomon yayoi kofun asuka nara"],
 ["court","平安の宮廷と武士の台頭","heian"],
 ["medieval","鎌倉・南北朝・室町","kamakura mongol nanbokucho muromachi"],
 ["sengoku","戦国大名と地域の争い","onin sengoku world_trade"],
 ["nobunaga","織田信長と統一への道","nobunaga"],
 ["hideyoshi","豊臣秀吉と全国統一","hideyoshi"],
 ["ieyasu","関ヶ原・大坂の陣と幕藩体制","ieyasu bakuhan"],
 ["edo","江戸時代の政治・社会・文化","edo_exchange edo_life edo_reform"],
 ["restoration","開国・幕末・戊辰戦争・明治維新","bakumatsu restoration"],
 ["modern","近代国家・産業と大正の社会","meiji_state industry imperial taisho"],
 ["war","戦争と戦後日本・現代","war postwar growth today"]
 ];
 const PREVIEW_GROUPS={
 nobunaga:"nobuhide yoshimoto dosan yoshiaki nagamasa yoshikage katsuyori miyoshi hisahide nagahide oichi hanbei",
 hideyoshi:"katsuie toshie nene sorin yoshihisa ryuzoji nabeshima ujimasa ujinao kageaki ujisato sen-rikyu",
 ieyasu:"sanada-masayuki mitsunari yoshitsugu kagekatsu kanetsugu yoshihiro tachibana-muneshige kiyomasa masanori hideaki tadakatsu naomasa yasumasa tadatsugu kazutoyo hosokawa-yusai tadaoki hideyori yodo mogami-yoshiaki hideyasu horio kato-yoshiaki ikoma hidetada iemitsu matsumae shonei",
 restoration:"yoshinobu iemochi iesada enomoto hijikata kondo okita meiji komei kuroda-kiyotaka inoue yamamoto-yaeko",
 modern:"kanamari-matsu saionji takahashi-korekiyo ozaki ichikawa hiratsuka shidehara",
 war:"showa konoe tojo suzuki yoshida ikeda sato tanaka-kakuei"
 };
 function previewChapter(p){
  for(const [k,ids] of Object.entries(PREVIEW_GROUPS))if(ids.split(" ").includes(p.id))return k;
  const c=p.category||p.era||"";
  if(/^(弥生|飛鳥|奈良)/.test(c))return "origins";
  if(/^平安/.test(c))return "court";
  if(/^(鎌倉|南北朝|室町)/.test(c))return "medieval";
  if(/^(戦国|琉球|アイヌ史)/.test(c))return "sengoku";
  if(/^江戸/.test(c))return "edo";
  if(/^幕末/.test(c))return "restoration";
  if(/^昭和/.test(c))return "war";
  if(/^(明治|大正|近代|アイヌ)/.test(c))return "modern";
  return null;
 }
 function buildCurriculum(items,lessons,battles,people,previews){
  const catalog=new Map(list(items).map(x=>[x.key,x])),valid=keys=>[...new Set(keys)].filter(k=>catalog.has(k)),lm=new Map(list(lessons).map(l=>[l.id,l]));
  const year=x=>Number(String(x.period||x.life||"").match(/[1-9][0-9]{2,3}(?=年|年代|～|〜|頃|・)/)?.[0]||9999);
  const w1600=["sekigahara","ueda-1600","dewa-1600","otsu-1600","ishigakibaru"],boshin=["toba-fushimi","asahiyama","hatamaki","aizu-war","hakodate-war"];
  const order=x=>w1600.includes(x.id)?1600+w1600.indexOf(x.id)/100:boshin.includes(x.id)?1868+boshin.indexOf(x.id)/100:year(x);
  const used=new Set(),out=[];
  for(const [i,[id,title,ids]] of CURRICULUM.entries()){
   const courses=ids.split(" "),chapters=[];
   for(const cid of courses){const l=lm.get(cid);if(!l)continue;
    const bs=list(battles).filter(x=>x.course===cid).sort((a,b)=>order(a)-order(b));
    const ps=list(people).filter(x=>x.lesson===cid);
    const keys=valid(["course-"+cid,...bs.map(x=>"battle-"+x.id),...ps.map(x=>"person-"+x.id)]);
    if(keys.length)chapters.push({title:l.title,description:l.period,keys});
   }
   const more=valid([...list(people).filter(p=>!lm.has(p.lesson)&&previewChapter(p)===id).map(p=>"person-"+p.id),...Object.values(previews||{}).filter(p=>previewChapter(p)===id).sort((a,b)=>year(a)-year(b)).map(p=>"preview-"+p.id)]);
   if(more.length)chapters.push({title:"人物から掘り下げる",description:"個別原稿（校閲前を含む）",keys:more});
   const relatedBattles=list(battles).filter(x=>courses.includes(x.course));
   const names=new Set([...courses.flatMap(cid=>list(lm.get(cid)?.sites)),...relatedBattles.flatMap(b=>list(b.otherCastles)),...list(people).filter(p=>courses.includes(p.lesson)).flatMap(p=>list(p.sites))].map(normalize));
   const numbered=new Set(relatedBattles.flatMap(b=>list(b.castles)).map(n=>"castle-"+n));
   const castleKeys=valid(list(items).filter(x=>(x.kind==="castle"||x.kind==="zoku"&&x.key.endsWith("-main"))&&(numbered.has(x.key)||names.has(normalize(String(x.name).split("｜")[0])))).map(x=>x.key));
   const keys=valid(chapters.flatMap(c=>c.keys));keys.forEach(k=>used.add(k));
   if(keys.length)out.push({id,title:"第"+(i+1)+"章 "+title,courses,chapters,keys,castleKeys});
  }
  const rest=valid(list(items).filter(x=>["course","battle","person","preview"].includes(x.kind)&&!used.has(x.key)).map(x=>x.key));
  if(rest.length)out.push({id:"other",title:"地域史・補足教材",courses:[],chapters:[{title:"独立教材",keys:rest}],keys:rest,castleKeys:[]});
  return out;
 }

 return {build,cleanLists,move,nextIndex,normalize,cleanQueue,shuffle,stateOf,selectCatalog,buildCurriculum};
});
