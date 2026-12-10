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
  "1": {
    "history": [
      "アイヌの地域社会",
      "16〜18世紀ごろのチャシ",
      "1789年｜国後・メナシの蜂起",
      "個人城主は未確定"
    ],
    "structure": [
      "ノツカマフ一号｜半円状の壕・盛土",
      "ノツカマフ二号｜浅い壕",
      "ヲンネモト｜二つの平坦面",
      "海岸の崖・壕"
    ],
    "present": [
      "現存｜壕・盛土",
      "国史跡｜24か所",
      "資料｜市の3D紹介動画"
    ],
    "layout": "groups",
    "keywords": [
      [
        "一号",
        "半円"
      ],
      [
        "二号"
      ],
      [
        "ヲンネモト",
        "平坦"
      ],
      [
        "崖",
        "壕"
      ]
    ]
  },
  "2": {
    "history": [
      "江戸幕府・箱館奉行所",
      "1857年｜着工",
      "1864年｜完成",
      "1868年｜新政府・旧幕府勢力",
      "1869年｜新政府"
    ],
    "structure": [
      "五つの稜堡",
      "堀",
      "土塁",
      "半月堡",
      "奉行所"
    ],
    "present": [
      "現存｜土蔵・堀・土塁",
      "復元｜箱館奉行所（2010年）",
      "資料｜城絵図"
    ],
    "layout": "star",
    "keywords": [
      [
        "稜堡",
        "星形"
      ],
      [
        "堀"
      ],
      [
        "土塁"
      ],
      [
        "半月堡"
      ],
      [
        "奉行所",
        "庁舎"
      ]
    ]
  },
  "3": {
    "history": [
      "松前慶広・松前氏",
      "1849年｜幕府の命令",
      "松前崇広｜幕末の築城",
      "1868年｜箱館戦争"
    ],
    "structure": [
      "本丸",
      "二の丸",
      "三の丸",
      "三層天守・櫓",
      "本丸御門",
      "津軽海峡"
    ],
    "present": [
      "現存｜本丸御門",
      "1949年｜天守など焼失",
      "1961年｜天守再建"
    ],
    "layout": "coast",
    "keywords": [
      [
        "本丸"
      ],
      [
        "二の丸"
      ],
      [
        "三の丸"
      ],
      [
        "天守",
        "櫓"
      ],
      [
        "本丸御門",
        "櫓門"
      ],
      [
        "津軽海峡",
        "海上"
      ]
    ]
  },
  "4": {
    "history": [
      "津軽為信",
      "津軽信枚（1611年）",
      "1627年｜天守焼失",
      "1694〜1699年｜石垣",
      "津軽寧親（1810年）"
    ],
    "structure": [
      "本丸",
      "北の郭",
      "二の丸",
      "三の丸",
      "四の丸",
      "西の郭",
      "三重の濠"
    ],
    "present": [
      "現存｜天守・門・櫓",
      "2015年以降｜保存修理",
      "資料｜石垣・曳屋"
    ],
    "layout": "groups"
  },
  "5": {
    "history": [
      "1334年｜南部師行",
      "根城南部氏",
      "1627年｜遠野へ移転"
    ],
    "structure": [
      "本丸",
      "中館",
      "東善寺館",
      "岡前館",
      "沢里館",
      "空堀"
    ],
    "present": [
      "現存｜曲輪・堀",
      "復原｜主殿など",
      "資料｜発掘成果"
    ],
    "layout": "groups"
  },
  "6": {
    "history": [
      "南部信直",
      "南部利直",
      "南部重直（1633年）",
      "1874年｜建物撤去",
      "1906年｜公園"
    ],
    "structure": [
      "内曲輪",
      "外曲輪",
      "遠曲輪",
      "本丸・二の丸・三の丸・淡路丸",
      "北上川・中津川"
    ],
    "present": [
      "現存｜石垣",
      "現在｜城跡公園",
      "資料｜江戸時代の城絵図"
    ],
    "layout": "nested",
    "keywords": [
      [
        "内曲輪"
      ],
      [
        "外曲輪"
      ],
      [
        "遠曲輪"
      ],
      [
        "本丸",
        "淡路丸"
      ],
      [
        "北上川",
        "中津川"
      ]
    ]
  },
  "7": {
    "history": [
      "第1期｜724年",
      "第2期｜762年",
      "第3期｜780年以後",
      "第4期｜869年以後"
    ],
    "structure": [
      "外郭（約1km四方）",
      "政庁（103×116m）",
      "南門",
      "東門・西門",
      "正殿・脇殿・後殿"
    ],
    "present": [
      "遺構｜政庁跡・門跡",
      "復元｜第2期南門（2025年公開）",
      "資料｜発掘調査"
    ],
    "layout": "tagajo",
    "keywords": [
      [
        "外郭",
        "一キロ"
      ],
      [
        "政庁",
        "百三"
      ],
      [
        "南門"
      ],
      [
        "東",
        "西"
      ],
      [
        "正殿",
        "脇殿",
        "後殿"
      ]
    ]
  },
  "8": {
    "layout": "stepped",
    "history": [
      "伊達政宗｜1600年縄張り",
      "1602年｜一応完成",
      "伊達忠宗｜1639年二の丸",
      "伊達家の藩政",
      "明治・戦後"
    ],
    "structure": [
      "山上の本丸・大広間",
      "山麓の二の丸",
      "東丸（三の丸）",
      "広瀬川の断崖・竜ノ口渓谷",
      "本丸の石垣"
    ],
    "present": [
      "遺構｜石垣・曲輪・門跡",
      "再建｜大手門脇櫓（1967年）",
      "遺構表示｜大広間跡",
      "二の丸跡・仙台市博物館"
    ]
  },
  "9": {
    "layout": "groups",
    "history": [
      "佐竹義宣｜1602年移封",
      "1603年｜築城開始",
      "佐竹家の藩政",
      "近代"
    ],
    "structure": [
      "丘陵上の本丸",
      "複数の曲輪",
      "土塁・堀",
      "長坂門（二の門）",
      "御物頭御番所",
      "御隅櫓"
    ],
    "present": [
      "現存｜御物頭御番所",
      "遺構｜堀・土塁",
      "整備｜御隅櫓・表門",
      "資料｜佐竹史料館"
    ],
    "related": [
      14
    ]
  },
  "10": {
    "layout": "nested",
    "history": [
      "斯波兼頼（1356年の伝承）",
      "最上義光",
      "1622年｜最上家改易",
      "鳥居忠政",
      "保科正之",
      "譜代諸家"
    ],
    "structure": [
      "三の丸",
      "二の丸",
      "本丸",
      "堀・土塁・石垣"
    ],
    "present": [
      "遺構｜堀・土塁・石垣",
      "復元｜二の丸東大手門",
      "整備｜本丸",
      "現在の公園と旧城域の区別"
    ]
  },
  "11": {
    "layout": "stepped",
    "history": [
      "中世｜畠山氏",
      "戦国末期｜支配の変遷",
      "丹羽光重（1643年）",
      "丹羽氏の藩政",
      "1868年｜戊辰戦争"
    ],
    "structure": [
      "山頂本丸",
      "山麓の施設",
      "石垣・曲輪",
      "箕輪門"
    ],
    "present": [
      "遺構｜石垣・曲輪",
      "復元｜箕輪門（1982年）",
      "史料｜戒石銘碑・洗心亭",
      "後世の顕彰施設"
    ]
  },
  "12": {
    "layout": "groups",
    "history": [
      "葦名氏",
      "伊達政宗（1589年）",
      "蒲生氏郷（1590年）",
      "上杉景勝（1598年）",
      "蒲生氏（1601年）",
      "加藤氏（1627年）",
      "保科・会津松平家（1643年〜）"
    ],
    "structure": [
      "本丸・天守・御殿",
      "北出丸",
      "西出丸",
      "曲輪・堀",
      "五層天守・赤瓦"
    ],
    "present": [
      "遺構｜石垣",
      "再建｜天守（1965年）",
      "復元｜南走長屋・干飯櫓（2001年）",
      "整備｜赤瓦（2011年）"
    ]
  },
  "13": {
    "layout": "stepped",
    "history": [
      "結城親朝（創建伝承）",
      "丹羽長重（1627年）",
      "榊原氏",
      "本多氏",
      "奥平・結城・久松松平氏",
      "阿部氏",
      "1866年｜幕府領"
    ],
    "structure": [
      "丘陵の本丸",
      "段階的に配置された曲輪",
      "三重櫓",
      "前御門",
      "石垣"
    ],
    "present": [
      "遺構｜石垣",
      "復元｜三重櫓（1991年）",
      "復元｜前御門（1994年）",
      "修復｜震災後の石垣（2019年）"
    ]
  },
  "14": {
    "history": [
      "馬場氏",
      "江戸氏",
      "佐竹氏",
      "水戸徳川家"
    ],
    "structure": [
      "下の丸",
      "本丸",
      "二の丸",
      "三の丸",
      "土塁・堀切"
    ],
    "present": [
      "現存｜土塁・堀",
      "復元｜大手門（2020年）",
      "復元｜二の丸角櫓（2021年）"
    ],
    "years": [
      1590,
      1602,
      1609
    ],
    "layout": "linear",
    "direction": "東から西へ",
    "keywords": [
      [
        "下の丸"
      ],
      [
        "本丸"
      ],
      [
        "二の丸"
      ],
      [
        "三の丸"
      ],
      [
        "土塁",
        "堀切"
      ]
    ]
  },
  "15": {
    "layout": "nested",
    "history": [
      "足利義兼",
      "足利義氏",
      "足利一門の氏寺",
      "将軍家・関東公方の保護"
    ],
    "structure": [
      "不整形の囲い",
      "堀",
      "土塁",
      "現在の寺院境内"
    ],
    "present": [
      "遺構｜堀・土塁",
      "現存寺院建築｜国宝本堂・鐘楼・経堂"
    ]
  },
  "16": {
    "layout": "groups",
    "history": [
      "長野氏4代",
      "1566年｜武田氏",
      "1582年｜織田方・北条方",
      "1590年｜井伊直政",
      "1598年｜高崎へ移転"
    ],
    "structure": [
      "本丸・二の丸",
      "大堀切",
      "郭馬出",
      "土橋",
      "礎石・排水溝"
    ],
    "present": [
      "遺構｜大堀切・礎石",
      "復元｜郭馬出西虎口門（2016年）",
      "整備｜橋"
    ]
  },
  "17": {
    "history": [
      "岩松氏（1469年）",
      "横瀬氏",
      "由良氏",
      "後北条氏"
    ],
    "structure": [
      "実城",
      "北城・西城",
      "八王子山ノ砦",
      "堀切・土塁",
      "大手虎口・石垣",
      "日ノ池・月ノ池"
    ],
    "present": [
      "遺構｜堀切・石垣",
      "整備｜大手虎口",
      "遺構｜日ノ池・月ノ池",
      "資料｜ガイダンス施設"
    ],
    "layout": "groups"
  },
  "18": {
    "layout": "groups",
    "history": [
      "長尾景春（築城伝承）",
      "藤田氏",
      "北条氏邦",
      "1590年｜開城"
    ],
    "structure": [
      "本曲輪",
      "二の曲輪・三の曲輪",
      "笹曲輪・外曲輪",
      "川・崖",
      "土塁・堀"
    ],
    "present": [
      "遺構｜地形・堀・土塁",
      "復元整備｜馬出・四脚門・池",
      "資料｜鉢形城歴史館"
    ],
    "related": [
      23
    ]
  },
  "19": {
    "history": [
      "扇谷上杉氏",
      "後北条氏",
      "徳川政権下の城主"
    ],
    "structure": [
      "本丸・二の丸・三の丸",
      "西曲輪",
      "富士見櫓",
      "門・堀",
      "武家地・商人の町",
      "新河岸川の舟運"
    ],
    "present": [
      "現存｜本丸御殿",
      "移築復原｜家老詰所",
      "遺構｜富士見櫓跡・中の門堀"
    ],
    "years": [],
    "related": [
      21
    ],
    "layout": "groups"
  },
  "20": {
    "layout": "groups",
    "history": [
      "土井利勝",
      "堀田正盛・正信",
      "譜代諸家",
      "堀田正亮・正睦・正倫"
    ],
    "structure": [
      "土塁・空堀",
      "水堀",
      "馬出し",
      "南出丸・西出丸",
      "天守跡"
    ],
    "present": [
      "遺構｜空堀・土塁・天守跡",
      "展示｜公園管理センター",
      "現代施設｜国立歴史民俗博物館"
    ],
    "related": [
      21
    ]
  },
  "21": {
    "history": [
      "太田道灌（1457年）",
      "徳川家康（1590年）",
      "徳川秀忠",
      "徳川家光",
      "1657年｜天守焼失"
    ],
    "structure": [
      "外堀・総構",
      "内堀",
      "本丸・二の丸・西の丸",
      "本丸御殿｜表・中奥・大奥"
    ],
    "present": [
      "遺構｜天守台・堀",
      "現存｜富士見櫓・富士見多聞",
      "現在｜皇居東御苑"
    ],
    "layout": "nested",
    "keywords": [
      [
        "外堀",
        "総構"
      ],
      [
        "内堀"
      ],
      [
        "本丸",
        "西の丸"
      ],
      [
        "表",
        "中奥",
        "大奥"
      ]
    ]
  },
  "22": {
    "layout": "stepped",
    "history": [
      "北条氏照",
      "豊臣政権との対立",
      "1590年｜落城"
    ],
    "structure": [
      "山頂側の要害地区",
      "谷の御主殿居館地区",
      "麓の根小屋地区",
      "石垣・石畳・虎口"
    ],
    "present": [
      "遺構｜御主殿周辺",
      "復元整備｜虎口・古道・石積み"
    ],
    "related": [
      23
    ]
  },
  "23": {
    "layout": "nested",
    "history": [
      "伊勢宗瑞",
      "氏綱",
      "氏康",
      "氏政",
      "氏直（1590年開城）",
      "大久保氏",
      "幕府管理・稲葉氏",
      "大久保氏再入封"
    ],
    "structure": [
      "戦国期の総構（約9km）",
      "近世の三の丸以内",
      "二の丸・大手",
      "天守・門・櫓"
    ],
    "present": [
      "遺構｜総構",
      "再建｜天守（1960年）",
      "再建・復元｜常盤木門・銅門・馬出門"
    ]
  },
  "24": {
    "layout": "groups",
    "history": [
      "武田信虎",
      "1541年｜信玄",
      "1573年｜勝頼",
      "1581年｜新府城",
      "1582年｜武田氏滅亡"
    ],
    "structure": [
      "主郭",
      "西曲輪",
      "味噌曲輪・御隠居曲輪",
      "堀・土塁",
      "後代の高石垣"
    ],
    "present": [
      "遺構｜堀・土塁・曲輪",
      "後世の施設｜武田神社（1919年創建）"
    ],
    "related": [
      25
    ]
  },
  "25": {
    "layout": "stepped",
    "history": [
      "武田氏滅亡後の領国再編",
      "豊臣系の城主",
      "徳川一門",
      "柳沢氏",
      "甲府勤番"
    ],
    "structure": [
      "一条小山",
      "本丸・天守台",
      "稲荷曲輪",
      "二の丸・鍛冶曲輪",
      "石垣"
    ],
    "present": [
      "遺構｜石垣・天守台",
      "復元｜稲荷櫓（2004年）・鉄門（2013年）"
    ],
    "related": [
      24
    ]
  },
  "26": {
    "layout": "nested",
    "history": [
      "武田氏",
      "戦国末期の変遷",
      "1622年｜真田氏",
      "1717年｜火災",
      "1742年｜洪水",
      "花の丸御殿"
    ],
    "structure": [
      "本丸石垣・内堀",
      "二の丸土塁",
      "太鼓門・北不明門",
      "丸馬出し・三日月堀",
      "戊亥櫓台"
    ],
    "present": [
      "遺構｜石垣・堀・戊亥櫓台",
      "復元・整備｜門",
      "関連資料｜真田邸・真田宝物館"
    ],
    "related": [
      27
    ]
  },
  "27": {
    "layout": "groups",
    "history": [
      "真田氏",
      "1585年・1600年｜合戦",
      "1622年｜仙石忠政",
      "1706年｜松平忠周"
    ],
    "structure": [
      "本丸",
      "二の丸",
      "尼ヶ淵",
      "大水堀",
      "三の丸",
      "東西の虎口"
    ],
    "present": [
      "現存｜西櫓",
      "戻された建物｜南櫓・北櫓",
      "復元｜東虎口櫓門（1994年）",
      "遺構｜尼ヶ淵"
    ],
    "related": [
      26,
      28
    ]
  },
  "28": {
    "layout": "stepped",
    "history": [
      "中世の城館",
      "武田氏",
      "織田・徳川",
      "1590年｜仙石秀久",
      "1702年｜牧野氏"
    ],
    "structure": [
      "城下町",
      "田切地形・千曲川",
      "二の丸・本丸",
      "空堀・石垣",
      "大手門・三之門"
    ],
    "present": [
      "現存｜大手門・三之門",
      "遺構｜空堀・石垣",
      "後世｜懐古園"
    ]
  },
  "29": {
    "layout": "groups",
    "history": [
      "小笠原氏",
      "武田氏",
      "石川氏",
      "松平直政期",
      "近世の城主諸家",
      "保存運動"
    ],
    "structure": [
      "本丸・二の丸・堀",
      "大天守（外観5重・内部6階）",
      "乾小天守",
      "渡櫓",
      "辰巳附櫓",
      "月見櫓"
    ],
    "present": [
      "現存｜国宝天守5棟",
      "復元｜黒門・太鼓門",
      "保存｜市民による保存活動"
    ]
  },
  "30": {
    "layout": "groups",
    "history": [
      "武田信玄",
      "諏訪勝頼",
      "仁科盛信",
      "織田政権",
      "保科氏",
      "鳥居氏・幕領",
      "1691年｜内藤氏"
    ],
    "structure": [
      "本丸・二の丸・三の丸",
      "南郭・法幢院郭",
      "笹郭・勘介郭",
      "空堀・土塁"
    ],
    "present": [
      "遺構｜土塁・空堀",
      "歴史的建物｜進徳館",
      "後世の建造物・植樹"
    ]
  },
  "31": {
    "history": [
      "溝口秀勝",
      "溝口宣直",
      "溝口重雄",
      "溝口直候"
    ],
    "structure": [
      "本丸",
      "二の丸",
      "三の丸",
      "本丸表門・鉄砲櫓",
      "辰巳櫓・三階櫓"
    ],
    "present": [
      "現存｜本丸表門・旧二の丸隅櫓",
      "復元｜辰巳櫓・三階櫓"
    ],
    "years": [
      1598
    ],
    "layout": "groups"
  },
  "32": {
    "layout": "groups",
    "history": [
      "長尾為景・晴景・景虎",
      "上杉謙信",
      "上杉景勝",
      "堀氏"
    ],
    "structure": [
      "本丸周辺",
      "南三の丸",
      "御屋敷",
      "山麓総構",
      "堀・土塁"
    ],
    "present": [
      "遺構｜曲輪・堀・土塁",
      "後世｜春日山神社",
      "史跡整備"
    ],
    "related": []
  },
  "33": {
    "layout": "groups",
    "history": [
      "前田利長（1609年築城）",
      "前田利常",
      "1614年利長死去",
      "1615年一国一城令"
    ],
    "structure": [
      "本丸",
      "水堀",
      "馬出郭",
      "土橋",
      "石垣"
    ],
    "present": [
      "遺構｜水堀・土橋・石垣",
      "後世｜公園・博物館"
    ],
    "related": [
      35
    ]
  },
  "34": {
    "layout": "stepped",
    "history": [
      "能登畠山氏",
      "畠山義統・義総",
      "1577年｜上杉方",
      "1581年｜前田利家"
    ],
    "structure": [
      "本丸",
      "二の丸・三の丸",
      "桜馬場",
      "山麓城下",
      "七尾湾"
    ],
    "present": [
      "遺構｜本丸跡・桜馬場石垣",
      "関連史跡｜小丸山城"
    ]
  },
  "35": {
    "layout": "groups",
    "history": [
      "金沢御堂",
      "佐久間盛政",
      "1583年｜前田利家",
      "利長・利常",
      "加賀藩前田家"
    ],
    "structure": [
      "本丸・二の丸・三の丸",
      "石川門",
      "河北門・橋爪門",
      "菱櫓",
      "時代別の石垣"
    ],
    "present": [
      "現存｜石川門・三十間長屋",
      "復元｜菱櫓・五十間長屋・橋爪門続櫓（2001年）"
    ],
    "related": [
      33
    ]
  },
  "36": {
    "layout": "groups",
    "history": [
      "柴田勝豊",
      "安井家清",
      "青山氏・今村氏",
      "本多氏",
      "有馬氏"
    ],
    "structure": [
      "望楼型天守",
      "外観二重・内部三階",
      "石製瓦",
      "石垣"
    ],
    "present": [
      "現存｜天守",
      "1948年｜地震で倒壊",
      "1955年｜修復",
      "調査｜築城年代"
    ]
  },
  "37": {
    "layout": "groups",
    "history": [
      "朝倉孝景",
      "氏景・貞景",
      "四代孝景",
      "朝倉義景",
      "織田政権"
    ],
    "structure": [
      "上城戸・下城戸",
      "一乗谷川",
      "朝倉館・庭園",
      "家臣屋敷・町屋",
      "一乗城山"
    ],
    "present": [
      "遺構｜朝倉館跡・庭園",
      "復原｜町並",
      "展示｜博物館"
    ]
  },
  "38": {
    "layout": "stepped",
    "history": [
      "遠山氏",
      "秋山信友・おつやの方（伝承）",
      "織田方・森氏",
      "松平氏・丹羽氏"
    ],
    "structure": [
      "山上の本丸・曲輪",
      "六段壁",
      "井戸跡",
      "山麓の藩主邸"
    ],
    "present": [
      "遺構｜六段壁・本丸跡",
      "資料｜岩村歴史資料館",
      "城下町"
    ]
  },
  "39": {
    "layout": "stepped",
    "history": [
      "斎藤道三・義龍・龍興",
      "織田信長（1567年）",
      "織田信忠",
      "後続城主",
      "織田秀信（1600年）"
    ],
    "structure": [
      "山頂の城郭・石垣",
      "山麓居館",
      "巨石・庭園",
      "城下町"
    ],
    "present": [
      "復興｜天守（1956年）",
      "遺構｜山頂の石垣・山麓居館跡"
    ]
  },
  "40": {
    "layout": "groups",
    "history": [
      "後北条氏",
      "松田康長",
      "1590年｜豊臣政権による小田原攻め"
    ],
    "structure": [
      "本丸・二の丸",
      "西の丸",
      "岱崎出丸",
      "障子堀",
      "畝堀"
    ],
    "present": [
      "遺構｜土塁・堀",
      "保護整備｜芝生"
    ]
  },
  "41": {
    "layout": "nested",
    "history": [
      "今川氏",
      "徳川家康",
      "中村一氏",
      "内藤氏",
      "大御所家康",
      "徳川一門・城代"
    ],
    "structure": [
      "三重の堀",
      "本丸・天守台",
      "二の丸",
      "三の丸",
      "東御門・巽櫓"
    ],
    "present": [
      "遺構｜堀・石垣・天守台",
      "復元｜巽櫓・東御門"
    ],
    "related": [
      21
    ]
  },
  "42": {
    "layout": "stepped",
    "history": [
      "朝比奈氏・今川氏",
      "徳川方",
      "山内一豊（1590年）",
      "譜代諸家",
      "太田氏"
    ],
    "structure": [
      "城山・本丸",
      "二の丸・御殿",
      "天守",
      "逆川・城下町"
    ],
    "present": [
      "現存｜二の丸御殿",
      "木造復元｜天守（1994年）"
    ]
  },
  "43": {
    "layout": "stepped",
    "history": [
      "織田氏",
      "池田恒興",
      "豊臣政権期",
      "徳川政権期",
      "成瀬家"
    ],
    "structure": [
      "木曽川の断崖",
      "本丸",
      "南の曲輪群",
      "天守（三重四階・地下二階）"
    ],
    "present": [
      "現存｜国宝天守",
      "遺構｜石垣・空堀・旧曲輪"
    ]
  },
  "44": {
    "layout": "groups",
    "history": [
      "尾張徳川家",
      "義直",
      "宗春",
      "宗睦",
      "慶勝"
    ],
    "structure": [
      "本丸・大小天守",
      "本丸御殿",
      "二之丸",
      "西之丸",
      "御深井丸"
    ],
    "present": [
      "1945年｜天守・御殿焼失",
      "再建｜天守（1959年）",
      "復元｜本丸御殿（2018年）",
      "現存｜隅櫓"
    ]
  },
  "45": {
    "layout": "groups",
    "history": [
      "松平清康・広忠",
      "今川方",
      "徳川家康",
      "田中吉政",
      "本多・水野・松平諸家"
    ],
    "structure": [
      "本丸・二の丸",
      "堀・石垣",
      "乙川・伊賀川",
      "総構"
    ],
    "present": [
      "遺構｜堀・石垣・総構",
      "復興｜天守（1959年）"
    ]
  },
  "46": {
    "layout": "groups",
    "history": [
      "今川方・松平方",
      "武田方（1571年）",
      "徳川方（1573年）",
      "奥平氏"
    ],
    "structure": [
      "豊川・宇連川",
      "河岸段丘",
      "本丸・帯郭",
      "内堀・土塁"
    ],
    "present": [
      "遺構｜土塁・堀・本丸跡",
      "資料｜長篠城址史跡保存館・設楽原歴史資料館"
    ],
    "related": [
      45
    ]
  },
  "47": {
    "layout": "groups",
    "history": [
      "筒井定次（1585年）",
      "藤堂高虎（1608年）",
      "城代による管理"
    ],
    "structure": [
      "筒井期の本丸",
      "藤堂期の拡張",
      "高石垣",
      "城代屋敷"
    ],
    "present": [
      "遺構｜高石垣",
      "復興｜木造天守（1935年）",
      "遺構｜城代屋敷跡"
    ]
  },
  "48": {
    "layout": "groups",
    "history": [
      "蒲生氏郷（1588年）",
      "服部氏",
      "古田氏",
      "紀州藩領（1619年）"
    ],
    "structure": [
      "本丸・二の丸",
      "きたい丸",
      "隠居丸",
      "三の丸",
      "土居・水堀"
    ],
    "present": [
      "遺構｜石垣・曲輪",
      "現存｜御城番屋敷"
    ]
  },
  "49": {
    "layout": "groups",
    "history": [
      "浅井亮政",
      "浅井久政",
      "浅井長政",
      "1570年｜姉川",
      "1573年｜落城"
    ],
    "structure": [
      "小谷山の尾根・谷",
      "本丸",
      "山王丸",
      "大嶽",
      "清水谷"
    ],
    "present": [
      "遺構｜曲輪・土塁・石垣",
      "資料｜小谷城戦国歴史資料館"
    ],
    "related": [
      51
    ]
  },
  "50": {
    "layout": "groups",
    "history": [
      "井伊直政",
      "井伊直継",
      "井伊直孝",
      "井伊家歴代",
      "井伊直弼"
    ],
    "structure": [
      "彦根山",
      "三重の堀",
      "天秤櫓",
      "三重天守",
      "表御殿"
    ],
    "present": [
      "現存｜国宝天守・櫓",
      "復元｜表御殿",
      "庭園｜玄宮園"
    ],
    "related": [
      49
    ]
  },
  "51": {
    "history": [
      "織田信長（1576年築城開始）",
      "1577年｜楽市楽座",
      "1579年｜天主",
      "1582年｜本能寺の変後",
      "1585年｜廃城"
    ],
    "structure": [
      "山麓・大手道（直線部約180m）",
      "伝羽柴秀吉邸",
      "伝前田利家邸",
      "石塁・排水溝",
      "山上・天主台"
    ],
    "present": [
      "遺構｜石垣・礎石・天主台",
      "資料｜復元模型（現存天主ではない）",
      "調査｜発掘成果"
    ],
    "layout": "approach",
    "related": [
      52
    ],
    "years": [
      1576,
      1577,
      1579,
      1582,
      1585
    ],
    "keywords": [
      [
        "大手道",
        "百八十"
      ],
      [
        "羽柴"
      ],
      [
        "前田"
      ],
      [
        "石塁",
        "排水"
      ],
      [
        "天主"
      ]
    ]
  },
  "52": {
    "layout": "groups",
    "history": [
      "六角定頼",
      "六角承禎（義賢）",
      "六角義治",
      "1568年｜織田氏進出"
    ],
    "structure": [
      "伝本丸",
      "伝平井丸",
      "伝池田丸",
      "石塁",
      "寺院遺構"
    ],
    "present": [
      "遺構｜石垣・曲輪",
      "関連｜観音正寺",
      "推定施設は推定と表示"
    ],
    "related": [
      51
    ]
  },
  "53": {
    "layout": "groups",
    "history": [
      "徳川家康",
      "秀忠・家光",
      "1626年｜後水尾天皇行幸",
      "家茂・慶喜",
      "1867年｜大政奉還",
      "二条離宮"
    ],
    "structure": [
      "外堀・内堀",
      "本丸・二の丸",
      "唐門",
      "二の丸御殿",
      "庭園"
    ],
    "present": [
      "現存｜国宝二の丸御殿",
      "移築｜本丸御殿（桂宮御殿）",
      "現存｜唐門・庭園"
    ],
    "related": [
      21
    ]
  },
  "54": {
    "layout": "groups",
    "history": [
      "豊臣秀吉",
      "豊臣秀頼",
      "1615年｜落城",
      "1620年｜徳川再築",
      "幕府直轄"
    ],
    "structure": [
      "徳川期の堀・石垣",
      "地中の豊臣期石垣",
      "天守台",
      "昭和の再建天守"
    ],
    "present": [
      "遺構｜地上の徳川期石垣",
      "再建｜天守（1931年）",
      "展示｜豊臣石垣館（2025年）"
    ],
    "related": [
      59
    ]
  },
  "55": {
    "layout": "groups",
    "history": [
      "後醍醐天皇",
      "楠木正成",
      "鎌倉幕府との対立",
      "1333年｜幕府滅亡",
      "南北朝へ"
    ],
    "structure": [
      "金剛山の斜面",
      "四の丸",
      "二の丸",
      "主郭",
      "曲輪・急斜面"
    ],
    "present": [
      "遺構｜四の丸などの平坦地",
      "後世｜千早神社・史跡標識"
    ]
  },
  "56": {
    "layout": "groups",
    "history": [
      "太田垣氏",
      "羽柴秀吉方の但馬支配",
      "羽柴秀長・桑山重晴",
      "赤松広秀",
      "1600年｜廃城"
    ],
    "structure": [
      "山頂・天守台",
      "本丸・二の丸・三の丸",
      "北千畳・南千畳",
      "石垣・隅部の石組み"
    ],
    "present": [
      "遺構｜石垣・天守台",
      "保存修理",
      "城下町"
    ],
    "related": [
      57
    ]
  },
  "57": {
    "layout": "nested",
    "history": [
      "松井松平氏",
      "藤井松平氏",
      "形原松平氏",
      "青山氏（1748年）"
    ],
    "structure": [
      "本丸・二の丸",
      "三の丸",
      "内堀・外堀",
      "角馬出",
      "天守台・大書院"
    ],
    "present": [
      "遺構｜堀・石垣・馬出",
      "木造復元｜大書院（2000年）",
      "城下の武家屋敷"
    ]
  },
  "58": {
    "layout": "groups",
    "history": [
      "小笠原忠真",
      "戸田松平氏",
      "大久保氏",
      "藤井松平氏",
      "本多氏",
      "松平氏"
    ],
    "structure": [
      "本丸・二の丸・三の丸",
      "天守台",
      "巽櫓・坤櫓",
      "堀・高石垣"
    ],
    "present": [
      "現存｜巽櫓・坤櫓",
      "遺構｜石垣・堀",
      "復元｜土塀"
    ]
  },
  "59": {
    "layout": "groups",
    "history": [
      "池田輝政（1600年）",
      "本多忠政（1617年）",
      "後続城主"
    ],
    "structure": [
      "大天守（五重六階）",
      "三つの小天守",
      "渡櫓",
      "西の丸",
      "堀"
    ],
    "present": [
      "現存｜天守群・西の丸",
      "保存修理",
      "世界遺産"
    ]
  },
  "64": {
    "layout": "groups",
    "history": [
      "堀尾氏",
      "京極忠高",
      "松平直政",
      "松平家歴代"
    ],
    "structure": [
      "本丸・二之丸",
      "外曲輪",
      "天守",
      "通し柱・包板",
      "天守内井戸"
    ],
    "present": [
      "現存｜国宝天守",
      "保存修理｜1950〜1955年",
      "資料｜祈祷札"
    ],
    "related": [
      65
    ]
  },
  "65": {
    "layout": "stepped",
    "history": [
      "尼子経久",
      "尼子晴久",
      "尼子義久（1566年開城）",
      "毛利・吉川・堀尾氏"
    ],
    "structure": [
      "山頂本丸・二ノ丸・三ノ丸",
      "山中御殿平",
      "花ノ壇",
      "千畳平",
      "石垣"
    ],
    "present": [
      "遺構｜山頂・山麓の曲輪",
      "石垣",
      "史跡整備"
    ]
  },
  "66": {
    "history": [
      "吉見氏",
      "坂崎直盛（1601年）",
      "亀井政矩（1617年）"
    ],
    "structure": [
      "本城（本丸・二の丸）",
      "太鼓丸・人質櫓",
      "大手道",
      "織部丸",
      "山麓の藩庁"
    ],
    "present": [
      "遺構｜山上の石垣",
      "山麓｜馬場先櫓・物見櫓",
      "城下町"
    ],
    "years": [
      1601
    ],
    "layout": "stepped",
    "keywords": [
      [
        "本城",
        "本丸",
        "二の丸"
      ],
      [
        "太鼓丸",
        "人質櫓"
      ],
      [
        "大手道"
      ],
      [
        "織部丸"
      ],
      [
        "山麓"
      ]
    ]
  },
  "67": {
    "history": [
      "森家4代",
      "松平家9代"
    ],
    "structure": [
      "本丸",
      "二の丸",
      "三の丸",
      "門・櫓・天守跡"
    ],
    "present": [
      "遺構｜石垣・天守跡",
      "復元｜備中櫓（2005年）"
    ],
    "years": [
      1604
    ],
    "layout": "stepped",
    "keywords": [
      [
        "本丸"
      ],
      [
        "二の丸"
      ],
      [
        "三の丸"
      ],
      [
        "天守",
        "櫓",
        "門"
      ]
    ]
  },
  "68": {
    "layout": "groups",
    "history": [
      "小堀氏の修築関与",
      "池田氏",
      "水谷勝隆・勝宗",
      "安藤氏",
      "板倉氏"
    ],
    "structure": [
      "大松山",
      "天神の丸",
      "小松山",
      "前山",
      "近世の天守部"
    ],
    "present": [
      "現存｜天守・二重櫓・土塀",
      "保存修理",
      "復元施設"
    ],
    "related": [
      69,
      70
    ]
  },
  "69": {
    "layout": "groups",
    "history": [
      "古代の山城",
      "築城主体は推定",
      "個別城主は不明",
      "発掘による研究"
    ],
    "structure": [
      "城壁（約2.8km）",
      "城門4か所",
      "水門6か所",
      "版築土塁",
      "山上の城域"
    ],
    "present": [
      "遺構｜城壁・水門跡",
      "復元｜西門・角楼",
      "資料｜展示施設"
    ]
  },
  "70": {
    "layout": "stepped",
    "history": [
      "宇喜多氏",
      "小早川氏",
      "池田忠継・忠雄",
      "池田光政・綱政",
      "池田家歴代"
    ],
    "structure": [
      "不等辺五角形の天守平面",
      "本丸上段・中段・下段",
      "月見櫓・西手櫓",
      "石垣"
    ],
    "present": [
      "現存｜月見櫓・西手櫓",
      "遺構｜石垣",
      "再建｜天守（1966年）"
    ]
  },
  "77": {
    "history": [
      "生駒親正・生駒氏4代",
      "1640年｜生駒騒動",
      "1642年｜松平頼重",
      "高松松平氏11代"
    ],
    "structure": [
      "本丸・二の丸",
      "三の丸・桜の馬場",
      "北の丸・東の丸",
      "内堀・中堀・外堀",
      "月見櫓・水手御門",
      "瀬戸内海"
    ],
    "present": [
      "現存｜月見櫓・渡櫓・水手御門・艮櫓",
      "遺構｜天守台",
      "近代建築｜披雲閣（1917年）"
    ],
    "layout": "coast",
    "years": [
      1587,
      1588
    ],
    "keywords": [
      [
        "本丸",
        "二の丸"
      ],
      [
        "三の丸",
        "桜の馬場"
      ],
      [
        "北の丸",
        "東の丸"
      ],
      [
        "内堀",
        "中堀",
        "外堀"
      ],
      [
        "月見櫓",
        "水手御門"
      ],
      [
        "海"
      ]
    ]
  },
  "80": {
    "history": [
      "河野通信・通有（前史）",
      "河野通盛",
      "後期河野氏"
    ],
    "structure": [
      "外堀",
      "内堀",
      "本壇・中央丘陵",
      "家臣・上級武士の居住区",
      "土塁・排水溝"
    ],
    "present": [
      "遺構｜堀・土塁・地形",
      "展示｜発掘遺物・土塁断面",
      "復元｜武家屋敷"
    ],
    "years": [
      1585
    ],
    "layout": "nested",
    "keywords": [
      [
        "外堀"
      ],
      [
        "内堀"
      ],
      [
        "本壇",
        "丘陵"
      ],
      [
        "居住区"
      ],
      [
        "土塁",
        "排水溝"
      ]
    ]
  },
  "91": {
    "history": [
      "松倉氏",
      "高力氏",
      "松平氏",
      "戸田氏",
      "松平氏（再入封）"
    ],
    "structure": [
      "本丸",
      "二の丸",
      "三の丸",
      "内堀・外郭・帯曲輪",
      "五層天守"
    ],
    "present": [
      "遺構｜堀・石垣",
      "再建｜西櫓（1960年）",
      "再建｜天守（1964年）"
    ],
    "years": [],
    "relatedNames": [
      "原城"
    ],
    "layout": "linear",
    "direction": "南北に並ぶ主要曲輪（順序の概念）",
    "keywords": [
      [
        "本丸"
      ],
      [
        "二の丸"
      ],
      [
        "三の丸"
      ],
      [
        "内堀",
        "外郭",
        "帯曲輪"
      ],
      [
        "天守"
      ]
    ]
  },
  "92": {
    "layout": "groups",
    "history": [
      "加藤清正",
      "加藤忠広",
      "細川忠利",
      "細川家",
      "1877年｜西南戦争"
    ],
    "structure": [
      "大小天守",
      "本丸・二の丸",
      "宇土櫓",
      "時代別の石垣"
    ],
    "present": [
      "再建｜天守（1960年）",
      "2016年｜地震被害",
      "2021年｜天守復旧",
      "保存修理｜宇土櫓"
    ]
  },
  "95": {
    "history": [
      "志賀氏",
      "中川秀成",
      "中川氏"
    ],
    "structure": [
      "東の郭",
      "本丸",
      "二の丸",
      "三の丸",
      "西の丸・大手門"
    ],
    "present": [
      "遺構｜大手門跡・高石垣",
      "遺構｜曲輪・御殿跡"
    ],
    "years": [
      1593,
      1594,
      1596
    ],
    "layout": "linear",
    "direction": "東から西へ",
    "keywords": [
      [
        "東側",
        "志賀"
      ],
      [
        "本丸"
      ],
      [
        "二の丸"
      ],
      [
        "三の丸"
      ],
      [
        "西の丸",
        "大手門"
      ]
    ]
  },
  "100": {
    "layout": "groups",
    "history": [
      "第一尚氏",
      "第二尚氏",
      "1609年｜薩摩侵攻",
      "1879年｜沖縄県設置"
    ],
    "structure": [
      "内郭・外郭",
      "御庭・正殿",
      "北殿・南殿",
      "御内原",
      "京の内"
    ],
    "present": [
      "1945年｜焼失",
      "1992年｜復元",
      "2019年｜火災",
      "2026年｜正殿の復元"
    ],
    "related": [
      98,
      99
    ]
  }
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
    const history=/歴代|城主|歴史の転換点/.test(title),structure=/構造|縄張り/.test(title),present=/現在|現存/.test(title);
    const chapter=history?'history':structure?'structure':present?'present':null;
    const labels=chapter&&v[chapter]||[];
    const atlas=(source.visualAtlas||[]).filter(r=>Number(r.number)===num&&(r.kind==='timeline'?(r.scene===5?'present':'history'):'structure')===chapter).map(r=>({...r}));
    const dateEvents=[...s.narration.matchAll(/(?:^|[^0-9])([1-9][0-9]{2,3})年/g)].map(m=>Number(m[1]));
    const mapEvents=(history||/築城/.test(title))&&num!==1&&num!==2&&num!==3&&num<98?[...new Set([...(v.years||[]),...dateEvents])].filter(y=>y>=1467&&y<=1615&&s.narration.includes(String(y)+'年')):[];
    for(const y of mapEvents)years.add(y);
    return {title,text:s.narration,sites:[old.name],sources:s.sources.map(u=>['この場面の参照資料',u]),visual:present?'photo':structure||history?'study':'location',focus:[num,...(i===0||i===1?v.related||[]:[])],relatedNames:i===0||i===1||i===lesson.scenes.length-1?v.relatedNames||[]:[],visualPlan:s.visualPlan||'',...(atlas.length?{atlas}:{}),plannedStart:s.startSeconds,plannedEnd:s.endSeconds,mapEvents,dateEvents:[...new Set(dateEvents)],studyCard:labels.length?{type:chapter,labels,layout:chapter==='structure'?(v.layout||'groups'):'cards',direction:v.direction||'',keywords:chapter==='structure'?(v.keywords||[]):[]}:null};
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

