'use strict';
const fs=require('node:fs'), path=require('node:path');
function compile(research,scripts){
 const castles=research.records,expanded=new Map(scripts.lessons.map(x=>[x.number,x]));
 const assert=(x,m)=>{if(!x)throw Error(m)};
 assert(castles.length===100&&castles.every((x,i)=>x.number===i+1),"100城の連番");
 assert(expanded.size===scripts.lessons.length&&[...expanded.keys()].every(n=>Number.isInteger(n)&&n>=1&&n<=100),"台本ID");
 const timings=[[0,25],[25,60],[60,150],[150,225],[225,280],[280,300]],labels=["導入・位置","築城と地形","城主と歴史","構造","現在の状況","歴史的意義"];
 const sourceSet=new Map();
 function add(url,n,kind){assert(typeof url==="string"&&/^https:\/\/[^\/?#@\s]+(?:[/?#]|$)/i.test(url)&&!/\s/.test(url),"安全でないURL");const x=sourceSet.get(url)||{url,castleNumbers:[],uses:[]};if(!x.castleNumbers.includes(n))x.castleNumbers.push(n);if(!x.uses.includes(kind))x.uses.push(kind);sourceSet.set(url,x)}
 const records=castles.map(c=>{
  const s=expanded.get(c.number);
  assert(c.ownership.majorSuccessionDraft&&c.structureDraft&&c.presentRemainsDraft&&c.focus,"研究項目不足 "+c.number);
  c.sourceCandidates.forEach(u=>add(u,c.number,"existing-candidate"));
  const outlines=[
   {visual:`日本地図から${c.area}・${c.name}へ移動。位置精度=${c.coordinates.precision||"要確認"}。`,factDraft:c.focus},
   {visual:`${c.name}周辺の地形図と築城時代の地理。`,factDraft:c.existingHistory.text},
   {visual:"支配者の変遷を年代順に表示。代表人物を強調し、全代一覧は補助資料へ。",factDraft:c.ownership.majorSuccessionDraft},
   {visual:"縄張り図・地形の断面・主要な曲輪や設備を順次強調。",factDraft:c.structureDraft},
   {visual:"現存・移築・復元・模擬・消失を色と文字で区別。",factDraft:c.presentRemainsDraft},
   {visual:"地図・構造・時代の転換を再提示。",factDraft:c.focus}
  ];
  const scenes=s?s.scenes:outlines.map((o,i)=>({id:i+1,title:labels[i],startSeconds:timings[i][0],endSeconds:timings[i][1],...o,status:"research-outline-not-narration",sourceCandidates:c.sourceCandidates}));
  if(s){
    assert(s.scenes.length===6&&s.targetSeconds===300&&s.scenes[0].startSeconds===0&&s.scenes.at(-1).endSeconds===300,"尺の構成異常 "+c.number);
    assert(s.scenes.every((x,i)=>x.startSeconds===timings[i][0]&&x.endSeconds===timings[i][1]&&x.narration.trim()&&x.visualPlan&&x.sources.length&&x.sources.every(u=>s.sourceUrls.includes(u))),"場面不足 "+c.number);
    assert(s.scenes.reduce((n,x)=>n+Array.from(x.narration).length,0)===s.characters,"文字数不一致 "+c.number);
    s.scenes.forEach(x=>x.sources.forEach(u=>add(u,c.number,"expanded-scene-reference")));
  }
  return {key:"castle-"+c.number,number:c.number,name:c.name,area:c.area,status:s?"expanded-script-draft":"research-outline-only",targetSeconds:300,coordinates:c.coordinates,sceneCount:scenes.length,characters:s?s.characters:null,readingDictionary:s?.readingDictionary||{},individualRoster:s?.roster||null,scenes,assets:c.assetsNeeded.map(label=>({label,status:"candidate-needed",licenseStatus:"unconfirmed",downloadUrl:null})),releaseGates:{sourceFactReview:false,visualRightsCleared:false,voiceSynthesized:false,actualDurationMeasured:false,mobilePlaybackTested:false},researchQueries:c.researchQueries}
 });
 const index={schema:1,generatedFrom:["castle-research.json","expanded-scripts.json"],notes:["未執筆の城を既存文章で自動水増ししない。outlineは研究用。","sourceCandidateは資料の存在を指し、史実の個別検証や掲載許可を意味しない。","音声や画像を自動公開しない。実尺・史実・利用条件・再生を検証してから配信。"],summary:{castles:records.length,plannedScenes:records.reduce((n,r)=>n+r.scenes.length,0),expandedScripts:expanded.size,expandedCharacters:scripts.lessons.reduce((n,x)=>n+x.characters,0),unwrittenExpandedScripts:records.length-expanded.size,sourceURLs:sourceSet.size,completeAudio:0,verifiedReleaseReady:0},records};
 const ledger={schema:1,notes:["Webアクセスや画像の使用許可を検証した結果ではなく、制作資料の参照先の台帳。","expanded-scene-referenceは、今回の拡充台本の場面に結び付けた参照先。","画像・絵図の権利確認は別に必要。"],sources:[...sourceSet.values()].sort((a,b)=>a.url.localeCompare(b.url)).map(x=>({...x,availability:"not-probed-by-compiler",assetLicense:"not-determined"}))};
 return {index,ledger};
}
const read=n=>JSON.parse(fs.readFileSync(path.join(__dirname,n),'utf8'));
const {index,ledger}=compile(read('castle-research.json'),read('expanded-scripts.json'));
const out=process.argv[2]||path.join(__dirname,'generated');
fs.mkdirSync(out,{recursive:true});
for(const [name,obj] of [['production-index.json',index],['source-ledger.json',ledger]])fs.writeFileSync(path.join(out,name),JSON.stringify(obj,null,2)+'\n');
for(const lesson of index.records)fs.writeFileSync(path.join(out,lesson.key+'.json'),JSON.stringify(lesson,null,2)+'\n');
console.log(JSON.stringify(index.summary,null,2));
