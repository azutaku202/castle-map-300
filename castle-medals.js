/* Local medals: count current records, not map coloring or plans. */
(function(root){'use strict';
const prefectures=["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];
const tenshu=[4,29,36,43,50,59,64,68,78,81,83,84];
function legacyCatalogue(castles){
 const d=(id,name,metric,target,tier,category,description,shape='castle',derived=true,hidden=false)=>({id,name,metric,target,tier,category,description,shape,derived,hidden});
 const defs=[d('first','初登城','jp',1,'bronze','城巡り','日本の名城を1城訪問'),d('ten','城巡りの旅人','jp',10,'bronze','城巡り','日本の名城を10城訪問'),d('fifty','城巡りの達人','jp',50,'silver','城巡り','日本の名城を50城訪問'),d('hundred','日本100名城制覇','g1',100,'gold','城巡り','日本100名城の全100城を訪問','seal'),d('continued','続100名城制覇','g2',100,'gold','城巡り','続日本100名城の全100城を訪問','seal'),d('two-hundred','二百名城制覇','jp',200,'legend','城巡り','日本100名城・続100名城をすべて訪問','crown'),d('tenshu','天守巡礼','tenshu',12,'gold','城巡り','現存十二天守をすべて訪問'),d('pref','全国踏破','pref',47,'legend','地域','47都道府県で収録名城の訪問記録を登録','seal'),d('mountain','山城探訪','mountain',10,'silver','城の種類','山城に分類された名城を10城訪問'),d('sea','海城探訪','sea',Math.max(1,castles.filter(c=>c.group!==3&&c.kind==='海城').length),'silver','城の種類','海城に分類された収録名城をすべて訪問'),d('museum','史料探訪','museum',10,'silver','史料・収集','10城で資料館見学を記録','book'),d('gojoin','御城印収集家','gojoin',25,'gold','史料・収集','御城印の取得を25城で記録（公式御城印ではない記念章）','seal'),d('stamp','印章巡礼','stamp',50,'gold','史料・収集','公式等のスタンプ取得を50城で記録','seal'),d('europe-first','欧州城郭への旅','g3',1,'bronze','欧州','収録欧州城郭を1城訪問'),d('europe-ten','欧州城郭探訪','g3',10,'silver','欧州','収録欧州城郭を10城訪問'),d('europe-all','欧州城郭制覇','g3',100,'legend','欧州','収録欧州城郭100城を訪問','crown'),d('merge-first','築城の陣 初挑戦','merge-complete',1,'bronze','築城の陣','城ゲームを1回最後までプレイ','castle',false),d('merge-1000','築城の陣 名手','merge-score',1000,'silver','築城の陣','完了したプレイで1000点以上','castle',false),d('merge-5000','築城の陣 匠','merge-score',5000,'gold','築城の陣','完了したプレイで5000点以上','crown',false),d('merge-top','双姫路城','merge-max',1,'legend','築城の陣','最大段階の城同士を合体','castle',false,true)];
 for(const [i,p] of prefectures.entries()){const count=castles.filter(c=>c.group!==3&&c.area===p).length;if(count)defs.push(d('region-'+(i+1),p+'の名城巡り','region-'+(i+1),count,'silver','地域',p+'の単独都道府県表記の収録名城 '+count+'城をすべて訪問','seal'))}return defs;
}
function legacyMetrics(castles,records){const cs=castles.filter(c=>records?.[c.id]?.visited===true),jp=cs.filter(c=>c.group===1||c.group===2),r={jp:jp.length,g1:cs.filter(c=>c.group===1).length,g2:cs.filter(c=>c.group===2).length,g3:cs.filter(c=>c.group===3).length,tenshu:tenshu.filter(id=>records?.[id]?.visited===true).length,pref:new Set(jp.filter(c=>prefectures.includes(c.area)).map(c=>c.area)).size,mountain:jp.filter(c=>c.kind==='山城').length,sea:jp.filter(c=>c.kind==='海城').length,museum:castles.filter(c=>records?.[c.id]?.facility===true).length,gojoin:castles.filter(c=>c.group!==3&&records?.[c.id]?.['g御']===true).length,stamp:castles.filter(c=>records?.[c.id]?.stamp===true).length};for(const [i,p] of prefectures.entries())r['region-'+(i+1)]=jp.filter(c=>c.area===p).length;return r}

// A medal collection is a reproducible, ID-based checklist of the app's registered records.
// Historical themes are selected holdings/residences, not an assertion that every site in history is known.
const CASTLE_ASSOC='https://jokaku.jp/business/castles-search/';
const DATE_HISTORY='https://www.city.fukushima-date.lg.jp/soshiki/87/141.html';
const DATE_BRANCH='https://ci.nii.ac.jp/ncid/BN02678894?l=ja';
const DATE_YOUGAI='https://tabi.jtb.or.jp/res/030037-';
const DATE_MAP='https://jmapps.ne.jp/scm/det.html?data_id=8033';
const DATE_TATE='https://kunishitei.bunka.go.jp/heritage/detail/401/00003928';
const DATE_YONE='https://sengoku.oki-tama.jp/dte48/';
const MIKAWA='https://aichinow.pref.aichi.jp/';
const SEKIGAHARA='https://sekigahara.pref.gifu.lg.jp/';
const NOBUNAGA='https://www.nagoyajo.city.nagoya.jp/learn/history/zenshi/';
const dateMain=[8,109,'Q2968298','Q2655947','site-fukushima','site-koori-nishiyama','site-yanagawa-date','site-wakabayashi','dir-bunka-401-00003928','dir-medal-date-takako','dir-medal-date-awano'];
const dateBranches=[83,'dir-JMH-045012-0029','dir-JMH-043222-0009','dir-JMH-382035-0044','dir-medal-date-tome','dir-medal-date-watari','dir-medal-date-mizusawa','dir-medal-date-iwayado','dir-medal-date-kawasaki'];
const dateYougai=['dir-medal-date-iwayado','dir-medal-date-hitokabe','dir-medal-date-kamikuchinai','dir-JMH-033812-0021','dir-medal-date-mizusawa','dir-medal-date-takashimizu','dir-medal-date-miyazawa','dir-medal-date-sanuma','Q2655947','dir-medal-date-tome','dir-JMH-045012-0029','dir-medal-date-fudodo','dir-medal-date-iwanuma','dir-tourist-14','dir-medal-date-kawasaki','dir-medal-date-kakuda','dir-JMH-043419-0022','dir-medal-date-hirasawa','dir-medal-date-watari','dir-medal-date-sakamoto','dir-medal-date-shinchi'];
const dateVassals=[105,...dateYougai,'site-shiraoi-jinya'];
const nobunaga=['dir-medal-nobunaga-nagono','Q1357421',149,39,51];
const mikawa=[45,'dir-JMH-232122-0006','dir-JMH-232025-0250','dir-JMH-232114-0252','dir-JMH-232114-0251','dir-JMH-232114-0250','dir-JMH-232149-0081','dir-JMH-232149-0033','dir-JMH-232122-0061'];
// 1600 affiliation: principal residences/holdings of selected commanders at the time,
// not later castles awarded following the battle. Fushimi is a Tokugawa defensive base.
const east1600=[21,'Q1196273',10,122,42,'Q1357421','Q11669745',148,92,76,191]; // 1600 bases or holdings: not all eastern commanders
const west1600=[54,70,73,144,39,12,109,'dir-tourist-132','dir-bunka-401-2837','Q2970111'];
const themes=[
 ['nobunaga','信長の居城オールスター','武将・居城','mokko','legend',nobunaga,'名古屋城公式の前史に記載された信長の主要な五つの居城。那古野・清須・小牧山・岐阜・安土。二条御所等の京都滞在拠点と出生地諸説の勝幡城は別扱い',[NOBUNAGA]],
 ['oda-origin','尾張織田の黎明','武将・居城','mokko','gold',[...nobunaga,43,'Q846681','dir-JMH-232203-0022','dir-municipal-JMH-232157-0005'],'織田一族の本拠・分家の城と信長ゆかりの初期城郭',[NOBUNAGA,CASTLE_ASSOC]],
 ['mikawa','三河徳川・松平一族','武将・居城','aoi','legend',mikawa,'岡崎・安祥・岩津と三河松平一族の城館。支族の居城を含む',[MIKAWA]],
 ['ieyasu','家康の天下への道','武将・居城','aoi','legend',[45,148,41,21,53,'Q1196273',44,149],'家康の主要な居城・築城・戦時本拠を巡る（時期の違いを含む）',[CASTLE_ASSOC]],
 ['tokugawa-three','徳川御三家','武将・居城','aoi','gold',[44,62,14],'尾張・紀州・水戸の御三家の居城',[CASTLE_ASSOC]],
 ['date-main','奥州伊達・歴代の本拠','武将・居城','bamboo','legend',dateMain,'本家の歴代拠点・政宗らの居城。高子岡城・粟野大館は初期居館の伝承地として区別',[DATE_HISTORY,DATE_TATE]],
 ['date-branches','伊達一門・分家巡礼','武将・居城','bamboo','gold',dateBranches,'宇和島・吉田などの分家、仙台藩一門の城館・陣屋',[DATE_BRANCH,CASTLE_ASSOC]],
 ['date-yougai','仙台藩 二十一要害完全踏破','武将・居城','bamboo','legend',dateYougai,'基本とされる21要害を全件登録（時期により数は変動）。所在地・立入可否未確認の史跡を含む',[DATE_YOUGAI,DATE_BRANCH,DATE_MAP]],
 ['date-vassals','仙台藩・要害と北辺','武将・居城','bamboo','gold',dateVassals,'白石城・全21要害・仙台藩白老元陣屋',[DATE_YOUGAI,DATE_MAP,'https://www.town.shiraoi.hokkaido.jp/docs/page2013012200588.html']],
 ['date-all','オール伊達・完全踏破','武将・居城','bamboo','legend',[...dateMain,...dateBranches,...dateVassals],'収録した伊達本家・一門・分家・全21要害・仙台藩陣屋の完全踏破。所・在所・置賜の城館・未発見の遺跡を含む史上の全城館制覇ではない',[DATE_HISTORY,DATE_BRANCH,DATE_TATE,DATE_YONE,DATE_YOUGAI,DATE_MAP]],
 ['takeda','甲斐武田の旗','武将・居城','diamond','legend',[24,127,128,26,30,146,147,150,'site-katsunuma','site-oyama-totomi'],'武田一族・武田方の城と支配期の城',[CASTLE_ASSOC]],
 ['uesugi','上杉・越後から米沢','武将・居城','moon','gold',[32,109,133,34,135,'Q11535106','site-yanagawa-date'],'上杉方の居城・支配拠点を巡る',[CASTLE_ASSOC]],
 ['hojo','相模北条・関東の守り','武将・居城','scales','legend',[23,22,40,18,123,125,145,17,'Q11664100'],'後北条氏の本拠・支城・初期拠点',[CASTLE_ASSOC]],
 ['sanada','六文銭の道','武将・居城','coins','gold',[27,26,115,116,117,'site-toishi'],'真田一族の城と武田方時代からの関連拠点',[CASTLE_ASSOC]],
 ['hideyoshi','豊臣・天下統一','武将・居城','paulownia','legend',[54,'Q1013195',126,87,'Q1196273'],'秀吉の主要な居城・征伐の拠点',[CASTLE_ASSOC]],
 ['hideyori','豊臣の終章','武将・居城','paulownia','silver',[54,'Q11559695'],'豊臣家と淀殿にゆかりのある城（現在の淀城は近世の城跡。地名の関連として扱う）',[CASTLE_ASSOC]],
 ['akechi','明智光秀の道','武将・居城','flower','gold',[158,'Q1037429','Q10928494','Q2970702'],'光秀の居城・細川氏と本能寺の変後の関連拠点',[CASTLE_ASSOC]],
 ['mori','毛利の中国路','武将・居城','stars','legend',[72,73,75,65,74,'site-kikkawa-motoharu',173,172,'Q2969919'],'毛利本家・吉川・小早川の本拠と拠点',[CASTLE_ASSOC]],
 ['kuroda','黒田官兵衛・長政','武将・居城','wave','gold',[85,191,59,'site-gochaku','Q2970111'],'黒田家の居城・官兵衛の前半生に関連する城郭',[CASTLE_ASSOC]],
 ['todo','藤堂高虎の築城巡り','武将・居城','fan','gold',[47,79,83,82,152,155],'高虎の居城・築城・改修に関わる城',[CASTLE_ASSOC]],
 ['maeda','加賀前田の城','武将・居城','flower','gold',[35,33,34,134,'site-komatsu'],'前田家の居城・支配期の城',[CASTLE_ASSOC]],
 ['shimazu','島津の南九州','武将・居城','cross','gold',[97,96,196,197,198,'site-izumi-fumoto'],'島津氏および関連支配拠点・麓',[CASTLE_ASSOC]],
 ['chosokabe','長宗我部の四国','武将・居城','flower','gold',[180,176,'site-aki'],'長宗我部氏の本拠・支配拠点',[CASTLE_ASSOC]],
 ['chosokabe-battle','四国の争覇','合戦・時代','banner','gold',[180,176,175,76,177,77,78,79,80,84],'戦国末から近世初頭の四国の主要城郭',[CASTLE_ASSOC]],
 ['miyoshi','三好の畿内','武将・居城','diamond','gold',[159,160,175],'三好氏の本拠・主要拠点',[CASTLE_ASSOC]],
 ['asakura','越前朝倉','武将・居城','stars','silver',[37,'Q11646283'],'一乗谷と朝倉方の金ヶ崎城',[CASTLE_ASSOC]],
 ['azai','浅井の北近江','武将・居城','banner','silver',[49,156],'浅井氏の本拠と浅井支配期の鎌刃城',[CASTLE_ASSOC]],
 ['nanbu','南部一族','武将・居城','crane','gold',[5,6,104,'site-sannohe','site-seijuji','Q994058','site-hanamaki'],'南部氏本家・一族・藩の拠点',[CASTLE_ASSOC]],
 ['satake','佐竹の軌跡','武将・居城','fan','silver',[14,9,'Q11542748'],'佐竹氏の居城と秋田藩の城',[CASTLE_ASSOC]],
 ['mogami','最上の出羽','武将・居城','banner','silver',[10,108,'Q847251','site-hasedo'],'最上氏の居城・支配拠点と長谷堂城',[CASTLE_ASSOC]],
 ['amago','尼子の山陰','武将・居城','mountain','silver',[65,63,66],'尼子氏の本拠と山陰の争覇に関わる城（攻防を含む）',[CASTLE_ASSOC]],
 ['ukita','宇喜多の備前','武将・居城','flower','silver',[70,68],'宇喜多氏の本拠・勢力圏の関連城',[CASTLE_ASSOC]],
 ['otomo','大友の豊後','武将・居城','cross','silver',[193,94,95],'豊後の大友氏とその時代の関連城',[CASTLE_ASSOC]],
 ['ikoma','讃岐生駒','武将・居城','wave','gold',[77,78,177],'生駒氏の居城・支城',[CASTLE_ASSOC]],
 ['hosokawa','細川の軌跡','武将・居城','stars','gold',[175,'Q10856308','Q11455035',181,191,92,190],'細川氏の戦国・近世の拠点（複数系統）',[CASTLE_ASSOC]],
 ['ii','井伊家の城','武将・居城','banner','gold',[16,50,'Q11669745'],'井伊直政から彦根井伊家への道',[CASTLE_ASSOC]],
 ['east','関ヶ原・東軍の城','合戦・時代','east-banner','legend',east1600,'1600年の東軍方主要武将の居城・軍事拠点を選定。戦後の転封先は原則含めない',[SEKIGAHARA,CASTLE_ASSOC]],
 ['west','関ヶ原・西軍の城','合戦・時代','west-banner','legend',west1600,'1600年の西軍方主要武将の居城・軍事拠点を選定。佐和山・大垣・会津などを含む',[SEKIGAHARA,CASTLE_ASSOC]],
 ['sekigahara','天下分け目・両陣営','合戦・時代','crossed','legend',[...east1600,...west1600],'東軍・西軍の選定対象城をすべて訪問',[SEKIGAHARA]],
 ['odawara','小田原征伐','合戦・時代','scales','gold',[23,22,40,18,118,126,123,125],'1590年の小田原征伐と北条方の関連城郭',[CASTLE_ASSOC]],
 ['nagashino','長篠・武田徳川','合戦・時代','crossed','gold',[46,150,'Q849200',45,24,127],'長篠合戦前後の両勢力の関連城',[CASTLE_ASSOC]],
 ['honnoji','本能寺の変と山崎','合戦・時代','flower','gold',[51,'Q10928494','Q2970702','Q1037429',158,54],'本能寺の変・山崎の戦い・その後の勢力再編に関する城',[CASTLE_ASSOC]],
 ['ishiyama','織田・畿内統一','合戦・時代','mokko','gold',[54,159,160,'Q7496432',43,39,51],'織田の時代の畿内関連城と信長本拠',[CASTLE_ASSOC]],
 ['boshin','戊辰戦争の城','合戦・時代','banner','legend',[2,12,11,13,8,9,'Q11652026','site-tate','Q2688247','Q1036851','site-fukushima'],'戊辰戦争・箱館戦争の主要城郭と関係拠点',[CASTLE_ASSOC]],
 ['genpei','源平・鎌倉への道','合戦・時代','wave','gold',[15,120,'site-kawagoe-yakata','site-yashima'],'源平から鎌倉武士の時代の関連史跡',[CASTLE_ASSOC]],
 ['nanbokucho','南北朝の城','合戦・時代','banner','gold',[55,'Q17213418',5,15,153],'南北朝期の楠木・南部・足利・北畠に関連する城郭',[CASTLE_ASSOC]],
 ['ancient','古代の防衛線','合戦・時代','sun','legend',[7,107,69,86,182,184,186,189,'site-shiwa','site-isawa','site-yashima'],'古代の城柵・山城・防衛施設',[CASTLE_ASSOC]],
 ['ryukyu','琉球グスク巡礼','地域史','sun','legend',[98,99,100,199,200,'Q2968342','Q30926451'],'琉球の収録グスク（主要7地点）',[CASTLE_ASSOC]],
 ['ainu','北のチャシを巡る','地域史','mountain','gold',[1,...[]],'収録チャシの訪問。下記の全チャシ章も参照',[CASTLE_ASSOC]],
 ['matsumae','道南・松前の城館','地域史','wave','gold',[3,101,102,'site-hanazawa','site-suzaki','site-tate'],'道南の城館と松前藩・蠣崎氏に関係する史跡',[CASTLE_ASSOC]],
 ['murakami','村上水軍と海の城','地域史','wave','gold',[178,'site-innoshima','Q2969919',79],'瀬戸内海の水軍・海上交通に関連する城',[CASTLE_ASSOC]],
 ['edo','江戸幕府・将軍の城','合戦・時代','aoi','gold',[21,53,44,54,41,124,57],'幕府・将軍家の居城や天下普請・防衛施設',[CASTLE_ASSOC]]
];
const regions=[
 ['hokkaido','北海道',['北海道']],['tohoku','東北',['青森県','岩手県','宮城県','秋田県','山形県','福島県']],['kanto','関東',['茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県']],['koshinetsu','甲信越',['新潟県','山梨県','長野県']],['hokuriku','北陸',['富山県','石川県','福井県']],['tokai','東海',['岐阜県','静岡県','愛知県','三重県']],['kinki','近畿',['滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県']],['chugoku','中国',['鳥取県','島根県','岡山県','広島県','山口県']],['shikoku','四国',['徳島県','香川県','愛媛県','高知県']],['kyushu','九州',['福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県']],['okinawa','沖縄',['沖縄県']]
];
function extras(){return [...(root.CASTLE_PREMIUM_DATA||[]),...(root.CASTLE_DIRECTORY_DATA||[])];}
function inventory(castles,other=[]){
 const map=new Map();
 for(const c of castles||[])if(c?.id!=null&&!map.has(String(c.id)))map.set(String(c.id),{...c,id:String(c.id),extra:false});
 for(const c of other||[])if(c?.id!=null&&!map.has(String(c.id)))map.set(String(c.id),{...c,id:String(c.id),extra:true});
 return [...map.values()];
}
function hasVisit(c,records,otherVisits){return c.extra?otherVisits?.[c.id]===true:records?.[c.id]?.visited===true;}
function catalogue(castles,other=[]){
 const all=inventory(castles,other),byId=new Map(all.map(c=>[c.id,c])),japan=all.filter(c=>c.group!==3),extra=all.filter(c=>c.extra),official=all.filter(c=>!c.extra&&c.group!==3),eu=all.filter(c=>c.group===3);
 const defs=legacyCatalogue(castles);
 const ids=new Set(defs.map(d=>d.id));
 const put=d=>{if(ids.has(d.id))throw Error('Duplicate medal '+d.id);ids.add(d.id);defs.push(d);};
 function count(id,name,metric,target,tier,category,shape,description){if(target>0)put({id,name,metric,target,tier,category,shape,description,derived:true,hidden:false});}
 function set(id,name,category,shape,tier,rows,description,sources=[]){
  const members=[...new Set(rows.map(c=>String(typeof c==='object'?c.id:c)))].filter(x=>byId.has(x));
  if(!members.length)return;
  put({id,name,metric:'set-'+id,target:members.length,tier,category,shape,derived:true,hidden:false,members,description:description+'（収録・選定 '+members.length+'件）',sources});
 }
 const rank=n=>n>=1000?'legend':n>=500?'crystal':n>=100?'gold':n>=25?'silver':'bronze';
 const thresholds=[1,5,10,20,25,30,50,75,100,125,150,200,250,300,400,500,600,750,1000,1250,1500,1750,2000,2500,3000,4000,5000];
 for(const [key,title,rows,shape] of [['all','全収録城郭',all,'crown'],['jp-all','国内収録城郭',japan,'castle'],['extra-all','その他の城郭',extra,'tower'],['eu-all','欧州城郭',eu,'crown']]){
  for(const n of thresholds.filter(n=>n<rows.length))count('milestone-'+key+'-'+n,title+' '+n+'件踏破',key,n,rank(n),'訪問数・完全制覇',shape,title+'の訪問済み記録を'+n+'件登録');
  if(rows.length)set('complete-'+key,title+' 完全制覇','訪問数・完全制覇',shape,'legend',rows,title+'の登録記録をすべて訪問');
 }
 for(const [i,p] of prefectures.entries()){
  const list=japan.filter(c=>String(c.area||'').split('・').includes(p));
  if(!list.length)continue;
  for(const pct of [25,50,75]){const n=Math.ceil(list.length*pct/100);if(n<list.length&&n>1)count('pref-'+(i+1)+'-'+pct,p+' '+pct+'%','pref-all-'+i,n,pct===75?'gold':pct===50?'silver':'bronze','都道府県','seal',p+'の全登録城郭 '+list.length+'件中'+n+'件以上');}
  set('pref-'+(i+1)+'-all',p+' 城郭完全踏破','都道府県','seal','legend',list,p+'の収録城郭（県境を含む）をすべて訪問');
 }
 for(const [key,title,areas] of regions){
  const list=japan.filter(c=>String(c.area||'').split('・').some(x=>areas.includes(x)));
  if(!list.length)continue;
  for(const pct of [25,50,75]){let n=Math.ceil(list.length*pct/100);if(n<list.length)count('bloc-'+key+'-'+pct,title+' '+pct+'%','bloc-'+key,n,pct===75?'gold':pct===50?'silver':'bronze','地域踏破','mountain',title+'の収録城郭 '+list.length+'件中'+n+'件以上');}
  set('bloc-'+key+'-all',title+' 全城郭制覇','地域踏破','mountain','legend',list,title+'の全収録城郭を訪問');
 }
 for(const area of [...new Set(eu.map(c=>c.area))].filter(Boolean)){
  const list=eu.filter(c=>c.area===area),key='eu-country-'+eu.findIndex(c=>c.area===area);
  set(key,area+' 城郭制覇','欧州','crown','gold',list,area+'の収録欧州城郭を訪問');
 }
 for(const [key,title,re,shape] of [['mountains','山城',/山城/,'mountain'],['plains','平城',/平城/,'castle'],['hills','平山城',/平山城/,'tower'],['sea','海城',/海城/,'wave'],['jinya','陣屋',/陣屋/,'banner'],['chashi','チャシ',/チャシ/,'mountain'],['fort','砦・軍事施設',/砦|台場|軍事施設|稜堡/,'stone'],['residence','居館・館跡',/居館|^館$|方形館/,'seal'],['ancient','古代城柵・山城',/古代/,'sun']]){
  const list=japan.filter(c=>re.test(c.kind||'')||(key==='jinya'&&/陣屋/.test(c.name))||(key==='chashi'&&/チャシ/.test(c.name)));
  if(!list.length)continue;
  for(const n of [5,10,25,50,100,250,500].filter(n=>n<list.length))count('type-'+key+'-'+n,title+' '+n+'件','type-'+key,n,rank(n),'城郭の種類',shape,title+'に分類される訪問済み登録を'+n+'件');
  set('type-'+key+'-all',title+' コンプリート','城郭の種類',shape,'legend',list,title+'の収録・分類済み地点をすべて訪問');
 }
 for(const [key,name,category,shape,tier,members,description,sources] of themes)if(key!=='ainu')set('theme-'+key,name,category,shape,tier,members,description,sources);
 // Additional member sets selected by explicit owner fields, never by a history paragraph mentioning an attacker.
 const addition=root.CASTLE_GUIDE_ADDITIONS||{},research=root.CASTLE_RESEARCH||{};
 for(const [key,label,pattern,shape] of [
 ['tokugawa','徳川・松平の城主','徳川|松平|結城秀康','aoi'],['oda','織田一族の城主','織田','mokko'],['takeda','武田の城主','武田(?!信広)','diamond'],['uesugi','上杉の城主','上杉|長尾為景','moon'],['hojo','後北条の城主','後北条|北条氏照|北条氏邦|伊勢宗瑞','scales'],['sanada','真田の城主','真田','coins'],['mori','毛利本家と両川の城主','毛利(?:元就|輝元|氏|長州)|吉川|小早川','stars'],['todo','藤堂高虎・藤堂家','藤堂','fan'],['asano','浅野家の城主','浅野','flower'],['ikeda','池田家の城主','池田','flower'],['honda','本多家の城主','本多','banner'],['mizuno','水野家の城主','水野','fan'],['sakai','酒井家の城主','酒井','banner'],['sengoku','仙石家の城主','仙石','flower'],['ogawara','小笠原家の城主','小笠原','diamond'],['nabeshima','鍋島家の城主','鍋島','flower'],['kikkawa','吉川家の城主','吉川','stars'],['kobayakawa','小早川家の城主','小早川','stars'],['asakura','朝倉家の城主','朝倉','stars'],['yamana','山名家の城主','山名','fan'],['kitabatake','北畠家の城主','北畠','banner'],['imagawa','今川家の城主','今川','flower'],['soma','相馬家の城主','相馬','moon'],['chosokabe','長宗我部家の城主','長宗我部','flower'],['shimazu','島津家の城主','島津','cross'],['ito','伊東家の城主','伊東','fan'],['matsumae','松前・蠣崎家の城主','松前|蠣崎','wave'],['satake','佐竹家の城主','佐竹','fan'],['nanbu','南部家の城主','南部','crane'],['mogami','最上家の城主','最上','banner'],['hori','堀家の城主','堀秀|堀氏','flower'],['maeda','前田家の城主','前田','flower'],['gamo','蒲生家の城主','蒲生','fan'],['ii','井伊家の城主','井伊','banner'],['kuroda','黒田家の城主','黒田','wave'],['hosokawa','細川家の城主','細川','stars']
 ]){
  const re=new RegExp(pattern),members=japan.filter(c=>re.test(String(addition[c.id]?.owners||c.owners||''))||re.test(String(research[c.id]?.catalog?.founder||'')));
  if(members.length>=2)set('owner-'+key,label+' 登録制覇','城主・家系索引',shape,'gold',members,'登録済みの城主・築城者欄で該当する城。攻城・後世の関係だけでは追加しない',[CASTLE_ASSOC]);
 }
 for(const [metric,title,shape] of [['stamp','スタンプ','seal'],['gojoin','御城印','seal'],['museum','資料館見学','book']])for(const n of [5,10,25,50,75,100,125,150,175,200,250,300].filter(n=>n<= (metric==='gojoin'?official.length:castles.length)))count('record-'+metric+'-'+n,title+' '+n+'件収集',metric,n,rank(n),'史料・収集',shape,title+'の登録を'+n+'城で達成');
 return defs;
}
function metrics(castles,records,other=[],otherVisits={},defs=null){
 const r=legacyMetrics(castles,records),all=inventory(castles,other),seen=new Set(all.filter(c=>hasVisit(c,records,otherVisits)).map(c=>c.id)),visited=all.filter(c=>seen.has(c.id));
 r.all=seen.size;r['jp-all']=visited.filter(c=>c.group!==3).length;r['extra-all']=visited.filter(c=>c.extra).length;r['eu-all']=r.g3;
 for(const [i,p] of prefectures.entries())r['pref-all-'+i]=visited.filter(c=>c.group!==3&&String(c.area||'').split('・').includes(p)).length;
 for(const [key,title,areas] of regions)r['bloc-'+key]=visited.filter(c=>c.group!==3&&String(c.area||'').split('・').some(x=>areas.includes(x))).length;
 const checks=defs||catalogue(castles,other);
 for(const d of checks)if(d.members){const n=d.members.filter(id=>seen.has(id)).length;r[d.metric]=n;if(/^type-.+-all$/.test(d.id))r[d.id.replace(/-all$/,'')]=n;}
 return r;
}
let book=null;function get(){return book||(book=root.TrophyCollection.local('castle-medals-v1',catalogue(root.CASTLES||[],extras())))}
function allInventory(){return inventory(root.CASTLES||[],extras());}
root.CastleMedals=Object.freeze({catalogue,metrics,get,inventory,extras,allInventory,hasVisit});
})(window);
