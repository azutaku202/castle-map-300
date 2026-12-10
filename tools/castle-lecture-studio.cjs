'use strict';
// CASTLE LECTURE STUDIO: deterministic, source-aware storyboard compiler.
// No network or generated facts. The editorial seed contains reviewed-by-editor candidates;
// source references are inherited, not a claim that every sentence has been reverified.
const fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..'),SEED='tools/castle-lecture-seeds.json';
function extract(app){
 const ls=app.split('\n'),line=k=>{const l=ls.find(x=>x.includes(k));if(!l)throw Error('Missing '+k);return l};
 const lessons=JSON.parse(app.slice(app.lastIndexOf('},[\n')+2,app.lastIndexOf(']);')+1));
 const env=new Function([line('const COURSE_GROUPS='),line('const STUDY_DEPTH='),line('const STORY_SOURCES='),line(' for(const e of '),line(' for(const s of HISTORY_STORIES)'),line('const HISTORY_PEOPLE='),line('HISTORY_PEOPLE.push('),'return {refs:COURSE_REFS,depth:STUDY_DEPTH,stories:HISTORY_STORIES,storyRefs:STORY_SOURCES,people:HISTORY_PEOPLE}'].join('\n'))();
 return {lessons,...env};
}
const chars=s=>Array.from(s).length;
const clean=s=>String(s??'').trim();
const norm=s=>clean(s).normalize('NFKC').replace(/\s/g,'');
const uniq=a=>[...new Set(a)];
function refs(a){const m=new Map();for(const v of a||[]){if(!Array.isArray(v)||!/^https:\/\//.test(v[1]||''))continue;m.set(v[1],v)}return [...m.values()]}
function duration(text){return Math.round(Array.from(text).reduce((t,c)=>t+(/\p{Script=Han}/u.test(c)?.275:/[。！？]/.test(c)?.38:/[、・]/.test(c)?.21:/[0-9]/.test(c)?.25:.17),0)*10)/10}
function compile(seed,env,castles){
 const data=seed.castles,records=new Map(castles.filter(c=>c.group===1).map(c=>[Number(c.num),c])),lessons=new Map(env.lessons.map(x=>[x.id,x])),out={},audit=[];
 if(records.size!==100||Object.keys(data).length!==100||seed.editorial.length!==100)throw Error('100 castle identities required');
 for(const e of seed.editorial){
  const item=data[e.num],c=records.get(e.num),other=data[e.compare],co=records.get(e.compare);if(!item||!c||!other||!co||item.name!==c.name||e.num===e.compare||!Number.isFinite(c.lat)||!Number.isFinite(c.lon))throw Error('Invalid castle '+e.num);
  const scenes=[],seen=new Set(),allRefs=refs([...item.refs,...other.refs]);
  const add=(title,text,sources,visual='photo',extra={})=>{text=clean(text);const ss=refs(sources);if(!text||seen.has(norm(text)))return;if(!ss.length)throw Error('Missing source '+item.name+' '+title);seen.add(norm(text));scenes.push({title,text,sources:ss,sites:[item.name],visual,focus:[item.num],...extra})};
  const src=f=>refs(f.sources?.length?f.sources:item.refs);
  const intro=item.frames[0];add('第1章｜地図から城の謎を解く',intro.text,src(intro),'location');
  // Background is selected individually by the editorial table, not inferred from nearest coordinates.
  const context=(id,title,visual='location',deep=true)=>{
   const L=lessons.get(id);if(!L)throw Error('Missing course '+id);const rr=refs(L.sources.map(i=>env.refs[i]));
   add(title+'｜'+L.title,L.overview+' '+L.change,rr,visual);
   if(deep){const d=env.depth[id]||[];if(d[0])add('背景を深掘り｜'+L.title,d[0],rr,visual)}
   return L;
  };
  const L=context(e.era,'第2章｜成立した時代');
  const dated=uniq(item.years||[]).filter(y=>Number.isInteger(y)&&y>=1467&&y<=1615).sort((a,b)=>a-b),extraYears=new Set();
  for(const f of item.frames.slice(1).filter(f=>/^城の歴史|^年表/.test(f.title))){
   const date=f.title.startsWith('年表｜')?f.title.slice(3):null;
   const y=Number((date||f.text).match(/(?:^|[^0-9])((?:14[6-9]|15[0-9]|16[01])[0-9])年/)?.[1]);
   const power=Number.isInteger(y)&&y>=1467&&y<=1615&&!dated.includes(y)&&extraYears.size<2&&!extraYears.has(y);
   if(power)extraYears.add(y);
   add(f.title,f.text,src(f),power?'power':date?'timeline':'photo',{date,...(power?{year:y}:{})});
  }
  // Map snapshots in chronological order; preserve the exact already-authored narration.
  for(const y of dated){const f=item.frames.find(f=>f.year===y);if(f)add(f.title,f.text,src(f),'power',{year:y})}
  add('第3章｜関係する城を地図で比較',item.name+'と'+other.name+'の位置を確認します。'+e.analysis,allRefs,'compare',{focus:[item.num,other.num],sites:[item.name,other.name]});
  const related=other.frames.filter(f=>/^城の歴史/.test(f.title)).sort((a,b)=>chars(b.text)-chars(a.text))[0];
  if(related)add('比較対象｜'+other.name+'の歴史',other.name+'についての個別資料です。'+related.text,src(related),'compare',{focus:[item.num,other.num],sites:[other.name]});
  const primary=norm(item.name);
  const people=env.people.filter(p=>(p.sites||[]).some(n=>norm(n)===primary)||(c.owners||'').includes(p.name));
  for(const p of people.slice(0,2)){
   const chapter=p.chapters.find(t=>t[2].includes(item.name))||p.chapters.find(t=>t[2].includes(c.place||'___'));
   if(chapter)add('人物資料｜'+p.name,p.name+'。'+chapter[0]+'、'+chapter[2],[p.source],'photo');
  }
  for(const s of env.stories.filter(s=>norm(s.site)===primary)){
   const rr=refs((s.refs||[]).map(i=>env.storyRefs[i]));if(rr.length)add('史実・逸話｜'+s.title,s.body+' 資料の性質：'+s.evidence,rr,'photo')
  }
  const S=context(e.context,'第4章｜その後と社会への影響','location');
  // Use relevant term explanations and scholarly distinctions rather than fabricated episodes.
  for(const Q of [L,S]){const rr=refs(Q.sources.map(i=>env.refs[i]));const relevant=Q.terms.filter(t=>t[0]&&t[1]);if(relevant.length)add('用語を整理｜'+Q.title,relevant.map(t=>t[0]+'。'+t[1]).join(' '),rr,'timeline')}
  for(const f of item.frames.slice(1).filter(f=>/^現地で|^遺構|^文化財/.test(f.title)))add(f.title,f.text,src(f),'photo');
  // Preserve all seed chapters, including unusual titles. Exact duplicates are only removed once.
  for(const f of item.frames.slice(1).filter(f=>!/^復習/.test(f.title)))add(f.title,f.text,src(f),f.year?'power':'photo',f.year?{year:f.year}:{});
  let n=scenes.reduce((s,f)=>s+chars(f.text),0);
  for(const Q of [L,S]){
   if(n>=1200)break;const d=env.depth[Q.id]?.[1],rr=refs(Q.sources.map(i=>env.refs[i]));if(d){add('上級｜史料を比較する',d,rr,'timeline');n=scenes.reduce((s,f)=>s+chars(f.text),0)}
  }
  const review=item.frames.find(f=>/^復習/.test(f.title));if(review)add('第5章｜復習・現地で確かめる問い',review.text,src(review),'location');
  const estimate=Math.round(scenes.reduce((s,f)=>s+duration(f.text)+.7,0)),characterCount=scenes.reduce((s,f)=>s+chars(f.text),0);
  if(scenes.length<9||characterCount<800||!scenes.some(f=>f.visual==='compare')||!scenes.every(f=>f.sources.length))throw Error('Quality gate '+item.name+' '+characterCount);
  out[e.num]={...item,years:uniq([...dated,...extraYears]).sort((a,b)=>a-b),frames:scenes,related:[e.compare],targetSeconds:300,estimatedSeconds:estimate,characterCount,refs:refs(scenes.flatMap(f=>f.sources))};
  audit.push({num:e.num,name:item.name,scenes:scenes.length,characters:characterCount,estimatedSeconds:estimate,sourceCount:out[e.num].refs.length,mapScenes:scenes.filter(f=>['location','compare','power'].includes(f.visual)).length,needsDurationReview:estimate<240||estimate>360});
 }
 if(Object.keys(out).length!==100)throw Error('Incomplete compiled inventory');
 return {dataset:out,audit};
}

 // Authored six-chapter scripts override compiled drafts without losing a character.
 // Cards are conceptual labels from each authored visual plan, not measured castle plans.
 const VISUAL_LABELS={
  14:{history:["馬場氏","江戸氏","佐竹氏","水戸徳川家"],structure:["下の丸","本丸","二の丸","三の丸","土塁・堀切"],present:["現存｜土塁・堀","復元｜大手門（2020年）","復元｜二の丸角櫓（2021年）"],years:[1590,1602,1609]},
  19:{history:["扇谷上杉氏","後北条氏","徳川政権下の城主"],structure:["曲輪・堀","富士見櫓","門・城下町","本丸御殿"],present:["現存｜本丸御殿","移築復原｜家老詰所","遺構｜富士見櫓跡・中の門堀"],years:[],related:[21]},
  31:{history:["溝口秀勝","溝口宣直","溝口重雄","溝口直候"],structure:["本丸","二の丸","三の丸","本丸表門・鉄砲櫓","辰巳櫓・三階櫓"],present:["現存｜本丸表門・旧二の丸隅櫓","復元｜辰巳櫓・三階櫓"],years:[1598]},
  66:{history:["吉見氏","坂崎直盛（1601年）","亀井政矩（1617年）"],structure:["本城","織部丸","大手道・石垣","山麓の藩庁"],present:["遺構｜山上の石垣","山麓｜馬場先櫓・物見櫓","城下町"],years:[1601]},
  67:{history:["森家4代","松平家9代"],structure:["本丸","二の丸","三の丸","門・櫓・天守跡"],present:["遺構｜石垣・天守跡","復元｜備中櫓（2005年）"],years:[1604]},
  80:{history:["河野通信・通有（前史）","河野通盛","後期河野氏"],structure:["外堀","内堀","本壇・杉の壇・中壇","土塁・居住区"],present:["遺構｜堀・土塁・地形","展示｜発掘遺物・土塁断面","復元｜武家屋敷"],years:[1585]},
  91:{history:["松倉氏","高力氏","松平氏","戸田氏","松平氏（再入封）"],structure:["本丸","二の丸","三の丸","内堀・外郭・帯曲輪","五層天守"],present:["遺構｜堀・石垣","再建｜西櫓（1960年）","再建｜天守（1964年）"],years:[],relatedNames:["原城"]},
  95:{history:["志賀氏","中川秀成","中川氏"],structure:["東の郭","本丸","二の丸","三の丸","西の丸・大手門"],present:["遺構｜大手門跡・高石垣","遺構｜曲輪・御殿跡"],years:[1593,1594,1596]}
 };
 function applyAuthored(result,source){
  if(!source)return result;
  if(source.schema!==1||!Array.isArray(source.lessons))throw Error('Invalid authored script schema');
  const seen=new Set();
  for(const lesson of source.lessons){
   const num=Number(lesson.number),old=result.dataset[num];
   if(!old||lesson.key!=='castle-'+num||seen.has(num)||!Array.isArray(lesson.scenes)||!lesson.scenes.length)throw Error('Invalid authored script '+num);
   seen.add(num);let end=0;
   const v=VISUAL_LABELS[num]||{},years=new Set();
   const frames=lesson.scenes.map((s,i)=>{
    if(s.startSeconds!==end||!Number.isFinite(s.endSeconds)||s.endSeconds<=s.startSeconds||typeof s.narration!=='string'||!s.narration.trim()||typeof s.title!=='string'||!Array.isArray(s.sources)||!s.sources.length||s.sources.some(u=>typeof u!=='string'||!/^https:\/\//.test(u)))throw Error('Invalid authored scene '+num+':'+i);
    end=s.endSeconds;
    const title=s.title;
    const history=/歴代|城主/.test(title),structure=/構造|縄張り/.test(title),present=/現在|現存/.test(title);
    const chapter=history?'history':structure?'structure':present?'present':null;
    const labels=chapter&&v[chapter]||[];
    const mapEvents=(history||/築城/.test(title))?(v.years||[]).filter(y=>s.narration.includes(String(y)+'年')):[];
    for(const y of mapEvents)years.add(y);
    return {title,text:s.narration,sites:[old.name],sources:s.sources.map(u=>['この場面の参照資料',u]),visual:present?'photo':structure||history?'study':'location',focus:[num,...(i===0||i===1?v.related||[]:[])],relatedNames:i===0||i===1||i===lesson.scenes.length-1?v.relatedNames||[]:[],visualPlan:s.visualPlan||'',plannedStart:s.startSeconds,plannedEnd:s.endSeconds,mapEvents,studyCard:labels.length?{type:chapter,labels}:null};
   });
   if(end!==lesson.targetSeconds)throw Error('Authored timeline mismatch '+num);
   const characterCount=frames.reduce((a,f)=>a+chars(f.text),0);
   const estimatedSeconds=Math.round(frames.reduce((a,f)=>a+duration(f.text)+.7,0));
   const refsAll=refs(frames.flatMap(f=>f.sources).concat((lesson.sourceUrls||[]).map(u=>['参考資料',u])));
   const roster=lesson.roster||null;
   result.dataset[num]={...old,frames,refs:refsAll,years:[...years].sort((a,b)=>a-b),targetSeconds:lesson.targetSeconds,estimatedSeconds,characterCount,authored:true,editorialStatus:lesson.status||'source-informed-draft',roster,readingDictionary:lesson.readingDictionary||{},productionTitle:lesson.title};
   const a=result.audit.find(x=>x.num===num);Object.assign(a,{scenes:frames.length,characters:characterCount,estimatedSeconds,sourceCount:refsAll.length,mapScenes:frames.filter(f=>f.visual==='location'||f.mapEvents.length).length,needsDurationReview:estimatedSeconds<240||estimatedSeconds>360,authored:true});
  }
  return result;
 }

function readInputs(app){const w={};new Function('window',fs.readFileSync(path.join(ROOT,'data.js'),'utf8'))(w);const p=path.join(ROOT,'lecture-support','expanded-scripts.json');return applyAuthored(compile(JSON.parse(fs.readFileSync(path.join(ROOT,SEED),'utf8')),extract(app),w.CASTLES),fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):null)}
function run(mode='--audit',num){
 const p=path.join(ROOT,'app.js'),app=fs.readFileSync(p,'utf8'),r=readInputs(app),match=/^ const CASTLE_100_LECTURES=.*;$/m,rendered=' const CASTLE_100_LECTURES='+JSON.stringify(r.dataset)+';';
 if(!match.test(app))throw Error('Missing output anchor');
 if(mode==='--apply'){const next=app.replace(match,()=>rendered);new Function(next);fs.writeFileSync(p,next);console.log('Generated 100 storyboards. Regenerate release integrity manifest before publishing.')}
 else if(mode==='--check'){if(app.match(match)[0]!==rendered)throw Error('Generated storyboards are stale')}
 else if(mode==='--storyboard'){const x=r.dataset[Number(num)];if(!x)throw Error('Unknown castle number');console.log(JSON.stringify(x,null,2));return}
 else if(mode!=='--audit')throw Error('Use --audit, --check, --apply or --storyboard NUMBER');
 console.log(JSON.stringify({targetSeconds:300,castles:r.audit.length,scenes:r.audit.reduce((s,x)=>s+x.scenes,0),durationReview:r.audit.filter(x=>x.needsDurationReview).length,minCharacters:Math.min(...r.audit.map(x=>x.characters)),maxCharacters:Math.max(...r.audit.map(x=>x.characters)),averageCharacters:Math.round(r.audit.reduce((s,x)=>s+x.characters,0)/100),minEstimatedSeconds:Math.min(...r.audit.map(x=>x.estimatedSeconds)),maxEstimatedSeconds:Math.max(...r.audit.map(x=>x.estimatedSeconds)),details:r.audit},null,2));
}
if(require.main===module)run(process.argv[2],process.argv[3]);
module.exports={compile,extract,duration,readInputs,applyAuthored};
