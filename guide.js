'use strict';
(()=>{
const $=id=>document.getElementById(id), A=window.CASTLE_GUIDE_ADDITIONS||{}, D=window.CASTLE_ACCURACY_DATA||{}, labels=['未判定','良好','普通','悪い','かなり悪い'];
const walkSegments=window.CASTLE_WALK_SEGMENTS||{};
const stationSource='https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2024.html';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
function link(parent,label,url){try{const u=new URL(url);if(u.protocol!=='https:')return;const a=el('a',label);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';parent.append(a);}catch{}}
function button(text,fn){const b=el('button',text);b.type='button';b.onclick=fn;return b;}
function note(parent,text){parent.append(el('p',text,'guide-note'));}
function field(parent,label,value,c){const row=el('div',null,'guide-field'),dd=el('dd',null,value?'':'guide-missing');if(c&&window.CASTLE_PEOPLE)window.CASTLE_PEOPLE.chips(dd,c);else dd.textContent=value||'未確認';row.append(el('dt',label),dd);parent.append(row);}
function sourceList(parent,items){const seen=new Set(),r=el('div',null,'guide-sources');for(const [name,u] of items){if(!u||seen.has(u))continue;seen.add(u);link(r,name,u);}if(r.children.length){const d=el('details',null,'guide-source-fold');d.append(el('summary','出典・公式案内（'+r.children.length+'件）'),r);parent.append(d);}}
function officialSearch(c,suffix){const u=new URL('https://www.google.com/search');u.searchParams.set('q',`${c.group===3?c.place||c.name:c.name} ${c.area} ${suffix}`);return u.href;}
function data(c){return window.CASTLE_RESEARCH?.[c.id]||{};}
function grade(w){return w<=10?1:w<=20?2:w<=40?3:4;}
function access(c){const d=data(c),a=A[c.id]||{};const now=new Date(),month=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');if(!a.ratingBlocked&&Number.isInteger(a.level)&&a.level>=1&&a.level<=4&&a.ratingMonth===month&&(new Set(a.ratingSources||[]).size>=4||(new Set(a.ratingSources||[]).size>=2&&['weekday-out','weekday-return','weekend-out','weekend-return'].every(x=>a.ratingCoverage?.includes(x)))))return {kind:'verified',grade:a.level,label:'アクセス'+labels[a.level],detail:a.ratingReason,route:a.route||d.route,source:a.accessSource||d.accessSource};const segment=walkSegments[c.id];const today=month+'-'+String(now.getDate()).padStart(2,'0');const seasonalExpired=typeof a.walkValidUntil==='string'&&today>a.walkValidUntil;const w=seasonalExpired?null:Number.isFinite(a.walk)?a.walk:typeof d.walk==='number'&&Number.isFinite(d.walk)?d.walk:segment?.minutes??null;const u=a.walkSource||a.accessSource||d.accessSource;if(w!==null&&w>=0&&u)return {kind:'walk',grade:grade(w),label:(a.routeScope==='trailhead_only'?'登山口までの区間：':'徒歩負担：')+labels[grade(w)]+'（暫定）',detail:(a.walkSegment?a.walkSegment+'：':segment&&!Number.isFinite(a.walk)&&!Number.isFinite(d.walk)?segment.segment+'：':'公式案内の一経路：')+'徒歩約'+w+'分。登城・運行間隔・乗換・帰路・代替経路は別に確認。',route:a.route||d.route,source:u};if(a.walkDistance?.text&&a.walkDistance?.source)return {kind:'distance',grade:0,label:'総合評価：未判定',detail:a.walkDistance.segment+'：'+a.walkDistance.text+'（出典の距離表記。徒歩時間に換算しない）',route:a.route||d.route,source:a.accessSource||a.walkDistance.source};const st=d.stationCandidate;if(st&&Number.isFinite(st.km)&&!st.notSuggested&&st.km<=10)return {kind:'distance',grade:0,label:'総合評価：未判定',detail:'駅候補 '+st.name+' ／ 直線約'+st.km.toFixed(1)+'km。実際の徒歩経路・運行状況・登城口とは異なる。',route:a.route||d.route,source:a.accessSource||d.accessSource};return {kind:'pending',grade:0,label:'総合評価：未判定',detail:'判断に必要な往復時刻表・歩行条件が未照合。',route:a.route||d.route,source:a.accessSource||d.accessSource};}
// Visitor recommendation is distinct from confirmed physical difficulty.
const BEGINNER_RESEARCH=[
{"names":["五稜郭","五稜郭跡"],"area":"北海道","key":"recommended","reason":"函館バスの五稜郭公園入口から徒歩約10分。園内の遺構と箱館奉行所の展示を合わせて見学しやすい。園路や積雪、交通の運行状況は事前確認。","source":"https://www.city.hakodate.hokkaido.jp/docs/2014012100700/","sources":["https://www.city.hakodate.hokkaido.jp/docs/2014021000039/"],"details":{"public":"公園・史跡の見学案内あり","access":"五稜郭公園入口から徒歩約10分","learning":"箱館奉行所の歴史・復元展示","walk":"公園内の歩行・積雪条件は個別確認"},"checked":"2026-12-09"},
{"names":["箱館奉行所"],"area":"北海道","key":"recommended","reason":"函館バスの警察署前から約8分。復元建築、歴史展示、映像を一緒に見学できます。開館時間は季節によって異なります。","source":"https://hakodate-bugyosho.jp/access/","sources":["https://www.city.hakodate.hokkaido.jp/hakosuku-map/info/2025022700156/"],"details":{"public":"開館時間・休館日を公式掲載","access":"警察署前バス停から徒歩約8分","learning":"再現・歴史発見・映像・建築復元の展示","walk":"公式のバス停からの徒歩区間あり"},"checked":"2026-12-09"},
{"names":["五稜郭タワー"],"area":"北海道","key":"recommended","reason":"五稜郭公園入口バス停から約5分。展望施設と史跡見学を組み合わせやすい。季節運行のシャトル便は運行日を確認。","source":"https://www.goryokaku-tower.co.jp/access/","details":{"access":"五稜郭公園入口から徒歩約5分","walk":"公式徒歩案内あり"},"checked":"2026-12-09"},
{"names":["旧弘道館","弘道館"],"area":"茨城県","key":"recommended","reason":"水戸駅から徒歩または約3分のバス経路。徒歩には坂と階段があり、正門ではなく通用門から入る。","source":"https://kodokan-ibaraki.jp/access/","details":{"public":"料金所・入口の案内あり","access":"水戸駅北口から弘道館停留所へ約3分","walk":"徒歩経路に坂と階段あり"},"checked":"2026-12-09"},
{"names":["常磐公園","常磐公園（偕楽園）","偕楽園・好文亭"],"area":"茨城県","key":"recommended","reason":"水戸駅から偕楽園行きバス約15分。季節別の開園時間と好文亭の見学案内あり。好文亭内部の階段は別途確認。","source":"https://www.city.mito.lg.jp/page/6075.html","details":{"public":"開園時間・好文亭の開亭時間を掲載","access":"水戸駅からバス約15分","learning":"水戸藩の歴史的庭園・好文亭"},"checked":"2026-12-09"},
{"names":["旧江戸城田安門 田安門","旧江戸城田安門 櫓門"],"area":"東京都","key":"recommended","reason":"九段下駅から田安門を経て北の丸公園に入れます。現存する江戸城の門を見学でき、環境省は段差に配慮した経路も案内しています。","source":"https://www.env.go.jp/garden/kokyogaien/2_guide/kitanomarukoen_access.html","sources":["https://www.env.go.jp/garden/kokyogaien/1_intro/his_09.html"],"details":{"public":"北の丸公園の入口","access":"九段下駅から田安門口への案内","learning":"環境省の門の歴史解説","walk":"バリアフリー経路案内あり"},"checked":"2026-12-09"},
{"names":["旧江戸城清水門 清水門","旧江戸城清水門 櫓門"],"area":"東京都","key":"conditional","reason":"北の丸公園に残る江戸城東側の門。地下鉄でアクセスしやすい一方、清水門そのものの段差や足元の条件は訪問前に確認。","source":"https://www.env.go.jp/garden/kokyogaien/1_intro/his_09.html","sources":["https://www.env.go.jp/garden/kokyogaien/2_guide/kitanomarukoen_access.html"],"details":{"public":"北の丸地区の歴史遺構","access":"九段下・竹橋方面の公園アクセス案内","learning":"環境省による歴史解説"},"checked":"2026-12-09"},
{"names":["旧江戸城外桜田門 外桜田門","旧江戸城外桜田門 櫓門"],"area":"東京都","key":"recommended","reason":"地下鉄桜田門駅から旧江戸城外桜田門への案内経路が公開されています。皇居外苑の門を外観から見学する初回コースに適します。","source":"https://www.env.go.jp/garden/kokyogaien/2_guide/kokyogaien_access.html","sources":["https://www.env.go.jp/garden/kokyogaien/1_intro/history.html"],"details":{"public":"皇居外苑の屋外見学経路","access":"桜田門駅から外桜田門への経路","learning":"環境省の歴史案内","walk":"バリアフリー経路案内あり"},"checked":"2026-12-09"},
{"names":["旧堀田邸（さくら庭園）","旧堀田邸"],"area":"千葉県","key":"recommended","reason":"JR・京成佐倉駅から徒歩約20分、旧堀田邸入口停留所から約3分。文化財建築と庭園を見学できます。","source":"https://www.city.sakura.lg.jp/tourism/2/13040.html","sources":["https://www.city.sakura.lg.jp/soshiki/bunkaka/QA/18865.html"],"details":{"public":"文化財施設の来館案内","access":"旧堀田邸入口から徒歩3分","learning":"藩主邸宅・庭園","walk":"徒歩経路の目安あり"},"checked":"2026-12-09"},
{"names":["佐倉順天堂記念館","旧佐倉順天堂"],"area":"千葉県","key":"recommended","reason":"京成佐倉駅から徒歩約20分、順天堂病院バス停からすぐ。医療史に関係する公開施設。旧堀田邸からの徒歩ルート案内もあります。","source":"https://www.city.sakura.lg.jp/soshiki/bunkaka/QA/18865.html","sources":["https://www.city.sakura.lg.jp/soshiki/bunkaka/bunkazai/sisetsu/hotta/17999.html"],"details":{"public":"市の文化財施設利用案内","access":"京成佐倉駅からバスで順天堂病院下車","learning":"医学史の記念館","walk":"旧堀田邸から約10分の案内あり"},"checked":"2026-12-09"},
{"names":["高山陣屋","高山陣屋跡"],"area":"岐阜県","key":"recommended","reason":"高山駅・高山濃飛バスセンターから徒歩約10分。公開時間と約30分の見学目安があり、高校生以下は無料。","source":"https://jinya.gifu.jp/guide/access/","sources":["https://jinya.gifu.jp/guide/info/","https://jinya.gifu.jp/"],"details":{"public":"季節別開館時間・休館日・料金の案内","access":"高山駅から徒歩10分","learning":"公開されている歴史的陣屋","walk":"見学時間の目安30分"},"checked":"2026-12-09"},
{"names":["高山陣屋（御蔵）"],"area":"岐阜県","key":"conditional","reason":"高山陣屋は高山駅から徒歩約10分。御蔵の個別公開範囲は陣屋の最新案内で確認。陣屋全体の公開条件を御蔵内部にも適用しない。","source":"https://jinya.gifu.jp/guide/access/","sources":["https://jinya.gifu.jp/guide/info/"],"details":{"access":"陣屋の入口まで駅から徒歩10分","learning":"陣屋に属する文化財"},"checked":"2026-12-09"},
{"names":["屋島","屋島（山上）"],"area":"香川県","key":"conditional","reason":"JR屋島駅・ことでん屋島駅から山上へのシャトルバスあり。山上・古戦場周辺の散策範囲は広いので、帰りの便と歩行範囲を事前に確認。","source":"https://www.kotoden.co.jp/publichtm/bus/rosen/yashima/index.html","sources":["https://www.my-kagawa.jp/point/298"],"details":{"public":"山上の観光案内あり","access":"JR屋島駅・ことでん屋島駅から山上シャトルバス","learning":"源平合戦ゆかりの史跡案内"},"checked":"2026-12-09"},
{"names":["白老仙台藩陣屋跡"],"area":"北海道","key":"caution","reason":"自治体が発掘調査に伴う規制と史跡内公衆トイレ閉鎖のお知らせを掲載。公開されている範囲を確認し、規制区域へ入らない。","source":"https://www.town.shiraoi.hokkaido.jp/edu/29","sources":["https://online.bunka.go.jp/heritages/detail/209380"],"details":{"public":"発掘規制・トイレ閉鎖のお知らせあり","learning":"文化庁の史跡解説と関連資料館"},"checked":"2026-12-09"},
{"names":["松前藩戸切地陣屋跡"],"area":"北海道","key":"conditional","reason":"北斗市が史跡公園として散策できると案内。清川口駅から車約10分の案内があるが、公共交通での最終区間・帰路は別途確認。","source":"https://www.city.hokuto.hokkaido.jp/institution/shisetsu/hekirichijinya/","details":{"public":"史跡公園として整備","access":"清川口駅から車10分の案内","learning":"星形城郭の遺構と市の解説"},"checked":"2026-12-09"},
{"names":["長篠城","長篠城跡"],"area":"愛知県","key":"conditional","reason":"JR長篠城駅から徒歩約8分。史跡周辺の見学コースと保存館があるが、駅停車はおおむね1時間に1本の案内なので帰路を事前確認。","source":"https://www.city.shinshiro.lg.jp/mokuteki/shisetu/shiryokan/nagashinojyoshi/goannai.html","sources":["https://www.city.shinshiro.lg.jp/mokuteki/shisetu/shiryokan/nagashinojyoshi/yokoso.html"],"details":{"public":"市の史跡見学コース案内","access":"長篠城駅から徒歩8分、停車間隔に注意","learning":"保存館・周辺史跡の見学","walk":"駅からの徒歩案内あり"},"checked":"2026-12-09"},
{"names":["長篠城址史跡保存館"],"area":"愛知県","key":"conditional","reason":"長篠城駅から徒歩8分。戦いの経過や戦跡模型の展示があり、学びやすい。電車がおおむね1時間に1本なので時刻確認が必要。","source":"https://www.city.shinshiro.lg.jp/mokuteki/shisetu/shiryokan/nagashinojyoshi/yokoso.html","details":{"public":"9時から17時・定休日案内","access":"長篠城駅から徒歩8分、停車間隔に注意","learning":"戦いの歴史・模型展示","walk":"公式徒歩案内あり"},"checked":"2026-12-09"},
{"names":["新城設楽原歴史資料館","設楽原歴史資料館","新城市設楽原歴史資料館"],"area":"愛知県","key":"conditional","reason":"三河東郷駅から徒歩約15分の案内。飯田線の往復時刻と展示の公開条件は訪問前に確認。","source":"https://www.city.shinshiro.lg.jp/mokuteki/shisetu/shiryokan/shitaragahara/access.html","details":{"access":"三河東郷駅から徒歩15分","walk":"公式徒歩案内あり"},"checked":"2026-12-09"},
{"name":"関ヶ原古戦場","area":"岐阜県","key":"recommended","reason":"関ケ原駅から記念館を経由し、主要な史跡を巡る約3kmの初心者向け徒歩コースが公開されています。山間部を含む長距離コースは別です。","source":"https://www.sekigahara1600.com/feature/kessen.html"},
{"name":"川中島古戦場","area":"長野県","key":"recommended","reason":"長野駅からバス約20分で古戦場停留所下車すぐ。史跡公園と長野市立博物館、予約制ボランティアガイドを組み合わせられます。","source":"https://www.city.nagano.nagano.jp/n150800/contents/p002956.html"},
{"name":"川中島古戦場史跡公園","area":"長野県","key":"recommended","reason":"長野駅から直通バスで約20分。公園内の史跡と隣接博物館、予約制ガイドで学べます。","source":"https://www.city.nagano.nagano.jp/n150800/contents/p002956.html"},
{"name":"桶狭間古戦場伝説地","area":"愛知県","key":"recommended","reason":"名鉄中京競馬場前駅から徒歩約5分、無料見学。石碑やガイド案内があります。合戦の正確な場所には諸説あることに留意。","source":"https://aichinow.pref.aichi.jp/educations/detail/311/"},
{"name":"三内丸山遺跡","area":"青森県","key":"recommended","reason":"青森駅・新青森駅から公共交通の案内があり、遺跡と常設展示をまとめて見学できます。","source":"https://sannaimaruyama.pref.aomori.jp/information/access/"},
{"name":"登呂遺跡","area":"静岡県","key":"recommended","reason":"静岡駅からバス約10分。遺跡公園は公開され、博物館の展示や復元住居を通じて学べます。住居内部や体験は開館日に確認。","source":"https://www.shizuoka-toromuseum.jp/guide/admission/"},
{"name":"吉野ヶ里遺跡","area":"佐賀県","key":"recommended","reason":"遺跡エリアに近い東口へ路線バス停から徒歩約5分。園内は広いため見学範囲を絞ると巡りやすいです。","source":"https://www.yoshinogari.jp/information/access/"},
{"name":"平城宮跡","area":"奈良県","key":"recommended","reason":"奈良駅方面から路線バスで朱雀門ひろばへアクセス可能。復原建物や展示を巡る約1〜2時間の散策コースが案内されています。","source":"https://www.heijo-park.jp/information/otoku/"},
{"name":"大宰府跡","area":"福岡県","key":"recommended","reason":"政庁跡は無料・終日公開。都府楼前駅から徒歩15分で、近くの展示館と組み合わせて学べます。","source":"https://www.city.dazaifu.lg.jp/site/bunkazai/33684.html"},
{"name":"大宰府跡[政庁跡]","area":"福岡県","key":"recommended","reason":"都府楼前駅から徒歩15分、バス停もあります。整備された礎石の遺構と隣接展示館で歴史を学べます。","source":"https://www.city.dazaifu.lg.jp/site/bunkazai/33684.html"},
{"name":"大宰府展示館","area":"福岡県","key":"recommended","reason":"政庁跡の発掘遺構や模型の展示があり、バス停から徒歩1分。定休日を確認して訪問。","source":"https://www.city.dazaifu.lg.jp/site/bunkazai/1897.html"},
{"name":"出島和蘭商館跡","area":"長崎県","key":"conditional","reason":"路面電車の出島電停からすぐ。復元施設を見学できますが、一部施設・周辺橋の工事や入室制限が案内されているため見学範囲を確認してください。","source":"https://nagasakidejima.jp/"},
{"name":"大森貝塚","area":"東京都","key":"caution","reason":"大森貝塚遺跡庭園は2026年11月5日から2027年3月末予定まで改修閉園中。代替として品川歴史館を検討。","source":"https://www.city.shinagawa.tokyo.jp/historyhp/shisetsuannai/1009746.html","validUntil":"2027-03-31"},
 {name:'大田区立勝海舟記念館',area:'東京都',key:'recommended',reason:'洗足池駅から徒歩6分。開館・歴史展示の案内があり、初めての歴史施設見学に適しています。',source:'https://www.city.ota.tokyo.jp/shisetsu/hakubutsukan/katsu_kinenkan/kinenkan/access.html'},
 {name:'高知県立坂本龍馬記念館',area:'高知県',key:'recommended',reason:'高知駅から直通バス、龍馬記念館前から徒歩約2分。桂浜からの徒歩経路は急坂と階段があるため、記念館前の停留所を推奨。',source:'https://www.ryoma-kinenkan.jp/visit/access.html'},
 {name:'ジョン万次郎資料館',area:'高知県',key:'conditional',reason:'生涯や航海を学べる展示と開館案内があります。中村駅から路線バスで乗換が必要なため、往復時刻を確認して訪問。',source:'https://www.johnmung.info/'},
 {name:'高松市歴史資料館',area:'香川県',key:'caution',validUntil:'2027-11-30',reason:'2025年5月7日から2027年秋頃まで改修休館予定。仮事務所は展示なし。再開前は見学目的の訪問を勧めません。',source:'https://www.city.takamatsu.kagawa.jp/kurashi/kosodate/bunka/rekishi/20250112140040195.html'},
 {name:'史跡足利学校',area:'栃木県',key:'conditional',validUntil:'2027-03-25',reason:'JR足利駅から徒歩10分。2027年3月25日まで屋根修理予定で一部参観範囲に制限あり。見学可能範囲を確認してください。',source:'https://www.city.ashikaga.tochigi.jp/education/000031/'},
 {name:'岐阜関ケ原古戦場記念館',area:'岐阜県',key:'recommended',reason:'映像・展示・展望室で戦いを学べます。1階映像は予約優先、2階と5階は予約なしでも見学可能。',source:'https://sekigahara.pref.gifu.lg.jp/'}
];
const BEGINNER_LABELS={recommended:'初心者におすすめ',conditional:'条件付きでおすすめ',caution:'初心者は要注意',not_recommended:'初回の訪問には非推奨'};
const beginnerResult=(key,reason,source,checked,evidence,review=null)=>({key,label:BEGINNER_LABELS[key],reason,source,checked:checked||'',evidence,review});
function beginnerResearch(c,now=day()){return BEGINNER_RESEARCH.find(x=>x.area===c.area&&(!x.validUntil||now<=x.validUntil)&&(x.names?x.names.includes(c.name):c.name===x.name||c.name.startsWith(x.name+'（')));}
function researchResult(x){return beginnerResult(x.key,x.reason,x.source,x.checked||'2026-12-09','公式案内を個別照合',x);}
const presentVisit=x=>typeof x==='string'&&x.trim().length>0&&!/^(?:未確認|未調査|未収録|不明|要確認|調査中)/.test(x.trim());
function beginnerAudit(c,facility=Array.isArray(c.castleIds)&&Array.isArray(c.people),withStation=true){
 const b=facility?facilityBeginner(c):beginner(c),a=facility?{}:A[c.id]||{},d=facility?{}:data(c),r=facility?null:access(c),review=b.review?.details||{},fields={};
 const put=(k,value,source)=>{fields[k]=presentVisit(value)&&source?{value,source}:{value:'',source:''};};
 put('public',review.public||(facility&&c.verification!=='directory'?(c.closureOngoing?'長期休館の案内':c.hours):a.visitStatus||a.hours||d.hours),review.public?b.source:facility?c.official:a.visitStatusSource||a.official||d.official);
 put('access',review.access||(facility?c.access:r?.route),review.access?b.source:facility?c.accessSource:r?.source);
 put('learning',review.learning||(facility&&c.verification!=='directory'?c.exhibits:a.highlights),review.learning?b.source:facility?c.official:a.historySource||d.official);
 put('walk',review.walk||(facility?c.terrain:a.terrain||d.terrain),review.walk?b.source:facility?c.terrainSource:a.terrainSource);
 const missing=Object.keys(fields).filter(k=>!fields[k].value);const located=Number.isFinite(c.lat)&&Number.isFinite(c.lon)&&(!facility||!!c.positionSource);if(!located)missing.push('position');
 const candidate=withStation&&located?railNearest(c,1,50)[0]:null;
 const station=candidate?{name:railName(candidate.item),km:Number(candidate.km.toFixed(2)),routes:candidate.routes,source:stationSource}:null;
 const sources=[...new Set([b.source,...(b.review?.sources||[]),c.official,c.source,c.positionSource,...(c.sources||[]),...Object.values(fields).map(x=>x.source)].filter(u=>typeof u==='string'&&u.startsWith('https://')))];
 return {key:b.key,label:b.label,reason:b.reason,evidence:b.evidence,checked:b.checked,fields,missing,station,sources,located};
}
function beginnerMatches(c,key){return !key||key==='all'||beginner(c).key===key;}
function facilityBeginner(m){
 const out=(key,reason,evidence='収録資料に基づく評価')=>beginnerResult(key,reason,m.official||(m.sources||[])[0],m.checked,evidence);
 const status=[m.status,m.relation,m.exhibits,m.hours,m.closed].filter(Boolean).join(' '),now=day();
 const reviewedWarning=beginnerResearch(m,now);if(reviewedWarning?.key==='caution')return researchResult(reviewedWarning);
 const active=(m.temporary||[]).some(t=>t.kind==='closure'&&t.start<=now&&now<=t.end);
 if(m.closureOngoing||active||/一般公開されていません|一般公開(?:なし|休止|中止)|通常の個人公開は休止|見学不可|立入禁止|立ち入り禁止|遠景でご見学|再開未確認|公開再開時期未確認|現在改修休館中/.test(status))return out('caution','公開休止・立入制限等の案内があります。現地へ向かう前に公式案内を確認してください。');
 const researched=beginnerResearch(m,now);
 if(researched)return researchResult(researched);
 const confirmed=!!m.official&&!!m.checked&&m.verification!=='directory',hours=String(m.hours||''),exhibits=String(m.exhibits||'');
 const usefulHours=confirmed&&/\d{1,2}[:：時]|終日|常時公開|自由見学|随時見学/.test(hours)&&!/未確認|不明|要確認|非公開/.test(hours);
 const learning=confirmed&&exhibits.length>=16&&!/^(?:未確認|未調査|不明|資料未収録)/.test(exhibits)&&/展示|解説|紹介|学ぶ|再現|復元|模型|パネル|公開|見学|資料|建築|遺構/.test(exhibits);
 const reserve=/完全予約制|事前予約(?:が必要|必須)|要予約|予約制|団体のみ|ガイド同行/.test([hours,m.status,m.relation].filter(Boolean).join(' '));
 const rough=/急坂|急斜面|険しい|滑りやすい|獣道|登山道|未整備|崖|藪|渡船|船でのみ|上陸制限/.test([m.status,m.relation,m.access,m.terrain].filter(Boolean).join(' '));
 const located=Number.isFinite(m.lat)&&Number.isFinite(m.lon)&&!!m.positionSource;
 const address=!!m.address&&m.address!==m.area&&m.address.length>String(m.area||'').length+2;
 if(rough)return out('caution','歩行・移動・見学上の負担を示す情報があります。装備、交通、公開範囲を確認してください。');
 if(reserve)return out('conditional','予約・見学条件があります。個人利用の条件を事前に確認してください。');
 if(m.verification==='directory'||m.imported)return out('not_recommended','文化財台帳で存在は確認できますが、一般公開・現地解説・歩行条件を確認できる個別資料が不足しています。初心者の初回訪問先としては勧めません。実際の難易度が高いと確定したわけではありません。','個別調査不足による保守的判定');
 if(usefulHours&&learning&&(located||address)&&m.facilityType!=='historic')return out('recommended','公開時間と展示・解説内容に基づく学びやすさの目安です。公共交通・段差・臨時休館は別途確認してください。');
 if(usefulHours&&learning)return out('conditional','公開・見学内容は収録済みです。史跡の歩行条件や施設の正確な位置、交通を確認してください。');
 if(usefulHours||learning)return out('conditional','見学時間または解説内容の出典付き情報があります。不足する条件を訪問前に確認してください。');
 return out('not_recommended','一般公開、解説・展示、交通・歩行条件の個別資料が不足しています。初回の行先には勧めません。実際の難易度は未確定です。','個別調査不足による保守的判定');
}
function beginner(c){
 if(Array.isArray(c.castleIds)&&Array.isArray(c.people))return facilityBeginner(c);
 const d=data(c),a=A[c.id]||{},r=access(c),type=String(a.kind||c.kind||''),terrain=[a.terrain,d.terrain].filter(Boolean).join(' '),status=[a.visitStatus,c.designation].filter(Boolean).join(' ');
 const out=(key,reason,evidence='収録資料に基づく評価')=>beginnerResult(key,reason,a.visitStatusSource||r.source||a.terrainSource||d.official||c.source||(c.sources||[])[0],a.checked||d.checked,evidence);
 if(/立入禁止|立ち入り禁止|一般公開されていません|一般公開なし|非公開|通行止め|見学不可|上陸不可|閉鎖/.test(status))return out('caution','公開・通行制限の案内があります。許可された範囲だけを見学してください。');
 const researched=beginnerResearch(c);if(researched)return researchResult(researched);
 if(!Number.isFinite(c.lat)||!Number.isFinite(c.lon))return out('not_recommended','城固有の位置が未確認のため、初回の訪問先には勧めません。実際の難易度は未確定です。','個別調査不足による保守的判定');
 const mountain=/山城|平山城|山岳|山頂/.test(type),rough=/急坂|急斜面|険しい|滑りやすい|登山道|獣道|未整備|崖|藪/.test(terrain),limited=['trailhead_only','taxi_only','car_only','entry_only','museum_origin','museum_only','booking_only','car_trailhead'].includes(a.routeScope);
 if(rough||r.kind==='verified'&&r.grade>=3||r.kind==='walk'&&r.grade>=3)return out('caution','登城路や徒歩・交通の負担が大きい可能性があります。装備・天候・帰路を確認してください。');
 if(mountain||limited)return out('conditional','山城または経路条件があります。登城路、往復交通、公開範囲を確認してから訪問してください。');
 if(r.kind==='verified'&&r.grade<=2&&!a.visitStatus)return out('recommended','今月の往復交通の確認に基づく目安です。現地の公開条件・階段などは別途確認してください。');
 if(r.kind==='walk'&&r.grade<=2)return out('conditional','出典付きの徒歩区間は比較的短いですが、往復交通・登城路・公開条件は未確定です。');
 return out('not_recommended','公開条件・登城路・往復交通の個別資料が不足しています。初回訪問には勧めません。実際の難易度は未確定です。','個別調査不足による保守的判定');
}
function beginnerCard(root,c,facility=Array.isArray(c.castleIds)&&Array.isArray(c.people)){
 const b=beginnerAudit(c,facility),box=el('section',null,'beginner-rating');box.dataset.rating=b.key;box.append(el('small','初心者向け・訪問の目安'),el('strong',b.label),el('p',b.reason),el('small',b.evidence));if(b.checked)box.append(el('small','収録資料の確認日：'+b.checked));
 const fold=el('details',null,'beginner-evidence');fold.append(el('summary','判定根拠・調査項目（'+(5-b.missing.length)+'/5）'));
 const dl=el('dl',null,'guide-facts');for(const [k,label] of [['public','公開・見学条件'],['access','交通'],['learning','解説・見学内容'],['walk','歩行条件']]){const row=b.fields[k];field(dl,label,row.value||'個別資料不足');if(row.source)link(fold,label+'の出典 ↗',row.source);}
 field(dl,'位置情報',b.located?'収録参考地点あり（入口と異なる場合あり）':'施設固有座標なし');fold.append(dl);
 if(b.station){fold.append(el('p','最寄りの収録鉄道駅候補：'+b.station.name+'／直線約'+b.station.km+'km。道路経路・時刻表・入口を示すものではありません。','guide-note'));link(fold,'国土交通省・鉄道データ（2024年度）↗',b.station.source);}
 if(b.missing.length)fold.append(el('p','個別資料が不足する項目を調査済みとはみなしません。非推奨は、実際に立入不可・高難度と断定した評価ではありません。','guide-note'));
 box.append(fold);sourceList(box,b.sources.map((u,i)=>['判定関連資料 '+(i+1),u]));root.append(box);return box;
}
const facilityAliases={'一乗谷朝倉氏遺跡博物館':'福井県立一乗谷朝倉氏遺跡博物館','駿府城 東御門・巽櫓':'東御門・巽櫓','掛川城御殿':'掛川城二の丸御殿','城とまちミュージアム':'城とまちミュージアム（犬山市文化史料館）','れきしるこまき':'れきしるこまき（小牧山城史跡情報館）','史跡 勝瑞城館跡 展示室':'勝瑞城館跡現場事務所 展示室','長浜城歴史博物館':'長浜市長浜城歴史博物館'};
function facilityKey(m){return String(facilityAliases[m.name]||m.name||'').normalize('NFKC').replace(/[\s\u3000・（）()]/g,'').replace(/^(?:史跡|国指定史跡|市立)/,'').toLowerCase();}
function facilities(c){const d=data(c),list=[],index=new Map();const add=m=>{if(!m?.name)return;const key=facilityKey(m),old=index.get(key);if(old){for(const k of ['address','exhibits','hours','closed','fee','official','checked'])if(!old[k]&&m[k])old[k]=m[k];old.sources=[...new Set([...(old.sources||[]),...(m.sources||[])])];return;}index.set(key,m);list.push(m);};
 for(const m of window.CASTLE_MUSEUMS||[])if(m.castleIds?.includes(String(c.id)))add({...m,sources:[...(m.sources||[])]});
 // Existing catalogue takes precedence, then the individually researched sources.
 for(const m of A[c.id]?.museums||[])add({...m,sources:[...(m.sources||[])]});
 for(const m of d.museums||[]){let found=list.find(x=>x.official&&x.official===m.official&&facilityKey(x)===facilityKey(m));if(!found&&String(c.id)==='175'&&/勝瑞城館跡.*展示室/.test(m.name))found=list.find(x=>/勝瑞城館跡.*展示室/.test(x.name));if(found)continue;add({...m,exhibits:m.description,checked:d.checked,sources:[m.official,m.source].filter(Boolean)});}
 for(const m of window.CASTLE_EXTRAS?.[c.id]?.facilities||[])add({name:m.name,address:m.detail,exhibits:m.description,official:m.url,sources:[m.url],status:'旧収録資料・開館条件未確認'});
 const x=D.supplement?.museums?.[c.id];if(x){const limited=x.start||x.end;const isCurrent=(!x.start||day()>=x.start)&&(!x.end||day()<=x.end);add({name:x.name,address:x.address,exhibits:!limited||isCurrent?x.note:undefined,hours:!limited||isCurrent?x.hours:undefined,closed:!limited||isCurrent?x.closed:undefined,fee:!limited||isCurrent?x.fee:undefined,official:x.url,sources:[x.url],checked:x.checked,status:'既存の公式資料'});}for(const m of A[c.id]?.facilityUpdates||[]){if(!m.name||!m.official||!m.checked)continue;const k=facilityKey(m),old=index.get(k);if(old){for(const f of ['relation','exhibits','address','hours','closed','fee','official','status','checked','closureOngoing'])if(m[f]!=null&&m[f]!=='')old[f]=m[f];old.sources=[...new Set([...(old.sources||[]),...(m.sources||[]),m.official])];if(m.temporary)old.temporary=[...new Map([...(old.temporary||[]),...m.temporary].map(t=>[JSON.stringify([t.kind,t.start,t.end,t.text]),t])).values()];}else add({...m,sources:[...(m.sources||[])]});}return list;}
function day(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function period(m,k){let v=m[k];for(const t of m.temporary||[])if(t.start&&t.end&&t.start<=day()&&day()<=t.end&&t.values?.[k])v=t.values[k];return v;}
function history(c){const d=data(c),a=A[c.id]||{},h=D.heritage?.[c.id],u=D.supplement?.europe?.[c.id],items=[],seen=new Set();function push(body,source,title,confirmed){if(!body||seen.has(body.trim()))return;seen.add(body.trim());items.push({body,source,title,confirmed:!!confirmed});}push(a.history,a.historySource,'個別資料に基づく解説',a.historySource);push(d.history,d.historySource,'既存の個別調査',d.historySource);push(h?.history,h?.url,'国指定文化財等データベース',h?.url);push(u?.history,u?.url,'UNESCO・世界遺産資料',u?.url);push(c.history,c.historySource,'従来の城別概要',c.historyStatus==='official_reference'&&c.historySource);return {items,heritage:h,extra:u,addition:a,owners:a.owners||c.owners,catalog:d.catalog};}
function maps(c,mode){const u=new URL('https://maps.apple.com/directions');u.searchParams.set('destination',c.query||c.name+' '+c.area);u.searchParams.set('mode',mode);return u.href;}
function routeLinks(parent,c){const r=el('div',null,'guide-actions');link(r,'公共交通で行く ↗',maps(c,'transit'));link(r,'徒歩経路 ↗',maps(c,'walking'));parent.append(r);}

 // Offline discovery: straight-line reference distances and identical indexed owner names are separate evidence.
 let openRelatedCastle=null;
 function setOpenCastle(fn){openRelatedCastle=typeof fn==='function'?fn:null;}
 function distanceKm(a,b){if(![a.lat,a.lon,b.lat,b.lon].every(Number.isFinite))return Infinity;const rad=Math.PI/180,x=(b.lat-a.lat)*rad,y=(b.lon-a.lon)*rad,h=Math.sin(x/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(y/2)**2;return 6371*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,h))));}
 function discover(c){
  const sameRegion=x=>(x.group===3)===(c.group===3),id=String(c.id),pool=[...(window.CASTLES||[]),...(window.CASTLE_PREMIUM_DATA||[])].filter(x=>String(x.id)!==id&&sameRegion(x));
  const names=new Set(window.CASTLE_PEOPLE?.names?.(c)||[]);
  const byDistance=(a,b)=>a.km-b.km||a.item.name.localeCompare(b.item.name,'ja');
  const near=pool.map(item=>({item,km:distanceKm(c,item)})).filter(x=>x.km<=50).sort(byDistance).slice(0,8);
  const related=names.size?pool.map(item=>({item,km:distanceKm(c,item),names:(window.CASTLE_PEOPLE?.names?.(item)||[]).filter(n=>names.has(n))})).filter(x=>x.names.length).sort((a,b)=>b.names.length-a.names.length||byDistance(a,b)).slice(0,12):[];
  const layer=window.CASTLE_MUSEUM_LAYER,region=c.group===3?'eu':'jp';
  const museums=layer?(layer.catalogue()||[]).filter(m=>m.region===region&&layer.valid(m)).map(item=>({item,km:distanceKm(c,item)})).filter(x=>x.km<=25).sort(byDistance).slice(0,10):[];
  return {near,related,museums};
 }
 function discoveryPanel(root,c){
  const fold=el('details',null,'guide-source-fold'),body=el('div');fold.append(el('summary','周辺の城・資料館・同じ城主や一族を探す'),body);let ready=false;
  fold.addEventListener('toggle',()=>{if(!fold.open||ready)return;ready=true;const result=discover(c);
   body.append(el('p','収録済み地点から検索。距離は参考座標間の直線距離であり、徒歩・公共交通の距離ではありません。','guide-intro'));
   const section=(title,rows,format,action,empty)=>{const box=el('section',null,'guide-highlight');box.append(el('h3',title));if(!rows.length)box.append(el('p',empty,'guide-intro'));for(const x of rows){const b=button(format(x),()=>action(x.item));b.className='guide-text-button';box.append(b);}body.append(box);};
   const label=x=>x.item.name+'（'+x.item.area+'・直線約'+x.km.toFixed(1)+'km）';
   const open=x=>{const dlg=root.closest('dialog');if(openRelatedCastle&&dlg)openRelatedCastle(String(x.id),dlg);};
   section('近くの城（50km以内）',result.near,label,open,'範囲内の収録地点なし。');
   section('城主・一族の共通する城',result.related,x=>x.item.name+' ｜ '+x.names.join('・'),open,'共通の索引名なし。');
   body.append(el('p','共通名は索引上の一致です。同時期の領有や直接の歴史的関係を保証しません。','guide-intro'));
   section('近くの資料館（25km以内）',result.museums,x=>label(x)+(window.CASTLE_MUSEUM_LAYER?.activeClosure?.(x.item,day())?'・休館情報あり':''),x=>window.CASTLE_MUSEUM_LAYER?.detail(x),'座標を確認した施設の収録なし。城別の資料館タブも確認してください。');
  });root.append(fold);
 }

function overview(root,c,select){
 const d=data(c),a=A[c.id]||{},h=history(c),r=access(c),m=facilities(c);
 const hero=el('section',null,'guide-overview');
 hero.append(el('div',[c.area,a.kind||c.kind].filter(Boolean).join('  /  '),'guide-eyebrow'),el('h3','城の概要','guide-section-heading'));
 const cards=el('div',null,'guide-overview-grid');
 for(const [key,label,value,sub] of [['traffic','アクセス',r.kind==='verified'?labels[r.grade]:r.kind==='walk'?'徒歩：'+labels[r.grade]:'未判定',r.kind==='walk'?'暫定・総合評価は未確定':r.kind==='verified'?'往復交通を照合':'経路・時刻表を確認'],['museum','関連施設',m.length?m.length+'件':a.museumAbsence?'展示なしの記録':'未確認','展示・開館・料金'],['hist','歴史',h.items.some(x=>x.confirmed)?'出典あり':'参考情報','歴史解説・年表'],['record','訪問記録','記録する','御城印・スタンプ・メモ']]){
  const card=button('',()=>select(key));card.className='guide-overview-card';card.append(el('small',label),el('strong',value),el('span',sub));cards.append(card);
 }
 hero.append(cards);root.append(hero);beginnerCard(root,c);
 if(a.visitStatus){const warning=el('section',null,'guide-alert');warning.append(el('strong','見学・交通上の注意'),el('p',a.visitStatus));if(a.checked)warning.append(el('small','確認：'+a.checked));sourceList(warning,[['公式の注意案内',a.visitStatusSource]]);root.append(warning);}
 routeLinks(root,c);
 const info=el('dl',null,'guide-facts');field(info,'所在地',a.address||d.address||c.address||h.heritage?.address||c.area);field(info,'城の種類',a.kind||c.kind);field(info,'主な城主・勢力',h.owners||h.catalog?.founder,c);field(info,'築城・改修年代',h.catalog?.years);if(a.timeline?.length)field(info,'年表の最初の収録年代',a.timeline[0][0]);root.append(info);if(a.ownersEvidence){note(root,a.ownersEvidence);sourceList(root,[['城主・関係勢力の出典',a.ownersSource]]);}
 const body=a.highlights||h.items.find(x=>x.confirmed)?.body||h.items[0]?.body;
 if(body){const card=el('section',null,'guide-highlight');card.append(el('h3',a.highlights?'見学のポイント':'歴史概要'),el('p',body));const b=button('歴史・年表を見る',()=>select('hist'));b.className='guide-text-button';card.append(b);root.append(card);}
 sourceList(root,[['公式交通案内',a.accessSource||d.accessSource],['城の公式案内',d.official],['史跡資料',h.heritage?.url],['既存の城別資料',c.source],['参考位置・資料索引',c.positionSource||(/^Q\d+$/.test(String(c.id))?'https://www.wikidata.org/wiki/'+c.id+'?uselang=ja':null)]]);
 const atlasActions=el('div',null,'ha-actions');atlasActions.append(button('歴史タイムマシンで見る',()=>openAtlas(c)),button('時代別勢力地図',()=>openAtlas(c,'power')),button('見どころを見る',()=>select('sights')),button('別の城と比較',()=>openAtlas(c,'compare')));root.append(atlasActions);
 discoveryPanel(root,c);
}
function traffic(root,c){const d=data(c),a=A[c.id]||{},r=access(c);const main=el('div',null,'guide-rating guide-rating-'+r.grade);main.append(el('strong',r.label),el('p',r.detail));root.append(main);beginnerCard(root,c);routeLinks(root,c);if(a.visitStatus){note(root,'見学・交通上の注意（確認日 '+(a.checked||'未確認')+'）：'+a.visitStatus);sourceList(root,[['注意情報の出典',a.visitStatusSource]]);}if(r.kind==='walk')note(root,'総合難易度は未判定です。暫定評価は最短ルート・運行本数・実際の安全性を保証しません。');const facts=el('dl',null,'guide-facts');field(facts,'主な行き方',r.route||'公式の公共交通案内は未収録');if(a.routeScope)field(facts,'確認できた経路の範囲',({recorded_route:'記録済みの公共交通・徒歩経路',trailhead_only:'登山口付近まで。登城区間は別',taxi_only:'タクシー案内のみ',car_only:'自動車案内のみ',entry_only:'進入口のみ',museum_origin:'資料館からの経路のみ',museum_only:'資料館まで。城跡への経路は未照合',booking_only:'予約制・催行条件あり',car_trailhead:'駐車場起点の登山経路のみ'})[a.routeScope]||a.routeScope);if(a.walkDistance)field(facts,'出典に掲載された距離',a.walkDistance.segment+'：'+a.walkDistance.text);if(a.walkQualitative)field(facts,'徒歩案内の原表記',a.walkQualitative);field(facts,'登城・地形',a.terrain||d.terrain||((c.kind==='山城'||c.kind==='平山城')?'城の種別上、坂・階段の可能性があります。実際の経路は要確認。':'個別の歩行条件は未確認'));if(d.stationCandidate){const s=d.stationCandidate;field(facts,'駅との地理的な距離',s.name+'（直線約'+Number(s.km).toFixed(1)+'km）'+(s.notSuggested||s.km>10?'／推奨経路ではない':'／旧座標に基づく参考値'));}else if(!r.source){link(root,'公式の交通案内を探す ↗',officialSearch(c,c.group===3?'official public transport directions':'公共交通 アクセス 公式'));}field(facts,'開城・見学時間',period(d,'hours')||a.hours);field(facts,'休城・定休日',period(d,'closed')||a.closed);field(facts,'料金',period(d,'fee')||a.fee);root.append(facts);railCastlePanel(root,c);const fold=el('details',null,'guide-source-fold');fold.append(el('summary','評価の基準'),el('p','徒歩のみの暫定指標：10分以内＝良好、20分以内＝普通、40分以内＝悪い、40分超＝かなり悪い。総合評価は往復時刻表・運行間隔・乗換・季節制限まで確認できた場合に限る。直線距離だけでは評価しない。'));root.append(fold);if(r.kind==='verified')note(root,'総合評価の根拠となる時刻表の確認月：'+a.ratingMonth+'。ダイヤ改正・運休・臨時便は出発前に再確認してください。');else if(a.ratingMonth)note(root,'過去に照合した時刻表：'+a.ratingMonth+'。現在月の確認がないため評価を保留しています。');if(r.kind!=='verified'){const f=el('details',null,'guide-source-fold');f.append(el('summary','最新の往復時刻表を確認する'),el('p','以下は確認先です。平日・土休日の往路と帰路、運行間隔・季節制限の照合前は総合評価を確定しません。'));for(const u of a.timetableCandidates||[])link(f,'交通事業者の確認先（照合未完了） ↗',u);link(f,'公式時刻表を検索 ↗',officialSearch(c,c.group===3?'official public transport timetable':'公共交通 時刻表 平日 土休日 公式'));root.append(f);}sourceList(root,[['公式交通案内',r.source],['追加交通案内',a.accessSource],['距離の出典',a.walkDistance?.source],['徒歩案内の出典',a.walkQualitativeSource],...(a.extraSources||[]).filter(u=>u!==a.historySource).map((u,i)=>['関連案内 '+(i+1),u]),['地形・見学上の注意',a.terrainSource||a.historySource||d.official],['国土数値情報・駅参考データ（2024年）',d.stationCandidate?stationSource:null],...([...(d.ratingSources||[]),...(a.ratingSources||[])].map((u,i)=>['交通事業者の時刻表 '+(i+1),u]))]);}
function museum(root,c){
 const list=facilities(c),a=A[c.id]||{},now=day();
 root.append(el('h3','関連資料館・展示施設','guide-section-heading'),el('p',list.length+'件の収録施設。城内展示・地域史館・所蔵先は区別して掲載。','guide-intro'));
 if(a.museumAbsence&&!list.length)note(root,'自治体が展示なしと回答した記録：'+a.museumAbsence.asOf+'／対象：'+a.museumAbsence.scope+'。現況は要再確認。');
 if(a.museumStatus){const box=el('section',null,'guide-highlight');box.append(el('h4','展示・所蔵調査'),el('p',a.museumStatus));sourceList(box,[['公開条件の出典',a.museumStatusSource]]);root.append(box);}
 if(!list.length){if(!a.museumStatus)note(root,'関連施設は未収録です。施設が存在しないという意味ではありません。');link(root,'公式施設を探す ↗',officialSearch(c,c.group===3?'museum visitor centre':'資料館 博物館 公式'));return;}
 for(const m of list){
  const card=el('article',null,'guide-museum'),head=el('div',null,'guide-museum-head');
  const active=(m.temporary||[]).filter(t=>t.start&&t.end&&t.start<=now&&now<=t.end),closure=!!m.closureOngoing||active.some(t=>t.kind==='closure');
  if(closure)head.append(el('span','休館案内あり','guide-closure-label'));
  head.append(el('h4',m.name));if(m.relation)head.append(el('p',m.relation,'guide-note'));card.append(head);beginnerCard(card,{...m,area:m.area||c.area,region:m.region||(c.group===3?'eu':'jp')},true);
  if(m.closureOngoing||active.length){const notice=el('div',null,'guide-alert guide-alert-compact');if(m.closureOngoing)notice.append(el('p','長期休館の案内あり。再開日は公式案内で確認。'));for(const t of active){notice.append(el('p',t.text+'（'+t.start+'〜'+t.end+'）'));if(t.source)link(notice,'公式のお知らせ ↗',t.source);}card.append(notice);}
  const exhibit=m.exhibits||m.description;if(exhibit){const intro=el('p',exhibit,'guide-museum-exhibits');card.append(intro);}
  const facts=el('dl',null,'guide-facts guide-facility-facts');field(facts,'開館時間',period(m,'hours'));field(facts,'休館日',period(m,'closed'));field(facts,'料金',period(m,'fee'));card.append(facts);
  const actions=el('div',null,'guide-actions');link(actions,'公式案内 ↗',m.official);const q=new URL('https://maps.apple.com/search');q.searchParams.set('query',m.name+' '+(m.address||c.area));link(actions,'Appleマップ ↗',q.href);card.append(actions);
  const more=el('details',null,'guide-source-fold guide-facility-more');more.append(el('summary','所在地・確認状況・出典'));const info=el('dl',null,'guide-facts');field(info,'住所',m.address);if(m.checked)field(info,'情報確認日',m.checked);if(m.status)field(info,'公開・展示状況',m.status);more.append(info);
  for(const t of m.temporary||[]){if(t.start&&t.end&&now<t.start){note(more,'予定：'+t.text+'（'+t.start+'〜'+t.end+'）');if(t.source)link(more,'予定の出典 ↗',t.source);}else if(t.kind==='closure'&&t.precision&&t.precision!=='day'&&t.end&&now>t.end){note(more,'以前の休館予定期間は終了。再開状況は公式確認。');if(t.source)link(more,'休館の出典 ↗',t.source);}else if(t.kind!=='closure'&&t.start&&t.end&&now>t.end){note(more,'終了済み：'+t.text+'（'+t.end+'まで）');}}
  const links=el('div',null,'guide-sources');for(const [i,u] of [...new Set([m.official,...(m.sources||[])].filter(Boolean))].entries())link(links,'資料 '+(i+1)+' ↗',u);more.append(links);card.append(more);root.append(card);
 }
 const b=button('関連施設を一覧・地図で見る',()=>window.CASTLE_MUSEUM_LAYER?.open(c));b.className='guide-wide-button';root.append(b);
 note(root,'地図ピンは位置確認済みの施設のみ。その他はAppleマップで施設名・住所を検索できます。');
}
function hist(root,c){const h=history(c),a=h.addition;const f=el('dl',null,'guide-facts');field(f,'主な城主・関係勢力',h.owners||h.catalog?.founder,c);field(f,'築城・改修年代',h.catalog?.years);if(a.timeline?.length)field(f,'年表の最初の収録年代',a.timeline[0][0]);field(f,'史跡・文化財',h.heritage?[h.heritage.name,h.heritage.type,h.heritage.date?'指定 '+h.heritage.date:''].filter(Boolean).join(' ／ '):h.catalog?.status);root.append(f);if(a.ownersEvidence){note(root,a.ownersEvidence);sourceList(root,[['城主・関係勢力の出典',a.ownersSource]]);}if(a.timeline?.length){root.append(el('h3','歴史年表'));const tl=el('ol',null,'guide-timeline');for(const [date,body] of a.timeline){const li=el('li');li.append(el('strong',date),el('p',body));tl.append(li);}root.append(tl);if(a.timelineBasis)note(root,a.timelineBasis);sourceList(root,[['年表の出典',a.timelineSource||a.historySource]]);}if(!a.timeline?.length&&h.heritage?.date){root.append(el('h3','文化財指定の記録'));const f=el('dl',null,'guide-facts');field(f,'指定日',h.heritage.date);if(h.heritage.special)field(f,'特別指定日',h.heritage.special);root.append(f);sourceList(root,[['文化財指定の出典',h.heritage.url]]);}root.append(el('h3','歴史解説'));if(!h.items.length)note(root,'個別の歴史解説は未収録です。事実を推測で補わず、資料を確認してください。');const sorted=[...h.items].sort((x,y)=>Number(y.confirmed)-Number(x.confirmed));for(let i=0;i<sorted.length;i++){const x=sorted[i];const card=i===0?el('article',null,'guide-history'):el('details',null,'guide-history');card.append(el(i===0?'h4':'summary',x.title+(x.confirmed?'':'（参考・一次資料未照合）')),el('p',x.body));sourceList(card,[['この解説の出典',x.source],...(x.source===a.historySource?(a.extraSources||[]).map((u,i)=>['関連史料 '+(i+1),u]):[])]);root.append(card);}if(a.highlights){const card=el('div',null,'guide-highlight');card.append(el('h3','遺構を見る視点'),el('p',a.highlights));root.append(card);}const links=el('div',null,'guide-sources');root.append(el('h3','さらに調べる'));for(const m of window.CASTLE_EXTRAS?.[c.id]?.materials||[])link(links,m.name+' ↗',m.url);if(c.group!==3){link(links,'城名で発掘報告書を探す ↗',officialSearch(c,'site:sitereports.nabunken.go.jp 発掘調査報告書'));link(links,'城名で文化財を探す ↗',officialSearch(c,'site:bunka.nii.ac.jp OR site:kunishitei.bunka.go.jp'));link(links,'全国遺跡報告総覧（発掘報告書検索） ↗','https://sitereports.nabunken.go.jp/ja');link(links,'文化遺産オンライン ↗','https://bunka.nii.ac.jp/');link(links,'国立公文書館デジタルアーカイブ ↗','https://www.digital.archives.go.jp/');}else {link(links,'城名で公式歴史資料を探す ↗',officialSearch(c,'castle official history'));link(links,'Europeana（欧州歴史資料） ↗','https://www.europeana.eu/');}const wiki=new URL('https://ja.wikipedia.org/w/index.php');wiki.searchParams.set('search',c.name);link(links,'Wikipediaで城名を検索（参考） ↗',wiki.href);root.append(links);}

const HISTORY_SITES=[[23,"https://www.odawaracastle.com/history/index.html",[[1501,1589,"後北条氏"]],["総構の痕跡","近世城郭と戦国期の防御施設の違い"]],[24,"https://www.city.kofu.lg.jp/k096/p005551.html",[[1520,1580,"武田氏"]],["館中心部","西曲輪・味噌曲輪","武田氏滅亡後に築かれた高石垣"]],[29,"https://www.matsumoto-castle.jp/about/history",[[1591,1612,"石川氏"],[1614,1616,"小笠原氏"],[1618,1632,"戸田氏"],[1634,1637,"松平氏"],[1639,1641,"堀田氏"],[1643,1724,"水野氏"],[1727,1870,"戸田氏"]],["現存天守","月見櫓・辰巳附櫓"]],[39,"https://www.city.gifu.lg.jp/kankoubunka/kankou/1013051/1005097/1034742/1034737.html",[[1540,1566,"斎藤氏"],[1568,1581,"織田氏"]],["金華山の地形","山麓・山上の遺構と後世の建物の区別"]],[44,"https://www.nagoyajo.city.nagoya.jp/learn/history/chronology/",[[1617,1868,"尾張徳川氏"]],["天守台・石垣","復元本丸御殿","現存隅櫓"]],[51,"https://www.pref.shiga.lg.jp/sa00/29045.html",[[1580,1581,"織田氏"],[1583,1584,"織田氏"]],["大手道","天主跡","石垣と発掘調査の成果"]],[59,"https://www.city.himeji.lg.jp/castle/0000007750.html",[[1586,1599,"木下氏"],[1601,1616,"池田氏"],[1618,1638,"本多氏"],[1640,1648,"松平氏"],[1650,1666,"榊原氏"],[1668,1681,"松平氏"],[1683,1703,"本多氏"],[1705,1740,"榊原氏"],[1742,1748,"松平氏"],[1750,1868,"酒井氏"]],["連立式天守群","西の丸","門と通路の防御構造"]],[77,"https://www.city.takamatsu.kagawa.jp/smph/kurashi/kurashi/shisetsu/park/tamamo/nenpyo.html",[[1589,1639,"生駒氏"],[1643,1867,"高松松平氏"]],["月見櫓・艮櫓","海水を引いた堀","天守台"]],[79,"https://www.city.imabari.ehime.jp/museum/imabarijo/about/",[[1603,1634,"藤堂氏"],[1636,1868,"久松松平氏"]],["海水の堀","石垣","模擬天守と再建鉄御門"]],[9,"https://www.city.akita.lg.jp/kanko/kanrenshisetsu/1002685/1009873/1009870/1002300.html",[[1605,1868,"佐竹氏"]],[]],[74,"https://kankou.iwakuni-city.net/iwakunijyo.html",[[1609,1614,"吉川氏"]],[]],[96,"https://www.kankou-nichinan.jp/tourisms/300/",[[1589,1870,"伊東氏"]],[]]];
const historySiteIndex=new Map(HISTORY_SITES.map(row=>[String(row[0]),row]));
function sightPanel(root,c){
 const a=A[c.id]||{},seed=historySiteIndex.get(String(c.id)),section=el('section',null,'guide-sights');
 section.append(el('h3','現地の見どころ','guide-section-heading'));
 const vals=seed?.[3]?.length?seed[3]:a.highlights?[a.highlights]:[];
 if(vals.length){const ul=el('ul',null,'sight-list');for(const x of vals)ul.append(el('li',x));section.append(ul);const src=seed?.[3]?.length?seed[1]:a.highlightsSource||a.historySource;if(src)sourceList(section,[['見どころ・関連資料の出典',src]]);else note(section,'個別出典未収録。');}
 else note(section,'個別の見どころは未調査です。推測で遺構や公開状況を補っていません。');
 if(a.terrain)note(section,'地形・歩行上の注意：'+a.terrain);if(a.visitStatus)note(section,'公開・交通の注意：'+a.visitStatus);
 note(section,'現存・復元・模擬建造物を区別し、立入り可否は公式案内を確認してください。');
 link(section,'公式の見学案内を探す ↗',officialSearch(c,'公式 見どころ 史跡'));root.append(section);
}
function sights(root,c,select){sightPanel(root,c);beginnerCard(root,c);const actions=el('div',null,'guide-actions');actions.append(button('昔と今の画像',()=>select('photos')),button('交通・公開情報',()=>select('traffic')));root.append(actions);discoveryPanel(root,c);}
function directorySights(root,c){sightPanel(root,c);const box=el('details',null,'guide-source-fold'),target=el('div');box.append(el('summary','昔と今の画像・関連資料（オンライン）'),target);box.addEventListener('toggle',()=>{if(box.open){target.replaceChildren();window.CASTLE_WIKI_LIVE?.mount(target,c,'photos')}else{window.CASTLE_WIKI_LIVE?.stop(target);target.replaceChildren()}});root.append(box);}
const renderers={overview,traffic,museum,hist,sights};
const guideStates=new WeakMap();
const guideTabs=[['overview','概要'],['hist','歴史'],['traffic','アクセス'],['museum','資料館'],['sights','見どころ'],['photos','昔と今・写真'],['record','記録']];
function stopGuideWiki(state){if(state.wikiRoot)window.CASTLE_WIKI_LIVE?.stop?.(state.wikiRoot);state.wikiRoot=null;}
function optionalWiki(state,c,key){
 const panel=state.panel,mode=key==='hist'?'history':key;
 if(key==='photos'){state.wikiRoot=panel;window.CASTLE_WIKI_LIVE?.mount?.(panel,c,'photos');return;}
 const fold=el('details',null,'guide-source-fold guide-online-fold'),target=el('div');
 fold.append(el('summary',key==='hist'?'Wikipediaの追加解説（オンライン）':key==='traffic'?'Wikipediaの交通参考情報（オンライン）':'Wikipediaの施設参考情報（オンライン）'),target);
 fold.addEventListener('toggle',()=>{if(!fold.isConnected)return;if(fold.open){if(state.wikiRoot===target)return;stopGuideWiki(state);state.wikiRoot=target;window.CASTLE_WIKI_LIVE?.mount?.(target,c,mode);}else if(state.wikiRoot===target){stopGuideWiki(state);target.replaceChildren();}});
 panel.append(fold);
}
function mount(c,extra=false,keepTab=false){
 const dlg=$(extra?'premium-castle-detail':'detail');if(!dlg)return;
 let state=guideStates.get(dlg);
 if(!state){
  const header=dlg.querySelector('.dialog-title');if(!header)return;
  const datePanel=!extra?$('visit-date-panel'):null,original=Array.from(dlg.children).filter(x=>x!==header),nav=el('nav',null,'guide-nav'),scroll=el('div',null,'guide-scroll'),panel=el('section',null,'guide-panel'),legacy=el('details',null,'guide-legacy'),record=el('section',null,'guide-record-slot'),calendar=el('section',null,'guide-calendar-slot');
  const uid=dlg.id+'-guide';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','城の詳細メニュー');panel.id=uid+'-panel';panel.setAttribute('role','tabpanel');
  legacy.append(el('summary','従来の詳細・地図資料・補足情報'));
  const recordIds=new Set(['daily-mark-panel','record-panel','visit-history-panel','field-panel','photo-panel']);
  for(const n of original){if(!extra&&recordIds.has(n.id))record.append(n);else if(extra&&n.querySelector?.('#premium-castle-visit'))record.append(n);else legacy.append(n);}
  if(datePanel)calendar.append(datePanel);
  scroll.append(panel,calendar,record,legacy);dlg.append(nav,scroll);dlg.classList.add('guide-ready');
  state={dlg,nav,scroll,panel,legacy,record,calendar,uid,active:'overview',castleId:null,wikiRoot:null,select:null};guideStates.set(dlg,state);
  dlg.addEventListener('close',()=>stopGuideWiki(state));
 }
 const {nav,scroll,panel,legacy,record,calendar,uid}=state;
 const preserve=!!keepTab&&state.castleId===String(c.id),prior=preserve?state.active:'overview',priorScroll=preserve?scroll.scrollTop:0;
 state.castleId=String(c.id);
 const select=(key,options={})=>{
  if(!guideTabs.some(x=>x[0]===key))return;
  const restore=options.restore||0;stopGuideWiki(state);
  state.active=key;nav.dataset.active=key;legacy.open=false;legacy.hidden=key!=='overview';record.hidden=key!=='record';calendar.hidden=key!=='traffic'||extra||!!$('research-panel')?.hidden||!calendar.children.length;
  panel.setAttribute('aria-labelledby',uid+'-tab-'+key);
  for(const b of nav.querySelectorAll('button')){const current=b.dataset.tab===key;b.setAttribute('aria-selected',String(current));b.setAttribute('aria-pressed',String(current));b.tabIndex=current?0:-1;}
  panel.replaceChildren();
  if(key==='record'){panel.append(el('h3',extra?'訪問記録':'城巡りの記録','guide-section-heading'),el('p',extra?'この城の訪問済み設定を変更できます。':'御城印、スタンプ、訪問日、メモと写真を一か所で管理。','guide-intro'));if(extra&&!record.children.length)note(panel,'訪問記録の操作は概要の補足情報から利用できます。');}
  else if(key==='photos'){panel.append(el('p','城の写真・関連画像。オンライン取得時は画像ごとの出典と利用条件を表示します。','guide-intro'));optionalWiki(state,c,key);}
  else {
   renderers[key](panel,c,select);
   if(key!=='overview'&&key!=='sights')optionalWiki(state,c,key);
   const fold=el('details',null,'guide-source-fold guide-observation-fold'),target=el('div');
   if(window.CASTLE_SOURCE_REFRESH?.render){fold.append(el('summary','出典の更新・追加調査候補'),target);panel.append(fold);window.CASTLE_SOURCE_REFRESH.render(target,c,key);}
  }
  scroll.scrollTop=restore;
  if(!options.restore)window.CASTLE_VISUAL?.motion(panel,'panel');
 };
 state.select=select;nav.replaceChildren();
 for(const [key,label] of guideTabs){const b=button(label,()=>select(key));b.dataset.tab=key;b.id=uid+'-tab-'+key;b.setAttribute('role','tab');b.setAttribute('aria-controls',panel.id);b.addEventListener('keydown',e=>{const i=guideTabs.findIndex(t=>t[0]===key);let index;if(e.key==='ArrowRight'||e.key==='ArrowDown')index=(i+1)%guideTabs.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')index=(i+guideTabs.length-1)%guideTabs.length;else if(e.key==='Home')index=0;else if(e.key==='End')index=guideTabs.length-1;else return;e.preventDefault();select(guideTabs[index][0]);nav.querySelectorAll('button')[index].focus();});nav.append(b);}
 select(prior,{restore:priorScroll});
}
function selectTab(key,extra=false){const dlg=$(extra?'premium-castle-detail':'detail');guideStates.get(dlg)?.select?.(key);}

// Merge only checked field additions into legacy display. Keep confirmed access ratings,
// timing rules and existing storage intact; guide uses its own dated field notes.
function mergeResearch(id,old){const a=A[id];if(!a)return old||{};const d={...(old||{})};if(!d.level){for(const k of ['route','walk','accessSource'])if(a[k]!=null)d[k]=a[k];}for(const k of ['address','history','historySource','terrain'])if(a[k]&&(!d[k]||k==='address'||k==='history'&&a.historySource||k==='historySource'&&a.history))d[k]=a[k];if(String(id)==='175'&&d.museums)d.museums=d.museums.map(m=>/勝瑞城館跡.*展示室/.test(m.name)?{...m,address:'徳島県板野郡藍住町勝瑞字東勝地267-1',official:'https://aizumi-shouzui.sakura.ne.jp/iseki/access.html'}:m);return d;}
function audit(c){const a=A[c.id]||{},d=data(c),h=history(c),m=facilities(c),r=access(c),s=walkSegments[c.id],date=day();const https=u=>{try{return new URL(u).protocol==='https:'}catch{return false}};const present=v=>typeof v==='string'&&v.trim()&&!/^(?:未確認|不明|要確認|未調査|未収録|調査中|なし)$/.test(v.trim())&&!/^(?:施設|城|公式|詳細|最新|個別|現在|通常|開館|営業|時期|季節|料金|日程|展示|予約|公開|見学|利用|所在地|住所|入館|来場|休館|現地|要|事前|各種|常設|城内|博物館|資料館|特別|企画|開催|運営|当日|運行|公開日|営業時間|所蔵|定休日|会場|サイト|案内)[^0-9０-９]{0,25}(?:参照|要確認|未確認|未照合|未公表|問い合わせ|お問い合わせ|確認)$/.test(v.trim());const distanceEvidence=Boolean(a.walkDistance?.text&&a.walkDistance?.segment&&https(a.walkDistance?.source));const qualitativeWalk=Boolean(a.walkQualitative&&https(a.walkQualitativeSource));const officialWalk=!(a.walkValidUntil&&date>a.walkValidUntil)&&[a.walk,d.walk,s?.minutes].some(v=>Number.isFinite(v)&&v>=0)&&https(a.walkSource||a.accessSource||d.accessSource);const route=Boolean(r.route&&https(r.source||a.accessSource||d.accessSource));const scope=a.routeScope|| (route?'recorded_route':'unknown');const displayUnconfirmed=m.length>0&&m.every(x=>/(?:過去の特別展|過去の企画展|展示は未確認|展示先は未確認|展示は保証しない|オンライン資料|所蔵先。|独立した資料館ではない|現在の展示は別|常設展示は未確認)/.test([x.relation,x.status,x.exhibits].filter(Boolean).join(' ')));const fields=m.map(x=>({name:x.name,missing:['exhibits','address','hours','closed','fee'].filter(k=>!present(k==='exhibits'?x.exhibits||x.description:period(x,k))),source: x.official||x.sources?.[0]||'',status:x.status||'',relation:x.relation||''}));return {history:h.items.length>0,historySourced:h.items.some(x=>x.confirmed&&https(x.source)),museum:m.length>0,museumDisplayUnconfirmed:displayUnconfirmed,museumAbsence:a.museumAbsence||null,museumStatus:a.museumStatus||'',museumFields:fields,route,scope,walk:officialWalk,walkDistance:distanceEvidence,walkQualitative:qualitativeWalk,visitStatus:a.visitStatus||'',rating:r.kind==='verified',ratingMonth:a.ratingMonth||'',ratingSources:a.ratingSources||[],missing:[...(h.items.some(x=>x.confirmed&&https(x.source))?[]:['history']),...(m.length?(displayUnconfirmed?['museum-current-status']:[]):a.museumAbsence?['museum-current-status']:['museum']),...(fields.some(x=>x.missing.length||!https(x.source))?['museum-details']:[]),...(route?[]:['route']),...(officialWalk?[]:['walking']),...(['trailhead_only','taxi_only','car_only','entry_only','museum_origin','museum_only','booking_only','car_trailhead'].includes(scope)?['route-scope']:[]),...(r.kind==='verified'?[]:['rating'])]};}
function matchesAccess(c,value){const r=access(c);if(value==='walk')return r.kind==='walk';if(value.startsWith('walk-'))return r.kind==='walk'&&r.grade===Number(value.slice(5));if(value==='distance')return r.kind==='distance';if(value==='missing')return r.kind==='pending';return String(r.kind==='verified'?r.grade:0)===value;}

 // Offline full-text index. Build only on first search, keep name results ahead of body matches.
 const searchRecords=new Map();
 function resetSearch(){searchRecords.clear();}
 function searchNorm(x){return String(x??'').normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));}
 function searchRecord(c){
  const id=String(c.id);if(searchRecords.has(id))return searchRecords.get(id);
  const h=history(c),a=h.addition||{},d=data(c),m=facilities(c);
  const sections=[];
  const add=(label,v)=>{const value=(Array.isArray(v)?v.flat(Infinity):[v]).filter(x=>typeof x==='string'||typeof x==='number').join(' ').trim();if(value)sections.push({label,value,norm:searchNorm(value)});};
  add('名称',[c.name,...(c.aliases||[]),c.area,c.place,c.query,c.kind,a.kind,c.group===3?'':String(c.num??''),h.heritage?.name,h.heritage?.type,h.extra?.name]);
  add('城主・関係勢力',[h.owners,c.owners,window.CASTLE_PEOPLE?.names?.(c)||[],h.catalog?.founder]);
  add('歴史',h.items.map(x=>x.body));add('年表',[a.timeline||[],h.catalog?.years,h.heritage?.date,h.heritage?.special]);
  add('見学・遺構',[a.highlights,a.terrain,d.terrain,c.address,a.address,d.address]);add('交通',[a.route,d.route]);
  for(const x of m)add('資料館 '+x.name,[x.name,x.exhibits||x.description,x.address,x.people||[],x.aliases||[]]);
  const record={name:searchNorm(c.name),sections,all:sections.map(x=>x.norm).join(' ')};searchRecords.set(id,record);return record;
 }
 function fullTextSearch(c,q){
  const query=searchNorm(q).trim(),words=query.split(/\s+/).filter(Boolean);if(!words.length)return null;
  const r=searchRecord(c);if(!words.every(x=>r.all.includes(x)))return null;
  const hit=r.sections.find(x=>words.every(w=>x.norm.includes(w)))||r.sections.find(x=>words.some(w=>x.norm.includes(w)));
  let rank=r.name===query?0:r.name.startsWith(query)?1:r.name.includes(query)?2:hit?.label==='名称'?3:hit?.label==='城主・関係勢力'?4:5;
  const i=hit?hit.norm.indexOf(words.find(w=>hit.norm.includes(w))||''):0;
  const start=Math.max(0,i-22),snippet=hit&&rank>=3?hit.label+'：'+(start?'…':'')+hit.value.slice(start,start+75)+(hit.value.length>start+75?'…':''):'';
  return {rank,snippet};
 }


 // History atlas: the source's date label remains authoritative. The map depicts
 // present-day reference coordinates of places associated with documented events,
 // never reconstructed territorial control or a castle's existence on a chosen day.
 const atlasCategories=['築城・建築','戦乱・軍事','城主・政治','廃城・破却','保存・文化財','その他'];
 const atlasState={mode:'time',region:'jp',area:'',year:1600,span:'25',category:'all',query:'',focus:null,limit:60,left:'',right:''};
 const atlasCoast=new Map();let atlasCache=null;
 const atlasCastles=()=>[...(window.CASTLES||[]),...(window.CASTLE_PREMIUM_DATA||[]).map(c=>({...c,group:4}))];
 const atlasRegion=c=>c.group===3?'eu':'jp';
 const atlasClean=s=>String(s??'').normalize('NFKC').toLowerCase();
 const validYear=n=>Number.isInteger(n)&&n>=1&&n<=9999;
 function dateRange(label){
  const s=String(label||'').normalize('NFKC').trim().replace(/[～〜–—]/g,'~').replace(/\s+/g,'');
  let bc=s.match(/^紀元前(\d{1,2})(?:~(\d{1,2}))?世紀(?:前半|後半|初頭|末|中頃|頃)?$/);
  if(bc){const a=+bc[1],b=+(bc[2]||bc[1]);if(a>=1&&b>=1)return {start:-Math.max(a,b)*100,end:-((Math.min(a,b)-1)*100+1),precision:'紀元前・世紀の広い範囲'};}
  bc=s.match(/^紀元前(\d{1,4})(?:~(\d{1,4}))?年(?:頃)?$/);
  if(bc){const a=+bc[1],b=+(bc[2]||bc[1]);if(a>=1&&b>=1)return {start:-Math.max(a,b),end:-Math.min(a,b),precision:s.includes('頃')?'紀元前・概算':'紀元前'};}
  let m=s.match(/^(\d{1,4})-(\d{2})-(\d{2})$/);
  if(m&&validYear(+m[1]))return {start:+m[1],end:+m[1],precision:'年月日'};
  m=s.match(/^(\d{1,4})年?(?:~)(\d{1,4})年(?:度)?(?:頃)?$/);
  if(m){let a=+m[1],b=+m[2];if(m[2].length<m[1].length){const n=10**m[2].length;b=Math.floor(a/n)*n+b;if(b<a)b+=n;}if(validYear(a)&&validYear(b)&&b>=a)return {start:a,end:b,precision:s.includes('頃')?'概算の範囲':s.includes('年度')?'年度の範囲':'年の範囲'};}
  m=s.match(/^(\d{1,2})世紀(?:前半|後半|初頭|末|中頃|半ば|頃)?~(\d{1,2})世紀(?:前半|後半|初頭|末|中頃|半ば|頃)?$/)||s.match(/^(\d{1,2})~(\d{1,2})世紀(?:頃)?$/);
  if(m&&+m[1]>=1&&+m[2]>=+m[1])return {start:(+m[1]-1)*100+1,end:+m[2]*100,precision:'世紀の広い範囲'};
  m=s.match(/^(\d{1,2})世紀(?:前半|後半|初頭|末|中頃|半ば|頃)?$/);
  if(m&&+m[1]>=1)return {start:(+m[1]-1)*100+1,end:+m[1]*100,precision:'世紀の広い範囲'};
  m=s.match(/^(\d{1,4})年代$/);
  if(m&&validYear(+m[1]))return {start:+m[1],end:+m[1]+9,precision:'年代の範囲'};
  m=s.match(/^(\d{1,4})年(?:\d{1,2}月(?:\d{1,2}日)?)?(?:頃|以降|以後|以前|年度|度)?$/);
  if(m&&validYear(+m[1]))return {start:+m[1],end:+m[1],precision:/以降|以後|以前/.test(s)?'起点・終点（範囲未確定）':s.includes('頃')?'概算の年':s.includes('年度')?'年度':s.includes('月')?'月日を含む原表記':'年'};
  return {start:null,end:null,precision:'西暦未換算'};
 }
 function eventCategory(body,forced){
  if(forced)return forced;
  if(/(?:国史跡|史跡|文化財|世界遺産|国宝|重要文化財).{0,12}(?:指定|登録)|(?:指定|登録).{0,10}(?:史跡|文化財)|発掘|保存|復元|修復|再建|移築|公園|博物館|整備事業|公開/.test(body))return '保存・文化財';
  if(/廃城|破却|取り壊|解体|焼失|撤去/.test(body))return '廃城・破却';
  if(/合戦|戦い|攻撃|攻め|攻略|落城|包囲|降伏|開城|戦争|敗北|戦闘|出兵/.test(body))return '戦乱・軍事';
  if(/築城|築造|造営|建設|工事|建築|完成|改修|修築|建て/.test(body))return '築城・建築';
  if(/入城|入封|領有|支配|移転|城主|改易|本拠|藩主|政庁|補任|統治/.test(body))return '城主・政治';
  return 'その他';
 }
 function collectAtlasEvents(castles=atlasCastles()){
  const out=[],seen=new Set();
  for(const c of castles){
   const h=history(c),a=h.addition||{},heritage=h.heritage;
   function add(date,body,source,forced){
    if(typeof date!=='string'||!date.trim()||typeof body!=='string'||!body.trim())return;
    const key=[String(c.id),date,body].join('|');if(seen.has(key))return;seen.add(key);
    const range=dateRange(date),safe=typeof source==='string'&&/^https:\/\/[^ ]+/i.test(source)?source:'';
    out.push({id:key,c,date,body,source:safe,category:eventCategory(body,forced),...range});
   }
   for(const row of a.timeline||[])if(Array.isArray(row))add(row[0],row[1],a.timelineSource||a.historySource);
   if(heritage?.date&&heritage?.type)add(heritage.date,heritage.name+'：'+heritage.type+'の指定年月日（指定資料）',heritage.url,'保存・文化財');
   if(heritage?.special&&heritage.special!==heritage.date)add(heritage.special,heritage.name+'：特別指定年月日（指定資料）',heritage.url,'保存・文化財');
  }
  return out.sort((a,b)=>(a.start??10000)-(b.start??10000)||(a.end??10000)-(b.end??10000)||a.c.name.localeCompare(b.c.name,'ja')||a.body.localeCompare(b.body,'ja'));
 }
 function atlasEvents(){return atlasCache||(atlasCache=collectAtlasEvents());}
 function atlasFilter(events,filters={}){
  const words=atlasClean(filters.query).trim().split(/\s+/).filter(Boolean),span=filters.span??'all',center=Number(filters.year??1600),width=Number(span),category=filters.category||'all';
  return events.filter(e=>{
   if(filters.region&&atlasRegion(e.c)!==filters.region||filters.area&&e.c.area!==filters.area||category!=='all'&&e.category!==category)return false;
   if(span==='undated'){if(e.start!==null)return false;}
   else if(span!=='all'){if(e.start===null||!Number.isFinite(width)||e.start>center+width||e.end<center-width)return false;}
   const text=atlasClean([e.c.name,e.c.area,...(e.c.aliases||[]),e.date,e.body,e.category,history(e.c).owners].join(' '));return words.every(w=>text.includes(w));
  });
 }
 function compareCastle(c){
  if(!c)return null;const h=history(c),a=h.addition||{},r=access(c),m=facilities(c),ev=atlasEvents().filter(e=>String(e.c.id)===String(c.id));
  const known=h.items.filter(x=>x.confirmed&&x.source),first=known[0]||h.items[0];
  return {c,kind:a.kind||c.kind||'未収録',owners:h.owners||h.catalog?.founder||'未収録',summary:first?.body||'歴史解説は未収録',source:first?.source||'',sourced:known.length>0,highlights:a.highlights||'個別の見学ポイントは未収録',heritage:h.heritage?.type||'指定種別は未収録',heritageSource:h.heritage?.url||'',access:r.label||'未判定',accessSource:r.source||'',museums:m,events:ev,position:c.positionSource||c.source||'',positionNote:c.positionNote||'地図上の参考地点。現地の入口・城域を示すとは限らない。'};
 }
 function atlasSvg(tag,attrs={}){
  const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;
 }
 function atlasProject(region){
  const [west,south,east,north]=region==='eu'?[-11,35,51,61]:[122,24,146.4,46],width=560,height=300,pad=12;
  const cos=Math.cos((south+north)/2*Math.PI/180),scale=Math.min((width-2*pad)/((east-west)*cos),(height-2*pad)/(north-south));
  const x0=(width-(east-west)*cos*scale)/2,y0=(height-(north-south)*scale)/2;
  return (lon,lat)=>[x0+(lon-west)*cos*scale,y0+(north-lat)*scale];
 }
 function atlasLand(region,project){
  if(atlasCoast.has(region))return atlasCoast.get(region);
  let path='';
  try{for(const poly of window.COAST?.[region]||[])for(const ring of poly){if(ring.length<3)continue;const stride=Math.max(1,Math.floor(ring.length/350));let part='';for(let i=0;i<ring.length;i+=stride){const p=project(...ring[i]);if(!p.every(Number.isFinite))continue;part+=(part?'L':'M')+p.map(x=>x.toFixed(1)).join(',');}if(part)path+=part+'Z';}}catch{}
  atlasCoast.set(region,path);return path;
 }
 function renderAtlasMap(events){
  const svg=$('history-atlas-map');svg.replaceChildren();const project=atlasProject(atlasState.region),land=atlasLand(atlasState.region,project);
  svg.append(atlasSvg('rect',{width:560,height:300,class:'ha-water'}));
  if(land)svg.append(atlasSvg('path',{d:land,class:'ha-land','fill-rule':'evenodd','pointer-events':'none'}));
  const points=new Map();
  for(const e of events){const c=e.c;if(!Number.isFinite(c.lat)||!Number.isFinite(c.lon))continue;const [x,y]=project(c.lon,c.lat);if(x<0||x>560||y<0||y>300)continue;const k=Math.round(x/11)+':'+Math.round(y/11),p=points.get(k)||{x,y,ids:new Set(),names:new Set(),count:0};p.ids.add(String(c.id));p.names.add(c.name);p.count++;points.set(k,p);}
  for(const p of points.values()){
   const focused=atlasState.focus&&[...p.ids].some(x=>atlasState.focus.has(x)),g=atlasSvg('g',{transform:'translate('+p.x.toFixed(1)+' '+p.y.toFixed(1)+')',role:'button',tabindex:0,'aria-label':[...p.names].join('、')+' '+p.count+'件',class:'ha-pin'+(focused?' focused':'')});
   const multi=p.ids.size>1,r=multi?Math.min(13,6+Math.log2(p.ids.size)*2):5;
   g.append(atlasSvg('circle',{r}));if(multi){const t=atlasSvg('text',{y:3.5,'text-anchor':'middle'});t.textContent=p.ids.size;g.append(t);}const title=atlasSvg('title');title.textContent=[...p.names].join('、')+'（'+p.count+'件）';g.append(title);
   const activate=()=>{atlasState.focus=atlasState.focus&&atlasState.focus.size===p.ids.size&&[...p.ids].every(id=>atlasState.focus.has(id))?null:p.ids;atlasState.limit=60;renderAtlas();$('history-atlas-results').focus({preventScroll:true});};
   g.addEventListener('click',activate);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate();}});svg.append(g);
  }
 }
 function atlasOpenCastle(c){const d=$('history-atlas-dialog');if(openRelatedCastle&&d)openRelatedCastle(String(c.id),d);}
 function atlasSource(parent,label,source){if(source)link(parent,label,source);else parent.append(el('span','出典リンク未収録','ha-muted'));}
 function atlasEventCard(e){
  const card=el('article',null,'ha-event'),meta=el('div',null,'ha-event-meta');
  meta.append(el('span',e.date,'ha-date'),el('span',e.precision,'ha-muted'),el('span',e.category,'ha-tag'));card.append(meta,el('strong',e.c.name+' · '+e.c.area),el('p',e.body));
  const actions=el('div',null,'ha-actions');actions.append(button('城の詳細',()=>atlasOpenCastle(e.c)),button('比較する',()=>{if(!atlasState.left||atlasState.left===String(e.c.id))atlasState.left=String(e.c.id);else atlasState.right=String(e.c.id);setAtlasMode('compare');}));atlasSource(actions,'出典 ↗',e.source);card.append(actions);return card;
 }
 function renderAtlas(){
  if(atlasState.mode!=='time')return;
  const events=atlasFilter(atlasEvents(),atlasState),shown=atlasState.focus?events.filter(e=>atlasState.focus.has(String(e.c.id))):events,range=atlasState.span==='all'?'全収録年代':atlasState.span==='undated'?'西暦未換算の出来事':(atlasState.year<0?'紀元前'+Math.abs(atlasState.year):atlasState.year)+'年'+(Number(atlasState.span)?' ± '+atlasState.span+'年':'');
  $('history-atlas-year-label').textContent=range;$('history-atlas-year').disabled=['all','undated'].includes(atlasState.span);
  $('history-atlas-count').textContent=events.length+'件・'+new Set(events.map(e=>String(e.c.id))).size+'城郭'+(atlasState.focus?'／地図で選択中 '+shown.length+'件':'');
  $('history-atlas-clear-focus').hidden=!atlasState.focus;
  renderAtlasMap(events);
  const list=$('history-atlas-results');list.replaceChildren();
  if(!shown.length)list.append(el('p','条件に一致する収録年表はありません。出来事が存在しなかったことを意味しません。','ha-muted'));
  for(const e of shown.slice(0,atlasState.limit))list.append(atlasEventCard(e));
  if(shown.length>atlasState.limit)list.append(button('さらに表示（残り'+(shown.length-atlasState.limit)+'件）',()=>{const old=atlasState.limit;atlasState.limit+=60;renderAtlas();const first=list.children[old];if(first)first.scrollIntoView({block:'nearest'});}));
 }
 function atlasAreas(){const s=$('history-atlas-area');s.replaceChildren();const opt=el('option','全地域');opt.value='';s.append(opt);for(const area of [...new Set(atlasCastles().filter(c=>atlasRegion(c)===atlasState.region).map(c=>c.area))]){const o=el('option',area);o.value=area;s.append(o);}if(![...s.options].some(o=>o.value===atlasState.area))atlasState.area='';s.value=atlasState.area;}
 function atlasCompareOptions(side){
  const sel=$('history-compare-'+side),q=atlasClean($('history-compare-'+side+'-query').value).trim(),keep=atlasState[side],cs=atlasCastles(),words=q.split(/\s+/).filter(Boolean);
  const items=cs.filter(c=>String(c.id)===keep||words.every(w=>atlasClean([c.name,c.area,...(c.aliases||[]),history(c).owners].join(' ')).includes(w))).sort((a,b)=>a.name.localeCompare(b.name,'ja'));
  sel.replaceChildren();const empty=el('option','城を選択（'+items.length+'件）');empty.value='';sel.append(empty);for(const c of items){const o=el('option',c.name+' · '+c.area);o.value=String(c.id);sel.append(o);}sel.value=keep;
 }
 function renderCompare(){
  const root=$('history-compare-results'),cs=atlasCastles(),a=compareCastle(cs.find(c=>String(c.id)===atlasState.left)),b=compareCastle(cs.find(c=>String(c.id)===atlasState.right));root.replaceChildren();
  if(!a&&!b){root.append(el('p','左右の城を選ぶと、同じ項目を並べて比較できます。','ha-muted'));return;}
  if(a&&b&&String(a.c.id)===String(b.c.id))root.append(el('p','同じ城が選択されています。別の城を選択してください。','ha-muted'));
  const grid=el('div',null,'ha-compare-grid');
  for(const x of [a,b]){const col=el('section',null,'ha-compare-card');if(!x){col.append(el('p','城を選択してください。','ha-muted'));grid.append(col);continue;}
   col.append(el('h3',x.c.name),el('p',x.c.area+' · '+x.kind,'ha-muted'),button('城の詳細を開く',()=>atlasOpenCastle(x.c)));
   const info=el('dl',null,'ha-compare-facts');for(const [k,v] of [['城主・勢力',x.owners],['文化財指定',x.heritage],['交通評価',x.access],['収録関連施設',x.museums.length+'件'],['収録年表',x.events.length+'件']]){info.append(el('dt',k),el('dd',v));}col.append(info);
   col.append(el('h4','歴史解説'),el('p',x.summary),el('p',x.sourced?'個別出典付き':'参考解説（個別出典未収録）','ha-muted'));atlasSource(col,'歴史解説の出典 ↗',x.source);
   col.append(el('h4','見学・遺構'),el('p',x.highlights),el('h4','年表'),el('p',x.events.length?'':'個別年表は未収録。','ha-muted'));
   for(const e of x.events){const p=el('p',null,'ha-compare-event');p.append(el('strong',e.date+' '),document.createTextNode(e.body));if(e.source)link(p,' 出典 ↗',e.source);col.append(p);}
   col.append(el('h4','関連資料館'));if(!x.museums.length)col.append(el('p','未収録。施設が存在しないという意味ではありません。','ha-muted'));for(const m of x.museums){const p=el('p',m.name);if(m.official)link(p,' 公式・参照先 ↗',m.official);col.append(p);}
   const sources=el('div',null,'ha-source-links');if(x.heritageSource)link(sources,'文化財資料 ↗',x.heritageSource);if(x.accessSource)link(sources,'交通案内 ↗',x.accessSource);if(x.position)link(sources,'位置・参照資料 ↗',x.position);col.append(sources,el('p',x.positionNote,'ha-muted'));grid.append(col);
  }root.append(grid);
 }

 const powerState={year:1600,timer:0,prev:new Map(),pins:new Map(),selected:''};
 const powerNames=[...new Set(HISTORY_SITES.flatMap(r=>r[2].map(p=>p[2])))].sort();
 const powerColor=n=>n?'hsl('+((powerNames.indexOf(n)*137.508)%360).toFixed(1)+' 58% 42%)':'#aaa';
 function powerRows(year){const byId=new Map((window.CASTLES||[]).map(c=>[String(c.id),c]));return HISTORY_SITES.map(([id,source,periods])=>({id:String(id),c:byId.get(String(id)),source,period:periods.find(p=>year>=p[0]&&year<=p[1])})).filter(r=>r.c)}
 function powerStop(){clearInterval(powerState.timer);powerState.timer=0;const b=$('power-play');if(b){b.textContent='再生';b.setAttribute('aria-pressed','false')}}
 function powerRender(){
  window.CASTLE_POWER_REGIONS?.update(powerState.year);
  const year=powerState.year,rows=powerRows(year),svg=$('power-map'),p=atlasProject('jp'),list=$('power-list'),legend=$('power-legend');
  $('power-year').value=year;$('power-number').value=year;$('power-year-label').textContent=year+'年';
  if(!svg.firstChild){svg.append(atlasSvg('rect',{width:560,height:300,class:'ha-water'}));const land=atlasLand('jp',p);if(land)svg.append(atlasSvg('path',{d:land,class:'ha-land','fill-rule':'evenodd','pointer-events':'none'}));}
  const next=new Map(),counts=new Map(),changes=[];
  for(const row of rows){
   const {c,id,period}=row,name=period?.[2]||'',old=powerState.prev.get(id);next.set(id,name);if(name)counts.set(name,(counts.get(name)||0)+1);if(old!==undefined&&old!==name)changes.push(c.name+'：'+(old||'未収録')+' → '+(name||'未収録'));
   let node=powerState.pins.get(id);if(!node){const [x,y]=p(c.lon,c.lat);node=atlasSvg('g',{transform:'translate('+x.toFixed(2)+' '+y.toFixed(2)+')',tabindex:0,role:'button',class:'power-site'});node.append(atlasSvg('circle',{r:11,fill:'transparent'}),atlasSvg('circle',{r:5,class:'power-dot'}),atlasSvg('title'));const activate=()=>{powerState.selected=id;powerRender();$('power-selection').scrollIntoView({block:'nearest'})};node.addEventListener('click',activate);node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}});svg.append(node);powerState.pins.set(id,node)}
   node.setAttribute('aria-label',c.name+' '+(name||'所属未収録'));node.querySelector('title').textContent=c.name+'：'+(name||'未収録');const dot=node.querySelector('.power-dot');dot.setAttribute('fill',powerColor(name));dot.setAttribute('opacity',name?'1':'.38');node.classList.toggle('power-selected',powerState.selected===id);
   if(old!==undefined&&old!==name&&window.CASTLE_VISUAL?.enabled?.())try{dot.animate([{opacity:.25},{opacity:1},{opacity:name?1:.38}],{duration:360})}catch{}
  }
  powerState.prev=next;legend.replaceChildren();for(const [name,n] of counts){const item=el('span',null,'power-legend-item'),i=el('i');i.style.background=powerColor(name);item.append(i,document.createTextNode(name+' '+n+'城'));legend.append(item)}
  $('power-count').textContent=rows.filter(r=>r.period).length+' / '+rows.length+'城の所属を収録';$('power-changes').textContent=changes.length?changes.join(' ／ '):'前の表示から確認できる所属の変化なし。';
  const detail=$('power-selection');detail.replaceChildren();const row=rows.find(r=>r.id===powerState.selected);if(row){detail.append(el('h3',row.c.name),el('p',row.period?row.period[2]+'（'+row.period[0]+'〜'+row.period[1]+'年の収録期間）':'この年の所属は未収録。'));atlasSource(detail,'出典 ↗',row.source);detail.append(button('城の詳細',()=>atlasOpenCastle(row.c)))}
  list.replaceChildren();for(const r of rows.filter(r=>r.period)){const item=el('div',null,'power-row');item.append(button(r.c.name+' — '+r.period[2],()=>{powerState.selected=r.id;powerRender();detail.scrollIntoView({block:'nearest'})}));atlasSource(item,'出典 ↗',r.source);list.append(item)}
 }
 function powerSet(n){if(!Number.isFinite(n))return;powerState.year=Math.min(1871,Math.max(1467,Math.round(n)));powerRender()}
 function powerInit(){const root=$('history-atlas-power-panel');if(root.dataset.ready)return;root.dataset.ready='1';
  $('power-year').oninput=e=>{powerStop();powerSet(Number(e.target.value))};$('power-number').onchange=e=>{powerStop();powerSet(Number(e.target.value))};
  $('power-prev').onclick=()=>{powerStop();powerSet(powerState.year-1)};$('power-next').onclick=()=>{powerStop();powerSet(powerState.year+1)};
  $('power-play').onclick=()=>{if(powerState.timer){powerStop();return}if(powerState.year>=1871)powerSet(1467);$('power-play').textContent='一時停止';$('power-play').setAttribute('aria-pressed','true');powerState.timer=setInterval(()=>{if(!$('history-atlas-dialog').open||atlasState.mode!=='power'||document.hidden||powerState.year>=1871){powerStop();return}powerSet(powerState.year+1)},Number($('power-speed').value))};
  $('power-speed').onchange=()=>{const play=!!powerState.timer;powerStop();if(play)$('power-play').click()};for(const b of root.querySelectorAll('[data-power-year]'))b.onclick=()=>{powerStop();powerSet(Number(b.dataset.powerYear))};
  $('history-atlas-dialog').addEventListener('close',powerStop);document.addEventListener('visibilitychange',()=>{if(document.hidden)powerStop()});
 }
 function setAtlasMode(mode){
  powerStop();atlasState.mode=mode==='compare'?'compare':mode==='power'?'power':'time';for(const k of ['time','compare','power']){$('history-atlas-'+k+'-panel').hidden=atlasState.mode!==k;$('history-atlas-'+k+'-tab').setAttribute('aria-pressed',String(atlasState.mode===k))}
  if(atlasState.mode==='time')renderAtlas();else if(atlasState.mode==='compare'){atlasCompareOptions('left');atlasCompareOptions('right');renderCompare()}else{powerInit();powerRender()}window.CASTLE_VISUAL?.motion($('history-atlas-'+atlasState.mode+'-panel'),'panel');
 }
 function openAtlas(c=null,mode='time'){
  const dlg=$('history-atlas-dialog');if(!dlg)return;
  if(c&&mode==='time'){atlasState.region=atlasRegion(c);atlasState.area='';atlasState.span='all';atlasState.category='all';atlasState.query=c.name;atlasState.focus=null;atlasState.limit=60;}
  if(c&&mode==='power')powerState.selected=String(c.id);
  if(c&&mode==='compare'){atlasState.left=String(c.id);if(atlasState.right===atlasState.left)atlasState.right='';}
  $('history-atlas-region').value=atlasState.region;atlasAreas();$('history-atlas-year').value=atlasState.year;$('history-atlas-span').value=atlasState.span;$('history-atlas-category').value=atlasState.category;$('history-atlas-query').value=atlasState.query;
  if(!dlg.open)dlg.showModal();setAtlasMode(mode);$('history-atlas-scroll').scrollTop=0;
 }
 function initAtlas(){
  const dlg=$('history-atlas-dialog');if(!dlg||dlg.dataset.ready)return;dlg.dataset.ready='true';
  const launch=$('history-atlas-open');if(launch)launch.onclick=()=>openAtlas();
  $('history-atlas-close').onclick=()=>dlg.close();$('history-atlas-time-tab').onclick=()=>setAtlasMode('time');$('history-atlas-compare-tab').onclick=()=>setAtlasMode('compare');$('history-atlas-power-tab').onclick=()=>setAtlasMode('power');
  const reset=()=>{atlasState.focus=null;atlasState.limit=60;renderAtlas();};
  for(const [id,key] of [['history-atlas-region','region'],['history-atlas-area','area'],['history-atlas-span','span'],['history-atlas-category','category'],['history-atlas-query','query'],['history-atlas-year','year']]){
   $(id).addEventListener(key==='year'||key==='query'?'input':'change',e=>{atlasState[key]=key==='year'?(Number(e.target.value)||1):e.target.value;if(key==='year'&&Number(e.target.value)===0)e.target.value=1;if(key==='region'){atlasState.area='';atlasAreas();}reset();});
  }
  $('history-atlas-clear-focus').onclick=reset;
  $('history-atlas-reset').onclick=()=>{Object.assign(atlasState,{area:'',year:1600,span:'25',category:'all',query:'',focus:null,limit:60});openAtlas();};
  for(const side of ['left','right']){$('history-compare-'+side+'-query').oninput=()=>atlasCompareOptions(side);$('history-compare-'+side).onchange=e=>{atlasState[side]=e.target.value;renderCompare();};}
  $('history-compare-swap').onclick=()=>{[atlasState.left,atlasState.right]=[atlasState.right,atlasState.left];for(const side of ['left','right']){$('history-compare-'+side+'-query').value='';atlasCompareOptions(side);}renderCompare();};
 }


 // Castle-specific transport context, adapted from Offline Tools map-national396 / map-quality394.
 // The same immutable station record is used for geographic searches, map and details.
 // Straight-line distance is never a walking route, a timetable or an access rating.
 const railCell=.25,railSource=window.CASTLE_RAIL_DATA;
 let railCache=null,railHooks={},railOn=null,railChosen=null;try{const r=localStorage.getItem("castle.rail.mode");if(r==="on")railOn=true;else if(r==="off")railOn=false;}catch{}
 const railName=s=>s.name.endsWith('駅')?s.name:s.name+'駅';
 const railKey=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/[\s・･‐‑−–—-]/g,'');
 const railPoint=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&p.lat>=20&&p.lat<=46&&p.lon>=122&&p.lon<=154;
 function railIndex(){
  if(railCache)return railCache;
  const grid=new Map(),rows=[],names=new Map();const records=railSource?.rows||[],routes=railSource?.routes||[];
  for(let i=0;i<records.length;i++){const [name,lon,lat,r]=records[i],rt=routes[r];if(!rt||typeof name!=='string'||!railPoint({lat,lon}))continue;
   const p={id:i,name,lon,lat,operator:rt[0],line:rt[1],type:rt[2],key:railKey(name)};
   const k=Math.floor(lon/railCell)+','+Math.floor(lat/railCell);
   if(!grid.has(k))grid.set(k,[]);grid.get(k).push(p);rows.push(p);
   if(!names.has(p.key))names.set(p.key,[]);names.get(p.key).push(p);
  }return railCache={grid,rows,names};
 }

 // Cartographic priority based on N02 connecting routes, not passenger counts.
 const RAIL_LABEL_SCALE={major:1800,regional:5500,local:14000,minor:30000};
 const railPriorityCache=new Map();
 const railMajorKeys=new Set(['東京','新宿','渋谷','池袋','上野','品川','横浜','川崎','大宮','千葉','札幌','仙台','盛岡','秋田','山形','福島','水戸','宇都宮','前橋','新潟','金沢','富山','長野','松本','甲府','静岡','浜松','名古屋','岐阜','津','京都','大阪','新大阪','天王寺','神戸','三ノ宮','姫路','奈良','和歌山','岡山','広島','福山','山口','下関','鳥取','松江','米子','高松','松山','徳島','高知','博多','小倉','長崎','佐賀','熊本','大分','宮崎','鹿児島中央','那覇空港'].map(railKey));
 function railTier(p){
  if(railPriorityCache.has(p.id))return railPriorityCache.get(p.id);
  const nearby=(railIndex().names.get(p.key)||[]).filter(s=>distanceKm(p,s)<=.7),unique=new Map();
  for(const s of nearby)unique.set(s.operator+'｜'+s.line,s);
  const main=[...unique.values()].filter(s=>s.type===11||s.type===12),shinkansen=main.some(s=>/新幹線/.test(s.line)),operators=new Set(main.map(s=>s.operator)).size;
  const major=main.length>=4||shinkansen&&main.length>=3||main.length>=2&&operators>=2&&railMajorKeys.has(p.key);
  const regional=shinkansen||main.length>=2||railMajorKeys.has(p.key)&&main.length>=1;
  const tier=major?'major':regional?'regional':main.length?'local':'minor',rank=major?0:regional?1:tier==='local'?2:3;
  const info={tier,rank,routes:main.length,operators,shinkansen,minScale:RAIL_LABEL_SCALE[tier]};
  railPriorityCache.set(p.id,info);return info
 }
 function railMapEnabled(){return railOn===null?!window.CASTLE_ONLINE?.isActive():railOn}
 function matchingRailStation(name,lon,lat){
  const key=railKey(String(name||'').replace(/駅$/,''));if(!key||!railPoint({lon,lat}))return null;
  return (railIndex().names.get(key)||[]).map(p=>({p,km:distanceKm(p,{lon,lat})})).filter(x=>x.km<=.7).sort((a,b)=>a.km-b.km)[0]?.p||null
 }

 function railWithin(west,south,east,north){
  if(![west,south,east,north].every(Number.isFinite)||east<west||north<south)return [];
  west=Math.max(122,west);east=Math.min(154,east);south=Math.max(20,south);north=Math.min(46,north);
  if(east<west||north<south)return [];
  const {grid,rows}=railIndex(),x0=Math.floor(west/railCell),x1=Math.floor(east/railCell),y0=Math.floor(south/railCell),y1=Math.floor(north/railCell);
  const out=[];const inside=p=>p.lon>=west&&p.lon<=east&&p.lat>=south&&p.lat<=north;
  if((x1-x0+1)*(y1-y0+1)>1500)return rows.filter(inside);
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(const p of grid.get(x+','+y)||[])if(inside(p))out.push(p);
  return out;
 }
 // Merge only close, identically named records; keep separate names and distant same-name stations.
 function railGroup(items,limit=8){
  const groups=[];
  for(const entry of items){const p=entry.item,hit=groups.find(g=>g.item.key===p.key&&distanceKm(g.item,p)<=.3);
   if(hit){const k=p.operator+'｜'+p.line;if(!hit.routes.includes(k))hit.routes.push(k);continue;}
   if(groups.length>=limit)continue;groups.push({...entry,routes:[p.operator+'｜'+p.line]});
  }return groups;
 }
 function railNearest(c,limit=5,radius=50){
  if(c.group===3||c.region==='eu'||!railPoint(c)||!Number.isFinite(radius)||radius<=0)return [];
  radius=Math.min(100,radius);const dy=radius/110,dx=dy/Math.max(.5,Math.cos(c.lat*Math.PI/180));
  const rows=railWithin(c.lon-dx,c.lat-dy,c.lon+dx,c.lat+dy).map(item=>({item,km:distanceKm(c,item)})).filter(x=>x.km<=radius).sort((a,b)=>a.km-b.km||a.item.id-b.item.id);
  return railGroup(rows,Math.max(1,Math.min(20,limit)));
 }
 function railSearch(q,limit=30){
  const query=String(q||'').normalize('NFKC').trim();if(!query)return [];
  const words=query.split(/\s+/).filter(Boolean).map(railKey).filter(Boolean);if(!words.length)return [];
  const items=[];for(const p of railIndex().rows){const n=p.key,full=railKey(railName(p)),body=railKey(p.operator+' '+p.line),rank=words.reduce((sum,w)=>{if(sum===Infinity)return sum;return sum+(w===n||w===full?0:n.startsWith(w)||full.startsWith(w)?1:n.includes(w)||full.includes(w)?2:body.includes(w)?4:Infinity);},0);if(Number.isFinite(rank))items.push({item:p,rank});}
  items.sort((a,b)=>a.rank-b.rank||a.item.name.localeCompare(b.item.name,'ja')||a.item.lat-b.item.lat||a.item.lon-b.item.lon);return railGroup(items,Math.max(1,Math.min(100,limit)));
 }
 function railRelated(station,radius=30){if(!railPoint(station))return [];return [...(window.CASTLES||[]).filter(c=>c.group!==3),...(window.CASTLE_PREMIUM_DATA||[])].filter(railPoint).map(item=>({item,km:distanceKm(station,item)})).filter(x=>x.km<=radius).sort((a,b)=>a.km-b.km||a.item.name.localeCompare(b.item.name,'ja'));}
 function railAttribution(parent){
  const p=el('p','出典：国土交通省 国土数値情報「鉄道データ」（2024年度・2024年12月31日時点）を加工。路線別の位置記録で、現在の営業・駅入口・停車種別・ダイヤを保証しません。','rail-note');
  parent.append(p);const links=el('div',null,'rail-links');link(links,'国土数値情報',railSource?.source);link(links,'加工元',railSource?.processed);link(links,'CC BY 4.0',railSource?.license);parent.append(links);
 }
 function railCastlePanel(root,c){
  if(c.group===3||!railPoint(c)||!railSource?.rows?.length)return;
  const section=el('details',null,'guide-source-fold rail-castle-panel');section.append(el('summary','全国鉄道データから周辺駅を調べる'));let loaded=false;
  section.addEventListener('toggle',()=>{if(!section.open||loaded)return;loaded=true;
   const candidates=railNearest(c,5,50);section.append(el('p','城の収録座標から直線距離が近い駅候補。実際に利用しやすい駅・登城口・徒歩時間とは異なります。公式交通案内を優先してください。','rail-note'));
   if(!candidates.length)section.append(el('p','収録した駅データでは半径50km以内に候補なし。'));
   for(const s of candidates){const row=el('div',null,'rail-candidate');row.append(el('strong',railName(s.item)+'　直線約 '+s.km.toFixed(2)+'km'),el('small',s.routes.join(' ／ ')),button('この駅から周辺の城を探す',()=>openRail(s)));section.append(row);}
   railAttribution(section);
  });root.append(section);
 }
 function renderRailStation(s){
  railChosen=s;const root=$('rail-station-result');root.replaceChildren();if(!s)return;window.CASTLE_VISUAL?.motion(root,'panel');
  root.append(el('h3',railName(s.item)),el('p',s.routes.join(' ／ '),'rail-note'));
  const focus=button('地図で駅と城を見る',()=>{if(railHooks.focus?.(s.item)!==false){$('rail-dialog').close();}});root.append(focus);
  const rows=railRelated(s.item);root.append(el('h4','直線30km以内の収録城郭　'+rows.length+'件'));
  if(!rows.length)root.append(el('p','範囲内に収録城郭はありません。','rail-note'));
  for(const x of rows){const b=button('',()=>{if(openRelatedCastle)openRelatedCastle(String(x.item.id),$('rail-dialog'));});b.className='rail-castle-result';b.append(el('strong',x.item.name),el('span',x.item.area+' ／ 直線約 '+x.km.toFixed(2)+'km ／ '+beginner(x.item).label));root.append(b);}
 }
 function renderRailSearch(){
  const root=$('rail-station-list');root.replaceChildren();const q=$('rail-station-query').value.trim();if(!q){root.append(el('p','駅名・路線名・鉄道事業者から検索。例：太田、両毛線、信州中野','rail-note'));return;}
  const list=railSearch(q,35);if(!list.length)root.append(el('p','該当する収録駅はありません。','rail-note'));
  for(const s of list){const b=button('',()=>{renderRailStation(s);$('rail-station-result').scrollIntoView({block:'start'});});b.className='rail-castle-result';b.append(el('strong',railName(s.item)),el('span',s.routes.join(' ／ ')));root.append(b);}
  if(list.length===35)root.append(el('p','候補が多いため、駅名を絞ってください。','rail-note'));
 }
 function openRail(s=null){
  const dlg=$('rail-dialog');if(!dlg)return;const input=$('rail-station-query');input.value=s?railName(s.item):'';renderRailSearch();renderRailStation(s);
  if(!dlg.open)dlg.showModal();$('rail-scroll').scrollTop=0;if(s)$('rail-station-result').scrollIntoView({block:'start'});
 }
 function railSet(on){railOn=on===null?null:!!on;try{localStorage.setItem('castle.rail.mode',railOn===null?'auto':railOn?'on':'off');}catch{}railHooks.redraw?.();}
 function initRail(h={}){
  railHooks=h;const d=$('rail-dialog');if(!d||d.dataset.ready)return;d.dataset.ready='1';$('rail-explorer-open').onclick=()=>openRail();$('rail-layer-toggle').onclick=()=>railSet(railOn===null?true:railOn?false:null);$('rail-station-query').oninput=()=>{renderRailStation(null);renderRailSearch();};$('rail-close').onclick=()=>d.close();railAttribution($('rail-attribution'));
 }

 let railDrawKey='';
 function drawRail({region,center,scale,width,height,xy,make,inv}){
  const layer=$('rail-stations-layer'),credit=$('rail-map-credit');if(!layer)return;
  const show=railMapEnabled(),visible=show&&region==='jp'&&Number.isFinite(scale)&&scale>=RAIL_LABEL_SCALE.major,toggle=$('rail-layer-toggle');
  if(toggle){const label=railOn===null?'駅表示：自動':railOn?'駅表示：オン':'駅表示：オフ';if(toggle.textContent!==label)toggle.textContent=label;toggle.setAttribute('aria-pressed',String(visible))}
  if(credit)credit.hidden=!visible;
  const renderKey=[region,center[0],center[1],scale,width,height,visible].join('|');if(railDrawKey===renderKey)return;railDrawKey=renderKey;layer.replaceChildren();
  if(!visible||!railSource?.rows)return;
  const a=inv(center[0]-width/(2*scale),center[1]-height/(2*scale)),b=inv(center[0]+width/(2*scale),center[1]+height/(2*scale));
  const candidates=railWithin(a[0],a[1],b[0],b[1]).map(s=>({s,info:railTier(s)})).filter(x=>scale>=x.info.minScale);
  candidates.sort((a,b)=>a.info.rank-b.info.rank||Number(b.info.shinkansen)-Number(a.info.shinkansen)||b.info.routes-a.info.routes||b.info.operators-a.info.operators||a.s.id-b.s.id);
  const dots=new Set(),occupied=[],frag=document.createDocumentFragment(),seen=new Map();let count=0;
  const spacing=scale>=RAIL_LABEL_SCALE.minor?18:scale>=RAIL_LABEL_SCALE.local?32:scale>=RAIL_LABEL_SCALE.regional?52:82;
  for(const {s,info} of candidates){
   const near=seen.get(s.key)||[];if(near.some(p=>distanceKm(s,p)<=.7))continue;
   const [x,y]=xy(s.lon,s.lat);if(x<0||y<0||x>width||y>height)continue;
   const key=Math.floor(x/spacing)+','+Math.floor(y/spacing);if(dots.has(key))continue;
   const name=railName(s),size=info.rank===0?12:11,labelWidth=Array.from(name).length*size+12,r=info.rank===0?3.5:info.rank===1?2.75:2.25;
   const box=[x-r-2,y-20,x+labelWidth+10,y+r+4];
   if(occupied.some(b=>box[0]<b[2]+5&&box[2]>b[0]-5&&box[1]<b[3]+4&&box[3]>b[1]-4))continue;
   dots.add(key);occupied.push(box);near.push(s);seen.set(s.key,near);
   frag.append(make('rect',{x:(x-r).toFixed(2),y:(y-r).toFixed(2),width:r*2,height:r*2,rx:1,class:'rail-map-station','data-tier':info.tier}));
   const t=make('text',{x:(x+r+4).toFixed(2),y:(y-5).toFixed(2),class:'rail-map-label','data-tier':info.tier});t.textContent=name;frag.append(t);
   if(++count>=Math.min(100,Math.max(12,Math.floor(width*height/3300))))break;
  }layer.append(frag)
 }
 const railApi={index:railIndex,within:railWithin,nearest:railNearest,search:railSearch,related:railRelated,init:initRail,draw:drawRail,setLayer:railSet,open:openRail,castlePanel:railCastlePanel,stationTier:railTier,mapEnabled:railMapEnabled,matchingStation:matchingRailStation,labelScales:RAIL_LABEL_SCALE};
 window.CASTLE_RAIL=railApi;

window.CASTLE_GUIDE={sightPanel,directorySights,powerRows,access,beginner,facilityBeginner,beginnerCard,beginnerAudit,beginnerMatches,facilities,history,mount,selectTab,mergeResearch,matchesAccess,audit,facilityKey,discover,setOpenCastle,distanceKm,fullTextSearch,resetSearch,dateRange,collectAtlasEvents,atlasFilter,compareCastle,initAtlas,openAtlas};
})();
