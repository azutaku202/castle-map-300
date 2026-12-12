'use strict';
(function manager(require,module,__dirname){
"use strict";
const DATA=["data.js","premium-data.js","castle-directory-data.js","historic-spots.js","museum-data.js","guide-data.js","research.js","accuracy-data.js","people.js"];
const GROUPS={"基本300城":"castle","追加城郭":"castle","城郭台帳":"castle","合戦台帳":"battle","史跡・文化財":"historic","資料館":"museum","人物・家・勢力":"person"};
const FILES=["related-videos.js","related-videos-report.json","related-videos-assignments.json","related-videos-review-queue.json","related-videos-regression.cjs","version.json","sw.js","app.js","index.html"];
const roles=["築城者","城主","改修","攻城側","防衛側","合戦参加","幕政","居城","展示対象","構成文化財","関係施設"];
const check=(x,m)=>{if(!x)throw Error(m)};
const norm=x=>String(x??"").normalize("NFKC").replace(/[\s・]/g,"").replace(/[ヶケ]/g,"ケ");
const name=x=>norm(x).replace(/(?:城跡|城址|城趾)$/,"城");
const idOK=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{11}$/.test(x);
const str=(x,min=1,max=2000)=>typeof x==="string"&&x.trim().length>=min&&x.length<=max;
const https=x=>str(x)&&/^https:\/\/(?:[a-z0-9-]+\.)+[a-z0-9-]+(?::\d+)?(?:[/?#][^\s<>"\\]*)?$/i.test(x);
const years=x=>Array.isArray(x)&&x.length===2&&x.every(n=>Number.isInteger(n)&&n>=-10000&&n<=2100)&&x[0]<=x[1];
const covers=(a,b)=>years(a)&&years(b)&&a[0]<=b[0]&&a[1]>=b[1];
const seg=(a,b)=>Number.isInteger(a)&&a>=0&&a<=86400&&(b==null||Number.isInteger(b)&&b>a&&b<=86400);
const partial=x=>/前編|後編|前半|後半|挙兵まで|幼少期|幼い頃|若き日|晩年|前夜/.test(x||"");
const json=x=>JSON.stringify(x,null,2)+"\n",key=(g,id)=>g+"|"+String(id);
function registry(s){const p=s.match(/const PROVIDERS=(\{.*?\});/s),v=s.match(/const VIDEOS=(\[.*?\]);/s);check(p&&v,"動画台帳の形式が異なる");return{providers:JSON.parse(p[1]),videos:JSON.parse(v[1])};}
function tighten(s){
 if(s.includes("/* CREATOR_RELEVANCE_V3 */")||s.includes("/* CREATOR_RELEVANCE_V2 */"))return s;
 const rep=(a,b)=>{check(s.includes(a),"対応していない選別処理: "+a.slice(0,70));s=s.replace(a,()=>b)};
 rep('if(kind==="castle")try{for(const n of window.CASTLE_PEOPLE?.names?.(x)||[])pushPerson(n,"城主・関係勢力")}catch{}','/* CREATOR_RELEVANCE_V2 */');
 const a=s.indexOf("function personMatch("),b=s.indexOf("function eventName(",a);check(a>=0&&b>a,"人物照合処理");
 s=s.slice(0,a)+`function partialBiography(v){return /前編|後編|前半|後半|挙兵まで|幼少期|幼い頃|若き日|晩年|前夜/.test(v.title);}
function personMatch(v,a,kind){
 if(kind==="person"){for(const n of v.people)if(a.named.has(norm(n)))return {role:"本人・関係人物",name:n};return null;}
 if(!v.bio||partialBiography(v)||!/生涯|一生|誕生から最期/.test(v.title))return null;
 for(const n of v.people){const role=a.named.get(norm(n));if(role==="城主・関係勢力"||role==="築城者")return {role:"人物の生涯（補足）・"+role,name:n,evidence:"台帳の城主・築城者に一致。動画で城を直接扱うかは未確認。"};}
 return null;
}
`+s.slice(b);
 rep('  for(const [label,body,source] of a.sourceTexts)if(norm(body).includes(n)){const s=body.split(/[。！？\\n]/).find(x=>norm(x).includes(n))||body;return {name:event,field:label,source:source||"",evidence:s.slice(0,180)};}','  // Mere mention of an event is not participation evidence.');
 rep('const t=(v.targets||[]).find(t=>t.kind==="person"?kind==="person"&&norm(t.name)===norm(c.name):kind!=="person"&&!!t.area&&norm(t.area)===norm(c.area)&&ns(t.name)===ns(c.name));','const t=(v.targets||[]).find(t=>{if(t.recordId!=null&&(String(c.id??c.name)!==String(t.recordId)||t.kind!==kind))return false;return t.kind==="person"?kind==="person"&&norm(t.name)===norm(c.name):kind!=="person"&&(!t.kind||t.kind===kind)&&!!t.area&&norm(t.area)===norm(c.area)&&ns(t.name)===ns(c.name);});');
 rep('if(t){out.push({...v,level:kind==="person"?"person":(["person","event"].includes(t.level)?t.level:"site"),relation:t.relation,matched:t.matched||t.name,','if(t){if(kind!=="person"&&(t.level==="person"||v.bio&&partialBiography(v))&&!t.scopeVerified)continue;out.push({...v,level:kind==="person"?"person":(["person","event"].includes(t.level)?t.level:"site"),relation:t.relation,matched:t.matched||t.name,reviewed:!!t.scopeVerified,priority:kind==="person"?0:t.level==="person"?3:t.level==="event"?1:/構成文化財・施設|同一文化財台帳|補足/.test(t.relation)?2:0,');
 rep('if(v.targetsOnly||a.eu)continue;','if(v.targetsOnly||a.eu||kind!=="person"&&v.bio&&partialBiography(v))continue;');
 rep('if(site)out.push({...v,level:"site",relation:"地点・関連施設： "+site,matched:site});','if(site){const direct=ns(v.title).includes(ns(c.name))&&ns(site)===ns(c.name),ev=!direct&&!v.bio&&v.topics?.length;out.push({...v,level:ev?"event":v.bio&&!direct?"person":"site",priority:direct?0:ev?1:v.bio?3:2,relation:direct?"個別解説（旧候補）： "+site:ev?"関連合戦（旧候補）： "+v.topics[0]:v.bio?"人物解説（補足）： "+v.people.join("・"):"関連地点・施設（補足）： "+site,matched:site});}');
 rep('else if(event)out.push({...v,level:"event",relation:','else if(event)out.push({...v,level:"event",priority:1,relation:');
 rep('else if(person)out.push({...v,level:"person",relation:','else if(person)out.push({...v,level:"person",priority:kind==="person"?0:3,relation:');
 rep('out.sort((x,y)=>weight[x.level]-weight[y.level]||','out.sort((x,y)=>(x.priority??weight[x.level])-(y.priority??weight[y.level])||Number(!!y.reviewed)-Number(!!x.reviewed)||');
 rep('matched:x.matched,relation:x.relation,...(x.chapter?','matched:x.matched,relation:x.relation,reviewed:!!x.reviewed,priority:x.priority??0,...(x.chapter?');
 rep(' section.append(list);\n const other=',' const cards=[...list.children];list.replaceChildren();for(let i=0;i<rows.length;i++)if((rows[i].priority??0)<2)list.append(cards[i]);if(list.children.length)section.append(list);else section.append(el("p","城・史跡を直接扱う動画は未確認です。","detail-note"));const supplements=rows.filter(v=>(v.priority??0)>=2);if(supplements.length){const extra=el("details",null,"related-youtube-more");extra.append(el("summary","人物・関連施設などの補足動画（"+supplements.length+"本）"));const extraList=el("div",null,"related-youtube-list");for(let i=0;i<rows.length;i++)if((rows[i].priority??0)>=2)extraList.append(cards[i]);extra.append(extraList);section.append(extra);}\n const other=');
 return s;
}
function load(read,evaluate,src){
 const w={};for(const n of DATA.slice(0,-1))evaluate(read(n),w);
 w.CASTLE_GUIDE={history(c){const g=w.CASTLE_GUIDE_ADDITIONS?.[c.id]||{},d=w.CASTLE_RESEARCH?.[c.id]||{};return{owners:g.owners||c.owners,catalog:d.catalog,addition:g,items:[{body:g.history,source:g.historySource,confirmed:!!g.historySource},{body:d.history,source:d.historySource,confirmed:!!d.historySource}].filter(x=>x.body)}}};
 evaluate(read("people.js"),w);evaluate(src,w);return w.CASTLE_RELATED_VIDEOS;
}
const catalog=gs=>new Map(gs.flatMap(g=>g.matches.map(m=>[key(g.name,m.id),{...m,group:g.name,kind:GROUPS[g.name]}])));
function queue(gs){
 const tasks=new Map(),order=["基本300城","追加城郭","合戦台帳","城郭台帳","資料館","史跡・文化財","人物・家・勢力"];
 for(const gname of order){const g=gs.find(x=>x.name===gname);if(!g)continue;for(const x of g.matches){
  if(x.videos.some(v=>v.reviewed&&v.priority===0&&!v.chapter))continue;
  const k=(gname==="人物・家・勢力"?"person":"site")+"|"+name(x.name)+"|"+norm(x.area);
  const t=tasks.get(k)||{name:x.name,area:x.area,priority:order.indexOf(gname)+1,status:x.videos.length?"再審査":"未登録",query:[x.name,x.area,"歴史 解説"].filter(Boolean).join(" "),rows:[],existing:[]};
  t.rows.push({group:gname,recordId:String(x.id),name:x.name,area:x.area});for(const v of x.videos)if(!t.existing.some(z=>z.id===v.id))t.existing.push(v);
  tasks.set(k,t);
 }}
 const items=[...tasks.values()].sort((a,b)=>a.priority-b.priority||Number(a.status!=="未登録")-Number(b.status!=="未登録")||a.name.localeCompare(b.name,"ja"));
 return {schema:1,language:"ja",note:"旧候補を含む再審査。検索結果は登録扱いにしない。",totalRows:items.reduce((n,t)=>n+t.rows.length,0),uniqueTasks:items.length,tasks:items};
}
function validate(src,gs,batch){
 const {providers,videos}=registry(src),cat=catalog(gs),byId=new Map(videos.map(v=>[v.id,v])),errors=[],pending=[],accepted=[],duplicates=[],seen=new Set();
 check(batch?.schema===2&&Array.isArray(batch.items)&&batch.items.length<=10000,"schema:2、items 配列が必要");
 if(src.includes("const ALLOWED_PROVIDER_IDS=")&&Object.keys(batch.providers||{}).length)throw Error("未承認の公開元は追加できません。許可リストは利用者が明示承認した場合のみ更新します。");
 for(const [k,p] of Object.entries(batch.providers||{})){check(/^[a-z][a-z0-9_-]{1,40}$/.test(k)&&!Object.hasOwn(providers,k)&&str(p?.name,2,100)&&str(p?.type,2,100)&&Number.isInteger(p.rank)&&p.rank>=0&&p.rank<=5,"公開元定義不正: "+k);providers[k]={name:p.name,type:p.type,rank:p.rank};}
 for(let i=0;i<batch.items.length;i++){
  const x=batch.items[i],fail=reason=>errors.push({row:i+1,id:x?.videoId||"",reason});
  if(x?.decision!=="approve"){pending.push({row:i+1,id:x?.videoId||"",reason:"明示承認なし"});continue;}
  if(!idOK(x.videoId)||!Object.hasOwn(providers,x.provider)||!str(x.title,3,250)||!https(x.source)||!str(x.videoEvidence,8)||!["ja-published","ja-audio","ja-subtitles"].includes(x.language)||!str(x.languageEvidence,4)||!["description","chapter","playback","api-metadata"].includes(x.reviewBasis)){fail("動画ID・公開元・日本語・内容の根拠不足");continue;}
  if((x.reviewBasis==="playback"&&x.playbackVerified!==true)||(["ja-audio","ja-subtitles"].includes(x.language)&&x.reviewBasis!=="playback")){fail("音声・字幕の実再生確認が必要");continue;}
  if(x.reviewBasis==="api-metadata"&&!(x.apiVerified===true&&x.embeddable===true&&x.jpAvailable===true&&Number.isFinite(Date.parse(x.checkedAt))&&Math.abs(Date.now()-Date.parse(x.checkedAt))<=86400000)){fail("24時間以内のAPI公開・埋込・国内視聴条件が必要");continue;}
  const c=cat.get(key(x.group,x.recordId));
  if(!c?.kind||name(x.name)!==name(c.name)||norm(x.area)!==norm(c.area)){fail("地点ID・名称・地域が一致しない");continue;}
  const pair=x.videoId+"|"+c.kind+"|"+c.id;if(seen.has(pair)){fail("バッチ内の重複");continue;}seen.add(pair);
  if(!["site","event","person","supplement"].includes(x.relation)||!str(x.reason,8)||!https(x.historySource)||!str(x.historyEvidence,8)){fail("歴史的関連性・出典が不足");continue;}
  if(c.kind==="person"&&x.relation!=="person"){fail("人物ページは人物解説のみ");continue;}
  const evidence=norm(x.title+" "+x.videoEvidence);
  if((x.relation==="site"||c.kind==="person")&&!evidence.includes(name(c.name))&&!evidence.includes(norm(c.name))){fail("対象が動画の主題である根拠不足");continue;}
  if(x.relation==="site"&&c.kind!=="person"&&partial(x.title)){fail("前後編の人物伝を城専用動画として登録しない");continue;}
  if(c.kind!=="person"&&x.relation!=="site"){
   if(!str(x.subject,2,100)||!roles.includes(x.role)||!covers(x.videoPeriod,x.sitePeriod)||!evidence.includes(norm(x.subject))||!norm(x.historyEvidence).includes(norm(x.subject))){fail("人物・事件の役割、動画の対象期間、城との関係期間が不一致");continue;}
  }
  if(x.relation==="site"&&x.sitePeriod!=null&&!covers(x.videoPeriod,x.sitePeriod)){fail("動画と城の時期が一致しない");continue;}
  if((x.start!=null||x.end!=null)&&!seg(x.start,x.end)){fail("章の再生区間が不正");continue;}
  if((x.reviewBasis==="chapter"||c.kind!=="person"&&partial(x.title)&&x.relation==="person")&&(!seg(x.start,x.end)||!str(x.chapterTitle,2,250))){fail("該当章の見出し・開始時刻が必要");continue;}
  let v=byId.get(x.videoId);if(v&&(v.provider!==x.provider||v.title!==x.title)){fail("既存動画の公開元またはタイトルと不一致");continue;}
  const target={name:c.name,area:c.area,kind:c.kind,recordId:String(c.id),level:x.relation==="supplement"?"person":x.relation,relation:({site:"個別解説",event:"合戦・事件",person:"人物解説",supplement:"補足"}[x.relation])+"： "+x.reason,matched:x.subject||c.name,scopeVerified:true,historyEvidence:{source:x.historySource,evidence:x.historyEvidence},review:{basis:x.reviewBasis,videoEvidence:x.videoEvidence,language:x.language,languageEvidence:x.languageEvidence,role:x.role||null,sitePeriod:x.sitePeriod||null,videoPeriod:x.videoPeriod||null,chapterTitle:x.chapterTitle||null},...(x.start!=null?{start:x.start,end:x.end??null}:{})};
  const old=v?.targets?.find(t=>t.scopeVerified&&t.kind===c.kind&&String(t.recordId)===String(c.id));
  if(old){if(JSON.stringify(old)===JSON.stringify(target))duplicates.push({row:i+1,id:x.videoId,target:pair});else fail("審査済み登録と競合");continue;}
  if(!v){v={id:x.videoId,title:x.title,provider:x.provider,source:x.source,evidence:"creator-reviewed-metadata",sites:[],people:[],topics:[],eras:[],duration:null,bio:!!x.bio,language:x.language,targetsOnly:true,targets:[]};videos.push(v);byId.set(v.id,v);}
  v.targets=[target,...(v.targets||[])];accepted.push({row:i+1,id:x.videoId,target:pair});
 }
 if(errors.length)return{ok:false,errors,pending,accepted:[],duplicates,source:src};
 return{ok:true,errors,pending,accepted,duplicates,source:src.replace(/const PROVIDERS=\{.*?\};/s,()=> "const PROVIDERS="+JSON.stringify(providers)+";").replace(/const VIDEOS=\[.*?\];/s,()=> "const VIDEOS="+JSON.stringify(videos)+";")};
}
function validateApiEvidence(batch,source){
 const errors=[],rows=batch?.items||[],cache=new Map();
 for(const x of source?.results||[])for(const t of x.task?.rows||[])for(const m of x.candidates||[])cache.set(m.id+"|"+t.group+"|"+String(t.recordId),m);
 for(let i=0;i<rows.length;i++){const x=rows[i];if(x?.decision!=="approve"||x.reviewBasis!=="api-metadata")continue;const m=cache.get(x.videoId+"|"+x.group+"|"+String(x.recordId));
  if(!m||!m.public||!m.embeddable||!m.jpAvailable||m.title!==x.title||m.checkedAt!==x.checkedAt||!Number.isFinite(Date.parse(m.checkedAt))||Math.abs(Date.now()-Date.parse(m.checkedAt))>86400000||m.channelId!==x.apiChannelId||m.channel!==x.apiChannelName){errors.push({row:i+1,id:x.videoId,reason:"保存したAPI候補と動画ID・地点・チャンネル・取得日時が一致しません。検索またはinventoryを再実行してください。"});}
 }
 return errors;
}
function summarize(api,prior){
 const groups=api.audit(true),counts=groups.map(({matches,...g})=>g),rows=groups.flatMap(g=>g.matches),total=rows.length,matched=rows.filter(r=>r.videos.length).length,assignments=rows.reduce((n,r)=>n+r.videos.length,0),chapterOnlyRows=rows.filter(r=>r.videos.length&&r.videos.every(v=>v.chapter)).length;
 const report={...prior,videoCount:api.records().length,counts,total,matched,assignments,chapterOnlyRows,fullCandidateRows:matched-chapterOnlyRows,reviewedRows:rows.filter(r=>r.videos.some(v=>v.reviewed)).length,reviewedDirectRows:rows.filter(r=>r.videos.some(v=>v.reviewed&&v.priority===0&&!v.chapter)).length,reviewedAssignments:rows.reduce((n,r)=>n+r.videos.filter(v=>v.reviewed).length,0),selectionPolicy:"新規承認と旧候補を別集計。地点ID・地域・主題・役割・時期を照合。本文への単なる人名・事件名の登場は不採用。",limitations:"公開メタデータと入力根拠の機械検査であり、動画全編の内容・実再生を保証しない。旧候補は再審査対象。"};
 return{report,groups,queue:queue(groups)};
}
function chapters(s){const out=[];for(const l of String(s||"").split(/\r?\n/)){const m=l.match(/^\s*(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\s*[-–—：]?\s+(.{2,160})$/);if(!m)continue;const start=(+m[1]||0)*3600+Number(m[2])*60+Number(m[3]);if(+m[2]>=60||+m[3]>=60||start>86400||out.length&&start<=out.at(-1).start)continue;out.push({start,title:m[4].trim()});}return out.map((x,i)=>({...x,end:out[i+1]?.start??null}));}
function metadata(v){const s=v?.snippet||{},d=v?.contentDetails||{},st=v?.status||{},r=d.regionRestriction||{};const jp=(!Array.isArray(r.allowed)||r.allowed.includes("JP"))&&(!Array.isArray(r.blocked)||!r.blocked.includes("JP"));const ja=/^ja(?:-|$)/i.test(s.defaultAudioLanguage||"")||/^ja(?:-|$)/i.test(s.defaultLanguage||"")||/[\u3040-\u30ff]/.test(s.title||"");return{id:v.id,title:s.title||"",channel:s.channelTitle||"",channelId:s.channelId||"",public:st.privacyStatus==="public",embeddable:st.embeddable===true,jpAvailable:jp,languageHint:ja?"日本語候補":"言語未確認",audioLanguage:s.defaultAudioLanguage||"",description:String(s.description||"").slice(0,5000),chapters:chapters(s.description),checkedAt:new Date().toISOString()};}
function rank(m,t,channels=[]){const why=[];let score=0;if(!m.public||!m.embeddable||!m.jpAvailable)return{score:-1,why:["公開・埋込・国内視聴条件外"]};if(m.languageHint==="日本語候補"){score+=25;why.push("日本語メタデータ候補");}const n=name(t.name);if(n&&name(m.title).includes(n)){score+=45;why.push("タイトルに地点名");}if(t.area&&norm(m.title+" "+m.description).includes(norm(t.area))){score+=15;why.push("地域名一致");}const ch=m.chapters.filter(x=>n&&name(x.title).includes(n));if(ch.length){score+=35;why.push("地点名を含む公開章");}if(n&&(name(m.title).includes(n)||ch.length)&&/城攻め|攻城|水攻め|兵糧攻め|籠城|落城|開城|攻防|攻略|征伐|合戦|戦争|の戦い/.test([m.title,...ch.map(x=>x.title)].join(" "))){score+=35;why.push("地点に結び付く城攻め・合戦候補");}if(channels.includes(m.channelId)){score+=20;why.push("指定チャンネル");}if(partial(m.title)){score-=20;why.push("前後編・時期照合が必要");}if(!n||!name(m.title).includes(n)&&!ch.length){score-=25;why.push("城固有の主題は未確認");}return{score:Math.max(0,score),why};}
// Index task names once and reverse-match channel metadata. A hit is NOT approval.
function matchInventory(q,items,channels=[],maxPerTask=12){
 const grams=new Map(),byTask=new Map(),names=q.tasks.map(t=>name(t.name));
 for(let i=0;i<names.length;i++){const n=names[i];if(n.length<2)continue;const k=n.slice(0,2);if(!grams.has(k))grams.set(k,[]);grams.get(k).push(i);}
 for(const m of items){
  if(!idOK(m.id)||!m.public||!m.embeddable||!m.jpAvailable)continue;
  const texts=[name(m.title),...m.chapters.map(x=>name(x.title))],hits=new Set();
  for(const t of texts)for(let j=0;j<t.length-1;j++)for(const i of grams.get(t.slice(j,j+2))||[])if(t.includes(names[i]))hits.add(i);
  for(const i of hits){const task=q.tasks[i],v={...m,...rank(m,task,channels)};if(v.score<0)continue;const list=byTask.get(i)||[];if(list.some(x=>x.id===m.id))continue;list.push(v);list.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));if(list.length>maxPerTask)list.length=maxPerTask;byTask.set(i,list);}
 }
 return [...byTask.entries()].sort((a,b)=>a[0]-b[0]).map(([i,candidates])=>({task:q.tasks[i],candidates}));
}
function regression(s,count){s=s.replace(/assert\.equal\(a\.records\(\)\.length,\d+\);/,"assert.equal(a.records().length,"+count+");").replace(',[{"name":"架空の城","area":"岐阜県","history":"織田信長が攻めたと伝わる。"},"castle","R61cuTNZcbM"]',"");if(!s.includes("CREATOR_RELEVANCE_TEST"))s+=`\n// CREATOR_RELEVANCE_TEST\nassert(!a.resolve({name:"架空の城",area:"岐阜県",history:"織田信長が攻めたと伝わる。"}).some(v=>v.id==="R61cuTNZcbM"));\nassert(!a.resolve({name:"江戸城",area:"東京都"}).some(v=>v.id==="Hk-hORWL3F4"));\nassert(!a.resolve({name:"駿府城",area:"静岡県"}).some(v=>v.id==="Hk-hORWL3F4"));\nassert(a.resolve({name:"徳川家康"},"person").some(v=>v.id==="Hk-hORWL3F4"));\n`;return s;}
function build(read,evaluate,hash,bytes,batch,next){
 const src=read("related-videos.js"),old=load(read,evaluate,src).audit(true),r=validate(tighten(src),old,batch);if(!r.ok)return{...r,changes:{}};
 const info=summarize(load(read,evaluate,r.source),JSON.parse(read("related-videos-report.json"))),m=JSON.parse(read("version.json")),previous=m.version;const ver=s=>/^\d+\.\d+\.\d+$/.test(s)&&s.split(".").map(Number),a=ver(previous),b=ver(next);check(a&&b&&a[0]===b[0]&&a[1]===b[1]&&b[2]>a[2],"次のパッチ版を --version で指定");
 const rep=(s,x,y)=>{check(s.includes(x),"バージョン不一致");return s.replace(x,y)};
 const app=rep(read("app.js"),"const VERSION='"+previous+"';","const VERSION='"+next+"';"),html=rep(read("index.html"),'name="castle-version" content="'+previous+'"','name="castle-version" content="'+next+'"');
 m.version=next;for(const [n,s] of [["app.js",app],["index.html",html],["related-videos.js",r.source]])m.assets[n]={bytes:bytes(s),sha256:hash(s)};
 const version=json(m),sw=rep(read("sw.js"),"const VERSION='"+previous+"';","const VERSION='"+next+"';").replace(/const MANIFEST_SHA='[a-f0-9]{64}';/,"const MANIFEST_SHA='"+hash(version)+"';");check(sw.includes(hash(version)),"ハッシュ更新失敗");
 const changes={"related-videos.js":r.source,"related-videos-report.json":json(info.report),"related-videos-assignments.json":JSON.stringify({summary:info.report,groups:info.groups})+"\n","related-videos-review-queue.json":JSON.stringify(info.queue)+"\n","related-videos-regression.cjs":regression(read("related-videos-regression.cjs"),info.report.videoCount),"version.json":version,"sw.js":sw,"app.js":app,"index.html":html};
 const removed=[],now=catalog(info.groups);for(const [k,o] of catalog(old))for(const v of o.videos)if(!now.get(k)?.videos.some(z=>z.id===v.id))removed.push({name:o.name,area:o.area,group:o.group,id:o.id,videoId:v.id,reason:v.relation});
 return{...r,changes,report:info.report,removed};
}
function selftest(){
 const src='const PROVIDERS={"p":{"name":"公式","type":"自治体","rank":0}}; const VIDEOS=[];',gs=[{name:"基本300城",matches:[{id:"21",name:"江戸城",area:"東京都",videos:[]},{id:"40",name:"山中城",area:"静岡県",videos:[]}]}],row={decision:"approve",videoId:"abcdefghijk",provider:"p",title:"江戸城 1590年以降の天下普請",source:"https://www.youtube.com/watch?v=abcdefghijk",language:"ja-published",languageEvidence:"日本語タイトル確認",reviewBasis:"description",videoEvidence:"江戸城の1590年入城と天下普請を扱う",group:"基本300城",recordId:"21",name:"江戸城",area:"東京都",relation:"site",reason:"江戸城の入城と天下普請を解説",historySource:"https://www.env.go.jp/",historyEvidence:"1590年家康入城後に江戸城が整備された"};
 const run=items=>validate(src,gs,{schema:2,items});let n=0;function ok(x,m){check(x,m);n++;}
 const direct=run([row]);ok(direct.ok&&direct.accepted.length===1,"valid direct: "+JSON.stringify(direct.errors));ok(!run([{...row,area:"大阪府"}]).ok,"area");ok(!run([{...row,recordId:"40"}]).ok,"id");ok(run([{...row,decision:"pending"}]).pending.length===1,"pending");ok(!run([{...row,language:"ja-audio"}]).ok,"audio");ok(!run([{...row,title:"徳川家康 前編"}]).ok,"partial");
 const p={...row,title:"徳川家康の生涯 前編",videoEvidence:"徳川家康の生涯前編1543年から1582年",relation:"person",subject:"徳川家康",role:"城主",videoPeriod:[1543,1582],sitePeriod:[1590,1616],start:0,chapterTitle:"徳川家康",historyEvidence:"1590年に徳川家康が江戸城に入城"};
 ok(!run([p]).ok,"Edo early Ieyasu");ok(!run([{...p,role:"不明",videoPeriod:[1590,1616]}]).ok,"role");ok(run([{...p,title:"徳川家康 後編",videoEvidence:"徳川家康1590年入府以降を解説",videoPeriod:[1590,1616]}]).ok,"confirmed period");ok(!run([row,row]).ok,"duplicate");ok(run([row,{...row,videoId:"01234567890",recordId:"unknown"}]).source===src,"all or nothing");ok(!run([{...row,reviewBasis:"api-metadata"}]).ok,"API");ok(!run([{...row,reviewBasis:"chapter",start:100,end:10,chapterTitle:"江戸城"}]).ok,"chapter");
 const m=metadata({id:"abcdefghijk",snippet:{title:"江戸城を学ぶ",description:"0:00 江戸城\n1:23 天下普請",defaultAudioLanguage:"ja"},status:{privacyStatus:"public",embeddable:true},contentDetails:{regionRestriction:{blocked:["JP"]}}});ok(!m.jpAvailable&&rank(m,gs[0].matches[0]).score===-1,"region");ok(m.chapters[0].end===83,"chapter parsing");const q={tasks:[{name:"江戸城",area:"東京都"},{name:"山中城",area:"静岡県"},{name:"家康",area:""}]};const hits=matchInventory(q,[{...m,jpAvailable:true,title:"江戸城を学ぶ",chapters:[]},{...m,jpAvailable:false,title:"山中城",chapters:[]}]);ok(hits.length===1&&hits[0].task.name==="江戸城","reverse index");ok(matchInventory(q,[{...m,jpAvailable:true,title:"歴史散歩",chapters:[{start:80,title:"山中城",end:120}]}]).some(x=>x.task.name==="山中城"),"chapter reverse index");const apiRow={...row,reviewBasis:"api-metadata",checkedAt:m.checkedAt,apiChannelId:m.channelId,apiChannelName:m.channel};const apiBatch={schema:2,items:[apiRow]},apiMeta={...m,jpAvailable:true,title:row.title};const apiCache={results:[{task:{rows:[{group:row.group,recordId:row.recordId}]},candidates:[apiMeta]}]};ok(validateApiEvidence(apiBatch,apiCache).length===0,"API provenance");ok(validateApiEvidence(apiBatch,null).length===1,"API missing cache");ok(validateApiEvidence({schema:2,items:[{...apiRow,apiChannelName:"違う公開者"}]},apiCache).length===1,"API channel mismatch");return n;
}
async function cli(){
 const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm"),cp=require("node:child_process");
 const args=process.argv.slice(2),cmd=args.shift()||"help",opt={};for(let i=0;i<args.length;i++){const k=args[i];check(k.startsWith("--")&&args[i+1]&&!args[i+1].startsWith("--"),"引数は --名前 値");opt[k.slice(2)]=args[++i];}
 if(cmd==="help"){console.log("node tools/creator-video-manager.cjs selftest | queue | inventory | discover | template | validate | review | build | apply\n--root リポジトリ --work 作業先 --limit 件数 --offset 開始位置 --channel UC... --batch 承認JSON --version 新版 --confirm plan SHA256\nYouTube検索のみ YOUTUBE_API_KEY が必要。buildはステージング、applyはローカル更新。GitHubへpushしない。");return;}
 if(cmd==="selftest"){console.log("PASS "+selftest()+" checks");return;}
 const root=path.resolve(opt.root||path.join(__dirname,"..")),git=cp.spawnSync("git",["-C",root,"rev-parse","--absolute-git-dir"],{encoding:"utf8"});check(git.status===0,"Git作業コピーで実行してください");
 const work=path.resolve(opt.work||path.join(git.stdout.trim(),"creator-video"));check(work!==root&&!FILES.some(n=>path.resolve(root,n)===work),"作業先不正");fs.mkdirSync(work,{recursive:true,mode:0o700});
 const read=n=>fs.readFileSync(path.join(root,n),"utf8"),evaluate=(s,w)=>vm.runInNewContext(s,{window:w},{timeout:30000}),hash=s=>crypto.createHash("sha256").update(s).digest("hex"),local=n=>path.join(work,n),put=(n,v)=>fs.writeFileSync(local(n),typeof v==="string"?v:json(v),{mode:0o600}),get=n=>JSON.parse(fs.readFileSync(local(n),"utf8")),src=()=>read("related-videos.js"),audit=()=>load(read,evaluate,tighten(src())).audit(true);
 if(cmd==="queue"){const q=queue(audit());put("queue.json",q);console.log(q.totalRows+" 台帳行 / "+q.uniqueTasks+" 調査タスク: "+local("queue.json"));return;}
 if(cmd==="inventory"){
  const apiKey=process.env.YOUTUBE_API_KEY;check(apiKey,"環境変数 YOUTUBE_API_KEY が必要");
  const sources=(opt.channel||"").split(",").map(x=>x.trim()).filter(Boolean);check(sources.length>=1&&sources.length<=20&&sources.every(x=>/^UC[A-Za-z0-9_-]{22}$/.test(x)||/^@[\p{L}\p{N}_.-]{3,100}$/u.test(x)),"--channel に実際のチャンネルIDまたは @ハンドルを指定");
  const pages=Number(opt.pages||20);check(Number.isInteger(pages)&&pages>=1&&pages<=100,"--pages は1～100（1ページ最大50本）");
  const q=fs.existsSync(local("queue.json"))?get("queue.json"):queue(audit());
  const stateName="channel-inventory.json";let state={schema:1,checkedAt:new Date().toISOString(),channels:{},videos:{}};
  if(fs.existsSync(local(stateName))){const old=get(stateName);if(old.schema===1&&Date.now()-Date.parse(old.checkedAt)<86400000)state=old;}
  let calls=0,pageCalls=0,detailCalls=0,failed=null;
  async function api(endpoint,params){const url=new URL("https://www.googleapis.com/youtube/v3/"+endpoint);for(const [k,v] of Object.entries(params))url.searchParams.set(k,String(v));url.searchParams.set("key",apiKey);calls++;let res;try{res=await fetch(url,{signal:AbortSignal.timeout(20000),redirect:"error"});}catch{throw Error("YouTube API 通信失敗");}if(!res.ok)throw Error("YouTube API HTTP "+res.status);const j=await res.json();check(Array.isArray(j.items),"API応答不正");return j;}
  const selected=[];
  try{
   for(const source of sources){
    const j=await api("channels",{part:"snippet,contentDetails",...(/^UC/.test(source)?{id:source}:{forHandle:source})});
    check(j.items.length===1,"チャンネルの一意な照合に失敗: "+source);const c=j.items[0],playlist=c.contentDetails?.relatedPlaylists?.uploads;
    check(/^UC[A-Za-z0-9_-]{22}$/.test(c.id)&&typeof playlist==="string"&&playlist.length>3,"アップロード一覧が見つからない");
    const entry=state.channels[c.id]||{title:c.snippet?.title||source,playlist,next:null,done:false,ids:[]};
    check(entry.playlist===playlist,"チャンネル一覧IDが変化しました。キャッシュを再生成してください");selected.push(c.id);state.channels[c.id]=entry;
    while(!entry.done&&pageCalls<pages){const resp=await api("playlistItems",{part:"contentDetails",playlistId:playlist,maxResults:50,...(entry.next?{pageToken:entry.next}:{})});pageCalls++;const ids=resp.items.map(x=>x.contentDetails?.videoId).filter(idOK);entry.ids=[...new Set([...entry.ids,...ids])];entry.next=resp.nextPageToken||null;entry.done=!entry.next;put(stateName,state);}
   }
   const ids=[...new Set(selected.flatMap(id=>state.channels[id].ids))].filter(id=>!state.videos[id]||Date.now()-Date.parse(state.videos[id].checkedAt)>86400000);
   for(let i=0;i<ids.length;i+=50){const j=await api("videos",{part:"snippet,contentDetails,status",id:ids.slice(i,i+50).join(",")});detailCalls++;for(const v of j.items)if(idOK(v.id)&&selected.includes(v.snippet?.channelId))state.videos[v.id]=metadata(v);put(stateName,state);}
  }catch(e){failed=e.message;}
  const items=Object.values(state.videos).filter(m=>selected.includes(m.channelId)&&Date.now()-Date.parse(m.checkedAt)<=86400000);
  const results=matchInventory(q,items,selected);
  put(stateName,state);put("candidates.json",{schema:2,checkedAt:new Date().toISOString(),inventory:true,channels:selected.map(id=>({id,title:state.channels[id]?.title,done:!!state.channels[id]?.done,ids:state.channels[id]?.ids.length||0})),failed,results});
  console.log(JSON.stringify({videos:items.length,matchedTasks:results.length,links:results.reduce((n,x)=>n+x.candidates.length,0),calls,pageCalls,detailCalls,failed,path:local("candidates.json"),complete:selected.length===sources.length&&selected.every(id=>state.channels[id]?.done)&&!failed},null,2));if(failed)process.exitCode=1;return;
 }
 if(cmd==="template"){
  const q=fs.existsSync(local("queue.json"))?get("queue.json"):queue(audit());const limit=Number(opt.limit||100),offset=Number(opt.offset||0);check(Number.isInteger(limit)&&limit>=1&&limit<=5000&&Number.isInteger(offset)&&offset>=0,"--limit 1～5000 / offset 0以上");
  const items=q.tasks.slice(offset,offset+limit).map(t=>({...t.rows[0],decision:"pending",videoId:"",title:"",provider:"",source:"",language:"ja-published",languageEvidence:"",reviewBasis:"description",videoEvidence:"",relation:"site",reason:"",historySource:"",historyEvidence:"",subject:"",role:"",sitePeriod:null,videoPeriod:null}));
  put("manual-template.json",{schema:2,providers:{},items});console.log(local("manual-template.json"));return;
 }
 if(cmd==="validate"){
  check(opt.batch,"--batch が必要");const batch=JSON.parse(fs.readFileSync(path.resolve(opt.batch),"utf8"));const apiErrors=validateApiEvidence(batch,fs.existsSync(local("candidates.json"))?get("candidates.json"):null);const result=apiErrors.length?{ok:false,errors:apiErrors,pending:[],accepted:[],duplicates:[]}:validate(tighten(src()),audit(),batch);
  put("validation.json",{ok:result.ok,errors:result.errors,pending:result.pending,accepted:result.accepted,duplicates:result.duplicates});console.log(JSON.stringify({ok:result.ok,errors:result.errors.length,pending:result.pending.length,accepted:result.accepted.length,duplicates:result.duplicates.length,path:local("validation.json")},null,2));if(!result.ok)process.exitCode=1;return;
 }
 if(cmd==="discover"){
  const apiKey=process.env.YOUTUBE_API_KEY;check(apiKey,"環境変数 YOUTUBE_API_KEY が必要");
  const q=fs.existsSync(local("queue.json"))?get("queue.json"):queue(audit());const limit=Number(opt.limit||20),offset=Number(opt.offset||0);check(Number.isInteger(limit)&&limit>=1&&limit<=100&&Number.isInteger(offset)&&offset>=0,"limit 1～100 / offset 0以上");
  const channels=(opt.channel||"").split(",").filter(Boolean);check(channels.every(x=>/^UC[A-Za-z0-9_-]{22}$/.test(x)),"チャンネルID不正");
  let cache={};try{cache=get("search-cache.json")}catch{}for(const k of Object.keys(cache))if(Date.now()-cache[k].at>86400000)delete cache[k];
  let searchCalls=0,metadataCalls=0,failed=null;const requests=[],results=[],meta=new Map();
  async function api(endpoint,params){const url=new URL("https://www.googleapis.com/youtube/v3/"+endpoint);for(const [k,v] of Object.entries(params))url.searchParams.set(k,String(v));url.searchParams.set("key",apiKey);let r;try{r=await fetch(url,{signal:AbortSignal.timeout(20000),redirect:"error"});}catch{throw Error("YouTube API 通信失敗");}if(!r.ok)throw Error("YouTube API HTTP "+r.status);const j=await r.json();check(Array.isArray(j.items),"API応答不正");return j.items;}
  for(const t of q.tasks.slice(offset,offset+limit)){const ck=t.query+"|"+channels.join(",");let ids=cache[ck]?.ids;if(!Array.isArray(ids)){try{searchCalls++;ids=(await api("search",{part:"snippet",type:"video",q:t.query,regionCode:"JP",relevanceLanguage:"ja",videoEmbeddable:"true",videoSyndicated:"true",maxResults:12,...(channels.length===1?{channelId:channels[0]}:{})})).map(x=>x.id?.videoId).filter(idOK);cache[ck]={at:Date.now(),ids};}catch(e){failed=e.message;break;}}requests.push({task:t,ids:[...new Set([...ids,...t.existing.map(x=>x.id).filter(idOK)])]});put("search-cache.json",cache);}
  const ids=[...new Set(requests.flatMap(x=>x.ids))];for(let i=0;i<ids.length;i+=50){try{metadataCalls++;for(const v of await api("videos",{part:"snippet,contentDetails,status",id:ids.slice(i,i+50).join(",")}))if(idOK(v.id))meta.set(v.id,metadata(v));}catch(e){failed=e.message;break;}}
  for(const x of requests)results.push({task:x.task,candidates:x.ids.map(id=>meta.get(id)).filter(Boolean).map(v=>({...v,...rank(v,x.task,channels)})).filter(v=>v.score>=0).sort((a,b)=>b.score-a.score)});
  put("candidates.json",{schema:2,checkedAt:new Date().toISOString(),offset,searchCalls,metadataCalls,failed,results});console.log(JSON.stringify({tasks:results.length,candidates:results.reduce((n,x)=>n+x.candidates.length,0),searchCalls,metadataCalls,failed,path:local("candidates.json")},null,2));if(failed)process.exitCode=1;return;
 }
 if(cmd==="review"){
  const input=get("candidates.json");check(Date.now()-Date.parse(input.checkedAt)<=86400000,"候補データが古いので discover を再実行");const payload=Buffer.from(JSON.stringify({input,providers:registry(src()).providers}),"utf8").toString("base64");
  const page='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>城アプリ 製作者用動画審査</title><style>body{font:15px system-ui;max-width:1150px;margin:auto;padding:20px;background:#f2f5f4;color:#182d2a}section{background:white;border:1px solid #c8d2ce;padding:16px;margin:12px 0;border-radius:10px}button,input,select,textarea{font:inherit;padding:8px;margin:4px;max-width:100%}textarea,input{box-sizing:border-box}label{display:block}summary{cursor:pointer}small{color:#506760}.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px}textarea{width:100%;min-height:58px}header{position:sticky;top:0;background:#f2f5f4;padding:8px 0;z-index:1}a{color:#175b8a}</style><header><h1>製作者用 動画一括審査</h1><p>候補は未承認。地域・主題・役割・時期・出典を確認して承認してください。</p><input id="filter" placeholder="城名・地域・動画名"><button id="export">承認バッチを保存</button><span id="count"></span></header><main id="main"></main><script>('+reviewBrowser.toString()+')("'+payload+'")</script>';
  put("review.html",page);console.log(local("review.html"));return;
 }
 if(cmd==="build"){
  check(opt.batch&&opt.version,"--batch と --version が必要");const batch=JSON.parse(fs.readFileSync(path.resolve(opt.batch),"utf8"));const apiErrors=validateApiEvidence(batch,fs.existsSync(local("candidates.json"))?get("candidates.json"):null);if(apiErrors.length){put("validation.json",{ok:false,errors:apiErrors});throw Error("API照合不合格。validation.jsonを確認。公開ファイルは未変更");}const r=build(read,evaluate,hash,s=>Buffer.byteLength(s),batch,opt.version);
  put("validation.json",{ok:r.ok,errors:r.errors,pending:r.pending,accepted:r.accepted,duplicates:r.duplicates,removed:r.removed,report:r.report});check(r.ok,"審査エラーあり。validation.json を確認。公開ファイルは未変更");
  const dir=path.join(work,"stage-"+opt.version);check(!fs.existsSync(dir),"既存ステージあり。別の作業先か版を使用");fs.mkdirSync(dir,{mode:0o700});const plan={schema:1,version:opt.version,files:{},report:r.report,accepted:r.accepted.length,pending:r.pending.length,removed:r.removed.length};
  for(const [n,s] of Object.entries(r.changes)){check(FILES.includes(n),"変更先不正");if(n.endsWith(".js")||n.endsWith(".cjs"))new vm.Script(s,{filename:n});fs.writeFileSync(path.join(dir,n),s);plan.files[n]={before:hash(read(n)),after:hash(s)};}
  const raw=json(plan);fs.writeFileSync(path.join(dir,"plan.json"),raw);console.log(JSON.stringify({stage:dir,confirm:hash(raw),report:r.report,removed:r.removed.length},null,2));return;
 }
 if(cmd==="apply"){
  check(opt.version&&/^\d+\.\d+\.\d+$/.test(opt.version)&&/^[a-f0-9]{64}$/.test(opt.confirm||""),"--version と --confirm が必要");const dir=path.join(work,"stage-"+opt.version),raw=fs.readFileSync(path.join(dir,"plan.json"),"utf8");check(hash(raw)===opt.confirm,"承認ハッシュ不一致");const plan=JSON.parse(raw);check(plan.schema===1&&plan.version===opt.version&&Object.keys(plan.files).length===FILES.length,"ステージ形式不正");
  const backup=new Map(),next=new Map();for(const n of FILES){check(plan.files[n],"変更計画の不足");const before=read(n),after=fs.readFileSync(path.join(dir,n),"utf8");check(hash(before)===plan.files[n].before&&hash(after)===plan.files[n].after,"作業コピーまたは候補の変更を検出: "+n);backup.set(n,before);next.set(n,after);}
  const written=[];try{for(const [n,s] of next){const dest=path.join(root,n),tmp=dest+".creator-tmp-"+process.pid;fs.writeFileSync(tmp,s,{flag:"wx"});try{fs.renameSync(tmp,dest);}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp);}written.push(n);}
   for(const script of ["tools/release-integrity.cjs","related-videos-regression.cjs"]){const p=cp.spawnSync(process.execPath,[script],{cwd:root,stdio:"inherit",timeout:180000});check(p.status===0,"検査不合格: "+script);}
  }catch(e){for(const n of written)fs.writeFileSync(path.join(root,n),backup.get(n));throw Error("変更を復元: "+e.message);}
  console.log("ローカル登録完了。git diff、通常のPRとCIを確認してください。自動pushなし。");return;
 }
 throw Error("不明なコマンド "+cmd);
}
function reviewBrowser(payload){
"use strict";
const p=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(payload),x=>x.charCodeAt(0)))),d=document,main=d.getElementById("main"),approved=new Map(),cards=[];
const el=(t,s)=>{const n=d.createElement(t);if(s!=null)n.textContent=s;return n;};
function input(h,label,tag="input"){const l=el("label",label),n=el(tag);l.append(n);h.append(l);return n;}
function select(h,label,values){const n=input(h,label,"select");for(const [k,v] of values){const o=el("option",v);o.value=k;n.append(o);}return n;}
const stats=()=>d.getElementById("count").textContent="承認 "+approved.size+" 件";
for(const r of p.input.results){const s=el("section"),t=r.task,search=[t.name,t.area];s.append(el("h2",t.name+" ／ "+t.area),el("small","候補 "+r.candidates.length+" 本・台帳 "+t.rows.length+" 行"));
 for(const v of r.candidates){search.push(v.title);const box=el("details"),link=el("a","YouTubeで確認");link.href="https://www.youtube.com/watch?v="+v.id;link.target="_blank";link.rel="noopener noreferrer";box.append(el("summary",v.score+"点（候補） "+v.title+" ／ "+v.channel),link,el("p",v.why.join(" ／ ")),el("small","API取得 "+v.checkedAt+"／音声 "+(v.audioLanguage||"未確認")),el("p",v.description.slice(0,1800)));
 const form=el("div");form.className="cols";const target=select(form,"対象",t.rows.map((x,i)=>[String(i),x.group+" "+x.recordId+" "+x.name])),provider=select(form,"公開元",[["","選択"],...Object.entries(p.providers).map(([k,x])=>[k,x.name])]),relation=select(form,"分類",[["site","個別解説"],["event","合戦・事件"],["person","人物"],["supplement","補足"]]),role=select(form,"人物・事件の役割",[["","個別解説は省略可"],...["築城者","城主","改修","攻城側","防衛側","合戦参加","幕政","居城","展示対象","構成文化財","関係施設"].map(x=>[x,x])]),subject=input(form,"人物・合戦名"),sp=input(form,"城との関係年（1590,1616）"),vp=input(form,"動画対象年（1590,1616）"),ch=select(form,"公開章",[["","なし"],...v.chapters.map((x,i)=>[String(i),x.start+"秒 "+x.title])]),lang=select(form,"言語",[["ja-published","日本語公開情報"],["ja-audio","実再生で日本語音声確認"],["ja-subtitles","実再生で日本語字幕確認"]]),basis=select(form,"確認方法",[["api-metadata","API・公開説明"],["description","公開説明を個別確認"],["chapter","章"],["playback","実再生"]]),source=input(form,"歴史資料URL"),reason=input(form,"登録理由","textarea"),history=input(form,"歴史資料の根拠","textarea"),video=input(form,"動画の根拠","textarea"),language=input(form,"言語の根拠");
 box.append(form);const button=el("button","この地点への登録を承認"),remove=el("button","承認取消"),status=el("p");button.onclick=()=>{const row=t.rows[Number(target.value)],chapter=ch.value===""?null:v.chapters[Number(ch.value)],years=x=>x.value.trim()?x.value.split(",").map(y=>Number(y.trim())):null;if(!provider.value||!source.value.startsWith("https://")||reason.value.trim().length<8||history.value.trim().length<8||video.value.trim().length<8||language.value.trim().length<4){status.textContent="根拠と公開元を記入してください。";return;}approved.set(v.id+"|"+row.group+"|"+row.recordId,{...row,decision:"approve",videoId:v.id,title:v.title,provider:provider.value,source:"https://www.youtube.com/watch?v="+v.id,videoEvidence:video.value,language:lang.value,languageEvidence:language.value,reviewBasis:basis.value,playbackVerified:basis.value==="playback",apiVerified:true,apiChannelId:v.channelId,apiChannelName:v.channel,embeddable:v.embeddable,jpAvailable:v.jpAvailable,checkedAt:v.checkedAt,relation:relation.value,subject:subject.value,role:role.value,reason:reason.value,historySource:source.value,historyEvidence:history.value,sitePeriod:years(sp),videoPeriod:years(vp),...(chapter?{start:chapter.start,end:chapter.end,chapterTitle:chapter.title}:{})});status.textContent="承認リストに追加。最終検査はbuild。";stats();};remove.onclick=()=>{const row=t.rows[Number(target.value)];approved.delete(v.id+"|"+row.group+"|"+row.recordId);stats();status.textContent="取り消しました。";};box.append(button,remove,status);s.append(box);
 }main.append(s);cards.push({s,text:search.join(" ").toLowerCase()});}
d.getElementById("filter").oninput=e=>{const q=e.target.value.toLowerCase().trim();for(const x of cards)x.s.hidden=!x.text.includes(q);};
d.getElementById("export").onclick=()=>{const blob=new Blob([JSON.stringify({schema:2,items:[...approved.values()]},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="approved-videos.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};stats();
}
module.exports={DATA,FILES,registry,tighten,load,queue,validate,summarize,chapters,metadata,rank,matchInventory,validateApiEvidence,build,selftest};
if(require.main===module)cli().catch(e=>{console.error(e.message);process.exitCode=1;});
})(require,module,__dirname);
