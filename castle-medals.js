/* Local medals: count current records, not map coloring or plans. */
(function(root){'use strict';
const prefectures=["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];
const tenshu=[4,29,36,43,50,59,64,68,78,81,83,84];
function baseCatalogue(castles){
 const d=(id,name,metric,target,tier,category,description,shape='castle',derived=true,hidden=false)=>({id,name,metric,target,tier,category,description,shape,derived,hidden});
 const defs=[d('first','初登城','jp',1,'bronze','城巡り','日本の名城を1城訪問'),d('ten','城巡りの旅人','jp',10,'bronze','城巡り','日本の名城を10城訪問'),d('fifty','城巡りの達人','jp',50,'silver','城巡り','日本の名城を50城訪問'),d('hundred','日本100名城制覇','g1',100,'gold','城巡り','日本100名城の全100城を訪問','seal'),d('continued','続100名城制覇','g2',100,'gold','城巡り','続日本100名城の全100城を訪問','seal'),d('two-hundred','二百名城制覇','jp',200,'legend','城巡り','日本100名城・続100名城をすべて訪問','crown'),d('tenshu','天守巡礼','tenshu',12,'gold','城巡り','現存十二天守をすべて訪問'),d('pref','全国踏破','pref',47,'legend','地域','47都道府県で収録名城の訪問記録を登録','seal'),d('mountain','山城探訪','mountain',10,'silver','城の種類','山城に分類された名城を10城訪問'),d('sea','海城探訪','sea',Math.max(1,castles.filter(c=>c.group!==3&&c.kind==='海城').length),'silver','城の種類','海城に分類された収録名城をすべて訪問'),d('museum','史料探訪','museum',10,'silver','史料・収集','10城で資料館見学を記録','book'),d('gojoin','御城印収集家','gojoin',25,'gold','史料・収集','御城印の取得を25城で記録（公式御城印ではない記念章）','seal'),d('stamp','印章巡礼','stamp',50,'gold','史料・収集','公式等のスタンプ取得を50城で記録','seal'),d('europe-first','欧州城郭への旅','g3',1,'bronze','欧州','収録欧州城郭を1城訪問'),d('europe-ten','欧州城郭探訪','g3',10,'silver','欧州','収録欧州城郭を10城訪問'),d('europe-all','欧州城郭制覇','g3',100,'legend','欧州','収録欧州城郭100城を訪問','crown'),d('merge-first','築城の陣 初挑戦','merge-complete',1,'bronze','築城の陣','城ゲームを1回最後までプレイ','castle',false),d('merge-1000','築城の陣 名手','merge-score',1000,'silver','築城の陣','完了したプレイで1000点以上','castle',false),d('merge-5000','築城の陣 匠','merge-score',5000,'gold','築城の陣','完了したプレイで5000点以上','crown',false),d('merge-top','双姫路城','merge-max',1,'legend','築城の陣','最大段階の城同士を合体','castle',false,true)];
 for(const [i,p] of prefectures.entries()){const count=castles.filter(c=>c.group!==3&&c.area===p).length;if(count)defs.push(d('region-'+(i+1),p+'の名城巡り','region-'+(i+1),count,'silver','地域',p+'の単独都道府県表記の収録名城 '+count+'城をすべて訪問','seal'))}return defs;
}
function baseMetrics(castles,records){const cs=castles.filter(c=>records?.[c.id]?.visited===true),jp=cs.filter(c=>c.group===1||c.group===2),r={jp:jp.length,g1:cs.filter(c=>c.group===1).length,g2:cs.filter(c=>c.group===2).length,g3:cs.filter(c=>c.group===3).length,tenshu:tenshu.filter(id=>records?.[id]?.visited===true).length,pref:new Set(jp.filter(c=>prefectures.includes(c.area)).map(c=>c.area)).size,mountain:jp.filter(c=>c.kind==='山城').length,sea:jp.filter(c=>c.kind==='海城').length,museum:castles.filter(c=>records?.[c.id]?.facility===true).length,gojoin:castles.filter(c=>c.group!==3&&records?.[c.id]?.['g御']===true).length,stamp:castles.filter(c=>records?.[c.id]?.stamp===true).length};for(const [i,p] of prefectures.entries())r['region-'+(i+1)]=jp.filter(c=>c.area===p).length;return r}

/* Additional achievements use registered IDs, not plans or map colouring.
   Historical themes are selected routes, not claims of exhaustive historical inventories. */
const unique=xs=>[...new Map(xs.map(c=>[String(c.id),c])).values()];
const extras=unique([...(root.CASTLE_PREMIUM_DATA||[]),...(root.CASTLE_DIRECTORY_DATA||[])]);
const inPref=(c,p)=>String(c.area||'').split(/[・、／/]/).includes(p);
const regions=[['hokkaido','北海道',[0,1]],['tohoku','東北',[1,7]],['kanto','関東',[7,14]],['chubu','中部',[14,23]],['hokuriku','北陸',[14,18]],['koshin','甲信',[18,20]],['tokai','東海',[20,24]],['kinki','近畿',[23,30]],['chugoku','中国',[30,35]],['shikoku','四国',[35,39]],['kyushu','九州',[39,46]],['okinawa','沖縄',[46,47]]];
/* ID selections reference data.js; extra sites match names exactly, with prefecture
   qualification where needed. A theme includes home castles, vassal strongholds
   and campaign-related sites where its title describes such a relationship. */
const themes=[
 ['nobunaga','信長の居城オールスター','武将・居城','banner',[39,51,149],['清洲城','那古野城跡@愛知県']],
 ['oda','織田一門 城廻','大名家・一門','blossom',[39,43,51,143,149,152,154,166],['清洲城','末森城','勝幡城跡@愛知県']],
 ['ieyasu','家康の居城巡礼','武将・居城','helm',[21,41,45,148],[]],
 ['mikawa','三河徳川・松平発祥','大名家・一門','blossom',[45,46,151],['松平氏遺跡 松平氏館跡@愛知県','松平氏遺跡 松平城跡@愛知県','松平氏遺跡 大給城跡@愛知県','安祥城址@愛知県','岩津城跡@愛知県','西尾城','形原城跡@愛知県','上ノ郷城跡@愛知県','山中城跡@愛知県','挙母城','伊奈城']],
 ['tokugawa','徳川将軍家・天下普請','大名家・一門','helm',[21,41,44,45,53,54,57,148],['伏見城','膳所城','桑名城']],
 ['gosanke','徳川御三家','大名家・一門','blossom',[14,44,62],[]],
 ['hideyoshi','秀吉の天下統一','武将・居城','fan',[54,87,126],['長浜城','伏見城','墨俣城']],
 ['toyotomi','豊臣一門 城廻','大名家・一門','fan',[54,56,62,87,157,165],['長浜城','伏見城']],
 ['date','伊達一門 城廻全章','大名家・一門','moon',[8,83,105,109],['岩出山城','桑折西山城','梁川城','若林城','岩切城','長谷堂城','白老仙台藩陣屋','涌谷城跡@宮城県','船岡城@宮城県','懸田城跡@福島県']],
 ['masamune','政宗の軌跡','武将・居城','moon',[8,109],['岩出山城','若林城','長谷堂城']],
 ['takeda','武田一門 城廻','大名家・一門','diamond',[16,24,26,30,38,127,128,146,147,150],['武田信義館跡@山梨県','勝沼氏館','田中城','小山城（遠江）']],
 ['shingen','信玄の攻防','武将・居城','diamond',[16,24,26,30,38,128],['田中城','二俣城@静岡県']],
 ['uesugi','上杉・長尾の城','大名家・一門','wheel',[12,32,34,109,133,135],['栃尾城']],
 ['sanada','真田六文銭','大名家・一門','coins',[26,27,115,116,117],['砥石・米山城','真田氏本城跡@長野県']],
 ['hojo','後北条五代','大名家・一門','triangle',[17,18,22,23,40,123,125,145],['韮山城','滝の城','難波田城']],
 ['mori','毛利両川の城','大名家・一門','banner',[65,72,73,74,75,172,173],['吉川元春館','小倉山城','宮尾城']],
 ['shimazu','島津一門','大名家・一門','triangle',[96,97,196,197,198],['出水麓','都城']],
 ['chosokabe','長宗我部の四国','大名家・一門','fan',[176,180],['安芸城','川之江城']],
 ['kuroda','黒田官兵衛・長政','武将・居城','wheel',[59,85,191],['御着城','名島城']],
 ['akechi','明智光秀の軌跡','武将・居城','blossom',[158],['坂本城','丹波亀山城','勝龍寺城','八上城']],
 ['toudou','藤堂高虎の築城','武将・居城','stone',[47,79,82,83,152,155],[]],
 ['ii','井伊家の城','大名家・一門','helm',[16,50],['高崎城']],
 ['honda','本多一門','大名家・一門','banner',[45,59,61,116,122,170],['桑名城']],
 ['maeda','加賀前田家','大名家・一門','blossom',[33,34,35,134],['小松城']],
 ['asai','浅井と近江の攻防','合戦・歴史','triangle',[49,51,52],['長浜城']],
 ['asakura','朝倉と越前の攻防','合戦・歴史','moon',[37,139],['金ヶ崎城']],
 ['miyoshi','三好政権の城','大名家・一門','banner',[159,160,175],[]],
 ['nanbu','南部一門','大名家・一門','helm',[5,6,104],['三戸城','聖寿寺館','八戸城','花巻城','鍋倉城（遠野）']],
 ['satake','佐竹の東国と秋田','大名家・一門','fan',[9,14],['角館城','横手城']],
 ['mogami','最上氏の出羽','大名家・一門','banner',[10,108],['上山城','長谷堂城']],
 ['ashina','蘆名氏の会津','大名家・一門','diamond',[12,111],[]],
 ['kikkawa','吉川氏の城','大名家・一門','banner',[74,169],['吉川元春館','小倉山城']],
 ['kobayakawa','小早川氏の城','大名家・一門','wheel',[172,173],[]],
 ['yamana','山名氏の城','大名家・一門','banner',[56,63,162],['此隅山城']],
 ['ikeda','池田家の城','大名家・一門','blossom',[59,63,70,151,169],[]],
 ['asano','浅野家の城','大名家・一門','fan',[25,60,62,73,167,172],[]],
 ['hosokawa','細川家の城','大名家・一門','wheel',[92,175,181,190,191],['田辺城（舞鶴）','勝龍寺城']],
 ['kato','加藤家の肥後','大名家・一門','helm',[92,190],[]],
 ['tachibana','立花宗茂の城','武将・居城','moon',[],['立花山城','柳川城']],
 ['shimabara','島原・天草の乱','合戦・歴史','fort',[91,188],['日野江城','富岡城']],
 ['kawanakajima','川中島の攻防','合戦・歴史','sword',[26,32,24],[]],
 ['okehazama','桶狭間の攻防','合戦・歴史','sword',[41,45],['清洲城','大高城跡@愛知県','沓掛城址@愛知県']],
 ['nagashino','長篠・設楽原','合戦・歴史','banner',[46,24,148,150],['野田城','長篠戦役設楽原決戦城跡@愛知県']],
 ['komaki','小牧・長久手','合戦・歴史','sword',[149,43],['岩崎城','清洲城']],
 ['odawara','小田原征伐','合戦・歴史','fort',[18,22,23,40,118,123,125,126],[]],
 ['honnoji','本能寺の変から山崎へ','合戦・歴史','sword',[51,158],['坂本城','丹波亀山城','勝龍寺城']],
 ['sekigahara-east','関ヶ原 東軍ゆかり','合戦・歴史','sun',[21,45,50,59,85,148,191],['清洲城','高崎城']],
 ['sekigahara-west','関ヶ原 西軍ゆかり','合戦・歴史','moon',[54,70,73,74,75,144],['佐和山城跡@滋賀県']],
 ['sekigahara-field','関ヶ原の城郭戦線','合戦・歴史','sword',[144,27,115,116,117],['伏見城','田辺城（舞鶴）','佐和山城跡@滋賀県']],
 ['osaka','大坂の陣','合戦・歴史','fort',[54,21,53,44,27],['伏見城']],
 ['boshin','戊辰戦争の城','合戦・歴史','fort',[2,12,13],['長岡城','宇都宮城','弁天台場','四稜郭','館城']],
 ['hakodate','箱館戦争の要塞','合戦・歴史','fort',[2,3],['弁天台場','四稜郭','館城','戸切地陣屋']],
 ['ancient-north','古代陸奥・出羽の城柵','合戦・歴史','gate',[7,107],['志波城','胆沢城']],
 ['ancient-west','古代西日本の防衛線','合戦・歴史','gate',[69,86,182,184,186,189],['屋嶋城']],
 ['ryukyu','琉球グスク巡礼','名城特集','sun',[98,99,100,199,200],['浦添城','安慶名城']],
 ['ainu','チャシの歴史','名城特集','mountain',[1],['シベチャリチャシ','モシリヤチャシ']],
 ['matsumae','道南十二館と松前','名城特集','waves',[3,101,102],['花沢館','洲崎館']],
 ['three-mountain','日本三大山城','名城特集','mountain',[38,61,68],[]],
 ['three-water','日本三大水城','名城特集','waves',[77,79,191],[]],
 ['lake','湖畔の城','名城特集','waves',[130,50],['膳所城','長浜城']],
 ['unification','天下人の城','名城特集','crown',[21,39,41,44,45,51,53,54,148,149],['清洲城','長浜城','伏見城']],
 ['islands','島の城郭','名城特集','waves',[98,99,100,178,186,187,199,200],['金石城','星ヶ城']],
 ['stone-masters','石垣の名城','名城特集','stone',[35,39,47,50,51,54,59,61,67,68,73,79,81,92,95],[]],
 ['star-forts','星形要塞','名城特集','fort',[2,129],['四稜郭']]
];
function expanded(castles,extra){
 const main=castles.filter(c=>c.group===1||c.group===2),eu=castles.filter(c=>c.group===3),ids=new Set(castles.map(c=>String(c.id))),other=unique(extra).filter(c=>!ids.has(String(c.id))),jp=unique([...main,...other]),all=unique([...jp,...eu]);
 const defs=[],groups=new Map();
 const add=(id,name,metric,target,tier,category,description,shape)=>{if(Number.isSafeInteger(target)&&target>0)defs.push({id,name,metric,target,tier,category,description,shape,derived:true,hidden:false})};
 const group=(key,list)=>{const xs=unique(list);groups.set(key,xs);return xs.length};
 const full=(id,name,list,category,desc,shape='seal',tier='gold',named=false)=>{const key='x-'+id,n=group(key,list);if(n)add(key,name,key,n,tier,category,desc+'：収録 '+n+' 件をすべて訪問'+(named?'。対象：'+groups.get(key).map(c=>c.name+'（'+c.area+'）').join('、'):''),shape);return n};
 const stages=(id,name,list,thresholds,category,shape='castle')=>{const key='x-'+id,n=group(key,list);for(const t of thresholds)if(t<n)add(key+'-'+t,name+' '+t,key,t,t>=500?'legend':t>=100?'crystal':t>=50?'gold':t>=10?'silver':'bronze',category,'対象の収録城郭を '+t+' 件訪問（全 '+n+' 件）',shape);};
 const route=(id,name,list,category,shape)=>{const n=full(id,name,list,category,'登録済みの代表的な関連城郭を巡るテーマ（歴史上の全城ではない）',shape,'legend',true);if(n>=4){const t=Math.ceil(n/2);add('x-'+id+'-half',name+'・半周','x-'+id,t,'silver',category,'同じテーマの '+n+' 件のうち '+t+' 件を訪問',shape)}};
 stages('main','二百名城の旅',main,[5,25,75,100,125,150,175,190],'城巡り');
 for(const [id,name,list] of [['g1','日本100名城',main.filter(c=>c.group===1)],['g2','続日本100名城',main.filter(c=>c.group===2)]])stages(id,name,list,[10,25,50,75,90],'城巡り','seal');
 stages('jp-all','日本城郭の旅',jp,[25,50,100,200,250,300,400,500,750,1000,1250,1500,1750,2000],'総合踏破','crown');
 full('jp-all','日本全収録城郭制覇',jp,'総合踏破','日本100名城・続100名城・その他の収録城郭','crown','legend');
 stages('other','その他の城廻',other,[1,5,10,25,50,100,200,300,500,750,1000,1250,1500],'その他の城','gate');
 full('other','その他の城 全収録制覇',other,'その他の城','基本200名城以外の追加・台帳収録城郭（位置未確認も含む）','crown','legend');
 stages('world','世界城廻',all,[50,100,200,300,500,1000,1500],'総合踏破','compass');
 full('world','全収録城郭完全制覇',all,'総合踏破','日本と欧州の全収録城郭','crown','legend');
 for(const [i,p] of prefectures.entries()){
  const ls=jp.filter(c=>inPref(c,p)),ex=other.filter(c=>inPref(c,p));
  const n=full('pref-all-'+(i+1),p+' 全収録城郭踏破',ls,'都道府県・完全踏破',p+' の収録城郭（県境にまたがる城を含む）','compass','legend');
  if(n>=4)add('x-pref-all-'+(i+1)+'-half',p+' 城廻半周','x-pref-all-'+(i+1),Math.ceil(n/2),'silver','都道府県・完全踏破',p+' の全 '+n+' 件の半数以上を訪問','compass');
  full('pref-extra-'+(i+1),p+' その他の城踏破',ex,'その他の城・地域',p+' の追加収録城郭','gate','gold');
 }
 for(const [id,name,[start,end]] of regions){const ps=prefectures.slice(start,end),match=c=>ps.some(p=>inPref(c,p));full('region-main-'+id,name+' 二百名城踏破',main.filter(match),'地方・名城','日本100名城・続100名城のうち '+name+' の対象城郭','seal','gold');full('region-all-'+id,name+' 全収録城郭踏破',jp.filter(match),'地方・完全踏破',name+' の全収録城郭','compass','legend');}
 const types=[['mountain','山城',c=>c.kind==='山城','mountain'],['hill','平山城',c=>c.kind==='平山城','castle'],['plain','平城',c=>c.kind==='平城','gate'],['sea','海城',c=>c.kind==='海城','waves'],['ancient','古代城郭',c=>/^古代/.test(c.kind||''),'gate'],['chashi','チャシ',c=>c.kind==='チャシ'||/チャシ/.test(c.name),'mountain'],['fort','砦・要塞・台場',c=>c.kind==='砦・軍事施設'||c.kind==='台場','fort'],['jinya','陣屋',c=>c.kind==='陣屋'||/陣屋/.test(c.name),'banner'],['residence','城館・居館',c=>c.kind==='城館・居館跡'||c.kind==='城館','gate']];
 for(const [id,name,match,shape] of types){const ls=jp.filter(match);stages('type-'+id,name+' 探訪',ls,[3,5,15,25,50],'城の種類',shape);if(id!=='sea')full('type-'+id,name+' 全収録踏破',ls,'城の種類','分類済み・名称で識別できる '+name,shape,'legend');}
 for(const [id,name,category,shape,mainIds,names] of themes){const keys=new Set(mainIds),ls=unique([...main.filter(c=>keys.has(c.id)),...other.filter(c=>names.some(n=>{const [label,p]=n.split('@');return c.name===label&&(!p||inPref(c,p))}))]);if(ls.length>=2)route('theme-'+id,name,ls,category,shape);}
 stages('europe','欧州城郭巡礼',eu,[5,20,25,50,75,90],'欧州','rook');
 for(const [i,c] of [...new Set(eu.map(c=>c.area).filter(Boolean))].sort().entries())full('eu-'+i,c+' 城郭踏破',eu.filter(x=>x.area===c),'欧州・国別',c+' の収録欧州城郭','rook','gold');
 for(const [metric,name,ts,shape] of [['museum','資料館の旅',[1,5,25,50,100,200],'book'],['gojoin','御城印の旅',[1,5,10,50,100,150,200],'seal'],['stamp','公式スタンプの旅',[1,10,25,100,150,200,250,300],'seal']])for(const t of ts){const max=metric==='gojoin'?main.length:castles.length;if(t<=max)add('x-collect-'+metric+'-'+t,name+' '+t,metric,t,t>=150?'legend':t>=50?'gold':t>=10?'silver':'bronze','史料・収集','既存の記録欄で '+t+' 城分の取得・見学を登録',shape);}
 return {defs,groups,other};
}
let cached=null;function registry(castles,extra){if(cached&&cached.castles===castles&&cached.extra===extra)return cached.value;const value=expanded(castles,extra);cached={castles,extra,value};return value}
function catalogue(castles,extra=extras){return [...baseCatalogue(castles),...registry(castles,extra).defs]}
function metrics(castles,records,extra=extras,extraVisited={}){const r=baseMetrics(castles,records),reg=registry(castles,extra),visited=new Set(castles.filter(c=>records?.[c.id]?.visited===true).map(c=>String(c.id)));for(const c of reg.other)if(extraVisited?.[c.id]===true)visited.add(String(c.id));for(const [key,list] of reg.groups)r[key]=list.reduce((n,c)=>n+Number(visited.has(String(c.id))),0);return r}
let book=null;function get(){return book||(book=root.TrophyCollection.local('castle-medals-v1',catalogue(root.CASTLES||[])))}
root.CastleMedals=Object.freeze({catalogue,metrics,get});
})(window);