function resolveAuthored(docs){
 const m=new Map(),priority=l=>String(l.status||'').startsWith('source-reviewed')?2:String(l.status||'').startsWith('source-informed')?1:0,alternatives=[];
 for(const {file,doc} of docs){if(doc.schema!==1||!Array.isArray(doc.lessons))throw Error('Invalid authored source '+file);for(const l of doc.lessons){
  const previous=m.get(l.number);if(!previous){m.set(l.number,{file,l});continue}
  if(JSON.stringify(previous.l.scenes)===JSON.stringify(l.scenes))continue;
  const a=priority(previous.l),b=priority(l);const choose=b>a||(b===a&&((l.sourceUrls||[]).length>(previous.l.sourceUrls||[]).length||((l.sourceUrls||[]).length===(previous.l.sourceUrls||[]).length&&Number(l.characters||0)>Number(previous.l.characters||0))));
  const chosen=choose?{file,l}:previous,other=choose?previous:{file,l};m.set(l.number,chosen);alternatives.push({number:l.number,chosen:chosen.file,retained:other.file});
 }}
 return {schema:1,lessons:[...m.values()].map(x=>x.l).sort((a,b)=>a.number-b.number),alternatives};
}
function readAuthored(dir,pinned=null){
 const p=path.join(dir,'expanded-scripts.json'),docs=[...(fs.existsSync(p)?[p]:[]),...fs.readdirSync(dir).filter(n=>/^editorial-batch-.*\.json$/.test(n)).sort().map(n=>path.join(dir,n))];
 const chosen=pinned?pinned.map(n=>path.join(ROOT,n)):docs;
 if(chosen.length===1&&path.basename(chosen[0])==='release-castle-scripts.json')return JSON.parse(fs.readFileSync(chosen[0],'utf8'));
 return resolveAuthored(chosen.map(file=>({file:path.basename(file),doc:JSON.parse(fs.readFileSync(file,'utf8'))})));
}
function readInputs(app,pinned=null){const w={};new Function('window',fs.readFileSync(path.join(ROOT,'data.js'),'utf8'))(w);return applyAuthored(compile(JSON.parse(fs.readFileSync(path.join(ROOT,SEED),'utf8')),extract(app),w.CASTLES),readAuthored(path.join(ROOT,'lecture-support'),pinned))}
function run(mode='--audit',num){
 const p=path.join(ROOT,'app.js'),app=fs.readFileSync(p,'utf8'),pinFile=path.join(ROOT,'lecture-support','integration-audit.json'),pinned=fs.existsSync(path.join(ROOT,'lecture-support','release-castle-scripts.json'))?['lecture-support/release-castle-scripts.json']:mode==='--check'&&fs.existsSync(pinFile)?JSON.parse(fs.readFileSync(pinFile,'utf8')).sourceBatches:null,r=readInputs(app,pinned),match=/^ const CASTLE_100_LECTURES=.*;$/m,rendered=' const CASTLE_100_LECTURES='+JSON.stringify(r.dataset)+';';
 if(!match.test(app))throw Error('Missing output anchor');
 if(mode==='--apply'){const next=app.replace(match,()=>rendered);new Function(next);fs.writeFileSync(p,next);console.log('Generated 100 storyboards. Regenerate release integrity manifest before publishing.')}
 else if(mode==='--check'){if(app.match(match)[0]!==rendered)throw Error('Generated storyboards are stale')}
 else if(mode==='--storyboard'){const x=r.dataset[Number(num)];if(!x)throw Error('Unknown castle number');console.log(JSON.stringify(x,null,2));return}
 else if(mode!=='--audit')throw Error('Use --audit, --check, --apply or --storyboard NUMBER');
 console.log(JSON.stringify({targetSeconds:300,castles:r.audit.length,scenes:r.audit.reduce((s,x)=>s+x.scenes,0),durationReview:r.audit.filter(x=>x.needsDurationReview).length,minCharacters:Math.min(...r.audit.map(x=>x.characters)),maxCharacters:Math.max(...r.audit.map(x=>x.characters)),averageCharacters:Math.round(r.audit.reduce((s,x)=>s+x.characters,0)/100),minEstimatedSeconds:Math.min(...r.audit.map(x=>x.estimatedSeconds)),maxEstimatedSeconds:Math.max(...r.audit.map(x=>x.estimatedSeconds)),details:r.audit},null,2));
}
if(require.main===module)run(process.argv[2],process.argv[3]);
module.exports={compile,extract,duration,readInputs,applyAuthored,readAuthored};
