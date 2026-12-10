'use strict';
(()=>{
const $=s=>document.querySelector(s), C=window.CASTLES, byId=new Map(C.map(c=>[c.id,c])), NS='http://www.w3.org/2000/svg';
const EXTRA_CATALOG=[...(window.CASTLE_PREMIUM_DATA||[]),...(window.CASTLE_DIRECTORY_DATA||[])];
const validExtra=c=>Number.isFinite(c.lat)&&Number.isFinite(c.lon);
const EUROPE_LOCALITIES=["イニシュモア島","ウィンザー","ウォリック","エディンバラ","カーフィリー","カナーヴォン","コンウィ","ドーヴァー","ハーレック","ロンドン","ヨーク","フェラーラ","アンドリア","ナポリ","ヴェローナ","ローマ","イーモラ","ミラノ","サン・レーオ","アッシジ","ポルトヴェネレ","エルバ島ポルトフェッラーイオ","タリン","ハイデンライヒシュタイン","フォルヒテンシュタイン","ヴェルフェン","ザルツブルク","ラウンスドルフ","マーストリヒト","ナフプリオ周辺","ナフプリオ","ミキネス","ロドス島リンドス","ミストラ（スパルタ近郊）","ロドス島ロードス","パトモス島","ドゥブロヴニク","サンマリノ市","ヴェトー","ベリンツォーナ","マリエフレッド","グラナダ","コカ","シグエンサ","セゴビア","ベルモンテ（クエンカ県）","アビラ","コルドバ","トレド","スピシュスケー・ポドフラジエ","リュブリャナ","ベオグラード","プラハ","チェスキー・クルムロフ","ヘルシンゲル","ヒレレズ","アイゼナハ","コーブルク","ハイデルベルク","カウプ","ヴィーアシェム","ブラウバッハ","コッヘム","バート・ホンブルク","ニュルンベルク","ローテンブルク","イスタンブール","オスロ","ブダペスト","ヘルシンキ","アンジェ","アンボワーズ","ヴィトレ","レ・ザンドリ","シノン","タラスコン","マルセイユ沖イフ島","フジェール","モン・サン・ミシェル","エグ・モルト","カルカソンヌ","ヴィディン","ニャスヴィシュ","ディナン","ゲント","マルボルク","リスボン","シントラ","オビドス","バレッタ","リガ","ヴィリニュス","ファドゥーツ","フネドアラ","ブラン","ヴィアンデン","ルクセンブルク市","カザン","ヴェリーキー・ノヴゴロド","モスクワ"];
const placeJP=c=>c.group===3?(EUROPE_LOCALITIES[c.id-201]||c.name):c.place;
const VERSION='10.2.24';
const mapInfoToggle=$('#map-info-toggle');
mapInfoToggle.addEventListener('click',()=>{const expanded=$('#map-footer').classList.toggle('map-info-expanded');mapInfoToggle.setAttribute('aria-expanded',String(expanded));mapInfoToggle.textContent=expanded?'地図情報を閉じる':'地図情報';});
const FEATURES={prefFill:'訪問済み都道府県を塗りつぶす',prefAuto:'城の訪問記録から都道府県を自動判定',accessInfo:'公式案内・交通評価を表示',accessColors:'アクセス評価でピンを色分け',cluster:'密集ピンをまとめる（文字なし）',favoriteRings:'お気に入りを強調',rememberMap:'前回の地図位置を記憶',visitHistory:'再訪問・日付履歴',fieldInfo:'登城口・スタンプ・御城印情報',photos:'写真の縮小保存',historyMore:'歴史・文化財調査の案内',tripPlans:'旅行コース・予算・持ち物',extraStats:'訪問統計・カレンダー',record:'城巡り記録（御城印・スタンプ・メモ・予定）',nearby:'近くの名城（直線距離）',facilities:'関連資料館・博物館',materials:'歴史資料・発掘報告書',prep:'登城前の公式情報確認',journal:'達成率・記録一覧・訪問計画',largePins:'大きなピン',doubleZoom:'ダブルタップ・ダブルクリック拡大',countryBorders:'国境を表示',prefBorders:'都道府県境を表示',showScale:'縮尺を表示',visitColors:'訪問済みの色分け',directDetail:'城をタップして直接詳細を開く',hideFiltersFull:'全画面時は絞り込みボタンを省略',startFull:'起動時から全画面',hideSearchFull:'全画面時は検索欄も隠す',strongBorders:'境界線を濃くする',visitTicks:'訪問済みのチェックマーク',contrastMap:'海と陸の色をはっきりさせる',motionEffects:'アニメーション・御城印風の演出'};const PREF='shiro.archive.options.v4';let prefs={prefFill:true,prefAuto:true,accessInfo:true,accessColors:false,cluster:false,favoriteRings:true,rememberMap:true,visitHistory:true,fieldInfo:true,photos:false,historyMore:true,tripPlans:true,extraStats:true,record:true,nearby:true,facilities:true,materials:true,prep:true,journal:true,largePins:false,doubleZoom:true,countryBorders:true,prefBorders:true,showScale:true,visitColors:true,directDetail:false,hideFiltersFull:true,startFull:false,hideSearchFull:false,strongBorders:false,visitTicks:true,contrastMap:false,motionEffects:true};let filters={favorite:false,plan:false,noStamp:false,noGojoin:false,area:'',kind:'',access:''};let detailId=null;
const DEFAULT_PREFS={...prefs};
const PREF_NAMES=["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];const RESEARCH=window.CASTLE_RESEARCH||{};
// Local, sourced additions are merged without replacing newer named museum records from the feed.
function supplementResearch(id,value){const m=window.CASTLE_ACCURACY_DATA?.supplement?.museums?.[id];if(!m)return value;const old=value||{},list=old.museums||[];if(list.some(x=>x.name===m.name||x.official===m.url))return old;const x={name:m.name,official:m.url,source:m.url};if(m.address)x.address=m.address;if(m.start&&m.end){const values={};for(const k of ['hours','closed','fee'])if(m[k])values[k]=m[k];x.description='期間別の公式案内。対象期間外は最新の案内を確認してください。';x.temporary=[{start:m.start,end:m.end,text:m.note||'対象期間の利用案内',source:m.url,kind:'hours',precision:'day',values}];}else{for(const k of ['hours','closed','fee'])if(m[k])x[k]=m[k];if(m.note)x.description=m.note;}return {...old,museums:[...list,x],checked:old.checked||m.checked};}
for(const id of Object.keys(RESEARCH))RESEARCH[id]=window.CASTLE_GUIDE.mergeResearch(id,supplementResearch(id,RESEARCH[id]));const ACCESS_LABELS=['未判定','アクセス良好','アクセス普通','アクセスが悪い','アクセスがかなり悪い'];const ACCESS_COLORS=['#9ba4aa','#26865b','#286eb4','#c48116','#bd333d'];
function accessLevel(c){const r=window.CASTLE_GUIDE.access(c);return r.kind==='verified'?r.grade:0;}

const groups={1:'日本100名城',2:'続日本100名城',3:'ヨーロッパ100名城'}, colors={1:'#2563c9',2:'#c83c40',3:'#7851a9'}, KEY='shiro.archive.records.v2', OLD='shiro.archive.records.v1', VIEW='shiro.archive.viewer.v2';
const bounds={jp:[122.5,20.1,154.4,45.9],eu:[-11,35,51,61]}, names={jp:'日本',eu:'ヨーロッパ'};
const svg=$('#atlas'), land=$('#land'), labels=$('#labels'), pins=$('#pins');
let fullMap=false;let region='jp',enabled=new Set([1,2]),selected=null,extraSelected=null,selectedMuseum=null,records=Object.create(null),viewer='',unvisited=false,W=1,H=1,center=[0,0],scale=1,base=1,frame=0,toastTimer;let cameraReady=false,zoomFloor=.08,mainHit=[],outlinePicked=null;
const project=(lon,lat)=>[lon,180/Math.PI*Math.log(Math.tan(Math.PI/4+Math.max(-85,Math.min(85,lat))*Math.PI/360))];
const xy=(lon,lat)=>{const p=project(lon,lat);return [W/2+(p[0]-center[0])*scale,H/2-(p[1]-center[1])*scale]};
const make=(tag,attrs={})=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};

const visualMedia=window.matchMedia('(prefers-reduced-motion: reduce)');
let visualSelectionId=null,visualSeal=null,visualSealTimer=0;
const visualAnimations=new Map();
function visualEnabled(){return prefs.motionEffects!==false&&!visualMedia.matches;}
function visualMotion(node,kind='reveal'){
 if(!node||!visualEnabled()||typeof node.animate!=='function')return;
 try{visualAnimations.get(node)?.cancel();const frames=kind==='title'?[{opacity:.65,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}]:kind==='panel'?[{opacity:.7,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}]:[{opacity:.7},{opacity:1}];
 const anim=node.animate(frames,{duration:kind==='panel'?210:170,easing:'cubic-bezier(.2,.75,.25,1)'});visualAnimations.set(node,anim);const clear=()=>{if(visualAnimations.get(node)===anim)visualAnimations.delete(node)};anim.onfinish=clear;anim.oncancel=clear;}catch{}
}
function visualClearSeal(){clearTimeout(visualSealTimer);if(visualSeal)visualSeal.remove();visualSeal=null;}
function visualStamp(name,kind='訪問済'){
 if(!visualEnabled()||!name)return;
 visualClearSeal();const host=[...document.querySelectorAll('dialog[open]')].reverse().find(d=>{try{return d.matches(':modal')}catch{return true}})||document.body;
 const seal=el('div',undefined,'castle-visit-seal');seal.setAttribute('aria-hidden','true');seal.append(el('span','城巡り記録','castle-seal-kicker'),el('strong',kind,'castle-seal-kanji'),el('span',String(name),'castle-seal-name'));
 host.append(seal);visualSeal=seal;visualSealTimer=setTimeout(visualClearSeal,1450);
}
function visualApply(){
 const root=document.documentElement;root.dataset.motionEffects=visualEnabled()?'on':'off';
 if(!visualEnabled()){for(const a of visualAnimations.values())try{a.cancel()}catch{}visualAnimations.clear();visualClearSeal();}
}
function visualDrawSelection(c){
 const layer=$('#castle-selection-halo');if(!layer)return;
 const id=c?String(c.id):null;if(!c){layer.setAttribute('visibility','hidden');visualSelectionId=null;return;}
 const [x,y]=xy(c.lon,c.lat);
 if(!Number.isFinite(x)||!Number.isFinite(y)||x< -40||x>W+40||y< -40||y>H+40){layer.setAttribute('visibility','hidden');return;}
 layer.setAttribute('visibility','visible');layer.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')');
 const ring=layer.querySelector('.castle-halo-inner'),outer=layer.querySelector('.castle-halo-outer'),wave=layer.querySelector('.castle-halo-wave');
 const size=c===extraSelected?9:Math.max(9,((scale/base>3?7:scale/base>1.5?5:3.8)+(prefs.largePins?2:0))*mapOpts.pinSize/100);
 ring.setAttribute('r',String(size+5));outer.setAttribute('r',String(size+7));wave.setAttribute('r',String(size+7));
 if(id!==visualSelectionId){visualSelectionId=id;wave.classList.remove('castle-halo-animate');if(visualEnabled()){void wave.getBoundingClientRect();wave.classList.add('castle-halo-animate');}}
}
window.CASTLE_VISUAL={motion:visualMotion,stamp:visualStamp,enabled:visualEnabled};
visualMedia.addEventListener?.('change',visualApply);

const toast=text=>{const t=$('#toast');t.textContent=text;visualMotion(t);clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.textContent='',4000)};
function sanitize(input){if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).length>300)throw Error('記録形式が不正です');const out=Object.create(null);for(const [id,r] of Object.entries(input)){if(!/^[1-9]\d{0,2}$/.test(id)||!byId.has(+id)||!r||typeof r!=='object'||Array.isArray(r))throw Error('城番号または記録が不正です');const v={};for(const key of ['visited','stamp','g御','favorite','planned','facility']){if(r[key]!==undefined&&typeof r[key]!=='boolean')throw Error('記録値が不正です');v[key]=r[key]===true}for(const key of ['date','planDate','note']){const x=r[key]??'';if(typeof x!=='string'||x.length>(key==='note'?4000:10))throw Error('記録値が不正です');if(key!=='note'&&x&&!/^\d{4}-\d{2}-\d{2}$/.test(x))throw Error('日付形式が不正です');v[key]=x}out[id]=v;}return out;}
function validateViewer(s){const u=new URL(s);if(u.protocol!=='https:'||u.username||u.password||u.hash||u.search||u.href.length>500||u.origin===location.origin)throw Error('別オリジンのHTTPS URLを指定してください');return u.href;}
const SNAP='shiro.archive.preupdate.v4.2', SNAP_FLAG='shiro.archive.preupdate.v4.2.done';let recordsBlocked=false;
function readRecords(){const raw=localStorage.getItem(KEY)??localStorage.getItem(OLD);return raw===null?Object.create(null):sanitize(JSON.parse(raw));}
try{records=readRecords();if(localStorage.getItem(SNAP_FLAG)!=='1'){if(Object.keys(records).length&&!localStorage.getItem(SNAP))localStorage.setItem(SNAP,JSON.stringify(records));localStorage.setItem(SNAP_FLAG,'1')}}catch{try{records=readRecords()}catch{recordsBlocked=true;setTimeout(()=>toast('記録を読み込めません。上書きを停止しました。設定からバックアップを復元してください。'),200)}}
try{const v=localStorage.getItem(VIEW);if(v)viewer=validateViewer(v)}catch{}
try{const rawPref=localStorage.getItem(PREF);if(rawPref){const q=JSON.parse(rawPref);for(const k of Object.keys(prefs))if(typeof q?.[k]==='boolean')prefs[k]=q[k];}}catch{}
function refreshSnapshot(){const n=$('#snapshot-status');try{const raw=localStorage.getItem(SNAP);const data=raw?sanitize(JSON.parse(raw)):null;$('#snapshot-download').disabled=!data;n.textContent=recordsBlocked?'記録の読み込みに失敗。既存データへの書き込みを停止しています。':data?'更新前の端末内控え：'+Object.keys(data).length+'城（更新後の記録とは別）':'更新前の控えなし（新規利用など）。';}catch{n.textContent='端末内控えを読み込めません。';$('#snapshot-download').disabled=true;}}
function exportRecords(data,name){const b=new Blob([JSON.stringify({format:'shiro-archive',version:2,records:data},null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=el('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);}

const visited=c=>records[c.id]?.visited===true;
let medalPanel=null,medalNews=[];
function medalMetrics(){return recordsBlocked?{}:window.CastleMedals.metrics(C,records)}
function updateMedals(quiet=false){try{if(recordsBlocked)return;const b=window.CastleMedals.get(),metrics=medalMetrics(),r=b.evaluate(metrics,{derived:true,quiet});if(r.fresh.length)medalNews.push(...r.fresh);if(medalNews.length>20)medalNews=medalNews.slice(-20);const n=$('#castle-medal-summary');if(n)n.textContent='城巡り記念章・展示室 '+b.rows(metrics).filter(d=>d.earned).length+' / '+b.defs.length;if(medalPanel&&$('#castle-medal-section').open)medalPanel.render();}catch{}}
function initMedals(){const section=$('#castle-medal-section');section.addEventListener('toggle',()=>{if(!section.open)return;updateMedals(true);if(!medalPanel)medalPanel=window.TrophyCollection.mount($('#castle-medal-shelf'),window.CastleMedals.get(),{title:'城巡り記念章',caption:'端末内の訪問・ゲーム記録に基づく非公式の記念章です。訪問を取り消すと該当する章は未獲得になります。認定日はこの機能で確認した日です。',metrics:medalMetrics});window.TrophyCollection.announce($('#castle-medal-notice'),{fresh:medalNews,failed:false},visualEnabled());medalNews=[];});}
function save(next,restore=false){if(!restore&&!recordsBlocked){try{if(JSON.stringify(readRecords())!==JSON.stringify(records)){toast('別の画面で訪問記録が変わりました。アプリを開き直してください。');return false;}}catch{recordsBlocked=true;}}if(recordsBlocked&&!restore){toast('記録を保護中です。設定からバックアップを復元してください。');return false;}try{updateMedals(true);const prev=records;localStorage.setItem(KEY,JSON.stringify(next));if(!recordsBlocked&&!extraBlocked)undoPoint={records:prev,extra:extended};else undoPoint=null;records=next;recordsBlocked=false;refreshSnapshot();updateMedals(restore);return true;}catch{toast('保存できませんでした。');return false;}}

function updateDetailResearchFields(c){const get=id=>document.getElementById(id);
 const researched=RESEARCH[c.id]||{};get('detail-address').textContent=researched.address||(c.group===3?c.area+'・'+placeJP(c):c.address);
 get('detail-address-note').textContent=(researched.address||c.addressStatus==='official_reference')?'公式案内に掲載された所在地。':'市区町村・現地地名まで。詳細住所は未確認。';
 if(c.group===3&&!researched.address){get('detail-address-note').textContent=(c.addressStatus==='official_reference'?'公式所在地の現地表記：':'日本語化した地名（詳細住所は未確認）。経路案内用の現地表記：')+c.address;}
 get('detail-position-note').textContent=(c.positionNote||'座標は旧版の概算位置（個別照合未了）')+'。城の代表地点であり、登城口や入口とは限りません。';
 get('detail-owners').textContent=c.owners;
 get('detail-history').textContent=researched.history||c.history;
 get('detail-history-note').textContent=(researched.history||c.historyStatus==='official_reference')?'個別の公式資料を参照した概要。':'参考概要（個別の一次資料との照合は未了）。';
}
function fillDetails(c,groupName){
 const d=document.getElementById('detail'),get=id=>document.getElementById(id),errors=[],guide=window.CASTLE_GUIDE;
 get('detail-title').textContent=c.name;
 get('detail-group').textContent=groupName+(c.group!==3?' · No.'+c.num:'')+(c.kind?' · '+c.kind:'');
 // Always open on the original user action, before any optional rendering.
 checkedCastle=null;detailId=c.id;
 if(!d.open)d.showModal();
 d.scrollTop=0;
 const run=(label,fn)=>guide.detailTask(errors,label,fn);
 run('基本情報',()=>updateDetailResearchFields(c));
 run('経路案内',()=>{
  const route=(path,params)=>{const u=new URL('https://maps.apple.com/'+path);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);return u.href};
  get('route').href=route('directions',{destination:c.query||c.name+' '+c.area,mode:'transit'});
  get('walk').href=route('directions',{destination:c.query||c.name+' '+c.area,mode:'walking'});
  get('place').href=window.CASTLE_ACCURACY.apple(c);
 });
 run('史跡資料',()=>window.CASTLE_ACCURACY.detail(c));
 run('資料館',()=>window.CASTLE_MUSEUM_LAYER.attach(c,'castle-museums-open'));
 run('出典',()=>{
  const links=get('detail-sources');links.replaceChildren();const seen=new Set();
  for(const [label,url] of [['地図上の参考座標の出典',c.positionSource],['個別の公式歴史資料',c.historySource],['公式所在地案内',c.addressSource],['日本城郭協会・選定一覧',c.source]]){
   if(!url||seen.has(url))continue;let u;try{u=new URL(url)}catch{continue}if(u.protocol!=='https:')continue;seen.add(url);
   const a=document.createElement('a');a.textContent=label;a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';links.append(a);
  }
 });
 if(!run('今日の城・しおり',()=>window.CASTLE_DAILY.detail(c)))get('daily-mark-panel').hidden=true;else get('daily-mark-panel').hidden=false;
 if(!run('訪問記録',()=>renderExtras(c)))for(const id of ['record-panel','nearby-panel','facility-panel','materials-panel','prep-panel'])get(id).hidden=true;
 if(!run('訪問履歴・写真',()=>renderV5Detail(c)))for(const id of ['visit-history-panel','field-panel','photo-panel','history-more-panel'])get(id).hidden=true;
 if(!run('交通・営業情報',()=>renderResearch(c)))get('research-panel').hidden=true;
 run('詳細画面',()=>guide.mount(c));
 guide.detailFeedback(d,errors,()=>fillDetails(c,groupName));
}


const inRegion=c=>region==='jp'?c.group!==3:c.group===3;
let mapBeginner='all';const beginnerVisible=c=>window.CASTLE_GUIDE.beginnerMatches(c,mapBeginner);
const resetBeginnerFor=c=>{if(!beginnerVisible(c)){mapBeginner='all';$('#map-beginner-filter').value='all';}};
const visible=()=>C.filter(c=>beginnerVisible(c)&&inRegion(c)&&(c.group===3||enabled.has(c.group))&&(!unvisited||!visited(c))&&(!filters.favorite||records[c.id]?.favorite)&&(!filters.plan||records[c.id]?.planned)&&(!filters.noStamp||!records[c.id]?.stamp)&&(!filters.noGojoin||(c.group!==3&&!records[c.id]?.['g御']))&&(!filters.area||c.area===filters.area)&&(!filters.kind||c.kind===filters.kind)&&(!filters.access||window.CASTLE_GUIDE.matchesAccess(c,filters.access)));
function maps(path,params){const u=new URL('https://maps.apple.com/'+path);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);return u.href;}
function fittedScale(){const [a,b,c,d]=bounds[region],p=project(a,b),q=project(c,d);return Math.max(.08,Math.min(Math.max(1,W-Math.min(36,W*.12))/(q[0]-p[0]),Math.max(1,H-Math.min(100,H*.26))/(q[1]-p[1])));}
function fit(){const [a,b,c,d]=bounds[region],p=project(a,b),q=project(c,d);base=fittedScale();zoomFloor=Math.max(.08,base*.25);center=[(p[0]+q[0])/2,(p[1]+q[1])/2];scale=base;cameraReady=true;lastTap=null;draw();}
function resize(){const r=svg.getBoundingClientRect();if(r.width<2||r.height<2)return;const w=Math.max(1,r.width),h=Math.max(1,r.height);if(cameraReady&&Math.abs(W-w)<.5&&Math.abs(H-h)<.5)return;W=w;H=h;$('#maparea').style.setProperty('--map-height',H+'px');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);if(!cameraReady){fit();return;}base=fittedScale();scale=clampScale(scale);if(pointers.size)rebase();draw();}
function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
// The shoreline is projected once, not rebuilt on each drag or zoom.
const coastPaths=new Map();let drawnRegion='';

 // Reference locations only: do not invent outlines for sub-resolution islands.
 // Sources: MOFA Takeshima data; GSI national extreme points and Uotsuri map.
 const TERRITORY_POINTS=[{name:'竹島',lon:131+52/60,lat:37+14/60,always:true},{name:'沖ノ鳥島（南端）',lon:136+4/60+11/3600,lat:20+25/60+31/3600,always:true},{name:'南鳥島（東端）',lon:153+59/60+12/3600,lat:24+16/60+59/3600},{name:'尖閣諸島',lon:123.53,lat:25.77}];
 function renderTerritoryPoints(){
  const root=$('#territory-points');if(!root)return;root.replaceChildren();if(region!=='jp')return;
  // Actual island geometry stays visible; do not add anonymous dark markers in the ocean.
  if(scale<65)return;
  for(const p of TERRITORY_POINTS){const [x,y]=xy(p.lon,p.lat);if(x<12||x>W-12||y<12||y>H-12)continue;const n=make('text',{x,y:y-8,'text-anchor':'middle','font-size':11,class:'territory-reference-label','aria-label':p.name});n.textContent=p.name;const t=make('title',{});t.textContent=p.name+'：位置の参考表示（島の面積を示さない）';n.append(t);root.append(n)}
 }

function projectedRings(rings){let d='';for(const ring of rings){for(let i=0;i<ring.length;i++){const p=project(...ring[i]);d+=(i?'L':'M')+p[0].toFixed(5)+','+p[1].toFixed(5)}d+='Z';}return d;}
function prefectureWaterRings(){return [...window.PREFECTURE_LAKE_RINGS,window.MAP_HAMANA_WATER_RING];}
function coastPath(r){if(coastPaths.has(r))return coastPaths.get(r);const rings=r==='jp'?[...window.PREFECTURE_NATIONAL_RINGS,...prefectureWaterRings()]:window.COAST[r].flat();const d=projectedRings(rings);coastPaths.set(r,d);return d;}
let lakeClipPath=null;function prefectureWaterClip(){return lakeClipPath??=('M-180,-180L180,-180L180,180L-180,180Z'+projectedRings(prefectureWaterRings()));}
const borderPaths=new Map();
function borderPath(k){if(!borderPaths.has(k)){const d=((k==='pref'&&window.PREFECTURE_SHARED_LINES)||window.BORDERS[k]||[]).map(line=>line.map((pt,i)=>{const p=project(...pt);return (i?'L':'M')+p[0].toFixed(5)+','+p[1].toFixed(5)}).join('')).join('');borderPaths.set(k,d);}return borderPaths.get(k)}

 // Explicit opt-in geolocation. Never put coordinates into local storage,
 // analytics, search queries or records. A location-centered camera is not saved.
 let geoWatch=null,geoGeneration=0,geoFix=null,geoCameraPrivate=false,geoRunning=false;
 function geoRegion(p){for(const [r,b] of Object.entries(bounds))if(p.lon>=b[0]&&p.lon<=b[2]&&p.lat>=b[1]&&p.lat<=b[3])return r;return null;}
 function geoStatus(msg){const el=$('#current-location-status');if(el)el.textContent=msg;const b=$('#current-location');if(b){b.setAttribute('aria-pressed',String(geoRunning));b.setAttribute('aria-label',geoRunning?'現在地表示を停止':'現在地を表示');b.title=geoRunning?'現在地表示を停止':'現在地を表示';}}
 function stopGeo(msg='現在地表示を停止しました。',notify=true){geoGeneration++;if(geoWatch!==null){try{navigator.geolocation.clearWatch(geoWatch);}catch{}}geoWatch=null;geoRunning=false;geoFix=null;$('#current-location-panel').hidden=true;$('#current-location-explore').disabled=true;geoStatus(msg);schedule();if(notify)toast(msg);}
 function centerGeo(){if(!geoFix)return;const r=geoRegion(geoFix);if(!r){toast('現在地は収録地図の範囲外です。');return;}geoCameraPrivate=true;clearTimeout(viewTimer);if(r!==region)changeRegion(r);clearGesture();center=project(geoFix.lon,geoFix.lat);const metres=Math.max(geoFix.accuracy,100);const desired=111320*Math.max(.15,Math.cos(geoFix.lat*Math.PI/180))*Math.min(100,Math.max(40,Math.min(W,H)/4))/metres;scale=clampScale(Math.max(scale,Math.min(18000,desired)));schedule();}
 function startGeo(){
  if(!window.isSecureContext||!navigator.geolocation){toast('現在地を取得できません。HTTPS対応ブラウザと位置情報設定を確認してください。');return;}
  const generation=++geoGeneration;geoRunning=true;geoFix=null;$('#current-location-panel').hidden=false;$('#current-location-center').disabled=true;$('#current-location-explore').disabled=true;geoStatus('現在地を取得中…');
  const onPosition=p=>{if(generation!==geoGeneration||!geoRunning)return;const c=p.coords,lat=c.latitude,lon=c.longitude,accuracy=c.accuracy;if(![lat,lon,accuracy].every(Number.isFinite)||Math.abs(lat)>85||Math.abs(lon)>180||accuracy<0){geoStatus('有効な測位結果が得られません。');return;}const first=!geoFix;geoFix={lat,lon,accuracy};const r=geoRegion(geoFix);$('#current-location-center').disabled=!r;$('#current-location-explore').disabled=!r;geoStatus(r?'測位精度 半径約 '+(accuracy>=1000?(accuracy/1000).toFixed(1)+'km':Math.max(1,Math.round(accuracy))+'m'):'現在地は収録範囲外');if(first&&r)centerGeo();schedule();};
  const onError=e=>{if(generation!==geoGeneration)return;const msg=e.code===1?'位置情報の許可がありません。iPhoneの位置情報・Webサイト設定をご確認ください。':e.code===3?'位置情報の取得がタイムアウトしました。':'現在地を取得できませんでした。';stopGeo(msg);};
  try{const id=navigator.geolocation.watchPosition(onPosition,onError,{enableHighAccuracy:true,maximumAge:10000,timeout:20000});if(generation===geoGeneration&&geoRunning)geoWatch=id;else navigator.geolocation.clearWatch(id);}catch{stopGeo('現在地を取得できませんでした。');}
 }
 function drawGeo(){const layer=$('#current-location-layer');if(!layer)return;layer.replaceChildren();if(!geoFix||geoRegion(geoFix)!==region)return;const [x,y]=xy(geoFix.lon,geoFix.lat);const ppm=scale/(111320*Math.max(.15,Math.cos(geoFix.lat*Math.PI/180)));const radius=geoFix.accuracy*ppm;if(![x,y,radius].every(Number.isFinite))return;const maxR=Math.hypot(W,H)*4;if(radius>0&&radius<=maxR)layer.append(make('circle',{cx:x,cy:y,r:radius,fill:'#1877ed','fill-opacity':.14,stroke:'#1764cb','stroke-opacity':.6,'stroke-width':1.5}));if(x>=-15&&x<=W+15&&y>=-15&&y<=H+15){layer.append(make('circle',{cx:x,cy:y,r:9,fill:'#fff',stroke:'#0e376b','stroke-width':1}),make('circle',{cx:x,cy:y,r:6,fill:'#1877ed'}));}}
 function initGeo(){const b=$('#current-location');if(!b)return;b.onclick=()=>geoRunning?stopGeo():startGeo();$('#current-location-center').onclick=centerGeo;document.addEventListener('visibilitychange',()=>{if(document.hidden&&geoRunning)stopGeo('画面を離れたため測位を停止しました。',false);});window.addEventListener('pagehide',()=>{if(geoRunning)stopGeo('',false);});}

function draw(){const out=$('#zoom-out'),inc=$('#zoom-in');out.disabled=scale<=minScale()+1e-8;inc.disabled=scale>=maxScale()-1e-8;svg.dataset.zoom=String(scale);labels.replaceChildren();pins.replaceChildren();if(drawnRegion!==region){land.replaceChildren(make('path',{d:coastPath(region),'fill-rule':'evenodd'}));$('#country-lines').setAttribute('d',region==='jp'?'':borderPath(region));$('#pref-lines').setAttribute('d',region==='jp'?borderPath('pref'):'');$('#claim-lines').setAttribute('d','');drawnRegion=region;}
const transform=`translate(${W/2-center[0]*scale} ${H/2+center[1]*scale}) scale(${scale} ${-scale})`;land.setAttribute('transform',transform);drawPrefFill(transform);$('#boundaries').setAttribute('transform',transform);$('#country-lines').classList.toggle('off',!prefs.countryBorders);$('#pref-lines').classList.toggle('off',!prefs.prefBorders||region!=='jp');$('#claim-lines').classList.toggle('off',!prefs.countryBorders||region!=='jp');$('#scale').hidden=!prefs.showScale;$('#map-credit').textContent=region==='jp'?'日本政府の領土表示基準（実効支配とは区別）・GSHHG / 国土地理院':'GSHHG / Natural Earth';renderTerritoryPoints();
const cs=visible();clusterHit=[];mainHit=[];const singles=clusterPins(cs);const pf=document.createDocumentFragment();for(const c of singles.sort((a,b)=>Number(a.id===selected?.id)-Number(b.id===selected?.id))){const [x,y]=xy(c.lon,c.lat);if(x< -40||x>W+40||y< -40||y>H+40)continue;const is=selected?.id===c.id,r=(scale/base>3?7:scale/base>1.5?5:3.8)+(prefs.largePins?2:0)+(c.group===1||c.group===3?2:c.group===2?.7:0);const radius=r*mapOpts.pinSize/100;mainHit.push({c,x,y,r:Math.max(12,radius+5)});const g=make('g',{class:'pin'+(is?' selected':''),transform:`translate(${x.toFixed(2)} ${y.toFixed(2)})`,role:'button',tabindex:'0','aria-label':`${c.name} ${groups[c.group]}`, 'data-id':c.id,'data-map-priority':castlePriority(c),'data-map-selected':String(is)});g.append(make('circle',{r:Math.max(12,radius+5),fill:'transparent'}),make('circle',{class:'dot',r:is?Math.max(9,radius):radius,fill:pinColor(c)}));if(prefs.favoriteRings&&records[c.id]?.favorite)g.append(make('circle',{r:radius+3,stroke:'#b97a00','stroke-width':1.7,fill:'none','pointer-events':'none'}));if(visited(c)&&prefs.visitTicks){const tick=make('path',{d:'M-3 0 L-1 2 L3 -2',fill:'none',stroke:'white','stroke-width':1.5,'stroke-linecap':'round','pointer-events':'none'});g.append(tick)}g.addEventListener('click',e=>{if(e.detail===0)selectPin(c)});g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectPin(c)}});pf.append(g)}pins.append(pf);drawClusters();pins.replaceChildren(...Array.from(pins.children).sort(mainPinPriorityOrder));window.CASTLE_PREMIUM.draw({region,xy,make,width:W,height:H,zoom:scale/base,unvisited,area:filters.area,excludeExtra:!!(filters.favorite||filters.plan||filters.noStamp||filters.noGojoin||filters.kind||filters.access),mainPoints:cs.map(c=>xy(c.lon,c.lat)),selectedExtra:extraSelected,beginnerFilter:mapBeginner});window.CASTLE_ONLINE.draw({width:W,height:H,scale,center,region});window.CASTLE_OFFLINE_DETAIL.draw({width:W,height:H,scale,center,region});window.CASTLE_TERRAIN.draw({width:W,height:H,scale,center,region});window.CASTLE_ACCURACY.draw({xy,scale});window.CASTLE_MUSEUM_LAYER.draw({region,xy,make,width:W,height:H,scale,beginnerFilter:mapBeginner});window.CASTLE_RAIL.draw({region,center,scale,width:W,height:H,xy,make,inv:(x,y)=>[x,180/Math.PI*(2*Math.atan(Math.exp(y*Math.PI/180))-Math.PI/2)]});drawGeo();visualDrawSelection(selected||extraSelected||selectedMuseum);queueViewSave();
const kmPerPx=111.32*Math.cos((2*Math.atan(Math.exp(center[1]*Math.PI/180))-Math.PI/2))/scale,raw=kmPerPx*75,power=10**Math.floor(Math.log10(raw)),nice=[1,2,5,10].map(n=>n*power).reduce((a,b)=>Math.abs(a-raw)<Math.abs(b-raw)?a:b);$('#scale').textContent=`約 ${nice>=1?nice.toLocaleString()+' km':Math.round(nice*1000)+' m'}`;$('#scale').style.width=`${Math.min(180,Math.max(35,nice/kmPerPx))}px`;}
function sync(){if(extraSelected&&(region!=='jp'||filters.area&&filters.area!==extraSelected.area||unvisited&&window.CASTLE_PREMIUM.isVisited(extraSelected)))extraSelected=null;renderPrefPanels();updateFilterSummary();const total=inRegion({group:3})?100:200;$('#count').textContent=`表示 ${visible().length} / ${total} · 訪問 ${C.filter(c=>inRegion(c)&&visited(c)).length}`;if(selected&&!visible().some(c=>c.id===selected.id))selected=null;$('#sub').textContent=selected?`${groups[selected.group]}${selected.group===3?'':' · No.'+selected.num}`:`${names[region]} · ${total}城`;$('#selected-name').textContent=selected?.name||'地図から城を選ぶ';$('#location').textContent=selected?`${selected.area} · ${placeJP(selected)} ・ ${window.CASTLE_GUIDE.beginner(selected).label}`:'城を選ぶと詳細を確認できます。';$('#actions').hidden=!selected;$('#clear').hidden=!selected;$('#full-selection').hidden=!fullMap||!selected;$('#full-name').textContent=selected?.name||'';if(selected){$('#visit').textContent=visited(selected)?'訪問済み ✓':'訪問済にする';$('#apple-point').href=window.CASTLE_ACCURACY.apple(selected)}const picked=selected||extraSelected; if(extraSelected){$('#sub').textContent='追加城郭';$('#selected-name').textContent=extraSelected.name;$('#location').textContent=extraSelected.area+' ・ '+window.CASTLE_GUIDE.beginner(extraSelected).label;$('#actions').hidden=false;$('#clear').hidden=false;$('#full-selection').hidden=!fullMap;$('#full-name').textContent=extraSelected.name;$('#visit').textContent=window.CASTLE_PREMIUM.isVisited(extraSelected)?'訪問済み ✓':'訪問済にする';$('#apple-point').href=window.CASTLE_ACCURACY.apple(extraSelected);}const sheet=$('#map-selection-card'),visitButton=$('#visit'),cardItem=picked||selectedMuseum,pickedKey=cardItem?(selectedMuseum?'museum:':'castle:')+String(cardItem.id):'';if(selectedMuseum){$('#sub').textContent=window.CASTLE_MUSEUM_LAYER.isCastleSite(selectedMuseum)?'城郭・城跡':window.CASTLE_MUSEUM_LAYER.isHistoric(selectedMuseum)?'歴史施設・史跡':'資料館・記念館';$('#selected-name').textContent=selectedMuseum.name;$('#location').textContent=(selectedMuseum.area||'')+' ・ '+window.CASTLE_GUIDE.beginner(selectedMuseum).label;$('#actions').hidden=false;$('#clear').hidden=false;$('#full-name').textContent=selectedMuseum.name;$('#apple-point').href=window.CASTLE_MUSEUM_LAYER.apple(selectedMuseum);}$('#full-name').textContent=cardItem?cardItem.name+' ／ '+window.CASTLE_GUIDE.beginner(cardItem).label:'';visitButton.hidden=!!selectedMuseum;$('#full-selection').hidden=!fullMap||!cardItem;sheet.hidden=fullMap||!cardItem;visitButton.dataset.recorded=String(!!picked&&(extraSelected?window.CASTLE_PREMIUM.isVisited(extraSelected):visited(selected)));if(sheet.dataset.picked!==pickedKey){sheet.dataset.picked=pickedKey;if(cardItem){visualMotion($('#selected-name'),'title');visualMotion($('#full-name'),'title');}}$('#outline-zoom').hidden=!picked;sheet.classList.toggle('has-selection',!!cardItem);$('#map-outline-info').hidden=!picked;if(outlinePicked!==picked?.id){$('#map-outline-info').open=false;outlinePicked=picked?.id;}window.CASTLE_ACCURACY.select(picked);schedule();}
function changeRegion(r){if(!bounds[r])return;if(r!==region)window.CASTLE_BGM?.effect('region');rememberView();clearGesture();region=r;selected=null;extraSelected=null;selectedMuseum=null;if(r==='eu'){filters.noGojoin=false;$('#only-no-g御').checked=false;}dismissMapSearch(true);setMapTools(false);for(const b of document.querySelectorAll('[data-region]'))b.setAttribute('aria-pressed',String(b.dataset.region===r));$('#jp-filters').hidden=r!=='jp';$('#eu-filter').hidden=r!=='eu';refreshFilterOptions();fit();restoreView();sync()}
const RECENT_KEY='castle-recent:v1';function normalizeRecent(x){return Array.isArray(x)?[...new Set(x.filter(id=>typeof id==='string'&&id.length>0&&id.length<=50))].slice(0,8):[]}
function readRecent(){try{return normalizeRecent(JSON.parse(localStorage.getItem(RECENT_KEY)||'[]'))}catch{return []}}
function recordRecent(c){if(!c||c.id==null)return;try{const id=String(c.id),next=[id,...readRecent().filter(x=>x!==id)].slice(0,8);localStorage.setItem(RECENT_KEY,JSON.stringify(next))}catch{}}
function renderRecent(){const panel=$('#castle-recent'),target=$('#castle-recent-items');if(!panel||!target)return;target.replaceChildren();const all=[...C,...EXTRA_CATALOG];for(const id of readRecent()){const c=all.find(x=>String(x.id)===id);if(!c)continue;const b=el('button',undefined,'castle-recent-item');b.type='button';b.append(el('strong',c.name),el('small',c.area||''));b.onclick=()=>{$('#list').close();if(C.some(x=>x===c)){choose(c,true);fillDetails(c,groups[c.group])}else{if(validExtra(c))selectExtra(c,true);window.CASTLE_PREMIUM.detail(c)}};target.append(b)}panel.hidden=!target.children.length;$('#castle-recent-clear').onclick=()=>{try{localStorage.removeItem(RECENT_KEY)}catch{}renderRecent()};}
function choose(c,move){resetBeginnerFor(c);recordRecent(c);window.CASTLE_BGM?.effect('select');extraSelected=null;selectedMuseum=null;if(!inRegion(c))changeRegion(c.group===3?'eu':'jp');if(c.group!==3){enabled.add(c.group);document.querySelector(`[data-group="${c.group}"]`).setAttribute('aria-pressed','true')}if(unvisited&&visited(c)){unvisited=false;$('#only-unvisited').checked=false}if(!visible().some(x=>x.id===c.id)){resetFilters(false)}selected=c;dismissMapSearch(true);setMapTools(false);if(move)revealAtCurrentScale(c);sync();}
function selectExtra(c,move=true){resetBeginnerFor(c);if(!validExtra(c)){window.CASTLE_PREMIUM.detail(c);return;}recordRecent(c);window.CASTLE_BGM?.effect('select');selectedMuseum=null;if(region!=='jp')changeRegion('jp');if(filters.area&&filters.area!==c.area||unvisited&&window.CASTLE_PREMIUM.isVisited(c)||filters.favorite||filters.plan||filters.noStamp||filters.noGojoin||filters.kind||filters.access)resetFilters(false);selected=null;extraSelected=c;dismissMapSearch(true);setMapTools(false);if(move)revealAtCurrentScale(c);sync();}
function revealAtCurrentScale(c){const [x,y]=xy(c.lon,c.lat);if(x<25||x>W-25||y<25||y>H-25)center=project(c.lon,c.lat);}
function zoom(f,x=W/2,y=H/2){if(!Number.isFinite(f)||f<=0)return;const old=scale,next=clampScale(old*f);if(!Number.isFinite(next)||Math.abs(next-old)<1e-10)return;const anchor=world([x,y]);scale=next;center=[anchor[0]-(x-W/2)/scale,anchor[1]+(y-H/2)/scale];limitCenter();schedule();}
function limitCenter(){center[0]=Math.max(-180,Math.min(180,center[0]));center[1]=Math.max(-180,Math.min(180,center[1]));}
let pointers=new Map(),gesture=null,moved=false,lastTap=null,lastTouch=0;
const maxScale=()=>Math.max(base*220,256*2**18/360);
const minScale=()=>zoomFloor;
const clampScale=v=>Math.max(minScale(),Math.min(maxScale(),Number.isFinite(v)&&v>0?v:base));
function selectMuseum(m){if(!m||!Number.isFinite(m.lon)||!Number.isFinite(m.lat))return;resetBeginnerFor(m);window.CASTLE_BGM?.effect('select');selected=null;extraSelected=null;selectedMuseum=m;dismissMapSearch(true);setMapTools(false);sync();}
function selectPin(c){choose(c,false);if(prefs.directDetail||fullMap&&prefs.directDetail)fillDetails(c,groups[c.group]);}
function local(e){const r=svg.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function world(p){return [center[0]+(p[0]-W/2)/scale,center[1]-(p[1]-H/2)/scale]}
function rebase(){const ids=[...pointers.keys()].slice(0,2);if(!ids.length){gesture=null;return}const a=pointers.get(ids[0]),b=ids.length===2?pointers.get(ids[1]):null,mid=b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:a.slice();gesture={ids,mid,anchor:world(mid),scale,dist:b?Math.hypot(a[0]-b[0],a[1]-b[1]):0};}
function clearGesture(){pointers.clear();gesture=null;moved=false;lastTap=null;}
function hit(p){let best=null,d=Infinity;for(const v of mainHit){const n=Math.hypot(v.x-p[0],v.y-p[1]);if(n<=v.r&&n<d){d=n;best=v.c;}}return best;}
// Shared priority: designated 100 > sequel 100 > European 100 > other castles > historic sites > museums.
function castlePriority(c){return c.group===1?0:c.group===2?1:c.group===3?2:3;}
function facilityPriority(c){return window.CASTLE_MUSEUM_LAYER.isCastleSite(c)?3:window.CASTLE_MUSEUM_LAYER.isHistoric(c)?4:5;}
function mapChoicePriority(row){return row.kind==='castle'?castlePriority(row.c):row.kind==='extra'?3:facilityPriority(row.c);}
function mainPinPriorityOrder(a,b){return Number(b.getAttribute('data-map-priority'))-Number(a.getAttribute('data-map-priority'))||Number(a.getAttribute('data-map-selected')==='true')-Number(b.getAttribute('data-map-selected')==='true');}
function compareMapChoices(a,b){return mapChoicePriority(a)-mapChoicePriority(b)||a.d-b.d||a.c.name.localeCompare(b.c.name,'ja');}
function mapChoicesAt(p){const rows=[],seen=new Set();const add=(kind,c,d)=>{const k=kind+':'+c.id;if(!seen.has(k)){seen.add(k);rows.push({kind,c,d});}};
 for(const v of mainHit){const d=Math.hypot(v.x-p[0],v.y-p[1]);if(d<=v.r)add('castle',v.c,d);}
 for(const g of clusterHit){if(Math.hypot(g.x-p[0],g.y-p[1])<=g.r+6)for(const c of g.items){const q=xy(c.lon,c.lat);add('castle',c,Math.hypot(q[0]-p[0],q[1]-p[1]));}}
 for(const v of window.CASTLE_PREMIUM.hits(p))add('extra',v.c,v.distance);
 for(const v of window.CASTLE_MUSEUM_LAYER.hits(p))add('museum',v.museum,v.distance);
 return rows.sort(compareMapChoices);
}
function useMapChoice(row){const d=$('#map-choice');if(d.open)d.close();if(row.kind==='castle')selectPin(row.c);else if(row.kind==='extra')selectExtra(row.c,false);else selectMuseum(row.c);}
function showMapChoices(rows,p){if(!rows.length)return;rows=[...rows].sort(compareMapChoices);if(rows.length===1){useMapChoice(rows[0]);return;}const d=$('#map-choice'),list=$('#map-choice-list');$('#map-choice-count').textContent=rows.length+'件の城・資料館が近接しています。';list.replaceChildren();for(const row of rows){const b=el('button',undefined,'result map-choice-item');b.type='button';const mark=el('span',row.kind==='museum'?(window.CASTLE_MUSEUM_LAYER.siteMark(row.c)):row.kind==='extra'?'🏯':'●','map-choice-symbol');mark.style.color=row.kind==='castle'?pinColor(row.c):'var(--accent)';const title=el('div');title.append(el('b',row.c.name),el('small',row.c.area||''),el('small',window.CASTLE_GUIDE.beginner(row.c).label,'beginner-list-label'));b.append(mark,title,el('span',row.kind==='museum'?(window.CASTLE_MUSEUM_LAYER.siteLabel(row.c)):row.kind==='extra'?'追加城郭':groups[row.c.group],'num'));b.onclick=()=>useMapChoice(row);list.append(b);}
 $('#map-choice-zoom').onclick=()=>{d.close();zoom(2.2,p[0],p[1]);};if(!d.open)d.showModal();list.scrollTop=0;}

svg.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(e.pointerType==='mouse'&&e.isPrimary&&pointers.size&&!pointers.has(e.pointerId))clearGesture();if(!pointers.size){moved=false;dismissMapSearch(false);setMapTools(false);}pointers.set(e.pointerId,local(e));if(pointers.size>1){moved=true;lastTap=null;}try{svg.setPointerCapture(e.pointerId)}catch{}rebase();});
svg.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId))return;
 if(e.pointerType==='mouse'&&e.buttons===0){clearGesture();return;}
 pointers.set(e.pointerId,local(e));
 if(!gesture||!gesture.ids.every(id=>pointers.has(id))){rebase();return;}
 const a=pointers.get(gesture.ids[0]),b=gesture.ids.length===2?pointers.get(gesture.ids[1]):null,mid=b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:a,dist=b?Math.hypot(a[0]-b[0],a[1]-b[1]):0;
 if(!moved&&!b&&Math.hypot(mid[0]-gesture.mid[0],mid[1]-gesture.mid[1])<4)return;
 moved=true;lastTap=null;
 if(b&&(dist<8||gesture.dist<8)){rebase();return;}
 const sensitivity=Math.max(.25,Math.min(2,mapOpts.sensitivity/100));
 scale=clampScale(b?gesture.scale*Math.pow(dist/gesture.dist,sensitivity):gesture.scale);
 const pan=b?1:sensitivity,effective=[gesture.mid[0]+(mid[0]-gesture.mid[0])*pan,gesture.mid[1]+(mid[1]-gesture.mid[1])*pan];
 center=[gesture.anchor[0]-(effective[0]-W/2)/scale,gesture.anchor[1]+(effective[1]-H/2)/scale];
 limitCenter();rebase();schedule();
},{passive:true});
function release(e,cancel=false){
 if(!pointers.has(e.pointerId))return;if(!gesture){clearGesture();return;}
 const p=local(e),tap=!cancel&&!moved&&pointers.size===1&&Math.hypot(p[0]-gesture.mid[0],p[1]-gesture.mid[1])<7;
 pointers.delete(e.pointerId);if(e.pointerType==='touch')lastTouch=Date.now();
 if(pointers.size){moved=true;rebase();return;}gesture=null;
 if(tap){const choices=mapChoicesAt(p);if(choices.length){lastTap=null;showMapChoices(choices,p);}else if(e.pointerType==='touch'&&prefs.doubleZoom){const t=Date.now();if(lastTap&&t-lastTap.t<330&&Math.hypot(p[0]-lastTap.x,p[1]-lastTap.y)<28){zoom(1.8,p[0],p[1]);lastTap=null}else lastTap={t,x:p[0],y:p[1]};}}else lastTap=null;moved=false;
}

svg.addEventListener('pointerup',e=>release(e));svg.addEventListener('pointercancel',e=>release(e,true));svg.addEventListener('lostpointercapture',e=>release(e,true));svg.addEventListener('pointerleave',e=>{if(!svg.hasPointerCapture(e.pointerId))release(e,true)});window.addEventListener('pointerup',e=>release(e));window.addEventListener('pointercancel',e=>release(e,true));window.addEventListener('blur',clearGesture);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearGesture()});
svg.addEventListener('dblclick',e=>{if(!prefs.doubleZoom||Date.now()-lastTouch<450||mapChoicesAt(local(e)).length)return;const p=local(e);zoom(1.8,p[0],p[1]);});svg.addEventListener('wheel',e=>{e.preventDefault();if(pointers.size)clearGesture();const p=local(e),delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?H:1);zoom(Math.exp(Math.max(-2,Math.min(2,-delta*.0018*mapOpts.sensitivity/100))),p[0],p[1]);},{passive:false});
for(const event of ['gesturestart','gesturechange','gestureend'])svg.addEventListener(event,e=>{if(e.cancelable)e.preventDefault();},{passive:false});
// Keyboard navigation is scoped to the map; dialog/input keys remain native.
// Continuous keyboard navigation and opt-in analog pad.
const navKeys=new Set(),navDirs={w:[0,1],a:[-1,0],s:[0,-1],d:[1,0],arrowup:[0,1],arrowleft:[-1,0],arrowdown:[0,-1],arrowright:[1,0]};
let navFrame=0,navLast=0,navShift=false,padVec=[0,0],padPointer=null;
const pad=$('#map-slide-pad'),stick=$('#map-pad-stick'),thumb=$('#map-pad-thumb');
function navBlocked(){return document.hidden||!!document.querySelector('dialog[open]')||!!pointers.size}
function navStop(){navKeys.clear();navShift=false;padVec=[0,0];padPointer=null;thumb.style.transform='translate(0px,0px)';if(navFrame)cancelAnimationFrame(navFrame);navFrame=0;navLast=0}
function navMove(x,y,d){center[0]+=x*d/scale;center[1]+=y*d/scale;limitCenter();schedule()}
function navTick(now){navFrame=0;if(navBlocked()){navStop();return}let x=padVec[0],y=padVec[1];for(const k of navKeys){x+=navDirs[k][0];y+=navDirs[k][1]}const n=Math.hypot(x,y);if(n>1){x/=n;y/=n}if(!navKeys.size&&padPointer===null){navLast=0;return}const dt=navLast?Math.min(.05,(now-navLast)/1000):.016;navLast=now;if(n>.015)navMove(x,y,dt*(navShift?680:300));navFrame=requestAnimationFrame(navTick)}
function navStart(){if(!navFrame){navLast=0;navFrame=requestAnimationFrame(navTick)}}
function mapKeyTarget(t){return t===document.body||t===document.documentElement||t===svg||svg.contains(t)||t===stick}
document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||!mapKeyTarget(e.target)||navBlocked())return;if(Object.prototype.hasOwnProperty.call(navDirs,k)){e.preventDefault();navShift=e.shiftKey;if(!navKeys.has(k)){navKeys.add(k);if(navKeys.size===1&&padPointer===null)navMove(...navDirs[k],navShift?22:10)}navStart();return}if(k==='+'||k==='='||k==='-'||k==='home'){e.preventDefault();if(k==='home')fit();else zoom(k==='-'?1/1.25:1.25)}});
document.addEventListener('keyup',e=>{navKeys.delete(e.key.toLowerCase());navShift=e.shiftKey});window.addEventListener('blur',navStop);document.addEventListener('visibilitychange',()=>{if(document.hidden)navStop()});svg.addEventListener('pointerdown',navStop);document.addEventListener('focusin',e=>{if(!mapKeyTarget(e.target)&&navKeys.size)navStop()});
function padVisible(on){pad.hidden=!on;$('#map-pad-toggle').setAttribute('aria-pressed',String(on));if(!on)navStop();try{localStorage.setItem('castle-map-pad',on?'on':'off')}catch{}}
$('#map-pad-toggle').onclick=()=>{padVisible(pad.hidden);setMapTools(false)};$('#map-pad-hide').onclick=()=>padVisible(false);try{if(localStorage.getItem('castle-map-pad')==='on')padVisible(true)}catch{}
function padPoint(e){const r=stick.getBoundingClientRect(),radius=Math.max(1,r.width*.34),x=(e.clientX-r.left-r.width/2)/radius,y=(e.clientY-r.top-r.height/2)/radius,n=Math.hypot(x,y),d=Math.max(1,n);thumb.style.transform='translate('+(x/d*radius).toFixed(1)+'px,'+(y/d*radius).toFixed(1)+'px)';const speed=n<.1?0:Math.min(1,(n-.1)/.9);padVec=n>0?[x/n*speed,-y/n*speed]:[0,0]}
stick.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0||padPointer!==null||navBlocked())return;e.preventDefault();padPointer=e.pointerId;try{stick.setPointerCapture(e.pointerId)}catch{}padPoint(e);navStart()});
stick.addEventListener('pointermove',e=>{if(e.pointerId===padPointer)padPoint(e)});for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{if(e.pointerId!==padPointer)return;padPointer=null;padVec=[0,0];thumb.style.transform='translate(0px,0px)'});

svg.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)svg.focus({preventScroll:true});});
function syncFullMapInsets(){
 if(!fullMap)return;
 const app=$('#app'),footer=$('#map-footer'),notice=$('#startup-update');
 app.style.setProperty('--full-map-footer-height',Math.ceil(footer.getBoundingClientRect().height)+'px');
 app.style.setProperty('--full-map-update-height',Math.ceil(notice.getBoundingClientRect().height)+'px');
}
function setFullMap(on){clearGesture();dismissMapSearch(false);setMapTools(false);$('#app').classList.remove('show-full-search');fullMap=on;$('#app').classList.toggle('full-map',on);syncFullMapInsets();visualMotion($('#map-tools-toggle'));$('#full-map').setAttribute('aria-pressed',String(on));$('#full-map').setAttribute('aria-label',on?'\u5168\u753b\u9762\u3092\u89e3\u9664':'\u5730\u56f3\u3092\u5168\u753b\u9762\u306b\u3059\u308b');$('#full-map').textContent=on?'\u2715':'\u26f6';resize();sync();}
$('#full-map').onclick=()=>setFullMap(!fullMap);$('#full-settings').onclick=()=>$('#settings').click();$('#full-region').onclick=()=>changeRegion(region==='jp'?'eu':'jp');$('#full-detail').onclick=openSelectedDetail;$('#full-clear').onclick=()=>{selected=null;extraSelected=null;selectedMuseum=null;sync()};
function result(c){const b=el('button',undefined,'result');b.type='button';const mark=el('i',undefined,'mark g'+c.group);mark.style.background=pinColor(c);const d=el('div');d.append(el('b',c.name),el('small',`${c.area} · ${placeJP(c)}`),el('small',window.CASTLE_GUIDE.beginner(c).label,'beginner-list-label'));b.append(mark,d,el('span',c.group===3?'欧州':'No.'+c.num,'num'));b.onclick=()=>{if($('#list').open)$('#list').close();choose(c,true)};return b}
function matches(c,q){const s=[c.name,c.area,placeJP(c),c.place,c.query,c.owners,c.kind,verifiedHistory[c.id]?.era,verifiedHistory[c.id]?.designation,c.group===3?'':String(c.num)].join(' ').normalize('NFKC').toLowerCase();return q.split(/\s+/).every(x=>s.includes(x));}
function setMapTools(open){const panel=$('#map-display-tools'),changed=panel.hidden===open;panel.hidden=!open;if(open&&changed)visualMotion(panel,'panel');$('#map-tools-toggle').setAttribute('aria-expanded',String(open));if(open){dismissMapSearch(false);}}
function dismissMapSearch(clear=false){const input=$('#query');$('#search-results').hidden=true;if(clear)input.value='';$('#map-search-clear').hidden=!input.value;if(document.activeElement===input)input.blur();}
function searchRank(c,q){const name=c.name.normalize('NFKC').toLowerCase();return name===q?0:name.startsWith(q)?1:name.includes(q)?2:3;}
function renderMapSearch(){const input=$('#query'),q=input.value.trim().normalize('NFKC').toLowerCase(),r=$('#search-results');r.replaceChildren();$('#map-search-clear').hidden=!input.value;r.hidden=!q;if(!q)return;setMapTools(false);
 const hits=new Map();const hit=c=>{const x=window.CASTLE_GUIDE.fullTextSearch(c,q);if(x)hits.set(String(c.id),x);return !!x;};const order=(a,b)=>castlePriority(a)-castlePriority(b)||hits.get(String(a.id)).rank-hits.get(String(b.id)).rank;
 const found=C.filter(c=>inRegion(c)&&beginnerVisible(c)&&hit(c)).sort(order);
 const directoryHit=c=>{if(!c.directory)return hit(c);const fields=[c.name,c.area,c.place,c.reading,c.kind,c.query].join(' ').normalize('NFKC').toLowerCase();if(!q.split(/\s+/).every(w=>fields.includes(w)))return false;hits.set(String(c.id),{rank:searchRank(c,q),snippet:c.place||''});return true;};
 const extra=region==='jp'?EXTRA_CATALOG.filter(c=>beginnerVisible(c)&&directoryHit(c)).sort(order):[];
 const museums=window.CASTLE_MUSEUM_LAYER.filtered(q).filter(beginnerVisible).sort((a,b)=>facilityPriority(a)-facilityPriority(b)||searchRank(a,q)-searchRank(b,q));
 const head=el('div',undefined,'map-search-head');head.append(el('strong',found.length+extra.length+museums.length+'件'),action('閉じる',()=>dismissMapSearch(false)));r.append(head);
 if(!found.length&&!extra.length&&!museums.length){r.append(el('p','該当する城・資料館がありません。','empty'));return;}
 const list=el('div',undefined,'map-search-list');r.append(list);visualMotion(list);
 for(const group of [1,2,3]){const rows=found.filter(c=>c.group===group);if(rows.length)list.append(el('h3',groups[group],'map-search-label'),...rows.slice(0,50).map(c=>{const b=result(c),s=hits.get(String(c.id))?.snippet;if(s)b.querySelector('div').append(el('small',s));return b;}));}
 if(extra.length){list.append(el('h3','追加城郭','map-search-label'));for(const c of extra.slice(0,30)){const b=el('button',undefined,'result');b.type='button';const d=el('div');d.append(el('b',c.name),el('small',c.area+(validExtra(c)?'':'・位置未確認')),el('small',window.CASTLE_GUIDE.beginner(c).label,'beginner-list-label'));const s=hits.get(String(c.id))?.snippet;if(s)d.append(el('small',s));b.append(el('span','🏯','extra-castle-symbol'),d,el('span','追加城郭','num'));b.onclick=()=>{dismissMapSearch(true);window.CASTLE_PREMIUM.detail(c);};list.append(b);}}
 if(museums.length){list.append(el('h3','資料館・歴史施設','map-search-label'));for(const m of museums.slice(0,50)){const b=el('button',undefined,'result museum-search-result');b.type='button';const d=el('div');d.append(el('b',m.name),el('small',[m.area,...m.people].join(' · ')),el('small',window.CASTLE_GUIDE.beginner(m).label,'beginner-list-label'));const hist=window.CASTLE_MUSEUM_LAYER.isHistoric(m);b.append(el('span',window.CASTLE_MUSEUM_LAYER.siteMark(m),'museum-mark'+(hist?' historic-mark':'')),d,el('span',window.CASTLE_MUSEUM_LAYER.siteLabel(m),'num'));b.onclick=()=>{dismissMapSearch(true);window.CASTLE_MUSEUM_LAYER.detail(m);};list.append(b);}}
 if(found.length>50||extra.length>30||museums.length>50)list.append(el('p','検索語を追加すると候補を絞り込めます。','empty'));
}
$('#query').oninput=renderMapSearch;$('#query').onfocus=()=>{if($('#query').value.trim())renderMapSearch();};$('#query').onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();dismissMapSearch(false);}else if(e.key==='Enter'&&!$('#search-results').hidden){const results=$('#search-results').querySelectorAll('.result');if(results.length===1){e.preventDefault();results[0].click();}else if(results.length){e.preventDefault();results[0].focus();}}};
$('#map-search-clear').onclick=()=>{dismissMapSearch(true);$('#query').focus();};$('#map-tools-toggle').onclick=()=>setMapTools($('#map-display-tools').hidden);
$('#full-search').onclick=()=>{const app=$('#app');app.classList.toggle('show-full-search');if(app.classList.contains('show-full-search'))$('#query').focus();else{dismissMapSearch(false);setMapTools(false);}};

for(const b of document.querySelectorAll('[data-region]'))b.onclick=()=>changeRegion(b.dataset.region);for(const b of document.querySelectorAll('[data-group]'))b.onclick=()=>{const g=+b.dataset.group;if(enabled.has(g))enabled.delete(g);else enabled.add(g);b.setAttribute('aria-pressed',String(enabled.has(g)));sync()};
$('#map-beginner-filter').onchange=e=>{mapBeginner=e.target.value;if(selected&&!beginnerVisible(selected))selected=null;if(extraSelected&&!beginnerVisible(extraSelected))extraSelected=null;if(selectedMuseum&&!beginnerVisible(selectedMuseum))selectedMuseum=null;sync();};
$('#zoom-in').onclick=()=>{clearGesture();zoom(1.65)};$('#zoom-out').onclick=()=>{clearGesture();zoom(1/1.65)};$('#reset').onclick=()=>{clearGesture();fit()};$('#clear').onclick=()=>{selected=null;extraSelected=null;selectedMuseum=null;sync()};$('#outline-zoom').onclick=()=>{const c=selected||extraSelected;if(!c)return;center=project(c.lon,c.lat);scale=clampScale(Math.max(scale,25000));schedule()};$('#visit').onclick=()=>{if(extraSelected){window.CASTLE_PREMIUM.toggleVisit(extraSelected);return;}if(!selected)return;const c=selected,n=Object.assign(Object.create(null),records),old=n[c.id]||{},mark=!visited(c);n[c.id]={...old,visited:mark};if(save(n)){window.CASTLE_BGM?.effect(mark?'visit':'undo');sync();if(mark)visualStamp(c.name);}};
function openSelectedDetail(){
 const c=selectedMuseum||extraSelected||selected;if(!c){toast('地図から場所を選択してください。');return;}
 const id=selectedMuseum?'museum-detail':extraSelected?(c.directory?'directory-castle-detail':'premium-castle-detail'):'detail';
 const title=selectedMuseum?'museum-detail-name':extraSelected?(c.directory?'directory-name':'premium-castle-name'):'detail-title';
 try{
  if(selectedMuseum)window.CASTLE_MUSEUM_LAYER.detail(c);
  else if(extraSelected)window.CASTLE_PREMIUM.detail(c);
  else fillDetails(c,groups[c.group]);
 }catch(e){
  console.error('[城アプリ] 詳細を開く',e);
  const d=document.getElementById(id),heading=document.getElementById(title);
  if(heading)heading.textContent=c.name;
  if(d){if(!d.open)d.showModal();window.CASTLE_GUIDE.detailFeedback(d,['詳細画面'],openSelectedDetail);}
  else toast('詳細を開けませんでした。もう一度お試しください。');
 }
}
$('#detail-open').onclick=openSelectedDetail;$('#detail-close').onclick=()=>$('#detail').close();

 // Offline-first exploration: no network request for search, sorting or records.
 let exploreOrigin=null,exploreGeneration=0,exploreLimit=40;
 const exploreExtra=c=>typeof c.id==='string';
 const exploreVisited=c=>exploreExtra(c)?window.CASTLE_PREMIUM.isVisited(c):visited(c);
 const exploreNorm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-96));
 const exploreSortName=(a,b)=>a.name.localeCompare(b.name,'ja')||String(a.id).localeCompare(String(b.id));
 function explorePool(scope){
  if(scope==='map')return visible();
  const main=C.filter(c=>scope==='all'||(scope==='eu')===(c.group===3));
  return scope==='jp'||scope==='all'?[...main,...EXTRA_CATALOG]:main;
 }
 function exploreStatusMatch(c,mode){
  const r=exploreExtra(c)?{}:(records[c.id]||{});
  switch(mode){case 'beginner-recommended':return window.CASTLE_GUIDE.beginner(c).key==='recommended';case 'beginner-conditional':return window.CASTLE_GUIDE.beginner(c).key==='conditional';case 'beginner-caution':return window.CASTLE_GUIDE.beginner(c).key==='caution';case 'beginner-not-recommended':return window.CASTLE_GUIDE.beginner(c).key==='not_recommended';case 'beginner-unknown':return window.CASTLE_GUIDE.beginner(c).key==='unknown';case 'missing-position':return !validExtra(c);case 'new':return !exploreVisited(c);case 'visited':return exploreVisited(c);case 'planned':return r.planned===true;case 'favorite':return r.favorite===true;case 'gojoin':return !exploreExtra(c)&&c.group!==3&&!r['g御'];case 'stamp':return !exploreExtra(c)&&!r.stamp;default:return true;}
 }
 function exploreResetOrigin(message){
  exploreGeneration++;exploreOrigin=null;$('#explore-gps').disabled=false;
  const sort=$('#explore-sort');sort.querySelector('[value=near]').disabled=true;if(sort.value==='near')sort.value='number';
  $('#explore-origin').textContent=message||'距離順を使う場合だけ、出発地点を選びます。';
 }
 function exploreSetOrigin(origin,label){
  exploreOrigin={lat:origin.lat,lon:origin.lon};const sort=$('#explore-sort');sort.querySelector('[value=near]').disabled=false;sort.value='near';$('#explore-origin').textContent=label+'からの概算直線距離（移動距離ではありません）';exploreLimit=40;renderExplore();
 }
 function exploreOpenCastle(c,detail){
  $('#list').close();
  if(exploreExtra(c)){if(detail)window.CASTLE_PREMIUM.detail(c);else selectExtra(c);}
  else{choose(c,true);if(detail)fillDetails(c,groups[c.group]);}
 }
 function exploreToggleCandidate(c){
  if(exploreExtra(c))return;
  const next=Object.assign(Object.create(null),records),before=next[c.id]||{};
  next[c.id]={...before,planned:!before.planned};
  try{if(save(sanitize(next))){sync();renderExplore();const btn=[...$('#list-items').querySelectorAll('[data-explore-plan]')].find(b=>b.dataset.explorePlan===String(c.id));(btn||$('#explore-status')).focus({preventScroll:true});toast(before.planned?'訪問候補から外しました':'訪問候補に保存しました');}}catch(e){toast(e.message);}
 }
 function renderExplore(){
  const scope=$('#explore-scope').value,mode=$('#explore-status').value,order=$('#explore-sort').value,q=exploreNorm($('#explore-search').value.trim()).split(/\s+/).filter(Boolean);
  const pool=explorePool(scope),items=pool.filter(c=>exploreStatusMatch(c,mode)&&q.every(t=>exploreNorm([c.name,c.area,c.place,c.query,c.reading,c.yomi,c.kind,c.num,c.owners,...(Array.isArray(c.aliases)?c.aliases:[])].filter(x=>x!==undefined).join(' ')).includes(t))).map(c=>({c,d:exploreOrigin?(validExtra(c)?distance(exploreOrigin,c):Infinity):null}));
  items.sort((a,b)=>{if(order==='near'&&exploreOrigin)return a.d-b.d||exploreSortName(a.c,b.c);if(order==='area')return a.c.area.localeCompare(b.c.area,'ja')||exploreSortName(a.c,b.c);return castlePriority(a.c)-castlePriority(b.c)||(exploreExtra(a.c)?exploreSortName(a.c,b.c):a.c.id-b.c.id);});
  $('#explore-unvisited').setAttribute('aria-pressed',String(mode==='new'));
  $('#explore-picked').disabled=!(selected||extraSelected);
  $('#explore-count').textContent=items.length+'城 / 対象 '+pool.length+'城 ・ 未訪問 '+items.filter(x=>!exploreVisited(x.c)).length+'城'+(items.length>exploreLimit?'（先頭 '+exploreLimit+'城を表示）':'');
  const list=$('#list-items');list.replaceChildren();
  if(!items.length){list.append(el('p','条件に合う城がありません。検索語や対象を変更してください。','empty'));}
  const frag=document.createDocumentFragment();
  for(const {c,d} of items.slice(0,exploreLimit)){
   const extra=exploreExtra(c),record=extra?{}:(records[c.id]||{}),row=el('article',undefined,'explore-row'),main=action('',()=>exploreOpenCastle(c,true),'explore-main');
   const mark=extra?el('span','🏯','extra-castle-symbol'):el('i',undefined,'mark');if(!extra)mark.style.background=pinColor(c);mark.setAttribute('aria-hidden','true');
   const content=el('div',undefined,'explore-main-copy');content.append(el('b',c.name),el('small',[c.area,extra?(validExtra(c)?'追加城郭':'追加城郭・位置未確認'):c.group===3?'欧州100名城':groups[c.group]+' No.'+c.num].join(' ・ ')));
   const state=[exploreVisited(c)?'訪問済み ✓':'未訪問',record.planned?'訪問候補':'',record.favorite?'お気に入り':'',record['g御']?'御城印 ✓':'',record.stamp?'スタンプ ✓':''].filter(Boolean).join(' ・ ');
   content.append(el('small',state,'explore-record'));const beginner=window.CASTLE_GUIDE.beginner(c);content.append(el('small',beginner.label,'beginner-list-label'));if(Number.isFinite(d))content.append(el('small','直線 約 '+(d<1?Math.round(d*1000)+' m':d.toFixed(d<10?1:0)+' km'),'explore-distance'));
   main.append(mark,content,el('span','›','explore-arrow'));main.setAttribute('aria-label',c.name+'の詳細を開く');
   const side=el('div',undefined,'explore-side');if(validExtra(c))side.append(action('地図',()=>exploreOpenCastle(c,false)));
   if(!extra){const p=action(record.planned?'候補 ✓':'候補 ＋',()=>exploreToggleCandidate(c));p.dataset.explorePlan=String(c.id);p.setAttribute('aria-pressed',String(!!record.planned));p.setAttribute('aria-label',c.name+(record.planned?'を訪問候補から外す':'を訪問候補に追加'));side.append(p);}
   row.append(main,side);frag.append(row);
  }
  list.append(frag);$('#explore-more').hidden=items.length<=exploreLimit;
 }
 function exploreGPS(){
  if(!window.isSecureContext||!navigator.geolocation){$('#explore-origin').textContent='位置情報を利用できません。地図で選んだ城からも距離順にできます。';return;}
  const token=++exploreGeneration;$('#explore-gps').disabled=true;$('#explore-origin').textContent='現在地を取得中…';
  const success=p=>{if(token!==exploreGeneration||!$('#list').open)return;$('#explore-gps').disabled=false;const {latitude:lat,longitude:lon,accuracy}=p.coords;if(![lat,lon,accuracy].every(Number.isFinite)||Math.abs(lat)>90||Math.abs(lon)>180||accuracy<0){$('#explore-origin').textContent='有効な測位結果が得られません。';return;}const r=geoRegion({lat,lon});if(r)$('#explore-scope').value=r;exploreSetOrigin({lat,lon},'現在地（測位精度 半径約 '+(accuracy>=1000?(accuracy/1000).toFixed(1)+' km':Math.max(1,Math.round(accuracy))+' m')+'）');};
  const fail=()=>{if(token!==exploreGeneration||!$('#list').open)return;$('#explore-gps').disabled=false;$('#explore-origin').textContent='現在地を取得できません。位置情報の許可を確認するか、選択中の城を出発地点にしてください。';};
  try{navigator.geolocation.getCurrentPosition(success,fail,{enableHighAccuracy:false,timeout:12000,maximumAge:15000});}catch{fail();}
 }
 function openExplore(useGeo=false){renderRecent();
  dismissMapSearch(false);setMapTools(false);exploreResetOrigin();exploreLimit=40;$('#explore-search').value='';$('#explore-scope').value='map';$('#explore-status').value='all';$('#explore-sort').value='number';$('#list-title').textContent='城を探す';
  const dlg=$('#list');if(!dlg.open){if(dlg.dataset.primaryScreen)dlg.show();else dlg.showModal();}
  if(useGeo&&geoFix){const r=geoRegion(geoFix);if(r)$('#explore-scope').value=r;$('#explore-status').value='new';exploreSetOrigin(geoFix,'現在地（参考測位）');}
  else renderExplore();dlg.scrollTop=0;
 }
 $('#list-open').onclick=()=>openExplore();
 $('#current-location-explore').onclick=()=>openExplore(true);
 $('#explore-search').oninput=()=>{exploreLimit=40;renderExplore();};
 for(const id of ['explore-scope','explore-status','explore-sort'])$('#'+id).onchange=()=>{exploreLimit=40;renderExplore();};
 $('#explore-unvisited').onclick=()=>{const n=$('#explore-status');n.value=n.value==='new'?'all':'new';exploreLimit=40;renderExplore();};
 $('#explore-gps').onclick=exploreGPS;
 $('#explore-picked').onclick=()=>{const c=selected||extraSelected;if(c){exploreGeneration++;$('#explore-gps').disabled=false;$('#explore-scope').value=c.group===3?'eu':'jp';exploreSetOrigin(c,c.name);}};
 $('#explore-reset').onclick=()=>openExplore();
 $('#explore-more').onclick=()=>{exploreLimit+=40;renderExplore();};
 $('#list').addEventListener('close',()=>{if(!$('#list').open)exploreResetOrigin();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&$('#list').open){exploreResetOrigin('画面を離れたため距離順の地点を解除しました。');renderExplore();}});

$('#settings').onclick=()=>{$('#viewer-url').value=viewer;$('#options').showModal();$('#options').scrollTop=0;checkOffline();refreshV5Settings()};for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>document.getElementById(b.dataset.close).close();$('#only-unvisited').onchange=e=>{unvisited=e.target.checked;sync()};
$('#save-viewer').onclick=()=>{try{const v=validateViewer($('#viewer-url').value.trim());if(!confirm('自分が管理するビューアですか？城番号のみを渡します。'))return;localStorage.setItem(VIEW,v);viewer=v;applyPrefs();toast('登録しました')}catch(e){toast(e.message)}};$('#clear-viewer').onclick=()=>{try{localStorage.removeItem(VIEW);viewer='';$('#viewer-url').value='';applyPrefs();toast('解除しました')}catch{toast('解除できませんでした')}};
$('#apple-open').onclick=()=>{if(!viewer){$('#settings').click();toast('Apple地図ビューアの設定が必要です。');return}const u=new URL(viewer);u.hash=new URLSearchParams({region,groups:region==='jp'?[...enabled].sort().join(','):'3',castle:selected?.id??''}).toString();window.open(u.href,'_blank','noopener,noreferrer')};
$('#backup').onclick=()=>{if(recordsBlocked){toast('記録を読み込めないため書き出しできません。端末内控えを確認してください。');return;}exportRecords(records,'castle-map-records.json');};
$('#snapshot-download').onclick=()=>{try{const raw=localStorage.getItem(SNAP);if(!raw)return;exportRecords(sanitize(JSON.parse(raw)),'castle-map-before-v42.json');}catch{toast('控えを読み込めません。')}};
$('#restore').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>3000000)throw Error('ファイルが大きすぎます');const p=JSON.parse(await f.text());if(p.format!=='shiro-archive'||![1,2].includes(p.version))throw Error('バックアップ形式が不正です');const n=sanitize(p.records);if(confirm(`現在の訪問記録を置き換えますか？（${Object.keys(n).length}件）`)&&save(n,true)){sync();toast('復元しました')}}catch(e){toast('復元できません：'+e.message)}};
for(const [t,u] of [['日本100名城・公式一覧','https://jokaku.jp/business/great-castles/'],['続日本100名城・公式一覧','https://jokaku.jp/business/great-castles-sequel/'],['ヨーロッパ100名城・公式案内','https://jokaku.jp/business/europe/'],['参考：200名城マップ','https://castles-in-japan.com/２００名城マップ/'],['GSHHG・日本地図の海岸線データ（LGPL）','https://www.soest.hawaii.edu/wessel/gshhg/'],['NOAA・海岸線データの説明','https://www.ngdc.noaa.gov/mgg/shorelines/shorelines.html'],['basemap-data・データ配布元','https://pypi.org/project/basemap-data/'],['Natural Earth・欧州地図利用条件','https://www.naturalearthdata.com/about/terms-of-use/']]){const a=el('a',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';$('#sources').append(a)}
for(const [label,url] of [["\u5730\u7403\u5730\u56f3\u65e5\u672c\uff08\u56fd\u571f\u5730\u7406\u9662\uff09", "https://www.gsi.go.jp/kankyochiri/gm_jpn.html"], ["dataofjapan/land", "https://github.com/dataofjapan/land"], ["Natural Earth\uff1a\u5883\u754c\u30dd\u30ea\u30b7\u30fc", "https://www.naturalearthdata.com/about/disputed-boundaries-policy/"], ["\u5916\u52d9\u7701\uff1a\u5317\u65b9\u9818\u571f", "https://www.mofa.go.jp/mofaj/area/hoppo/mondai_qa.html"], ["\u5916\u52d9\u7701\uff1a\u30a6\u30af\u30e9\u30a4\u30ca\u306e\u9818\u571f\u4e00\u4f53\u6027", "https://www.mofa.go.jp/mofaj/erp/c_see/ua/page4_005698.html"]]){const x=el('a',label);x.href=url;x.target='_blank';x.rel='noopener noreferrer';$('#sources').append(x)}
// Optional local features. No external API or location access.
const boolFields={visited:'rec-visited',stamp:'rec-stamp','g御':'rec-gojoin',favorite:'rec-favorite',planned:'rec-plan',facility:'rec-facility'};
function link(label,url){const a=el('a',label);try{const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password)return null;a.href=u.href;}catch{return null}a.target='_blank';a.rel='noopener noreferrer';return a;}
function addLink(parent,label,url){const a=link(label,url);if(a)parent.append(a);}
function appendEntries(parent,entries,isFacility){parent.replaceChildren();if(!entries?.length){parent.append(el('p','個別の資料は未収録です。下の検索・確認先をご利用ください。','detail-note'));return;}for(const x of entries){const b=el('div',undefined,'extra-entry');b.append(el('b',x.name),el('p',x.description),el('small',x.detail));addLink(b,'公式資料・案内を開く ↗',x.url);if(isFacility)addLink(b,'Appleマップで場所を確認 ↗',maps('search',{query:x.name+' '+x.detail}));parent.append(b);}}
function distance(a,b){const rad=Math.PI/180,dlat=(b.lat-a.lat)*rad,dlon=(b.lon-a.lon)*rad;const h=Math.sin(dlat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dlon/2)**2;return 6371*2*Math.asin(Math.min(1,Math.sqrt(h)));}
function renderExtras(c){const record=records[c.id]||{};for(const [k,id] of Object.entries(boolFields))$('#'+id).checked=record[k]===true;$('#gojoin-label').hidden=c.group===3;$('#rec-date').value=record.date||'';$('#rec-planDate').value=record.planDate||'';$('#rec-note').value=record.note||'';$('#record-status').textContent='変更したら保存してください。';for(const [id,k] of [['record-panel','record'],['nearby-panel','nearby'],['facility-panel','facilities'],['materials-panel','materials'],['prep-panel','prep']])$('#'+id).hidden=!prefs[k];const ex=window.CASTLE_EXTRAS[c.id]||{};appendEntries($('#facility-items'),ex.facilities,true);appendEntries($('#materials-items'),ex.materials,false);$('#museum-search').href=maps('search',{query:(c.group===3?'history museum near ':'歴史資料館 博物館 ')+c.query});const near=$('#nearby-items');near.replaceChildren();for(const item of C.filter(x=>x.id!==c.id&&(x.group===3)===(c.group===3)).map(x=>({c:x,d:distance(c,x)})).sort((a,b)=>a.d-b.d).slice(0,8)){const b=el('button',undefined,'result');b.append(el('b',item.c.name),el('span','約 '+(item.d<1?'<1':Math.round(item.d))+' km','num'));b.onclick=()=>{$('#detail').close();choose(item.c,true);fillDetails(item.c,groups[item.c.group])};near.append(b);}const res=$('#research-links');res.replaceChildren();if(c.group!==3){addLink(res,'全国遺跡報告総覧（城名で検索）','https://sitereports.nabunken.go.jp/ja');addLink(res,'文化遺産オンライン','https://bunka.nii.ac.jp/');addLink(res,'国立公文書館デジタルアーカイブ','https://www.digital.archives.go.jp/');}else addLink(res,'Europeana（欧州の文化遺産資料）','https://www.europeana.eu/');const prep=$('#prep-links');prep.replaceChildren();addLink(prep,'選定一覧・公式確認先',c.source);if(c.addressSource)addLink(prep,'所在地・公式案内',c.addressSource);if(c.group!==3)addLink(prep,'環境省・クマ出没情報（都道府県別）','https://www.env.go.jp/nature/choju/effort/effort12/kuma-info-citizen.html');}
function refreshFilterOptions(){for(const [id,key] of [['area-filter','area'],['kind-filter','kind']]){const n=$('#'+id),vals=[...new Set(C.filter(inRegion).map(c=>c[key]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ja'));if(!vals.includes(filters[key]))filters[key]='';n.replaceChildren(new Option('すべて',''),...vals.map(x=>new Option(x,x)));n.value=filters[key];}}
function resetFilters(run=true){unvisited=false;filters={favorite:false,plan:false,noStamp:false,noGojoin:false,area:'',kind:'',access:''};for(const id of ['only-unvisited','only-favorite','only-plan','only-no-stamp','only-no-g御'])$('#'+id).checked=false;refreshFilterOptions();$('#access-filter').value='';if(run)sync();}
function updateFilterSummary(){const labels=[unvisited?'未訪問':'',filters.favorite?'お気に入り':'',filters.plan?'候補':'',filters.noStamp?'スタンプ未取得':'',filters.noGojoin?'御城印未取得':'',filters.area,filters.kind,filters.access?ACCESS_LABELS[+filters.access]:''].filter(Boolean);$('#filter-summary').hidden=!labels.length;$('#filter-summary').textContent=labels.join('・');}
function applyPrefs(){visualApply();$('#app').classList.toggle('compact-full',prefs.hideFiltersFull);for(const [cls,key] of [['hide-search-full','hideSearchFull'],['strong-borders','strongBorders'],['contrast-map','contrastMap']])$('#app').classList.toggle(cls,prefs[key]);for(const [k,v] of Object.entries(prefs))$('#pref-'+k).checked=v;renderPrefPanels();$('#journal-open').hidden=!prefs.journal;$('#apple-open').hidden=!viewer;applyMapOptions();try{localStorage.setItem(PREF,JSON.stringify(prefs))}catch{}schedule();}
function renderJournal(){updateMedals(true);const cards=$('#progress-cards');cards.replaceChildren();renderStats();renderTrips();for(const g of [1,2,3]){const all=C.filter(c=>c.group===g),n=all.filter(visited).length,st=all.filter(c=>records[c.id]?.stamp).length,go=all.filter(c=>records[c.id]?.['g御']).length;const box=el('div',undefined,'progress-card');box.append(el('b',groups[g]),el('strong',n+' / '+all.length+'城'));const bar=el('progress');bar.max=all.length;bar.value=n;box.append(bar,el('small','訪問 '+Math.round(n/all.length*100)+'% ・スタンプ '+st+(g===3?'':' ・御城印 '+go)));cards.append(box);}const regionKey=$('#progress-region').value,cs=C.filter(c=>(c.group===3)===(regionKey==='eu')),areas=$('#area-progress');areas.replaceChildren();for(const area of [...new Set(cs.map(c=>c.area))].sort((a,b)=>a.localeCompare(b,'ja'))){const list=cs.filter(c=>c.area===area),n=list.filter(visited).length;const b=el('button',undefined,'result');b.append(el('b',area),el('span',n+' / '+list.length,'num'));b.onclick=()=>{$('#journal').close();changeRegion(regionKey);resetFilters(false);filters.area=area;refreshFilterOptions();sync();$('#list-open').click()};areas.append(b);}const mode=$('#journal-mode').value,items=$('#journal-items');items.replaceChildren();let list=C.filter(c=>mode==='notes'?!!records[c.id]?.note:records[c.id]?.[mode]===true);if(mode==='planned')list.sort((a,b)=>(records[a.id].planDate||'9999').localeCompare(records[b.id].planDate||'9999'));if(mode==='visited')list.sort((a,b)=>(records[b.id].date||'').localeCompare(records[a.id].date||''));for(const c of list){const b=result(c);const d=records[c.id];if(d.planDate&&mode==='planned'||d.date&&mode==='visited')b.append(el('small',mode==='planned'?d.planDate:d.date));b.onclick=()=>{$('#journal').close();choose(c,true);fillDetails(c,groups[c.group])};items.append(b);}if(!list.length)items.append(el('p','まだ記録がありません。城の詳細から登録できます。','empty'));}
function downloadCsv(){const rows=[['区分','番号','城名','地域','訪問済','訪問日','スタンプ','御城印','お気に入り','訪問候補','予定日','資料館見学','メモ']];for(const c of C){const d=records[c.id];if(!d)continue;rows.push([groups[c.group],String(c.num),c.name,c.area,d.visited?'済':'',d.date||'',d.stamp?'済':'',d['g御']?'済':'',d.favorite?'○':'',d.planned?'○':'',d.planDate||'',d.facility?'済':'',d.note||'']);}const csv=rows.map(r=>r.map(v=>'"'+(/^[\s]*[=+@-]/.test(v)?"'"+v:v).replaceAll('"','""')+'"').join(',')).join('\r\n');const b=new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(b),a=el('a');a.href=u;a.download='castle-records.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);}
function initExtras(){for(const [k,label] of Object.entries(FEATURES)){const l=el('label',undefined,'check'),input=el('input');input.type='checkbox';input.id='pref-'+k;input.checked=prefs[k];input.onchange=()=>{prefs[k]=input.checked;applyPrefs()};l.append(input,document.createTextNode(' '+label));$('#feature-options').append(l);}applyPrefs();refreshFilterOptions();$('#filter-toggle').onclick=()=>{$('#settings').click();$('#filter-panel').scrollIntoView({block:'start'});};$('#filters-reset').onclick=()=>resetFilters();for(const [id,k] of [['only-favorite','favorite'],['only-plan','plan'],['only-no-stamp','noStamp'],['only-no-g御','noGojoin']])$('#'+id).onchange=e=>{filters[k]=e.target.checked;sync()};for(const [id,k] of [['area-filter','area'],['kind-filter','kind']])$('#'+id).onchange=e=>{filters[k]=e.target.value;sync()};$('#record-save').onclick=()=>{if(!byId.has(detailId))return;const next=Object.assign(Object.create(null),records),rec={};for(const [k,id] of Object.entries(boolFields))rec[k]=$('#'+id).checked;rec.date=$('#rec-date').value;rec.planDate=$('#rec-planDate').value;rec.note=$('#rec-note').value;try{next[detailId]=rec;const clean=sanitize(next),prior=records[detailId]||{},c=byId.get(detailId);if(save(clean)){window.CASTLE_BGM?.effect(rec.visited&&!prior.visited?'visit':'confirm');$('#record-status').textContent='この端末に保存しました。';sync();toast('記録を保存しました。');const kind=rec['g御']&&!prior['g御']?'御城印':rec.stamp&&!prior.stamp?'押印済':rec.visited&&!prior.visited?'訪問済':'';if(kind)visualStamp(c.name,kind);}}catch(e){$('#record-status').textContent=e.message;}};initMedals();$('#journal-open').onclick=()=>{renderJournal();const page=$('#journal');if(!page.open){if(page.dataset.primaryScreen)page.show();else page.showModal();}};$('#journal-mode').onchange=renderJournal;$('#progress-region').onchange=renderJournal;$('#journal-backup').onclick=()=>$('#backup').click();$('#journal-export').onclick=downloadCsv;$('#offline-open').onclick=()=>{$('#settings').click();$('#offline-panel').scrollIntoView({block:'start'});};$('#offline-check').onclick=checkOffline;$('#persist-storage').onclick=async()=>{try{if(!navigator.storage?.persist){toast('この環境では保持リクエストに非対応です。');return;}const kept=await navigator.storage.persist();toast(kept?'保持が許可されました（永久保証ではありません）':'保持は許可されませんでした。バックアップしてください。');await checkOffline();}catch{toast('保持状態を確認できませんでした。')}};}
const OFFLINE_ASSETS=["./","./index.html","./style.css","./app.js","./data.js","./coast.js","./borders.js","./extras.js","./manifest.webmanifest","./icon-192.png","./icon-512.png","./update.html","./update.js","./update.css","./prefectures.js","./research.js","./research-sync.js","./calendar.js","./daily.css","./daily-data.js","./daily.js","./premium.css","./premium-data.js","./castle-directory-data.js","./premium.js","./online-map.js","./accuracy-data.js","./accuracy.js","./accuracy.css","./museum-data.js","./historic-spots.js","./museums.js","./museums.css","./startup-update.js","./guide-data.js","./visit-guide.js","./guide.js","./people.js","./guide.css","./wiki-live.js","./wiki-live.css","./source-refresh.js","./castle-game.js","./castle-game.css","./offline-detail.js","./shared-map.js","./terrain-overview.js","./terrain.js","./map-shoreline-z6.js","./map-shoreline-z8.js","./map-shoreline-z9.js","./map-ferry-overview.js","./map-cartography.js","./local-scorebook.js","./castle-medals.js","./trophy-collection.js","./trophy-collection.css","./castle-bgm.js","./power-regions.js","./power-province-geometry.json","./power-sengoku-model.json","./POWER-DATA-SOURCES.md","./POWER-MODEL-LICENSE.txt","./version.json"];
const CACHE_NAME=(()=>{try{return 'shiro-archive:'+new URL('./',location.href).href+':v'+VERSION}catch{return ''}})();
async function cleanupReceipt(version=VERSION){
 try{const base=new URL('./',location.href),name='shiro-archive:'+base.href+':update-policy-v1';if(!await caches.has(name))return '';const cache=await caches.open(name),r=await cache.match(new URL('__castle_cleanup_receipt__',base).href),x=r?await r.json():null;if(x?.version!==version)return '';if(!x.verified)return '旧版の整理は保留（新版の再検証が必要）。';if(x.failed)return '旧版の整理を一部実行できませんでした。';return '不要データ整理済み：旧版 '+x.oldVersions+'世代・余分なファイル '+x.obsoleteFiles+'件を削除。';}catch{return '';}
}
async function checkOffline(){const status=$('#offline-status');if(location.protocol==='file:'){status.textContent='単体HTML保存版です。ホーム画面への追加にはHTTPS版が必要です。';return;}if(!isSecureContext||!('serviceWorker'in navigator)||!('caches'in window)){status.textContent='オフライン保存非対応。HTTPS版を開いてください。';return;}try{const exists=await caches.has(CACHE_NAME);if(!exists){status.textContent='まだ保存されていません。オンラインで開き直してください。';return;}const cache=await caches.open(CACHE_NAME),checks=await Promise.all(OFFLINE_ASSETS.map(x=>cache.match(new URL(x,location.href).href)));const n=checks.filter(Boolean).length,controlled=!!navigator.serviceWorker.controller;const cleanup=await cleanupReceipt();$('#offline-cleanup-status').textContent=cleanup||'正常なアップデート後に旧版を自動整理します。';let kept=false;try{kept=await navigator.storage?.persisted?.()||false}catch{}status.textContent=n===checks.length&&controlled?'オフライン保存済み（全'+n+'ファイル）。機内モードで再起動して確認してください。'+(kept?' 保持リクエスト許可済み。':''):'保存準備中・'+n+' / '+checks.length+'ファイル。ホーム画面からオンラインで開き直してください。';}catch{status.textContent='保存状態を確認できません。';}}
async function initOffline(){if(!isSecureContext||!('serviceWorker'in navigator)||location.protocol==='file:'){checkOffline();return;}try{navigator.serviceWorker.addEventListener('controllerchange',checkOffline);const reg=await navigator.serviceWorker.getRegistration();if(!reg?.active)await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;await checkOffline();watchUpdates()}catch{toast('オフライン保存を開始できませんでした。');checkOffline();}}
// v5.0 local-only features. Existing v2 visit records remain authoritative.
const EXT_KEY='shiro.archive.extended.v5', MAP_KEY='shiro.archive.map.v5', CAM_KEY='shiro.archive.camera.v5', V5_SNAP='shiro.archive.preupdate.v5', V5_FLAG=V5_SNAP+'.done';
const DEFAULT_MAP={pinSize:100,sensitivity:100,theme:'system',c1:'#2b6098',c2:'#b34e43',c3:'#78549a',visited:'#376c55',sea:'#dceaf0',land:'#f3f3eb',border:'#96a59b',custom:false,prefFillColor:'#5a9975',prefFillOpacity:25};
const fieldTypes={entrance:'登城口',stamp:'スタンプ',gojoin:'御城印',museum:'資料館',other:'その他'}, photoKinds={gojoin:'御城印',stamp:'スタンプ',visit:'訪問写真'};
const COSTS=['交通費','入城・資料館','御城印・記念品','宿泊','食事','その他'];
const GEAR=['スタンプ帳','御城印帳','飲料水','モバイルバッテリー','雨具','歩きやすい靴','熊鈴（必要な場所）'];
const officialFields={
 15:[['stamp','鑁阿寺 本堂寺務所','足利市観光協会の案内','https://www.ashikaga-kankou.jp/en/faq/detail/id%3D17']],
 17:[['stamp','金山城 南曲輪休憩所','山麓のガイダンス施設では押印できません。','https://www.city.ota.gunma.jp/page/4140.html'],['gojoin','史跡金山城跡ガイダンス施設','市の頒布案内。種類・在庫は要確認。','https://www.city.ota.gunma.jp/page/4141.html'],['museum','史跡金山城跡ガイダンス施設','太田市金山町40番30号','https://www.city.ota.gunma.jp/page/4167.html']],
 41:[['stamp','駿府城公園 東御門・巽櫓 券売窓口','静岡市の案内','https://call.city.shizuoka.jp/47801'],['stamp','駿府城公園 坤櫓 券売窓口','静岡市の案内','https://call.city.shizuoka.jp/47801'],['gojoin','駿府城公園 東御門・巽櫓','施設内売店。販売状況は要確認。','https://call.city.shizuoka.jp/47801']],
 51:[['stamp','安土山受付','入山料が必要。','https://www.city.omihachiman.lg.jp/soshiki/kanko_seisaku/osirase/29066.html'],['stamp','安土城天主信長の館','開館時は入館せずに押印可能。','https://www.city.omihachiman.lg.jp/soshiki/kanko_seisaku/osirase/29066.html'],['stamp','安土城郭資料館','入館料が必要。','https://www.city.omihachiman.lg.jp/soshiki/kanko_seisaku/osirase/29066.html'],['stamp','城なび館','入館料が必要。','https://www.city.omihachiman.lg.jp/soshiki/kanko_seisaku/osirase/29066.html']]
};
const omi='https://www.city.omihachiman.lg.jp/soshiki/kanko_seisaku/osirase/29066.html';
officialFields[51].push(['entrance','安土山受付','有料の入山受付。最新の開場は公式案内で確認。',omi]);
officialFields[52]=[['stamp','観音正寺','拝観料が必要。',omi],['stamp','桑實寺','拝観料が必要。',omi],['stamp','安土城郭資料館','入館料が必要。',omi],['stamp','石寺楽座会館','開館日が限られるため事前連絡を推奨。',omi]];
officialFields[157]=[['stamp','村雲御所瑞龍寺','ロープウェイ運休時の代替設置については公式案内を確認。',omi]];
officialFields[42]=[['stamp','掛川城御殿','入館料・開館状況は要確認。','https://www.city.kakegawa.shizuoka.jp/kanko/spot-list/spot-news/12278.html'],['gojoin','掛川城御殿','販売状況は要確認。','https://www.city.kakegawa.shizuoka.jp/kanko/spot-list/spot-news/11935.html']];
const verifiedHistory={
17:{era:'戦国時代',owners:'岩松氏・横瀬氏（由良氏）・北条氏',designation:'国指定史跡',remains:'石垣、堀切、土塁など。現在見られる一部は整備・再現。',years:[['1469','岩松家純による築城'],['戦国期','横瀬・由良氏を経て北条氏の支配下へ'],['1590','小田原攻めに伴い廃城'],['1934','国史跡指定']],source:'https://www.city.ota.gunma.jp/page/4378.html'},
41:{era:'戦国・江戸時代',owners:'徳川家康、中村一氏、徳川忠長など',designation:'',remains:'堀・石垣・発掘された天守台遺構。天守は現存しない。',years:[['1585','家康が築城を開始'],['1590','中村一氏が城主となる'],['1607','大御所家康による大規模な修築'],['1635','火災で天守などが焼失、以後天守は再建されず']],source:'https://www.city.shizuoka.lg.jp/s6725/s005255.html',additional:'https://www.city.shizuoka.lg.jp/s6725/s005253.html'},
42:{era:'戦国・江戸時代',owners:'山内一豊（大規模な修築を実施）',designation:'',remains:'現天守は1994年の木造復元。',years:[['戦国期','山内一豊が城郭を修築'],['1854','安政の大地震で天守倒壊'],['1994','木造天守を復元']],source:'https://www.city.kakegawa.shizuoka.jp/kanko/kakegawajovr/'}
};
window.CASTLE_VISIT_LEGACY={fields:officialFields,history:verifiedHistory};
const blankExt=()=>({visits:{},trips:[],places:{},photos:{},prefectures:[],museumVisits:{}});
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function requireV(ok){if(!ok)throw Error('データ形式または容量が不正です');}
const str=(s,max)=>{requireV(typeof s==='string'&&s.length<=max);return s;};
function validDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<'0001-01-01'||s>'9999-12-31')return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s;}
const localDay=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const safeKey=k=>/^[1-9]\d{0,2}$/.test(k)&&byId.has(+k);
function normalizeExt(x){requireV(obj(x)&&obj(x.visits)&&Array.isArray(x.trips)&&obj(x.places)&&obj(x.photos));const out=blankExt();if(x.prefectures!==undefined){requireV(Array.isArray(x.prefectures)&&x.prefectures.length<=47&&x.prefectures.every(n=>PREF_NAMES.includes(n)));out.prefectures=PREF_NAMES.filter(n=>x.prefectures.includes(n));}if(x.museumVisits!==undefined){requireV(obj(x.museumVisits)&&Object.keys(x.museumVisits).length<=1000);for(const [k,v]of Object.entries(x.museumVisits)){const sep=k.indexOf(':');requireV(sep>0&&safeKey(k.slice(0,sep))&&k.length<=220&&validDate(v));out.museumVisits[k]=v;}}let photos=0,totalVisits=0,totalPlaces=0,ids=new Set();requireV(x.trips.length<=100);for(const [k,a] of Object.entries(x.visits)){requireV(safeKey(k)&&Array.isArray(a)&&a.length<=200&&a.every(validDate));out.visits[k]=[...new Set(a)].sort();totalVisits+=out.visits[k].length;}requireV(totalVisits<=5000);for(const t of x.trips){requireV(obj(t)&&typeof t.id==='string'&&/^[a-zA-Z0-9-]{1,60}$/.test(t.id)&&!ids.has(t.id));ids.add(t.id);requireV(Array.isArray(t.stops)&&t.stops.length<=300&&t.stops.every(k=>Number.isInteger(k)&&byId.has(k)));requireV(t.date===''||validDate(t.date));requireV(Array.isArray(t.costs)&&t.costs.length===6&&t.costs.every(n=>Number.isInteger(n)&&n>=0&&n<=100000000));requireV(Array.isArray(t.gear)&&t.gear.length<=30&&t.gear.every(g=>obj(g)&&typeof g.name==='string'&&g.name.length<=50&&typeof g.done==='boolean'));out.trips.push({id:t.id,name:str(t.name,80),date:t.date,stops:[...new Set(t.stops)],costs:t.costs.slice(),gear:t.gear.map(g=>({name:g.name,done:g.done})),note:str(t.note,2000)});}for(const[k,a]of Object.entries(x.places)){requireV(safeKey(k)&&Array.isArray(a)&&a.length<=20);out.places[k]=a.map(p=>{requireV(obj(p)&&Object.hasOwn(fieldTypes,p.type));return{type:p.type,name:str(p.name,160)};});totalPlaces+=a.length;}requireV(totalPlaces<=1000);for(const[k,a]of Object.entries(x.photos)){requireV(safeKey(k)&&Array.isArray(a)&&a.length<=3);out.photos[k]=a.map(p=>{requireV(obj(p)&&Object.hasOwn(photoKinds,p.kind)&&typeof p.data==='string'&&p.data.length<=65000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(p.data));photos+=p.data.length;return{kind:p.kind,data:p.data};});}requireV(photos<=650000&&JSON.stringify(out).length<=1000000);return out;}
function normalizeMap(x){let o={...DEFAULT_MAP};if(!obj(x))return o;for(const k of ['pinSize','sensitivity'])if(Number.isFinite(x[k]))o[k]=Math.round(Math.min(k==='pinSize'?180:150,Math.max(60,x[k]))/10)*10;if(['system','light','dark'].includes(x.theme))o.theme=x.theme;for(const k of ['c1','c2','c3','visited','sea','land','border','prefFillColor'])if(typeof x[k]==='string'&&/^#[a-fA-F0-9]{6}$/.test(x[k]))o[k]=x[k];o.custom=x.custom===true;const legacy={"c1":"#2563c9","c2":"#c83c40","c3":"#7851a9","visited":"#718291","sea":"#e1edf3","land":"#f4f5eb","border":"#84948c","prefFillColor":"#438b60"};if(!o.custom&&Object.keys(legacy).every(k=>o[k]===legacy[k]))for(const k of Object.keys(legacy))o[k]=DEFAULT_MAP[k];if(Number.isFinite(x.prefFillOpacity))o.prefFillOpacity=Math.max(10,Math.min(90,Math.round(x.prefFillOpacity/5)*5));return o;}
let extended=blankExt(),extraBlocked=false,mapOpts={...DEFAULT_MAP},undoPoint=null,clusterHit=[],camera={},viewTimer=0,tripId='',calendarDay='',pendingUpdate=null,applyingUpdate=false;
try{const raw=localStorage.getItem(EXT_KEY);if(raw!==null)extended=normalizeExt(JSON.parse(raw));}catch{extraBlocked=true;}
try{mapOpts=normalizeMap(JSON.parse(localStorage.getItem(MAP_KEY)||'null'));}catch{}
try{const v=JSON.parse(localStorage.getItem(CAM_KEY)||'{}');if(obj(v))camera=v;}catch{}
const clone=x=>JSON.parse(JSON.stringify(x));
function localPut(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{toast('保存容量が不足しています。バックアップして不要な写真を整理してください。');return false;}}
function extraFresh(){try{const raw=localStorage.getItem(EXT_KEY),fresh=raw===null?blankExt():normalizeExt(JSON.parse(raw));if(JSON.stringify(fresh)===JSON.stringify(extended))return true;}catch{}toast('別の画面で追加記録が変わりました。アプリを開き直してください。');return false;}
function mutateExt(fn){if(extraBlocked||recordsBlocked){toast('追加記録を保護中です。完全復元で修復してください。');return false;}try{const n=clone(extended);fn(n);const clean=normalizeExt(n);if(JSON.stringify(clean)===JSON.stringify(extended))return true;if(!extraFresh())return false;if(!localPut(EXT_KEY,clean))return false;undoPoint={records,extra:extended};extended=clean;return true;}catch(e){toast(e.message);return false;}}
function applyMapOptions(){const dark=mapOpts.theme==='dark'||(mapOpts.theme==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark-theme',dark);document.documentElement.classList.toggle('custom-map',mapOpts.custom);for(const [k,v] of Object.entries({g1:mapOpts.c1,g2:mapOpts.c2,g3:mapOpts.c3,visited:mapOpts.visited,'custom-sea':mapOpts.sea,'custom-land':mapOpts.land,'custom-border':mapOpts.border}))document.documentElement.style.setProperty('--'+k,v);const meta=$('meta[name=theme-color]');if(meta)meta.content=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()||(dark?'#192822':'#f6f7f3');}
function mapSettingsUI(){for(const [id,k] of [['pin-size','pinSize'],['sensitivity','sensitivity'],['theme-mode','theme'],['color-1','c1'],['color-2','c2'],['color-3','c3'],['color-visited','visited'],['color-sea','sea'],['color-land','land'],['color-border','border']])$('#'+id).value=mapOpts[k];$('#size-value').textContent=mapOpts.pinSize+'%';$('#sensitivity-value').textContent=mapOpts.sensitivity+'%';$('#custom-map-colors').checked=mapOpts.custom;$('#pref-fill-color').value=mapOpts.prefFillColor;$('#pref-fill-opacity').value=mapOpts.prefFillOpacity;$('#pref-fill-opacity-value').textContent=mapOpts.prefFillOpacity+'%';}
function updateMapOpts(change){mapOpts=normalizeMap({...mapOpts,...change});localPut(MAP_KEY,mapOpts);mapSettingsUI();applyMapOptions();schedule();}
function goodView(v){return obj(v)&&Array.isArray(v.center)&&v.center.length===2&&v.center.every(Number.isFinite)&&Math.abs(v.center[0])<=360&&Math.abs(v.center[1])<=180&&Number.isFinite(v.zoom)&&v.zoom>=.00001&&v.zoom<=20000000;}
function rememberView(){if(geoCameraPrivate||!prefs.rememberMap||!Number.isFinite(scale/base)||W<2||H<2)return;const v={center:center.slice(),zoom:scale/base};if(!goodView(v))return;camera[region]=v;camera.region=region;try{localStorage.setItem(CAM_KEY,JSON.stringify(camera));}catch{}}
function queueViewSave(){if(geoCameraPrivate||!prefs.rememberMap)return;clearTimeout(viewTimer);viewTimer=setTimeout(rememberView,350);}
function restoreView(){if(prefs.rememberMap&&goodView(camera[region])){center=camera[region].center.slice();scale=clampScale(base*camera[region].zoom);schedule();}}
function restoreInitialView(){if(!prefs.rememberMap)return;if(['jp','eu'].includes(camera.region)&&camera.region!==region){const v=clone(camera);changeRegion(v.region);camera=v;restoreView();}else restoreView();}
function clusterPins(cs){if(!prefs.cluster||scale/base>=5)return cs;const bins=new Map(),singles=[];for(const c of cs){if(c.id===selected?.id){singles.push(c);continue;}const [x,y]=xy(c.lon,c.lat);if(x< -40||x>W+40||y< -40||y>H+40)continue;const key=c.group+':'+Math.floor(x/22)+','+Math.floor(y/22);if(!bins.has(key))bins.set(key,[]);bins.get(key).push({c,x,y});}for(const a of bins.values()){if(a.length===1){singles.push(a[0].c);continue;}clusterHit.push({x:a.reduce((n,o)=>n+o.x,0)/a.length,y:a.reduce((n,o)=>n+o.y,0)/a.length,r:Math.min(12,7+Math.log2(a.length)),items:a.map(o=>o.c),group:a[0].c.group});}return singles;}
function expandCluster(g){showMapChoices(g.items.map(c=>({kind:'castle',c,d:Math.hypot(xy(c.lon,c.lat)[0]-g.x,xy(c.lon,c.lat)[1]-g.y)})).sort((a,b)=>a.d-b.d),[g.x,g.y]);}
function drawClusters(){for(const g of clusterHit){const a=make('g',{class:'cluster-pin',transform:`translate(${g.x} ${g.y})`,role:'button',tabindex:0,'aria-label':groups[g.group]+' '+g.items.length+'城の候補を表示','data-map-priority':castlePriority(g.items[0]),'data-map-selected':'false'});a.append(make('circle',{r:g.r+5,fill:'transparent'}),make('circle',{r:g.r,fill:mapOpts['c'+g.group],stroke:'white','stroke-width':2}),make('circle',{r:g.r-3,fill:'none',stroke:'white','stroke-width':1.2}));a.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();expandCluster(g);}});a.addEventListener('click',e=>{if(e.detail===0)expandCluster(g);});pins.append(a);}}
function action(text,fn,cls){const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;}
function visitDates(id){return [...new Set([...(extended.visits[id]||[]),...(validDate(records[id]?.date)&&records[id]?.visited?[records[id].date]:[])])].sort();}
function renderV5Detail(c){for(const [id,key]of [['visit-history-panel','visitHistory'],['field-panel','fieldInfo'],['photo-panel','photos'],['history-more-panel','historyMore']])$('#'+id).hidden=!prefs[key];$('#visit-history-date').value=localDay();const hist=$('#visit-history-items');hist.replaceChildren();for(const d of visitDates(c.id).reverse()){const row=el('div',undefined,'mini-row');row.append(el('span',d));if(extended.visits[c.id]?.includes(d))row.append(action('削除',()=>{if(!confirm(d+' の履歴を削除しますか？'))return;if(mutateExt(n=>n.visits[c.id]=n.visits[c.id].filter(x=>x!==d)))renderV5Detail(c);}));else row.append(el('small','元の訪問日'));hist.append(row);}if(!hist.childNodes.length)hist.append(el('p','日付の記録がありません。','detail-note'));
 const official=$('#field-items');official.replaceChildren();for(const [type,name,note,url]of officialFields[c.id]||[]){const a=el('div',undefined,'extra-entry');a.append(el('small',fieldTypes[type]+'・公式案内（2026-12-03確認）'),el('b',name),el('p',note));addLink(a,'公式案内 ↗',url);addLink(a,'現在地から公共交通で行く ↗',maps('directions',{destination:name+' '+c.area,mode:'transit'}));addLink(a,'徒歩で行く ↗',maps('directions',{destination:name+' '+c.area,mode:'walking'}));official.append(a);}if(!official.childNodes.length)official.append(el('p','この城の設置場所・登城口は個別確認が未完了です。','detail-note'));if(c.group!==3)addLink(official,'日本城郭協会公式トップ（スタンプラリーの最新情報） ↗','https://jokaku.jp/');
 const personal=$('#field-personal');personal.replaceChildren();for(const [i,p]of (extended.places[c.id]||[]).entries()){const box=el('div',undefined,'extra-entry');box.append(el('small','自分の登録・'+fieldTypes[p.type]),el('b',p.name));addLink(box,'Appleマップで検索 ↗',maps('search',{query:p.name+' '+c.area}));addLink(box,'公共交通で行く ↗',maps('directions',{destination:p.name+' '+c.area,mode:'transit'}));addLink(box,'徒歩で行く ↗',maps('directions',{destination:p.name+' '+c.area,mode:'walking'}));box.append(action('削除',()=>{if(confirm('自分の登録場所を削除しますか？')&&mutateExt(n=>n.places[c.id].splice(i,1)))renderV5Detail(c);}));personal.append(box);}$('#field-name').value='';
 const photo=$('#photo-items');photo.replaceChildren();for(const [i,p]of(extended.photos[c.id]||[]).entries()){const box=el('div',undefined,'photo-card'),im=el('img');im.src=p.data;im.alt=photoKinds[p.kind];box.append(im,el('small',photoKinds[p.kind]),action('削除',()=>{if(confirm('縮小写真を削除しますか？')&&mutateExt(n=>n.photos[c.id].splice(i,1)))renderV5Detail(c);}));photo.append(box);}$('#photo-status').textContent='1城3枚まで／全体約650KBまで。縮小画像のみ。';
 const vh=verifiedHistory[c.id];$('#history-more-text').textContent=vh?'自治体の公式案内を基にした年表・遺構（2026-12-03確認）。':'年表・遺構・文化財指定の個別確認は未完了です。上の歴史概要と公式資料を参照してください。';const links=$('#history-more-links');links.replaceChildren();if(vh){const b=el('div',undefined,'extra-entry');b.append(el('b',vh.era),el('p','主な関係者：'+vh.owners));if(vh.designation)b.append(el('p','指定：'+vh.designation));b.append(el('p',vh.remains));for(const [year,event] of vh.years){const row=el('div',undefined,'mini-row');row.append(el('small',year),el('span',event));b.append(row);}addLink(b,'公式歴史資料 ↗',vh.source);if(vh.additional)addLink(b,'発掘調査の公式資料 ↗',vh.additional);links.append(b);}addLink(links,'選定一覧・文化財や天守の区分を確認 ↗',c.source);if(c.group!==3){addLink(links,'文化遺産オンライン・詳細検索 ↗','https://online.bunka.go.jp/heritages/detail_search');addLink(links,'全国遺跡報告総覧・発掘資料 ↗','https://sitereports.nabunken.go.jp/ja');}else addLink(links,'Europeana・歴史資料 ↗','https://www.europeana.eu/');
}
function allDated(){const a=[];for(const c of C)for(const date of visitDates(c.id))a.push({c,date});return a.sort((a,b)=>b.date.localeCompare(a.date)||a.c.id-b.c.id);}
function showDetailFromJournal(c,day){$('#journal').close();choose(c,true);fillDetails(c,groups[c.group]);if(day){showVisitDate(c,day);window.CASTLE_GUIDE.selectTab('traffic');}}
function renderStats(){const panel=$('#stats-panel');panel.hidden=!prefs.extraStats;$('[data-jump=stats-panel]').hidden=!prefs.extraStats;if(!prefs.extraStats)return;const dated=allDated(),now=localDay(),y=now.slice(0,4),month=$('#calendar-month');if(!month.value)month.value=now.slice(0,7);const visits=C.filter(visited),area=visitedPrefectures();const stats=$('#v5-stats');stats.replaceChildren();for(const [label,value]of [['訪問済み',visits.length+' / 300城'],['訪問都道府県',area.size+' / 47'],['今年の日付付き訪問',dated.filter(x=>x.date.startsWith(y)).length+'回'],['再訪問（日付記録）',C.reduce((n,c)=>n+Math.max(0,visitDates(c.id).length-1),0)+'回'],['御城印取得済みの城',C.filter(c=>records[c.id]?.['g御']).length+'城'],['スタンプ取得済みの城',C.filter(c=>records[c.id]?.stamp).length+'城']]){const box=el('div',undefined,'stat-cell');box.append(el('small',label),el('strong',value));stats.append(box);}const ym=month.value;if(!/^\d{4}-\d{2}$/.test(ym))return;const [yy,mm]=ym.split('-').map(Number);if(yy<1||yy>9999||mm<1||mm>12)return;const first=new Date(0);first.setFullYear(yy,mm-1,1);first.setHours(12,0,0,0);const end=new Date(first);end.setMonth(end.getMonth()+1,0);const grid=$('#calendar-grid');grid.replaceChildren();for(const wd of ['日','月','火','水','木','金','土'])grid.append(el('small',wd));for(let i=0;i<first.getDay();i++)grid.append(el('span'));const monthly=dated.filter(x=>x.date.startsWith(ym)),planned=C.filter(c=>validDate(records[c.id]?.planDate)&&records[c.id].planDate.startsWith(ym)).map(c=>({c,date:records[c.id].planDate})).sort((a,b)=>a.date.localeCompare(b.date));for(let day=1;day<=end.getDate();day++){const date=ym+'-'+String(day).padStart(2,'0'),n=monthly.filter(x=>x.date===date).length,b=action(String(day),()=>{calendarDay=calendarDay===date?'':date;renderStats();},n?'calendar-hit':'');const p=planned.filter(x=>x.date===date).length,h=window.CASTLE_CALENDAR.holiday(date,true);if(p)b.classList.add('calendar-plan');if(h)b.classList.add('calendar-holiday');b.setAttribute('aria-label',date+' 訪問 '+n+'件・予定 '+p+'件'+(h?'・'+h:''));b.title=h||'';b.setAttribute('aria-pressed',String(calendarDay===date));grid.append(b);}const items=$('#calendar-items');items.replaceChildren();for(const x of monthly.filter(x=>!calendarDay||!calendarDay.startsWith(ym)||x.date===calendarDay)){items.append(action(x.date+' '+x.c.name,()=>showDetailFromJournal(x.c),'result'));}for(const x of planned.filter(x=>!calendarDay||!calendarDay.startsWith(ym)||x.date===calendarDay))items.append(action(x.date+' 予定：'+x.c.name+'（営業・休館を照合）',()=>showDetailFromJournal(x.c,x.date),'result'));if(!items.childNodes.length)items.append(el('p','日付付き訪問記録・予定がありません。','detail-note'));const ys=$('#year-stats');ys.replaceChildren();const counts={};for(const x of dated)counts[x.date.slice(0,4)]=(counts[x.date.slice(0,4)]||0)+1;for(const k of Object.keys(counts).sort().reverse()){const b=el('div',undefined,'mini-row');b.append(el('span',k+'年'),el('b',counts[k]+'回'));ys.append(b);}}
function currentTrip(){return extended.trips.find(t=>t.id===tripId);}
function tripForm(t){return {...t,stops:t.stops.slice(),costs:COSTS.map((_,i)=>Math.min(100000000,Math.max(0,Math.round(Number($('#cost-'+i).value)||0)))),note:$('#trip-note').value.slice(0,2000),gear:t.gear.map((g,i)=>({...g,done:$('#gear-'+i).checked}))};}
function autosaveTrip(){const t=currentTrip();if(!t)return;const n=tripForm(t);if(JSON.stringify(n)!==JSON.stringify(t))mutateExt(x=>{x.trips[x.trips.findIndex(v=>v.id===t.id)]=n;});}
function updateTrip(fn){const t=currentTrip();if(!t)return false;const n=tripForm(t);fn(n);if(mutateExt(x=>{const i=x.trips.findIndex(t=>t.id===n.id);if(i<0)throw Error('旅行が見つかりません');x.trips[i]=n;})){renderTrips();return true;}return false;}
function renderTrips(){const panel=$('#trip-panel');panel.hidden=!prefs.tripPlans;$('[data-jump=trip-panel]').hidden=!prefs.tripPlans;if(!prefs.tripPlans)return;const select=$('#trip-select');if(!currentTrip())tripId=extended.trips[0]?.id||'';select.replaceChildren(new Option('旅行を選択',''),...extended.trips.map(t=>new Option(t.name+(t.date?' / '+t.date:''),t.id)));select.value=tripId;const t=currentTrip();$('#trip-body').hidden=!t;if(!t)return;const stops=$('#trip-stops');stops.replaceChildren();let d=0;for(const [i,id]of t.stops.entries()){const c=byId.get(id),prev=byId.get(t.stops[i-1]);if(prev)d+=distance(prev,c);const box=el('div',undefined,'extra-entry'),row=el('div',undefined,'mini-row');row.append(el('b',(i+1)+'. '+c.name),action('↑',()=>updateTrip(n=>{if(i>0)[n.stops[i-1],n.stops[i]]=[n.stops[i],n.stops[i-1]];})),action('↓',()=>updateTrip(n=>{if(i<n.stops.length-1)[n.stops[i+1],n.stops[i]]=[n.stops[i],n.stops[i+1]];})),action('外す',()=>updateTrip(n=>n.stops.splice(i,1))));box.append(row);addLink(box,i===0?'現在地から公共交通 ↗':'前の城から公共交通 ↗',maps('directions',{...(prev?{source:prev.query}:{}),destination:c.query,mode:'transit'}));addLink(box,i===0?'現在地から徒歩 ↗':'前の城から徒歩 ↗',maps('directions',{...(prev?{source:prev.query}:{}),destination:c.query,mode:'walking'}));box.append(action('詳細・営業照合',()=>showDetailFromJournal(c,t.date||undefined)));if(t.date)box.append(el('small','旅行開始日で照合します。複数日の旅行では各城で日付を変更してください。','detail-note'));stops.append(box);}$('#trip-distance').textContent='城間の概算直線距離合計：'+Math.round(d).toLocaleString()+' km（交通距離・時間ではありません）';const costs=$('#trip-costs');costs.replaceChildren();for(const [i,k]of COSTS.entries()){const lab=el('label',k),inp=el('input');inp.id='cost-'+i;inp.type='number';inp.inputMode='numeric';inp.min=0;inp.max=100000000;inp.step=1;inp.value=t.costs[i];inp.oninput=()=>{$('#trip-total').textContent='合計：'+COSTS.reduce((n,_,j)=>n+Math.min(100000000,Math.max(0,Math.round(Number($('#cost-'+j).value)||0))),0).toLocaleString()+'円（変更時に保存・保存ボタンでも確定）';};inp.onchange=autosaveTrip;lab.append(inp);costs.append(lab);}$('#trip-total').textContent='合計：'+t.costs.reduce((a,b)=>a+b,0).toLocaleString()+'円';const gear=$('#trip-gear');gear.replaceChildren();for(const [i,g]of t.gear.entries()){const lab=el('label',undefined,'check'),ck=el('input');ck.id='gear-'+i;ck.type='checkbox';ck.checked=g.done;ck.onchange=autosaveTrip;lab.append(ck,document.createTextNode(g.name));gear.append(lab);}$('#trip-note').value=t.note;$('#trip-note').onchange=autosaveTrip;}
function downloadJSON(payload,name){const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=el('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);}
function backupPayload(){return {format:'shiro-archive-complete',version:1,records,extended,prefs,map:mapOpts,daily:window.CASTLE_DAILY.backup(),premium:window.CASTLE_PREMIUM.backup()};}
function fullRestore(p){requireV(obj(p)&&p.format==='shiro-archive-complete'&&p.version===1);const n=sanitize(p.records),x=normalizeExt(p.extended),o=normalizeMap(p.map),pr={...DEFAULT_PREFS};requireV(obj(p.prefs));for(const k of Object.keys(pr))if(typeof p.prefs[k]==='boolean')pr[k]=p.prefs[k];if(!confirm('現在の記録・旅行計画・設定を完全バックアップで置き換えますか？'))return false;const keys=[KEY,EXT_KEY,PREF,MAP_KEY],values=[n,x,pr,o];if(p.daily!==undefined){keys.push(window.CASTLE_DAILY.KEY);values.push(window.CASTLE_DAILY.normalize(p.daily));}if(p.premium!==undefined){keys.push(window.CASTLE_PREMIUM.KEY);values.push(window.CASTLE_PREMIUM.normalize(p.premium));}const old=keys.map(k=>localStorage.getItem(k));try{for(let i=0;i<keys.length;i++)localStorage.setItem(keys[i],JSON.stringify(values[i]));}catch(e){for(let i=0;i<keys.length;i++){try{if(old[i]===null)localStorage.removeItem(keys[i]);else localStorage.setItem(keys[i],old[i]);}catch{}}throw Error('復元に失敗しました。空き容量を確認し、バックアップは残してください。');}undoPoint=recordsBlocked||extraBlocked?null:{records,extra:extended};records=n;extended=x;prefs=pr;mapOpts=o;recordsBlocked=false;extraBlocked=false;window.CASTLE_PREMIUM.reload();mapSettingsUI();applyPrefs();refreshSnapshot();sync();return true;}
function refreshV5Settings(){mapSettingsUI();renderPrefPanels();renderResearchProgress();$('#undo-record').disabled=!undoPoint||recordsBlocked||extraBlocked;try{$('#v5-snapshot').disabled=!localStorage.getItem(V5_SNAP);}catch{$('#v5-snapshot').disabled=true;}$('#storage-status').textContent=extraBlocked?'追加記録の読み込みに失敗。書き込みを保護しています。':'訪問記録 '+Object.keys(records).length+'城／旅行 '+extended.trips.length+'件／写真 '+Object.values(extended.photos).flat().length+'枚。';refreshUpdateUI();}
function snapshotV5(){try{if(localStorage.getItem(V5_FLAG)==='1'||recordsBlocked||extraBlocked)return;if(Object.keys(records).length||extended.trips.length||Object.keys(extended.visits).length||Object.keys(extended.photos).length||Object.keys(extended.places).length||extended.prefectures.length){localStorage.setItem(V5_SNAP,JSON.stringify(backupPayload()));}localStorage.setItem(V5_FLAG,'1');}catch{setTimeout(()=>toast('更新前の控えを作成できませんでした。完全バックアップを保存してください。'),400);}}
function refreshUpdateUI(){
 const apply=$('#update-apply'); if(!apply)return;
 // Updates now activate automatically only after the complete release is verified.
 apply.hidden=true;
}
function askWorkerVersion(){return new Promise(resolve=>{const w=navigator.serviceWorker?.controller;if(!w)return resolve(null);const ch=new MessageChannel();let done=false;const finish=v=>{if(done)return;done=true;clearTimeout(timer);ch.port1.close();resolve(v)};const timer=setTimeout(()=>finish(null),1200);ch.port1.onmessage=e=>finish(e.data?.version||null);try{w.postMessage({type:'CASTLE_VERSION'},[ch.port2])}catch{finish(null)}})}
async function showRunningVersion(){const v=await askWorkerVersion();if(v&&v!==VERSION){$('#update-status').textContent='新版 v'+v+' は保存済みです。編集を保存し、アプリを開き直すか更新確認を押してください。';$('#update-apply').hidden=false;$('#update-apply').textContent='保存済みの新版を開く';}}
function observeRegistration(reg){pendingUpdate=reg;reg.addEventListener('updatefound',()=>{const worker=reg.installing;if(!worker)return;$('#update-status').textContent='新版を検証・保存しています。';worker.addEventListener('statechange',()=>{if(worker.state==='redundant')$('#update-status').textContent='更新の取得に失敗しました。現在の版を維持します。';if(worker.state==='activated')showRunningVersion();});});}
async function watchUpdates(){try{const reg=await navigator.serviceWorker.getRegistration();if(reg&&!pendingUpdate)observeRegistration(reg);await showRunningVersion();}catch{}}
async function checkUpdate(){const status=$('#update-status');if(!('serviceWorker'in navigator)||!isSecureContext||location.protocol==='file:'){status.textContent='公開HTTPS版から確認してください。';return;}if(!navigator.onLine){status.textContent='オフラインです。通信できる場所で確認してください。';return;}location.assign('./recover.html');}
function initV5(){$('#research-scope').onchange=renderResearchProgress;$('#research-mode').onchange=renderResearchProgress;$('#access-filter').onchange=e=>{filters.access=e.target.value;sync()};for(const b of document.querySelectorAll('[data-jump]'))b.onclick=()=>{const t=document.getElementById(b.dataset.jump);if(!t)return;for(let p=t;p&&p!==$('#options');p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;t.scrollIntoView({block:'start'});};snapshotV5();mapSettingsUI();applyMapOptions();const bindings=[['pin-size','pinSize',true],['sensitivity','sensitivity',true],['theme-mode','theme',false],['color-1','c1',false],['color-2','c2',false],['color-3','c3',false],['color-visited','visited',false],['color-sea','sea',false],['color-land','land',false],['color-border','border',false],['pref-fill-color','prefFillColor',false],['pref-fill-opacity','prefFillOpacity',true]];for(const[id,k,num]of bindings)$('#'+id).onchange=e=>updateMapOpts({[k]:num?+e.target.value:e.target.value});$('#custom-map-colors').onchange=e=>updateMapOpts({custom:e.target.checked});$('#fit-visible').onclick=()=>{const cs=visible();if(!cs.length){toast('表示中の城がありません。');return;}if(cs.length===1){choose(cs[0],false);center=project(cs[0].lon,cs[0].lat);scale=clampScale(Math.max(base*12,scale,18000));schedule();}else{const ps=cs.map(c=>project(c.lon,c.lat)),xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]),lo=[Math.min(...xs),Math.min(...ys)],hi=[Math.max(...xs),Math.max(...ys)];center=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2];scale=clampScale(Math.min(Math.max(50,W-100)/Math.max(.02,hi[0]-lo[0]),Math.max(50,H-150)/Math.max(.02,hi[1]-lo[1])));schedule();}$('#options').close();};$('#reset-map-settings').onclick=()=>{if(!confirm('地図・表示設定だけ初期化します。訪問記録・保存済み地図は変更しません。'))return;window.CASTLE_ONLINE.offline();window.CASTLE_RAIL.setLayer(null);prefs={...DEFAULT_PREFS};mapOpts={...DEFAULT_MAP};localPut(MAP_KEY,mapOpts);mapSettingsUI();applyPrefs();resetFilters();};window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',applyMapOptions);window.addEventListener('pagehide',rememberView);
 $('#visit-history-add').onclick=()=>{const c=byId.get(detailId),d=$('#visit-history-date').value;if(!c||!validDate(d)){toast('訪問日を入力してください。');return;}if(visitDates(c.id).includes(d)){toast('この日付は登録済みです。');return;}if(recordsBlocked||extraBlocked||!extraFresh()){toast('記録を保護中です。開き直して確認してください。');return;}const prev=records,old=extended;try{const next=clone(extended);(next.visits[c.id]||=[]).push(d);const clean=normalizeExt(next),n=Object.assign(Object.create(null),records);n[c.id]={...(n[c.id]||{}),visited:true,date:n[c.id]?.date||d};const r=sanitize(n);if(!localPut(EXT_KEY,clean))return;if(!save(r)){localPut(EXT_KEY,old);return;}extended=clean;undoPoint={records:prev,extra:old};sync();$('#rec-visited').checked=true;$('#rec-date').value=records[c.id].date;renderV5Detail(c);toast('訪問日を追加しました。');}catch(e){toast(e.message);}};
 $('#field-add').onclick=()=>{const c=byId.get(detailId),name=$('#field-name').value.trim(),type=$('#field-type').value;if(!c||!name)return;if(mutateExt(n=>(n.places[c.id]||=[]).push({name,type})))renderV5Detail(c);};
 $('#photo-file').onchange=async e=>{const f=e.target.files[0],id=detailId,kind=$('#photo-kind').value;e.target.value='';if(!f||!byId.has(id))return;if(!/^image\/(jpeg|png|webp|heic|heif)$/i.test(f.type)&&!(f.type===''&&/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name))){toast('JPEG・PNG・WebP・HEIC形式の画像を選んでください。');return;}if(f.size>15000000){toast('画像は15MB以内にしてください。');return;}if(!Object.hasOwn(photoKinds,kind))return;let u='';try{u=URL.createObjectURL(f);const im=new Image();im.src=u;await im.decode();if(!im.width||!im.height||im.width*im.height>60000000)throw Error('画像が大きすぎます');const cv=el('canvas'),ratio=Math.min(1,480/Math.max(im.width,im.height));cv.width=Math.max(1,Math.round(im.width*ratio));cv.height=Math.max(1,Math.round(im.height*ratio));const ctx=cv.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(im,0,0,cv.width,cv.height);let data=cv.toDataURL('image/jpeg',.75);for(let q=.65;data.length>65000&&q>.15;q-=.1)data=cv.toDataURL('image/jpeg',q);if(data.length>65000)throw Error('縮小しても容量上限を超えます');if(mutateExt(n=>(n.photos[id]||=[]).push({kind,data}))&&detailId===id)renderV5Detail(byId.get(id));}catch(e){toast('画像を保存できません：'+e.message);}finally{if(u)URL.revokeObjectURL(u);}};
 $('#calendar-month').onchange=()=>{calendarDay='';renderStats();};$('#trip-castle').replaceChildren(...C.map(c=>new Option(c.name+' ・ '+c.area,c.id)));$('#trip-create').onclick=()=>{const name=$('#trip-name').value.trim(),date=$('#trip-date').value;if(!name){toast('旅行の名前を入力してください。');return;}if(date&&!validDate(date)){toast('日付が不正です。');return;}const id=globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);if(mutateExt(n=>n.trips.push({id,name,date,stops:[],costs:[0,0,0,0,0,0],gear:GEAR.map(name=>({name,done:false})),note:''}))){tripId=id;$('#trip-name').value='';renderTrips();}};$('#trip-select').onchange=e=>{const target=e.target.value;if(currentTrip())autosaveTrip();tripId=target;renderTrips();};$('#trip-add').onclick=()=>updateTrip(n=>{const id=+$('#trip-castle').value;if(byId.has(id)&&!n.stops.includes(id))n.stops.push(id);});$('#gear-add').onclick=()=>{const name=$('#gear-custom').value.trim();if(name)updateTrip(n=>{if(!n.gear.some(g=>g.name===name))n.gear.push({name,done:false});});$('#gear-custom').value='';};$('#trip-save').onclick=()=>{if(updateTrip(()=>{}))toast('計画を保存しました。');};$('#trip-delete').onclick=()=>{if(currentTrip()&&confirm('この旅行を削除しますか？訪問記録は残ります。')&&mutateExt(n=>n.trips=n.trips.filter(t=>t.id!==tripId))){tripId='';renderTrips();}};
 $('#full-backup').onclick=()=>{if(recordsBlocked||extraBlocked){toast('読み込みに問題があります。更新前の控えを確認してください。');return;}downloadJSON(backupPayload(),'castle-map-complete-'+localDay()+'.json');};$('#full-restore').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{requireV(f.size<=5000000);if(fullRestore(JSON.parse(await f.text()))){refreshV5Settings();toast('完全復元しました。');}}catch(e){toast('復元できません：'+e.message);}};$('#v5-snapshot').onclick=()=>{try{const p=JSON.parse(localStorage.getItem(V5_SNAP));if(p)downloadJSON(p,'castle-map-before-v5.json');}catch{toast('控えがありません。');}};$('#undo-record').onclick=()=>{if(!undoPoint||recordsBlocked||extraBlocked||!extraFresh())return;if(!confirm('直前の記録・旅行などの変更を取り消しますか？'))return;const u=undoPoint,cur=extended;if(!localPut(EXT_KEY,u.extra))return;if(!save(u.records)){localPut(EXT_KEY,cur);return;}extended=u.extra;undoPoint=null;sync();refreshV5Settings();toast('直前の変更を取り消しました。');};$('#diagnostics').onclick=async()=>{const a=$('#diagnostic-text');let estimate='取得不可';try{const n=await navigator.storage.estimate();estimate=Math.round(n.usage/1024)+' KB';}catch{}let cache='不明';try{if(!await caches.has(CACHE_NAME))throw Error('no cache');const c=await caches.open(CACHE_NAME);const results=await Promise.all(OFFLINE_ASSETS.map(x=>c.match(new URL(x,location.href).href)));cache=results.filter(Boolean).length+'/'+OFFLINE_ASSETS.length;}catch{}a.textContent=['バージョン '+VERSION,'オンライン '+navigator.onLine,'キャッシュ '+cache,'保存領域使用量（概算） '+estimate,'記録読み込み '+(!recordsBlocked&&!extraBlocked?'正常':'要復旧'),'表示方式 '+(matchMedia('(display-mode: standalone)').matches?'アプリ':'ブラウザ')].join('\n');a.hidden=false;};$('#update-check').onclick=checkUpdate;$('#update-apply').onclick=()=>location.assign('./recover.html');if('serviceWorker'in navigator)navigator.serviceWorker.addEventListener('controllerchange',showRunningVersion);if(extraBlocked)setTimeout(()=>toast('追加記録の読み込みに失敗したため、書き込みを停止しています。'),600);
}


function pinColor(c){return prefs.accessColors?ACCESS_COLORS[accessLevel(c)]:visited(c)&&prefs.visitColors?mapOpts.visited:mapOpts['c'+c.group];}
function autoPrefectures(){const out=new Set();if(prefs.prefAuto)for(const n of window.CASTLE_PREMIUM.visitedPrefectures())if(PREF_NAMES.includes(n))out.add(n);if(prefs.prefAuto)for(const c of C)if(c.group!==3&&visited(c)&&PREF_NAMES.includes(c.area))out.add(c.area);return out;}
function visitedPrefectures(){return new Set([...autoPrefectures(),...extended.prefectures]);}
function renderPrefPanels(){const grid=$('#pref-visit-grid');if(!grid)return;const auto=autoPrefectures(),manual=new Set(extended.prefectures),all=visitedPrefectures();$('#pref-visit-count').textContent=all.size+' / 47';if(grid.children.length!==47){grid.replaceChildren();for(const name of PREF_NAMES){const b=el('button',undefined,'pref-visit-tile');b.type='button';b.dataset.pref=name;b.append(el('b',name),el('small'));b.onclick=()=>{if(mutateExt(n=>{const i=n.prefectures.indexOf(name);if(i>=0)n.prefectures.splice(i,1);else n.prefectures.push(name)})){sync();refreshV5Settings();}};grid.append(b);}}for(const b of grid.children){const n=b.dataset.pref,m=manual.has(n),a=auto.has(n);b.setAttribute('aria-pressed',String(m));b.classList.toggle('pref-hit',all.has(n));b.lastElementChild.textContent=a&&m?'城・手動':a?'城':m?'手動':'未訪問';b.setAttribute('aria-label',n+' '+b.lastElementChild.textContent+'。手動登録を切り替え');b.disabled=recordsBlocked||extraBlocked;}}
const prefPaths=new Map();let lastPrefDraw='';
function drawPrefFill(transform){const g=$('#pref-fill'),show=region==='jp'&&prefs.prefFill,all=show?[...visitedPrefectures()].sort():[];g.setAttribute('transform',transform);g.setAttribute('fill',mapOpts.prefFillColor);g.setAttribute('opacity',String((window.CASTLE_ONLINE.isActive()?Math.min(28,mapOpts.prefFillOpacity):mapOpts.prefFillOpacity)/100));g.setAttribute('fill-opacity','1');const key=region+'|'+all.join('|');if(key===lastPrefDraw)return;lastPrefDraw=key;g.replaceChildren();if(!show||!all.length)return;// Prefectures share the exact outline; only subtract water, not an unrelated coastline.
$('#pref-clip-path').setAttribute('d',prefectureWaterClip());for(const n of all){if(!prefPaths.has(n)){const rings=window.PREFECTURE_SHAPES[n]||[];prefPaths.set(n,projectedRings(rings));}g.append(make('path',{d:prefPaths.get(n),'data-pref':n,'fill-rule':'evenodd'}));}}
function renderResearchProgress(){const root=$('#research-progress-count');if(!root)return;const cs=C.filter(c=>c.group===3?$('#research-scope').value==='eu'||$('#research-scope').value==='all':$('#research-scope').value!=='eu'),docs=cs.filter(c=>RESEARCH[c.id]?.checked),has=(c,k)=>!!RESEARCH[c.id]?.[k];root.textContent='協会基本情報 '+cs.filter(c=>has(c,'catalog')).length+'城・駅候補 '+cs.filter(c=>has(c,'stationCandidate')).length+'城・一部以上の個別調査 '+docs.length+' / '+cs.length+'城・公式案内 '+cs.filter(c=>has(c,'official')).length+'城・公式交通案内 '+cs.filter(c=>has(c,'route')).length+'城・評価確定 '+cs.filter(c=>accessLevel(c)>0).length+'城。';const rows=[...C,...(window.CASTLE_PREMIUM_DATA||[])].map(c=>window.CASTLE_GUIDE.audit(c));const n=k=>rows.filter(r=>r[k]).length;root.textContent+=' 全'+rows.length+'地点統合監査：出典付き歴史 '+n('historySourced')+'、関連施設 '+n('museum')+'、展示なしの回答記録 '+rows.filter(r=>r.museumAbsence).length+'、公式経路 '+n('route')+'、徒歩時間 '+n('walk')+'、総合評価 '+n('rating')+'。';const mode=$('#research-mode').value,match=c=>mode==='checked'?has(c,'checked'):mode==='missing'?!has(c,'checked'):mode==='museum'?!!RESEARCH[c.id]?.museums?.length:mode==='rated'?accessLevel(c)>0:mode==='unrated'?accessLevel(c)===0:true;const list=$('#research-progress-list');list.replaceChildren();for(const c of cs.filter(match)){const b=action(c.name+' ｜ '+(has(c,'checked')?'一部以上を個別調査':'未調査')+' ｜ '+ACCESS_LABELS[accessLevel(c)],()=>{$('#options').close();choose(c,true);fillDetails(c,groups[c.group]);});list.append(b);}}
function validTemporary(p){return !!p&&validDate(p.start)&&validDate(p.end)&&p.start<=p.end&&typeof p.text==='string'&&!!p.text&&typeof p.source==='string';}
function visibleTemporary(o,day=localDay()){return (Array.isArray(o.temporary)?o.temporary:[]).filter(p=>validTemporary(p)&&day<=p.end);}
function activeTemporary(o,day=localDay()){return visibleTemporary(o,day).filter(p=>p.start<=day);}
function periodValue(o,key,day=localDay()){let value=o[key];for(const p of activeTemporary(o,day)){if(typeof p.values?.[key]==='string'&&p.values[key])value=p.values[key];}return value;}
function periodLabel(p,day){const names={closure:'休館・休城',restriction:'通行・見学規制',hours:'営業時間変更',event:'期間限定展示',transport:'期間限定交通',schedule:'期間別案内',fee:'期間限定料金'};return (names[p.kind]||'期間限定情報')+'（'+(p.start>day?'予定':'対象期間中')+'）';}
function renderTemporary(parent,o,day){for(const p of visibleTemporary(o,day)){const box=el('div',undefined,'temporary-info');box.dataset.kind=p.kind;box.dataset.start=p.start;box.dataset.end=p.end;box.classList.toggle('temporary-active',p.start<=day);box.append(el('b',periodLabel(p,day)),el('p',p.text));const end=p.precision==='month'?p.end.slice(0,7).replace('-','年')+'月末（予定）':p.precision==='easter-weekend'?'2027年イースター週末（予定）':p.end;box.append(el('small','対象期間：'+p.start+' 〜 '+end,'detail-note'));addLink(box,'期間限定情報の出典 ↗',p.source);parent.append(box);}}
let researchRenderedDay='';
function refreshResearchDate(){const day=localDay();if(day===researchRenderedDay)return;const c=byId.get(detailId);if(c&&$('#detail')?.open)renderResearch(c);}
function renderResearch(c){const panel=$('#research-panel'),root=$('#research-items');panel.hidden=!prefs.accessInfo;root.replaceChildren();const d=RESEARCH[c.id]||{},has=!!d.checked,day=localDay();researchRenderedDay=day;showVisitDate(c);const summary=el('p',ACCESS_LABELS[accessLevel(c)],'access-label access-'+accessLevel(c));root.append(summary);const criteria=el('details');criteria.append(el('summary','アクセス評価の判定方針'),el('p','登城口までの徒歩・乗換・運行間隔・帰りの便・季節制限を総合判断。目安：良好は徒歩10分・運行間隔30分以内、普通は20分・60分以内、悪いは40分・120分以内、かなり悪いはそれ以上または公共交通なし。両方の条件のうち負担の大きい方を基準に、経路全体を検討する。時刻表等の照合が不足する場合は未判定。登城難易度は別に表示。','detail-note'));root.append(criteria);const row=(parent,label,value)=>{if(!value)return;const a=el('div',undefined,'research-row');a.append(el('b',label),el('p',value));parent.append(a);};
 if(has)root.append(el('small','個別確認日：'+d.checked+'（項目単位の確認。臨時変更・期間終了後の最新情報は公式サイトで確認）','detail-note'));else root.append(el('p','個別の公式情報は未調査です。下の検索先からご確認ください。','detail-note'));
 const watched=sourceWatch?.castles?.[c.id];if(watched){if(watched.changed){const warning=el('div',undefined,'source-change');warning.append(el('b','公式ページの変更を検知（内容の再確認が必要）'),el('p','掲載中の案内が変わっている可能性があります。出発前に公式情報を確認してください。','detail-note'));for(const u of watched.links)addLink(warning,'変更を検知した公式ページ ↗',u);root.append(warning);}if(watched.unavailable)root.append(el('p','監視対象の一部を確認できませんでした。最新の案内は公式サイトを参照してください。','detail-note'));}
 if(d.catalog){const cat=d.catalog;root.append(el('h4','日本城郭協会の選定資料'));row(root,'築城・改修年代（協会掲載）',cat.years||'不明');row(root,'築城・改修者（協会掲載）',cat.founder||'不明');row(root,'史跡・文化財（概要）',cat.status||'未確認');addLink(root,'協会の城別一覧（管理団体へのリンク） ↗',c.source);if(cat.host&&/^[a-zA-Z0-9.-]+$/.test(cat.host)&&cat.host.includes('.'))addLink(root,'協会掲載の管理団体サイト（トップページ候補） ↗','https://'+cat.host+'/');root.append(el('p','協会一覧に基づく基本情報。個別資料との照合やリンク先の現行ページ確認は別途必要。','detail-note'));}if(d.wikidata)addLink(root,'関連資料：ウィキデータ（日本語表示・参考） ↗',d.wikidata);
 root.append(el('h4','主な行き方・交通アクセス'));row(root,'公式案内による主な行き方',d.route||'公式の具体的な経路は未確認。現在地からの経路案内を利用し、往復の時刻表を確認してください。');if(d.stationCandidate){const st=d.stationCandidate;row(root,'鉄道駅候補（2024年末・旧座標に基づく参考値）',st.notSuggested||st.km>10?'地理的な候補は '+st.name+'（概算直線 '+st.km.toFixed(1)+'km）ですが、廃止・特殊鉄道・長距離・海峡等の可能性があり、推奨経路としては扱いません。':st.name+'（城の概算ピンから直線約 '+st.km.toFixed(1)+'km）');root.append(el('p','国土数値情報の2024年版と概算の城座標を使用。駅の現行営業、海や山を含む実際の歩行経路、登城口、運行本数は未確認。直線距離は徒歩距離・所要時間ではありません。','detail-note'));addLink(root,'駅データの出典：国土交通省・鉄道データ（2024年版） ↗','https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2024.html');addLink(root,'加工データの出典（mlit-json） ↗','https://github.com/antfu/mlit-json');}else if(c.group===3){row(root,'交通の検索先（日本語表記）',placeJP(c)+' 周辺。具体的な鉄道駅・バス停・運行時刻は個別確認が必要。');}addLink(root,'公共交通での経路を検索 ↗',maps('directions',{destination:c.query,mode:'transit'}));if(c.group!==3)addLink(root,'全国鉄道路線図（NAVITIME・外部サイト） ↗','https://www.navitime.co.jp/maps/railway/');row(root,'評価根拠',d.ratingReason||'平日・休日の時刻表、帰路、入口までの歩行条件の照合が不足しているため未判定。');row(root,'登城時の注意',d.terrain);row(root,'開館・開城時間（通常または期間別）',periodValue(d,'hours',day)||'未確認');row(root,'定休日・閉鎖時期（通常）',periodValue(d,'closed',day)||'未確認');row(root,'料金',periodValue(d,'fee',day)||'未確認');renderTemporary(root,d,day);if(d.notice){row(root,'その他の注意',d.notice);if(d.noticeSource)addLink(root,'注意事項の公式案内 ↗',d.noticeSource);}
 if(d.official)addLink(root,'城の公式案内 ↗',d.official);if(c.group===1||c.group===2)addLink(root,'日本城郭協会：選定一覧・管理団体のリンク ↗',c.group===1?'https://jokaku.jp/business/great-castles/':'https://jokaku.jp/business/great-castles-sequel/');if(d.accessSource)addLink(root,'公式交通案内 ↗',d.accessSource);if(d.historySource)addLink(root,'歴史・文化財の公式資料 ↗',d.historySource);for(const [i,u]of(d.ratingSources||[]).entries())addLink(root,'交通事業者の時刻表 '+(i+1)+' ↗',u);for(const [i,u]of(d.extraSources||[]).entries())addLink(root,'個別の確認資料 '+(i+1)+' ↗',u);const fieldLabels={official:'公式案内',address:'所在地',hours:'営業時間',closed:'定休日',fee:'料金',route:'交通案内',history:'歴史',terrain:'地形・注意'};const fs=Object.entries(d.fieldSources||{}).filter(([k,u])=>fieldLabels[k]&&d[k]&&typeof u==='string');if(fs.length){const details=el('details');details.append(el('summary','項目ごとの出典'));for(const [k,u]of fs)addLink(details,fieldLabels[k]+'の根拠 ↗',u);root.append(details);}
 const wiki=new URL('https://ja.wikipedia.org/w/index.php');wiki.searchParams.set('search',c.name);addLink(root,'日本語版Wikipediaで検索 ↗',wiki.href);if(!d.official){const search=new URL('https://www.google.com/search');search.searchParams.set('q',c.name+' '+c.area+' 公式 見学 案内');addLink(root,'公式サイトを探す（検索） ↗',search.href);}
 if(d.museums?.length){root.append(el('h4','城・城主ゆかりの資料館（個別確認）'));for(const m of d.museums){const box=el('div',undefined,'extra-entry research-museum');box.append(el('b',m.name),el('p',m.description));const key=c.id+':'+m.name;const toggle=action(extended.museumVisits[key]?'見学済み '+extended.museumVisits[key]+'（解除）':'この施設を見学済みにする',()=>{if(extended.museumVisits[key]&&!confirm('この施設の見学済み記録を解除しますか？'))return;if(mutateExt(n=>{if(n.museumVisits[key])delete n.museumVisits[key];else n.museumVisits[key]=localDay();})){renderResearch(c);toast('施設の見学記録を更新しました。');}});toggle.classList.add('museum-visit-button');toggle.setAttribute('aria-pressed',String(!!extended.museumVisits[key]));box.append(toggle);row(box,'所在地',m.address);row(box,'開館時間（通常または期間別）',periodValue(m,'hours',day)||'未確認');row(box,'休館日（通常）',periodValue(m,'closed',day)||'未確認');row(box,'料金',periodValue(m,'fee',day)||'未確認');renderTemporary(box,m,day);if(m.notice)row(box,'その他の注意',m.notice);addLink(box,'資料館の公式案内 ↗',m.official);if(m.source)addLink(box,'追加の確認資料 ↗',m.source);if(m.notice&&m.noticeSource)addLink(box,'注意事項の出典 ↗',m.noticeSource);addLink(box,'資料館へ公共交通で行く ↗',maps('directions',{destination:m.name+' '+m.address,mode:'transit'}));root.append(box);}}else root.append(el('p','個別確認済みの資料館情報は未収録です。下の従来の関連資料欄も確認してください。','detail-note'));
}


let checkedCastle=null,checkFollowsToday=true;
function showVisitDate(c,requested){const input=$('#check-visit-date');if(!input)return;const cal=window.CASTLE_CALENDAR;if(checkedCastle!==c.id){checkedCastle=c.id;const p=requested||records[c.id]?.planDate;checkFollowsToday=!cal.valid(p);input.value=checkFollowsToday?localDay():p;}else if(requested&&cal.valid(requested)){input.value=requested;checkFollowsToday=false;}else if(checkFollowsToday)input.value=localDay();renderVisitDate(c);}
function renderVisitDate(c){const cal=window.CASTLE_CALENDAR,day=$('#check-visit-date').value,out=$('#check-date-results'),holidayLine=$('#check-date-holiday');out.replaceChildren();$('#check-planned').disabled=!cal.valid($('#rec-planDate').value||records[c.id]?.planDate);if(!cal.valid(day)){holidayLine.textContent='日付を選択してください。';return;}
 const h=cal.holiday(day,c.group!==3);holidayLine.textContent=day+'（'+'日月火水木金土'[cal.weekday(day)]+'）'+(h?'・'+h:h===null?'・祝休日データ対象外':'');const data=RESEARCH[c.id]||{};
 for(const [name,o]of [[c.name+'（登録された見学施設）',data],...(data.museums||[]).map(m=>[m.name,m])]){
  const res=cal.evaluate(o,day,c.group!==3),row=el('div',undefined,'calendar-status '+res.state),labels={closed:'休館条件に該当',warning:'注意・要確認',unknown:'要確認',clear:'登録休館なし'};
  row.append(el('strong',name),el('b',labels[res.state]),el('p',res.reason));if(res.hours)row.append(el('small','営業時間の登録情報：'+res.hours));if(res.closed)row.append(el('small','定休日の原文：'+res.closed));for(const p of res.active){row.append(el('p',p.text));addLink(row,'対象期間の公式出典 ↗',p.source);}if(o.notice){row.append(el('p','注意：'+o.notice));if(o.noticeSource)addLink(row,'注意事項の出典 ↗',o.noticeSource);}if(o.official)addLink(row,'最新の公式案内 ↗',o.official);out.append(row);
 }
 if(!data.museums?.length)out.append(el('p','資料館は個別情報未収録。公式施設一覧も確認してください。','detail-note'));
 const w=sourceWatch?.castles?.[c.id];if(w?.changed||w?.unavailable)out.append(el('p','公式ページに変更・取得失敗があります。判定の最新性を公式案内で確認してください。','detail-note'));
}
function initVisitDate(){const input=$('#check-visit-date');input.onchange=()=>{checkFollowsToday=false;const c=byId.get(detailId);if(c)renderVisitDate(c);};$('#check-today').onclick=()=>{checkFollowsToday=true;const c=byId.get(detailId);if(c)showVisitDate(c);};$('#check-planned').onclick=()=>{const c=byId.get(detailId),p=$('#rec-planDate').value||records[c?.id]?.planDate;if(c&&window.CASTLE_CALENDAR.valid(p))showVisitDate(c,p);};$('#rec-planDate').addEventListener('change',()=>{const c=byId.get(detailId);if(c){const p=$('#rec-planDate').value;if(window.CASTLE_CALENDAR.valid(p))showVisitDate(c,p);else renderVisitDate(c);}});}

let sourceWatch=null;
function refreshLiveResearch(){window.CASTLE_MUSEUM_LAYER.refreshCatalogue?.();window.CASTLE_GUIDE.resetSearch();sync();if($('#options').open)renderResearchProgress();const c=byId.get(detailId);if(c&&$('#detail').open){updateDetailResearchFields(c);renderResearch(c);window.CASTLE_GUIDE.mount(c,false,true);}}

async function unifiedRelease(signal,report=()=>{}){
 const base=new URL('./',location.href),key='shiro-archive:'+base.href+':update-policy-v1',approval=new URL('__castle_update_approval__',base).href,marker=new URL('__castle_info_update__',base).href;
 if(!isSecureContext||!navigator.serviceWorker||!window.caches)return {ok:false,status:'公開HTTPS版で更新してください'};
 const ctrl=new AbortController(),cancel=()=>ctrl.abort(),timeout=setTimeout(cancel,120000);
 if(signal?.aborted)cancel();else signal?.addEventListener('abort',cancel,{once:true});
 let policy=null,approved=false;
 try{
  const url=new URL('version.json',base);url.searchParams.set('check',String(Date.now()));
  const r=await fetch(url,{cache:'no-store',credentials:'same-origin',redirect:'error',signal:ctrl.signal});if(!r.ok)throw Error('公開版 HTTP '+r.status);
  const j=await r.json();if(!/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(j.version||'')||!Array.isArray(j.files)||j.files.length<5||j.files.length>256||new Set(j.files).size!==j.files.length||!j.files.includes('./')||!j.files.includes('./index.html')||!j.files.includes('./version.json')||!j.files.every(f=>f==='./'||typeof f==='string'&&/^\.\/[A-Za-z0-9][A-Za-z0-9_.-]{0,80}$/.test(f)))throw Error('公開版の更新情報が不正です');
  if(j.version===VERSION&&await askWorkerVersion()===VERSION)return {ok:true,status:'最新 Ver.'+VERSION};
  if(j.version!==VERSION&&!window.CASTLE_STARTUP_UPDATE.newer(j.version,VERSION))throw Error('公開版が稼働版より古いため維持');
  if(ctrl.signal.aborted)throw Error('中止');
  policy=await caches.open(key);await policy.put(approval,new Response(JSON.stringify({version:j.version,until:Date.now()+600000})));approved=true;
  const reg=await navigator.serviceWorker.register(new URL('sw.js',base),{scope:base.href,updateViaCache:'none'});let failed=false;const observe=worker=>{if(!worker)return;worker.addEventListener('statechange',()=>{if(worker.state==='redundant')failed=true;},{signal:ctrl.signal});};observe(reg.installing);reg.addEventListener('updatefound',()=>observe(reg.installing),{signal:ctrl.signal});if(!reg.installing&&!reg.waiting)reg.update().catch(()=>{failed=true;});
  const name='shiro-archive:'+base.href+':v'+j.version;
  while(!ctrl.signal.aborted){
   let count=0;if(await caches.has(name)){const c=await caches.open(name),keys=new Set((await c.keys()).map(r=>r.url));count=j.files.filter(f=>keys.has(new URL(f,base).href)).length;}
   report('Ver.'+j.version+'：'+count+'/'+j.files.length+'ファイルを保存・検証中');
   if(count===j.files.length&&await askWorkerVersion()===j.version){await policy.delete(marker);return {ok:true,status:'Ver.'+j.version+' の保存・検証完了。'+(await cleanupReceipt(j.version)),reload:j.version!==VERSION,version:j.version};}
   if(failed&&!reg.installing&&!reg.waiting)throw Error('新版の取得に失敗');
   await new Promise(resolve=>setTimeout(resolve,750));
  }throw Error('中止またはタイムアウト');
 }catch(e){return {ok:false,status:'アプリ更新：'+String(e.message||e).slice(0,120)+'。旧版は維持。'};}
 finally{clearTimeout(timeout);ctrl.abort();signal?.removeEventListener('abort',cancel);if(approved)try{await policy.delete(approval)}catch{}}
}

let travelInfoSync=null,travelPrepReturn=null;
function openTravelPrep(fromSettings=false){const d=$('#travel-prep-dialog'),o=$('#options');if(d.open)return;travelPrepReturn=fromSettings&&o.open?o.scrollTop:null;if(o.open)o.close();d.showModal();d.scrollTop=0;window.CASTLE_WIKI_LIVE?.refreshTravelPrep?.();}
function initTravelPrepDialog(){const d=$('#travel-prep-dialog');$('#travel-prep-settings').onclick=()=>openTravelPrep(true);$('#unified-sync-open').onclick=()=>openTravelPrep(false);$('#full-sync-open').onclick=()=>openTravelPrep(false);$('#travel-prep-close').onclick=()=>d.close();d.addEventListener('close',()=>{const y=travelPrepReturn;travelPrepReturn=null;if(y!==null){$('#settings').click();$('#options').scrollTop=y;$('#travel-prep-settings').focus({preventScroll:true});}else (fullMap?$('#full-sync-open'):$('#unified-sync-open')).focus({preventScroll:true});});}

function initInfoSync(){const mode=$('#info-sync-mode'),button=$('#info-sync-now'),status=$('#info-sync-status'),quick=$('#info-sync-quick');try{const api=window.CASTLE_INFO_SYNC.start({baseline:{schema:1,revision:window.CASTLE_RESEARCH_REVISION,publishedAt:window.CASTLE_RESEARCH_PUBLISHED,castles:RESEARCH},onAllowed:context=>window.CASTLE_WIKI_LIVE?.syncPhotos?.(context),onApply:data=>{for(const [id,v]of Object.entries(data))RESEARCH[id]=window.CASTLE_GUIDE.mergeResearch(id,supplementResearch(id,v));refreshLiveResearch();},onWatch:w=>{sourceWatch=w;const c=byId.get(detailId);if(c&&$('#detail').open)renderResearch(c);},onStatus:x=>{mode.value=x.mode;button.disabled=x.busy;status.textContent=x.status+(x.lastOK?' 最終取得：'+new Date(x.lastOK).toLocaleString('ja-JP'):'');$('#info-sync-revision').textContent='情報データ配信日：'+new Date(x.publishedAt).toLocaleString('ja-JP')+'（公式確認日とは別）';$('#info-sync-watch').textContent=x.watchAt?'公式ページの最終監視：'+new Date(x.watchAt).toLocaleString('ja-JP'):'公式ページの自動監視：まだ実行結果なし';}});travelInfoSync=api;window.CASTLE_WIKI_LIVE?.initPhotoStatus?.();window.CASTLE_WIKI_LIVE?.consumeApprovedUpdate?.(VERSION).then(approved=>{if(approved){window.CASTLE_WIKI_LIVE?.startUnifiedUpdate?.();}}).catch(()=>{});mode.onchange=()=>api.setMode(mode.value);button.onclick=()=>openTravelPrep(true);quick.onclick=()=>openTravelPrep(false);}catch{button.disabled=true;quick.onclick=()=>openTravelPrep(false);status.textContent='情報の自動更新を開始できませんでした。同梱の情報を維持します。';}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshResearchDate();});window.addEventListener('focus',refreshResearchDate);setInterval(refreshResearchDate,30000);window.CASTLE_DAILY.init(c=>{choose(c,true);fillDetails(c,groups[c.group]);});window.CASTLE_ONLINE.init({redraw:()=>{scale=clampScale(scale);schedule();},notify:toast});window.CASTLE_OFFLINE_DETAIL.init({redraw:schedule,selected:()=>selected||extraSelected,focus:p=>{if(region!==p.region)changeRegion(p.region);clearGesture();selected=null;extraSelected=null;selectedMuseum=null;center=project((p.b[1]+p.b[3])/2,(p.b[0]+p.b[2])/2);scale=clampScale(Math.max(900,Math.min(W/(p.b[3]-p.b[1]),H/(project(0,p.b[2])[1]-project(0,p.b[0])[1]))*.85));sync();}});window.CASTLE_TERRAIN.init({redraw:schedule,selected:()=>selected||extraSelected});window.CASTLE_ACCURACY.init({redraw:schedule});window.CASTLE_MUSEUM_LAYER.init({redraw:schedule,select:selectMuseum,selected:()=>selectedMuseum,focus:m=>{if(region!==m.region)changeRegion(m.region);center=project(m.lon,m.lat);if(m.imported)scale=clampScale(Math.max(scale,900));selectMuseum(m);}});window.CASTLE_PREMIUM.init({refresh:()=>sync(),focus:c=>selectExtra(c),select:c=>selectExtra(c,false)});initVisitDate();initV5();initExtras();refreshSnapshot();new ResizeObserver(resize).observe(svg);const fullMapOverlayObserver=new ResizeObserver(syncFullMapInsets);fullMapOverlayObserver.observe($('#map-footer'));fullMapOverlayObserver.observe($('#startup-update'));if(prefs.startFull)setFullMap(true);else{resize();sync();}restoreInitialView();initOffline();initInfoSync();initTravelPrepDialog();const openCastleFromIndex=(id,dialog)=>{const c=byId.get(Number(id)),e=EXTRA_CATALOG.find(x=>String(x.id)===id);if(!c&&!e)return;const normal=$('#detail'),extra=$('#premium-castle-detail');if(normal.open&&!confirm('別の城を開きます。未保存の記録は保存されません。続けますか？'))return;if(dialog.open)dialog.close();for(const d of [normal,extra])if(d.open)d.close();if(c){choose(c,true);fillDetails(c,groups[c.group]);}else window.CASTLE_PREMIUM.detail(e);};window.CASTLE_PEOPLE.setOpenCastle(openCastleFromIndex);window.CASTLE_GUIDE.setOpenCastle(openCastleFromIndex);window.CASTLE_GUIDE.initAtlas();initGeo();window.CASTLE_RAIL.init({redraw:schedule,focus:station=>{const normal=$('#detail'),extra=$('#premium-castle-detail');if(normal.open&&!confirm('城の詳細を閉じます。未保存の記録は保存されません。続けますか？'))return false;for(const d of [normal,extra])if(d.open)d.close();if(region!=='jp')changeRegion('jp');clearGesture();selected=null;extraSelected=null;selectedMuseum=null;center=project(station.lon,station.lat);scale=clampScale(Math.max(scale,window.CASTLE_RAIL.stationTier(station).minScale));window.CASTLE_RAIL.setLayer(true);sync();return true;}});window.CASTLE_SOURCE_REFRESH.init(VERSION);window.CASTLE_OFFLINE_RESEARCH?.start();window.CASTLE_WIKI_LIVE?.setTravelPrepStatus?.(async()=>{await checkOffline();return {app:$('#offline-status').textContent,research:travelInfoSync?.getState?.(),sources:window.CASTLE_SOURCE_REFRESH?.getState?.()};});window.CASTLE_WIKI_LIVE?.setTravelInfoSteps?.(()=>[{id:'research',run:signal=>travelInfoSync?.check({manual:true,skipPhotos:true,signal})},{id:'sources',run:signal=>window.CASTLE_SOURCE_REFRESH?.check(true,{skipPhotos:true,signal})},{id:'offline-info',run:(signal,report)=>window.CASTLE_OFFLINE_RESEARCH?.check(true,signal,report)},{id:'update',run:(signal,report)=>unifiedRelease(signal,report)}]);function initVisitCompare(){
 const dlg=$('#visit-compare'),guide=window.CASTLE_GUIDE,museums=window.CASTLE_MUSEUM_LAYER;
 if(!dlg)return;
 const key=(c,m)=>`${m?'museum':'castle'}:${String(c.id)}`;
 let slots=[],catalog=null;const cap=4;
 const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,x=>String.fromCharCode(x.charCodeAt(0)-96));
 function loadCatalogue(){
  if(catalog)return catalog;
  const found=new Map();
  for(const [list,m] of [[C,false],[EXTRA_CATALOG,false],[museums.catalogue(),true]])for(const c of list){
   if(!c?.name||c.id==null)continue;const id=key(c,m);if(found.has(id))continue;
   found.set(id,{id,c,m,name:norm(c.name),terms:norm([c.name,c.area,c.place,c.kind,c.siteCategory,c.reading,c.yomi,...(Array.isArray(c.aliases)?c.aliases:[])].filter(Boolean).join(' '))});
  }
  catalog=found;return catalog;
 }
 function restore(){
  try{const saved=JSON.parse(sessionStorage.getItem('castle.visit-compare.v1')||'[]');if(Array.isArray(saved)){const all=loadCatalogue();slots=[...new Set(saved.filter(x=>typeof x==='string'&&all.has(x)))].slice(0,cap).map(x=>all.get(x));}}catch{}
 }
 function persist(){try{sessionStorage.setItem('castle.visit-compare.v1',JSON.stringify(slots.map(x=>x.id)));}catch{}}
 function textValue(x){return typeof x==='string'?x.trim():typeof x==='number'&&Number.isFinite(x)?String(x):Array.isArray(x)?x.filter(y=>typeof y==='string'&&y.trim()).join(' ／ '):''}
 function link(root,label,url){try{const u=new URL(url);if(u.protocol!=='https:')return;const a=el('a',label);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';root.append(a);}catch{}}
 function field(value,source='',label='出典 ↗'){return {value:textValue(value),source,label};}
 function openEntry(item){
  dlg.close();if($('#list').open)$('#list').close();
  if(item.m){museums.detail(item.c);return;}
  if(typeof item.c.id==='string'){window.CASTLE_PREMIUM.detail(item.c);return;}
  choose(item.c,true);fillDetails(item.c,groups[item.c.group]);
 }
 function toggle(c,m=false){
  if(!c)return;const id=key(c,m),i=slots.findIndex(x=>x.id===id);
  if(i>=0)slots.splice(i,1);
  else if(slots.length<cap)slots.push(loadCatalogue().get(id)||{id,c,m});
  else{ $('#vc-status').textContent='比較は4件までです。いずれかを外してください。';return; }
  persist();render();
 }
 function show(c=null,m=false){
  if(c&&!slots.some(x=>x.id===key(c,m))){if(slots.length<cap){slots.push(loadCatalogue().get(key(c,m))||{id:key(c,m),c,m});persist();}}
  $('#vc-query').value='';$('#vc-date').value=$('#vc-date').value||localDay();render();if(!dlg.open)dlg.showModal();
  if(c&&!slots.some(x=>x.id===key(c,m)))$('#vc-status').textContent='比較は4件までです。いずれかを外してから追加してください。';
 }
 function type(item){return item.m?museums.siteLabel(item.c):(groups[item.c.group]||'追加城郭');}
 function pos(item){return item.m?museums.valid(item.c):validExtra(item.c);}
 function info(item,first){
  const {c,m}=item,b=guide.beginner(c),h=m?null:guide.history(c),a=h?.addition||{},d=m?c:RESEARCH[c.id]||{},r=m?null:guide.access(c),date=$('#vc-date').value||localDay(),official=d.official||c.official||'',closed=d.closed||a.closed||'',hours=d.hours||a.hours||'',fee=d.fee||a.fee||'';
  let visitDate=field('登録された見学日条件なし');
  try{const cal=window.CASTLE_CALENDAR.evaluate(d,date,m?c.region!=='eu':c.group!==3);const labels={closed:'休館条件に該当',warning:'注意・要確認',unknown:'要確認',clear:'登録休館条件に該当なし（営業保証ではない）'};visitDate=field([labels[cal.state]||'要確認',cal.reason,...(cal.active||[]).map(x=>x.text)].filter(Boolean).join(' ／ '),(cal.active||[]).find(x=>x.source)?.source||official);}catch{}
  const km=pos(item)&&pos(first)?guide.distanceKm(first.c,c):Infinity;
  return [
   field([c.area,c.place,c.kind||a.kind||type(item)].filter(Boolean).join(' ／ ')),
   field([b.label,b.reason,b.checked?'個別確認日：'+b.checked:''].filter(Boolean).join(' ／ '),b.source),
   field(m?d.access||'': [r.label,r.route,r.detail].filter(Boolean).join(' ／ '),m?d.accessSource||official:r.source),
   field(Number.isFinite(km)?item.id===first.id?'基準地点':km<1?'約 '+Math.round(km*1000)+' m':'約 '+km.toFixed(1)+' km':'座標未収録のため比較不可'),
   visitDate,
   field(hours,d.hoursSource||official),
   field(closed,d.closedSource||official),
   field(fee,d.feeSource||official),
   field([d.notice,d.status,a.visitStatus].map(textValue).filter(Boolean).join(' ／ '),d.noticeSource||a.visitStatusSource||official),
   field(m?d.exhibits:a.highlights||c.highlights,m?official:a.highlightsSource||a.historySource||c.historySource),
   field(m?'施設の訪問記録には非対応':(typeof c.id==='string'?window.CASTLE_PREMIUM.isVisited(c):visited(c))?'訪問済み':'未訪問'),
   field(official?'施設・自治体の公式案内':'登録されている個別資料',official||c.historySource||c.positionSource||c.sources?.[0]||c.source)
  ];
 }
 const labels=['所在地・種類','初心者向け判定','交通・徒歩負担','最初の地点からの直線距離','指定日の公開条件','開館・公開時間','定休日','料金','公開制限・注意','見どころ','訪問記録','参照資料'];
 function renderResults(){
  const root=$('#vc-results');root.replaceChildren();const q=norm($('#vc-query').value.trim()),terms=q.split(/\s+/).filter(Boolean);
  if(!terms.length){root.append(el('p','城名・史跡名・地域名を入力して比較候補を探せます。','detail-note'));return;}
  const rows=[...loadCatalogue().values()].filter(x=>terms.every(t=>x.terms.includes(t))).sort((a,b)=>Number(b.name===q)-Number(a.name===q)||Number(b.name.startsWith(q))-Number(a.name.startsWith(q))||a.c.name.localeCompare(b.c.name,'ja'));
  $('#vc-found').textContent=rows.length+'件'+(rows.length>30?'（先頭30件）':'');
  for(const item of rows.slice(0,30)){const on=slots.some(x=>x.id===item.id),row=el('div',undefined,'vc-result'),copy=el('div');copy.append(el('strong',item.c.name),el('small',[item.c.area,type(item)].filter(Boolean).join(' ／ ')));const btn=action(on?'外す':'追加',()=>toggle(item.c,item.m));btn.setAttribute('aria-pressed',String(on));btn.setAttribute('aria-label',item.c.name+(on?'を比較から外す':'を比較に追加'));btn.disabled=!on&&slots.length>=cap;row.append(copy,btn);root.append(row);}
 }
 function render(){
  $('#vc-status').textContent=slots.length+' / '+cap+'件選択中';$('#vc-found').textContent='';$('#vc-clear').disabled=!slots.length;
  const root=$('#vc-table');root.replaceChildren();
  if(!slots.length){root.append(el('p','地図で選んだ場所、または検索結果から最大4件を追加してください。','detail-note'));renderResults();return;}
  const table=el('table'),head=el('thead'),hr=el('tr'),blank=el('th','比較項目');blank.scope='col';hr.append(blank);
  for(const item of slots){const th=el('th');th.scope='col';th.append(el('strong',item.c.name),el('small',type(item)));const b=action('外す',()=>toggle(item.c,item.m));b.setAttribute('aria-label',item.c.name+'を比較から外す');th.append(b);hr.append(th);}
  head.append(hr);table.append(head);const body=el('tbody'),all=slots.map(x=>info(x,slots[0]));
  labels.forEach((label,i)=>{const row=el('tr'),th=el('th',label);th.scope='row';row.append(th);for(const list of all){const f=list[i],td=el('td',f.value||'個別情報の収録なし');if(f.source)link(td,f.label,f.source);row.append(td);}body.append(row);});
  const bottom=el('tr'),th=el('th','詳細を確認');th.scope='row';bottom.append(th);
  for(const item of slots){const td=el('td');td.append(action('詳細を見る',()=>openEntry(item)));if(pos(item)){const u=item.m?museums.apple(item.c):window.CASTLE_ACCURACY.apple(item.c);link(td,'Appleマップ ↗',u);}bottom.append(td);}
  body.append(bottom);table.append(body);root.append(table);renderResults();
 }
 $('#vc-query').addEventListener('input',()=>{$('#vc-found').textContent='';renderResults();});
 $('#vc-date').addEventListener('change',render);$('#vc-close').onclick=()=>dlg.close();
 $('#vc-clear').onclick=()=>{slots=[];persist();render();};
 $('#vc-open').onclick=()=>show();$('#vc-list-open').onclick=()=>show();$('#vc-selected').onclick=()=>show(selectedMuseum||extraSelected||selected,!!selectedMuseum);$('#vc-full').onclick=$('#vc-selected').onclick;
 restore();
}
window.CASTLE_STARTUP_UPDATE.init(VERSION);initVisitCompare();
function initModeHub($,clearGesture,dismissMapSearch,setMapTools){
 const dlg=$('#mode-hub'),launchers=[$('#mode-hub-open'),$('#full-mode-hub-open')];
 if(!dlg||dlg.dataset.ready)return;
 dlg.dataset.ready='1';
 const syncExpanded=()=>{for(const b of launchers)b.setAttribute('aria-expanded',String(dlg.open));};
 const close=()=>{if(dlg.open)dlg.close();syncExpanded();};
 const open=()=>{clearGesture();dismissMapSearch(false);setMapTools(false);if(!dlg.open){if(dlg.dataset.primaryScreen)dlg.show();else dlg.showModal();dlg.scrollTop=0;}syncExpanded();};
 for(const b of launchers)b.addEventListener('click',open);
 $('#mode-hub-close').addEventListener('click',close);
 dlg.addEventListener('close',syncExpanded);
 dlg.addEventListener('click',e=>{const b=e.target.closest('button[data-mode-entry]');if(b&&dlg.contains(b)&&!b.disabled)close();},true);
 $('#mode-map').addEventListener('click',close);
 $('#mode-castle-list').addEventListener('click',()=>$('#list-open').click());

 // Primary destinations are page-sized non-modal screens, not stacked modal dialogs.
 // Keep the map mounted at the same dimensions to preserve its camera.
 const app=$('#app'),nav=$('#primary-nav'),destinations={search:['list','list-open'],learn:['history-library-dialog','history-library-open'],record:['journal','journal-open'],more:['mode-hub','mode-hub-open']};
 let activePage='map',activeScreen=null;
 const managed=new WeakSet(),inertMap=new Map();
 const paintPage=key=>{
  activePage=key;app.dataset.primaryPage=key;
  for(const b of nav.querySelectorAll('button')){if(b.id==='primary-'+key)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
  if(key!=='map'){for(const node of app.children){if(node===nav||node.tagName==='DIALOG'||inertMap.has(node))continue;inertMap.set(node,!!node.inert);node.inert=true;}}
  else{for(const [node,old] of inertMap)node.inert=old;inertMap.clear();}
 };
 const releaseScreen=()=>{
  const prior=activeScreen;activeScreen=null;
  if(prior){delete prior.dataset.primaryScreen;if(prior.open)prior.close();}
 };
 const showPrimary=key=>{
  if(key===activePage&&activeScreen?.open)return;
  releaseScreen();clearGesture();dismissMapSearch(false);setMapTools(false);
  if(key==='map'){paintPage('map');$('#atlas').focus({preventScroll:true});return;}
  const entry=destinations[key],screen=entry&&document.getElementById(entry[0]),launcher=entry&&document.getElementById(entry[1]);
  if(!screen||!launcher){paintPage('map');return;}
  // A previously opened secondary modal must not remain in the top layer.
  if(screen.open)screen.close();
  screen.dataset.primaryScreen=key;activeScreen=screen;
  if(!managed.has(screen)){
   managed.add(screen);
   screen.addEventListener('close',()=>{if(activeScreen!==screen||screen.open)return;activeScreen=null;delete screen.dataset.primaryScreen;paintPage('map');});
  }
  paintPage(key);
  try{launcher.click();if(!screen.open)throw Error('Primary screen failed to open');screen.scrollTop=0;}
  catch(e){console.error('[城アプリ] メニューの画面切り替え',e);releaseScreen();paintPage('map');}
 };
 for(const key of ['map',...Object.keys(destinations)])$('#primary-'+key).addEventListener('click',()=>showPrimary(key));
 $('#mode-prep-feature').addEventListener('click',()=>$('#unified-sync-open').click());
 paintPage('map');

 const prep=$('#offline-photo-panel');
 if(prep){const inputs={include:$('#offline-photo-include'),history:$('#travel-prep-history-include'),related:$('#travel-prep-related'),old:$('#travel-prep-old-include'),maps:$('#travel-prep-maps-include'),depth:$('#offline-photo-depth')};
  const presets={light:{include:true,history:false,related:false,old:false,maps:false,depth:'1'},standard:{include:true,history:true,related:true,old:true,maps:true,depth:'3'},full:{include:true,history:true,related:true,old:true,maps:true,depth:'6'}};
  const get=k=>k==='depth'?inputs[k].value:inputs[k].checked;
  const summary=()=>{const active=Object.keys(presets).find(k=>Object.entries(presets[k]).every(([n,v])=>get(n)===v));for(const b of prep.querySelectorAll('[data-prep-preset]')){b.setAttribute('aria-pressed',String(active===b.dataset.prepPreset));b.disabled=$('#offline-photo-stop').hidden===false;}const labels=[get('include')?'写真 最大'+get('depth')+'枚/地点':null,get('include')&&get('old')?'古写真':null,get('include')&&get('maps')?'案内図':null,get('history')?'歴史資料':null,get('related')&&(get('include')||get('history'))?'関連施設':null].filter(Boolean);$('#prep-preset-summary').textContent=(active?'':'カスタム：')+['アプリ・最新情報',...labels].join(' ／ ');};
  for(const b of prep.querySelectorAll('[data-prep-preset]'))b.addEventListener('click',()=>{if(!$('#offline-photo-stop').hidden)return;for(const [k,v] of Object.entries(presets[b.dataset.prepPreset])){if(k==='depth')inputs[k].value=v;else inputs[k].checked=v;}inputs.depth.dispatchEvent(new Event('change',{bubbles:true}));summary();});
  prep.addEventListener('change',summary);new MutationObserver(summary).observe($('#offline-photo-stop'),{attributes:true,attributeFilter:['hidden']});summary();
 }
}
initModeHub($,clearGesture,dismissMapSearch,setMapTools);
})();

/* Bundled history library: keep legacy updater's 64-file compatibility. */
'use strict';
(function main(collect,gaps,lessons){
 "use strict";
 const $=id=>document.getElementById(id),el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!=null)n.textContent=t;if(cls)n.className=cls;return n;},btn=(t,f,cls)=>{const n=el("button",t,cls);n.type="button";n.onclick=f;return n;},opt=(v,t)=>{const n=el("option",t);n.value=v;return n;},link=(t,u)=>{const a=el("a",t);a.href=u;a.target="_blank";a.rel="noopener noreferrer";return a;},norm=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/\s+/g,"");
 const K={castle:"城郭",battle:"古戦場",historic:"史跡",museum:"資料館"},WP={ja:"https://ja.wikipedia.org",en:"https://en.wikipedia.org"},base=new URL("./",location.href),prefix=new URL("__castle_history_article__/",base).href,cacheName="castle-history-library-v1:"+base.href,MAX=100000,MAXTOTAL=80*1024*1024,BATCH=40,MAX_BATCH=200;
 let batchSizes=null,batchTotal=0;let rows=[],byKey=new Map(),saved=new Set(),store=null,opening=null,mode="course",current=null,limit=60,busy=false,ctrl=null;
 let marks=new Set();try{marks=new Set(JSON.parse(localStorage.getItem("castle-history-marks")||"[]"));}catch{}
 const d=el("dialog",null,"history-library");d.id="history-library-dialog";d.setAttribute("aria-label","歴史の学習室");const head=el("header",null,"hl-head");head.append(el("h2","歴史の学習室"),btn("閉じる",()=>d.close()));const nav=el("nav",null,"hl-nav"),status=el("p","","hl-note"),body=el("div",null,"hl-body");status.setAttribute("role","status");d.append(head,nav,status,body);document.body.append(d);
 const tabs={course:"学習室",library:"史跡を調べる",saved:"保存資料",audit:"収録状況"},buttons={};for(const [k,t] of Object.entries(tabs)){buttons[k]=btn(t,()=>switchTo(k));nav.append(buttons[k]);}
 const q=el("input");q.type="search";q.placeholder="城名・人物・歴史用語";q.setAttribute("aria-label","歴史資料検索");q.maxLength=120;
 const region=el("select"),kind=el("select"),quality=el("select");region.setAttribute("aria-label","地域");kind.setAttribute("aria-label","種類");quality.setAttribute("aria-label","情報充実度");kind.append(opt("","全種類"),...Object.entries(K).map(([k,t])=>opt(k,t)));quality.append(opt("","すべて"),opt("sourced","出典付き歴史解説"),opt("missing","歴史解説・出典不足"),opt("mark","しおり"));
 const say=t=>status.textContent=t,online=()=>navigator.onLine!==false,keyURL=k=>prefix+encodeURIComponent(k);
 function initRows(){const prev=region.value;rows=collect(window);byKey=new Map(rows.map(r=>[r.key,r]));for(const r of rows){r.gaps=gaps(r);r.search=norm([r.name,r.area,r.address,r.era,r.designation,r.history,r.exhibits,r.highlights,...r.people,...r.related,...r.timeline.flat()].join(" "));}region.replaceChildren(opt("","全地域"),...[...new Set(rows.map(r=>r.area))].sort((a,b)=>a.localeCompare(b,"ja")).map(x=>opt(x,x)));region.value=prev||"";}
 async function load(){if(opening)return opening;opening=(async()=>{try{store=await caches.open(cacheName);saved=new Set((await store.keys()).filter(x=>x.url.startsWith(prefix)).map(x=>decodeURIComponent(x.url.slice(prefix.length))));return true;}catch{return false;}})();return opening;}
 const valid=x=>x&&typeof x.key==="string"&&Object.hasOwn(WP,x.lang)&&typeof x.title==="string"&&Number.isSafeInteger(x.revid)&&x.revid>0&&Array.isArray(x.sections)&&x.sections.length<=100&&x.sections.every(s=>typeof s.title==="string"&&typeof s.text==="string")&&x.sections.reduce((n,s)=>n+s.text.length,0)<=MAX;
 async function read(key){if(!await load())return null;try{const r=await store.match(keyURL(key)),x=r&&await r.json();if(valid(x)&&x.key===key)return x;saved.delete(key);return null;}catch{return null;}}
 async function initBatchSizes(){batchSizes=new Map();batchTotal=0;const keys=(await store.keys()).filter(r=>r.url.startsWith(prefix));for(let i=0;i<keys.length;i+=8)await Promise.all(keys.slice(i,i+8).map(async req=>{const r=await store.match(req);if(!r)return;const n=Number(r.headers.get("x-history-bytes"))||(await r.arrayBuffer()).byteLength;batchSizes.set(req.url,n);batchTotal+=n;}));}
 async function persist(x){if(!valid(x)||!byKey.has(x.key)||!await load())throw Error("端末保存を利用できません");const raw=JSON.stringify(x),bytes=new TextEncoder().encode(raw).length,k=keyURL(x.key),temp=!batchSizes;if(temp)await initBatchSizes();try{const prior=batchSizes.get(k)||0;if(batchTotal-prior+bytes>MAXTOTAL)throw Error("保存上限80MBに到達");await store.put(k,new Response(raw,{headers:{"content-type":"application/json","x-history-bytes":String(bytes)}}));batchTotal+=bytes-prior;batchSizes.set(k,bytes);saved.add(x.key);}finally{if(temp)batchSizes=null;}}
 function refresh(){for(const b of d.querySelectorAll("[data-net]"))b.disabled=busy||!online();for(const b of d.querySelectorAll("[data-stop]"))b.hidden=!busy;}
 function net(t,f){const b=btn(t,f);b.dataset.net="1";b.disabled=busy||!online();return b;}
 function stop(){const b=btn("中止",()=>ctrl?.abort());b.dataset.stop="1";b.hidden=!busy;return b;}
 function begin(){if(busy||!online())return null;const c=navigator.connection;if(c?.type==="cellular"||c?.saveData){say("モバイル通信・節約モードです。Wi-Fiで取得してください。");return null;}busy=true;ctrl=new AbortController();refresh();return ctrl;}
 function end(){busy=false;ctrl=null;refresh();}
 async function api(host,params,signal){const queue=window.CASTLE_MEDIA_NETWORK;return queue?queue.run(()=>apiRaw(host,params,signal),signal):apiRaw(host,params,signal);}
 async function apiRaw(host,params,signal){const u=new URL("/w/api.php",host);for(const [k,v] of Object.entries({format:"json",formatversion:2,origin:"*",maxlag:5,...params}))u.searchParams.set(k,String(v));const c=new AbortController(),abort=()=>c.abort(),timer=setTimeout(abort,20000);if(signal.aborted)abort();else signal.addEventListener("abort",abort,{once:true});try{const r=await fetch(u,{credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",signal:c.signal});if(!r.ok){if([429,503].includes(r.status))window.CASTLE_MEDIA_NETWORK?.pause(r);throw Error("HTTP "+r.status);}if(Number(r.headers.get("content-length"))>4000000)throw Error("応答サイズ超過");let raw="";if(r.body?.getReader){const reader=r.body.getReader(),dec=new TextDecoder();let bytes=0;try{for(;;){const v=await reader.read();if(v.done)break;bytes+=v.value.byteLength;if(bytes>4000000)throw Error("応答サイズ超過");raw+=dec.decode(v.value,{stream:true});}raw+=dec.decode();}finally{try{await reader.cancel()}catch{}reader.releaseLock();}}else{raw=await r.text();if(raw.length>4000000)throw Error("応答サイズ超過");}const j=JSON.parse(raw);if(j.error){if(/maxlag|ratelimited/i.test(j.error.code||""))window.CASTLE_MEDIA_NETWORK?.pause(r);throw Error(j.error.code||"取得エラー");}return j;}finally{clearTimeout(timer);signal.removeEventListener("abort",abort);}}
 async function lookup(lang,title,signal){const j=await api(WP[lang],{action:"query",prop:"pageprops|revisions|extracts|coordinates",redirects:1,ppprop:"wikibase_item|disambiguation",rvprop:"ids|timestamp",exintro:1,explaintext:1,exchars:350,colimit:1,titles:title},signal);return (j.query?.pages||[]).filter(p=>!p.missing&&!p.invalid&&p.ns===0&&!Object.hasOwn(p.pageprops||{},"disambiguation")&&Number.isSafeInteger(p.revisions?.[0]?.revid)).map(p=>({lang,title:p.title,pageid:p.pageid,revid:p.revisions[0].revid,modified:p.revisions[0].timestamp,qid:p.pageprops?.wikibase_item||"",lead:p.extract||"",coordinate:p.coordinates?.[0]}));}
 async function exact(r,signal){if(!r.qid)return null;const j=await api("https://www.wikidata.org",{action:"wbgetentities",ids:r.qid,props:"sitelinks",sitefilter:"jawiki|enwiki"},signal);for(const lang of ["ja","en"]){const t=j.entities?.[r.qid]?.sitelinks?.[lang+"wiki"]?.title;if(t){const p=(await lookup(lang,t,signal)).find(p=>p.qid===r.qid);if(p)return p;}}return null;}
 function extract(html){if(typeof html!=="string")throw Error("本文形式不正");const tmp=document.createElement("template");tmp.innerHTML=html;const root=tmp.content;root.querySelectorAll("script,style,iframe,object,embed,table,figure,form,.reference,.reflist,.mw-editsection,.navbox,.metadata,.noprint,.hatnote,.infobox").forEach(n=>n.remove());const sections=[];let s={title:"概要",text:""},n=0,truncated=false;const flush=()=>{if(s.text.trim())sections.push({...s,text:s.text.trim()});};for(const e of root.querySelectorAll("h2,h3,h4,p,li,dd")){if(e.closest("li")&&e.tagName!=="LI"||e.tagName==="LI"&&e.querySelector("ul,ol"))continue;const t=(e.textContent||"").replace(/\s+/g," ").trim();if(!t)continue;if(/^H[234]$/.test(e.tagName)){flush();s={title:t.slice(0,300),text:""};if(sections.length>=99){truncated=true;break;}continue;}if(n+t.length+2>MAX){truncated=true;break;}s.text+=(s.text?"\n\n":"")+t;n+=t.length+2;}flush();if(!sections.length)throw Error("保存対象本文なし");return {sections,truncated};}
 const articleTransfers=new WeakMap();
 async function fetchArticle(r,p,signal){let cache=articleTransfers.get(signal);if(!cache){cache=new Map();articleTransfers.set(signal,cache);}const id=p.lang+":"+p.pageid+":"+p.revid;let pending=cache.get(id);if(!pending){pending=(async()=>{const j=await api(WP[p.lang],{action:"parse",oldid:p.revid,prop:"text|revid",disableeditsection:1,disablelimitreport:1},signal),a=j.parse;if(!a||a.revid!==p.revid||a.pageid!==p.pageid)throw Error("記事の識別子または版が不一致");return extract(a.text);})();cache.set(id,pending);if(cache.size>40)cache.delete(cache.keys().next().value);}let content;try{content=await pending;}catch(e){if(cache.get(id)===pending)cache.delete(id);throw e;}if(signal.aborted)throw Error("中止");return {key:r.key,lang:p.lang,title:p.title,pageid:p.pageid,revid:p.revid,qid:p.qid,savedAt:new Date().toISOString(),...content};}
 async function download(r,p,signal){await persist(await fetchArticle(r,p,signal));}

 async function lookupPack(targets,signal){
  const ids=[...new Set(targets.map(r=>r.qid))],matches=new Map();if(!ids.length)return matches;
  const e=await api("https://www.wikidata.org",{action:"wbgetentities",ids:ids.join("|"),props:"sitelinks",sitefilter:"jawiki|enwiki"},signal);
  for(const lang of ["ja","en"]){
   const pending=ids.filter(id=>!matches.has(id)).map(id=>e.entities?.[id]?.sitelinks?.[lang+"wiki"]?.title).filter(Boolean);
   if(!pending.length)continue;
   const j=await api(WP[lang],{action:"query",prop:"pageprops|revisions",redirects:1,ppprop:"wikibase_item|disambiguation",rvprop:"ids|timestamp",titles:[...new Set(pending)].join("|")},signal);
   for(const p of j.query?.pages||[]){const qid=p.pageprops?.wikibase_item;if(ids.includes(qid)&&!p.missing&&!p.invalid&&p.ns===0&&!Object.hasOwn(p.pageprops||{},"disambiguation")&&Number.isSafeInteger(p.revisions?.[0]?.revid))matches.set(qid,{lang,title:p.title,pageid:p.pageid,revid:p.revisions[0].revid,qid});}
  }
  return matches;
 }
 async function syncPack({keys=null,signal,onProgress=()=>{},limit=BATCH}={}){
  if(busy)return {ok:false,status:"歴史資料の別の取得が実行中"};
  const c=begin();if(!c)return {ok:false,status:"通信状態を確認してください"};
  const cancel=()=>c.abort();if(signal?.aborted)cancel();else signal?.addEventListener("abort",cancel,{once:true});
  let ok=0,existing=0,miss=0,fail=0,done=0,targets=[],remaining=0;
  try{
   initRows();if(!await load())throw Error("端末保存を利用できません");
   const eligible=rows.filter(r=>r.qid&&(!keys||keys.has(r.key)));
   let attempts={};try{attempts=JSON.parse(localStorage.getItem("castle-history-pack-attempts-v1")||"{}")||{};}catch{}const queued=eligible.filter(r=>!saved.has(r.key)&&(!attempts[r.key]||Date.now()-Number(attempts[r.key])>=86400000)).sort((a,b)=>(Number(attempts[a.key])||0)-(Number(attempts[b.key])||0));
   const stale=[];if(queued.length<limit){for(const r of eligible){if(c.signal.aborted)break;if(!saved.has(r.key))continue;const x=await read(r.key);if(!x||Date.now()-Date.parse(x.checkedAt||x.savedAt)>30*86400000)stale.push(r);if(stale.length>=limit-queued.length)break;}}
   targets=[...queued,...stale].slice(0,Math.min(MAX_BATCH,limit));remaining=Math.max(0,queued.length-targets.filter(r=>!saved.has(r.key)).length);
   if(c.signal.aborted)throw Error("中止");
   if(!targets.length){const remaining=eligible.filter(r=>!saved.has(r.key)).length;return {ok:remaining===0,status:remaining?"再照合待ち "+remaining+"件（保存済み情報を利用）":"照合済み候補は保存済み（対象 "+eligible.length+"件）",remaining};}
   onProgress("記事識別子を一括照合中："+targets.length+"件");
   await initBatchSizes();let halt=false;
   for(let offset=0;offset<targets.length&&!halt&&!c.signal.aborted;offset+=40){
    const group=targets.slice(offset,offset+40);const matches=await lookupPack(group,c.signal);
    for(let i=0;i<group.length&&!halt&&!c.signal.aborted;i+=6){
     const batch=group.slice(i,i+6),results=await Promise.allSettled(batch.map(async r=>{
      const p=matches.get(r.qid);if(!p)return {missing:true};
      const old=saved.has(r.key)?await read(r.key):null;if(old&&old.revid===p.revid&&old.qid===p.qid)return {unchanged:{...old,checkedAt:new Date().toISOString()}};
      return {article:await fetchArticle(r,p,c.signal)};
     }));
     for(let j=0;j<batch.length&&!c.signal.aborted;j++){const r=batch[j],out=results[j];try{
       if(out.status==='rejected')throw out.reason;
       if(out.value.missing){miss++;attempts[r.key]=Date.now();}
       else if(out.value.unchanged){await persist(out.value.unchanged);existing++;delete attempts[r.key];}
       else{await persist(out.value.article);ok++;delete attempts[r.key];}
      }catch(e){fail++;if(/429|503|maxlag|上限|quota/i.test(String(e?.name)+' '+String(e?.message)))halt=true;}
      done++;onProgress("歴史資料 "+done+"/"+targets.length+"件：新規・更新 "+ok+"／既存 "+existing+"／一致なし "+miss+"／失敗 "+fail);
     }
     try{localStorage.setItem("castle-history-pack-attempts-v1",JSON.stringify(attempts));}catch{}
    }
   }
   try{localStorage.setItem("castle-history-pack-attempts-v1",JSON.stringify(attempts));}catch{}remaining=eligible.filter(r=>!saved.has(r.key)).length;return {ok:!c.signal.aborted&&fail===0&&miss===0&&done===targets.length&&remaining===0,status:(c.signal.aborted?"中止：":"")+"保存・更新 "+ok+"件／既存 "+existing+"件／一致なし "+miss+"件／失敗 "+fail+"件／今回未処理 "+(targets.length-done)+"件／未保存の次回候補 "+remaining+"件",remaining};
  }catch(e){return {ok:false,status:"歴史資料："+String(e.message||e).slice(0,120)+"。保存済みは維持。"};}
  finally{batchSizes=null;signal?.removeEventListener("abort",cancel);end();if(d.open&&!current&&["library","saved"].includes(mode))renderList();}
 }
 function field(root,t,v,u){if(!v)return;const a=el("section",null,"hl-section");a.append(el("h3",t),el("p",v));if(u)a.append(link("出典を確認（通信時）",u));root.append(a);}
 function renderArticle(root,r,x){const a=el("section",null,"hl-section");a.append(el("h3","保存済み参考記事："+x.title),el("p","Wikipedia "+(x.lang==="ja"?"日本語":"英語")+"版／参照版 "+x.revid+"／保存 "+new Date(x.savedAt).toLocaleDateString("ja-JP"),"hl-note"),el("p","公式・学術資料と別枠の参考情報です。原文から見出し・本文を抽出し、表、画像、脚注等を省略。"+(x.truncated?" 容量制限により一部省略。":""),"hl-note"));const links=el("div",null,"hl-actions");links.append(link("参照版",WP[x.lang]+"/w/index.php?oldid="+x.revid),link("執筆者・編集履歴",WP[x.lang]+"/w/index.php?title="+encodeURIComponent(x.title)+"&action=history"),link("CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"));a.append(links);for(const [i,s] of x.sections.entries()){const z=el("details");z.open=i===0;z.append(el("summary",s.title),...s.text.split("\n\n").map(p=>el("p",p)));a.append(z);}a.append(btn("保存記事を削除",async()=>{if(busy||!confirm("この参考記事の端末保存だけを削除しますか？"))return;try{await store.delete(keyURL(r.key));saved.delete(r.key);detail(r.key);}catch{say("削除失敗");}}));root.append(a);}
 async function detail(key){siteLectureSerial++;stopLecture();const r=byKey.get(key);if(!r)return;current=key;body.replaceChildren();const top=el("div",null,"hl-actions"),mark=btn(marks.has(key)?"しおり済み":"しおりに追加",()=>{if(marks.has(key))marks.delete(key);else marks.add(key);try{localStorage.setItem("castle-history-marks",JSON.stringify([...marks]));}catch{}mark.textContent=marks.has(key)?"しおり済み":"しおりに追加";});top.append(btn("‹ 一覧",()=>renderList()),mark);body.append(top,el("p",r.area+" ／ "+K[r.kind],"hl-note"),el("h2",r.name));mountRelated(body,r,r.kind);field(body,"所在地",r.address||r.area);field(body,"時代・区分",[r.era,r.designation].filter(Boolean).join(" ／ "));if(r.history)field(body,r.historySource?"個別解説（出典あり）":"参考解説（出典未確認）",r.history,r.historySource);else body.append(el("p","この地点の個別歴史解説は未収録。台帳情報を史実確認済みとは数えません。","hl-note"));
 if(r.timeline.length){const a=el("section",null,"hl-section");a.append(el("h3","個別年表"));for(const [t,v] of r.timeline){const z=el("div",null,"hl-event");z.append(el("strong",t),el("span",v));a.append(z);}a.append(r.timelineSource?link("年表出典",r.timelineSource):el("p","年表出典未確認","hl-note"));body.append(a);}
 field(body,"関係人物・城主",r.people.join(" ／ "));field(body,"関連する名称・場所",r.related.join(" ／ "));field(body,r.kind==="museum"?"展示・収蔵資料":"文化財台帳の記載",r.exhibits);field(body,"見どころ",r.highlights);field(body,"訪問案内",[r.visit,r.hours,r.closed&&"休館："+r.closed,r.fee&&"料金："+r.fee].filter(Boolean).join("\n"));
 if(r.sources.length){const a=el("details",null,"hl-section");a.append(el("summary","出典・参照資料（"+r.sources.length+"件）"));for(const u of r.sources){const p=el("p");p.append(link(u,u));a.append(p);}if(r.checked)a.append(el("p","データ記載の確認日："+r.checked,"hl-note"));body.append(a);}
 const rel=rows.filter(x=>x.key!==key&&(r.people.length&&x.people.some(p=>r.people.includes(p))||r.related.includes(x.name)||x.related.includes(r.name))).slice(0,12);if(rel.length){const a=el("section",null,"hl-section");a.append(el("h3","関係人物・名称からたどる"));for(const x of rel)a.append(btn(x.name,()=>detail(x.key)));body.append(a);}
 const area=el("div");body.append(area);const cached=await read(key);if(current!==key||!area.isConnected)return;if(cached)renderArticle(area,r,cached);else if(!r.history||!r.historySource||!r.timeline.length){const auto=el("section",null,"hl-section");area.append(auto);window.CASTLE_WIKI_LIVE?.mountAutoReference?.(auto,{id:r.id,name:r.name,area:r.area,place:r.address,positionQid:r.qid,lat:r.lat,lon:r.lon,group:r.kind==="castle"?1:0},["history"]);}
 const a=el("details",null,"hl-section");a.append(el("summary",cached?"参考記事を更新する":"参考記事を事前保存する"),el("p","記事名が同じでも別地点の場合があるので内容を照合し、確認後に保存します。保存後は本文も圏外で読めます。","hl-note"));const title=el("input");title.type="search";title.value=r.name;title.maxLength=180;title.setAttribute("aria-label","記事名");const lang=el("select");lang.append(opt("ja","日本語"),opt("en","英語"));const preview=el("div");
 function candidate(p){preview.replaceChildren(el("h3",p.title),el("p",p.lead),el("p","識別子："+(p.qid||"不明")+" ／ 版："+p.revid,"hl-note"),link("記事を確認",WP[p.lang]+"/w/index.php?oldid="+p.revid));if(r.lat!==null&&Number.isFinite(p.coordinate?.lat)&&Number.isFinite(p.coordinate?.lon))preview.append(el("p","地点："+r.lat.toFixed(3)+","+r.lon.toFixed(3)+" ／ 記事："+p.coordinate.lat.toFixed(3)+","+p.coordinate.lon.toFixed(3),"hl-note"));preview.append(net("この地点の記事として保存",async()=>{if(!confirm(r.name+" に「"+p.title+"」を関連付けて保存しますか？"))return;const c=begin();if(!c)return;try{say("本文取得中");await download(r,p,c.signal);say("本文保存完了。オフラインで利用可能。");if(current===key)detail(key);}catch(e){say("保存失敗："+e.message);}finally{end();}}));}
 async function find(useId){if(!useId&&!title.value.trim()){say("記事名を入力してください。");return;}const c=begin();if(!c)return;preview.replaceChildren(el("p","照合中…"));try{const p=useId?await exact(r,c.signal):(await lookup(lang.value,title.value.trim(),c.signal))[0];if(current!==key)return;if(p)candidate(p);else preview.replaceChildren(el("p","記事を特定できません。別の名称で検索してください。"));}catch(e){preview.replaceChildren(el("p","取得失敗："+e.message));}finally{end();}}
 a.append(title,lang,net("記事名で照合",()=>find(false)));if(r.qid)a.append(net("登録識別子で照合",()=>find(true)));a.append(stop(),preview);area.append(a);refresh();body.scrollTop=0;}
 function filtered(){const words=q.value.trim().split(/\s+/).map(norm).filter(Boolean);return rows.filter(r=>(!region.value||r.area===region.value)&&(!kind.value||r.kind===kind.value)&&(mode!=="saved"||saved.has(r.key))&&(!quality.value||quality.value==="sourced"&&r.history&&r.historySource||quality.value==="missing"&&r.kind!=="museum"&&(!r.history||!r.historySource)||quality.value==="mark"&&marks.has(r.key))&&words.every(w=>r.search.includes(w)));}
 function renderList(){current=null;body.replaceChildren();const filters=el("div",null,"hl-filter");filters.append(q,region,kind,quality);body.append(filters);const rs=filtered();body.append(el("p",rs.length.toLocaleString("ja-JP")+"件 ／ 出典付き解説 "+rs.filter(r=>r.history&&r.historySource).length+"件 ／ 本文保存 "+rs.filter(r=>saved.has(r.key)).length+"件","hl-note"));
 if(mode==="library"){const actions=el("div",null,"hl-actions"),queue=rs.filter(r=>r.qid&&!saved.has(r.key));actions.append(net("選択範囲の参考記事を一括保存（最大40件）",async()=>{const keys=new Set(filtered().map(r=>r.key));if(!confirm("照合済み候補から最大40件の本文を取得します。Wi-Fi接続を確認してください。"))return;const result=await syncPack({keys,onProgress:say});say(result.status);}),stop(),el("p","登録識別子付き未保存候補："+queue.length+"件。識別子なしは個別照合。端末保存上限80MB。","hl-note"));body.append(actions);}
 const list=el("div",null,"hl-list");for(const r of rs.slice(0,limit)){const b=btn("",()=>detail(r.key),"hl-row");b.append(el("strong",r.name),el("span",r.area+"・"+K[r.kind]),el("small",(r.history&&r.historySource?"出典付き歴史解説":r.history?"出典未確認の解説":r.kind==="museum"?"施設情報":"台帳情報")+(saved.has(r.key)?" ／ 本文保存済み":"")));list.append(b);}if(!rs.length)list.append(el("p","一致する地点なし。検索条件を変更してください。"));if(rs.length>limit)list.append(btn("さらに表示",()=>{limit+=60;renderList();}));body.append(list);refresh();}

 const COURSE_GROUPS=["歴史の入り口","原始・古代","武士の時代","戦国・天下統一","江戸時代","近代・現代"],COURSE_REFS=[["国立歴史民俗博物館・総合展示","https://www.rekihaku.ac.jp/exhibitions/"],["国立歴史民俗博物館・先史・古代","https://www.rekihaku.ac.jp/exhibitions/room1/"],["国立歴史民俗博物館・中世","https://www.rekihaku.ac.jp/exhibitions/room2/"],["国立歴史民俗博物館・近世","https://www.rekihaku.ac.jp/exhibitions/room3/"],["国立公文書館・デジタル展示一覧","https://www.archives.go.jp/exhibition/past.html"],["国立公文書館・徳川家康関係資料","https://www.archives.go.jp/exhibition/digital/ieyasu/data.html"],["国立歴史民俗博物館・近代","https://www.rekihaku.ac.jp/exhibitions/room5/"],["国立歴史民俗博物館・現代","https://www.rekihaku.ac.jp/exhibitions/room6/"],["国立国会図書館・近代日本人の肖像","https://www.ndl.go.jp/portrait/index.html"],["国立国会図書館・日本国憲法の制定年表","https://www.ndl.go.jp/constitution/etc/history.html"]],COURSE_KEY="castle-history-classroom-v1";
 function courseProgress(raw,list){const ids=new Set(list.map(l=>l.id));return {read:[...new Set(Array.isArray(raw?.read)?raw.read.filter(x=>ids.has(x)):[])],correct:[...new Set(Array.isArray(raw?.correct)?raw.correct.filter(x=>ids.has(x)):[])],last:ids.has(raw?.last)?raw.last:""};}
 function courseResume(p,list){return list.find(l=>l.id===p.last&&!p.read.includes(l.id))||list.find(l=>!p.read.includes(l.id))||list.find(l=>l.id===p.last)||list[0];}
 let study=courseProgress(null,lessons),studyNotice="";try{study=courseProgress(JSON.parse(localStorage.getItem(COURSE_KEY)||"null"),lessons);}catch{}
 function saveStudy(){try{localStorage.setItem(COURSE_KEY,JSON.stringify(study));studyNotice="";}catch{studyNotice="端末に進捗を保存できません。現在の画面内で学習を続けられます。";}}
 function markStudy(id,correct=false){if(!study.read.includes(id))study.read.push(id);if(correct&&!study.correct.includes(id))study.correct.push(id);saveStudy();}
 function studyHeading(){const p=el("progress");p.max=lessons.length;p.value=study.read.length;p.setAttribute("aria-label","講座の読了進捗");const line=el("div",null,"hl-study-progress");line.append(el("strong","学習進捗 "+study.read.length+" / "+lessons.length+" 講座"),el("small","確認問題 正解 "+study.correct.length+" / "+lessons.length),p);if(studyNotice)line.append(el("p",studyNotice,"hl-note"));return line;}
 function studySearch(name){q.value=name;region.value="";kind.value="";quality.value="";switchTo("library");const exact=rows.filter(r=>norm(r.name)===norm(name));if(exact.length===1)detail(exact[0].key);}

 const STORY_SOURCES=[["みどり市岩宿博物館・岩宿遺跡について","https://www.city.midori.gunma.jp/iwajuku/1003480.html"],["みどり市・相澤忠洋氏とは","https://www.city.midori.gunma.jp/shisei/20th-anniversary/1006044/1006138.html"],["青森県・三内丸山遺跡とは","https://sannaimaruyama.pref.aomori.jp/about/iseki/"],["吉野ヶ里歴史公園・北墳丘墓","https://www.yoshinogari.jp/introduction/restore/kitafunkyubo/"],["吉野ヶ里歴史公園・甕棺墓列","https://www.yoshinogari.jp/introduction/restore/kamekanboretsu/"],["行田市・武蔵埼玉稲荷山古墳出土品","https://www.city.gyoda.lg.jp/soshiki/shougaigakusyubu/bunkazaihogo/gyomu/rekishi_bunkazai/1/2313.html"],["太宰府市・指定文化財（史跡）","https://www.city.dazaifu.lg.jp/site/bunkazai/2379.html"],["奈良文化財研究所・木簡庫（長屋王邸の荷札）","https://mokkanko.nabunken.go.jp/ja/6AFITD11000101"],["ユネスコ・世界の記憶『御堂関白記』","https://www.unesco.org/en/memory-world/midokanpakuki-original-handwritten-diary-fujiwara-no-michinaga"],["鎌倉市・史跡永福寺跡","https://www.city.kamakura.kanagawa.jp/treasury/yohukuji_cg.html"],["皇居三の丸尚蔵館・蒙古襲来絵詞","https://collection.shozokan.nich.go.jp/object/SZK002942"],["文化遺産オンライン・後醍醐天皇宸翰消息","https://online.bunka.go.jp/heritages/detail/533011"],["文化庁・花園天皇宸翰御置文","https://online.bunka.go.jp/db/heritages/detail/157368"],["米沢市上杉博物館・上杉本洛中洛外図屏風","https://www.denkoku-no-mori.yonezawa.yamagata.jp/rakuchyu_rakugai.htm"],["京都市・西陣碑","https://www2.city.kyoto.lg.jp/somu/rekishi/fm/ishibumi/html/ka064.html"],["国立公文書館・朽木家古文書","https://www.digital.archives.go.jp/pickup/71/80"],["西之表市・鉄砲伝来の縁と交流","https://www.city.nishinoomote.lg.jp/admin/soshiki/soumuka/hishokouhou/kouhou/shisei_mado/sityoudokugenbacknumber/4535.html"],["国立公文書館・徳川家康朱印状など","https://www.archives.go.jp/exhibition/kangai_01.html"],["国立公文書館・家康の病","https://www.archives.go.jp/exhibition/digital/ieyasu/contents6_02/"],["国立公文書館・千年の松","https://www.archives.go.jp/exhibition/digital/daimyou/contents/11.html"],["国立公文書館・むさしあぶみ","https://www.archives.go.jp/exhibition/digital/tenkataihen/fire/contents/35/index.html"],["長崎市・出島和蘭商館跡","https://www.city.nagasaki.lg.jp/page/1071.html"],["長崎市・出島の形の由来","https://www.city.nagasaki.lg.jp/nagazine/hakken0311/"],["国立国会図書館・珍禽奇獣の舶来","https://www.ndl.go.jp/nature/c5"],["香取市・伊能忠敬関係資料","https://www.city.katori.lg.jp/culture_sport/bunkazai/isan/isan_vol041-050.html"],["国立公文書館・黒船と開国","https://www.archives.go.jp/exhibition/digital/bakumatsu/contents/category03.html"],["国立公文書館・廃藩置県が断行される","https://www.archives.go.jp/ayumi/kobetsu/m04_1871_04.html"],["国立公文書館・全国を3府73県に","https://www.archives.go.jp/exhibition/digital/henbou/contents/09.html"],["国立公文書館・明治の学び 年表","https://www.archives.go.jp/exhibition/digital/meiji/history.html"],["国立国会図書館・鉄道が変えた時間感覚","https://www.ndl.go.jp/kaleido/entry/32/2.html"],["国立国会図書館・鉄道開業前夜","https://www.ndl.go.jp/kaleido/entry/32/1.html"],["国立国会図書館・史料にみる日本の近代 年表","https://www.ndl.go.jp/modern/utility/chronology.html"],["国立国会図書館・米騒動","https://www.ndl.go.jp/modern/cha3/description06.html"],["広島市・原爆ドーム略年表","https://www.city.hiroshima.lg.jp/atomicbomb-peace/1036658/1021107/1015126.html"],["国立国会図書館・日本国憲法の誕生 年表","https://www.ndl.go.jp/constitution/etc/history.html"],["国立公文書館・東海道新幹線の建設","https://www.archives.go.jp/exhibition/digital/high-growth/contents/14/index02.html"],["国立公文書館・1964年の日本","https://www.archives.go.jp/exhibition/haruaki_03_haru.html"],["国立公文書館・新潟地震","https://www.archives.go.jp/exhibition/digital/saigai/contents/06_220.html"],["広島市・原爆ドームの保存工事","https://www.city.hiroshima.lg.jp/faq/atomicbomb-peace/1001611/1002362.html"],["国立公文書館・歴史と物語 年表","https://www.archives.go.jp/exhibition/digital/rekishitomonogatari/history01.html"],["国立公文書館・高度成長政策の展開","https://www.archives.go.jp/exhibition/digital/high-growth/policy.html"],["西之表市・史跡と文化財","https://www.city.nishinoomote.lg.jp/kanko/goaround/8714.html"],["広島市・原爆ドーム特別史跡指定","https://www.city.hiroshima.lg.jp/tourism-culture/history/1021438/1049769/1050342/index.html"],["文化庁・上杉本洛中洛外図屏風","https://online.bunka.go.jp/heritages/detail/47441/3"],["長崎市・出島の生活と商館日記","https://www.city.nagasaki.lg.jp/nagazine/hakken/hakken1710/index.html"]],HISTORY_STORIES=[{"lesson":"method","id":"scroll-evidence","period":"13世紀の絵巻","title":"絵に描かれたことも、そのまま史実とは限らない","body":"蒙古襲来絵詞は鎌倉武士・竹崎季長を中心とする元寇の絵巻です。ただし現在の絵巻には、場面の順序や後から混入した部分などの問題もあります。絵巻が貴重な史料であることと、すべての描写が当時そのままということは別です。","evidence":"現存史料・所蔵館の解説","refs":[10],"sourceLabel":"蒙古襲来絵詞の画像を原典で見る","site":""},{"lesson":"paleolithic","id":"aizawa-discovery","period":"1946～1949年の発見","title":"納豆の行商をしていた人が、日本史の常識を覆した","body":"相澤忠洋は戦後、納豆を売り歩きながら考古資料を集めていました。1946年に群馬県の岩宿で赤土の中の石器を発見。1949年の石槍の発見と大学の発掘調査により、縄文時代より前にも日本列島に人がいたことが明確になりました。","evidence":"発掘調査・博物館の解説","refs":[0,1],"sourceLabel":"石器・発掘の資料を確認","site":"岩宿遺跡"},{"lesson":"jomon","id":"jomon-columns","period":"縄文時代","title":"直径1メートルの柱が、数千年残った","body":"三内丸山遺跡では巨大な柱穴から、クリの木でできた直径約1メートルの柱が出土しました。水分の多い環境や木の表面を焦がしたことが保存に関係したと考えられます。柱の位置から大型建物の姿を推定できますが、復元建物の全体像や用途が完全に確定したわけではありません。","evidence":"発掘調査・復元の区別","refs":[2],"sourceLabel":"柱穴と復元建物の写真","site":"三内丸山遺跡"},{"lesson":"jomon","id":"jomon-road","period":"縄文時代","title":"集落の中に幅約12メートルの道","body":"三内丸山遺跡には幅約12メートル、長さ420メートルに及ぶ道路跡があります。一部には土を貼ったような痕跡もあります。縄文時代の集落にも、住居だけではない空間の使い方があったことを示します。","evidence":"発掘調査","refs":[2],"sourceLabel":"道路跡の資料","site":"三内丸山遺跡"},{"lesson":"yayoi","id":"yoshinogari-tombs","period":"弥生時代中期","title":"墓の中から見つかった外国由来のガラス","body":"吉野ヶ里の北墳丘墓からは14基の甕棺が見つかりました。珍しい青銅製の剣やガラスの管玉も発見されています。管玉の原料は中国由来とされますが、どこで製作されたかは未確定です。身分の差と広域交流を示す手掛かりです。","evidence":"発掘調査・産地の不確実性","refs":[3],"sourceLabel":"銅剣・管玉の写真","site":"吉野ヶ里"},{"lesson":"yayoi","id":"yoshinogari-line","period":"弥生時代中期","title":"600メートルにわたって並ぶ墓","body":"吉野ヶ里では甕棺が長い列をなして埋められた場所があります。北墳丘墓の北側には2000基を超える甕棺が約600メートルにわたって並んでいます。墓地の構成から当時の社会の仕組みを研究できます。","evidence":"発掘調査・解釈には諸説","refs":[4],"sourceLabel":"甕棺墓列の案内","site":"吉野ヶ里"},{"lesson":"kofun","id":"iron-sword","period":"5世紀後半の古墳","title":"さびた鉄剣に115文字の記録","body":"行田市の稲荷山古墳で1968年に発掘された鉄剣には金で刻まれた115文字の銘文があります。持ち主の系譜や、大王に仕えたことなどが記されています。文字の少ない時代の政治と人のつながりを示す貴重な資料です。","evidence":"出土した現物・銘文","refs":[5],"sourceLabel":"国宝の鉄剣の解説","site":"稲荷山古墳"},{"lesson":"asuka","id":"mizuki-earthwork","period":"664年","title":"古代の土塁の内部に水を通す木の管","body":"太宰府の水城は白村江の戦い後の防衛施設です。『日本書紀』には664年の築造が記されます。全長約1.2キロメートルの土塁に加え、内外の濠をつなぐ木樋も確認されています。文字史料と発掘資料を合わせて施設の構造を理解できます。","evidence":"古代の記録・発掘調査","refs":[6],"sourceLabel":"水城跡の航空写真・文化財解説","site":"水城"},{"lesson":"nara","id":"abalone-tag","period":"710～717年ごろ","title":"1300年前のアワビの荷札が残っている","body":"平城京の長屋王邸跡から出土した木簡の一つには、長屋王のもとへアワビが運ばれたことが記されています。木の小さな荷札から、古代の貴族の食生活や物資を届ける仕組みが見えてきます。","evidence":"出土木簡・奈良文化財研究所","refs":[7],"sourceLabel":"実物の木簡と釈文","site":"平城宮跡"},{"lesson":"heian","id":"michinaga-diary","period":"10～11世紀","title":"藤原道長本人が書いた日記を読める","body":"藤原道長の自筆日記『御堂関白記』には、宮廷の政治・儀礼・日常生活などが記されています。原本と古い写本が伝わり、2013年にユネスコの世界の記憶へ登録されました。後世の人物評ではなく、本人の記録から時代を研究できます。","evidence":"本人の記録・世界の記憶","refs":[8],"sourceLabel":"自筆日記の画像","site":""},{"lesson":"kamakura","id":"yofukuji","period":"1194年","title":"頼朝が鎌倉に平泉を手本とした寺を築いた","body":"鎌倉の永福寺は源頼朝の建立した寺です。鎌倉市は、奥州攻めで亡くなった人々の鎮魂のため平泉の寺院を模したと解説しています。1194年には三つの主要な堂が完成し、発掘では基壇や庭園の跡が確認されています。","evidence":"発掘調査・自治体の歴史解説","refs":[9],"sourceLabel":"庭園跡と復元の資料","site":"永福寺跡"},{"lesson":"kamakura","id":"law","period":"1232年","title":"武士の争いを裁くための法が制定された","body":"1232年、鎌倉幕府は御成敗式目を制定しました。武士の政権は戦だけでなく、争いを解決するための規範も整えていきました。幕府の成立とその後の法制度の整備を区別すると、武家政治が長い時間をかけて形成されたことが分かります。","evidence":"公文書館の歴史年表","refs":[39],"sourceLabel":"中世の史料年表","site":"鎌倉"},{"lesson":"mongol","id":"suenaga","period":"13世紀","title":"一人の御家人を主人公にした元寇の絵巻","body":"国宝の蒙古襲来絵詞は、肥後の御家人・竹崎季長の活動を軸に二度の元寇を描いています。武士の装束や当時の風俗を知る資料です。現存する巻には欠落や混入の問題もあり、成立事情を考えながら読む必要があります。","evidence":"現存史料・所蔵館の注意","refs":[10],"sourceLabel":"絵巻の原典","site":""},{"lesson":"nanbokucho","id":"godaigo-music","period":"1329年","title":"後醍醐天皇と8歳の音楽の後継者","body":"後醍醐天皇の書状とされる資料には、和琴などの師・綾小路有頼が亡くなった後、8歳の息子に秘曲の伝承を許したことが記されています。文化庁の解説では1329年の書状と推定されています。政治の対立だけでなく、天皇と音楽文化の関係を伝える資料です。","evidence":"現存書状・制作年は推定","refs":[11],"sourceLabel":"書状の原典","site":""},{"lesson":"nanbokucho","id":"daitokuji","period":"1333・1337年","title":"政権が揺れる時期にも、寺の継承を定める文書が残る","body":"大徳寺には1333年の後醍醐天皇の置文と、1337年の花園天皇の置文が伝わります。後者の文化庁解説では、開山の宗峰妙超の系統が寺を継承するよう求めています。朝廷が分裂する時代にも、宗教と文化を支える関係がありました。","evidence":"現存古文書・文化庁の解説","refs":[12],"sourceLabel":"置文の文化財情報","site":"大徳寺"},{"lesson":"muromachi","id":"kyoto-screen","period":"室町時代後期の景観","title":"一枚の屏風に約2500人の京都の住民","body":"狩野永徳の上杉本洛中洛外図屏風には、京都の建物・祭・仕事・遊びなどが細かく描かれています。米沢市上杉博物館によれば、人物は約2500人。戦国期の京都を政治家や武士だけでなく町の人々の姿からも学べます。","evidence":"現存絵画・所蔵館の解説","refs":[13,43],"sourceLabel":"屏風の細部を観察","site":""},{"lesson":"onin","id":"nishijin","period":"1467年以降","title":"応仁の乱の西軍が、織物の地名を残した","body":"京都の西陣という地名は応仁の乱の西軍の陣に由来します。乱で機織りの職人は一時避難しましたが、後に織物業は復興しました。現在の西陣織には戦乱と都市の産業史がつながっています。","evidence":"京都市の史跡解説","refs":[14],"sourceLabel":"西陣碑の写真","site":"西陣碑"},{"lesson":"sengoku","id":"azai-pledge","period":"1568～1570年","title":"神罰を誓った同盟も、政治情勢で変わった","body":"浅井久政・長政は1568年、朽木元綱に誓約書を出しました。神仏への誓いを記す護符の裏を使った文書です。しかし1570年、朽木元綱は信長側に加わりました。戦国の同盟は口約束だけではなく文書化されても、情勢によって崩れました。","evidence":"現存起請文・公文書館の解説","refs":[15],"sourceLabel":"浅井氏の起請文","site":"小谷城"},{"lesson":"world_trade","id":"tanegashima","period":"16世紀","title":"種子島から技術が各地の産地へ","body":"西之表市は江戸初期に成立した『鉄炮記』などに基づき、島主の種子島時堯が職人に鉄砲の模作を命じたと説明しています。堺や長浜などでも生産が広がりました。職人の娘が外国人に嫁いで製法を得たという話は伝説であり、確定した事実としては扱いません。","evidence":"後世の記録に基づく説明・伝説を区別","refs":[16,41],"sourceLabel":"伝来と技術交流の資料","site":""},{"lesson":"nobunaga","id":"tenkafubu","period":"1571年","title":"信長の印は馬のひづめの形だった","body":"朽木元綱に宛てた1571年の織田信長朱印状には、馬蹄形の天下布武印が押されています。書状では、元綱の代官職を認め、新たな知行を与えています。スローガンだけでなく、領地をめぐる実際の政治を示す文書です。","evidence":"同時代の朱印状","refs":[15],"sourceLabel":"朱印状の画像・解説","site":"安土城"},{"lesson":"nobunaga","id":"screen-gift","period":"1574年と伝わる","title":"信長から謙信への贈り物と伝わる国宝","body":"米沢に伝来した狩野永徳の洛中洛外図屏風は、信長から上杉謙信に贈られたと伝わります。屏風が上杉家に伝わったことと、贈答の年や事情を伝える記録の確実性は分けて考える必要があります。","evidence":"現存作品・贈答の伝来は伝承として区別","refs":[13,43],"sourceLabel":"国宝屏風と伝来の解説","site":""},{"lesson":"hideyoshi","id":"hideyoshi-office","period":"1594年","title":"秀吉の手紙が示す、城主以外の仕事","body":"1594年の豊臣秀吉朱印状は、朽木元綱に伊勢の豊臣蔵入地の代官として仕事を命じ、扶助の知行についても記しています。大名や家臣は戦うだけではなく、収入と行政の管理も担っていました。","evidence":"同時代の朱印状","refs":[15],"sourceLabel":"秀吉の朱印状","site":"大阪城"},{"lesson":"ieyasu","id":"ieyasu-seal","period":"1592年","title":"家康の「福徳」の丸印","body":"関東に移された後の徳川家康が1592年に本寿寺へ寺領を寄進した朱印状には、福徳の文字がある丸印が押されています。天下統一以前から寺社と領地をめぐる政治を進めていたことが分かる資料です。","evidence":"同時代の朱印状","refs":[17],"sourceLabel":"家康の朱印状","site":"江戸城"},{"lesson":"ieyasu","id":"tai-myth","period":"1616年","title":"家康の死因は「鯛の天ぷら」と断定できない","body":"家康は1616年に田中で鷹狩りに出た後、体調を崩したと記録されています。鯛料理が原因という説は有名ですが、死因は断定できません。国立公文書館は諸記録にある説を紹介しています。確実な経過と伝わった噂を区別して読みましょう。","evidence":"記録上の経過・死因は未確定","refs":[18],"sourceLabel":"家康の病に関する記録","site":"田中城"},{"lesson":"bakuhan","id":"edo-tenshu","period":"1657年以降","title":"江戸城の天守台に天守がない理由","body":"明暦の大火で江戸城の天守は焼失し、その後再建されませんでした。1828年にまとめられた保科正之の言行録『千年の松』には再建より国力を温存すべきと反対した話が載っています。ただし火災から後世に成立した記録なので、当人の発言をそのまま確定はできません。","evidence":"焼失・未再建の史実／後世の言行録","refs":[19],"sourceLabel":"保科正之の言行録","site":"江戸城"},{"lesson":"bakuhan","id":"fire-book","period":"1661年刊","title":"大火の様子を絵で伝えた江戸の本","body":"明暦の大火から数年後に刊行された『むさしあぶみ』は、物語風の見聞記として火災やその後の様子を絵と文章で伝えます。災害の記録として重要ですが、登場人物の会話や美談は別の史料と照合して読む必要があります。","evidence":"当時に近い出版物・物語表現を区別","refs":[20],"sourceLabel":"大火を描いた本","site":"江戸城"},{"lesson":"edo_exchange","id":"dejima-empty","period":"1636～1641年","title":"出島は一度、空き家になった","body":"1636年に完成した出島はもともとポルトガル人の居住を目的としました。1639年にポルトガル人の渡航が禁じられると空家になり、1641年に平戸のオランダ商館が移されました。海外交流を管理する政策の変化が、一つの島に表れています。","evidence":"自治体の史跡解説","refs":[21],"sourceLabel":"出島の文化財案内","site":"出島"},{"lesson":"edo_exchange","id":"dejima-fan","period":"江戸時代","title":"出島の扇形を将軍が決めたという話は？","body":"出島は独特の扇形をしています。家光が自分の扇を見本にしたという説はシーボルトの著作にも見られますが、地形や波の影響を考える説もあります。形が扇形であることは確認できても、その理由を一つに決めることはできません。","evidence":"地形は確認可能・由来は諸説","refs":[22],"sourceLabel":"扇形の由来と図","site":"出島"},{"lesson":"edo_life","id":"elephant-trip","period":"1728～1729年","title":"江戸時代、ゾウが長崎から江戸まで歩いた","body":"徳川吉宗が注文したゾウが1728年に長崎へ到着し、翌年、雄のゾウが江戸まで旅をしました。道中では話題になり、関連する書物が出版されました。江戸の出版文化と庶民の好奇心を伝える出来事です。","evidence":"国立国会図書館・当時の図書資料","refs":[23],"sourceLabel":"渡来したゾウの図","site":""},{"lesson":"edo_life","id":"elephant-nakano","period":"1741～1742年","title":"将軍のゾウが中野村で見世物になった","body":"江戸へ来たゾウは浜御殿で飼われた後、1741年に中野村の源助に引き渡され、見世物となりました。国立国会図書館はゾウの渡来とその後の経緯を紹介しています。珍しい動物の飼育と見世物の文化を示す例です。","evidence":"国立国会図書館・当時の図書資料","refs":[23],"sourceLabel":"ゾウの江戸時代の記録","site":""},{"lesson":"edo_reform","id":"ino","period":"1800～1821年","title":"隠居後に勉強し、日本地図を作った伊能忠敬","body":"伊能忠敬は家業を譲った後に江戸で天文学などを学び、1800年から1816年にかけて10回の測量を行いました。地図は本人の死後、1821年に完成しました。江戸時代の測量技術と共同作業が、近代の地図につながりました。","evidence":"香取市・伊能忠敬関係資料","refs":[24],"sourceLabel":"測量資料・地図の解説","site":""},{"lesson":"bakumatsu","id":"perry-coal","period":"1853年","title":"黒船来航の背景には、蒸気船の燃料があった","body":"アメリカは中国との交易を拡大しようとしており、蒸気船が太平洋を横断するには石炭などを補給できる場所が必要でした。捕鯨船の安全確保も目的でした。国立公文書館は、ペリー派遣をこうした国際的な事情から説明しています。","evidence":"公文書館の史料解説","refs":[25],"sourceLabel":"黒船・開国関係の史料","site":""},{"lesson":"restoration","id":"302-prefectures","period":"1871年","title":"日本には一時、302もの県があった","body":"1871年の廃藩置県直後は3府302県となり、藩の領域を引き継いだ県には飛び地もありました。その年の統合で3府72県に再編されました。現在の都道府県が最初から存在していたわけではありません。","evidence":"公文書・行政区画の記録","refs":[26,27],"sourceLabel":"廃藩置県の文書と地図","site":""},{"lesson":"meiji_state","id":"school","period":"1871～1874年","title":"学校制度は数年の間に大きく組み替えられた","body":"1871年に文部省が設けられ、1872年に学制が発布されました。1873年には大学区の区分が改められ、1874年には東京に女子師範学校が設置されました。近代の教育制度は一つの法令で完成したのではなく、段階的に整えられました。","evidence":"公文書館・教育関係年表","refs":[28],"sourceLabel":"明治の教育関係資料","site":""},{"lesson":"industry","id":"sea-rail","period":"1872年","title":"最初の鉄道の一部は海の上に造られた","body":"新橋・横浜間の鉄道を建設する際、陸上の土地を確保できない区間では海に築堤を造って線路を通しました。1872年の全線開業以前に品川・横浜間で仮開業も行われました。鉄道の歴史には技術だけでなく土地の事情も関わっています。","evidence":"国立国会図書館・開業資料","refs":[30],"sourceLabel":"鉄道開業の錦絵・資料","site":"高輪築堤"},{"lesson":"industry","id":"minute","period":"1872～1873年","title":"鉄道は日本人の時間の感覚を変えた","body":"明治初めまで一般に昼と夜をそれぞれ分ける不定時法が使われていました。鉄道は運行間隔を一定にする必要から、1873年の定時法導入に先立ち、開業時から時刻表に分単位の時刻を使っていました。","evidence":"国立国会図書館・時刻表史料","refs":[29],"sourceLabel":"当時の時刻表・時間の解説","site":"旧新橋停車場"},{"lesson":"imperial","id":"1919-protests","period":"1915～1919年","title":"帝国の拡大に対し、各地で抵抗が起こった","body":"1915年、日本は中国に二十一か条の要求を提示しました。1919年には朝鮮で三・一独立運動、中国で五・四運動が広がりました。こうした出来事を同じ年表で見ると、日本の対外政策とアジア各地の政治運動の関係を考えられます。","evidence":"国立国会図書館・近代史年表","refs":[31],"sourceLabel":"東アジアの政治史料","site":""},{"lesson":"taisho","id":"rice-diary","period":"1918年","title":"米の値上がりを記録した大臣の日記","body":"富山で始まった米騒動は新聞報道などを通じて全国へ広がりました。当時の逓信大臣・田健治郎の日記には、神戸での騒動や政府の対応が記されています。庶民の食料問題が政治の問題となったことを示す当時の記録です。","evidence":"同時代の日記・国立国会図書館","refs":[32],"sourceLabel":"大正七年日記","site":""},{"lesson":"war","id":"dome-building","period":"1915～1945年","title":"原爆ドームはもともと産業のための施設だった","body":"現在の原爆ドームは1915年に広島県物産陳列館として完成し、後に産業奨励館となった建物です。1945年に原子爆弾によって被爆しました。一つの建物に、地域産業の発展と戦争による破壊の歴史が重なっています。","evidence":"広島市・建物の歴史","refs":[33,42],"sourceLabel":"建物の歴史・写真","site":"原爆ドーム"},{"lesson":"postwar","id":"constitution-draft","period":"1946年","title":"憲法草案がひらがな口語体に変わった","body":"1946年4月17日に日本政府はひらがな口語体の憲法改正草案を発表しました。同年11月3日に日本国憲法が公布され、翌1947年5月3日に施行されます。条文の成立だけでなく、文章をどのように表すかも制度の変化の一部です。","evidence":"公的記録・憲法制定年表","refs":[34],"sourceLabel":"憲法制定の経過と資料","site":""},{"lesson":"growth","id":"shinkansen-nine","period":"1964年","title":"オリンピック開幕の9日前に新幹線が開通","body":"東海道新幹線は1959年着工、1964年10月1日に開業しました。東京オリンピック開幕の9日前です。建設の一部には戦前に進められた弾丸列車計画の用地などが活用されました。交通網の整備には長期にわたる計画と社会の要請が関係します。","evidence":"国立公文書館・建設関係史料","refs":[35,36],"sourceLabel":"新幹線建設の公文書","site":""},{"lesson":"growth","id":"yoyogi","period":"1960年代","title":"代々木公園はかつて米軍の宿舎だった","body":"現在の代々木公園の場所は戦後、米軍の宿舎施設ワシントンハイツとして使われました。東京オリンピックの選手村に利用するため返還交渉が行われ、1961年には提案用の配置図が作られました。街の風景にも戦後の外交の歴史が残っています。","evidence":"公文書館・配置図の資料","refs":[36],"sourceLabel":"ワシントンハイツ配置図","site":"代々木公園"},{"lesson":"growth","id":"niigata","period":"1964年","title":"新幹線の年に起きた、地面の液状化","body":"1964年6月の新潟地震では、地盤の液状化で建物が傾き倒れる現象が発生しました。経済成長の時代にも災害への備えは重要でした。都市の地盤や建築技術を考える際に参照される災害記録です。","evidence":"国立公文書館・災害記録","refs":[37],"sourceLabel":"新潟地震の記録","site":""},{"lesson":"today","id":"dome-preserve","period":"1966～1967年","title":"遺跡は残っただけではなく、人が残した","body":"原爆ドームは風雨などで傷み、保存か撤去かをめぐって意見が分かれました。1966年に広島市議会が保存を決議し、募金を経て翌年に最初の保存工事が行われました。現代まで残る文化財には、後世の人々の選択と保存活動の歴史があります。","evidence":"広島市・保存工事の記録","refs":[38,42],"sourceLabel":"保存活動の記録","site":"原爆ドーム"},{"lesson":"today","id":"special-site","period":"2025年","title":"近代以降の遺跡として初の特別史跡指定","body":"広島市によれば、原爆ドームは2025年9月18日に明治時代以降の遺跡として全国で初めて特別史跡に指定されました。文化財の価値を捉える視点は時代とともに変化します。古い城だけが史跡なのではありません。","evidence":"広島市・指定の公表","refs":[42],"sourceLabel":"特別史跡指定の資料","site":"原爆ドーム"}],STORY_BY_LESSON=new Map();
 for(const e of [["okuma","1882年","政変で政府を去った大隈が学校を創立","政変による失脚の翌年、大隈は政党を立ち上げ、東京専門学校の創立にも携わった。政治家と教育機関の関係を考えるきっかけになる。"],["itagaki","1874年","武士の経歴を持つ政治家が議会の設置を求めた","戊辰戦争に参加した板垣は、政府を離れた後、民撰議院設立建白書を提出する側になった。維新後の政治対立は旧幕府対新政府だけでは説明できない。"],["mutsu","1878年以後","投獄を経験した外交官","陸奥は土佐立志社事件に関連して投獄された後、欧米を訪れ、やがて外務大臣となった。政治家の経歴は一直線ではない。"],["takasugi","1863年","長州の奇兵隊を組織","高杉が結成した奇兵隊は、長州藩の軍事改革を考える重要な事例。軍事組織の変化と藩の政治変化を合わせて学べる。"],["kido","1871年","維新の政治家が海外の制度を調べた","木戸は新政府の制度改革に関わった後、岩倉使節団の副使として欧米を訪れた。国内の改革と海外調査がどうつながったか考えよう。"],["iwakura","1871年","政府の要人が使節団として出発","新政府は国内の制度改革が続く時期に、岩倉を大使とする使節団を欧米へ派遣した。出発前と帰国後の政策の違いに注目できる。"],["yamagata","1873年","藩の軍隊から全国の軍制へ","奇兵隊で活動した山県は、維新後に徴兵制度を推進する立場となった。軍隊を支える仕組みが藩から国家へ変わった例である。"],["tsuda","1871年","数え年8歳で海を渡った女子留学生","津田梅子は幼少期に米国へ留学し、帰国後に女子英学塾を開いた。国際交流が個人の教育と社会制度の変化に結びついた。"],["niijima","1864年","函館から外国へ渡った留学生","新島は幕末に函館から出国し、米国で学んだ。帰国後には京都で教育機関を開設した。開港地と教育史をつなぐ事例である。"]]){const p=[{"id":"okuma","lesson":"meiji_state","url":"https://www.ndl.go.jp/portrait/datas/33?c=2","sites":["佐賀城"]},{"id":"itagaki","lesson":"meiji_state","url":"https://www.ndl.go.jp/portrait/datas/10/index.html","sites":["高知城"]},{"id":"mutsu","lesson":"imperial","url":"https://www.ndl.go.jp/portrait/datas/199","sites":["和歌山城"]},{"id":"takasugi","lesson":"bakumatsu","url":"https://www.ndl.go.jp/portrait/datas/121/index.html","sites":["萩城"]},{"id":"kido","lesson":"restoration","url":"https://www.ndl.go.jp/portrait/datas/65/index.html","sites":["萩城"]},{"id":"iwakura","lesson":"restoration","url":"https://www.ndl.go.jp/portrait/datas/23?cat=30","sites":["京都御所"]},{"id":"yamagata","lesson":"meiji_state","url":"https://www.ndl.go.jp/portrait/datas/208/","sites":["萩城"]},{"id":"tsuda","lesson":"meiji_state","url":"https://www.ndl.go.jp/portrait/datas/292/index.html","sites":[]},{"id":"niijima","lesson":"meiji_state","url":"https://www.ndl.go.jp/portrait/datas/157","sites":["函館"]}].find(x=>x.id===e[0]);const ref=STORY_SOURCES.push(['国立国会図書館・人物解説',p.url])-1;HISTORY_STORIES.push({id:'bio-episode-'+p.id,lesson:p.lesson,period:e[1],title:e[2],body:e[3],evidence:'国立国会図書館の人物資料に基づく概説',refs:[ref],sourceLabel:'肖像と人物資料を確認',site:p.sites[0]||''});}
 for(const s of HISTORY_STORIES){const list=STORY_BY_LESSON.get(s.lesson)||[];list.push(s);STORY_BY_LESSON.set(s.lesson,list);}
 function storySearchRows(query){const q=norm(query);return HISTORY_STORIES.filter(s=>!q||norm([s.period,s.title,s.body,s.site,s.evidence].join(" ")).includes(q));}
 function historicStoryCard(s){const card=el("article",null,"hl-story-card");card.append(el("p",s.period,"hl-story-period"),el("h4",s.title),el("p",s.body,"hl-story-text"),el("p",s.evidence,"hl-story-evidence"));const source=el("details",null,"hl-story-source");source.append(el("summary","根拠・原典を見る"),el("p",s.sourceLabel+"（通信時）","hl-note"));for(const i of s.refs){const [title,url]=STORY_SOURCES[i],p=el("p");p.append(link(title,url));source.append(p);}card.append(source);if(s.site)card.append(btn(s.site+"を調べる",()=>studySearch(s.site),"hl-story-site"));const people=HISTORY_PEOPLE.filter(p=>p.stories.includes(s.id));if(people.length){const list=el("div",null,"hl-person-links");for(const p of people)list.append(btn(p.name+"の人物伝",()=>studyPerson(p.name,()=>studyLesson(s.lesson)),"hl-person-chip"));card.append(list);}return card;}
 function studyStories(root,id){const list=STORY_BY_LESSON.get(id)||[];if(!list.length)return;const area=el("section",null,"hl-story-area");area.append(el("h3","史実から知る、おもしろい話"),historicStoryCard(list[0]));if(list.length>1){const more=el("details",null,"hl-section hl-story-more");more.append(el("summary","ほかの逸話（"+(list.length-1)+"件）"));more.addEventListener("toggle",()=>{if(more.open&&more.children.length===1)for(const s of list.slice(1))more.append(historicStoryCard(s));});area.append(more);}root.append(area);}
 function storyShelf(){const box=el("details",null,"hl-section hl-story-shelf");box.append(el("summary","史実の逸話集（"+HISTORY_STORIES.length+"話）"));box.addEventListener("toggle",()=>{if(!box.open||box.children.length>1)return;const input=el("input");input.type="search";input.placeholder="人物・出来事・城名で検索";input.setAttribute("aria-label","逸話の検索");const rows=el("div",null,"hl-story-list"),count=el("p","","hl-note");let limit=20;const draw=()=>{const list=storySearchRows(input.value);count.textContent=list.length+"話";rows.replaceChildren();for(const s of list.slice(0,limit)){const item=el("details",null,"hl-story-list-item");item.append(el("summary",s.title));item.addEventListener("toggle",()=>{if(item.open&&item.children.length===1)item.append(historicStoryCard(s));});rows.append(item);}if(list.length>limit)rows.append(btn("さらに表示",()=>{limit+=20;draw();}));};input.oninput=()=>{limit=20;draw();};box.append(input,count,rows);draw();});return box;}
 function studyPhoto(root,L){if(!window.CASTLE_WIKI_LIVE?.studyPhoto)return;const host=el("div",null,"hl-study-media");root.append(host);window.CASTLE_WIKI_LIVE.studyPhoto(host,L.sites).catch(()=>{});}


 const HISTORY_PEOPLE=[{"id":"aizawa","name":"相澤忠洋","aliases":["相沢忠洋"],"era":"近現代","life":"1926～1989年","lead":"考古学の常識を変えた発見","lesson":"paleolithic","sites":["岩宿遺跡"],"stories":["aizawa-discovery"],"related":[],"chapters":[["戦後","行商と考古資料の収集","生活のため納豆の行商をしながら石器などを集めていた。"],["1946年","赤土の石器","群馬県岩宿で関東ローム層中の石器に気づく。"],["1949年","学術調査へ","石槍を発見し、大学の調査につながる。日本の旧石器時代研究の大きな契機となった。"]],"note":"個人の発見と発掘調査による検証の双方が重要。","source":["岩宿博物館・岩宿遺跡","https://www.city.midori.gunma.jp/iwajuku/1003480.html"]},{"id":"michinaga","name":"藤原道長","aliases":[],"era":"古代","life":"966～1028年","lead":"日記から知る摂関政治","lesson":"heian","sites":["平安京"],"stories":["michinaga-diary"],"related":[],"chapters":[["10世紀末","宮廷政治へ","藤原北家の一員として宮廷で地位を高めた。"],["1000年前後","外戚としての影響力","娘たちの入内などを通じて天皇の外戚となり、政治に大きな影響を与えた。"],["11世紀初頭","自身の日記","自筆の『御堂関白記』が残されている。宮廷の儀礼や政治を本人の記録から知ることができる。"]],"note":"日記の記述は貴重だが、道長自身の立場から書かれた記録である。","source":["UNESCO・御堂関白記","https://www.unesco.org/en/memory-world/midokanpakuki-original-handwritten-diary-fujiwara-no-michinaga"]},{"id":"yoritomo","name":"源頼朝","aliases":[],"era":"中世","life":"1147～1199年","lead":"流人から武家政権の中心へ","lesson":"kamakura","sites":["鎌倉","永福寺跡"],"stories":["yofukuji"],"related":["北条政子"],"chapters":[["1160年","伊豆への配流","平治の乱後、伊豆に流された。"],["1180年","鎌倉を本拠に","挙兵後、関東の武士を組織し鎌倉に政権の拠点を築いた。"],["1185～1192年","武士の政権の整備","守護・地頭の設置が進み、1192年に征夷大将軍に任じられた。"],["1194年","永福寺","平泉の寺院を手本とした寺を鎌倉に整備した。"]],"note":"幕府の成立には複数の段階があり、特定の一年だけで全てが始まったわけではない。","source":["神奈川県公式観光情報・鎌倉殿とゆかりの人物","https://www.kanagawa-kankou.or.jp/features/kamakuradono-character"]},{"id":"masako","name":"北条政子","aliases":[],"era":"中世","life":"1157～1225年","lead":"武家政権を支えた女性","lesson":"kamakura","sites":["鎌倉"],"stories":[],"related":["源頼朝"],"chapters":[["12世紀後半","頼朝との結婚","伊豆の北条氏の出身。頼朝と結婚し、武家政権の形成期を生きた。"],["1199年以後","頼朝の死後","出家し、将軍家と御家人の関係を支える立場となった。"],["1219年以後","政治の中心へ","実朝の死後も幕府政治に関わり、1221年の承久の乱の時期を迎えた。"]],"note":"後世の呼称や演説の具体的文言と、確認できる政治活動は区別する。","source":["鎌倉歴史文化交流館・北条政子","https://www.city.kamakura.kanagawa.jp/rekibun/2025_12_hojomasako.html"]},{"id":"shingen","name":"武田信玄","aliases":["武田晴信","晴信"],"era":"戦国","life":"1521～1573年","lead":"甲斐から信濃へ、領国を広げる","lesson":"sengoku","sites":["武田氏館","川中島古戦場","新府城"],"stories":[],"related":["上杉謙信","徳川家康"],"chapters":[["1521～1541年","武田家を継ぐ","武田信虎の子として生まれ、1541年に父を退けて家督を継いだ。"],["1540～1560年代","領国経営","甲府を政治拠点に信濃へ勢力を広げた。領国の法や治水・町の整備にも関わった。"],["1553～1564年","川中島","上杉謙信との対立が続き、川中島で複数回戦った。"],["1573年","家督の継承","信玄の死後、武田勝頼が領国を継いだ。"]],"note":"川中島の一騎打ちなど、後世の軍記や絵画で知られる場面をそのまま史実とはしない。","source":["甲府市・甲府年表","https://www.city.kofu.lg.jp/k003/p005482.html"]},{"id":"kenshin","name":"上杉謙信","aliases":["長尾景虎","上杉政虎","上杉輝虎","長尾景虎（上杉謙信）"],"era":"戦国","life":"1530～1578年","lead":"越後の武将から関東管領へ","lesson":"sengoku","sites":["春日山城","栃尾城","七尾城","川中島古戦場"],"stories":[],"related":["武田信玄","織田信長"],"chapters":[["1530～1548年","長尾家の武将","長尾為景の子として生まれ、家督を継いで春日山城を拠点とした。"],["1550年代","越後と信濃","越後の統治を進め、武田氏との対立が川中島の戦いへつながった。"],["1561年","上杉家の継承","山内上杉家を継いで関東管領となり、関東の政治にも関わった。"],["1577～1578年","能登と晩年","能登の七尾城を攻略し、翌年に死去。後継者をめぐり争いが起きた。"]],"note":"後世に強調された義将像や有名な逸話より、文書と政治関係を重視する。","source":["上越市公式観光情報・上杉謙信年表","https://joetsukankonavi.jp/kenshinkousai/chronology/"]},{"id":"nobunaga","name":"織田信長","aliases":["信長"],"era":"戦国","life":"1534～1582年","lead":"尾張の大名から天下統一の途上へ","lesson":"nobunaga","sites":["清洲城","小牧山城","岐阜城","安土城","本能寺"],"stories":["tenkafubu","screen-gift"],"related":["明智光秀","豊臣秀吉","徳川家康","上杉謙信"],"chapters":[["1534～1560年","尾張の統一","織田信秀の子として生まれ、家督をめぐる争いを経て尾張の支配を広げた。1560年に今川義元を破った。"],["1567年","岐阜へ","稲葉山城を取得し、岐阜に本拠を移した。城と町の整備を進めた。"],["1568～1573年","京都と将軍","足利義昭を奉じて上洛したが、のちに対立し、1573年に義昭を京都から追放した。"],["1576～1582年","安土と最期","安土城を築いて拠点を移した。1582年に明智光秀の謀反により死去し、統一は未完に終わった。"]],"note":"人物の性格を創作で断定せず、現存文書と行動の記録から政策を理解する。","source":["岐阜市・岐阜城の歴代城主","https://www.city.gifu.lg.jp/kankoubunka/kankou/1013051/1005097/1034742/1034737.html"]},{"id":"mitsuhide","name":"明智光秀","aliases":["明智光秀（山崎合戦時）"],"era":"戦国","life":"生年不詳～1582年","lead":"出自に謎が残る武将","lesson":"nobunaga","sites":["福知山城","坂本城","勝竜寺城","本能寺"],"stories":[],"related":["織田信長","豊臣秀吉"],"chapters":[["前半生","確かな資料が少ない時期","美濃の土岐明智氏の出身とされるが、出生や若年期の詳細は確定していない。"],["1560～1570年代","幕府と信長","足利義昭らに関わり、信長のもとで重用されるようになった。"],["1570年代","丹波の支配","丹波の攻略を進め、福知山などの統治に関わった。"],["1582年","本能寺の変","信長を討ったが、秀吉との山崎の戦いに敗れた。"]],"note":"本能寺の変の動機は確定していない。若年期や最期の細部も断定しない。","source":["福知山市・明智光秀の生涯","https://www.city.fukuchiyama.lg.jp/site/mitsuhidemuseum/18089.html"]},{"id":"hideyoshi","name":"豊臣秀吉","aliases":["羽柴秀吉","木下藤吉郎","秀吉"],"era":"戦国","life":"16世紀前半～1598年","lead":"信長の家臣から全国規模の政権へ","lesson":"hideyoshi","sites":["長浜城","大阪城","伏見城","小田原城","名護屋城"],"stories":["hideyoshi-office"],"related":["織田信長","豊臣秀長","明智光秀","徳川家康"],"chapters":[["1570年代","長浜の城主","信長に仕え、浅井氏滅亡後に長浜を領国経営の拠点とした。"],["1582～1585年","信長の死後","山崎の戦いなどを経て勢力を広げ、1585年に関白となった。"],["1590年","全国統一","小田原の北条氏を降し、奥羽の仕置も進めた。検地や刀狩などにより社会の制度を変えた。"],["1592～1598年","対外侵略と晩年","朝鮮への侵略を進め、現地に大きな被害をもたらした。1598年に死去した。"]],"note":"幼少期・草履取りなどの話には後世の伝承がある。統一事業と対外侵略の双方を扱う。","source":["長浜市関連事業・秀吉秀長兄弟と長浜","https://www.nagahama-sengoku.jp/about/"]},{"id":"hidenaga","name":"豊臣秀長","aliases":["羽柴秀長","小一郎"],"era":"戦国","life":"1540年ごろ～1591年","lead":"豊臣政権を支えた弟","lesson":"hideyoshi","sites":["長浜城","大和郡山城"],"stories":[],"related":["豊臣秀吉","徳川家康"],"chapters":[["若年期","兄とともに","秀吉の弟として兄の勢力拡大を支えた。若年期の細部には不明点がある。"],["1570年代","長浜と諸方面の活動","兄の家臣団の中心として軍事・統治に関わった。"],["1585年以後","大和郡山の拠点","大和などを領し、豊臣政権の重臣となった。1591年に死去した。"]],"note":"兄弟の私的な会話や人物像を創作せず、役割と確認できる活動から学ぶ。","source":["長浜市関連事業・秀吉秀長兄弟と長浜","https://www.nagahama-sengoku.jp/about/"]},{"id":"ieyasu","name":"徳川家康","aliases":["松平元康","松平元信","竹千代","家康"],"era":"戦国・江戸","life":"1542年旧暦～1616年","lead":"三河の大名から幕府の創設者へ","lesson":"ieyasu","sites":["岡崎城","浜松城","駿府城","江戸城","田中城","久能山東照宮"],"stories":["ieyasu-seal","tai-myth"],"related":["織田信長","武田信玄","豊臣秀吉","真田信繁","伊達政宗"],"chapters":[["1542～1560年","岡崎と今川家","岡崎城で生まれ、今川氏のもとで元服。桶狭間の戦い後に岡崎へ戻った。"],["1560～1580年代","領国の拡大","三河を基盤に勢力を伸ばし、織田氏との同盟などを通じて戦国の政治を生き抜いた。"],["1590年","関東への移転","秀吉の政策で関東に移り、江戸を拠点とした。"],["1600～1603年","江戸幕府","関ヶ原の戦いに勝利し、1603年に征夷大将軍に任じられた。"],["1605～1616年","大御所と晩年","秀忠に将軍職を譲り、駿府を拠点に政治に関与。1616年に死去した。"]],"note":"三方原の肖像や鯛料理の死因説など、伝承を実証済みの出来事と混同しない。","source":["国立公文書館・徳川家康の生涯年表","https://www.archives.go.jp/exhibition/digital/ieyasu/history.html"]},{"id":"masamune","name":"伊達政宗","aliases":["梵天丸"],"era":"戦国・江戸","life":"1567～1636年","lead":"米沢から仙台の城下町へ","lesson":"ieyasu","sites":["米沢城","会津若松城","岩出山城","仙台城","瑞鳳殿"],"stories":[],"related":["豊臣秀吉","徳川家康"],"chapters":[["1567～1584年","米沢の伊達家","米沢城で生まれ、1584年に家督を継いだ。"],["1589～1591年","東北の勢力拡大と転封","蘆名氏を破ったが、秀吉に服属し、のちに岩出山へ移った。"],["1600年代","仙台の建設","仙台城を築き、町や寺社の整備を進めた。"],["1613年以後","海外との交流","支倉常長らの慶長遣欧使節の派遣に関わった。1636年に死去した。"]],"note":"逸話の派手さよりも、城下町に残る実物・文書から大名としての活動を見る。","source":["仙台市博物館・伊達政宗の一生","https://www.city.sendai.jp/museum/shuzohin/shuzohin/shuzohin-21.html"]},{"id":"nobushige","name":"真田信繁","aliases":["真田幸村","幸村"],"era":"戦国・江戸","life":"生年に諸説～1615年","lead":"上田から九度山、大坂へ","lesson":"ieyasu","sites":["上田城","九度山","大阪城"],"stories":[],"related":["徳川家康","豊臣秀吉"],"chapters":[["1585年","上杉方への証人","真田昌幸の次男で、第一次上田合戦のころ上杉方に赴いていた。"],["豊臣政権期","秀吉に仕える","豊臣家に出仕し、大谷吉継の娘を妻とした。"],["1600年以後","関ヶ原と配流","父とともに西軍に属し、戦後は高野山麓の九度山で生活した。"],["1614～1615年","大坂の陣","豊臣方に加わり、大坂の陣で戦った。"]],"note":"本人の署名は信繁。幸村という名称や軍記物の描写と区別する。","source":["上田市立博物館・歴代上田城主","https://museum.umic.jp/hakubutsukan/ueda-castle-history/03/"]},{"id":"ino","name":"伊能忠敬","aliases":["伊能勘解由"],"era":"江戸","life":"1745～1818年","lead":"隠居から全国測量へ","lesson":"edo_reform","sites":["伊能忠敬旧宅","佐原"],"stories":["ino"],"related":[],"chapters":[["1745～1790年代","佐原の家業","伊能家に入り、家業や地域の仕事に携わった。"],["隠居後","天文学を学ぶ","江戸へ出て天文学・測量を学んだ。"],["1800～1816年","全国の測量","各地を十回の測量旅行で調査した。"],["1821年","死後の地図完成","弟子らが成果をまとめ、幕府に地図を提出した。"]],"note":"地図は一人の仕事だけで完成したものではなく、協力者と観測記録も重要。","source":["千葉県・伊能忠敬関係資料","https://www.pref.chiba.lg.jp/kyouiku/bunkazai/bunkazai/n190-001.html"]},{"id":"ryoma","name":"坂本龍馬","aliases":["坂本竜馬"],"era":"幕末・明治","life":"1835～1867年（生年月日に異説）","lead":"土佐から海運・政治交渉へ","lesson":"bakumatsu","sites":["高知城","長崎","京都"],"stories":[],"related":["勝海舟","西郷隆盛"],"chapters":[["1850年代","土佐と江戸","土佐の郷士の家に生まれ、江戸で剣術を学んだ。"],["1862年以後","脱藩と海軍","土佐を離れて勝海舟の門下に入り、海軍の活動に関わった。"],["1865～1866年","海運と交渉","長崎で社中の活動を始め、薩長連合の成立に尽力した。"],["1867年","政治構想と死","新しい政治の構想に関わり、京都で暗殺された。"]],"note":"船中八策の伝来や会談の細部には史料上の論点がある。","source":["国立国会図書館・坂本竜馬","https://www.ndl.go.jp/portrait/datas/89/index.html"]},{"id":"katsu","name":"勝海舟","aliases":["勝安芳"],"era":"幕末・明治","life":"1823～1899年","lead":"幕臣から海軍と政権移行の交渉役へ","lesson":"bakumatsu","sites":["品川台場","江戸城","神戸"],"stories":[],"related":["坂本龍馬","西郷隆盛"],"chapters":[["幕末初期","西洋の知識","蘭学・兵学を学び、長崎海軍伝習所でも学んだ。"],["1860年","咸臨丸","幕府の咸臨丸で渡米した。"],["1864年","海軍教育","神戸の海軍操練所に関わり、坂本龍馬らも学んだ。"],["1868年以後","江戸城開城","西郷隆盛との交渉を通じて江戸城の無血開城を実現し、明治政府にも出仕した。"]],"note":"開城は多くの人の交渉・政治判断の結果であり、一人の英雄譚にしない。","source":["国立国会図書館・勝海舟","https://www.ndl.go.jp/portrait/datas/51/"]},{"id":"saigo","name":"西郷隆盛","aliases":["西郷南洲"],"era":"幕末・明治","life":"1828～1877年","lead":"薩摩から維新、そして新政府との対立","lesson":"restoration","sites":["鹿児島城","江戸城","熊本城","城山"],"stories":[],"related":["大久保利通","勝海舟","坂本龍馬"],"chapters":[["幕末","薩摩藩での活動","島津斉彬に取り立てられ、藩内の政治活動や配流などを経験した。"],["1860年代","政権の転換","討幕へ向かい、薩長連合や江戸城開城などに関わった。"],["1873年","下野","新政府の政治対立の後に政府を離れた。"],["1877年","西南戦争","鹿児島の士族反乱に加わり、政府軍との戦いで敗れ死去した。"]],"note":"維新の功績だけでなく、新政府との対立と戦争の社会的影響も扱う。","source":["国立国会図書館・西郷隆盛","https://www.ndl.go.jp/portrait/datas/85/index.html"]},{"id":"okubo","name":"大久保利通","aliases":[],"era":"幕末・明治","life":"1830～1878年","lead":"藩の政治から明治国家の制度づくりへ","lesson":"restoration","sites":["鹿児島城","国立公文書館"],"stories":[],"related":["西郷隆盛","伊藤博文"],"chapters":[["幕末","薩摩の政治","島津久光のもとで活動し、のちに倒幕へ向かった。"],["1867～1871年","政権と行政の再編","王政復古や版籍奉還・廃藩置県の推進に関わった。"],["1871年以後","海外視察と内政","岩倉遣外使節団に参加し、帰国後は内政を重視した。"],["1870年代","近代国家の制度","内務卿として殖産興業などを推進した。1878年に暗殺された。"]],"note":"政策の目的、成果、負担、反対運動を区別して理解する。","source":["国立国会図書館・大久保利通","https://www.ndl.go.jp/portrait/datas/32"]},{"id":"ito","name":"伊藤博文","aliases":[],"era":"幕末・明治","life":"1841～1909年","lead":"藩士から初代首相・憲法制定へ","lesson":"meiji_state","sites":["萩城","国会議事堂"],"stories":[],"related":["大久保利通"],"chapters":[["幕末","長州で学ぶ","吉田松陰に学び、長州藩の政治運動に参加した。"],["1871～1882年","海外の制度を調べる","岩倉遣外使節団に参加し、のちに憲法調査のため渡欧した。"],["1885～1889年","内閣と憲法","内閣制度を整え初代首相となり、大日本帝国憲法の制定を指導した。"],["1900年代","韓国統監","初代韓国統監を務め、日本の韓国支配の拡大に関わった。1909年に暗殺された。"]],"note":"憲法制定の功績と帝国主義・植民地支配の側面を両方学ぶ。","source":["国立国会図書館・伊藤博文","https://www.ndl.go.jp/portrait/datas/12/index.html"]},{"id":"fukuzawa","name":"福沢諭吉","aliases":["福澤諭吉"],"era":"幕末・明治","life":"1835～1901年","lead":"蘭学から近代教育へ","lesson":"meiji_state","sites":["中津城","大阪","慶應義塾"],"stories":[],"related":[],"chapters":[["若年期","中津と大坂","中津藩士の家に生まれ、緒方洪庵のもとで蘭学を学んだ。"],["1860年代","海外視察","幕府の使節に複数回参加し、欧米の制度や社会を著作で紹介した。"],["1868年以後","教育と著作","慶應義塾を創設し、『学問のすゝめ』などを発表。明治期の教育と思想に影響を与えた。"]],"note":"著作の主張は当時の社会的背景と合わせて読み、現在の価値観と同一視しない。","source":["国立国会図書館・福沢諭吉","https://www.ndl.go.jp/portrait/datas/185/index.html"]},{"id":"shibusawa","name":"渋沢栄一","aliases":[],"era":"幕末・明治","life":"1840～1931年","lead":"農家出身から近代企業の育成へ","lesson":"industry","sites":["深谷","渋沢史料館","東京"],"stories":[],"related":[],"chapters":[["1840～1867年","農家と一橋家","農家に生まれ、一橋家に仕えた。1867年にはパリ万国博覧会に向かう使節に随行した。"],["1869～1873年","官僚から実業界へ","新政府に出仕した後、退官して民間の実業に転じた。"],["1870年代以後","企業と社会事業","銀行や製紙、紡績など多くの事業に関わり、引退後も社会公共事業に力を注いだ。"]],"note":"企業を一人で作ったと単純化せず、多くの出資者・経営者・労働者との協働を理解する。","source":["国立国会図書館・渋沢栄一","https://www.ndl.go.jp/portrait/datas/104/"]}];
 HISTORY_PEOPLE.push(...[{"id":"okuma","name":"大隈重信","aliases":[],"era":"幕末・近代","life":"1838～1922年","lead":"財政・政党・教育の三つの舞台","lesson":"meiji_state","sites":["佐賀城"],"stories":["bio-episode-okuma"],"related":["板垣退助","伊藤博文"],"chapters":[["1870年代","新政府の財政","参議や大蔵卿として財政政策を担った。"],["1881～1882年","政府を離れ政党へ","政変で政府を去り、立憲改進党を組織。東京専門学校を設立した。"],["1898・1914年","二度の首相就任","政党内閣を組織し、後に再び首相を務めた。"]],"note":"政策の結果は政党間・時期ごとの資料で確認する。","source":["国立国会図書館・近代日本人の肖像","https://www.ndl.go.jp/portrait/datas/33?c=2"]},{"id":"itagaki","name":"板垣退助","aliases":[],"era":"幕末・近代","life":"1837～1919年","lead":"武士から自由民権運動へ","lesson":"meiji_state","sites":["高知城"],"stories":["bio-episode-itagaki"],"related":["大隈重信","西郷隆盛"],"chapters":[["1868年","戊辰戦争","土佐出身の討幕側の指揮官として活動した。"],["1873～1874年","政府から民権運動へ","征韓論争で下野し、民撰議院設立建白書の提出に参加した。"],["1881年","自由党","自由党の総理となり、政治参加の拡大を求めた。"]],"note":"当時の自由民権運動と現行の選挙制度を混同しない。","source":["国立国会図書館・近代日本人の肖像","https://www.ndl.go.jp/portrait/datas/10/index.html"]},{"id":"mutsu","name":"陸奥宗光","aliases":[],"era":"幕末・近代","life":"1844～1897年","lead":"条約改正と戦争外交","lesson":"imperial","sites":["和歌山城"],"stories":["bio-episode-mutsu"],"related":["坂本龍馬","伊藤博文"],"chapters":[["幕末","海援隊","紀州藩士の家に生まれ、海援隊に加わった。"],["1878年以後","投獄から外交へ","土佐立志社事件への関与で投獄された後、外交官となった。"],["1894～1895年","外相としての交渉","日英通商航海条約と日清戦争後の講和交渉に関わった。"]],"note":"条約改正の成果と、対清強硬策・戦争の影響を分けて扱う。","source":["国立国会図書館・近代日本人の肖像","https://www.ndl.go.jp/portrait/datas/199"]},{"id":"takasugi","name":"高杉晋作","aliases":[],"era":"幕末・近代","life":"1839～1867年","lead":"長州の軍事・政治改革","lesson":"bakumatsu","sites":["萩城"],"stories":["bio-episode-takasugi"],"related":["木戸孝允","山県有朋"],"chapters":[["幕末","萩で学ぶ","明倫館・松下村塾で学んだ。"],["1863～1864年","奇兵隊と外交","奇兵隊を組織し、四国連合艦隊との講和にも関わった。"],["1865～1867年","藩論の転換","長州藩内の政治・幕府軍との戦いに関与し、1867年に病没した。"]],"note":"倒幕側の記録と幕府側・地域社会の資料を比較する。","source":["国立国会図書館・近代日本人の肖像","https://www.ndl.go.jp/portrait/datas/121/index.html"]},{"id":"kido","name":"木戸孝允","aliases":["桂小五郎"],"era":"幕末・近代","life":"1833～1877年","lead":"倒幕から制度改革へ","lesson":"restoration","sites":["萩城"],"stories":["bio-episode-kido"],"related":["高杉晋作","大久保利通","岩倉具視"],"chapters":[["幕末","長州藩の活動","桂小五郎として政治活動に従事し、薩長連携に関わった。"],["1868～1871年","新政府の制度設計","五箇条の誓文の起草や版籍奉還などに携わった。"],["1871年以後","海外視察と政治改革","岩倉使節団の副使を務め、立憲制度の段階的な整備を唱えた。"]],"note":"個人の書簡は当事者の意見を知る史料であり、社会全体の意見とは限らない。","source":["国立国会図書館・近代日本人の肖像","https://www.ndl.go.jp/portrait/datas/65/index.html"]},{"id":"iwakura","name":"岩倉具視","aliases":[],"era":"幕末・近代","life":"1825～1883年","lead":"宮廷政治と外交使節","lesson":"restoration","sites":["京都御所"],"stories":["bio-episode-iwakura"],"related":["木戸孝允","大久保利通","津田梅子"],"chapters":[["幕末","公武合体から討幕へ","和宮降嫁を推進した後、政局の変化の中で討幕に転じた。"],["1867～1868年","王政復古","大久保らと政権再編に関与した。"],["1871～1873年","欧米への使節団","特命全権大使として欧米の制度を視察した。"]],"note":"政策の変化は当時の政治状況と合わせて読む。","source":["国立国会図書館・近代日本人の肖像","https://www.ndl.go.jp/portrait/datas/23?cat=30"]},{"id":"yamagata","name":"山県有朋","aliases":["山縣有朋"],"era":"幕末・近代","life":"1838～1922年","lead":"軍制と地方行政を形づくった政治家","lesson":"meiji_state","sites":["萩城"],"stories":["bio-episode-yamagata"],"related":["高杉晋作","伊藤博文"],"chapters":[["幕末","長州藩の軍事活動","松下村塾で学び、奇兵隊に参加した。"],["1873年以後","徴兵と軍制","陸軍卿として徴兵令や軍制の整備を推進した。"],["1880年代以後","地方制度と政権","内務大臣や首相などを務め、中央集権的な地方制度を推進した。"]],"note":"制度整備と民権運動の抑圧を併せて検討する。","source":["国立国会図書館・近代日本人の肖像","https://www.ndl.go.jp/portrait/datas/208/"]},{"id":"tsuda","name":"津田梅子","aliases":["津田むめ"],"era":"幕末・近代","life":"1864～1929年","lead":"女性の高等教育を切り拓いた教育家","lesson":"meiji_state","sites":[],"stories":["bio-episode-tsuda"],"related":["岩倉具視","新島襄"],"chapters":[["1871～1882年","女子留学生","幼少期に米国に渡り、教育を受けた。"],["1889～1892年","再留学","米国で生物学などを学び、帰国後は教育職に復帰した。"],["1900年","女子英学塾","女子英学塾を設立し、女性の高等教育を進めた。"]],"note":"教育機会の拡大と当時の社会制度の制約を区別して理解する。","source":["国立国会図書館・近代日本人の肖像","https://www.ndl.go.jp/portrait/datas/292/index.html"]},{"id":"niijima","name":"新島襄","aliases":["新島七五三太","Joseph Hardy Neesima"],"era":"幕末・近代","life":"1843～1890年","lead":"海外経験から教育へ","lesson":"meiji_state","sites":["函館"],"stories":["bio-episode-niijima"],"related":["津田梅子","岩倉具視"],"chapters":[["1864年","函館から渡米","当時の出国規制の中で日本を離れ、米国で学んだ。"],["1872～1874年","教育制度の視察","岩倉使節団に同行して教育制度を調べ、帰国した。"],["1875年以後","同志社の設立","京都に同志社英学校を設立し、教育活動を進めた。"]],"note":"宗教と教育に関する本人の理念、当時の制度を分けて理解する。","source":["国立国会図書館・近代日本人の肖像","https://www.ndl.go.jp/portrait/datas/157"]}]);
 const personKey=n=>norm(n);
 function findHistoryPerson(name){const k=personKey(name);return k?HISTORY_PEOPLE.find(p=>[p.name,...p.aliases].some(n=>personKey(n)===k))||null:null;}
 function lessonPeople(L){const explicit=HISTORY_PEOPLE.filter(p=>p.lesson===L.id).map(p=>p.name),names=[...explicit,...(L.people||[])];return [...new Set(names.map(n=>findHistoryPerson(n)?.name||n))];}
 function personLinks(root,names,back){const links=el("div",null,"hl-person-links");for(const name of names){const b=btn(name,()=>studyPerson(name,back),"hl-person-chip");if(findHistoryPerson(name))b.setAttribute("data-person-story","1");links.append(b);}root.append(links);}
 function personLessons(name,p){const key=personKey(name);return lessons.filter(l=>l.id===p?.lesson||l.people?.some(n=>personKey(n)===key||p&&findHistoryPerson(n)?.id===p.id));}
 function personStories(name,p){if(p)return HISTORY_STORIES.filter(s=>p.stories.includes(s.id));const k=personKey(name);return k?HISTORY_STORIES.filter(s=>personKey(s.title+" "+s.body).includes(k)):[];}
 function personShelf(){siteLectureSerial++;stopLecture();current=null;mode="course";body.replaceChildren();body.append(btn("‹ 学習室",course),el("h2","人物から歴史を学ぶ"),el("p","その人が何を経験し、社会がどう変わったか。生涯をたどって、関係する城・時代・人物につなげます。","hl-note"),levelPicker(personShelf));const input=el("input");input.type="search";input.placeholder="人物名・別名・城名";input.setAttribute("aria-label","人物伝を検索");const filter=el("select");filter.setAttribute("aria-label","人物の時代");for(const v of ["すべて",...new Set(HISTORY_PEOPLE.map(p=>p.era))])filter.append(opt(v,v));const bar=el("div",null,"hl-person-filter");bar.append(input,filter);body.append(bar);const results=el("div",null,"hl-person-results"),count=el("p","","hl-note");body.append(count,results);
 const render=()=>{const q=norm(input.value),era=filter.value,list=HISTORY_PEOPLE.filter(p=>(era==="すべて"||p.era===era)&&(!q||norm([p.name,p.life,p.lead,...p.aliases,...p.sites].join(" ")).includes(q)));results.replaceChildren();count.textContent=list.length+" / "+HISTORY_PEOPLE.length+"人の人物伝";for(const p of list){const b=btn("",()=>studyPerson(p.name,personShelf),"hl-person-result");b.append(el("strong",p.name),el("small",p.era+" ／ "+p.life),el("span",p.lead));results.append(b);}if(!list.length)results.append(el("p","該当する人物伝はまだありません。","hl-note"));};input.oninput=render;filter.onchange=render;render();body.scrollTop=0;}
 function studyPerson(name,back=personShelf){siteLectureSerial++;stopLecture();current=null;mode="course";const p=findHistoryPerson(name),label=p?.name||String(name);body.replaceChildren();body.append(btn("‹ 戻る",back));const head=el("section",null,"hl-person-head");head.append(el("p",p?p.era+" ／ "+p.life:"関係資料から学ぶ","hl-note"),el("h2",label));if(p)head.append(el("p",p.lead,"hl-person-lead"));body.append(head);
 if(p){mountLecture(body,{title:p.name+"の人物伝",period:p.life,frames:personFrames(p),voiceKey:"person-"+p.id});const media=el("section",null,"hl-person-media");media.append(el("h3","人物・ゆかりの史跡の資料"),link("肖像・伝記などの原資料（通信時）",p.source[1]));body.append(media);studyPhoto(media,p);const timeline=el("section",null,"hl-person-timeline");timeline.append(el("h3","生涯をたどる"));for(const [date,title,summary] of p.chapters){const item=el("article",null,"hl-person-chapter");item.append(el("small",date),el("h4",title),el("p",summary));timeline.append(item);}body.append(timeline);}else{body.append(el("p","この人物の独立した人物伝は未収録です。確認できる関係講座・城別資料・逸話を表示します。","hl-note"));const auto=el("section",null,"hl-section");body.append(auto);window.CASTLE_PEOPLE?.mountReference?.(auto,label);if(!auto.children.length)auto.remove();}
 const episodes=personStories(label,p);if(episodes.length){const wrap=el("section",null,"hl-story-area");wrap.append(el("h3","この人物にまつわる史料・逸話"));for(const s of episodes){const d=el("details",null,"hl-section hl-person-episode");d.append(el("summary",s.title));d.addEventListener("toggle",()=>{if(d.open&&d.children.length===1)d.append(historicStoryCard(s));});wrap.append(d);}body.append(wrap);}
 if(p){const facts=el("details",null,"hl-section");facts.append(el("summary","史実と不確かな話の区別"),el("p",p.note));const a=el("p");a.append(link(p.source[0],p.source[1]));facts.append(a);body.append(facts);if(p.sites.length){const sites=el("details",null,"hl-section");sites.append(el("summary","ゆかりの城・史跡"));const list=el("div",null,"hl-person-links");for(const n of p.sites)list.append(btn(n,()=>studySearch(n),"hl-person-chip"));sites.append(list);body.append(sites);}if(p.related.length){const related=el("section",null,"hl-person-related");related.append(el("h3","関係する人物"));personLinks(related,p.related,()=>studyPerson(label,back));body.append(related);}}
 const relatedLessons=personLessons(label,p);if(relatedLessons.length){const box=el("section",null,"hl-person-related");box.append(el("h3","時代の背景を学ぶ"));for(const l of relatedLessons)box.append(btn(l.title,()=>studyLesson(l.id),"hl-person-lesson"));body.append(box);}
 if(window.CASTLE_PEOPLE?.get?.(label))body.append(btn("人物図鑑・関連城の資料を見る",()=>window.CASTLE_PEOPLE.open(label),"hl-person-lesson"));body.scrollTop=0;}

 const STUDY_DEPTH={"method":["一次史料は出来事と同時代の記録でも、作者の立場による偏りがある。後世の編纂物や発掘資料と照合して読む。","同じ事件を記す二資料について、成立時期・作成目的・伝来・改変の可能性を比較する。沈黙している情報も考えよう。"],"paleolithic":["石器の形だけでなく出土層と周囲の遺物が年代や生活を推定する鍵になる。岩宿の発見は地層の意味を変えた。","石器の存在から人口規模・言語・政治組織まで断定できるか。証拠で言える範囲と推測を分けよう。"],"jomon":["土器・貝塚・植物遺体・住居跡は、地域ごとの食生活や移動の違いを示す。縄文社会は一様ではない。","三内丸山の柱穴から構造を推定できても、建物の用途まで決められるとは限らない。復元の根拠と仮定を分けよう。"],"yayoi":["水田稲作の拡大とともに環濠集落や墓制の変化が見られるが、その時期や様相は地域で異なる。","環濠を防御だけで説明できるか。地形・出入口・集落内部・同時期の他遺跡を比較して考えよう。"],"kofun":["前方後円墳や副葬品の広がりは政治的・文化的なつながりの手掛かりになる。墳墓の形が同じでも被葬者の具体名は別問題。","文献の人物名と古墳の年代を照合する際、出土資料と推定される年代の誤差に注目しよう。"],"asuka":["冠位十二階・律令編纂・寺院建立を、中央権力の再編と東アジア交流の一環として見る。","『日本書紀』の編纂時期と対象事件の時期は異なる。制度の成立過程を、後世の記述と出土資料から検討しよう。"],"nara":["律令国家は戸籍・計帳・租税・国郡制によって人と土地を把握しようとした。都と地方の行政を結んだのが交通網である。","木簡や正倉院文書から、法令どおりの運用だったかを考える。制度の理念と実態を区別しよう。"],"heian":["摂関政治は天皇との婚姻関係と官職を通じて成立した。荘園・国衙領・院政の変化も武士の成長と関わる。","藤原道長の日記と別の公家の日記を比較するなら、儀礼や人事の記述の違いから何が分かるか。"],"kamakura":["鎌倉幕府は主従関係だけでなく、守護・地頭の設置、裁判や土地支配を通して権力を広げた。","1185年・1192年など成立年の違いは、何をもって幕府成立とみなすかの違いでもある。制度ごとの時期を整理しよう。"],"mongol":["元軍との戦いの後、幕府が御家人に十分な恩賞を与えにくかったことは政治的負担の一つになった。","防塁・絵巻・文書は異なる種類の証拠。風雨だけで勝敗を説明せず、戦闘・補給・外交の記録を区別しよう。"],"nanbokucho":["南北朝の対立には皇位継承だけでなく、武士の所領・主従関係の変化が重なった。","同じ武士が時期によって異なる陣営につくことがある。忠誠と土地・家の利益を一つの動機に還元しない。"],"muromachi":["将軍と守護大名の関係は一律ではなかった。守護領国制、国人、村落の自治を重ねて捉える。","土一揆や惣村の資料から、幕府や守護の命令と地域社会の実態を比較しよう。"],"onin":["応仁の乱には将軍継嗣問題、畠山・斯波両家の内紛、細川・山名の対立が重なった。","1467年を単純な全国支配の境目とせず、地域ごとの守護権力や城郭の変化を地図と文書で比較しよう。"],"sengoku":["分国法や検地、城下町、家臣団の整備は戦国大名の領国統治の手段だった。戦争だけでなく行政も重要である。","地図上の国単位の色は直轄地とは限らない。同盟、従属、飛地、国人勢力を区別し、城主資料と比較しよう。"],"world_trade":["鉄砲やキリスト教の伝来は、アジアとヨーロッパを結ぶ海上交易の一部。港と城下町の関係にも注目する。","交易品・宣教師の記録・日本側文書を比較し、外来の記録にも宗教や商業上の目的があると考えよう。"],"nobunaga":["尾張の統一から美濃進出、将軍擁立、畿内での勢力拡大へ。城の移動は政権の拠点の変化でもある。","楽市・楽座は信長以前にも存在する。政策の新しさを論じるとき、個々の発給文書や先行事例を比較しよう。"],"hideyoshi":["検地・刀狩・大名の配置転換は支配の仕組みを変えた。朝鮮出兵は日本と朝鮮、明の社会に大きな損害を与えた。","検地帳と軍役・知行の記録を読み分け、石高が土地の面積そのものではない理由を考えよう。"],"ieyasu":["関ヶ原の戦いの後も政権の確立は続いた。征夷大将軍任命、大名配置、幕府法令、大坂の陣を分けて見る。","1600年の東軍側の影響圏と徳川家直轄領を同一視しない。城主の転封や1615年以後の法令も検討しよう。"],"bakuhan":["大名は幕府の統制下で領地を治めた。幕府領、親藩・譜代・外様の配置や藩ごとの財政に注目する。","藩領は飛地を含むことがある。旧国の境界、藩領、郡、現在の県境を重ねず、それぞれの資料で確認する。"],"edo_exchange":["対外関係は長崎だけでなく、対馬、薩摩・琉球、松前など複数の窓口で成り立った。","『鎖国』を交流の完全な断絶と捉えない。外交、交易、移動規制を区別し、地域の資料から検討しよう。"],"edo_life":["参勤交代や街道・廻船は人と物資を動かし、城下町の商業を発展させた。身分や地域による生活差も大きい。","人口・物価・年貢を比較する際は、単位、対象地域、年代が一致するかを確かめよう。"],"edo_reform":["享保・寛政・天保の改革は財政、物価、農村など異なる課題への対応だった。政策の意図と効果を分けて考える。","幕府の触書と町・村の記録を比べ、命令が実際にどこまで実施されたかを検討する。"],"bakumatsu":["開港・条約、幕府の政策、諸藩と朝廷の関係が同時に変化した。単純な開国派と攘夷派の二分では理解しにくい。","条約原文と各藩の記録から、外交上の義務、国内の政治対立、武力衝突を切り分けて考えよう。"],"restoration":["王政復古、戊辰戦争、版籍奉還、廃藩置県を区別する。新政府の成立後も制度の再編が続いた。","旧幕府側、新政府側、地域住民の記録を比較する。政権交代を一方の英雄物語だけで説明しない。"],"meiji_state":["地租改正、徴兵、学校制度、議会開設などは国家と住民の関係を変えた。自由民権運動は政治参加を求めた。","明治憲法の条文と当時の選挙制度を比較し、国家制度と実際の政治参加の範囲を検討しよう。"],"industry":["鉄道・工場・金融の発達を、資本・技術・労働の変化として捉える。成長と労働環境・公害などの問題は併存した。","生産量の増加が生活水準の改善を直ちに意味するか。賃金・労働時間・物価と比較して判断しよう。"],"imperial":["日清・日露戦争後の外交関係、植民地支配、現地社会への影響を分けて学ぶ。","条約の締結時点の法的文書と、その後の統治・住民の経験は別の証拠である。日本側と現地の資料を対照する。"],"taisho":["政党政治の発展、普通選挙運動、社会運動が進む一方、治安維持法による政治的制約も生じた。","1925年の普通選挙法の対象と治安維持法の規定を比較し、政治参加の拡大と制限を区別しよう。"],"war":["戦争拡大は軍事だけでなく外交・経済・動員政策と関係する。戦場と植民地・占領地・国内の住民への影響を学ぶ。","公文書・戦時報道・住民証言はそれぞれ成立事情が異なる。被害の存在と数値の推計方法を区別して検討する。"],"postwar":["占領政策、日本国憲法、講和条約、安全保障体制は異なる制度と経緯を持つ。","条約本文、政府の解釈、交渉相手の解釈を分ける。現代の領有権の主張を歴史的事実そのものとして記述しない。"],"growth":["高度経済成長は産業構造、交通網、都市人口、家庭生活を変えた一方、公害など社会問題も生んだ。","経済成長率だけでは地域格差や環境負荷を測れない。複数の統計・公的資料で検討する。"],"today":["現代史では制度や人口、経済、国際関係が互いに影響する。時点を明記し、後から確認できる出典を使う。","現在の政府見解は歴史資料とは区別し、相手側の立場も帰属を明示して記載する。事実・評価・予測を混同しない。"]};
 let studyLevel=1;try{studyLevel=Math.max(1,Math.min(3,Number(localStorage.getItem("castle-study-level"))||1));}catch{}
 function levelPicker(redraw){const root=el("section",null,"hl-level-picker"),bar=el("div",null,"hl-level-grid");root.append(el("h3","学習レベル"));for(const [i,title,desc] of [[1,"初級","教科書の基礎"],[2,"中級","背景・因果関係"],[3,"上級","史料・研究上の論点"]]){const b=btn("",()=>{studyLevel=i;try{localStorage.setItem("castle-study-level",String(i))}catch{}redraw();});b.setAttribute("aria-pressed",String(i===studyLevel));b.append(el("strong",title),el("small",desc));bar.append(b)}root.append(bar);return root}
 const mapYears={onin:[1467,1477,1493],sengoku:[1493,1534,1560,1570],world_trade:[1543,1549,1570],nobunaga:[1560,1568,1573,1582],hideyoshi:[1582,1585,1590,1598],ieyasu:[1598,1600,1603,1615],bakuhan:[1600,1603,1615]};
 let studyMapData;
 function mapLesson(root,L,initialYear=null,compact=false){const years=mapYears[L.id];if(!years)return;const box=el("section",null,"hl-map-study"+(compact?" hl-map-in-player":""));if(!compact)box.id="hl-visual-map";box.append(el("h3","勢力地図で時代の変化を見る"),el("p","年を切り替え、勢力の分布や変化した旧国を確認。城の正確な領地を示す地図ではありません。","hl-note"));const buttons=el("div",null,"hl-map-years"),map=el("div",null,"hl-map-canvas"),legend=el("div",null,"hl-map-legend"),note=el("p","収録済み地図を読み込み中…","hl-note");note.setAttribute("aria-live","polite");box.append(buttons,map,legend,note);root.append(box);let selected=years.includes(initialYear)?initialYear:years[0],last=null,highlight="",data=null;const ns="http://www.w3.org/2000/svg",make=(n,a)=>{const e=document.createElementNS(ns,n);for(const [k,v] of Object.entries(a))e.setAttribute(k,String(v));return e};const color=k=>{if(!k||k==="x")return "#b9bfc5";let n=0;for(const c of k)n=(n*31+c.charCodeAt(0))>>>0;return "hsl("+(n%360)+" 52% 49%)"};const at=(id,y)=>{if(["hokkaido","ryukyu"].includes(id))return "";let k="";for(const r of data.model.timelines[id]||[]){if(r[0]>y)break;k=r[1]}return k};const label=k=>k==="tokugawa"&&selected>=1600?"徳川・東軍系（概括）":data.model.names[k]||"資料対象外";
 function draw(){if(!box.isConnected||!data)return;const svg=make("svg",{viewBox:"0 0 "+data.geo.width+" "+data.geo.height,role:"group","aria-label":selected+"年の旧国単位勢力参考図"}),counts=new Map(),changed=[];for(const [id,p] of Object.entries(data.geo.paths)){const k=at(id,selected);if(k)counts.set(k,(counts.get(k)||0)+1);if(last!==null&&at(id,last)!==k)changed.push(p.ja);const path=make("path",{d:p.d,fill:color(k),stroke:"#f7f8fa","stroke-width":"1.2","fill-rule":"evenodd",opacity:highlight&&highlight!==k?".22":"1",tabindex:0,role:"button","aria-label":p.ja+" "+label(k)});const title=make("title",{});title.textContent=p.ja+"： "+label(k);path.append(title);const show=()=>{note.textContent=p.ja+"："+label(k)+"（"+selected+"年・代表勢力の参考モデル）"};path.onclick=show;path.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();show()}};svg.append(path)}map.replaceChildren(svg);legend.replaceChildren();for(const [k,n] of [...counts].sort((a,b)=>b[1]-a[1])){const b=btn("",()=>{highlight=highlight===k?"":k;draw()});b.setAttribute("aria-pressed",String(highlight===k));const sw=el("i");sw.style.background=color(k);b.append(sw,el("span",label(k)+" "+n+"国"));legend.append(b)}note.textContent=selected+"年"+(last===null?"":changed.length?"／"+last+"年からモデル上の所属が変化："+changed.join("・"):"／前回表示からモデル上の所属変化なし");for(const b of buttons.children)b.setAttribute("aria-pressed",String(Number(b.dataset.year)===selected));}
 for(const y of years){const b=btn(y+"年",()=>{last=selected;selected=y;highlight="";draw()});b.dataset.year=String(y);buttons.append(b)}
 box.append(el("p","出典：令制国ポリゴン（CC BY-SA 4.0）／同梱戦国勢力参考モデル（AGPL-3.0）。旧国単位で、複数勢力・不明地域を含みます。","hl-note"),link("地図資料・作成方法","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"),btn("年表・全国勢力地図を詳しく見る",()=>window.CASTLE_GUIDE?.openAtlas?.(null,"power")));
 if(!studyMapData)studyMapData=Promise.all(["power-province-geometry.json","power-sengoku-model.json"].map(async path=>{const r=await fetch(new URL(path,base),{credentials:"same-origin"});if(!r.ok)throw Error("map");return r.json()})).then(([geo,model])=>({geo,model})).catch(e=>{studyMapData=null;throw e});studyMapData.then(x=>{data=x;draw()}).catch(()=>{if(box.isConnected)note.textContent="地図の保存状態を確認してください。本文はこのまま読めます。"});
 }
 function depthLesson(root,L){const d=STUDY_DEPTH[L.id];if(!d)return;const s=el("section",null,"hl-depth");s.id="hl-depth";s.append(el("h3","さらに深く学ぶ"));if(studyLevel>=2)s.append(el("h4","中級｜背景と仕組み"),el("p",d[0]));if(studyLevel>=3)s.append(el("h4","上級｜史料から考える"),el("p",d[1]));if(studyLevel===1){const fold=el("details");fold.append(el("summary","中級・上級の内容を読む"),el("h4","背景と仕組み"),el("p",d[0]),el("h4","史料から考える"),el("p",d[1]));s.append(fold)}else if(studyLevel===2){const fold=el("details");fold.append(el("summary","上級の論点を読む"),el("p",d[1]));s.append(fold)}root.append(s)}
 function jumpStudy(root){const bar=el("nav",null,"hl-lesson-jumps");bar.setAttribute("aria-label","講座の目次");for(const [name,id] of [["要点","hl-lesson-overview"],["写真・地図","hl-visual"],["深掘り","hl-depth"],["確認問題","hl-quiz"]])bar.append(btn(name,()=>{const target=document.getElementById(id);if(!target)return;const fold=target.closest(".hl-full-reading");if(fold)fold.open=true;target.scrollIntoView({block:"start",behavior:"auto"})}));root.append(bar)}
 const POSITIONS=[["北方領土", [["日本政府","北方四島は日本固有の領土。帰属問題を解決して平和条約を締結する方針。","https://www.mofa.go.jp/mofaj/territory/page1w_000013.html"],["ロシア政府","第二次世界大戦の結果、四島はロシア領となったと主張。","https://www.shugiin.go.jp/Internet/itdb_shitsumon.nsf/html/shitsumon/b164232.htm"]]],["竹島", [["日本政府","日本固有の領土とし、領有権問題の平和的解決を求める。","https://www.mofa.go.jp/mofaj/area/takeshima/"],["韓国政府","独島は韓国固有の領土とし、領有権紛争は存在しないとする。","https://dokdo.mofa.go.kr/eng/dokdo/government_position.jsp"]]],["尖閣諸島", [["日本政府","日本固有の領土とし、解決すべき領有権問題は存在しないとする。","https://www.mofa.go.jp/mofaj/area/senkaku/"],["中国政府","釣魚島と付属島嶼は中国固有の領土と主張。","https://www.mfa.gov.cn/eng/zy/jj/diaodao_665718/pl/202406/t20240606_11378063.html"],["台湾当局","釣魚台列嶼は中華民国（台湾）の領土と主張。","https://en.mofa.gov.tw/cp.aspx?n=2919"]]]];
 function positions(root){const fold=el("details",null,"hl-section hl-position");fold.append(el("summary","現在の政府・当局の立場（短い補足）"),el("p","2026年12月10日確認。各当事者の主張を区別したもので、本文の歴史的事実の判定ではありません。ロシアの立場は日本の公的資料に引用された同国外務省声明を参照。","hl-note"));for(const [title,rows] of POSITIONS){const group=el("section");group.append(el("h3",title));for(const [who,what,url] of rows){const p=el("p");p.append(el("strong",who+"："),document.createTextNode(what+" "),link("出典",url));group.append(p)}fold.append(group)}root.append(fold)}
 

 // Offline lecture engine. No remote speech service or streamed video is required.
 function captionChunks(value,max=86){
  const out=[];let buf="";const flush=()=>{if(buf){out.push(buf);buf=""}};
  for(const sentence of String(value??"").match(/[^。！？\n]+[。！？\n]*|[。！？\n]+/gu)||[]){
   const chars=Array.from(sentence);if(Array.from(buf).length+chars.length>max)flush();
   if(chars.length<=max){buf+=sentence;continue}
   for(let i=0;i<chars.length;){let end=Math.min(i+max,chars.length);if(end<chars.length)for(let j=end-1;j>=i+Math.floor(max*.65);j--)if(/[、，；：・\s]/u.test(chars[j])){end=j+1;break}out.push(chars.slice(i,end).join(""));i=end}
  }flush();return out;
 }
 const uniqueText=a=>[...new Set(a.filter(x=>typeof x==="string"&&x.trim()).map(x=>x.trim()))];
 function sourcePairs(list){const out=[],seen=new Set();for(const x of list||[]){const a=Array.isArray(x)?x:["原資料",x];try{const u=new URL(a[1]);if(u.protocol!=="https:"||u.username||u.password||seen.has(u.href))continue;seen.add(u.href);out.push([String(a[0]||"原資料"),u.href])}catch{}}return out}
 function lectureScene(title,text,extra={}){return {title,text:String(text||""),...extra,sources:sourcePairs(extra.sources)}}
 const mapNarration={
 onin:["1467年、応仁の乱が始まった。旧国の色は代表勢力の参考であり京都の戦闘配置ではない。","1477年に大規模な戦闘は終息したが、各地の対立と権力再編は続いた。","1493年の明応の政変は幕府の政治構造が変化する節目の一つ。"],
 sengoku:["1493年ごろ。各地で守護・国人らの力関係が異なった。","1534年ごろ。旧国の中にも複数の勢力が存在した。","1560年、桶狭間の戦い。尾張・三河・駿河の位置関係を確認しよう。","1570年ごろ。地域ごとの代表勢力と個々の城の所属は区別しよう。"],
 world_trade:["1543年ごろの勢力図。九州の海域と沿岸部に注目しよう。交易航路を示す図ではない。","1549年、ザビエルが来日した。勢力図の色は宗教の分布ではない。","1570年ごろ。港湾と領国の地理的な位置関係を考える手がかりにしよう。"],
 nobunaga:["1560年。尾張・美濃・三河の位置を確認しよう。","1568年、信長は足利義昭を奉じて上洛した。尾張・美濃と畿内の位置関係に注目。","1573年、義昭は京都から追放された。幕府の終焉の節目だが各地の権力は一斉に消えてはいない。","1582年、本能寺の変で信長は死去した。年単位の勢力参考図は事件当日の配置ではない。"],
 hideyoshi:["1582年。本能寺の変後、秀吉が台頭した。","1585年、秀吉は関白に就任し、四国攻めも行われた。","1590年、小田原攻めで後北条氏が降伏し、奥羽への統制も進んだ。","1598年、秀吉が死去した。統一後の大名配置と後継政権の問題につなげよう。"],
 ieyasu:["1598年、秀吉死去の時期の勢力関係。","1600年、関ヶ原の戦い。徳川・東軍系の概括色を徳川家直轄領と混同しない。","1603年、家康が征夷大将軍に任じられた。政治制度と領地の変化を分けて読む。","1615年、大坂の陣で豊臣氏が滅亡した。大名統制の進展を考えよう。"],
 bakuhan:["1600年。戦後の転封・改易と領地の関係を考えよう。","1603年は江戸幕府成立の節目。全国が幕府直轄領になったわけではない。","1615年には武家諸法度が制定された。以後の藩領には別年代の史料が必要。"]
 };
 function courseFrames(L){
  const refs=sourcePairs((L.sources||[]).map(n=>COURSE_REFS[n])),sites=L.sites||[],out=[];
  const add=(title,text,extra={})=>{if(String(text||"").trim())out.push(lectureScene(title,text,{sources:refs,...extra}))};
  add("導入｜"+L.period,L.overview,{sites});add("背景と因果関係",L.change,{sites});
  (mapYears[L.id]||[]).forEach((year,i)=>add("勢力地図｜"+year+"年",mapNarration[L.id]?.[i]||year+"年の旧国単位の代表勢力を比較する。",{map:{lesson:L,year},sources:[["勢力図の出典・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]]}));
  const depth=STUDY_DEPTH[L.id]||[];add("中級｜背景と仕組み",depth[0],{sites});
  for(const s of STORY_BY_LESSON.get(L.id)||[])add("史実・逸話｜"+s.title,s.body+"\n資料の性質："+s.evidence,{sites:s.site?[s.site]:sites,sources:s.refs.map(n=>STORY_SOURCES[n]).filter(Boolean)});
  add("上級｜史料から考える",depth[1],{sites});add("現地で確かめる",L.visit,{sites});
  for(const [name,text] of L.terms||[])add("重要用語｜"+name,text);
  if(L.people?.length)add("関係人物",L.people.join("、")+"。人物伝と関係史跡から詳しく学べます。");
  add("復習","確認問題："+L.question+"。講義の下にある確認問題から回答できます。");return out;
 }
 function personFrames(p){
  const refs=sourcePairs([p.source]),out=[lectureScene(p.name+"｜"+p.life,p.lead,{sites:p.sites,sources:refs})];
  for(const [date,title,text] of p.chapters||[])out.push(lectureScene(date+"｜"+title,text,{sites:p.sites,sources:refs}));
  for(const s of personStories(p.name,p))out.push(lectureScene("逸話｜"+s.title,s.body+"\n資料の性質："+s.evidence,{sites:s.site?[s.site]:p.sites,sources:s.refs.map(i=>STORY_SOURCES[i]).filter(Boolean)}));
  if(p.note)out.push(lectureScene("史料と解釈",p.note,{sources:refs}));
  if(p.related?.length)out.push(lectureScene("関係人物",p.related.join("、")+"。関連人物伝へ進めます。",{sources:refs}));return out;
 }
 // Individual lecture inventory, 100 numbered castles, with source-specific chapter credits.
 const CASTLE_100_LECTURES={"1":{"id":1,"num":1,"name":"根室半島チャシ跡群","area":"北海道","question":"なぜチャシを城として学ぶのでしょうか。","frames":[{"title":"導入｜根室半島チャシ跡群","text":"なぜチャシを城として学ぶのでしょうか。 根室半島のチャシは、アイヌの人々の暮らしや社会を知る遺跡です。日本の戦国大名の城と同じ仕組みだったとは言えません。海岸に面した地形と壕は、見張り、防御、祭祀などの用途を考える手掛かりです。","sites":["根室半島チャシ跡群"],"sources":[["既存の個別調査資料","https://www.city.nemuro.hokkaido.jp/lifeinfo/kakuka/kyoikuiinkai/kyoikushiryokan/siryoukann/6677.html"]]},{"title":"城の歴史｜既存の個別調査資料","text":"16〜18世紀頃と考えられるアイヌのチャシ。市内32か所のうち24か所が国史跡。海に面する崖と壕を利用した遺構が多く、祭祀・見張り・防御など複数の用途が考えられる。","sites":["根室半島チャシ跡群"],"sources":[["既存の個別調査資料","https://www.city.nemuro.hokkaido.jp/lifeinfo/kakuka/kyoikuiinkai/kyoikushiryokan/siryoukann/6677.html"]]},{"title":"現地で確かめる","text":"崖の位置や壕で区切られた範囲を観察してください。チャシ跡群には複数の地点があり、一つの城の復元図として扱わないことが重要です。","sites":["根室半島チャシ跡群"],"sources":[["既存の個別調査資料","https://www.city.nemuro.hokkaido.jp/lifeinfo/kakuka/kyoikuiinkai/kyoikushiryokan/siryoukann/6677.html"]]},{"title":"文化財としての保存","text":"根室半島チャシ跡群は1983/04/26に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["根室半島チャシ跡群"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/66"]]},{"title":"復習","text":"なぜチャシを城として学ぶのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["根室半島チャシ跡群"],"sources":[["既存の個別調査資料","https://www.city.nemuro.hokkaido.jp/lifeinfo/kakuka/kyoikuiinkai/kyoikushiryokan/siryoukann/6677.html"]]}],"refs":[["既存の個別調査資料","https://www.city.nemuro.hokkaido.jp/lifeinfo/kakuka/kyoikuiinkai/kyoikushiryokan/siryoukann/6677.html"]],"years":[]},"2":{"id":2,"num":2,"name":"五稜郭","area":"北海道","question":"五角形の城は、なぜ幕末の箱館に造られたのでしょうか。","frames":[{"title":"導入｜五稜郭","text":"五角形の城は、なぜ幕末の箱館に造られたのでしょうか。 開港期の箱館では、外国との交流や防備が重要になりました。五稜郭は箱館奉行所の防備を目的とした要塞です。幕府の施設が明治維新期には旧幕府軍の拠点になったという変化に注目します。","sites":["五稜郭"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/7"]]},{"title":"城の歴史｜文化庁・指定資料","text":"箱館奉行所の防備を担うため安政期に工事が始まり、1864年に主要工事が完成した。明治維新期には裁判所が置かれ、その後旧幕府軍が拠点とし、1869年に新政府軍に降伏した。指定資料には明治初期の建物撤去についても記される。","sites":["五稜郭"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/7"]]},{"title":"現地で確かめる","text":"上空から見る五角形と、地上から見える堀や土塁を結びつけてください。復元された箱館奉行所と要塞の遺構を区別しましょう。","sites":["五稜郭"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/7"]]},{"title":"文化財としての保存","text":"五稜郭跡は1922/10/12に特別史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["五稜郭"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/7"]]},{"title":"復習","text":"五角形の城は、なぜ幕末の箱館に造られたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["五稜郭"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/7"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/7"]],"years":[]},"3":{"id":3,"num":3,"name":"松前城","area":"北海道","question":"なぜ江戸時代の終わりに松前の城が造り直されたのでしょうか。","frames":[{"title":"導入｜松前城","text":"なぜ江戸時代の終わりに松前の城が造り直されたのでしょうか。 福山館から幕末の福山城への改築は、松前氏の支配の拠点が海上防備の役割を強めたことを示します。松前の歴史を考えるときは、アイヌの人々との交易や関係も、藩の側の記録だけで説明しないようにします。","sites":["松前城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/17"]]},{"title":"城の歴史｜文化庁・指定資料","text":"松前慶広が1600年に福山城（福山館）の建設に着手し、1606年に完成した。幕末の海防政策により松前崇広が1850年から旧城を再築し、1854年に完成した。江戸初期の館と幕末の城を区別する必要がある。指定は館城跡も含む。","sites":["松前城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/17"]]},{"title":"現地で確かめる","text":"海に近い立地と城の方向に注意してください。福山館の時代、幕末の城、現在の復元建物はそれぞれ別の段階です。","sites":["松前城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/17"]]},{"title":"文化財としての保存","text":"松前氏城跡 福山城跡 館城跡は1935/06/07に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["松前城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/17"]]},{"title":"復習","text":"なぜ江戸時代の終わりに松前の城が造り直されたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["松前城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/17"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/17"]],"years":[]},"4":{"id":4,"num":4,"name":"弘前城","area":"青森県","question":"弘前城は、津軽氏の政治の中心としてどのように成立したのでしょうか。","frames":[{"title":"導入｜弘前城","text":"弘前城は、津軽氏の政治の中心としてどのように成立したのでしょうか。 堀越城から弘前へ居城を移したことは、津軽支配の中心の再編を意味します。江戸時代の藩主の居城として利用された城郭と、後の時代に建てられた現存天守の歴史は分けて理解します。","sites":["弘前城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/99"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1610年に工事が始まり、1611年に主要部が完成した。津軽信牧が堀越城から移り、歴代津軽氏の居城となった。台地の西端に本丸を置き、二之郭・三之郭や低地の北之郭・西之郭を組み合わせている。指定は種里城・堀越城も含む。","sites":["弘前城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/99"]]},{"title":"現地で確かめる","text":"台地の端の本丸、低い場所の郭、堀の位置を比べます。天守の大きさだけでは城全体の規模は分かりません。","sites":["弘前城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/99"]]},{"title":"文化財としての保存","text":"津軽氏城跡 種里城跡 堀越城跡 弘前城跡は1952/03/29に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["弘前城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/99"]]},{"title":"復習","text":"弘前城は、津軽氏の政治の中心としてどのように成立したのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["弘前城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/99"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/99"]],"years":[]},"5":{"id":5,"num":5,"name":"根城","area":"青森県","question":"根城に天守がなくても城の歴史が分かるのはなぜでしょうか。","frames":[{"title":"導入｜根城","text":"根城に天守がなくても城の歴史が分かるのはなぜでしょうか。 南部師行とその一族の拠点は、南北朝期の北奥の政治と深く関係しました。後の移封による廃城は、地域を治める拠点が移ることで城の役割が終わる例です。","sites":["根城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/95"]]},{"title":"城の歴史｜文化庁・指定資料","text":"南部氏の一族である八戸氏の居城。南部師行が北畠顕家に従って北奥へ進出し、その後一族が拠点としたと伝わる。馬淵川右岸の台地に本丸・中館などが配置され、土塁や堀が城の構造を伝える。遠野への移封後に廃城となった。","sites":["根城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/95"]]},{"title":"現地で確かめる","text":"本丸と中館など、台地上の複数の区画を見比べます。発掘に基づく復元建物から中世武士の生活を考えましょう。","sites":["根城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/95"]]},{"title":"文化財としての保存","text":"根城跡は1941/12/13に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["根城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/95"]]},{"title":"復習","text":"根城に天守がなくても城の歴史が分かるのはなぜでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["根城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/95"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/95"]],"years":[]},"6":{"id":6,"num":6,"name":"盛岡城","area":"岩手県","question":"盛岡城の石垣は、藩の成立とどのように関係するのでしょうか。","frames":[{"title":"導入｜盛岡城","text":"盛岡城の石垣は、藩の成立とどのように関係するのでしょうか。 南部氏が居城を整備したことは、近世盛岡藩の政治の中心を形成する過程でした。北上川と中津川に近い立地は、城下町と交通を考える手掛かりです。","sites":["盛岡城"],"sources":[["既存の個別調査資料","https://www.city.morioka.iwate.jp/kurashi/midori/koen/1010491"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/141"]]},{"title":"城の歴史｜既存の個別調査資料","text":"南部信直が居城移転を決め、1597年に利直を総奉行として築城を開始したと伝わる。現在は城跡公園に石垣が残る。","sites":["盛岡城"],"sources":[["既存の個別調査資料","https://www.city.morioka.iwate.jp/kurashi/midori/koen/1010491"]]},{"title":"城の歴史｜文化庁・指定資料","text":"南部氏が慶長期から築城し、1633年に全体の工事が完了したとされる。本丸・二ノ丸・三ノ丸を備え、明治維新まで盛岡藩の居城だった。建物の撤去後、1906年に公園となった。石垣・堀・土塁が城郭の構成を伝える。","sites":["盛岡城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/141"]]},{"title":"現地で確かめる","text":"石垣が区切る曲輪の高さを比べ、平地と丘の接続を確認します。建物が失われた後も石垣から城の構成を読み取れます。","sites":["盛岡城"],"sources":[["既存の個別調査資料","https://www.city.morioka.iwate.jp/kurashi/midori/koen/1010491"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/141"]]},{"title":"文化財としての保存","text":"盛岡城跡は1937/04/17に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["盛岡城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/141"]]},{"title":"復習","text":"盛岡城の石垣は、藩の成立とどのように関係するのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["盛岡城"],"sources":[["既存の個別調査資料","https://www.city.morioka.iwate.jp/kurashi/midori/koen/1010491"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/141"]]}],"refs":[["既存の個別調査資料","https://www.city.morioka.iwate.jp/kurashi/midori/koen/1010491"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/141"]],"years":[]},"7":{"id":7,"num":7,"name":"多賀城","area":"宮城県","question":"多賀城は戦国時代の城とは何が違うのでしょうか。","frames":[{"title":"導入｜多賀城","text":"多賀城は戦国時代の城とは何が違うのでしょうか。 古代の陸奥国の国府と鎮守府は、行政と軍事の拠点でした。政庁で政務や儀式が行われたことから、城柵の役割は単なる防御ではありません。","sites":["多賀城"],"sources":[["既存の個別調査資料","https://www.tagakan.jp/view/detail.html?content=2"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/181"]]},{"title":"城の歴史｜既存の個別調査資料","text":"724年に大野東人が創建。陸奥国府・鎮守府が置かれた古代城柵で、中央の政庁で政務・儀式が行われた。現在は発掘調査を踏まえて遺構が整備されている。","sites":["多賀城"],"sources":[["既存の個別調査資料","https://www.tagakan.jp/view/detail.html?content=2"]]},{"title":"城の歴史｜文化庁・指定資料","text":"古代の東北経営に関わる政治・軍事の拠点で、鎮守府が置かれた。丘陵の地形を活用し、土塁・土壇・礎石などが残る。近くの寺院跡には古代の瓦や堂塔の配置を示す遺構がある。指定地には城跡と寺跡の双方が含まれる。","sites":["多賀城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/181"]]},{"title":"現地で確かめる","text":"政庁跡、道路、城柵の範囲、碑を別々の証拠として見ます。復元整備と発掘で確認された遺構を区別してください。","sites":["多賀城"],"sources":[["既存の個別調査資料","https://www.tagakan.jp/view/detail.html?content=2"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/181"]]},{"title":"文化財としての保存","text":"多賀城跡 附 寺跡は1922/10/12に特別史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["多賀城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/181"]]},{"title":"復習","text":"多賀城は戦国時代の城とは何が違うのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["多賀城"],"sources":[["既存の個別調査資料","https://www.tagakan.jp/view/detail.html?content=2"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/181"]]}],"refs":[["既存の個別調査資料","https://www.tagakan.jp/view/detail.html?content=2"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/181"]],"years":[]},"8":{"id":8,"num":8,"name":"仙台城","area":"宮城県","question":"伊達政宗はなぜ青葉山に本拠を築いたのでしょうか。","frames":[{"title":"導入｜仙台城","text":"伊達政宗はなぜ青葉山に本拠を築いたのでしょうか。 関ヶ原の戦いを経て、伊達氏は仙台に藩政の中心を整えました。丘陵の本丸と、後に整備された二ノ丸は、城の機能が時代とともに変わったことを示します。","sites":["仙台城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3371"]]},{"title":"城の歴史｜文化庁・指定資料","text":"伊達政宗が1601年に青葉山丘陵で本丸の造営を開始した。広瀬川に突き出した標高約115mの丘陵に本丸を設け、北側に二ノ丸、東側に三ノ丸を配した。二代藩主伊達忠宗の時代には1638年から二ノ丸の造営が進められた。","sites":["仙台城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3371"]]},{"title":"現地で確かめる","text":"広瀬川の地形と本丸の高さ、二ノ丸との位置関係を比べます。現在の仙台城跡の範囲は、山上だけに限られません。","sites":["仙台城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3371"]]},{"title":"文化財としての保存","text":"仙台城跡は2003/08/27に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["仙台城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/3371"]]},{"title":"復習","text":"伊達政宗はなぜ青葉山に本拠を築いたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["仙台城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3371"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3371"]],"years":[]},"9":{"id":9,"num":9,"name":"久保田城","area":"秋田県","question":"佐竹氏が常陸から秋田に移ったことで、何が変わったのでしょうか。","frames":[{"title":"導入｜久保田城","text":"佐竹氏が常陸から秋田に移ったことで、何が変わったのでしょうか。 関ヶ原後の移封は、佐竹氏が秋田に新たな政治拠点を整える契機になりました。久保田城は藩の行政と城下町の形成の両方に関係しています。","sites":["久保田城"],"sources":[["既存の個別調査資料","https://www.city.akita.lg.jp/shisetsu/hakubutukan-tpsyokan/1011113/1006562.html"]]},{"title":"城の歴史｜既存の個別調査資料","text":"関ヶ原の戦い後、秋田に移封された佐竹義宣が久保田城と城下町を築いた。御隅櫓は本丸北西にあった櫓を復元したもの。","sites":["久保田城"],"sources":[["既存の個別調査資料","https://www.city.akita.lg.jp/shisetsu/hakubutukan-tpsyokan/1011113/1006562.html"]]},{"title":"年表｜1602年","text":"1602年、佐竹義宣が出羽へ国替え。","sites":["久保田城"],"sources":[["年表資料","https://www.city.akita.lg.jp/kanko/kanrenshisetsu/1002685/1009873/1009870/1002300.html"]]},{"title":"年表｜1603年5月","text":"1603年5月、久保田城の築城を開始。","sites":["久保田城"],"sources":[["年表資料","https://www.city.akita.lg.jp/kanko/kanrenshisetsu/1002685/1009873/1009870/1002300.html"]]},{"title":"年表｜1604年8月","text":"1604年8月、義宣が久保田城に入城。","sites":["久保田城"],"sources":[["年表資料","https://www.city.akita.lg.jp/kanko/kanrenshisetsu/1002685/1009873/1009870/1002300.html"]]},{"title":"年表｜1631年頃","text":"1631年頃、城普請が完成したとされる。","sites":["久保田城"],"sources":[["年表資料","https://www.city.akita.lg.jp/kanko/kanrenshisetsu/1002685/1009873/1009870/1002300.html"]]},{"title":"現地で確かめる","text":"土塁と堀を中心に見学します。復元された御隅櫓と、当時から残る地形・遺構を混同しないようにします。","sites":["久保田城"],"sources":[["既存の個別調査資料","https://www.city.akita.lg.jp/shisetsu/hakubutukan-tpsyokan/1011113/1006562.html"]]},{"title":"復習","text":"佐竹氏が常陸から秋田に移ったことで、何が変わったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["久保田城"],"sources":[["既存の個別調査資料","https://www.city.akita.lg.jp/shisetsu/hakubutukan-tpsyokan/1011113/1006562.html"]]}],"refs":[["既存の個別調査資料","https://www.city.akita.lg.jp/shisetsu/hakubutukan-tpsyokan/1011113/1006562.html"]],"years":[]},"10":{"id":10,"num":10,"name":"山形城","area":"山形県","question":"山形城はなぜ戦国時代から江戸時代に姿を変えたのでしょうか。","frames":[{"title":"導入｜山形城","text":"山形城はなぜ戦国時代から江戸時代に姿を変えたのでしょうか。 最上義光は戦国末期に城を拡張し、慶長出羽合戦では上杉勢と対抗しました。最上氏改易後の鳥居氏の改修は、城の姿が一人の城主だけで完成したわけではないことを示します。","sites":["山形城"],"sources":[["自治体・個別調査資料","https://www.city.yamagata-yamagata.lg.jp/kakuka/machizukuri/koen/sogo/yamagatajo/history/"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"斯波兼頼が1357年に築いた城を、最上義光が戦国末期に拡張した。1600年の慶長出羽合戦で東軍側として上杉勢と対抗し、戦後に最上氏の領国が拡大した。1622年の改易後、鳥居忠政が大改修を行い、現在の二ノ丸の石垣や堀につながる城郭を整えた。1986年に国史跡となった。","sites":["山形城"],"sources":[["自治体・個別調査資料","https://www.city.yamagata-yamagata.lg.jp/kakuka/machizukuri/koen/sogo/yamagatajo/history/"]]},{"title":"年表｜1357年","text":"1357年、斯波兼頼が築城。","sites":["山形城"],"sources":[["年表資料","https://www.city.yamagata-yamagata.lg.jp/kakuka/machizukuri/koen/sogo/yamagatajo/history/"]]},{"title":"年表｜1600年","text":"1600年、慶長出羽合戦。","sites":["山形城"],"sources":[["年表資料","https://www.city.yamagata-yamagata.lg.jp/kakuka/machizukuri/koen/sogo/yamagatajo/history/"]]},{"title":"年表｜1622年","text":"1622年、最上氏改易、鳥居忠政が入封。","sites":["山形城"],"sources":[["年表資料","https://www.city.yamagata-yamagata.lg.jp/kakuka/machizukuri/koen/sogo/yamagatajo/history/"]]},{"title":"年表｜1986年","text":"1986年、国史跡に指定。","sites":["山形城"],"sources":[["年表資料","https://www.city.yamagata-yamagata.lg.jp/kakuka/machizukuri/koen/sogo/yamagatajo/history/"]]},{"title":"勢力図｜1600年","text":"1600年の全国の代表勢力を見てみましょう。山形城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["山形城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1600},{"title":"現地で確かめる","text":"二ノ丸の堀と石垣、東大手門の復元を見比べます。戦国期の城と近世の大改修を同じ段階として扱わないことが重要です。","sites":["山形城"],"sources":[["自治体・個別調査資料","https://www.city.yamagata-yamagata.lg.jp/kakuka/machizukuri/koen/sogo/yamagatajo/history/"]]},{"title":"遺構・見どころ","text":"二ノ丸東大手門、石垣、堀、本丸の復元整備。","sites":["山形城"],"sources":[["個別資料","https://www.city.yamagata-yamagata.lg.jp/kakuka/machizukuri/koen/sogo/yamagatajo/history/"]]},{"title":"文化財としての保存","text":"山形城跡は1986/05/28に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["山形城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/318"]]},{"title":"復習","text":"山形城はなぜ戦国時代から江戸時代に姿を変えたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["山形城"],"sources":[["自治体・個別調査資料","https://www.city.yamagata-yamagata.lg.jp/kakuka/machizukuri/koen/sogo/yamagatajo/history/"]]}],"refs":[["自治体・個別調査資料","https://www.city.yamagata-yamagata.lg.jp/kakuka/machizukuri/koen/sogo/yamagatajo/history/"]],"years":[1600]},"11":{"id":11,"num":11,"name":"二本松城","area":"福島県","question":"二本松城の箕輪門から戊辰戦争まで、どのような変化があったのでしょうか。","frames":[{"title":"導入｜二本松城","text":"二本松城の箕輪門から戊辰戦争まで、どのような変化があったのでしょうか。 中世の城を基礎に、丹羽氏が近世藩政の城を整えました。幕末の戊辰戦争では城が戦場となり、近世の政治拠点としての歴史が大きく変わりました。","sites":["二本松城"],"sources":[["既存の個別調査資料","https://www.nihonmatsu-kanko.jp/?p=672"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003538"]]},{"title":"城の歴史｜既存の個別調査資料","text":"丹羽光重による城の整備で箕輪門が造られた。戊辰戦争で焼失し、1982年に再建された。","sites":["二本松城"],"sources":[["既存の個別調査資料","https://www.nihonmatsu-kanko.jp/?p=672"]]},{"title":"城の歴史｜文化庁・指定資料","text":"白旗ヶ峯を中心に丘陵の自然地形を生かした中世・近世の城跡。1414年に畠山満泰が拠点を構えたことを始まりとする伝承がある。1586年に伊達政宗が畠山氏を滅ぼした際、城が焼かれたとされる。","sites":["二本松城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003538"]]},{"title":"現地で確かめる","text":"山上の遺構と山麓の門を区別して見ます。再建された箕輪門は当時の建物そのものではなく、復元・再建の歴史も伝えます。","sites":["二本松城"],"sources":[["既存の個別調査資料","https://www.nihonmatsu-kanko.jp/?p=672"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003538"]]},{"title":"文化財としての保存","text":"二本松城跡は2007/07/26に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["二本松城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/00003538"]]},{"title":"復習","text":"二本松城の箕輪門から戊辰戦争まで、どのような変化があったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["二本松城"],"sources":[["既存の個別調査資料","https://www.nihonmatsu-kanko.jp/?p=672"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003538"]]}],"refs":[["既存の個別調査資料","https://www.nihonmatsu-kanko.jp/?p=672"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003538"]],"years":[]},"12":{"id":12,"num":12,"name":"会津若松城","area":"福島県","question":"会津若松城が戊辰戦争の象徴になった理由は何でしょうか。","frames":[{"title":"導入｜会津若松城","text":"会津若松城が戊辰戦争の象徴になった理由は何でしょうか。 黒川城を近世城郭に改修した時代と、会津松平氏が藩政を担った時代を分けて考えます。1868年の戦いは城の軍事的な役割と、政権交代の影響を伝えます。","sites":["会津若松城"],"sources":[["既存の個別調査資料","https://samurai-city.jp/ja/experience/1107"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/354"]]},{"title":"城の歴史｜既存の個別調査資料","text":"東黒川館を起源とし、戊辰戦争では約1か月の攻防があった。2011年に天守の瓦を幕末当時の赤瓦に葺き替えた。","sites":["会津若松城"],"sources":[["既存の個別調査資料","https://samurai-city.jp/ja/experience/1107"]]},{"title":"城の歴史｜文化庁・指定資料","text":"芦名氏の築城に始まると伝わり、1590年に入封した蒲生氏郷が城郭を改修した。1643年に保科正之が入城し、会津藩の居城として明治維新まで続いた。戊辰戦争の舞台となり、石垣や堀が旧城の構造を伝えている。","sites":["会津若松城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/354"]]},{"title":"現地で確かめる","text":"赤瓦は幕末期の姿を伝えるための復元整備です。現在の天守と当時の建物、石垣や堀の歴史を区別してください。","sites":["会津若松城"],"sources":[["既存の個別調査資料","https://samurai-city.jp/ja/experience/1107"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/354"]]},{"title":"文化財としての保存","text":"若松城跡は1934/12/28に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["会津若松城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/354"]]},{"title":"復習","text":"会津若松城が戊辰戦争の象徴になった理由は何でしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["会津若松城"],"sources":[["既存の個別調査資料","https://samurai-city.jp/ja/experience/1107"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/354"]]}],"refs":[["既存の個別調査資料","https://samurai-city.jp/ja/experience/1107"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/354"]],"years":[]},"13":{"id":13,"num":13,"name":"白河小峰城","area":"福島県","question":"小峰城は中世の城からどのように近世城郭に変わったのでしょうか。","frames":[{"title":"導入｜白河小峰城","text":"小峰城は中世の城からどのように近世城郭に変わったのでしょうか。 丹羽長重の大改修は、中世の白河結城氏の城を、石垣を用いた近世の城へ転換する過程でした。戊辰戦争での焼失は、城の利用が終わっていく時代の変化と関係します。","sites":["白河小峰城"],"sources":[["既存の個別調査資料","https://www.city.shirakawa.fukushima.jp/page/page009117.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003679"]]},{"title":"城の歴史｜既存の個別調査資料","text":"14世紀中頃に白河結城氏が築いたとされ、1629年から丹羽長重による大改修で石垣を多用する近世城郭となった。三重櫓・前御門は復元。","sites":["白河小峰城"],"sources":[["既存の個別調査資料","https://www.city.shirakawa.fukushima.jp/page/page009117.html"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1627年に白河藩主となった丹羽氏が、中世の白川結城氏の城を改修して近世城郭に整えた。阿武隈川右岸の丘陵上に位置し、東北への交通の要所を押さえる石垣造りの城である。","sites":["白河小峰城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003679"]]},{"title":"現地で確かめる","text":"三重櫓と前御門は復元された建物です。石垣の積み方や郭の配置を、建築の復元と別々に観察しましょう。","sites":["白河小峰城"],"sources":[["既存の個別調査資料","https://www.city.shirakawa.fukushima.jp/page/page009117.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003679"]]},{"title":"文化財としての保存","text":"小峰城跡は2010/08/05に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["白河小峰城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/00003679"]]},{"title":"復習","text":"小峰城は中世の城からどのように近世城郭に変わったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["白河小峰城"],"sources":[["既存の個別調査資料","https://www.city.shirakawa.fukushima.jp/page/page009117.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003679"]]}],"refs":[["既存の個別調査資料","https://www.city.shirakawa.fukushima.jp/page/page009117.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003679"]],"years":[]},"14":{"id":14,"num":14,"name":"水戸城","area":"茨城県","question":"水戸城にはなぜ藩校弘道館が関係するのでしょうか。","frames":[{"title":"導入｜水戸城","text":"水戸城にはなぜ藩校弘道館が関係するのでしょうか。 佐竹氏の城を経て、水戸徳川家の藩政の中心となりました。城は戦うためだけの施設ではなく、政治や教育を支える城下の制度と一体でした。","sites":["水戸城"],"sources":[["既存の個別調査資料","https://www.city.mito.lg.jp/site/education/5372.html"]]},{"title":"城の歴史｜既存の個別調査資料","text":"明治期に取り壊された大手門は2020年に復元公開。二の丸角櫓・土塀も整備され、歴史や整備事業の資料を見学できる。","sites":["水戸城"],"sources":[["既存の個別調査資料","https://www.city.mito.lg.jp/site/education/5372.html"]]},{"title":"年表｜2020年2月4日","text":"2020年2月4日、木造の復元大手門が完成。","sites":["水戸城"],"sources":[["年表資料","https://www.city.mito.lg.jp/site/education/5371.html"]]},{"title":"現地で確かめる","text":"台地を切る深い堀、復元大手門、弘道館の位置を比べます。復元門から城の当時の規模を過大に推定しないようにします。","sites":["水戸城"],"sources":[["既存の個別調査資料","https://www.city.mito.lg.jp/site/education/5372.html"]]},{"title":"復習","text":"水戸城にはなぜ藩校弘道館が関係するのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["水戸城"],"sources":[["既存の個別調査資料","https://www.city.mito.lg.jp/site/education/5372.html"]]}],"refs":[["既存の個別調査資料","https://www.city.mito.lg.jp/site/education/5372.html"]],"years":[]},"15":{"id":15,"num":15,"name":"足利氏館","area":"栃木県","question":"寺院の鑁阿寺が武家館の跡であるとはどういうことでしょうか。","frames":[{"title":"導入｜足利氏館","text":"寺院の鑁阿寺が武家館の跡であるとはどういうことでしょうか。 足利氏の邸宅と持仏堂の伝承は、武士の居住と信仰のつながりを示します。後に寺院として整えられたため、現在の寺院景観だけで館の時代を説明することはできません。","sites":["足利氏館"],"sources":[["既存の個別調査資料","https://www.city.ashikaga.tochigi.jp/industory/000061/000334/p002763.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/468"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"足利義兼が1196年に邸内に持仏堂を設けたと伝わる。足利義氏が寺院として整備し、一門の氏寺となった。方形の土塁と堀は鎌倉時代の武家館の姿を伝え、本堂は国宝。1922年に国史跡に指定された。","sites":["足利氏館"],"sources":[["自治体・個別調査資料","https://www.city.ashikaga.tochigi.jp/industory/000061/000334/p002763.html"]]},{"title":"城の歴史｜既存の個別調査資料","text":"足利義兼が1196年に館内に持仏堂を設けたと伝わる。足利義氏が寺院を整えた。方形の館跡を囲む堀・土塁が残り、本堂は国宝。","sites":["足利氏館"],"sources":[["既存の個別調査資料","https://www.city.ashikaga.tochigi.jp/industory/000061/000334/p002763.html"]]},{"title":"城の歴史｜文化庁・指定資料","text":"足利氏の館で、館内の持仏堂が発展して氏寺である鑁阿寺となった。境内を囲う堀・土塁と四方の門は、中世の武家居館の構造を知る手掛かりとなる。","sites":["足利氏館"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/468"]]},{"title":"年表｜1196年","text":"1196年、義兼が持仏堂を設けたと伝わる。","sites":["足利氏館"],"sources":[["年表資料","https://www.city.ashikaga.tochigi.jp/industory/000061/000334/p002763.html"]]},{"title":"年表｜1922年","text":"1922年、国史跡に指定。","sites":["足利氏館"],"sources":[["年表資料","https://www.city.ashikaga.tochigi.jp/industory/000061/000334/p002763.html"]]},{"title":"現地で確かめる","text":"方形の土塁、水堀、本堂を見比べます。中世武家館の地割と後の寺院建築は、それぞれ異なる歴史の証拠です。","sites":["足利氏館"],"sources":[["既存の個別調査資料","https://www.city.ashikaga.tochigi.jp/industory/000061/000334/p002763.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/468"]]},{"title":"遺構・見どころ","text":"周囲の土塁と水堀、方形の館の地割、本堂。","sites":["足利氏館"],"sources":[["個別資料","https://www.city.ashikaga.tochigi.jp/industory/000061/000334/p002763.html"]]},{"title":"文化財としての保存","text":"足利氏宅跡（鑁阿寺）は1922/03/08に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["足利氏館"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/468"]]},{"title":"復習","text":"寺院の鑁阿寺が武家館の跡であるとはどういうことでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["足利氏館"],"sources":[["既存の個別調査資料","https://www.city.ashikaga.tochigi.jp/industory/000061/000334/p002763.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/468"]]}],"refs":[["既存の個別調査資料","https://www.city.ashikaga.tochigi.jp/industory/000061/000334/p002763.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/468"]],"years":[]},"16":{"id":16,"num":16,"name":"箕輪城","area":"群馬県","question":"箕輪城ではなぜ尾根を大きく切る堀が必要だったのでしょうか。","frames":[{"title":"導入｜箕輪城","text":"箕輪城ではなぜ尾根を大きく切る堀が必要だったのでしょうか。 長野氏から武田氏などへ支配が移り、井伊直政の在城期には改修が進みました。城主交替を通じて防御の構成も変化し、現在見られる遺構には複数の時代が重なっています。","sites":["箕輪城"],"sources":[["自治体・個別調査資料","https://www.city.takasaki.gunma.jp/page/6448.html"],["既存の個別調査資料","https://www.city.takasaki.gunma.jp/site/sightseeing/6449.html"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"榛名山麓の尾根に沿う広い城郭。長野氏の城を経て改修され、現在見られる縄張りは井伊直政の在城期の姿を伝える。二の丸南側の大堀切が城を分断し、土橋で結んでいた。1987年に国史跡となった。","sites":["箕輪城"],"sources":[["自治体・個別調査資料","https://www.city.takasaki.gunma.jp/page/6448.html"]]},{"title":"城の歴史｜既存の個別調査資料","text":"戦国期に長野氏が築いた城。長野業政の時代には武田氏と争った。現在の遺構は井伊直政在城期の姿に近いとされ、三の丸の石垣などが残る。1987年に国史跡指定。","sites":["箕輪城"],"sources":[["既存の個別調査資料","https://www.city.takasaki.gunma.jp/site/sightseeing/6449.html"]]},{"title":"勢力図｜1560年","text":"1560年の全国の代表勢力を見てみましょう。箕輪城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["箕輪城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1560},{"title":"勢力図｜1590年","text":"1590年の全国の代表勢力を見てみましょう。箕輪城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["箕輪城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1590},{"title":"現地で確かめる","text":"大堀切と土橋を観察し、曲輪同士をどのようにつなぐか考えます。伝承上の城主と発掘で分かる改修時期を区別しましょう。","sites":["箕輪城"],"sources":[["自治体・個別調査資料","https://www.city.takasaki.gunma.jp/page/6448.html"],["既存の個別調査資料","https://www.city.takasaki.gunma.jp/site/sightseeing/6449.html"]]},{"title":"遺構・見どころ","text":"大堀切、土橋、曲輪、尾根と断崖を利用した構造。","sites":["箕輪城"],"sources":[["個別資料","https://www.city.takasaki.gunma.jp/page/6448.html"]]},{"title":"文化財としての保存","text":"箕輪城跡は1987/12/17に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["箕輪城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/571"]]},{"title":"復習","text":"箕輪城ではなぜ尾根を大きく切る堀が必要だったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["箕輪城"],"sources":[["自治体・個別調査資料","https://www.city.takasaki.gunma.jp/page/6448.html"],["既存の個別調査資料","https://www.city.takasaki.gunma.jp/site/sightseeing/6449.html"]]}],"refs":[["自治体・個別調査資料","https://www.city.takasaki.gunma.jp/page/6448.html"],["既存の個別調査資料","https://www.city.takasaki.gunma.jp/site/sightseeing/6449.html"]],"years":[1560,1590]},"17":{"id":17,"num":17,"name":"金山城","area":"群馬県","question":"金山城の石垣は、関東の山城に対する理解をどう変えたのでしょうか。","frames":[{"title":"導入｜金山城","text":"金山城の石垣は、関東の山城に対する理解をどう変えたのでしょうか。 岩松氏、横瀬・由良氏、北条氏への支配の変化を追うと、上野国の地域勢力と大名の関係が見えてきます。1590年の廃城は小田原攻め後の関東再編と関係します。","sites":["金山城"],"sources":[["既存の個別調査資料","https://www.city.ota.gunma.jp/page/4378.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/541"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"1469年、岩松家純の命により築かれたと考えられる。横瀬・由良氏、北条氏へと支配が移り、1590年に廃城となった。四方へ延びる尾根を曲輪に利用し、山頂の実城を守った。石敷きや石垣の発掘は関東の戦国期山城の理解を変えた。1934年の史跡指定に加え2002年に指定範囲が拡大した。","sites":["金山城"],"sources":[["自治体・個別調査資料","https://www.city.ota.gunma.jp/page/4378.html"]]},{"title":"城の歴史｜既存の個別調査資料","text":"1469年に岩松家純の命で築かれたとされる。岩松氏から横瀬・由良氏、北条氏へと支配が移り、1590年に廃城。標高239mの尾根上に曲輪を配置し、堀切・土塁・石垣・石敷きが残る。1934年に国史跡指定、2002年に追加指定。","sites":["金山城"],"sources":[["既存の個別調査資料","https://www.city.ota.gunma.jp/page/4378.html"]]},{"title":"城の歴史｜文化庁・指定資料","text":"文明年間に岩松氏が築いたと伝わる山城。山頂の本丸跡には新田神社があり、周辺に石垣が残る。山の尾根を堀切で遮断し、二ノ丸・三ノ丸、日ノ池・月ノ池などを配した。山城の防御構造を伝える遺跡として重要である。","sites":["金山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/541"]]},{"title":"年表｜1469年","text":"1469年、岩松家純による築城。","sites":["金山城"],"sources":[["年表資料","https://www.city.ota.gunma.jp/page/4142.html"]]},{"title":"年表｜1495年","text":"1495年、岩松尚純方による攻撃と和約。","sites":["金山城"],"sources":[["年表資料","https://www.city.ota.gunma.jp/page/4142.html"]]},{"title":"年表｜1590年","text":"1590年、北条氏の敗北に伴い廃城。","sites":["金山城"],"sources":[["年表資料","https://www.city.ota.gunma.jp/page/4142.html"]]},{"title":"年表｜1934年","text":"1934年、国史跡に指定。","sites":["金山城"],"sources":[["年表資料","https://www.city.ota.gunma.jp/page/4142.html"]]},{"title":"年表｜2002年","text":"2002年、史跡範囲を追加指定。","sites":["金山城"],"sources":[["年表資料","https://www.city.ota.gunma.jp/page/4142.html"]]},{"title":"勢力図｜1493年","text":"1493年の全国の代表勢力を見てみましょう。金山城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["金山城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1493},{"title":"勢力図｜1590年","text":"1590年の全国の代表勢力を見てみましょう。金山城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["金山城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1590},{"title":"現地で確かめる","text":"大手虎口、日ノ池、月ノ池、石垣や石敷きを見ます。発掘された石材と整備によって復元された部分は分けて考えます。","sites":["金山城"],"sources":[["既存の個別調査資料","https://www.city.ota.gunma.jp/page/4378.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/541"]]},{"title":"遺構・見どころ","text":"大手虎口、日ノ池、月ノ池、堀切、石垣。現在の整備・復元部分と実際の遺構を区別する。","sites":["金山城"],"sources":[["個別資料","https://www.city.ota.gunma.jp/page/4378.html"]]},{"title":"文化財としての保存","text":"金山城跡は1934/12/28に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["金山城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/541"]]},{"title":"復習","text":"金山城の石垣は、関東の山城に対する理解をどう変えたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["金山城"],"sources":[["既存の個別調査資料","https://www.city.ota.gunma.jp/page/4378.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/541"]]}],"refs":[["既存の個別調査資料","https://www.city.ota.gunma.jp/page/4378.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/541"]],"years":[1493,1590]},"18":{"id":18,"num":18,"name":"鉢形城","area":"埼玉県","question":"鉢形城では川の地形がどのような役割を果たしたのでしょうか。","frames":[{"title":"導入｜鉢形城","text":"鉢形城では川の地形がどのような役割を果たしたのでしょうか。 長尾景春の築城を経て、北条氏邦の拠点となりました。1590年の開城は、小田原城だけでなく北条氏の支城が再編される過程の一つです。","sites":["鉢形城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/601"]]},{"title":"城の歴史｜文化庁・指定資料","text":"長尾景春の築城に始まり、後に北条氏邦の拠点となった。1590年の小田原攻めでは前田利家・上杉景勝らに包囲され、開城後に廃城となった。荒川と深沢川の地形を生かし、本丸・二ノ丸・三ノ丸・諏訪曲輪などを配した。","sites":["鉢形城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/601"]]},{"title":"勢力図｜1590年","text":"1590年の全国の代表勢力を見てみましょう。鉢形城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["鉢形城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1590},{"title":"現地で確かめる","text":"荒川と深沢川に挟まれた台地、郭を区切る堀を確認します。近くの川は城の立地の重要な証拠です。","sites":["鉢形城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/601"]]},{"title":"文化財としての保存","text":"鉢形城跡は1932/04/19に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["鉢形城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/601"]]},{"title":"復習","text":"鉢形城では川の地形がどのような役割を果たしたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["鉢形城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/601"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/601"]],"years":[1590]},"19":{"id":19,"num":19,"name":"川越城","area":"埼玉県","question":"川越城の本丸御殿から何を学べるのでしょうか。","frames":[{"title":"導入｜川越城","text":"川越城の本丸御殿から何を学べるのでしょうか。 中世の太田氏の築城と、江戸時代の川越藩の政治拠点を分けて考えます。幕末期の御殿は戦国時代の防御施設ではなく、藩主の生活や政務の空間を伝えます。","sites":["川越城"],"sources":[["既存の個別調査資料","https://www.city.kawagoe.saitama.jp/museum/honmaru/1011573.html"]]},{"title":"城の歴史｜既存の個別調査資料","text":"1848年に川越藩主松平斉典が本丸御殿を造営。現存する玄関部分と移築復元された家老詰所を公開。","sites":["川越城"],"sources":[["既存の個別調査資料","https://www.city.kawagoe.saitama.jp/museum/honmaru/1011573.html"]]},{"title":"年表｜1848年","text":"1848年、川越藩主松平斉典が本丸御殿を造営。","sites":["川越城"],"sources":[["年表資料","https://www.city.kawagoe.saitama.jp/museum/honmaru/1011573.html"]]},{"title":"現地で確かめる","text":"玄関など現存部分と移築復元部分を区別します。御殿の部屋の配置から近世の城の役割を考えましょう。","sites":["川越城"],"sources":[["既存の個別調査資料","https://www.city.kawagoe.saitama.jp/museum/honmaru/1011573.html"]]},{"title":"復習","text":"川越城の本丸御殿から何を学べるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["川越城"],"sources":[["既存の個別調査資料","https://www.city.kawagoe.saitama.jp/museum/honmaru/1011573.html"]]}],"refs":[["既存の個別調査資料","https://www.city.kawagoe.saitama.jp/museum/honmaru/1011573.html"]],"years":[]},"20":{"id":20,"num":20,"name":"佐倉城","area":"千葉県","question":"佐倉城ではなぜ石垣より土の遺構が重要なのでしょうか。","frames":[{"title":"導入｜佐倉城","text":"佐倉城ではなぜ石垣より土の遺構が重要なのでしょうか。 土井利勝による近世城郭整備を経て、佐倉は譜代大名の拠点となりました。城の防御には石だけでなく土塁、空堀、角馬出しが活用されました。","sites":["佐倉城"],"sources":[["自治体・個別調査資料","https://japan-heritage.bunka.go.jp/ja/lp/castles/"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"土井利勝が1611年から約7年かけて築いたとされる近世城郭。譜代大名が歴代の城主となり、堀田氏も佐倉を治めた。城郭の防御には土塁、水堀、空堀、角馬出しが多用され、建物を失った現在も土の遺構が良好に残る。","sites":["佐倉城"],"sources":[["自治体・個別調査資料","https://japan-heritage.bunka.go.jp/ja/lp/castles/"]]},{"title":"年表｜1611年","text":"1611年、土井利勝の築城開始と伝わる。","sites":["佐倉城"],"sources":[["年表資料","https://japan-heritage.bunka.go.jp/ja/lp/castles/"]]},{"title":"年表｜1617年頃","text":"1617年頃、城郭が完成。","sites":["佐倉城"],"sources":[["年表資料","https://japan-heritage.bunka.go.jp/ja/lp/castles/"]]},{"title":"現地で確かめる","text":"堀と土塁の高低差や角馬出しを確認します。石垣の有無だけでは城の防御力や価値を判断できません。","sites":["佐倉城"],"sources":[["自治体・個別調査資料","https://japan-heritage.bunka.go.jp/ja/lp/castles/"]]},{"title":"遺構・見どころ","text":"土塁と空堀、復元された角馬出し。","sites":["佐倉城"],"sources":[["個別資料","https://japan-heritage.bunka.go.jp/ja/lp/castles/"]]},{"title":"復習","text":"佐倉城ではなぜ石垣より土の遺構が重要なのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["佐倉城"],"sources":[["自治体・個別調査資料","https://japan-heritage.bunka.go.jp/ja/lp/castles/"]]}],"refs":[["自治体・個別調査資料","https://japan-heritage.bunka.go.jp/ja/lp/castles/"]],"years":[]},"21":{"id":21,"num":21,"name":"江戸城","area":"東京都","question":"小さな中世の城は、どうして全国政治の中心になったのでしょうか。","frames":[{"title":"導入｜江戸城","text":"小さな中世の城は、どうして全国政治の中心になったのでしょうか。 太田道灌の築城、後北条氏の支配、1590年の家康入城は別の段階です。幕府の成立後、将軍の居所と政治の中心として広大な城郭へ変わりました。","sites":["江戸城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/723"],["城別資料","https://www.env.go.jp/garden/kokyogaien/1_intro/his_01.html"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1457年の太田道灌の築城に始まり、上杉氏、後北条氏の支配を経た。1590年に徳川家康が関東に入ると居城とし、大規模な改修が進んだ。将軍の居所と幕府政治の中心となった。西丸・吹上は皇居となっている。","sites":["江戸城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/723"]]},{"title":"城の歴史｜城別資料","text":"1457年に太田道灌が築城。1590年に家康が入城し、秀忠・家光期の拡張を経て幕府の中心となった。","sites":["江戸城"],"sources":[["城別資料","https://www.env.go.jp/garden/kokyogaien/1_intro/his_01.html"]]},{"title":"勢力図｜1590年","text":"1590年の全国の代表勢力を見てみましょう。江戸城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["江戸城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1590},{"title":"勢力図｜1603年","text":"1603年の全国の代表勢力を見てみましょう。江戸城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["江戸城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1603},{"title":"現地で確かめる","text":"本丸、二ノ丸、西丸、外郭の関係を地図で比べます。現在の皇居や公園の範囲を、江戸城の全域と同一視しないことが大切です。","sites":["江戸城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/723"],["城別資料","https://www.env.go.jp/garden/kokyogaien/1_intro/his_01.html"]]},{"title":"文化財としての保存","text":"江戸城跡は1960/05/20に特別史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["江戸城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/723"]]},{"title":"復習","text":"小さな中世の城は、どうして全国政治の中心になったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["江戸城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/723"],["城別資料","https://www.env.go.jp/garden/kokyogaien/1_intro/his_01.html"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/723"],["城別資料","https://www.env.go.jp/garden/kokyogaien/1_intro/his_01.html"]],"years":[1590,1603]},"22":{"id":22,"num":22,"name":"八王子城","area":"東京都","question":"八王子城はなぜ山上と山麓に分かれていたのでしょうか。","frames":[{"title":"導入｜八王子城","text":"八王子城はなぜ山上と山麓に分かれていたのでしょうか。 北条氏照が滝山城から移した城は、山上の防御と麓の居館という異なる機能を持ちました。1590年の落城を、北条氏の関東支配が終わる過程として学びます。","sites":["八王子城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/718"]]},{"title":"城の歴史｜文化庁・指定資料","text":"北条氏照が滝山城から移った山城で、1590年6月23日に落城した。城山の山頂に本丸・松本曲輪・小宮曲輪を配し、東麓の谷には御主殿などの居館区域が設けられた。山上の防御部と麓の居住部から構成される。","sites":["八王子城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/718"]]},{"title":"勢力図｜1590年","text":"1590年の全国の代表勢力を見てみましょう。八王子城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["八王子城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1590},{"title":"現地で確かめる","text":"御主殿周辺と山頂の郭は別の場所です。石垣や復元された橋から、山城の構造と居住の空間を考えます。","sites":["八王子城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/718"]]},{"title":"文化財としての保存","text":"八王子城跡は1951/06/09に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["八王子城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/718"]]},{"title":"復習","text":"八王子城はなぜ山上と山麓に分かれていたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["八王子城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/718"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/718"]],"years":[1590]},"23":{"id":23,"num":23,"name":"小田原城","area":"神奈川県","question":"小田原城の戦国期の範囲は、今の城跡よりなぜ広いのでしょうか。","frames":[{"title":"導入｜小田原城","text":"小田原城の戦国期の範囲は、今の城跡よりなぜ広いのでしょうか。 後北条氏が城下を囲む総構を発達させた後、1590年に開城しました。近世大久保氏の城は城域を縮小しており、同じ名前でも構成が大きく異なります。","sites":["小田原城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/794"]]},{"title":"城の歴史｜文化庁・指定資料","text":"後北条氏の時代に城下を囲う大規模な城郭へ発展した。大久保氏の時代には城域が縮小され、本丸・二ノ丸・三ノ丸を中心とした構成となった。現在の城跡と、北条時代の広い総構の遺構は区別して理解する必要がある。","sites":["小田原城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/794"]]},{"title":"勢力図｜1590年","text":"1590年の全国の代表勢力を見てみましょう。小田原城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["小田原城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1590},{"title":"現地で確かめる","text":"総構の遺構と近世城郭の本丸・二ノ丸を別々に地図で確認します。現在の天守だけでは戦国時代の小田原城を説明できません。","sites":["小田原城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/794"]]},{"title":"文化財としての保存","text":"小田原城跡は1938/08/08に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["小田原城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/794"]]},{"title":"復習","text":"小田原城の戦国期の範囲は、今の城跡よりなぜ広いのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["小田原城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/794"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/794"]],"years":[1590]},"24":{"id":24,"num":24,"name":"武田氏館","area":"山梨県","question":"武田信玄の本拠はなぜ大きな山城ではなく館だったのでしょうか。","frames":[{"title":"導入｜武田氏館","text":"武田信玄の本拠はなぜ大きな山城ではなく館だったのでしょうか。 信虎・信玄・勝頼の三代が居住・政治の拠点とした躑躅ヶ崎館は、甲府の地域支配を考える中心です。勝頼が新府城に移ることで、同じ武田氏でも本拠の使い方が変わりました。","sites":["武田氏館"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1122"]]},{"title":"城の歴史｜文化庁・指定資料","text":"武田信虎が築いた躑躅ヶ崎館は信虎・信玄・勝頼三代の居館となった。堀と土塁で囲う主郭に東・西・北の曲輪が付属した。勝頼が1581年に新府城へ移った後に廃され、主郭付近には武田神社がある。","sites":["武田氏館"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1122"]]},{"title":"勢力図｜1534年","text":"1534年の全国の代表勢力を見てみましょう。武田氏館がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["武田氏館"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1534},{"title":"勢力図｜1570年","text":"1570年の全国の代表勢力を見てみましょう。武田氏館がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["武田氏館"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1570},{"title":"勢力図｜1582年","text":"1582年の全国の代表勢力を見てみましょう。武田氏館がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["武田氏館"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1582},{"title":"現地で確かめる","text":"主郭の堀と土塁、付属する曲輪、現在の神社の範囲を比べます。武田神社の建物を戦国時代の館そのものと混同しません。","sites":["武田氏館"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1122"]]},{"title":"文化財としての保存","text":"武田氏館跡は1938/05/30に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["武田氏館"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1122"]]},{"title":"復習","text":"武田信玄の本拠はなぜ大きな山城ではなく館だったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["武田氏館"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1122"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1122"]],"years":[1534,1570,1582]},"25":{"id":25,"num":25,"name":"甲府城","area":"山梨県","question":"甲府城と武田氏館はなぜ別々の場所にあるのでしょうか。","frames":[{"title":"導入｜甲府城","text":"甲府城と武田氏館はなぜ別々の場所にあるのでしょうか。 武田氏滅亡後の甲斐は、新たな政治秩序の中で再編されました。豊臣政権の城として整備された甲府城は、武田氏館とは成立目的も時代も異なります。","sites":["甲府城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004059"]]},{"title":"城の歴史｜文化庁・指定資料","text":"豊臣政権が甲斐を治め、関東の徳川氏をけん制するため築いた城郭。江戸時代には徳川氏・柳沢氏などの居城となった。天守台を中心として築城時の野面積み石垣が残り、東日本の初期織豊系城郭の事例として重要である。","sites":["甲府城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004059"]]},{"title":"勢力図｜1590年","text":"1590年の全国の代表勢力を見てみましょう。甲府城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["甲府城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1590},{"title":"勢力図｜1600年","text":"1600年の全国の代表勢力を見てみましょう。甲府城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["甲府城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1600},{"title":"現地で確かめる","text":"天守台と野面積みの石垣を見て、盆地の中の立地を比較します。両方を訪ねると甲斐の支配の変化がよく分かります。","sites":["甲府城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004059"]]},{"title":"文化財としての保存","text":"甲府城跡は2019/02/26に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["甲府城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/00004059"]]},{"title":"復習","text":"甲府城と武田氏館はなぜ別々の場所にあるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["甲府城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004059"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004059"]],"years":[1590,1600]},"26":{"id":26,"num":26,"name":"松代城","area":"長野県","question":"川中島の拠点は、どのように松代藩の城へ変わったのでしょうか。","frames":[{"title":"導入｜松代城","text":"川中島の拠点は、どのように松代藩の城へ変わったのでしょうか。 武田氏の海津城は川中島支配の軍事拠点でした。武田氏滅亡後の支配者交替を経て、近世には真田氏の藩政の中心となったことに注目します。","sites":["松代城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1199"]]},{"title":"城の歴史｜文化庁・指定資料","text":"武田信玄が川中島の支配拠点として整備し、高坂昌信に守らせた海津城を前身とする。築城年は確定していないが、1561年の川中島の戦いの頃には完成していたと考えられる。1582年の武田氏滅亡後は織田氏の支配を経た。新御殿も指定対象である。","sites":["松代城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1199"]]},{"title":"勢力図｜1560年","text":"1560年の全国の代表勢力を見てみましょう。松代城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["松代城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1560},{"title":"勢力図｜1582年","text":"1582年の全国の代表勢力を見てみましょう。松代城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["松代城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1582},{"title":"現地で確かめる","text":"堀や石垣、門、新御殿を見比べます。築城年には不確かさがあり、武田氏時代と近世の整備を区別します。","sites":["松代城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1199"]]},{"title":"文化財としての保存","text":"松代城跡 附 新御殿跡は1981/04/11に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["松代城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1199"]]},{"title":"復習","text":"川中島の拠点は、どのように松代藩の城へ変わったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["松代城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1199"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1199"]],"years":[1560,1582]},"27":{"id":27,"num":27,"name":"上田城","area":"長野県","question":"上田城は二度の上田合戦の後、どう変わったのでしょうか。","frames":[{"title":"導入｜上田城","text":"上田城は二度の上田合戦の後、どう変わったのでしょうか。 真田昌幸が築城した上田城は1585年と1600年に徳川勢との戦いに関わりました。その後は仙石氏などの近世藩政を経たため、現在の城をそのまま昌幸の時代の姿と考えることはできません。","sites":["上田城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1173"]]},{"title":"城の歴史｜文化庁・指定資料","text":"真田昌幸が1583年に築いた城で、1585年と1600年の徳川勢との戦いで知られる。千曲川沿いの河岸段丘を利用し、本丸・二ノ丸に土塁と堀、虎口などに石垣を配した。真田氏の防御と近世の改修を伝える城跡である。","sites":["上田城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1173"]]},{"title":"勢力図｜1585年","text":"1585年の全国の代表勢力を見てみましょう。上田城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["上田城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1585},{"title":"勢力図｜1600年","text":"1600年の全国の代表勢力を見てみましょう。上田城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["上田城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1600},{"title":"現地で確かめる","text":"千曲川沿いの段丘、土塁と堀、虎口の石垣を比べます。合戦の記録と現存する遺構の年代を照合しましょう。","sites":["上田城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1173"]]},{"title":"文化財としての保存","text":"上田城跡は1934/12/28に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["上田城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1173"]]},{"title":"復習","text":"上田城は二度の上田合戦の後、どう変わったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["上田城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1173"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1173"]],"years":[1585,1600]},"28":{"id":28,"num":28,"name":"小諸城","area":"長野県","question":"小諸城は地形をどのように城の構造に取り込んだのでしょうか。","frames":[{"title":"導入｜小諸城","text":"小諸城は地形をどのように城の構造に取り込んだのでしょうか。 武田氏の支配から近世の牧野氏の居城へと変化し、明治期には旧士族による懐古園の整備へつながりました。城が政治の中心から歴史を伝える公園へ移る例です。","sites":["小諸城"],"sources":[["自治体・個別調査資料","https://www.city.komoro.lg.jp/official/benri/facility_map/shisetsuannai/koen/komoroshidobutsuen/kaikoen/5969.html"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"小室氏の館や大井氏の城が前身とされる。1554年に武田氏の支配下となった。1702年に牧野康重が入封し、以後明治まで牧野氏の居城となった。1880年に旧士族らが本丸跡を懐古園と名付け、1926年には本多静六の設計に基づく公園整備が行われた。","sites":["小諸城"],"sources":[["自治体・個別調査資料","https://www.city.komoro.lg.jp/official/benri/facility_map/shisetsuannai/koen/komoroshidobutsuen/kaikoen/5969.html"]]},{"title":"年表｜1554年","text":"1554年、武田氏が小諸を支配。","sites":["小諸城"],"sources":[["年表資料","https://www.city.komoro.lg.jp/official/benri/facility_map/shisetsuannai/koen/komoroshidobutsuen/kaikoen/5969.html"]]},{"title":"年表｜1702年","text":"1702年、牧野康重が入封。","sites":["小諸城"],"sources":[["年表資料","https://www.city.komoro.lg.jp/official/benri/facility_map/shisetsuannai/koen/komoroshidobutsuen/kaikoen/5969.html"]]},{"title":"年表｜1880年","text":"1880年、懐古園と命名。","sites":["小諸城"],"sources":[["年表資料","https://www.city.komoro.lg.jp/official/benri/facility_map/shisetsuannai/koen/komoroshidobutsuen/kaikoen/5969.html"]]},{"title":"年表｜1926年","text":"1926年、近代的公園として整備。","sites":["小諸城"],"sources":[["年表資料","https://www.city.komoro.lg.jp/official/benri/facility_map/shisetsuannai/koen/komoroshidobutsuen/kaikoen/5969.html"]]},{"title":"勢力図｜1560年","text":"1560年の全国の代表勢力を見てみましょう。小諸城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["小諸城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1560},{"title":"勢力図｜1600年","text":"1600年の全国の代表勢力を見てみましょう。小諸城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["小諸城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1600},{"title":"現地で確かめる","text":"自然の谷を利用した城の位置と城下町の高さを確認します。門や石垣と、近代の公園設計の両方を見ましょう。","sites":["小諸城"],"sources":[["自治体・個別調査資料","https://www.city.komoro.lg.jp/official/benri/facility_map/shisetsuannai/koen/komoroshidobutsuen/kaikoen/5969.html"]]},{"title":"遺構・見どころ","text":"自然の谷を利用した地形、現存する門、石垣。","sites":["小諸城"],"sources":[["個別資料","https://www.city.komoro.lg.jp/official/benri/facility_map/shisetsuannai/koen/komoroshidobutsuen/kaikoen/5969.html"]]},{"title":"復習","text":"小諸城は地形をどのように城の構造に取り込んだのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["小諸城"],"sources":[["自治体・個別調査資料","https://www.city.komoro.lg.jp/official/benri/facility_map/shisetsuannai/koen/komoroshidobutsuen/kaikoen/5969.html"]]}],"refs":[["自治体・個別調査資料","https://www.city.komoro.lg.jp/official/benri/facility_map/shisetsuannai/koen/komoroshidobutsuen/kaikoen/5969.html"]],"years":[1560,1600]},"29":{"id":29,"num":29,"name":"松本城","area":"長野県","question":"松本城の天守が残るまでに、どのような城主交替があったのでしょうか。","frames":[{"title":"導入｜松本城","text":"松本城の天守が残るまでに、どのような城主交替があったのでしょうか。 深志城をめぐる武田氏と小笠原氏の時代から、石川数正・康長父子の城郭整備へつながります。近世城郭の発展を、現存天守の存在と結びつけて学びます。","sites":["松本城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1167"],["城別資料","https://www.city.matsumoto.nagano.jp/soshiki/134/3775.html"]]},{"title":"城の歴史｜文化庁・指定資料","text":"前身の深志城は武田氏が信濃支配の拠点とした。武田氏滅亡後、小笠原氏が徳川氏の支援を得て奪還した。1590年に石川数正が入封し、数正・康長父子が城と城下町の整備を進めた。戦国時代から幕末まで使用された信州を代表する近世城郭である。","sites":["松本城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1167"]]},{"title":"城の歴史｜城別資料","text":"深志城を基礎に近世城郭となった。現存天守を持ち、松本藩の居城だった。","sites":["松本城"],"sources":[["城別資料","https://www.city.matsumoto.nagano.jp/soshiki/134/3775.html"]]},{"title":"勢力図｜1590年","text":"1590年の全国の代表勢力を見てみましょう。松本城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["松本城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1590},{"title":"現地で確かめる","text":"平地に巡る堀と天守の構成を観察します。戦国期の深志城と、後の近世城郭を同じ建築段階とみなさないようにします。","sites":["松本城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1167"],["城別資料","https://www.city.matsumoto.nagano.jp/soshiki/134/3775.html"]]},{"title":"文化財としての保存","text":"松本城は1930/11/19に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["松本城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1167"]]},{"title":"復習","text":"松本城の天守が残るまでに、どのような城主交替があったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["松本城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1167"],["城別資料","https://www.city.matsumoto.nagano.jp/soshiki/134/3775.html"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1167"],["城別資料","https://www.city.matsumoto.nagano.jp/soshiki/134/3775.html"]],"years":[1590]},"30":{"id":30,"num":30,"name":"高遠城","area":"長野県","question":"高遠城の歴史はなぜ武田氏の時代だけでは終わらないのでしょうか。","frames":[{"title":"導入｜高遠城","text":"高遠城の歴史はなぜ武田氏の時代だけでは終わらないのでしょうか。 武田氏が南信濃の拠点とした後、1582年に織田方の攻撃を受けました。近世には保科氏・鳥居氏・内藤氏などの城となり、藩政の拠点としての歴史も持ちます。","sites":["高遠城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1192"]]},{"title":"城の歴史｜文化庁・指定資料","text":"諏訪一族の勢力圏に武田氏が進出して築いた城。江戸時代には保科氏・鳥居氏を経て内藤氏の居城となった。三峰川と藤沢川の合流部に位置し、本丸を中心に曲輪を配置して、深い空堀や高い土塁で防御した。","sites":["高遠城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1192"]]},{"title":"勢力図｜1582年","text":"1582年の全国の代表勢力を見てみましょう。高遠城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["高遠城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1582},{"title":"現地で確かめる","text":"二つの川の合流部と空堀・土塁を見ます。合戦の舞台と江戸時代の城の構成を区別して理解しましょう。","sites":["高遠城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1192"]]},{"title":"文化財としての保存","text":"高遠城跡は1973/05/26に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["高遠城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1192"]]},{"title":"復習","text":"高遠城の歴史はなぜ武田氏の時代だけでは終わらないのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["高遠城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1192"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1192"]],"years":[1582]},"31":{"id":31,"num":31,"name":"新発田城","area":"新潟県","question":"新発田城はなぜ古図が重要なのでしょうか。","frames":[{"title":"導入｜新発田城","text":"新発田城はなぜ古図が重要なのでしょうか。 溝口氏は1598年から城の整備を進めました。堀や土居から建物へと築城が進む順序は、城が一度に完成するわけではないことを示しています。","sites":["新発田城"],"sources":[["自治体・個別調査資料","https://www.city.shibata.lg.jp/kanko/bunka/shiro/gaiyo/1005188.html"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"1598年、初代藩主溝口秀勝が新発田城の築城を始めた。堀や土居を先に整備し、その後櫓や門、書院を建てていった。1646年の古図には本丸・二ノ丸・三ノ丸の諸門と櫓が描かれている。","sites":["新発田城"],"sources":[["自治体・個別調査資料","https://www.city.shibata.lg.jp/kanko/bunka/shiro/gaiyo/1005188.html"]]},{"title":"年表｜1598年","text":"1598年、築城開始。","sites":["新発田城"],"sources":[["年表資料","https://www.city.shibata.lg.jp/kanko/bunka/shiro/gaiyo/1005188.html"]]},{"title":"年表｜1646年","text":"1646年、古図で多数の門・櫓を確認。","sites":["新発田城"],"sources":[["年表資料","https://www.city.shibata.lg.jp/kanko/bunka/shiro/gaiyo/1005188.html"]]},{"title":"年表｜1654年","text":"1654年、本丸書院が完成。","sites":["新発田城"],"sources":[["年表資料","https://www.city.shibata.lg.jp/kanko/bunka/shiro/gaiyo/1005188.html"]]},{"title":"現地で確かめる","text":"1646年の古図に描かれた郭・門・櫓と現在の城跡を比べます。現存建物と復元部分の違いにも注目します。","sites":["新発田城"],"sources":[["自治体・個別調査資料","https://www.city.shibata.lg.jp/kanko/bunka/shiro/gaiyo/1005188.html"]]},{"title":"復習","text":"新発田城はなぜ古図が重要なのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["新発田城"],"sources":[["自治体・個別調査資料","https://www.city.shibata.lg.jp/kanko/bunka/shiro/gaiyo/1005188.html"]]}],"refs":[["自治体・個別調査資料","https://www.city.shibata.lg.jp/kanko/bunka/shiro/gaiyo/1005188.html"]],"years":[]},"32":{"id":32,"num":32,"name":"春日山城","area":"新潟県","question":"春日山城は上杉謙信の居城としてどのような機能を持ったのでしょうか。","frames":[{"title":"導入｜春日山城","text":"春日山城は上杉謙信の居城としてどのような機能を持ったのでしょうか。 越後を治める本拠として、山上の郭と周辺の支城が関係しました。謙信だけでなく、長尾氏から上杉氏へ続く領国の歴史を理解する入口になります。","sites":["春日山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/850"]]},{"title":"城の歴史｜文化庁・指定資料","text":"上杉謙信の居城。春日山の山頂に本丸を置き、その下に二ノ丸・三ノ丸を配して土塁や堀で守った。山頂から周辺の支城を見渡せる立地で、本丸背後の大井戸や毘沙門丸、家臣の屋敷跡などが城郭の規模を伝える。","sites":["春日山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/850"]]},{"title":"勢力図｜1560年","text":"1560年の全国の代表勢力を見てみましょう。春日山城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["春日山城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1560},{"title":"勢力図｜1570年","text":"1570年の全国の代表勢力を見てみましょう。春日山城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["春日山城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1570},{"title":"現地で確かめる","text":"本丸、大井戸、毘沙門丸、家臣の屋敷跡の位置関係を確認します。山城は天守の有無ではなく、広い範囲の構造で理解します。","sites":["春日山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/850"]]},{"title":"文化財としての保存","text":"春日山城跡は1935/08/27に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["春日山城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/850"]]},{"title":"復習","text":"春日山城は上杉謙信の居城としてどのような機能を持ったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["春日山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/850"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/850"]],"years":[1560,1570]},"33":{"id":33,"num":33,"name":"高岡城","area":"富山県","question":"高岡城は前田利長の隠居城としてなぜ重要だったのでしょうか。","frames":[{"title":"導入｜高岡城","text":"高岡城は前田利長の隠居城としてなぜ重要だったのでしょうか。 1609年の富山城焼失後に築かれた新たな居城は、加賀藩東部の政治的拠点でもありました。城の役割は戦争だけでなく大名家の居住や地域統治と関係します。","sites":["高岡城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003893"]]},{"title":"城の歴史｜文化庁・指定資料","text":"加賀藩主の座を弟の利常に譲った前田利長が、1609年の富山城焼失を契機に新たな居城として築いた。小矢部川と庄川の間の台地に位置し、加賀藩東部の拠点でもあった。","sites":["高岡城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003893"]]},{"title":"現地で確かめる","text":"現在残る広い水堀と郭の形を見ます。廃城後も堀が残ったため、城の平面構成を知ることができます。","sites":["高岡城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003893"]]},{"title":"文化財としての保存","text":"高岡城跡は2015/03/10に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["高岡城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/00003893"]]},{"title":"復習","text":"高岡城は前田利長の隠居城としてなぜ重要だったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["高岡城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003893"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003893"]],"years":[]},"34":{"id":34,"num":34,"name":"七尾城","area":"石川県","question":"七尾城の攻略は能登の勢力関係をどう変えたのでしょうか。","frames":[{"title":"導入｜七尾城","text":"七尾城の攻略は能登の勢力関係をどう変えたのでしょうか。 能登畠山氏の拠点だった山城は、1577年に上杉謙信の攻略を受けました。国単位の勢力変化と個々の城の支配交替を、別々の史料から考えます。","sites":["七尾城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/993"]]},{"title":"城の歴史｜文化庁・指定資料","text":"能登守護畠山氏の拠点。山上の本丸を中心として二ノ丸・三ノ丸・西丸などを配置した。1577年に上杉謙信が攻略した城として知られ、遊佐屋敷や桜馬場付近などに石垣が残る。","sites":["七尾城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/993"]]},{"title":"勢力図｜1577年","text":"1577年の全国の代表勢力を見てみましょう。七尾城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["七尾城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1577},{"title":"現地で確かめる","text":"山上の郭、遊佐屋敷、桜馬場付近の石垣を観察します。広い山の中に分散する防御施設に注目してください。","sites":["七尾城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/993"]]},{"title":"文化財としての保存","text":"七尾城跡は1934/12/28に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["七尾城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/993"]]},{"title":"復習","text":"七尾城の攻略は能登の勢力関係をどう変えたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["七尾城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/993"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/993"]],"years":[1577]},"35":{"id":35,"num":35,"name":"金沢城","area":"石川県","question":"金沢城はどのように加賀藩の中心になったのでしょうか。","frames":[{"title":"導入｜金沢城","text":"金沢城はどのように加賀藩の中心になったのでしょうか。 金沢御堂の時代、織田方の整備、前田利家入城という変化を追います。1631年の大火後の整備など、前田家の長期の藩政の中で城は改修され続けました。","sites":["金沢城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003596"]]},{"title":"城の歴史｜文化庁・指定資料","text":"金沢御堂を柴田勝家方が攻略した1580年以降、佐久間盛政が城郭の整備を始めた。賤ヶ岳の戦い後に前田利家が入り、1631年の大火後の整備を経て現在につながる縄張りが成立した。長く加賀藩前田家の居城であった。","sites":["金沢城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003596"]]},{"title":"勢力図｜1582年","text":"1582年の全国の代表勢力を見てみましょう。金沢城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["金沢城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1582},{"title":"勢力図｜1585年","text":"1585年の全国の代表勢力を見てみましょう。金沢城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["金沢城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1585},{"title":"現地で確かめる","text":"門・櫓・石垣を時代別に比較します。現在見える城のすべてが前田利家の時代の建築ではありません。","sites":["金沢城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003596"]]},{"title":"文化財としての保存","text":"金沢城跡は2008/06/17に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["金沢城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/00003596"]]},{"title":"復習","text":"金沢城はどのように加賀藩の中心になったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["金沢城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003596"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003596"]],"years":[1582,1585]},"36":{"id":36,"num":36,"name":"丸岡城","area":"福井県","question":"丸岡城の天守の年代はなぜ研究で見直されたのでしょうか。","frames":[{"title":"導入｜丸岡城","text":"丸岡城の天守の年代はなぜ研究で見直されたのでしょうか。 柴田勝豊による築城伝承と、現存天守の寛永期という学術調査の成果は分けて考えます。1948年の地震後に旧材を使って修復されたことも、建物の歴史の一部です。","sites":["丸岡城"],"sources":[["自治体・個別調査資料","https://www.city.fukui-sakai.lg.jp/kokuhou/maruokajyou/kihonjohhoh.html"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"柴田勝豊が1576年に築城したとされる。1624年に丸岡藩が独立し、本多氏・有馬氏が治めた。現存天守は2015〜2018年の学術調査で寛永年間（1624〜1643）の建築と判明した。1948年の福井地震で倒壊したが、旧材を利用して1955年に修復された。","sites":["丸岡城"],"sources":[["自治体・個別調査資料","https://www.city.fukui-sakai.lg.jp/kokuhou/maruokajyou/kihonjohhoh.html"]]},{"title":"年表｜1576年","text":"1576年、柴田勝豊による築城とされる。","sites":["丸岡城"],"sources":[["年表資料","https://www.city.fukui-sakai.lg.jp/kokuhou/maruokajyou/kihonjohhoh.html"]]},{"title":"年表｜1624〜1643年","text":"1624〜1643年、現存天守が建てられた時期。","sites":["丸岡城"],"sources":[["年表資料","https://www.city.fukui-sakai.lg.jp/kokuhou/maruokajyou/kihonjohhoh.html"]]},{"title":"年表｜1948年","text":"1948年、福井地震で天守倒壊。","sites":["丸岡城"],"sources":[["年表資料","https://www.city.fukui-sakai.lg.jp/kokuhou/maruokajyou/kihonjohhoh.html"]]},{"title":"年表｜1955年","text":"1955年、天守修復完了。","sites":["丸岡城"],"sources":[["年表資料","https://www.city.fukui-sakai.lg.jp/kokuhou/maruokajyou/kihonjohhoh.html"]]},{"title":"現地で確かめる","text":"石瓦と天守の構造を観察します。古いと伝えられてきたことと、建築部材の調査から分かることを比較する教材です。","sites":["丸岡城"],"sources":[["自治体・個別調査資料","https://www.city.fukui-sakai.lg.jp/kokuhou/maruokajyou/kihonjohhoh.html"]]},{"title":"遺構・見どころ","text":"石瓦の屋根、独立式望楼型天守、野面積み石垣。","sites":["丸岡城"],"sources":[["個別資料","https://www.city.fukui-sakai.lg.jp/kokuhou/maruokajyou/kihonjohhoh.html"]]},{"title":"復習","text":"丸岡城の天守の年代はなぜ研究で見直されたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["丸岡城"],"sources":[["自治体・個別調査資料","https://www.city.fukui-sakai.lg.jp/kokuhou/maruokajyou/kihonjohhoh.html"]]}],"refs":[["自治体・個別調査資料","https://www.city.fukui-sakai.lg.jp/kokuhou/maruokajyou/kihonjohhoh.html"]],"years":[]},"37":{"id":37,"num":37,"name":"一乗谷城","area":"福井県","question":"一乗谷はなぜ城と城下町を一緒に学ぶべきなのでしょうか。","frames":[{"title":"導入｜一乗谷城","text":"一乗谷はなぜ城と城下町を一緒に学ぶべきなのでしょうか。 朝倉氏の政治・軍事の拠点は山城だけではありません。谷沿いの館や町、庭園、城戸が一体となって領国の中心を形成しました。","sites":["一乗谷城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003445"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1471年に朝倉敏景が拠点を移し、以後5代にわたり朝倉氏の政治・軍事の中心となった。一乗谷川に沿う城下町、館跡、城山の山城、上下の城戸などからなる。朝倉館の庭園や石組なども往時の城下町を理解する手掛かりとなる。山城と山麓の館跡は異なる地点である。","sites":["一乗谷城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003445"]]},{"title":"勢力図｜1570年","text":"1570年の全国の代表勢力を見てみましょう。一乗谷城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["一乗谷城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1570},{"title":"勢力図｜1573年","text":"1573年の全国の代表勢力を見てみましょう。一乗谷城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["一乗谷城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1573},{"title":"現地で確かめる","text":"山上の城跡と山麓の朝倉館・町並みの遺構を区別し、発掘で分かった中世の都市の構成を確認します。","sites":["一乗谷城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003445"]]},{"title":"文化財としての保存","text":"一乗谷朝倉氏遺跡は1930/07/08に特別史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["一乗谷城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/00003445"]]},{"title":"復習","text":"一乗谷はなぜ城と城下町を一緒に学ぶべきなのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["一乗谷城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003445"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003445"]],"years":[1570,1573]},"38":{"id":38,"num":38,"name":"岩村城","area":"岐阜県","question":"岩村城の山上の石垣はいつの時代を伝えるのでしょうか。","frames":[{"title":"導入｜岩村城","text":"岩村城の山上の石垣はいつの時代を伝えるのでしょうか。 織田・武田の勢力争いの舞台となった戦国期と、大給松平氏が整備した近世期を分けて考えます。山城であっても近世の藩政に使われた点が重要です。","sites":["岩村城"],"sources":[["自治体・個別調査資料","https://www.city.ena.lg.jp/soshikiichiran/kyoikuiinkai/bunka/2_1/9781.html"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"戦国期の岩村城は織田・武田両勢力の争いの舞台になった。現在見える近世城郭の遺構は、1601年に入った大給松平氏による整備に由来する。標高約717mの山上に築かれた石垣や曲輪と、山麓の藩主邸跡を併せて見ることができる。","sites":["岩村城"],"sources":[["自治体・個別調査資料","https://www.city.ena.lg.jp/soshikiichiran/kyoikuiinkai/bunka/2_1/9781.html"]]},{"title":"年表｜戦国時代","text":"戦国時代、織田・武田の攻防。","sites":["岩村城"],"sources":[["年表資料","https://www.city.ena.lg.jp/soshikiichiran/kyoikuiinkai/bunka/2_1/9781.html"]]},{"title":"年表｜1601年","text":"1601年、大給松平氏が城主となる。","sites":["岩村城"],"sources":[["年表資料","https://www.city.ena.lg.jp/soshikiichiran/kyoikuiinkai/bunka/2_1/9781.html"]]},{"title":"勢力図｜1570年","text":"1570年の全国の代表勢力を見てみましょう。岩村城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["岩村城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1570},{"title":"勢力図｜1582年","text":"1582年の全国の代表勢力を見てみましょう。岩村城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["岩村城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1582},{"title":"現地で確かめる","text":"山上の石垣と山麓の藩主邸跡を見比べます。政治の場所と防御の場所が必ずしも同じではないことが分かります。","sites":["岩村城"],"sources":[["自治体・個別調査資料","https://www.city.ena.lg.jp/soshikiichiran/kyoikuiinkai/bunka/2_1/9781.html"]]},{"title":"遺構・見どころ","text":"本丸周辺の石垣、山麓藩主邸跡。","sites":["岩村城"],"sources":[["個別資料","https://www.city.ena.lg.jp/soshikiichiran/kyoikuiinkai/bunka/2_1/9781.html"]]},{"title":"復習","text":"岩村城の山上の石垣はいつの時代を伝えるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["岩村城"],"sources":[["自治体・個別調査資料","https://www.city.ena.lg.jp/soshikiichiran/kyoikuiinkai/bunka/2_1/9781.html"]]}],"refs":[["自治体・個別調査資料","https://www.city.ena.lg.jp/soshikiichiran/kyoikuiinkai/bunka/2_1/9781.html"]],"years":[1570,1582]},"39":{"id":39,"num":39,"name":"岐阜城","area":"岐阜県","question":"岐阜城への移転は織田信長の政策とどう関係したのでしょうか。","frames":[{"title":"導入｜岐阜城","text":"岐阜城への移転は織田信長の政策とどう関係したのでしょうか。 斎藤氏の稲葉山城を信長が攻略し、岐阜を拠点にしました。金華山の城と麓の居館は、軍事と政治の両方を支える拠点でした。","sites":["岐阜城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003701"]]},{"title":"城の歴史｜文化庁・指定資料","text":"織田信長が斎藤氏から奪い、天下統一事業の拠点とした。金華山の山上に城郭、麓に居館を構えることで山全体を防御に活用した。ルイス・フロイスの書簡にも記述があり、織豊期の城郭の発展を考えるうえで重要である。","sites":["岐阜城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003701"]]},{"title":"勢力図｜1567年","text":"1567年の全国の代表勢力を見てみましょう。岐阜城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["岐阜城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1567},{"title":"勢力図｜1568年","text":"1568年の全国の代表勢力を見てみましょう。岐阜城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["岐阜城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1568},{"title":"現地で確かめる","text":"山頂と山麓を地図上で確認し、ルイス・フロイスのような同時代の記録も参照します。現在の天守と戦国期の城を区別します。","sites":["岐阜城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003701"]]},{"title":"文化財としての保存","text":"岐阜城跡は2011/02/07に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["岐阜城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/00003701"]]},{"title":"復習","text":"岐阜城への移転は織田信長の政策とどう関係したのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["岐阜城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003701"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003701"]],"years":[1567,1568]},"40":{"id":40,"num":40,"name":"山中城","area":"静岡県","question":"山中城の堀はなぜ独特な形をしているのでしょうか。","frames":[{"title":"導入｜山中城","text":"山中城の堀はなぜ独特な形をしているのでしょうか。 小田原の西方を守る北条氏の支城として、箱根の地形を利用しました。1590年の攻略は、豊臣政権による北条氏の支城群への攻勢と関係します。","sites":["山中城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1331"]]},{"title":"城の歴史｜文化庁・指定資料","text":"小田原城の西方防備を担った後北条氏の支城。1590年の豊臣秀吉による小田原攻めで落城した。本丸・二ノ丸・三ノ丸と岱崎出丸を配し、土塁や堀に特徴的な遺構を残す。","sites":["山中城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1331"]]},{"title":"勢力図｜1590年","text":"1590年の全国の代表勢力を見てみましょう。山中城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["山中城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1590},{"title":"現地で確かめる","text":"障子堀の形や土塁、郭の位置を観察します。整備された土の表面と、発掘に基づいて分かる堀の形を区別しましょう。","sites":["山中城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1331"]]},{"title":"文化財としての保存","text":"山中城跡は1934/01/22に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["山中城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1331"]]},{"title":"復習","text":"山中城の堀はなぜ独特な形をしているのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["山中城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1331"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1331"]],"years":[1590]},"41":{"id":41,"num":41,"name":"駿府城","area":"静岡県","question":"徳川家康は将軍職を譲った後、なぜ駿府にいたのでしょうか。","frames":[{"title":"導入｜駿府城","text":"徳川家康は将軍職を譲った後、なぜ駿府にいたのでしょうか。 今川氏に関わる駿府から、家康の大御所政治の拠点となった駿府城へと変化しました。江戸の将軍と駿府の家康の関係を考えると、政権の拠点は一つに限られないことが分かります。","sites":["駿府城"],"sources":[["既存の個別調査資料","https://www.sumpu-castlepark.com/gomon/about/"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"徳川家康が大御所政治の拠点とした近世城郭。二ノ丸の東南に位置した巽櫓はL字形の構造を備え、武器保管・見張り・防御の機能を担った。1638年には火災後の再建が行われ、幕末の地震で失われたとされる。1989年に巽櫓、1996年に東御門が復元された。","sites":["駿府城"],"sources":[["自治体・個別調査資料","https://www.sumpu-castlepark.com/gomon/about/"]]},{"title":"城の歴史｜既存の個別調査資料","text":"徳川家康の大御所時代の居城。1635年の火災で東御門・巽櫓などが焼失し、1638年に再建が始まった。現在の巽櫓は1989年、東御門は1996年に木造で復元され、内部で発掘資料などを見学できる。","sites":["駿府城"],"sources":[["既存の個別調査資料","https://www.sumpu-castlepark.com/gomon/about/"]]},{"title":"年表｜1638年","text":"1638年、火災後の巽櫓再建。","sites":["駿府城"],"sources":[["年表資料","https://www.sumpu-castlepark.com/gomon/about/"]]},{"title":"年表｜1989年","text":"1989年、巽櫓復元。","sites":["駿府城"],"sources":[["年表資料","https://www.sumpu-castlepark.com/gomon/about/"]]},{"title":"年表｜1996年","text":"1996年、東御門復元。","sites":["駿府城"],"sources":[["年表資料","https://www.sumpu-castlepark.com/gomon/about/"]]},{"title":"勢力図｜1603年","text":"1603年の全国の代表勢力を見てみましょう。駿府城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["駿府城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1603},{"title":"勢力図｜1615年","text":"1615年の全国の代表勢力を見てみましょう。駿府城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["駿府城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1615},{"title":"現地で確かめる","text":"東御門と巽櫓の復元、発掘された石垣などを比較します。復元建築と歴史的な遺構を区別してください。","sites":["駿府城"],"sources":[["既存の個別調査資料","https://www.sumpu-castlepark.com/gomon/about/"]]},{"title":"遺構・見どころ","text":"復元された巽櫓のL字形平面、狭間・石落とし、発掘資料。","sites":["駿府城"],"sources":[["個別資料","https://www.sumpu-castlepark.com/gomon/about/"]]},{"title":"復習","text":"徳川家康は将軍職を譲った後、なぜ駿府にいたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["駿府城"],"sources":[["既存の個別調査資料","https://www.sumpu-castlepark.com/gomon/about/"]]}],"refs":[["既存の個別調査資料","https://www.sumpu-castlepark.com/gomon/about/"]],"years":[1603,1615]},"42":{"id":42,"num":42,"name":"掛川城","area":"静岡県","question":"掛川城では天守と御殿のどちらが当時の建物なのでしょうか。","frames":[{"title":"導入｜掛川城","text":"掛川城では天守と御殿のどちらが当時の建物なのでしょうか。 山内一豊らによる近世城郭の整備を経て、掛川は藩の居城として利用されました。天守と御殿は用途も建築時期も異なります。","sites":["掛川城"],"sources":[["既存の個別調査資料","https://www.city.kakegawa.shizuoka.jp/kanko/spot-list/kakegawajyogoten.html"]]},{"title":"城の歴史｜既存の個別調査資料","text":"現在の天守は本格木造復元。現存する二の丸御殿は江戸時代後期の再建で、城主の対面所など藩政期の御殿建築を見学できる。御殿は国指定重要文化財。","sites":["掛川城"],"sources":[["既存の個別調査資料","https://www.city.kakegawa.shizuoka.jp/kanko/spot-list/kakegawajyogoten.html"]]},{"title":"年表｜1854年","text":"1854年、地震で御殿が倒壊。","sites":["掛川城"],"sources":[["年表資料","https://www.city.kakegawa.shizuoka.jp/kanko/spot-list/kakegawajyogoten.html"]]},{"title":"年表｜1855〜1861年","text":"1855〜1861年、太田資功のもとで現存する二の丸御殿を再建。","sites":["掛川城"],"sources":[["年表資料","https://www.city.kakegawa.shizuoka.jp/kanko/spot-list/kakegawajyogoten.html"]]},{"title":"年表｜1869年","text":"1869年、廃城後、御殿が他用途へ転用される。","sites":["掛川城"],"sources":[["年表資料","https://www.city.kakegawa.shizuoka.jp/kanko/spot-list/kakegawajyogoten.html"]]},{"title":"現地で確かめる","text":"木造復元天守と現存する二ノ丸御殿を比較します。御殿の対面所などから藩主の政務と生活を考えましょう。","sites":["掛川城"],"sources":[["既存の個別調査資料","https://www.city.kakegawa.shizuoka.jp/kanko/spot-list/kakegawajyogoten.html"]]},{"title":"遺構・見どころ","text":"現存する二の丸御殿と木造復元天守を区別して見る。","sites":["掛川城"],"sources":[["個別資料","https://kakegawajo.com/user-guide/"]]},{"title":"復習","text":"掛川城では天守と御殿のどちらが当時の建物なのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["掛川城"],"sources":[["既存の個別調査資料","https://www.city.kakegawa.shizuoka.jp/kanko/spot-list/kakegawajyogoten.html"]]}],"refs":[["既存の個別調査資料","https://www.city.kakegawa.shizuoka.jp/kanko/spot-list/kakegawajyogoten.html"]],"years":[]},"43":{"id":43,"num":43,"name":"犬山城","area":"愛知県","question":"犬山城の築城年にはなぜ注意が必要なのでしょうか。","frames":[{"title":"導入｜犬山城","text":"犬山城の築城年にはなぜ注意が必要なのでしょうか。 織田氏に関わる築城伝承がありますが、確実な史料で年代を決められない部分もあります。豊臣政権期の支配から成瀬氏の城主就任へと続く変化を追います。","sites":["犬山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004024"]]},{"title":"城の歴史｜文化庁・指定資料","text":"木曽川沿いの独立丘陵（標高約85m）に築かれた中近世の城。1537年築城との伝承があるが確実な史料はない。豊臣政権期の支配を経て、1617年には尾張藩付家老成瀬正成が城主となった。築城年代は伝承と史料上の事実を区別して扱う。","sites":["犬山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004024"]]},{"title":"勢力図｜1590年","text":"1590年の全国の代表勢力を見てみましょう。犬山城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["犬山城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1590},{"title":"勢力図｜1615年","text":"1615年の全国の代表勢力を見てみましょう。犬山城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["犬山城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1615},{"title":"現地で確かめる","text":"木曽川に面する丘陵と現存天守を観察します。現存建築の年代と、城全体の創建年代を混同しないようにします。","sites":["犬山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004024"]]},{"title":"文化財としての保存","text":"犬山城跡は2018/02/13に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["犬山城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/00004024"]]},{"title":"復習","text":"犬山城の築城年にはなぜ注意が必要なのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["犬山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004024"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004024"]],"years":[1590,1615]},"44":{"id":44,"num":44,"name":"名古屋城","area":"愛知県","question":"名古屋城はなぜ諸大名を動員して築かれたのでしょうか。","frames":[{"title":"導入｜名古屋城","text":"名古屋城はなぜ諸大名を動員して築かれたのでしょうか。 家康は義直の居城を整備し、東海道を押さえる重要な政治・軍事拠点を形成しました。天下普請は全国の大名と徳川政権の関係を考える手掛かりです。","sites":["名古屋城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1422"]]},{"title":"城の歴史｜文化庁・指定資料","text":"徳川家康が尾張を治める義直の居城として選定し、1610年から諸大名に築城を命じた。1616年に義直が駿府から移り、尾張徳川家の居城として明治維新まで続いた。東海道の押さえとして軍事・政治の重要な拠点であった。","sites":["名古屋城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1422"]]},{"title":"勢力図｜1610年","text":"1610年の全国の代表勢力を見てみましょう。名古屋城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["名古屋城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1610},{"title":"現地で確かめる","text":"広い郭と堀、石垣、本丸御殿の復元を見ます。戦災前の建築と復元された建築を区別してください。","sites":["名古屋城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1422"]]},{"title":"文化財としての保存","text":"名古屋城跡は1932/12/12に特別史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["名古屋城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1422"]]},{"title":"復習","text":"名古屋城はなぜ諸大名を動員して築かれたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["名古屋城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1422"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1422"]],"years":[1610]},"45":{"id":45,"num":45,"name":"岡崎城","area":"愛知県","question":"岡崎城から家康の生涯をどのように学べるのでしょうか。","frames":[{"title":"導入｜岡崎城","text":"岡崎城から家康の生涯をどのように学べるのでしょうか。 松平氏の城は徳川家康の出生地として知られます。家康の若年期を学ぶ入口であると同時に、近世の岡崎藩の政治拠点でもありました。","sites":["岡崎城"],"sources":[["既存の個別調査資料","https://okazaki-kanko.jp/point/2"]]},{"title":"城の歴史｜既存の個別調査資料","text":"徳川家康の出生地として知られる城。1959年に3層5階の天守が復興され、現在は岡崎城の歴史を紹介する施設として公開。","sites":["岡崎城"],"sources":[["既存の個別調査資料","https://okazaki-kanko.jp/point/2"]]},{"title":"年表｜1959年","text":"1959年、現在の復興天守が建設された。","sites":["岡崎城"],"sources":[["年表資料","https://okazaki-kanko.jp/point/2"]]},{"title":"勢力図｜1560年","text":"1560年の全国の代表勢力を見てみましょう。岡崎城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["岡崎城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1560},{"title":"勢力図｜1600年","text":"1600年の全国の代表勢力を見てみましょう。岡崎城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["岡崎城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1600},{"title":"現地で確かめる","text":"1959年の復興天守と城跡を別に見ます。城内の歴史展示から、家康の時代と江戸時代の城主の時代を区別しましょう。","sites":["岡崎城"],"sources":[["既存の個別調査資料","https://okazaki-kanko.jp/point/2"]]},{"title":"復習","text":"岡崎城から家康の生涯をどのように学べるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["岡崎城"],"sources":[["既存の個別調査資料","https://okazaki-kanko.jp/point/2"]]}],"refs":[["既存の個別調査資料","https://okazaki-kanko.jp/point/2"]],"years":[1560,1600]},"46":{"id":46,"num":46,"name":"長篠城","area":"愛知県","question":"長篠城の籠城と長篠の戦いはどのように結びついたのでしょうか。","frames":[{"title":"導入｜長篠城","text":"長篠城の籠城と長篠の戦いはどのように結びついたのでしょうか。 菅沼氏に始まる城は、1575年に奥平氏の防御をめぐる戦いの舞台となりました。城の籠城と周辺で起きた長篠の戦いは別々の出来事として位置づけます。","sites":["長篠城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1414"]]},{"title":"城の歴史｜文化庁・指定資料","text":"菅沼氏が16世紀初頭に築いたとされる。長篠の戦いの後に廃城となり、本丸・帯曲輪・野牛曲輪・弾正曲輪などに防塁の跡がある。","sites":["長篠城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1414"]]},{"title":"勢力図｜1575年","text":"1575年の全国の代表勢力を見てみましょう。長篠城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["長篠城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1575},{"title":"現地で確かめる","text":"城跡の郭や防塁と、周辺の古戦場の位置関係を確認します。城の遺構と合戦に関する後世の絵図を区別しましょう。","sites":["長篠城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1414"]]},{"title":"文化財としての保存","text":"長篠城跡は1929/12/17に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["長篠城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1414"]]},{"title":"復習","text":"長篠城の籠城と長篠の戦いはどのように結びついたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["長篠城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1414"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1414"]],"years":[1575]},"47":{"id":47,"num":47,"name":"伊賀上野城","area":"三重県","question":"伊賀上野城はなぜ二人の築城者を知る必要があるのでしょうか。","frames":[{"title":"導入｜伊賀上野城","text":"伊賀上野城はなぜ二人の築城者を知る必要があるのでしょうか。 筒井定次の築城後、藤堂高虎が城を改修しました。政権による大名配置の変更が、城の整備の転機になることを示しています。","sites":["伊賀上野城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1527"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1585年に筒井定次が築城し、1608年の筒井氏改易後に藤堂高虎が改修した。本丸の高い石垣が城郭構造の特徴となっている。","sites":["伊賀上野城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1527"]]},{"title":"勢力図｜1585年","text":"1585年の全国の代表勢力を見てみましょう。伊賀上野城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["伊賀上野城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1585},{"title":"勢力図｜1608年","text":"1608年の全国の代表勢力を見てみましょう。伊賀上野城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["伊賀上野城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1608},{"title":"現地で確かめる","text":"本丸の高石垣に注目し、筒井氏の時代と藤堂氏の時代を分けます。現在の建物だけで改修の歴史を判断しないようにします。","sites":["伊賀上野城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1527"]]},{"title":"文化財としての保存","text":"上野城跡は1967/12/27に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["伊賀上野城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1527"]]},{"title":"復習","text":"伊賀上野城はなぜ二人の築城者を知る必要があるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["伊賀上野城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1527"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1527"]],"years":[1585,1608]},"48":{"id":48,"num":48,"name":"松阪城","area":"三重県","question":"蒲生氏郷の松阪城は地域の統治とどう関係したのでしょうか。","frames":[{"title":"導入｜松阪城","text":"蒲生氏郷の松阪城は地域の統治とどう関係したのでしょうか。 豊臣政権期に築かれた城は、伊勢平野を治める政治・軍事の拠点となりました。石垣を用いた近世城郭が各地に広がっていく時代の一例です。","sites":["松阪城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003702"]]},{"title":"城の歴史｜文化庁・指定資料","text":"阪内川と櫛田川に挟まれた伊勢平野の丘陵上に蒲生氏郷が築いた城。堅固な石垣を多用する織豊系の平山城で、16世紀後期の政治・軍事を知る重要な遺跡とされる。","sites":["松阪城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003702"]]},{"title":"勢力図｜1588年","text":"1588年の全国の代表勢力を見てみましょう。松阪城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["松阪城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1588},{"title":"現地で確かめる","text":"丘陵に重なる石垣と郭を見ます。建物が残らなくても、石垣の配置から城の構造を学べます。","sites":["松阪城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003702"]]},{"title":"文化財としての保存","text":"松坂城跡は2011/02/07に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["松阪城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/00003702"]]},{"title":"復習","text":"蒲生氏郷の松阪城は地域の統治とどう関係したのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["松阪城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003702"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003702"]],"years":[1588]},"49":{"id":49,"num":49,"name":"小谷城","area":"滋賀県","question":"小谷城はなぜ浅井氏と織田氏の関係を学ぶ場所なのでしょうか。","frames":[{"title":"導入｜小谷城","text":"小谷城はなぜ浅井氏と織田氏の関係を学ぶ場所なのでしょうか。 浅井氏が湖北地方を治めた本拠は、織田信長との対立の中で1573年に落城しました。戦国大名の同盟と対立が領国の運命に関係した例です。","sites":["小谷城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1577"]]},{"title":"城の歴史｜文化庁・指定資料","text":"浅井氏の居城として湖北地方を押さえた山城。織田信長による攻撃によって浅井氏は滅亡した。本丸・中丸・山王丸・赤尾屋敷などの石垣や山腹の空堀が残り、尾根を利用した城の構造を伝える。","sites":["小谷城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1577"]]},{"title":"勢力図｜1570年","text":"1570年の全国の代表勢力を見てみましょう。小谷城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["小谷城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1570},{"title":"勢力図｜1573年","text":"1573年の全国の代表勢力を見てみましょう。小谷城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["小谷城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1573},{"title":"現地で確かめる","text":"本丸や山王丸、赤尾屋敷の位置を尾根に沿って確認します。山上の郭と山腹の堀を一体で見ると城の規模が分かります。","sites":["小谷城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1577"]]},{"title":"文化財としての保存","text":"小谷城跡は1937/04/17に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["小谷城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1577"]]},{"title":"復習","text":"小谷城はなぜ浅井氏と織田氏の関係を学ぶ場所なのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["小谷城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1577"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1577"]],"years":[1570,1573]},"50":{"id":50,"num":50,"name":"彦根城","area":"滋賀県","question":"彦根城は関ヶ原後の政治秩序とどう関係したのでしょうか。","frames":[{"title":"導入｜彦根城","text":"彦根城は関ヶ原後の政治秩序とどう関係したのでしょうか。 井伊氏が佐和山城から彦根へ拠点を移したことは、近世大名の配置の変化を示しています。城は長く彦根藩の中心となり、近世建築を残しました。","sites":["彦根城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1591"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1603年に井伊氏が築城に着手し、佐和山城から移転した後、1622年頃までにほぼ完成した。井伊氏の居城として幕末まで続いた。琵琶湖に近い丘陵を利用し、本丸を中心に西丸・人質郭・鐘の丸などを設けている。","sites":["彦根城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1591"]]},{"title":"勢力図｜1600年","text":"1600年の全国の代表勢力を見てみましょう。彦根城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["彦根城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1600},{"title":"勢力図｜1603年","text":"1603年の全国の代表勢力を見てみましょう。彦根城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["彦根城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1603},{"title":"現地で確かめる","text":"天守だけでなく西丸、鐘の丸、馬屋などを比べます。琵琶湖近くの丘陵という立地と城全体の構成を確認しましょう。","sites":["彦根城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1591"]]},{"title":"文化財としての保存","text":"彦根城跡は1951/06/09に特別史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["彦根城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1591"]]},{"title":"復習","text":"彦根城は関ヶ原後の政治秩序とどう関係したのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["彦根城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1591"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1591"]],"years":[1600,1603]},"51":{"id":51,"num":51,"name":"安土城","area":"滋賀県","question":"安土城は織田信長の天下統一の中でどんな意味を持ったのでしょうか。","frames":[{"title":"導入｜安土城","text":"安土城は織田信長の天下統一の中でどんな意味を持ったのでしょうか。 1576年に築城を開始した安土城は、信長の政権の拠点でした。本能寺の変後に焼失したため、建物の姿は発掘や文献による復元研究から考える必要があります。","sites":["安土城"],"sources":[["自治体・個別調査資料","https://azuchi-museum.or.jp/information/around/"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1562"],["城別資料","https://www.biwako-visitors.jp/spot/detail/831/"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"1576年に織田信長が築城を始めた。近世城郭の成立を考える上で重要な城で、昭和15年（1940）以降調査・整備が続く。考古博物館では調査成果を学ぶことができる。","sites":["安土城"],"sources":[["自治体・個別調査資料","https://azuchi-museum.or.jp/information/around/"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1576年、織田信長が丹羽長秀らに命じて安土山に築城を開始した。1582年の本能寺の変後に天主が焼失した。本丸・二ノ丸周辺の石段・石垣・井泉などが城の規模を伝える。総見寺や信長廟も城域の歴史に関わる。","sites":["安土城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1562"]]},{"title":"城の歴史｜城別資料","text":"1576年に信長が築城を開始。天下統一を進める拠点となったが、本能寺の変後に焼失した。天主台や大手道の石垣が残る。","sites":["安土城"],"sources":[["城別資料","https://www.biwako-visitors.jp/spot/detail/831/"]]},{"title":"年表｜1576年","text":"1576年、信長が築城を開始。","sites":["安土城"],"sources":[["年表資料","https://azuchi-museum.or.jp/information/around/"]]},{"title":"年表｜1940年","text":"1940年、継続的な調査・整備の開始。","sites":["安土城"],"sources":[["年表資料","https://azuchi-museum.or.jp/information/around/"]]},{"title":"勢力図｜1576年","text":"1576年の全国の代表勢力を見てみましょう。安土城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["安土城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1576},{"title":"勢力図｜1582年","text":"1582年の全国の代表勢力を見てみましょう。安土城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["安土城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1582},{"title":"現地で確かめる","text":"大手道の石段、石垣、天主台を観察します。復元模型や想像図を、実際に現存する天主と誤認しないようにしましょう。","sites":["安土城"],"sources":[["自治体・個別調査資料","https://azuchi-museum.or.jp/information/around/"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1562"],["城別資料","https://www.biwako-visitors.jp/spot/detail/831/"]]},{"title":"遺構・見どころ","text":"大手道、石垣、天主台。山上への石段は別に負担を考える。","sites":["安土城"],"sources":[["個別資料","https://azuchi-museum.or.jp/information/around/"]]},{"title":"文化財としての保存","text":"安土城跡は1926/10/20に特別史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["安土城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1562"]]},{"title":"復習","text":"安土城は織田信長の天下統一の中でどんな意味を持ったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["安土城"],"sources":[["自治体・個別調査資料","https://azuchi-museum.or.jp/information/around/"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1562"],["城別資料","https://www.biwako-visitors.jp/spot/detail/831/"]]}],"refs":[["自治体・個別調査資料","https://azuchi-museum.or.jp/information/around/"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1562"],["城別資料","https://www.biwako-visitors.jp/spot/detail/831/"]],"years":[1576,1582]},"52":{"id":52,"num":52,"name":"観音寺城","area":"滋賀県","question":"観音寺城は安土城とどこが違うのでしょうか。","frames":[{"title":"導入｜観音寺城","text":"観音寺城は安土城とどこが違うのでしょうか。 近江守護六角氏の中世山城は、織田信長の安土城より前の地域支配を伝えます。山腹に広がる石垣と曲輪から、中世の領主の拠点を考えます。","sites":["観音寺城"],"sources":[["自治体・個別調査資料","https://azuchi-museum.or.jp/information/around/"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"中世近江の守護・六角氏の城。繖山の山腹に大規模な城郭が築かれ、伝本丸などの石垣と建物礎石が調査で確認されている。","sites":["観音寺城"],"sources":[["自治体・個別調査資料","https://azuchi-museum.or.jp/information/around/"]]},{"title":"勢力図｜1560年","text":"1560年の全国の代表勢力を見てみましょう。観音寺城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["観音寺城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1560},{"title":"勢力図｜1568年","text":"1568年の全国の代表勢力を見てみましょう。観音寺城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["観音寺城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1568},{"title":"現地で確かめる","text":"伝本丸などの石垣や建物礎石を確認します。近くの安土城と比較し、同じ地域でも築城目的と時代が違うことを学びます。","sites":["観音寺城"],"sources":[["自治体・個別調査資料","https://azuchi-museum.or.jp/information/around/"]]},{"title":"遺構・見どころ","text":"山腹の石垣・曲輪・礎石。観音正寺の拝観案内と城跡の入山条件を混同しない。","sites":["観音寺城"],"sources":[["個別資料","https://azuchi-museum.or.jp/information/around/"]]},{"title":"文化財としての保存","text":"観音寺城跡は1982/01/30に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["観音寺城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1607"]]},{"title":"復習","text":"観音寺城は安土城とどこが違うのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["観音寺城"],"sources":[["自治体・個別調査資料","https://azuchi-museum.or.jp/information/around/"]]}],"refs":[["自治体・個別調査資料","https://azuchi-museum.or.jp/information/around/"]],"years":[1560,1568]},"53":{"id":53,"num":53,"name":"二条城","area":"京都府","question":"二条城ではなぜ天守より御殿が歴史の中心になるのでしょうか。","frames":[{"title":"導入｜二条城","text":"二条城ではなぜ天守より御殿が歴史の中心になるのでしょうか。 家康の上洛時の拠点から、1626年の天皇行幸を迎える城へと整備されました。1867年の大政奉還の舞台でもあり、将軍と朝廷の政治的関係を伝えます。","sites":["二条城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1695"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1603年に徳川家康が築き、上洛時の滞在先とした。家康の死後、幕府が殿舎や天守などを整備し、1626年には後水尾天皇の行幸を迎えた。明治期には離宮となった。二ノ丸御殿などは将軍の京都での政治・儀礼を伝える。","sites":["二条城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1695"]]},{"title":"勢力図｜1603年","text":"1603年の全国の代表勢力を見てみましょう。二条城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["二条城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1603},{"title":"勢力図｜1615年","text":"1615年の全国の代表勢力を見てみましょう。二条城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["二条城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1615},{"title":"現地で確かめる","text":"二ノ丸御殿の部屋の構成を見ます。城の政治儀礼と、城郭としての防御施設は異なる役割です。","sites":["二条城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1695"]]},{"title":"文化財としての保存","text":"旧二条離宮（二条城）は1939/11/30に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["二条城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1695"]]},{"title":"復習","text":"二条城ではなぜ天守より御殿が歴史の中心になるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["二条城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1695"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1695"]],"years":[1603,1615]},"54":{"id":54,"num":54,"name":"大阪城","area":"大阪府","question":"現在の大阪城の石垣は秀吉が築いたものなのでしょうか。","frames":[{"title":"導入｜大阪城","text":"現在の大阪城の石垣は秀吉が築いたものなのでしょうか。 石山本願寺、豊臣秀吉の大坂城、豊臣氏滅亡後に徳川幕府が再築した城の三段階を分けます。同じ場所に異なる政権の城郭が重なっています。","sites":["大阪城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1792"]]},{"title":"城の歴史｜文化庁・指定資料","text":"前身の石山本願寺は織田信長と長期間抗争した後、1580年に退去した。豊臣秀吉は1583年に本拠として築城を開始し、豊臣政権の中心とした。大坂の陣による豊臣氏滅亡後の徳川期の城郭とは時期を分けて理解する必要がある。","sites":["大阪城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1792"]]},{"title":"勢力図｜1583年","text":"1583年の全国の代表勢力を見てみましょう。大阪城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["大阪城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1583},{"title":"勢力図｜1615年","text":"1615年の全国の代表勢力を見てみましょう。大阪城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["大阪城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1615},{"title":"現地で確かめる","text":"石垣・堀の年代を確認し、現在の城の姿と豊臣期の復元図を比べます。現在の天守は豊臣期の建物が現存したものではありません。","sites":["大阪城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1792"]]},{"title":"文化財としての保存","text":"大坂城跡は1953/03/31に特別史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["大阪城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1792"]]},{"title":"復習","text":"現在の大阪城の石垣は秀吉が築いたものなのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["大阪城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1792"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1792"]],"years":[1583,1615]},"55":{"id":55,"num":55,"name":"千早城","area":"大阪府","question":"千早城は鎌倉幕府の終わりとどう関係したのでしょうか。","frames":[{"title":"導入｜千早城","text":"千早城は鎌倉幕府の終わりとどう関係したのでしょうか。 楠木正成が幕府に対抗した1333年の籠城戦で知られます。南北朝期につながる政治変動を考えるとき、近世の城とは違う中世山城の役割が見えてきます。","sites":["千早城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1778"]]},{"title":"城の歴史｜文化庁・指定資料","text":"楠木正成が鎌倉幕府に対抗するため築いた山城で、1333年の籠城戦で知られる。険しい斜面を防御に利用し、山頂に段状の曲輪を設けた。山頂には千早神社がある。","sites":["千早城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1778"]]},{"title":"現地で確かめる","text":"険しい斜面と段状の郭を確認します。後世の物語の戦闘描写と、現地に残る地形・遺構は別の史料です。","sites":["千早城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1778"]]},{"title":"文化財としての保存","text":"千早城跡は1934/03/13に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["千早城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1778"]]},{"title":"復習","text":"千早城は鎌倉幕府の終わりとどう関係したのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["千早城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1778"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1778"]],"years":[]},"56":{"id":56,"num":56,"name":"竹田城","area":"兵庫県","question":"竹田城はなぜ山の上に広い石垣を残すのでしょうか。","frames":[{"title":"導入｜竹田城","text":"竹田城はなぜ山の上に広い石垣を残すのでしょうか。 中世の山名氏の築城伝承から、戦国末期の城主交替を経て1600年の廃城に至ります。現存する石垣を、創建期から変わらないものとは考えません。","sites":["竹田城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1874"]]},{"title":"城の歴史｜文化庁・指定資料","text":"円山川左岸の山上にある山城で、山名氏の築城と伝わる。太田垣氏・桑山氏・赤松氏らが城を支配し、1600年に廃城となった。標高約353mの山頂を本丸とし、尾根に沿って曲輪と石垣を展開する。","sites":["竹田城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1874"]]},{"title":"現地で確かめる","text":"尾根に沿って広がる郭と石垣を見ます。雲海の景観だけでなく山上の城郭の平面構成に注目しましょう。","sites":["竹田城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1874"]]},{"title":"文化財としての保存","text":"竹田城跡は1943/09/08に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["竹田城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1874"]]},{"title":"復習","text":"竹田城はなぜ山の上に広い石垣を残すのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["竹田城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1874"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1874"]],"years":[]},"57":{"id":57,"num":57,"name":"篠山城","area":"兵庫県","question":"篠山城の天下普請は何を示しているのでしょうか。","frames":[{"title":"導入｜篠山城","text":"篠山城の天下普請は何を示しているのでしょうか。 1609年、家康が諸大名を動員して築城を進めました。西国との関係を考える近世の政治秩序の中で、篠山は藩の居城になりました。","sites":["篠山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1884"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1609年に徳川家康が松平康重らに命じて築城した。諸大名が工事に加わり、松平氏・青山氏などの居城として幕末まで続いた。篠山盆地の低い独立丘陵を利用し、本丸と二ノ丸を中心に構成された平山城である。","sites":["篠山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1884"]]},{"title":"現地で確かめる","text":"盆地の低い丘と本丸・二ノ丸の構成を確認します。復元大書院と堀・石垣をそれぞれの史料として見ます。","sites":["篠山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1884"]]},{"title":"文化財としての保存","text":"篠山城跡は1956/12/28に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["篠山城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1884"]]},{"title":"復習","text":"篠山城の天下普請は何を示しているのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["篠山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1884"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1884"]],"years":[]},"58":{"id":58,"num":58,"name":"明石城","area":"兵庫県","question":"明石城はなぜ海峡に近い場所に築かれたのでしょうか。","frames":[{"title":"導入｜明石城","text":"明石城はなぜ海峡に近い場所に築かれたのでしょうか。 近世の西国への備えとして、明石の水陸交通の位置が重要でした。小笠原忠真らの藩政の拠点となり、諸大名の配置とも関係しました。","sites":["明石城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3404"]]},{"title":"城の歴史｜文化庁・指定資料","text":"明石海峡に面し、山陽道を押さえる水陸交通の要衝に築かれた近世城郭。幕府が西国諸藩に対する押さえとして重視し、1617年に小笠原忠真が明石に入封して明石藩が成立した。歴代、譜代・親藩大名が藩主を務めた。","sites":["明石城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3404"]]},{"title":"現地で確かめる","text":"本丸の二つの現存櫓と石垣を見ます。海峡と山陽道の位置を地図で確認すると立地の意味が分かります。","sites":["明石城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3404"]]},{"title":"文化財としての保存","text":"明石城跡は2004/09/30に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["明石城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/3404"]]},{"title":"復習","text":"明石城はなぜ海峡に近い場所に築かれたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["明石城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3404"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3404"]],"years":[]},"59":{"id":59,"num":59,"name":"姫路城","area":"兵庫県","question":"姫路城の大天守群はなぜ近世城郭の重要な資料なのでしょうか。","frames":[{"title":"導入｜姫路城","text":"姫路城の大天守群はなぜ近世城郭の重要な資料なのでしょうか。 池田輝政の大改修は関ヶ原後の近世城郭整備を代表する例です。その後の歴代城主の時代を経て、江戸初期の建築が多く残されました。","sites":["姫路城"],"sources":[["既存の個別調査資料","https://www.city.himeji.lg.jp/castle/0000007734.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1865"],["城別資料","https://www.city.himeji.lg.jp/kanko/0000001665.html"]]},{"title":"城の歴史｜既存の個別調査資料","text":"姫山（標高45.6m）に築かれた城。江戸初期の建造物を多く残す。現存天守を含む建造物が国宝・重要文化財に指定され、世界文化遺産に登録。","sites":["姫路城"],"sources":[["既存の個別調査資料","https://www.city.himeji.lg.jp/castle/0000007734.html"]]},{"title":"城の歴史｜文化庁・指定資料","text":"羽柴秀吉の築城を経て、1600年に播磨へ封じられた池田輝政が1601年から1609年にかけて大規模に整備した。本多忠政の時代には西の丸の櫓や多聞などが増築された。姫山・鷺山と周囲の低地を利用した構成が城の特徴である。","sites":["姫路城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1865"]]},{"title":"城の歴史｜城別資料","text":"池田輝政が17世紀初めに大改修。現存する大天守群を持つ世界遺産。","sites":["姫路城"],"sources":[["城別資料","https://www.city.himeji.lg.jp/kanko/0000001665.html"]]},{"title":"現地で確かめる","text":"大天守と小天守群、櫓や門の関係を観察します。世界遺産として評価されるのは天守一棟だけではありません。","sites":["姫路城"],"sources":[["既存の個別調査資料","https://www.city.himeji.lg.jp/castle/0000007734.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1865"],["城別資料","https://www.city.himeji.lg.jp/kanko/0000001665.html"]]},{"title":"文化財としての保存","text":"姫路城跡は1928/09/20に特別史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["姫路城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1865"]]},{"title":"復習","text":"姫路城の大天守群はなぜ近世城郭の重要な資料なのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["姫路城"],"sources":[["既存の個別調査資料","https://www.city.himeji.lg.jp/castle/0000007734.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1865"],["城別資料","https://www.city.himeji.lg.jp/kanko/0000001665.html"]]}],"refs":[["既存の個別調査資料","https://www.city.himeji.lg.jp/castle/0000007734.html"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1865"],["城別資料","https://www.city.himeji.lg.jp/kanko/0000001665.html"]],"years":[]},"60":{"id":60,"num":60,"name":"赤穂城","area":"兵庫県","question":"赤穂城の複雑な入口はなぜ注目されるのでしょうか。","frames":[{"title":"導入｜赤穂城","text":"赤穂城の複雑な入口はなぜ注目されるのでしょうか。 浅野長直の入封後、幕府の許可を得て築城が進みました。山鹿素行の関与については伝承の性質も考え、軍学と城の構造の関係を学びます。","sites":["赤穂城"],"sources":[["自治体・個別調査資料","https://www.ako-hyg.ed.jp/bunkazai/akojo/history.html"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"浅野長直が1645年に笠間から入封し、幕府の許可を得て1649年に本格的な築城を始めた。1661年に完成。軍学を生かした曲輪や複雑な虎口を備え、二ノ丸の設計に山鹿素行が関わったと伝わる。","sites":["赤穂城"],"sources":[["自治体・個別調査資料","https://www.ako-hyg.ed.jp/bunkazai/akojo/history.html"]]},{"title":"年表｜1645年","text":"1645年、浅野長直入封。","sites":["赤穂城"],"sources":[["年表資料","https://www.ako-hyg.ed.jp/bunkazai/akojo/history.html"]]},{"title":"年表｜1648年","text":"1648年、築城許可。","sites":["赤穂城"],"sources":[["年表資料","https://www.ako-hyg.ed.jp/bunkazai/akojo/history.html"]]},{"title":"年表｜1649年","text":"1649年、築城工事開始。","sites":["赤穂城"],"sources":[["年表資料","https://www.ako-hyg.ed.jp/bunkazai/akojo/history.html"]]},{"title":"年表｜1661年","text":"1661年、完成。","sites":["赤穂城"],"sources":[["年表資料","https://www.ako-hyg.ed.jp/bunkazai/akojo/history.html"]]},{"title":"現地で確かめる","text":"曲輪をつなぐ虎口と本丸石垣、庭園を見比べます。赤穂事件の物語だけでなく、城の築城史も理解しましょう。","sites":["赤穂城"],"sources":[["自治体・個別調査資料","https://www.ako-hyg.ed.jp/bunkazai/akojo/history.html"]]},{"title":"遺構・見どころ","text":"複雑な虎口、本丸石垣と庭園。","sites":["赤穂城"],"sources":[["個別資料","https://www.ako-hyg.ed.jp/bunkazai/akojo/history.html"]]},{"title":"文化財としての保存","text":"赤穂城跡は1971/03/31に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["赤穂城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1890"]]},{"title":"復習","text":"赤穂城の複雑な入口はなぜ注目されるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["赤穂城"],"sources":[["自治体・個別調査資料","https://www.ako-hyg.ed.jp/bunkazai/akojo/history.html"]]}],"refs":[["自治体・個別調査資料","https://www.ako-hyg.ed.jp/bunkazai/akojo/history.html"]],"years":[]},"61":{"id":61,"num":61,"name":"高取城","area":"奈良県","question":"高取城は山城でありながら近世の藩政にどう使われたのでしょうか。","frames":[{"title":"導入｜高取城","text":"高取城は山城でありながら近世の藩政にどう使われたのでしょうか。 越智氏の中世の拠点から、豊臣政権期の大和支配、植村氏の長期の藩政へと変化しました。近世初頭の改修が現在の城郭につながっています。","sites":["高取城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1992"]]},{"title":"城の歴史｜文化庁・指定資料","text":"中世には越智氏の拠点として重要だったとされ、豊臣秀長の大和支配後に脇坂氏・本多氏などが支配した。1640年には植村家政が入封し、幕末まで植村氏の居城となった。近世初頭の改修で現在につながる城郭が形成されたと考えられる。","sites":["高取城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1992"]]},{"title":"現地で確かめる","text":"山上の高い石垣と郭の配置を見ます。城下と山上の関係から、近世にも山城が用いられた理由を考えます。","sites":["高取城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1992"]]},{"title":"文化財としての保存","text":"高取城跡は1953/03/31に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["高取城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/1992"]]},{"title":"復習","text":"高取城は山城でありながら近世の藩政にどう使われたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["高取城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1992"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/1992"]],"years":[]},"62":{"id":62,"num":62,"name":"和歌山城","area":"和歌山県","question":"和歌山城はどうして紀州徳川家の居城となったのでしょうか。","frames":[{"title":"導入｜和歌山城","text":"和歌山城はどうして紀州徳川家の居城となったのでしょうか。 豊臣秀長の命による築城、浅野氏の整備、徳川頼宣の入封を追います。豊臣政権から徳川政権への転換が城の規模と役割を変えました。","sites":["和歌山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2067"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1585年、豊臣秀長の命を受け藤堂高虎が築城を担当した。浅野幸長による整備を経て、1619年に徳川頼宣が入封し、さらに城郭が拡張された。紀州徳川家の拠点となり、石垣や堀は近世城郭の構造を伝えている。","sites":["和歌山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2067"]]},{"title":"勢力図｜1585年","text":"1585年の全国の代表勢力を見てみましょう。和歌山城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["和歌山城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1585},{"title":"現地で確かめる","text":"石垣と堀の位置を確認し、異なる城主による整備の段階を比較します。城の歴史は一人の築城者だけで説明できません。","sites":["和歌山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2067"]]},{"title":"文化財としての保存","text":"和歌山城は1931/03/30に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["和歌山城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2067"]]},{"title":"復習","text":"和歌山城はどうして紀州徳川家の居城となったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["和歌山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2067"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2067"]],"years":[1585]},"63":{"id":63,"num":63,"name":"鳥取城","area":"鳥取県","question":"鳥取城の1581年の戦いはなぜ歴史に残ったのでしょうか。","frames":[{"title":"導入｜鳥取城","text":"鳥取城の1581年の戦いはなぜ歴史に残ったのでしょうか。 山名氏や武田氏の争いから、毛利方の吉川経家による防御、秀吉の因幡攻略へと変わりました。包囲による住民や城内の人々の苦しみも、戦いの結果と別に学ぶべき歴史です。","sites":["鳥取城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2130"]]},{"title":"城の歴史｜文化庁・指定資料","text":"天神山城の支城として築かれたとされる。山名氏や武田氏の争いを経て、羽柴秀吉の因幡攻略時に毛利方の吉川経家が入城した。1581年の包囲戦で経家は自害し、城は開城した。","sites":["鳥取城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2130"]]},{"title":"勢力図｜1581年","text":"1581年の全国の代表勢力を見てみましょう。鳥取城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["鳥取城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1581},{"title":"現地で確かめる","text":"山の城と後に整備された近世城郭の位置を比較します。包囲戦の記録と現存遺構の年代を区別してください。","sites":["鳥取城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2130"]]},{"title":"文化財としての保存","text":"鳥取城跡 附太閤ヶ平は1957/12/18に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["鳥取城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2130"]]},{"title":"復習","text":"鳥取城の1581年の戦いはなぜ歴史に残ったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["鳥取城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2130"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2130"]],"years":[1581]},"64":{"id":64,"num":64,"name":"松江城","area":"島根県","question":"松江城への移転は月山富田城とどう関係したのでしょうか。","frames":[{"title":"導入｜松江城","text":"松江城への移転は月山富田城とどう関係したのでしょうか。 関ヶ原後、堀尾氏は月山富田城から松江へ拠点を移し、新しい近世城郭を整備しました。山城から水辺に近い城下町への移転を考える例です。","sites":["松江城"],"sources":[["既存の個別調査資料","https://www.kankou-shimane.com/destination/20247"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2181"]]},{"title":"城の歴史｜既存の個別調査資料","text":"関ヶ原合戦後に堀尾氏が整備した平山城。実戦的な構造をもつ現存天守は国宝。別名千鳥城。","sites":["松江城"],"sources":[["既存の個別調査資料","https://www.kankou-shimane.com/destination/20247"]]},{"title":"城の歴史｜文化庁・指定資料","text":"堀尾吉晴が慶長期に亀田山を利用して築いた平山城。本丸・二ノ丸・三ノ丸を備え、天守や石垣、堀が近世城郭の姿を伝える。山陰地方の代表的な近世城郭である。","sites":["松江城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2181"]]},{"title":"現地で確かめる","text":"現存する国宝天守と堀の位置関係を確認します。天守の構造だけでなく、城下町と水辺の地形にも注目しましょう。","sites":["松江城"],"sources":[["既存の個別調査資料","https://www.kankou-shimane.com/destination/20247"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2181"]]},{"title":"文化財としての保存","text":"松江城は1934/05/01に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["松江城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2181"]]},{"title":"復習","text":"松江城への移転は月山富田城とどう関係したのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["松江城"],"sources":[["既存の個別調査資料","https://www.kankou-shimane.com/destination/20247"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2181"]]}],"refs":[["既存の個別調査資料","https://www.kankou-shimane.com/destination/20247"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2181"]],"years":[]},"65":{"id":65,"num":65,"name":"月山富田城","area":"島根県","question":"尼子氏の本拠は毛利氏の時代にどう変わったのでしょうか。","frames":[{"title":"導入｜月山富田城","text":"尼子氏の本拠は毛利氏の時代にどう変わったのでしょうか。 尼子氏が中国地方に勢力を広げる拠点となった後、1566年に毛利方に降伏しました。その後も利用され、松江城への拠点移転で役割を終えました。","sites":["月山富田城"],"sources":[["自治体・個別調査資料","https://www.kankou-shimane.com/destination/20377"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"飯梨川に面した丘陵と月山の山頂に曲輪を配した尼子氏の居城。1566年の尼子氏滅亡後は毛利・吉川氏が支配し、関ヶ原の戦い後に堀尾氏が入った。1611年の松江城への移転によって政治拠点としての役割を終えた。","sites":["月山富田城"],"sources":[["自治体・個別調査資料","https://www.kankou-shimane.com/destination/20377"]]},{"title":"年表｜1566年","text":"1566年、尼子氏の滅亡。","sites":["月山富田城"],"sources":[["年表資料","https://www.kankou-shimane.com/destination/20377"]]},{"title":"年表｜1600年","text":"1600年、堀尾氏が入城。","sites":["月山富田城"],"sources":[["年表資料","https://www.kankou-shimane.com/destination/20377"]]},{"title":"年表｜1611年","text":"1611年、松江城へ移転。","sites":["月山富田城"],"sources":[["年表資料","https://www.kankou-shimane.com/destination/20377"]]},{"title":"勢力図｜1566年","text":"1566年の全国の代表勢力を見てみましょう。月山富田城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["月山富田城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1566},{"title":"勢力図｜1611年","text":"1611年の全国の代表勢力を見てみましょう。月山富田城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["月山富田城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1611},{"title":"現地で確かめる","text":"山中御殿と山頂の郭を見比べます。長い期間にわたり城主が交替したため、遺構の年代を一括して考えません。","sites":["月山富田城"],"sources":[["自治体・個別調査資料","https://www.kankou-shimane.com/destination/20377"]]},{"title":"遺構・見どころ","text":"山中御殿と山頂曲輪、尾根上の広い縄張り。","sites":["月山富田城"],"sources":[["個別資料","https://www.kankou-shimane.com/destination/20377"]]},{"title":"文化財としての保存","text":"富田城跡は1934/01/22に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["月山富田城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2178"]]},{"title":"復習","text":"尼子氏の本拠は毛利氏の時代にどう変わったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["月山富田城"],"sources":[["自治体・個別調査資料","https://www.kankou-shimane.com/destination/20377"]]}],"refs":[["自治体・個別調査資料","https://www.kankou-shimane.com/destination/20377"]],"years":[1566,1611]},"66":{"id":66,"num":66,"name":"津和野城","area":"島根県","question":"津和野城の山上の石垣はどの時代を伝えるのでしょうか。","frames":[{"title":"導入｜津和野城","text":"津和野城の山上の石垣はどの時代を伝えるのでしょうか。 吉見氏による中世城郭の伝承から、坂崎氏の改修、亀井氏による近世藩政へと続きます。関ヶ原後の城主交替と城の拡張に注目します。","sites":["津和野城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2206"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1295年、吉見頼行が縄張りを始めたと伝わる。関ヶ原の戦い後の1601年に坂崎成正が入り、北方へ出丸を増設した。1617年に亀井政矩が入封し、明治維新まで亀井氏の居城となった。","sites":["津和野城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2206"]]},{"title":"現地で確かめる","text":"本城と北方の出丸の関係を確認します。山上の城郭と麓の城下町を合わせて理解しましょう。","sites":["津和野城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2206"]]},{"title":"文化財としての保存","text":"津和野城跡は1942/10/14に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["津和野城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2206"]]},{"title":"復習","text":"津和野城の山上の石垣はどの時代を伝えるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["津和野城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2206"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2206"]],"years":[]},"67":{"id":67,"num":67,"name":"津山城","area":"岡山県","question":"津山城はどのように近世の政治拠点として造られたのでしょうか。","frames":[{"title":"導入｜津山城","text":"津山城はどのように近世の政治拠点として造られたのでしょうか。 森忠政が1604年に着工し1616年に完成した城は、森氏と松平氏の藩政を支えました。明治初期の建物撤去により、現在は石垣が主要な遺構となっています。","sites":["津山城"],"sources":[["既存の個別調査資料","https://tsu-haku.jp/untitled35.html"]]},{"title":"城の歴史｜既存の個別調査資料","text":"森忠政が1604年に着工し1616年に完成。森氏・松平氏の居城として使われ、明治初期に建物の多くが撤去された。","sites":["津山城"],"sources":[["既存の個別調査資料","https://tsu-haku.jp/untitled35.html"]]},{"title":"現地で確かめる","text":"段状に重なる石垣と木造復元の備中櫓を見ます。石垣の規模と失われた建物を古図などから考えましょう。","sites":["津山城"],"sources":[["既存の個別調査資料","https://tsu-haku.jp/untitled35.html"]]},{"title":"文化財としての保存","text":"津山城跡は1963/09/28に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["津山城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2285"]]},{"title":"復習","text":"津山城はどのように近世の政治拠点として造られたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["津山城"],"sources":[["既存の個別調査資料","https://tsu-haku.jp/untitled35.html"]]}],"refs":[["既存の個別調査資料","https://tsu-haku.jp/untitled35.html"]],"years":[]},"68":{"id":68,"num":68,"name":"備中松山城","area":"岡山県","question":"備中松山城はなぜ山陽と山陰の関係を学ぶのに重要なのでしょうか。","frames":[{"title":"導入｜備中松山城","text":"備中松山城はなぜ山陽と山陰の関係を学ぶのに重要なのでしょうか。 中世から続く山城は、戦国期の争奪と近世の城主交替を経験しました。交通の要所という立地と、山上に残る近世城郭を一緒に考えます。","sites":["備中松山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2280"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1240年に秋庭氏が築城したと伝わり、中世には高氏・上野氏・三村氏などが支配した。毛利氏による支配を経て近世は小堀氏、池田氏、水谷氏、安藤氏、石川氏、板倉氏へと支配者が交替した。山陽と山陰を結ぶ要所にある。","sites":["備中松山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2280"]]},{"title":"現地で確かめる","text":"山頂近くの現存天守、石垣と自然の岩盤を観察します。城下から山上までの高低差が城の特徴です。","sites":["備中松山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2280"]]},{"title":"文化財としての保存","text":"備中松山城跡は1956/11/07に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["備中松山城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2280"]]},{"title":"復習","text":"備中松山城はなぜ山陽と山陰の関係を学ぶのに重要なのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["備中松山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2280"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2280"]],"years":[]},"69":{"id":69,"num":69,"name":"鬼ノ城","area":"岡山県","question":"鬼ノ城はなぜ築城者を断定できないのでしょうか。","frames":[{"title":"導入｜鬼ノ城","text":"鬼ノ城はなぜ築城者を断定できないのでしょうか。 古代の山城は大規模な城壁と門、水門を持ちますが、具体的な築城主体や年代には不確かな点があります。発掘によって分かる構造と文献からの推定を区別します。","sites":["鬼ノ城"],"sources":[["自治体・個別調査資料","https://soja-kankou.com/kinojocastle/"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"吉備高原の南端の山上に築かれた古代山城。約2.8kmの城壁は版築土塁と石垣を組み合わせ、約30haの内部を囲う。城門4か所・水門6か所や倉庫と考えられる建物跡が調査で確認され、西門と角楼周辺が復元された。築城主体・厳密な築城年は断定しない。","sites":["鬼ノ城"],"sources":[["自治体・個別調査資料","https://soja-kankou.com/kinojocastle/"]]},{"title":"現地で確かめる","text":"版築土塁、石垣、復元西門、水門などを見ます。伝説の人物をそのまま歴史的な城主とみなさないことが重要です。","sites":["鬼ノ城"],"sources":[["自治体・個別調査資料","https://soja-kankou.com/kinojocastle/"]]},{"title":"遺構・見どころ","text":"復元西門、高石垣、土塁、水門、礎石建物跡。","sites":["鬼ノ城"],"sources":[["個別資料","https://soja-kankou.com/kinojocastle/"]]},{"title":"文化財としての保存","text":"鬼城山は1986/03/25に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["鬼ノ城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2303"]]},{"title":"復習","text":"鬼ノ城はなぜ築城者を断定できないのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["鬼ノ城"],"sources":[["自治体・個別調査資料","https://soja-kankou.com/kinojocastle/"]]}],"refs":[["自治体・個別調査資料","https://soja-kankou.com/kinojocastle/"]],"years":[]},"70":{"id":70,"num":70,"name":"岡山城","area":"岡山県","question":"岡山城は旭川をどのように利用したのでしょうか。","frames":[{"title":"導入｜岡山城","text":"岡山城は旭川をどのように利用したのでしょうか。 宇喜多直家が石山城を拠点とし、秀家の時代に近世城郭が完成していきました。川の流路と城の防御の関係は、築城が地域の地形を変える例です。","sites":["岡山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2304"]]},{"title":"城の歴史｜文化庁・指定資料","text":"宇喜多直家が石山城を奪取し、1573年に居城を移して大改修を開始した。秀家の時代の1597年に天守が完成。旭川の流路を変更して背面の防御に利用し、本丸の南西に二ノ丸・三ノ丸を配した。","sites":["岡山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2304"]]},{"title":"勢力図｜1590年","text":"1590年の全国の代表勢力を見てみましょう。岡山城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["岡山城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1590},{"title":"勢力図｜1600年","text":"1600年の全国の代表勢力を見てみましょう。岡山城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["岡山城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1600},{"title":"現地で確かめる","text":"旭川と本丸の関係、二ノ丸・三ノ丸の位置を確認します。天守の再建と当時の城の構成を分けて学びましょう。","sites":["岡山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2304"]]},{"title":"文化財としての保存","text":"岡山城跡は1987/05/30に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["岡山城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2304"]]},{"title":"復習","text":"岡山城は旭川をどのように利用したのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["岡山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2304"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2304"]],"years":[1590,1600]},"71":{"id":71,"num":71,"name":"福山城","area":"広島県","question":"福山城の伏見櫓が重要な理由は何でしょうか。","frames":[{"title":"導入｜福山城","text":"福山城の伏見櫓が重要な理由は何でしょうか。 1622年の築城は西国への備えとして行われました。伏見城から移築された伏見櫓は、城郭建築が別の城に移される歴史を考える手掛かりです。","sites":["福山城"],"sources":[["自治体・個別調査資料","https://fukuyamajo.jp/miru/"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"1622年に西国鎮衛の拠点として築かれた。天守北面の鉄板張りが特徴で、伏見城からの移築が史料で確認できる伏見櫓と、本丸の筋鉄御門が残る。天守は1966年に再建され、2022年に博物館が大規模改修された。","sites":["福山城"],"sources":[["自治体・個別調査資料","https://fukuyamajo.jp/miru/"]]},{"title":"年表｜1622年","text":"1622年、福山城築城。","sites":["福山城"],"sources":[["年表資料","https://fukuyamajo.jp/miru/"]]},{"title":"年表｜1966年","text":"1966年、天守再建。","sites":["福山城"],"sources":[["年表資料","https://fukuyamajo.jp/miru/"]]},{"title":"年表｜2022年","text":"2022年、博物館をリニューアル。","sites":["福山城"],"sources":[["年表資料","https://fukuyamajo.jp/miru/"]]},{"title":"現地で確かめる","text":"天守北面の鉄板張り、伏見櫓、筋鉄御門を比較します。再建天守と現存建物を区別して見学してください。","sites":["福山城"],"sources":[["自治体・個別調査資料","https://fukuyamajo.jp/miru/"]]},{"title":"遺構・見どころ","text":"北面の鉄板張り、伏見櫓、筋鉄御門。","sites":["福山城"],"sources":[["個別資料","https://fukuyamajo.jp/miru/"]]},{"title":"文化財としての保存","text":"福山城跡は1964/02/07に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["福山城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2337"]]},{"title":"復習","text":"福山城の伏見櫓が重要な理由は何でしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["福山城"],"sources":[["自治体・個別調査資料","https://fukuyamajo.jp/miru/"]]}],"refs":[["自治体・個別調査資料","https://fukuyamajo.jp/miru/"]],"years":[]},"72":{"id":72,"num":72,"name":"郡山城","area":"広島県","question":"毛利元就は郡山城を拠点にどう勢力を広げたのでしょうか。","frames":[{"title":"導入｜郡山城","text":"毛利元就は郡山城を拠点にどう勢力を広げたのでしょうか。 1523年に毛利元就が宗家を継ぎ、郡山城を拡張しました。尼子氏の攻勢を退けた後、中国地方での毛利氏の勢力拡大につながり、後には広島へ本拠が移りました。","sites":["郡山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2331"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1523年、毛利元就が宗家を継いで郡山城へ移り、城域を拡張した。1540年からの尼子氏の攻勢を退け、中国地方で勢力を拡大する拠点となった。毛利輝元の広島移転に伴い廃城となった。","sites":["郡山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2331"]]},{"title":"勢力図｜1540年","text":"1540年の全国の代表勢力を見てみましょう。郡山城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["郡山城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1540},{"title":"勢力図｜1589年","text":"1589年の全国の代表勢力を見てみましょう。郡山城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["郡山城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1589},{"title":"現地で確かめる","text":"山城の郭と尾根の関係を確認します。郡山城と広島城を比較すると地域領主から広域支配への変化が見えます。","sites":["郡山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2331"]]},{"title":"文化財としての保存","text":"毛利氏城跡 多治比猿掛城跡 郡山城跡は1940/08/30に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["郡山城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2331"]]},{"title":"復習","text":"毛利元就は郡山城を拠点にどう勢力を広げたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["郡山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2331"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2331"]],"years":[1540,1589]},"73":{"id":73,"num":73,"name":"広島城","area":"広島県","question":"広島城への移転は毛利氏の支配の変化とどう関係したのでしょうか。","frames":[{"title":"導入｜広島城","text":"広島城への移転は毛利氏の支配の変化とどう関係したのでしょうか。 毛利輝元が平地に新たな城を築いた後、関ヶ原による大名配置の変化で福島氏、浅野氏へと城主が交替しました。近世の城下町と政治の中心が形成されました。","sites":["広島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2332"]]},{"title":"城の歴史｜文化庁・指定資料","text":"毛利輝元が1589年から太田川河口の平地に築城した。関ヶ原の戦い後に福島正則が入り改修し、1619年に浅野長晟が入封した。浅野氏の居城として明治維新を迎えた。本丸を堀で囲む近世平城である。","sites":["広島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2332"]]},{"title":"勢力図｜1589年","text":"1589年の全国の代表勢力を見てみましょう。広島城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["広島城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1589},{"title":"勢力図｜1600年","text":"1600年の全国の代表勢力を見てみましょう。広島城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["広島城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1600},{"title":"現地で確かめる","text":"堀と本丸の配置を見ます。原爆で失われた旧天守と現在の再建天守は区別し、城の近現代史も学びます。","sites":["広島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2332"]]},{"title":"文化財としての保存","text":"広島城跡は1953/03/31に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["広島城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2332"]]},{"title":"復習","text":"広島城への移転は毛利氏の支配の変化とどう関係したのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["広島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2332"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2332"]],"years":[1589,1600]},"74":{"id":74,"num":74,"name":"岩国城","area":"山口県","question":"岩国城はなぜ築城から短い期間で取り壊されたのでしょうか。","frames":[{"title":"導入｜岩国城","text":"岩国城はなぜ築城から短い期間で取り壊されたのでしょうか。 吉川広家の山城は1608年に築かれましたが、1615年に幕府の大名統制と関係して取り壊されました。近世の城の存続は地域の判断だけで決まらなかった例です。","sites":["岩国城"],"sources":[["自治体・個別調査資料","https://kankou.iwakuni-city.net/iwakunijyo.html"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"吉川広家が1608年に築城した山城で、錦川を外堀として利用した。一国一城令により1615年に取り壊された。1962年に天守が再建され、現在は武具・甲冑や錦帯橋の模型などを公開している。","sites":["岩国城"],"sources":[["自治体・個別調査資料","https://kankou.iwakuni-city.net/iwakunijyo.html"]]},{"title":"年表｜1608年","text":"1608年、吉川広家が築城。","sites":["岩国城"],"sources":[["年表資料","https://kankou.iwakuni-city.net/iwakunijyo.html"]]},{"title":"年表｜1615年","text":"1615年、破却。","sites":["岩国城"],"sources":[["年表資料","https://kankou.iwakuni-city.net/iwakunijyo.html"]]},{"title":"年表｜1962年","text":"1962年、天守再建。","sites":["岩国城"],"sources":[["年表資料","https://kankou.iwakuni-city.net/iwakunijyo.html"]]},{"title":"勢力図｜1608年","text":"1608年の全国の代表勢力を見てみましょう。岩国城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["岩国城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1608},{"title":"勢力図｜1615年","text":"1615年の全国の代表勢力を見てみましょう。岩国城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["岩国城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1615},{"title":"現地で確かめる","text":"錦川と山城の位置関係を見ます。1962年の再建天守と元の城郭の歴史を分けて理解しましょう。","sites":["岩国城"],"sources":[["自治体・個別調査資料","https://kankou.iwakuni-city.net/iwakunijyo.html"]]},{"title":"復習","text":"岩国城はなぜ築城から短い期間で取り壊されたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["岩国城"],"sources":[["自治体・個別調査資料","https://kankou.iwakuni-city.net/iwakunijyo.html"]]}],"refs":[["自治体・個別調査資料","https://kankou.iwakuni-city.net/iwakunijyo.html"]],"years":[1608,1615]},"75":{"id":75,"num":75,"name":"萩城","area":"山口県","question":"萩城はなぜ山と海の近くに築かれたのでしょうか。","frames":[{"title":"導入｜萩城","text":"萩城はなぜ山と海の近くに築かれたのでしょうか。 関ヶ原後、毛利氏は周防・長門を領する新たな政治拠点を萩に築きました。広島から萩への移転は、領国の縮小と支配の再編を示します。","sites":["萩城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2425"]]},{"title":"城の歴史｜文化庁・指定資料","text":"周防・長門を領した毛利氏が1604年から1608年にかけて指月山に築城した近世城郭。指月山とその麓に広がる城域を利用し、萩藩の政治の中心となった。外堀周辺には土塁や馬場があったことも指定資料で確認できる。","sites":["萩城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2425"]]},{"title":"勢力図｜1600年","text":"1600年の全国の代表勢力を見てみましょう。萩城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["萩城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1600},{"title":"勢力図｜1608年","text":"1608年の全国の代表勢力を見てみましょう。萩城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["萩城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1608},{"title":"現地で確かめる","text":"指月山と山麓の城域、外堀の位置を確認します。城下町と藩政の中心を一緒に見て、長州藩の歴史につなげましょう。","sites":["萩城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2425"]]},{"title":"文化財としての保存","text":"萩城跡は1951/06/09に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["萩城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2425"]]},{"title":"復習","text":"萩城はなぜ山と海の近くに築かれたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["萩城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2425"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2425"]],"years":[1600,1608]},"76":{"id":76,"num":76,"name":"徳島城","area":"徳島県","question":"徳島城は蜂須賀氏の阿波支配とどう関係したのでしょうか。","frames":[{"title":"導入｜徳島城","text":"徳島城は蜂須賀氏の阿波支配とどう関係したのでしょうか。 蜂須賀家政が入封後に築城した城は、明治まで蜂須賀氏の藩政の中心でした。戦国末期の領国配置から近世の政治制度への変化を学べます。","sites":["徳島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003476"]]},{"title":"城の歴史｜文化庁・指定資料","text":"蜂須賀家政が阿波へ入った1585年に築城を開始し、翌年に完成させた。標高約61mの城山を中心に築かれた平山城であり、蜂須賀家の歴代藩主の居城として明治まで続いた。","sites":["徳島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003476"]]},{"title":"勢力図｜1585年","text":"1585年の全国の代表勢力を見てみましょう。徳島城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["徳島城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1585},{"title":"現地で確かめる","text":"城山の郭と平地の城域を見比べます。山と平地の組み合わせから城の防御と居住の機能を考えましょう。","sites":["徳島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003476"]]},{"title":"文化財としての保存","text":"徳島城跡は2006/01/26に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["徳島城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/00003476"]]},{"title":"復習","text":"徳島城は蜂須賀氏の阿波支配とどう関係したのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["徳島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003476"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00003476"]],"years":[1585]},"77":{"id":77,"num":77,"name":"高松城","area":"香川県","question":"高松城ではなぜ海水を引いた堀が重要なのでしょうか。","frames":[{"title":"導入｜高松城","text":"高松城ではなぜ海水を引いた堀が重要なのでしょうか。 生駒氏が築城した後、松平頼重が入封し高松藩の中心となりました。海辺の城は、陸上交通だけでなく瀬戸内海との関係から理解する必要があります。","sites":["高松城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2521"],["城別資料","https://www.city.takamatsu.kagawa.jp/smph/kurashi/kosodate/bunka/bunkazai/shiteibunkazai/kenzo/siro.html"]]},{"title":"城の歴史｜文化庁・指定資料","text":"讃岐に封じられた生駒親正が1588年に築城したとされる。1642年に松平頼重が入り、明治維新まで松平氏の居城となった。海に面する地形を防御に利用した城で、玉藻城とも呼ばれる。","sites":["高松城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2521"]]},{"title":"城の歴史｜城別資料","text":"生駒親正が1588年に築城。海水を引いた堀を持つ高松藩の海城。","sites":["高松城"],"sources":[["城別資料","https://www.city.takamatsu.kagawa.jp/smph/kurashi/kosodate/bunka/bunkazai/shiteibunkazai/kenzo/siro.html"]]},{"title":"勢力図｜1588年","text":"1588年の全国の代表勢力を見てみましょう。高松城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["高松城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1588},{"title":"現地で確かめる","text":"海に面した堀と水門、城の位置を観察します。近世の海岸線と現在の市街地が同じではない点にも注意しましょう。","sites":["高松城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2521"],["城別資料","https://www.city.takamatsu.kagawa.jp/smph/kurashi/kosodate/bunka/bunkazai/shiteibunkazai/kenzo/siro.html"]]},{"title":"文化財としての保存","text":"高松城跡は1955/03/02に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["高松城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2521"]]},{"title":"復習","text":"高松城ではなぜ海水を引いた堀が重要なのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["高松城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2521"],["城別資料","https://www.city.takamatsu.kagawa.jp/smph/kurashi/kosodate/bunka/bunkazai/shiteibunkazai/kenzo/siro.html"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2521"],["城別資料","https://www.city.takamatsu.kagawa.jp/smph/kurashi/kosodate/bunka/bunkazai/shiteibunkazai/kenzo/siro.html"]],"years":[1588]},"78":{"id":78,"num":78,"name":"丸亀城","area":"香川県","question":"丸亀城の天守が小さく見えても城の規模が大きいのはなぜでしょうか。","frames":[{"title":"導入｜丸亀城","text":"丸亀城の天守が小さく見えても城の規模が大きいのはなぜでしょうか。 生駒氏、山崎氏、京極氏へと続く城主の時代を通じて、近世の城郭が整えられました。高い石垣の積み重ねと現存天守は、城全体の構成を知る手掛かりです。","sites":["丸亀城"],"sources":[["既存の個別調査資料","https://www.love-marugame.jp/spot/295"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2520"]]},{"title":"城の歴史｜既存の個別調査資料","text":"高石垣が特徴の城。現存十二天守の一つで、天守と大手一の門は重要文化財。城内の西麓には市立資料館がある。","sites":["丸亀城"],"sources":[["既存の個別調査資料","https://www.love-marugame.jp/spot/295"]]},{"title":"城の歴史｜文化庁・指定資料","text":"生駒氏が1597年に築城し、支城として使ったが1615年に廃城となった。山崎家治の入封後、城の修築が進められた。その後京極氏が入封し、明治維新まで居城とした。海辺の丘陵を利用した城である。","sites":["丸亀城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2520"]]},{"title":"現地で確かめる","text":"天守と大手一の門の現存建築、段状の石垣を観察します。天守の高さだけでは城の規模は判断できません。","sites":["丸亀城"],"sources":[["既存の個別調査資料","https://www.love-marugame.jp/spot/295"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2520"]]},{"title":"文化財としての保存","text":"丸亀城跡は1953/03/31に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["丸亀城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2520"]]},{"title":"復習","text":"丸亀城の天守が小さく見えても城の規模が大きいのはなぜでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["丸亀城"],"sources":[["既存の個別調査資料","https://www.love-marugame.jp/spot/295"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2520"]]}],"refs":[["既存の個別調査資料","https://www.love-marugame.jp/spot/295"],["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2520"]],"years":[]},"79":{"id":79,"num":79,"name":"今治城","area":"愛媛県","question":"今治城は藤堂高虎の築城と海上交通をどう結びつけるのでしょうか。","frames":[{"title":"導入｜今治城","text":"今治城は藤堂高虎の築城と海上交通をどう結びつけるのでしょうか。 関ヶ原後、藤堂高虎は瀬戸内海に近い今治に新しい城を築きました。海水を引く堀と船入は、水辺の地形を城郭の機能に取り込んだことを示します。","sites":["今治城"],"sources":[["自治体・個別調査資料","https://www.city.imabari.ehime.jp/museum/imabarijo/about/"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"関ヶ原の戦い後に伊予半国を領した藤堂高虎が1602年から築城し、1608年頃に完成したと推定される。海水を導く堀と船入を備えた海城で、1635年から久松松平氏の居城となった。明治の建物撤去後も石垣・内堀が残り、1980年に模擬天守が建てられた。","sites":["今治城"],"sources":[["自治体・個別調査資料","https://www.city.imabari.ehime.jp/museum/imabarijo/about/"]]},{"title":"年表｜1602年","text":"1602年、藤堂高虎が築城開始。","sites":["今治城"],"sources":[["年表資料","https://www.city.imabari.ehime.jp/museum/imabarijo/about/"]]},{"title":"年表｜1608年頃","text":"1608年頃、建物を含め完成と推定。","sites":["今治城"],"sources":[["年表資料","https://www.city.imabari.ehime.jp/museum/imabarijo/about/"]]},{"title":"年表｜1635年","text":"1635年、久松松平氏が入城。","sites":["今治城"],"sources":[["年表資料","https://www.city.imabari.ehime.jp/museum/imabarijo/about/"]]},{"title":"年表｜1980年","text":"1980年、模擬天守建設。","sites":["今治城"],"sources":[["年表資料","https://www.city.imabari.ehime.jp/museum/imabarijo/about/"]]},{"title":"勢力図｜1600年","text":"1600年の全国の代表勢力を見てみましょう。今治城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["今治城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1600},{"title":"勢力図｜1608年","text":"1608年の全国の代表勢力を見てみましょう。今治城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["今治城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1608},{"title":"現地で確かめる","text":"内堀、主郭の石垣、鉄御門を見ます。1980年の模擬天守を歴史上の天守の姿が完全に復元されたものとは考えません。","sites":["今治城"],"sources":[["自治体・個別調査資料","https://www.city.imabari.ehime.jp/museum/imabarijo/about/"]]},{"title":"遺構・見どころ","text":"海水を引く堀、主郭部石垣、鉄御門。","sites":["今治城"],"sources":[["個別資料","https://www.city.imabari.ehime.jp/museum/imabarijo/about/"]]},{"title":"復習","text":"今治城は藤堂高虎の築城と海上交通をどう結びつけるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["今治城"],"sources":[["自治体・個別調査資料","https://www.city.imabari.ehime.jp/museum/imabarijo/about/"]]}],"refs":[["自治体・個別調査資料","https://www.city.imabari.ehime.jp/museum/imabarijo/about/"]],"years":[1600,1608]},"80":{"id":80,"num":80,"name":"湯築城","area":"愛媛県","question":"湯築城は近世の松山城とどこが違うのでしょうか。","frames":[{"title":"導入｜湯築城","text":"湯築城は近世の松山城とどこが違うのでしょうか。 中世の河野氏の本拠は、道後に近い丘陵と二重の堀を利用しました。戦国以前の伊予の領主の居住と防御を知る遺跡です。","sites":["湯築城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3339"]]},{"title":"城の歴史｜文化庁・指定資料","text":"伊予の豪族河野氏の城。道後温泉の入口付近の丘陵を中心に、土塁を伴う二重の堀を巡らせた。南北約350m・東西約295mの平山城で、中央丘陵部を利用した構造が特徴である。","sites":["湯築城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3339"]]},{"title":"現地で確かめる","text":"土塁と堀、発掘された居住施設の跡を見ます。後の松山城とは城主・成立時代・立地が異なることを確認しましょう。","sites":["湯築城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3339"]]},{"title":"文化財としての保存","text":"湯築城跡は2002/09/20に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["湯築城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/3339"]]},{"title":"復習","text":"湯築城は近世の松山城とどこが違うのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["湯築城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3339"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3339"]],"years":[]},"81":{"id":81,"num":81,"name":"松山城","area":"愛媛県","question":"松山城は一人の城主が完成させたのでしょうか。","frames":[{"title":"導入｜松山城","text":"松山城は一人の城主が完成させたのでしょうか。 加藤嘉明の築城から蒲生氏、久松松平氏へと城主が変わり、長い期間をかけて整備されました。火災と再建も、現存天守に至る歴史の一部です。","sites":["松山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2557"]]},{"title":"城の歴史｜文化庁・指定資料","text":"加藤嘉明が1602年に築城を開始し、蒲生氏を経て松平（久松）氏の時代に完成した。天守などが落雷による火災で失われた後も再建された。独立丘陵の山頂と麓の低地を組み合わせた平山城である。","sites":["松山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2557"]]},{"title":"勢力図｜1602年","text":"1602年の全国の代表勢力を見てみましょう。松山城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["松山城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1602},{"title":"現地で確かめる","text":"山頂と麓の城郭、現存天守を比較します。加藤嘉明の築城時代と現存建築の時代を区別して見学します。","sites":["松山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2557"]]},{"title":"文化財としての保存","text":"松山城跡は1952/03/29に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["松山城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2557"]]},{"title":"復習","text":"松山城は一人の城主が完成させたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["松山城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2557"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2557"]],"years":[1602]},"82":{"id":82,"num":82,"name":"大洲城","area":"愛媛県","question":"大洲城の木造復元ではなぜ古写真と模型が重要だったのでしょうか。","frames":[{"title":"導入｜大洲城","text":"大洲城の木造復元ではなぜ古写真と模型が重要だったのでしょうか。 中世の城を起源とする伝承から近世の改修、加藤氏の藩政を経て、天守は1888年に取り壊されました。古写真や木組み模型が2004年の木造復元の根拠になりました。","sites":["大洲城"],"sources":[["自治体・個別調査資料","https://www.city.ozu.ehime.jp/site/kanko/1223.html"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"1331年に宇都宮豊房が築いた城を起源とすると伝わる。近世初頭に藤堂高虎らが城を改修し、加藤氏の藩政拠点となった。1888年に天守が取り壊された後、古写真や江戸期の木組み模型を根拠に2004年に木造天守が復元された。","sites":["大洲城"],"sources":[["自治体・個別調査資料","https://www.city.ozu.ehime.jp/site/kanko/1223.html"]]},{"title":"年表｜1331年","text":"1331年、築城伝承。","sites":["大洲城"],"sources":[["年表資料","https://www.city.ozu.ehime.jp/site/kanko/1223.html"]]},{"title":"年表｜1888年","text":"1888年、旧天守解体。","sites":["大洲城"],"sources":[["年表資料","https://www.city.ozu.ehime.jp/site/kanko/1223.html"]]},{"title":"年表｜2004年","text":"2004年、木造復元天守完成。","sites":["大洲城"],"sources":[["年表資料","https://www.city.ozu.ehime.jp/site/kanko/1223.html"]]},{"title":"現地で確かめる","text":"復元天守と現存する櫓、肱川の位置を見ます。復元を支える資料の種類にも注目しましょう。","sites":["大洲城"],"sources":[["自治体・個別調査資料","https://www.city.ozu.ehime.jp/site/kanko/1223.html"]]},{"title":"遺構・見どころ","text":"木造天守と現存櫓、肱川に面した城郭。","sites":["大洲城"],"sources":[["個別資料","https://www.city.ozu.ehime.jp/site/kanko/1223.html"]]},{"title":"復習","text":"大洲城の木造復元ではなぜ古写真と模型が重要だったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["大洲城"],"sources":[["自治体・個別調査資料","https://www.city.ozu.ehime.jp/site/kanko/1223.html"]]}],"refs":[["自治体・個別調査資料","https://www.city.ozu.ehime.jp/site/kanko/1223.html"]],"years":[]},"83":{"id":83,"num":83,"name":"宇和島城","area":"愛媛県","question":"宇和島城は藤堂高虎の時代と伊達氏の時代でどう変わったのでしょうか。","frames":[{"title":"導入｜宇和島城","text":"宇和島城は藤堂高虎の時代と伊達氏の時代でどう変わったのでしょうか。 藤堂高虎による整備後、伊達秀宗の領地となりました。二代宗利による改修で天守が完成したことから、現存建築と最初の築城時期は異なります。","sites":["宇和島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2542"]]},{"title":"城の歴史｜文化庁・指定資料","text":"藤堂高虎が1596年から城郭の整備を進めた。1614年に伊達秀宗の所領となり、二代宗利が1662年から改修し1665年に天守を完成させた。宇和島湾に面する丘陵を利用した平山城である。","sites":["宇和島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2542"]]},{"title":"勢力図｜1596年","text":"1596年の全国の代表勢力を見てみましょう。宇和島城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["宇和島城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1596},{"title":"勢力図｜1614年","text":"1614年の全国の代表勢力を見てみましょう。宇和島城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["宇和島城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1614},{"title":"現地で確かめる","text":"丘陵と宇和島湾の位置関係を確認します。天守が伝える伊達氏の時代と、高虎の整備の段階を分けて学びます。","sites":["宇和島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2542"]]},{"title":"文化財としての保存","text":"宇和島城は1937/12/21に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["宇和島城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2542"]]},{"title":"復習","text":"宇和島城は藤堂高虎の時代と伊達氏の時代でどう変わったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["宇和島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2542"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2542"]],"years":[1596,1614]},"84":{"id":84,"num":84,"name":"高知城","area":"高知県","question":"高知城ではなぜ本丸御殿の存在が重要なのでしょうか。","frames":[{"title":"導入｜高知城","text":"高知城ではなぜ本丸御殿の存在が重要なのでしょうか。 山内一豊が土佐入封後に築城を進め、藩政の中心を形成しました。火災後に再建された天守と本丸御殿は、近世の防御と政治・居住の機能を同時に伝えます。","sites":["高知城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2588"]]},{"title":"城の歴史｜文化庁・指定資料","text":"山内一豊が土佐入封後の1601年に大高坂山で築城を開始し、1603年に入城した。鏡川と江ノ口川に挟まれた平地の独立丘陵を活用し、二代忠義の時代に整備が進んだ。","sites":["高知城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2588"]]},{"title":"勢力図｜1601年","text":"1601年の全国の代表勢力を見てみましょう。高知城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["高知城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1601},{"title":"現地で確かめる","text":"天守だけでなく御殿と門、堀の位置を確認します。現存建築から藩主の政務と城の構造を合わせて学びましょう。","sites":["高知城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2588"]]},{"title":"文化財としての保存","text":"高知城跡は1959/06/18に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["高知城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2588"]]},{"title":"復習","text":"高知城ではなぜ本丸御殿の存在が重要なのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["高知城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2588"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2588"]],"years":[1601]},"85":{"id":85,"num":85,"name":"福岡城","area":"福岡県","question":"福岡城は黒田氏の新しい領国支配とどう関係したのでしょうか。","frames":[{"title":"導入｜福岡城","text":"福岡城は黒田氏の新しい領国支配とどう関係したのでしょうか。 関ヶ原後、黒田氏は福岡藩の政治拠点を整えました。広い曲輪と堀、石垣の発掘から城の範囲が確認され、近世都市の形成を考える資料となっています。","sites":["福岡城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2650"]]},{"title":"城の歴史｜文化庁・指定資料","text":"江戸時代の福岡藩黒田氏の居城。本丸や二ノ郭などが史跡指定され、後の発掘調査で北側の堀や石垣が確認された。追加指定の記録は城郭の範囲が現在の公園の一部に限られないことを示している。","sites":["福岡城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2650"]]},{"title":"勢力図｜1600年","text":"1600年の全国の代表勢力を見てみましょう。福岡城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["福岡城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1600},{"title":"現地で確かめる","text":"本丸や二ノ郭、堀の位置を地図と現地で比べます。現在公園として見える範囲だけが城の全域ではありません。","sites":["福岡城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2650"]]},{"title":"文化財としての保存","text":"福岡城跡は1957/08/29に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["福岡城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2650"]]},{"title":"復習","text":"福岡城は黒田氏の新しい領国支配とどう関係したのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["福岡城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2650"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2650"]],"years":[1600]},"86":{"id":86,"num":86,"name":"大野城","area":"福岡県","question":"大野城はなぜ大宰府と一緒に学ぶ必要があるのでしょうか。","frames":[{"title":"導入｜大野城","text":"大野城はなぜ大宰府と一緒に学ぶ必要があるのでしょうか。 白村江の戦い後、古代朝廷は九州の防衛体制を整えました。大野城は大宰府や水城などと関係する古代山城で、戦国大名の居城とは性質が違います。","sites":["大野城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2622"]]},{"title":"城の歴史｜文化庁・指定資料","text":"太宰府の防備に関係する古代の朝鮮式山城。四王寺山の尾根に土塁が広がり、門跡、石垣、建物礎石が確認されている。水城・基肄城とともに古代の防衛体制を理解する重要な遺跡で、調査を受けて指定範囲が拡張された。","sites":["大野城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2622"]]},{"title":"現地で確かめる","text":"尾根上の土塁、門跡、石垣、建物礎石を確認します。個々の遺構と広域の防衛施設の位置関係を学びましょう。","sites":["大野城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2622"]]},{"title":"文化財としての保存","text":"大野城跡は1932/07/23に特別史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["大野城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2622"]]},{"title":"復習","text":"大野城はなぜ大宰府と一緒に学ぶ必要があるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["大野城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2622"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2622"]],"years":[]},"87":{"id":87,"num":87,"name":"名護屋城","area":"佐賀県","question":"名護屋城の周りにはなぜ多くの陣跡が残るのでしょうか。","frames":[{"title":"導入｜名護屋城","text":"名護屋城の周りにはなぜ多くの陣跡が残るのでしょうか。 豊臣秀吉の朝鮮出兵の本営として築かれた城には、諸大名が集まりました。戦争の歴史は日本側の動員だけでなく、朝鮮や明の人々・社会への影響も含めて考える必要があります。","sites":["名護屋城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2711"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1591年に豊臣秀吉の命で築城され、文禄・慶長の役の本営となった。海に突き出した半島の高所に本丸を設け、二の丸などの曲輪を連ねた。周辺には諸大名の多数の陣跡があり、城本体と陣跡群の範囲を区別する必要がある。","sites":["名護屋城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2711"]]},{"title":"勢力図｜1591年","text":"1591年の全国の代表勢力を見てみましょう。名護屋城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["名護屋城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1591},{"title":"現地で確かめる","text":"城本体と諸大名の陣跡は別々の遺跡です。地図を使って広域の構成を確認し、史料の立場の違いにも注意します。","sites":["名護屋城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2711"]]},{"title":"文化財としての保存","text":"名護屋城跡並陣跡は1926/11/04に特別史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["名護屋城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2711"]]},{"title":"復習","text":"名護屋城の周りにはなぜ多くの陣跡が残るのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["名護屋城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2711"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2711"]],"years":[1591]},"88":{"id":88,"num":88,"name":"吉野ヶ里","area":"佐賀県","question":"吉野ヶ里はなぜ城の一覧に含まれているのでしょうか。","frames":[{"title":"導入｜吉野ヶ里","text":"吉野ヶ里はなぜ城の一覧に含まれているのでしょうか。 弥生時代の環濠集落には、防御を考える手掛かりとなる壕や建物跡、墳墓が残ります。特定の武将の居城ではなく、集落の成長や社会構造を学ぶ遺跡です。","sites":["吉野ヶ里"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2732"]]},{"title":"城の歴史｜文化庁・指定資料","text":"弥生時代の大規模な環濠集落。調査によって集落・墳墓の時代ごとの変化が明らかになった。北内郭と南内郭は環濠で囲まれ、大型掘立柱建物などの跡が確認されている。近世の城とは異なり、弥生時代の社会形成と防御を考える上で重要な遺跡である。","sites":["吉野ヶ里"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2732"]]},{"title":"現地で確かめる","text":"北内郭と南内郭、環濠、墳墓を比較します。復元建物の形と、発掘で確認できた遺構の範囲を区別しましょう。","sites":["吉野ヶ里"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2732"]]},{"title":"文化財としての保存","text":"吉野ヶ里遺跡は1990/05/19に特別史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["吉野ヶ里"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2732"]]},{"title":"復習","text":"吉野ヶ里はなぜ城の一覧に含まれているのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["吉野ヶ里"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2732"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2732"]],"years":[]},"89":{"id":89,"num":89,"name":"佐賀城","area":"佐賀県","question":"佐賀城の本丸御殿はなぜ幕末の歴史と関係するのでしょうか。","frames":[{"title":"導入｜佐賀城","text":"佐賀城の本丸御殿はなぜ幕末の歴史と関係するのでしょうか。 龍造寺氏の城を基に鍋島氏が整備し、火災を経て鍋島直正が御殿を再建しました。幕末の藩政の拠点が復元された本丸御殿の歴史につながります。","sites":["佐賀城"],"sources":[["自治体・個別調査資料","https://saga-museum.jp/sagajou/about/history.html"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"龍造寺氏の村中城を拡張し、鍋島氏の総普請で1611年に完成した。1726年と1835年の火災で主要建物が焼失。鍋島直正が本丸御殿を再建し1838年に入った。鯱の門と続櫓が残り、2004年に復元本丸御殿を歴史館として公開した。","sites":["佐賀城"],"sources":[["自治体・個別調査資料","https://saga-museum.jp/sagajou/about/history.html"]]},{"title":"年表｜1608年","text":"1608年、総普請開始。","sites":["佐賀城"],"sources":[["年表資料","https://saga-museum.jp/sagajou/about/history.html"]]},{"title":"年表｜1611年","text":"1611年、総普請完了。","sites":["佐賀城"],"sources":[["年表資料","https://saga-museum.jp/sagajou/about/history.html"]]},{"title":"年表｜1726年","text":"1726年、火災。","sites":["佐賀城"],"sources":[["年表資料","https://saga-museum.jp/sagajou/about/history.html"]]},{"title":"年表｜1838年","text":"1838年、本丸御殿再建。","sites":["佐賀城"],"sources":[["年表資料","https://saga-museum.jp/sagajou/about/history.html"]]},{"title":"年表｜2004年","text":"2004年、歴史館開館。","sites":["佐賀城"],"sources":[["年表資料","https://saga-museum.jp/sagajou/about/history.html"]]},{"title":"勢力図｜1611年","text":"1611年の全国の代表勢力を見てみましょう。佐賀城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["佐賀城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1611},{"title":"現地で確かめる","text":"現存する鯱の門・続櫓と、復元本丸御殿を比較します。現存建物と史料に基づく復元の違いを確認しましょう。","sites":["佐賀城"],"sources":[["自治体・個別調査資料","https://saga-museum.jp/sagajou/about/history.html"]]},{"title":"遺構・見どころ","text":"鯱の門、続櫓、復元本丸御殿。","sites":["佐賀城"],"sources":[["個別資料","https://saga-museum.jp/sagajou/about/history.html"]]},{"title":"復習","text":"佐賀城の本丸御殿はなぜ幕末の歴史と関係するのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["佐賀城"],"sources":[["自治体・個別調査資料","https://saga-museum.jp/sagajou/about/history.html"]]}],"refs":[["自治体・個別調査資料","https://saga-museum.jp/sagajou/about/history.html"]],"years":[1611]},"90":{"id":90,"num":90,"name":"平戸城","area":"長崎県","question":"平戸城はなぜ江戸時代の途中で造り直されたのでしょうか。","frames":[{"title":"導入｜平戸城","text":"平戸城はなぜ江戸時代の途中で造り直されたのでしょうか。 旧城が1613年に焼失した後、1704年から新たな城の工事が始まりました。松浦氏の藩政と、海上交通に面する平戸の立地を考える城です。","sites":["平戸城"],"sources":[["自治体・個別調査資料","https://www.hirado-net.com/purpose/detail.php?c=26&id=34"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"平戸藩松浦氏の旧城は1613年に焼失。1704年に新城の工事が始まり、1718年に亀岡城が完成した。山鹿流の城郭として知られ、平戸瀬戸に突き出す地形を活用している。現在の天守は1962年の再建。","sites":["平戸城"],"sources":[["自治体・個別調査資料","https://www.hirado-net.com/purpose/detail.php?c=26&id=34"]]},{"title":"年表｜1613年","text":"1613年、旧城焼失","sites":["平戸城"],"sources":[["年表資料","https://www.hirado-net.com/purpose/detail.php?c=26&id=34"]]},{"title":"年表｜1704年","text":"1704年、新城着工","sites":["平戸城"],"sources":[["年表資料","https://www.hirado-net.com/purpose/detail.php?c=26&id=34"]]},{"title":"年表｜1718年","text":"1718年、亀岡城完成","sites":["平戸城"],"sources":[["年表資料","https://www.hirado-net.com/purpose/detail.php?c=26&id=34"]]},{"title":"年表｜1962年","text":"1962年、天守再建","sites":["平戸城"],"sources":[["年表資料","https://www.hirado-net.com/purpose/detail.php?c=26&id=34"]]},{"title":"現地で確かめる","text":"平戸瀬戸と城の位置を地図で確認します。旧城、亀岡城、1962年に再建された天守の各段階を区別してください。","sites":["平戸城"],"sources":[["自治体・個別調査資料","https://www.hirado-net.com/purpose/detail.php?c=26&id=34"]]},{"title":"復習","text":"平戸城はなぜ江戸時代の途中で造り直されたのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["平戸城"],"sources":[["自治体・個別調査資料","https://www.hirado-net.com/purpose/detail.php?c=26&id=34"]]}],"refs":[["自治体・個別調査資料","https://www.hirado-net.com/purpose/detail.php?c=26&id=34"]],"years":[]},"91":{"id":91,"num":91,"name":"島原城","area":"長崎県","question":"島原城はなぜ島原・天草一揆の歴史と関係するのでしょうか。","frames":[{"title":"導入｜島原城","text":"島原城はなぜ島原・天草一揆の歴史と関係するのでしょうか。 松倉重政による築城は近世島原藩の成立期の事業でした。一揆を考える際は、城の建設だけで単一の原因を説明せず、領民の生活や宗教への政策も含めて考えます。","sites":["島原城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004220"]]},{"title":"城の歴史｜文化庁・指定資料","text":"1618年に着工した近世城郭。簡素な平面構成に対して強固な防御施設を備える点に特色がある。","sites":["島原城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004220"]]},{"title":"現地で確かめる","text":"平面構成、堀、石垣を観察します。城の築城史と、一揆が起こった社会的背景を別々の資料で照合しましょう。","sites":["島原城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004220"]]},{"title":"文化財としての保存","text":"島原城跡は2025/03/10に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["島原城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/00004220"]]},{"title":"復習","text":"島原城はなぜ島原・天草一揆の歴史と関係するのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["島原城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004220"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004220"]],"years":[]},"92":{"id":92,"num":92,"name":"熊本城","area":"熊本県","question":"熊本城は加藤清正の時代からどう変化したのでしょうか。","frames":[{"title":"導入｜熊本城","text":"熊本城は加藤清正の時代からどう変化したのでしょうか。 加藤清正による大規模築城の後、細川氏が城を利用・改修しました。1877年の西南戦争で天守などが焼失し、城の近代史にも大きな転機がありました。","sites":["熊本城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2809"]]},{"title":"城の歴史｜文化庁・指定資料","text":"加藤清正が茶臼山を中心に1601年から1607年にかけて築いた城郭。後に細川氏が入封し、城を改修した。1877年の西南戦争に際して天守などが焼失した。宇土櫓などの建物、石垣、堀は近世城郭の特徴を伝える。指定資料の記述と地震後の現況は別途確認が必要である。","sites":["熊本城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2809"]]},{"title":"勢力図｜1601年","text":"1601年の全国の代表勢力を見てみましょう。熊本城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["熊本城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1601},{"title":"勢力図｜1607年","text":"1607年の全国の代表勢力を見てみましょう。熊本城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["熊本城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1607},{"title":"現地で確かめる","text":"宇土櫓、石垣、堀を確認します。歴史的な建築と再建建築、地震後の修復状況を区別して学びます。","sites":["熊本城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2809"]]},{"title":"文化財としての保存","text":"熊本城跡は1933/02/28に特別史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["熊本城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2809"]]},{"title":"復習","text":"熊本城は加藤清正の時代からどう変化したのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["熊本城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2809"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2809"]],"years":[1601,1607]},"93":{"id":93,"num":93,"name":"人吉城","area":"熊本県","question":"人吉城ではなぜ相良氏の長い歴史が重要なのでしょうか。","frames":[{"title":"導入｜人吉城","text":"人吉城ではなぜ相良氏の長い歴史が重要なのでしょうか。 相良氏は中世から近世まで人吉を治め続け、城が地域支配の拠点となりました。城主が大きく交替する他の近世城郭と比較すると、領国支配の継続という特色が見えます。","sites":["人吉城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2831"]]},{"title":"城の歴史｜文化庁・指定資料","text":"人吉荘に地頭として入った相良氏は、中世から近世まで長くこの地域を支配した。球磨川の南岸の丘陵を利用した城で、相良氏の居城として明治維新を迎えた。","sites":["人吉城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2831"]]},{"title":"現地で確かめる","text":"球磨川と丘陵、郭と石垣の位置関係を確認します。中世の城から近世の居城への整備を分けて考えましょう。","sites":["人吉城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2831"]]},{"title":"文化財としての保存","text":"人吉城跡は1961/09/02に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["人吉城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2831"]]},{"title":"復習","text":"人吉城ではなぜ相良氏の長い歴史が重要なのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["人吉城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2831"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2831"]],"years":[]},"94":{"id":94,"num":94,"name":"大分府内城","area":"大分県","question":"府内城で天守がなくなった後、何が残ったのでしょうか。","frames":[{"title":"導入｜大分府内城","text":"府内城で天守がなくなった後、何が残ったのでしょうか。 福原直高による築城開始から竹中重利による整備へと続き、1602年に完成した天守は1743年の火災で焼失しました。城は天守が失われても藩政の拠点として存在しました。","sites":["大分府内城"],"sources":[["自治体・個別調査資料","https://www.city.oita.oita.jp/o204/bunkasports/shitebunkazai/1352943146749.html"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"1597年に福原直高が築城を始め、竹中重利が近世城郭として整備した。1602年に完成した四層天守は1743年に焼失し、再建されなかった。現在は幕末の宗門櫓・人質櫓と復原された大手門、堀が残る。","sites":["大分府内城"],"sources":[["自治体・個別調査資料","https://www.city.oita.oita.jp/o204/bunkasports/shitebunkazai/1352943146749.html"]]},{"title":"年表｜1597年","text":"1597年、福原直高が築城開始","sites":["大分府内城"],"sources":[["年表資料","https://www.city.oita.oita.jp/o204/bunkasports/shitebunkazai/1352943146749.html"]]},{"title":"年表｜1602年","text":"1602年、天守完成","sites":["大分府内城"],"sources":[["年表資料","https://www.city.oita.oita.jp/o204/bunkasports/shitebunkazai/1352943146749.html"]]},{"title":"年表｜1743年","text":"1743年、天守焼失","sites":["大分府内城"],"sources":[["年表資料","https://www.city.oita.oita.jp/o204/bunkasports/shitebunkazai/1352943146749.html"]]},{"title":"年表｜1966年","text":"1966年、大手門復原","sites":["大分府内城"],"sources":[["年表資料","https://www.city.oita.oita.jp/o204/bunkasports/shitebunkazai/1352943146749.html"]]},{"title":"勢力図｜1597年","text":"1597年の全国の代表勢力を見てみましょう。大分府内城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["大分府内城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1597},{"title":"勢力図｜1602年","text":"1602年の全国の代表勢力を見てみましょう。大分府内城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["大分府内城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1602},{"title":"現地で確かめる","text":"宗門櫓、人質櫓、堀、復元大手門を見ます。建物の焼失・残存・復元を年表で区別してください。","sites":["大分府内城"],"sources":[["自治体・個別調査資料","https://www.city.oita.oita.jp/o204/bunkasports/shitebunkazai/1352943146749.html"]]},{"title":"復習","text":"府内城で天守がなくなった後、何が残ったのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["大分府内城"],"sources":[["自治体・個別調査資料","https://www.city.oita.oita.jp/o204/bunkasports/shitebunkazai/1352943146749.html"]]}],"refs":[["自治体・個別調査資料","https://www.city.oita.oita.jp/o204/bunkasports/shitebunkazai/1352943146749.html"]],"years":[1597,1602]},"95":{"id":95,"num":95,"name":"岡城","area":"大分県","question":"岡城の高石垣はなぜ地形と一緒に見る必要があるのでしょうか。","frames":[{"title":"導入｜岡城","text":"岡城の高石垣はなぜ地形と一緒に見る必要があるのでしょうか。 南北朝期から続く山城は、近世には中川氏の岡藩の拠点となりました。険しい尾根上の城は、近世の改修と自然地形の組み合わせを伝えます。","sites":["岡城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2873"]]},{"title":"城の歴史｜文化庁・指定資料","text":"南北朝期から続く山城で、近世には岡藩中川氏の居城となった。標高300m余の尾根状の丘陵に本丸などを築いた。","sites":["岡城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2873"]]},{"title":"現地で確かめる","text":"本丸の高い石垣と周辺の斜面を比較します。中世城郭の歴史と近世城郭の石垣を分けて理解しましょう。","sites":["岡城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2873"]]},{"title":"文化財としての保存","text":"岡城跡は1936/12/16に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["岡城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/2873"]]},{"title":"復習","text":"岡城の高石垣はなぜ地形と一緒に見る必要があるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["岡城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2873"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/2873"]],"years":[]},"96":{"id":96,"num":96,"name":"飫肥城","area":"宮崎県","question":"飫肥城は伊東氏の領国の変化をどう伝えるのでしょうか。","frames":[{"title":"導入｜飫肥城","text":"飫肥城は伊東氏の領国の変化をどう伝えるのでしょうか。 戦国期の日向では伊東氏と島津氏などの勢力が対立し、1588年から伊東祐兵の支配が始まりました。以後の飫肥藩の歴史は城下町の文化にもつながっています。","sites":["飫肥城"],"sources":[["自治体・個別調査資料","https://www.kankou-nichinan.jp/tourisms/300/"]]},{"title":"城の歴史｜自治体・個別調査資料","text":"1588年から伊東祐兵の支配下となり、明治初期まで伊東氏が飫肥藩を治めた。城下には武家屋敷などが残る。城内の歴史資料館では藩主家の武具・刀剣などから藩政期を学べる。","sites":["飫肥城"],"sources":[["自治体・個別調査資料","https://www.kankou-nichinan.jp/tourisms/300/"]]},{"title":"年表｜1588年","text":"1588年、伊東祐兵が飫肥を領有","sites":["飫肥城"],"sources":[["年表資料","https://www.kankou-nichinan.jp/tourisms/300/"]]},{"title":"年表｜1871年","text":"1871年、廃藩置県","sites":["飫肥城"],"sources":[["年表資料","https://www.kankou-nichinan.jp/tourisms/300/"]]},{"title":"勢力図｜1588年","text":"1588年の全国の代表勢力を見てみましょう。飫肥城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["飫肥城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1588},{"title":"現地で確かめる","text":"城内の遺構と武家屋敷、歴史資料館の展示を合わせて見ます。戦国期の争奪と近世藩政の生活を区別します。","sites":["飫肥城"],"sources":[["自治体・個別調査資料","https://www.kankou-nichinan.jp/tourisms/300/"]]},{"title":"復習","text":"飫肥城は伊東氏の領国の変化をどう伝えるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["飫肥城"],"sources":[["自治体・個別調査資料","https://www.kankou-nichinan.jp/tourisms/300/"]]}],"refs":[["自治体・個別調査資料","https://www.kankou-nichinan.jp/tourisms/300/"]],"years":[1588]},"97":{"id":97,"num":97,"name":"鹿児島城","area":"鹿児島県","question":"鹿児島城ではなぜ山麓の屋形と背後の山が重要なのでしょうか。","frames":[{"title":"導入｜鹿児島城","text":"鹿児島城ではなぜ山麓の屋形と背後の山が重要なのでしょうか。 島津氏の近世の居城は、城山と山麓の政治拠点を合わせて理解する必要があります。薩摩藩の政庁としての歴史と、明治期の西南戦争の歴史が重なります。","sites":["鹿児島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004178"]]},{"title":"城の歴史｜文化庁・指定資料","text":"中世の上山城跡を背景に、近世には島津氏の居城として山麓部が拡張された。明治期の西南戦争にも関係する城郭である。指定資料の範囲には複数の時代の遺構が含まれる。","sites":["鹿児島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004178"]]},{"title":"勢力図｜1603年","text":"1603年の全国の代表勢力を見てみましょう。鹿児島城がある地域と周辺の勢力を比較します。旧国単位の概略図であり、個別の城の所有や正確な領地の境界を示すものではありません。","sites":["鹿児島城"],"sources":[["地図の資料・利用条件","https://github.com/azutaku202/castle-map-300/blob/main/POWER-DATA-SOURCES.md"]],"year":1603},{"title":"現地で確かめる","text":"山麓の城域、堀や石垣、背後の地形を見比べます。中世の上山城と近世の居城を同一の時代のものとして扱いません。","sites":["鹿児島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004178"]]},{"title":"文化財としての保存","text":"鹿児島城跡は1931/06/03に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["鹿児島城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/00004178"]]},{"title":"復習","text":"鹿児島城ではなぜ山麓の屋形と背後の山が重要なのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["鹿児島城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004178"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/00004178"]],"years":[1603]},"98":{"id":98,"num":98,"name":"今帰仁城","area":"沖縄県","question":"今帰仁城は琉球統一以前の歴史をどう伝えるのでしょうか。","frames":[{"title":"導入｜今帰仁城","text":"今帰仁城は琉球統一以前の歴史をどう伝えるのでしょうか。 三山分立期の北山王の拠点だったグスクは、中山による統一へ至る過程を考える資料です。本州の戦国時代の城と同じ政治制度だったとは限りません。","sites":["今帰仁城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3017"]]},{"title":"城の歴史｜文化庁・指定資料","text":"三山分立期の北山王の居城。最高部の主郭を中心に曲輪を連ねる構造を持つ。指定後にも石垣や追加の曲輪の存在が確認され、指定範囲が拡張された。","sites":["今帰仁城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3017"]]},{"title":"現地で確かめる","text":"曲線を描く石垣と連なる郭の位置を確認します。発掘や指定範囲の拡張から城の規模についての理解が変わることを学びます。","sites":["今帰仁城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3017"]]},{"title":"文化財としての保存","text":"今帰仁城跡 附シイナ城跡は1972/05/15に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["今帰仁城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/3017"]]},{"title":"復習","text":"今帰仁城は琉球統一以前の歴史をどう伝えるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["今帰仁城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3017"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3017"]],"years":[]},"99":{"id":99,"num":99,"name":"中城城","area":"沖縄県","question":"中城城ではなぜ郭ごとに石積みの違いが見られるのでしょうか。","frames":[{"title":"導入｜中城城","text":"中城城ではなぜ郭ごとに石積みの違いが見られるのでしょうか。 護佐丸に関わるグスクは琉球王国の政治の歴史と結びついています。1458年の政変の経緯については、後世の記録と遺構から分かることを区別して考えます。","sites":["中城城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3023"]]},{"title":"城の歴史｜文化庁・指定資料","text":"中城湾を望む高台に曲輪が連なるグスク。裏門側から三ノ丸、二ノ丸、本丸へと高くなる構造で、石垣・石段・門が各曲輪を結ぶ。曲輪によって異なる石積み技法がみられる。","sites":["中城城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3023"]]},{"title":"現地で確かめる","text":"中城湾を望む高台、石垣や石段、各郭の位置を見ます。石積み技法の違いは整備の段階を考える手掛かりです。","sites":["中城城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3023"]]},{"title":"文化財としての保存","text":"中城城跡は1972/05/15に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["中城城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/3023"]]},{"title":"復習","text":"中城城ではなぜ郭ごとに石積みの違いが見られるのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["中城城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3023"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3023"]],"years":[]},"100":{"id":100,"num":100,"name":"首里城","area":"沖縄県","question":"首里城はなぜ琉球王国の政治と文化を象徴するのでしょうか。","frames":[{"title":"導入｜首里城","text":"首里城はなぜ琉球王国の政治と文化を象徴するのでしょうか。 三山統一後の王城は、外交・政治・儀礼の中心として整備されました。第二尚氏の時代の門や城壁などの整備は、王国の長い歴史の一部です。","sites":["首里城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3025"]]},{"title":"城の歴史｜文化庁・指定資料","text":"創建時期は確定していないが、三山統一後に琉球王国の王城となった。第二尚氏の尚真・尚清の時代には城壁や門が整えられた。歓会門や瑞泉門などを経て中心部へ至る城郭構造を持つ。","sites":["首里城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3025"]]},{"title":"現地で確かめる","text":"歓会門から瑞泉門などを経て中心部へ向かう構成を見ます。城跡という世界遺産の構成資産と、復元された建築を区別しましょう。","sites":["首里城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3025"]]},{"title":"文化財としての保存","text":"首里城跡は1972/05/15に史跡として指定されました。指定範囲と当時の城の範囲は一致するとは限りません。","sites":["首里城"],"sources":[["国指定文化財等データベース","https://kunishitei.bunka.go.jp/heritage/detail/401/3025"]]},{"title":"復習","text":"首里城はなぜ琉球王国の政治と文化を象徴するのでしょうか。 冒頭の問いに、城の成立・支配の変化・遺構の三つを使って自分の言葉で答えてみましょう。","sites":["首里城"],"sources":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3025"]]}],"refs":[["文化庁・指定資料","https://kunishitei.bunka.go.jp/heritage/detail/401/3025"]],"years":[]}};

 const VOICE_PROFILE="voicevox-zundamon-normal-v1",VOICE_CREDIT="VOICEVOX:ずんだもん",VOICE_PACK_ROOT="https://raw.githubusercontent.com/azutaku202/castle-map-300/castle-lecture-audio-v1/packs/",VOICE_CACHE="castle-lecture-voice-v1",VOICE_LIMIT=12*1024*1024;
 function voiceTexts(frames){return frames.filter(f=>f.text.trim()).flatMap(f=>captionChunks(f.text))}
 function voiceSignatureInput(texts){return JSON.stringify([VOICE_PROFILE,texts])}
 async function voiceHash(s){if(!window.crypto?.subtle)throw Error("音声照合を利用できません");const bytes=typeof s==="string"?new TextEncoder().encode(s):s;return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),v=>v.toString(16).padStart(2,"0")).join("")}
 async function voicePackAddress(key,texts){if(!/^(castle-\d{1,3}|course-[a-z_]+|person-[a-z0-9_-]+)$/.test(key||""))return null;const signature=await voiceHash(voiceSignatureInput(texts));return{key,signature,url:VOICE_PACK_ROOT+key+"-"+signature+".json"}}
 function voiceBytes(data){if(typeof data!=="string"||data.length>1000000||!data.length||!/^[A-Za-z0-9+/]+={0,2}$/.test(data))throw Error("音声の形式が不正");const s=atob(data);return Uint8Array.from(s,c=>c.charCodeAt(0))}
 async function verifyVoicePack(response,addr,texts){
  const length=Number(response.headers.get("content-length")||0);if(length>VOICE_LIMIT)throw Error("音声パック上限を超えています");
  const raw=await response.text();if(raw.length>VOICE_LIMIT)throw Error("音声パック上限を超えています");const p=JSON.parse(raw);
  if(p.schema!==1||p.profile!==VOICE_PROFILE||p.credit!==VOICE_CREDIT||p.key!==addr.key||p.signature!==addr.signature||!Array.isArray(p.clips)||p.clips.length!==texts.length)throw Error("教材と音声の版が一致しません");
  for(const c of p.clips){if(!Number.isFinite(c.durationMs)||c.durationMs<100||c.durationMs>120000||!(/^[a-f0-9]{64}$/.test(c.sha256)))throw Error("不正な音声情報");const data=voiceBytes(c.data);if(await voiceHash(data)!==c.sha256)throw Error("音声データの整合性エラー")}
  return p;
 }
 async function loadVoicePack(key,texts,{network=false,signal}={}){
  const addr=await voicePackAddress(key,texts);if(!addr)return null;
  let cache;try{cache=await caches.open(VOICE_CACHE)}catch{}
  if(cache){const saved=await cache.match(addr.url);if(saved)try{return await verifyVoicePack(saved,addr,texts)}catch{await cache.delete(addr.url)}}
  if(!network||navigator.onLine===false||signal?.aborted)return null;
  const ctrl=new AbortController(),abort=()=>ctrl.abort(),timer=setTimeout(abort,18000);signal?.addEventListener("abort",abort,{once:true});
  try{const res=await fetch(addr.url,{signal:ctrl.signal,credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer"});if(!res.ok)return null;const copy=res.clone(),p=await verifyVoicePack(res,addr,texts);if(cache&&!ctrl.signal.aborted)try{await cache.put(addr.url,copy);const prefix=VOICE_PACK_ROOT+key+"-";for(const request of await cache.keys())if(request.url.startsWith(prefix)&&request.url!==addr.url)await cache.delete(request)}catch{}return p}
  finally{clearTimeout(timer);signal?.removeEventListener("abort",abort)}
 }
 let narrationContext=null;
 function unlockNarration(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;if(!narrationContext||narrationContext.state==="closed")narrationContext=new AC();if(narrationContext.state!=="running")narrationContext.resume().catch(()=>{});return narrationContext}catch{return null}}
 function castle100(c){const item=CASTLE_100_LECTURES[Number(c?.num??c?.id)];return item&&String(item.id)===String(c.id)&&item.name===c.name&&(c.group===1||c.kind==="castle"||c.key?.startsWith("castle:"))?item:null}
 function castle100Frames(item,c=null){const id="castle-"+item.num;if(item.years.length)mapYears[id]=item.years;return item.frames.map(f=>({...f,siteRecord:c||{id:item.id,name:item.name,area:item.area},...(f.year?{map:{lesson:{id},year:f.year}}:{})}))}
 function castle100Shelf(){
  siteLectureSerial++;stopLecture();current=null;mode="course";body.replaceChildren(btn("‹ 学習室",course),el("h2","日本100名城の歴史講義"),el("p","100城すべての個別講義を収録。地図・写真・字幕・出典を使って、城の成り立ちから現存する遺構まで学びます。","hl-note"),el("p",VOICE_CREDIT+"｜通常の解説口調。音声ファイルが未配信・未保存の場合も字幕で学習できます。","hl-note"));
  const search=el("input");search.type="search";search.placeholder="城名・都道府県・番号";search.setAttribute("aria-label","100名城の教材検索");const listing=el("div",null,"hl-100-grid"),status=el("p","","hl-note");status.setAttribute("role","status");
  let job=null;const cancel=btn("音声保存を中止",()=>job?.abort());cancel.hidden=true;
  const saveAll=btn("100城のずんだもん音声を一括保存",async()=>{if(job)return;if(navigator.onLine===false){status.textContent="通信できる場所で保存してください。";return}const ctrl=new AbortController();job=ctrl;cancel.hidden=false;saveAll.disabled=true;let next=0,checked=0,ok=0,unavailable=0;const items=Object.values(CASTLE_100_LECTURES);
   const worker=async()=>{while(!ctrl.signal.aborted&&next<items.length){const x=items[next++];try{const p=await loadVoicePack("castle-"+x.num,voiceTexts(x.frames),{network:true,signal:ctrl.signal});if(p)ok++;else unavailable++}catch{unavailable++}checked++;if(status.isConnected)status.textContent="音声確認 "+checked+"/100 ｜ 利用可能 "+ok+" ｜ 未配信・取得失敗 "+unavailable;}};
   try{await Promise.all([worker(),worker(),worker()]);if(status.isConnected)status.textContent=(ctrl.signal.aborted?"中止":"終了")+"：音声利用可能 "+ok+" / 100城。未取得 "+unavailable+"城。"}finally{job=null;cancel.hidden=true;saveAll.disabled=false}
  });const stopIfGone=new MutationObserver(()=>{if(!listing.isConnected||!d.open){job?.abort();stopIfGone.disconnect()}});stopIfGone.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["open"]});
  body.append(saveAll,cancel,status,search,listing);
  const draw=()=>{const q=norm(search.value);listing.replaceChildren();for(const x of Object.values(CASTLE_100_LECTURES)){if(q&&!norm([x.num,x.name,x.area].join(" ")).includes(q))continue;const b=btn("",()=>openCastle100(x),"hl-100-card");b.append(el("small","No."+x.num+" ／ "+x.area),el("strong","▶ "+x.name),el("span",x.question),el("small",x.frames.length+"章・出典付き"));listing.append(b)}};search.oninput=draw;draw();body.scrollTop=0;
 }
 let castleWatched=new Set();try{castleWatched=new Set(JSON.parse(localStorage.getItem("castle-100-lecture-read-v1")||"[]"))}catch{}
 async function openCastle100(item,source=null){
  if(!item)return;if(!d.open){const promise=open("course");const token=++siteLectureSerial;await promise;if(token!==siteLectureSerial||!d.open)return}
  siteLectureSerial++;stopLecture();mode="course";current=null;const c=source||(window.CASTLES||[]).find(c=>c.group===1&&String(c.id)===String(item.id))||{id:item.id,name:item.name,area:item.area,group:1,num:item.num};
  body.replaceChildren(btn("‹ 100名城の歴史講義",castle100Shelf),el("p","日本100名城 No."+item.num+" ／ "+item.area,"hl-note"),el("h2",item.name+"の歴史"));
  mountLecture(body,{title:item.name+"｜歴史講義",period:item.area,frames:castle100Frames(item,c),voiceKey:"castle-"+item.num,onComplete:()=>{castleWatched.add(item.num);try{localStorage.setItem("castle-100-lecture-read-v1",JSON.stringify([...castleWatched]))}catch{}}});
  const refs=el("details",null,"hl-section");refs.append(el("summary","参考資料・原典"));for(const [t,u] of item.refs)refs.append(link(t,u));body.append(refs);
  const extra=el("section",null,"hl-section");extra.append(el("h3","さらに学ぶ"),btn("この城の文章資料・年表",()=>openSiteRecord(c,"castle")));relatedButtons(extra,c);body.append(extra);
  const nav=el("div",null,"hl-study-bottom");if(item.num>1)nav.append(btn("前の城",()=>openCastle100(CASTLE_100_LECTURES[item.num-1])));if(item.num<100)nav.append(btn("次の城",()=>openCastle100(CASTLE_100_LECTURES[item.num+1])));body.append(nav);body.scrollTop=0;
 }

 let activeLecture=null,siteLectureSerial=0;
 function stopLecture(){if(activeLecture){const x=activeLecture;activeLecture=null;x.dispose()}}
 function lectureBgm(state){window.CASTLE_BGM?.lesson?.(state)}
 function mountLecture(root,config){
  stopLecture();const frames=config.frames.filter(f=>f.text.trim()),cues=[];
  for(const [fi,f] of frames.entries())for(const text of captionChunks(f.text))cues.push({fi,text,duration:Math.max(3600,Array.from(text).length*155+1050)});
  if(!cues.length)return;
  const p=el("section",null,"hl-player");p.setAttribute("aria-label",config.title+" 講義プレイヤー");p.tabIndex=0;
  const top=el("div",null,"hl-player-head");top.append(el("div","オフライン講義","hl-player-eyebrow"),el("h3",config.title));
  const stage=el("div",null,"hl-player-stage"),sceneTitle=el("h4","","hl-player-scene"),media=el("div",null,"hl-player-media"),subtitle=el("p","","hl-player-subtitle");subtitle.setAttribute("aria-live","off");stage.append(sceneTitle,media,subtitle);
  const transport=el("div",null,"hl-player-controls"),play=btn("▶ 再生",()=>playing?pause():start()),prev=btn("‹ 前の字幕",()=>seek(pos-1)),next=btn("次の字幕 ›",()=>seek(pos+1)),track=el("input");track.type="range";track.min="0";track.max=String(cues.length-1);track.step="1";track.value="0";track.setAttribute("aria-label","字幕の再生位置");
  const time=el("span","","hl-player-time"),speed=el("select");speed.setAttribute("aria-label","再生速度");for(const x of [.75,1,1.25,1.5,2])speed.append(opt(String(x),x+"倍"));speed.value="1";
  const voice=btn("ずんだもん音声：ON",()=>{spoken=!spoken;voice.textContent="ずんだもん音声："+(spoken?"ON":"OFF");voice.setAttribute("aria-pressed",String(spoken));if(spoken)unlockNarration();if(playing)runCue()}),captions=btn("字幕：ON",()=>{subtitle.hidden=!subtitle.hidden;captions.textContent="字幕："+(subtitle.hidden?"OFF":"ON");captions.setAttribute("aria-pressed",String(!subtitle.hidden))});
  const bgm=btn("教材BGM：ON",()=>{muted=!muted;bgm.textContent="教材BGM："+(muted?"OFF":"ON");bgm.setAttribute("aria-pressed",String(!muted));syncMusic()}),saveMusic=btn("BGMを保存・再生",()=>{pause();window.CASTLE_BGM?.prepareLesson?.()}),expand=btn("拡大",()=>{p.classList.toggle("hl-player-expanded");expand.textContent=p.classList.contains("hl-player-expanded")?"拡大を終了":"拡大"});
  for(const b of [voice,captions,bgm])b.setAttribute("aria-pressed","true");
  const saveVoice=btn("ずんだもん音声を保存",async()=>{pause();saveVoice.disabled=true;try{packPromise=null;const v=await getPack(true);if(p.isConnected)note.textContent=v?"音声を取得しました。再生ボタンから開始できます。":"この教材の音声は未配信・未取得です。字幕で再生できます。"}catch{if(p.isConnected)note.textContent="音声の保存・照合に失敗。字幕で再生できます。"}finally{if(p.isConnected)saveVoice.disabled=!config.voiceKey}});saveVoice.disabled=!config.voiceKey;const options=el("div",null,"hl-player-options");options.append(speed,voice,captions,bgm,saveMusic,saveVoice,expand);
  const chapters=el("details",null,"hl-player-chapters"),chapterBody=el("div",null,"hl-player-chapter-list");chapters.append(el("summary","章を選ぶ（"+frames.length+"章）"),chapterBody);
  const transcript=el("details",null,"hl-player-transcript");transcript.append(el("summary","字幕・解説の全文と出典"));
  let transcriptBuilt=false;transcript.addEventListener("toggle",()=>{if(!transcript.open||transcriptBuilt)return;transcriptBuilt=true;for(const f of frames){const s=el("section");s.append(el("h4",f.title),el("p",f.text));for(const [t,u] of f.sources||[])s.append(link(t,u));transcript.append(s)}});
  let cursor=0;for(const [i,f] of frames.entries()){while(cues[cursor]?.fi<i)cursor++;const cue=cursor,b=btn((i+1)+". "+f.title,()=>{seek(cue);chapters.open=false});b.dataset.frame=String(i);chapterBody.append(b)}
  const credit=el("p",VOICE_CREDIT+"（ノーマル）｜通常の解説文。", "hl-voice-credit");credit.append(document.createTextNode(" "),link("音源利用規約","https://www.zunko.jp/con_ongen_kiyaku.html"));const note=el("p","再生ボタンから開始。音声の未配信・未保存時は字幕で継続します。","hl-note");note.setAttribute("role","status");
  transport.append(play,prev,next,time,track);p.append(top,stage,transport,options,credit,note,chapters,transcript);root.append(p);
  let pos=0,shown=-1,playing=false,spoken=true,muted=false,timer=null,generation=0,utterance=null,done=false,disposed=false,mediaToken=0,packPromise=null,voicePack=null;
  const voiceAbort=new AbortController();
  async function getPack(network){if(!config.voiceKey)return null;if(voicePack)return voicePack;if(!packPromise)packPromise=loadVoicePack(config.voiceKey,cues.map(c=>c.text),{network,signal:voiceAbort.signal}).then(p=>{voicePack=p;return p}).catch(()=>null);return packPromise}
  const elapsed=[0];for(const c of cues)elapsed.push(elapsed[elapsed.length-1]+c.duration);
  const format=ms=>{const n=Math.floor(ms/1000);return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")};
  function syncMusic(){lectureBgm({active:!disposed&&p.isConnected&&d.open,muted,duck:playing&&!!utterance})}
  function haltCue(){generation++;clearTimeout(timer);timer=null;const own=utterance;utterance=null;if(own)try{own.onended=null;own.stop();own.disconnect()}catch{}}
  function showMedia(f){const token=++mediaToken;media.replaceChildren();if(f.map){mapLesson(media,f.map.lesson,f.map.year,true);return}
   const visual=el("div",null,"hl-player-visual");visual.append(el("span",f.sites?.length?f.sites.join("・"):config.period||"歴史資料","hl-player-visual-label"),el("strong",f.title));media.append(visual);
   if(f.siteRecord||f.sites?.length){const host=el("div",null,"hl-player-photo");media.append(host);const show=window.CASTLE_WIKI_LIVE?.lecturePhoto;if(show)Promise.resolve(show(host,f.sites||[],f.siteRecord||null,shown)).then(ok=>{if(token!==mediaToken||!host.isConnected)return;if(!ok){host.remove();return}visual.hidden=true}).catch(()=>{if(token===mediaToken)host.remove()})}
   if(f.sources?.length){const refs=el("details",null,"hl-player-scene-sources");refs.append(el("summary","この章の資料・出典"));for(const [t,u] of f.sources)refs.append(link(t,u));media.append(refs)}
  }
  function paint(){const c=cues[pos],f=frames[c.fi];sceneTitle.textContent=(c.fi+1)+"/"+frames.length+"　"+f.title;subtitle.textContent=c.text;if(shown!==c.fi){shown=c.fi;showMedia(f);for(const b of chapterBody.children){if(Number(b.dataset.frame)===shown)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")}}track.value=String(pos);track.setAttribute("aria-valuetext",f.title+"、字幕 "+(pos+1)+" / "+cues.length);time.textContent=format(elapsed[pos])+" / 約"+format(elapsed[cues.length])+"　"+(pos+1)+"/"+cues.length;prev.disabled=pos===0;next.disabled=pos===cues.length-1;play.textContent=playing?"Ⅱ 一時停止":done?"↻ もう一度":"▶ 再生"}
  function finish(){haltCue();playing=false;done=true;syncMusic();paint();note.textContent="講義を視聴しました。全文・出典・確認問題で復習できます。";config.onComplete?.()}
  function advance(){if(pos+1>=cues.length)return finish();pos++;paint();runCue()}

  async function runCue(){if(!playing||disposed||!p.isConnected||!d.open||document.hidden){pause();return}haltCue();const token=generation,c=cues[pos],rate=Number(speed.value)||1;const valid=()=>token===generation&&playing&&!disposed&&p.isConnected&&d.open&&!document.hidden;
   const end=()=>{if(!valid())return;haltCue();advance()};
   if(spoken&&config.voiceKey){
    try{note.textContent=voicePack?"音声を準備中…":"ずんだもん音声を照合中…";const pack=await getPack(true);if(!valid())return;const ctx=narrationContext;if(pack?.clips[pos]&&ctx?.state==="running"){
     const bytes=voiceBytes(pack.clips[pos].data),buffer=await ctx.decodeAudioData(bytes.buffer);if(!valid())return;
     const node=ctx.createBufferSource();node.buffer=buffer;node.playbackRate.value=rate;node.connect(ctx.destination);utterance=node;node.onended=end;node.start();syncMusic();note.textContent=VOICE_CREDIT+"｜音声解説中";timer=setTimeout(end,Math.max(4000,buffer.duration*1000/rate+1500));return
    }}catch{}
   }
   if(!valid())return;syncMusic();note.textContent=spoken?"ずんだもんの音声を再生できないため、字幕で継続します。":"字幕で再生中。";timer=setTimeout(end,c.duration/rate)
  }
  function pause(){haltCue();playing=false;syncMusic();paint()}
  function start(){if(disposed)return;window.CASTLE_GUIDE?.stopStorySpeech?.();if(done){pos=0;done=false}playing=true;paint();window.CASTLE_BGM?.unlockLesson?.();if(spoken){unlockNarration();if(!voicePack)packPromise=null}runCue()}
  function seek(n){haltCue();pos=Math.max(0,Math.min(cues.length-1,Number(n)||0));done=false;paint();if(playing)runCue();else syncMusic()}
  track.oninput=()=>seek(track.value);speed.onchange=()=>{if(playing)runCue()};
  const visibility=()=>{if(document.hidden)pause()};document.addEventListener("visibilitychange",visibility);
  p.addEventListener("keydown",e=>{if(e.key==="Escape"&&p.classList.contains("hl-player-expanded")){e.preventDefault();e.stopPropagation();p.classList.remove("hl-player-expanded");expand.textContent="拡大";return}if(e.target!==p&&["BUTTON","INPUT","SELECT","SUMMARY","A"].includes(e.target.tagName))return;if(e.key===" "){e.preventDefault();playing?pause():start()}else if(e.key==="ArrowLeft"){e.preventDefault();seek(pos-1)}else if(e.key==="ArrowRight"){e.preventDefault();seek(pos+1)}});
  const observer=new MutationObserver(()=>{if(!p.isConnected||!d.open){if(activeLecture?.node===p)stopLecture()}else if(playing&&document.querySelector('dialog[open]:not(#history-library-dialog):not(#detail):not(#premium-castle-detail):not(#museum-detail):not(#list):not(#mode-hub):not(#journal)'))pause()});observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["open"]});
  activeLecture={node:p,dispose(){disposed=true;voiceAbort.abort();haltCue();observer.disconnect();document.removeEventListener("visibilitychange",visibility);lectureBgm(null)}};paint();syncMusic();return p;
 }
 // Only authored site names, aliases, related castles and people are used to match lectures.
 function relatedStudy(c){
  const names=new Set(uniqueText([c.name,...(Array.isArray(c.aliases)?c.aliases:[]),...(Array.isArray(c.castles)?c.castles:[]),...(Array.isArray(c.related)?c.related:[])]).map(norm)),personRaw=uniqueText([...(Array.isArray(c.people)?c.people:[]),...(Array.isArray(c.owners)?c.owners:[c.owners])]);
  if(!c.kind||c.kind==="castle")try{const h=window.CASTLE_GUIDE?.history(c);if(h?.owners)personRaw.push(...(Array.isArray(h.owners)?h.owners:[h.owners]))}catch{}
  const personKeys=new Set(personRaw.flatMap(n=>window.CASTLE_PEOPLE?.split?.(n)||n.split(/[、・／/]/)).map(n=>norm(findHistoryPerson(n)?.name||n)));
  const people=HISTORY_PEOPLE.filter(p=>(p.sites||[]).some(n=>names.has(norm(n)))||[p.name,...(p.aliases||[])].some(n=>personKeys.has(norm(n)))),stories=HISTORY_STORIES.filter(s=>s.site&&names.has(norm(s.site))),out=[];
  for(const L of lessons){const reason=[];if((L.sites||[]).some(n=>names.has(norm(n))))reason.push("関連する史跡名");if(stories.some(s=>s.lesson===L.id))reason.push("関連する逸話");if(people.some(p=>p.lesson===L.id)||(L.people||[]).some(n=>personKeys.has(norm(findHistoryPerson(n)?.name||n))))reason.push("関連する人物");if(reason.length)out.push({L,reason:reason.join("・")})}return{lessons:out,people,stories};
 }
 function relatedButtons(root,c){
  const hits=relatedStudy(c);for(const {L,reason} of hits.lessons){const b=btn("",()=>openLecture(L.id),"hl-related-lecture");b.append(el("strong","▶ "+L.title),el("small",L.period+" ／ "+reason));root.append(b)}
  for(const p of hits.people)root.append(btn("▶ 人物伝："+p.name,()=>openPersonLecture(p.name),"hl-related-lecture"));
  for(const s of hits.stories)root.append(btn("逸話："+s.title,()=>openLecture(s.lesson),"hl-related-lecture"));
  if(!hits.lessons.length&&!hits.people.length&&!hits.stories.length)root.append(el("p","関連講座はまだ個別に結び付けられていません。地点の資料・出典を確認できます。","hl-note"));
 }
 function mountRelated(root,c,kind="castle"){
  if(!root||!c?.name||c.id==null)return;
  const wrap=el("section",null,"hl-site-related");wrap.append(el("h3","関連教材・歴史講義"),el("p","現地の歴史、関連人物、時代背景を動画形式で学ぶ。","hl-site-note"),btn("▶ "+c.name+"の資料から学ぶ",()=>openSiteLecture(c,kind),"hl-site-play"));
  const hits=relatedStudy(c),count=hits.lessons.length+hits.people.length+hits.stories.length;if(count){const fold=el("details");fold.append(el("summary","関連講座・人物・逸話（"+count+"件）"));relatedButtons(fold,c);wrap.append(fold)}wrap.append(btn("文章・年表・保存済み史料を見る",()=>openSiteRecord(c,kind),"hl-site-read"));root.append(wrap);
 }
 function recordFor(c,kind){const r=byKey.get(kind+":"+String(c.id));if(r&&norm(r.name)===norm(c.name))return r;const matches=rows.filter(x=>x.id===String(c.id)&&norm(x.name)===norm(c.name)&&(!c.area||norm(x.area)===norm(c.area)));return matches.length===1?matches[0]:null}
 async function openSiteRecord(c,kind){await open("library");if(!d.open)return;const r=recordFor(c,kind);if(r)await detail(r.key);else{q.value=c.name;renderList()}}
 async function openSiteLecture(c,kind){
  const authored=kind==="castle"?castle100(c):null;if(authored)return openCastle100(authored,c);
  const opening=open("course"),token=++siteLectureSerial;await opening;if(token!==siteLectureSerial||!d.open)return;stopLecture();
  body.replaceChildren(btn("‹ 学習室",course),el("h2",c.name),el("p",(c.area||"")+" ／ 地点の関連資料","hl-note"));const shell=el("div");body.append(shell);shell.append(el("p","保存済み個別資料を照合中…","hl-note"));const r=recordFor(c,kind)||c;
  const results=await Promise.allSettled([window.CASTLE_OFFLINE_RESEARCH?.get?.(c,kind!=="castle"),r.key?read(r.key):null]);if(token!==siteLectureSerial||!d.open||!shell.isConnected)return;shell.replaceChildren();
  const row=results[0].status==="fulfilled"?results[0].value:null,article=results[1].status==="fulfilled"?results[1].value:null,frames=[],seen=new Set();
  const arr=v=>Array.isArray(v)?v:[],refs=sourcePairs([...arr(r.sources),...arr(c.sources),c.official,c.source,r.historySource,r.timelineSource,c.positionSource]);
  const add=(title,value,sources=[],extra={})=>{if(typeof value!=="string"||!value.trim()||seen.has(value.trim())||/^(未調査|未確認|未収録)$/.test(value.trim())||/個別あらすじ未調査|個別の出来事・人物・年代はまだ確認/.test(value))return;seen.add(value.trim());frames.push(lectureScene(title,value,{siteRecord:c,sites:[c.name],sources,...extra}))};
  if(kind==="castle")try{const h=window.CASTLE_GUIDE?.history(c);for(const item of h?.items||[])add((item.confirmed?"個別歴史資料":"参考・出典確認が必要")+"｜"+item.title,item.body,item.source?[item.source]:[])}catch{}
  add(r.historySource?"個別歴史解説":"参考解説・出典未確認",r.history,r.historySource?[r.historySource]:[]);
  for(const t of arr(r.timeline))if(Array.isArray(t)&&t.length>=2)add("個別年表｜"+t[0],t[1],r.timelineSource?[r.timelineSource]:[]);
  if(c.verification!=="directory"){add("展示・収蔵・見どころ",r.exhibits||c.exhibits,refs);add("施設の関連説明",c.relation,refs);add("現地で見る遺構・展示",r.highlights||c.highlights,refs)}
  if(row?.reference){const ref=row.reference;for(const value of arr(ref.paragraphs))add("事前収集した原資料（編集確認前）",value,[[ref.credit||"原資料",ref.url],["利用条件",ref.policy]])}
  if(article){const wiki=WP[article.lang]+"/w/index.php?oldid="+article.revid;for(const s of article.sections)add("保存済み参考記事｜"+s.title,s.text,[["Wikipedia 参照版（参考情報）",wiki],["CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"]])}
  for(const s of relatedStudy(c).stories)add("関連する逸話｜"+s.title,s.body+"\n資料の性質："+s.evidence,s.refs.map(i=>STORY_SOURCES[i]).filter(Boolean),{sites:s.site?[s.site]:[c.name],siteRecord:null});
  if(frames.length)mountLecture(shell,{title:c.name+"｜個別資料講義",period:r.era||r.area,frames});else shell.append(el("p","この地点の個別講義に利用できる歴史本文が未収録です。台帳・所在地・出典を史実として水増しせず、関連講座と原資料を表示します。","hl-note"));
  shell.append(el("h3","関連講座・人物・逸話"));relatedButtons(shell,c);if(refs.length){const src=el("details",null,"hl-section");src.append(el("summary","地点の原資料・公式案内"));for(const [t,u] of refs)src.append(link(t,u));shell.append(src)}shell.append(btn("この地点の文章資料・年表",()=>openSiteRecord(c,kind)));body.scrollTop=0;
 }
 async function openLecture(id){if(!d.open)await open("course");if(d.open){mode="course";studyLesson(id)}}
 async function openPersonLecture(name){if(!d.open)await open("course");if(d.open){mode="course";studyPerson(name)}}

 function studyLesson(id){const i=lessons.findIndex(l=>l.id===id),L=lessons[i];if(!L)return course();siteLectureSerial++;stopLecture();study.last=id;saveStudy();body.replaceChildren();const top=el("div",null,"hl-study-top");top.append(btn("‹ 講座一覧",course),el("span",(i+1)+" / "+lessons.length+" 講座"));body.append(top);
  const head=el("section",null,"hl-study-title");head.append(el("p",COURSE_GROUPS[L.unit]+" ／ "+L.period,"hl-note"),el("h2",L.title));const progress=el("progress");progress.max=lessons.length;progress.value=i+1;progress.setAttribute("aria-label","講座の位置");head.append(progress);body.append(head);body.append(levelPicker(()=>studyLesson(id)));mountLecture(body,{title:L.title,period:L.period,frames:courseFrames(L),voiceKey:"course-"+L.id,onComplete:()=>markStudy(id)});jumpStudy(body);const textStart=body.children.length;const visual=el("section",null,"hl-visual");visual.id="hl-visual";visual.append(el("h3","写真・地図から学ぶ"),el("p","現在の遺構、復元建物、当時の絵図や写真は同じものではありません。キャプション・年代・出典を確認して比べよう。","hl-note"));body.append(visual);studyPhoto(visual,L);mapLesson(visual,L);
  const section=(name,t)=>{const b=el("section",null,"hl-study-reading");b.append(el("h3",name),el("p",t));if(name==="まず知る")b.id="hl-lesson-overview";body.append(b);};
  section("まず知る",L.overview);const pn=lessonPeople(L);if(pn.length){const pr=el("section",null,"hl-person-lesson-links");pr.append(el("h3","人物から学ぶ"));personLinks(pr,pn,()=>studyLesson(id));body.append(pr);}studyStories(body,id);section("なぜ変わった？",L.change);depthLesson(body,L);section("史跡・城を訪れるとき",L.visit);if(["imperial","war","postwar","today"].includes(id))positions(body);
  const terms=el("details",null,"hl-section hl-study-fold");terms.append(el("summary","用語を確認する"));const dl=el("dl");for(const [name,t] of L.terms)dl.append(el("dt",name),el("dd",t));terms.append(dl);body.append(terms);const reading=el("details",null,"hl-section hl-full-reading");reading.append(el("summary","文章教材・写真・地図を読む（全文）"));for(const n of Array.from(body.children).slice(textStart))reading.append(n);body.append(reading);
  const quiz=el("section",null,"hl-study-quiz");quiz.id="hl-quiz";quiz.append(el("h3","確認問題"),el("p",L.question));const feedback=el("p",study.correct.includes(id)?"正解済み。復習できます。":"","hl-study-feedback");feedback.setAttribute("role","status");const options=el("div",null,"hl-study-choices");
  L.choices.forEach((t,k)=>{const b=btn(t,()=>{for(const n of options.children){n.removeAttribute("aria-pressed");n.classList.remove("hl-quiz-correct","hl-quiz-retry");}b.setAttribute("aria-pressed","true");if(k===L.answer){b.classList.add("hl-quiz-correct");markStudy(id,true);feedback.textContent="正解。"+L.explain;}else{b.classList.add("hl-quiz-retry");feedback.textContent="もう一度考えてみよう。上の説明を読み返してみてください。";}});options.append(b);});quiz.append(options,feedback);body.append(quiz);
  const nav=el("div",null,"hl-study-bottom");if(i>0)nav.append(btn("前の講座",()=>studyLesson(lessons[i-1].id)));nav.append(btn(i===lessons.length-1?"読了・一覧に戻る":"読了・次の講座へ",()=>{markStudy(id);if(i+1<lessons.length)studyLesson(lessons[i+1].id);else course();},"hl-study-primary"));body.append(nav);
  const related=el("details",null,"hl-section hl-study-fold");related.append(el("summary","関連する城・史跡・人物を調べる"));const sites=el("div",null,"hl-actions");for(const name of L.sites)sites.append(btn(name,()=>studySearch(name)));related.append(sites);if(L.people.length){const people=el("div",null,"hl-actions");for(const name of L.people)people.append(btn(name,()=>studyPerson(name,()=>studyLesson(id))));related.append(el("p","関係人物","hl-note"),people);}
  if(window.CASTLE_GUIDE?.openAtlas)related.append(btn("歴史年表・勢力地図",()=>window.CASTLE_GUIDE.openAtlas()));body.append(related);
  const source=el("details",null,"hl-section hl-study-fold");source.append(el("summary","学習の参考資料（通信時）"),el("p","講座は基本事項の書き下ろし概説です。展示・史料の詳細や研究上の論点は原典を確認してください。","hl-note"));for(const n of L.sources){const [title,url]=COURSE_REFS[n],p=el("p");p.append(link(title,url));source.append(p);}body.append(source);body.scrollTop=0;
 }
 function course(){siteLectureSerial++;stopLecture();current=null;body.replaceChildren();const intro=el("section",null,"hl-study-home");intro.append(el("small","日本史の講座・人物・史料","hl-study-eyebrow"),el("h2","歴史を、物語として学ぶ。"),el("p","旧石器時代から現代まで。写真・地図・人物・逸話をたどって学びます。","hl-note"),studyHeading());const next=courseResume(study,lessons);if(next)intro.append(btn(study.read.length===lessons.length?"復習する： "+next.title:study.last||study.read.length?"続きから： "+next.title:"最初から学ぶ",()=>studyLesson(next.id),"hl-study-primary"));intro.append(el("p","全32講座を字幕付き講義で再生できます。文章教材・確認問題も通信不要。","hl-note"));body.append(intro,btn("▶ 日本100名城の歴史講義（100城）",castle100Shelf,"hl-100-entry"),levelPicker(course));const routes=el("section",null,"hl-learning-paths");const person=btn("",personShelf,"hl-person-entry");person.append(el("small","人物を入口にする"),el("strong","人物から学ぶ"),el("span",HISTORY_PEOPLE.length+"人の生涯・転機・ゆかりの城"));routes.append(person,storyShelf());body.append(routes);const mapEntry=btn("時代別勢力地図を開く",()=>window.CASTLE_GUIDE?.openAtlas?.(null,"power"),"hl-atlas-entry");body.append(mapEntry);positions(body);
  const list=el("section",null,"hl-study-list");list.append(el("h3","時代から選ぶ"),el("p","興味のある時代だけ読むこともできます。","hl-note"));for(const [u,title] of COURSE_GROUPS.entries()){const group=lessons.filter(l=>l.unit===u);if(!group.length)continue;const fold=el("details",null,"hl-section hl-study-fold");fold.append(el("summary",title+"　"+group.filter(l=>study.read.includes(l.id)).length+"/"+group.length));for(const L of group){const b=btn("",()=>studyLesson(L.id),"hl-study-row");b.append(el("span",L.period),el("strong","▶ "+L.title),el("small",study.read.includes(L.id)?(study.correct.includes(L.id)?"読了・正解":"読了"):"未読"));fold.append(b);}list.append(fold);}body.append(list);body.scrollTop=0;}

 function report(){return {schema:1,total:rows.length,records:rows.map(r=>({key:r.key,name:r.name,area:r.area,kind:r.kind,gaps:r.gaps,historySource:r.historySource,timelineSource:r.timelineSource,sources:r.sources,qid:r.qid,savedReference:saved.has(r.key)}))};}
 function audit(){body.replaceChildren(el("h3","実データから不足項目を集計"),el("p","個別解説・年表・出典・訪問情報等を区別します。台帳登録やWikipedia保存を公式確認済みとは数えません。","hl-note"));const metrics=el("div",null,"hl-metrics");for(const [k,t] of Object.entries(K)){const rs=rows.filter(r=>r.kind===k),a=el("div",null,"hl-section");a.append(el("strong",t+" "+rs.length+"件"),el("p","不足項目あり "+rs.filter(r=>r.gaps.length).length+"件"));metrics.append(a);}body.append(metrics);const map=new Map();for(const r of rows)for(const g of r.gaps)map.set(g,(map.get(g)||0)+1);const a=el("section",null,"hl-section");a.append(el("h3","不足項目別"));for(const [k,v] of [...map].sort((x,y)=>y[1]-x[1]))a.append(el("p",k+"："+v+"件"));body.append(a,btn("全件の不足情報リストをJSON出力",()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(report(),null,2)],{type:"application/json"}));const x=el("a");x.href=u;x.download="castle-history-audit.json";document.body.append(x);x.click();x.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}),btn("歴史情報が不足する地点を探す",()=>{q.value="";region.value="";kind.value="";quality.value="missing";switchTo("library");}));}
 function switchTo(k){siteLectureSerial++;stopLecture();mode=k;current=null;limit=60;for(const [a,b] of Object.entries(buttons))b.setAttribute("aria-pressed",String(a===k));if(k==="course")course();else if(k==="audit")audit();else renderList();body.scrollTop=0;}
 for(const n of [q,region,kind,quality])n.addEventListener(n===q?"input":"change",()=>{limit=60;let pos=null;try{pos=q.selectionStart}catch{}renderList();if(n===q){q.focus();try{if(pos!==null)q.setSelectionRange(pos,pos)}catch{}}});
 async function open(k="course"){initRows();if(!d.open){if(d.dataset.primaryScreen)d.show();else d.showModal();}switchTo(k);say(k==="course"?"オフラインで学べる日本史講座":"同梱資料 "+rows.length+"件。通信なしで閲覧可能。");const ok=await load();if(d.open){say(mode==="course"?"オフラインで学べる日本史講座":"同梱資料 "+rows.length+"件 ／ 保存記事 "+saved.size+"件"+(ok?"":"（追加保存領域を利用できません）"));if(!current&&["library","saved"].includes(mode))renderList();}}
 d.addEventListener("close",()=>{ctrl?.abort();stopLecture();siteLectureSerial++});window.addEventListener("online",refresh);window.addEventListener("offline",refresh);$("history-library-open")?.addEventListener("click",()=>open("course"));$("history-library-prep")?.addEventListener("click",()=>{if($("travel-prep-dialog")?.open)$("travel-prep-dialog").close();if($("options")?.open)$("options").close();open("library");});window.CASTLE_HISTORY_LIBRARY={open,openLecture,openSiteLecture,mountRelated,openCastle100:num=>openCastle100(CASTLE_100_LECTURES[num]),openPerson:async(name)=>{await open("course");studyPerson(name);},hasPerson:name=>!!findHistoryPerson(name),collect:()=>collect(window),gaps,syncPack,courseInfo:()=>({total:lessons.length,read:study.read.length,correct:study.correct.length,stories:HISTORY_STORIES.length,storyCoverage:STORY_BY_LESSON.size,personCount:HISTORY_PEOPLE.length,castleLectures:Object.keys(CASTLE_100_LECTURES).length}),openSite:async(id,kind="castle")=>{await open("library");const key=kind+":"+String(id);if(byKey.has(key))await detail(key);else say("この地点の個別資料は歴史資料一覧から検索してください。");}};
})(function collect(w){
 const out=[],seen=new Set(),s=v=>typeof v==="string"?v.trim():"",arr=v=>Array.isArray(v)?v.map(x=>typeof x==="string"?x:s(x?.name)).filter(Boolean):s(v)?[s(v)]:[],uniq=a=>[...new Set(a.filter(Boolean))],url=v=>typeof v==="string"&&/^https:\/\/[^/\s?#]+(?:[/?#]|$)/i.test(v)?v:"",real=v=>s(v)&&!/(個別あらすじ未調査|個別の出来事・人物・年代はまだ確認|^未調査$|^未確認$|^未収録$)/.test(v);
 function add(list,kind){for(const c of list||[]){if(!c?.name||c.id==null)continue;const id=String(c.id),key=kind+":"+id;if(seen.has(key))continue;seen.add(key);const g=w.CASTLE_GUIDE_ADDITIONS?.[id]||{},r=w.CASTLE_RESEARCH?.[id]||{},hist=[g,r,c].filter(x=>real(x.history)),h=hist.find(x=>url(x.historySource))||hist[0]||{},t=[g,r,c].find(x=>Array.isArray(x.timeline)&&x.timeline.some(y=>Array.isArray(y)&&s(y[0])&&s(y[1])))||{};
 const qid=[c.positionQid,c.qid,id].find(v=>typeof v==="string"&&/^Q[1-9]\d*$/.test(v))||"";
 const loc=Number.isFinite(c.lat)&&Number.isFinite(c.lon)&&Math.abs(c.lat)<=90&&Math.abs(c.lon)<=180;
 out.push({id,key,kind,name:s(c.name),area:s(c.area)||"地域不明",address:s(g.address)||s(r.address)||s(c.address)||s(c.place),era:s(c.era)||s(g.era),designation:s(c.designation)||s(c.kind)||s(c.siteCategory),history:s(h.history),historySource:url(h.historySource),timeline:(t.timeline||[]).filter(x=>Array.isArray(x)&&s(x[0])&&s(x[1])),timelineSource:url(t.timelineSource)||url(t.historySource),people:uniq([...arr(c.owners),...arr(g.owners),...arr(r.owners),...arr(c.people)]),related:uniq([...arr(c.castles),...arr(c.aliases)]),highlights:s(g.highlights)||s(r.highlights)||s(c.highlights),exhibits:s(c.exhibits),visit:s(g.visitStatus)||s(r.route)||s(g.route),hours:s(c.hours)||s(r.hours)||s(g.hours),closed:s(c.closed)||s(r.closed)||s(g.closed),fee:s(c.fee)||s(r.fee)||s(g.fee),qid,lat:loc?c.lat:null,lon:loc?c.lon:null,checked:s(g.checked)||s(r.checked)||s(c.checked),sources:uniq([h.historySource,t.timelineSource,c.official,c.source,c.positionSource,g.historySource,g.accessSource,r.historySource,r.accessSource,...arr(c.sources)].map(url))});}}
 add(w.CASTLES,"castle");add(w.CASTLE_PREMIUM_DATA,"castle");add(w.CASTLE_DIRECTORY_DATA,"castle");add(w.CASTLE_BATTLE_DIRECTORY,"battle");add(w.CASTLE_HISTORIC_SPOTS,"historic");add(w.CASTLE_MUSEUMS,"museum");return out;
},function gaps(r){const a=[];if(r.kind==="museum"){if(!r.exhibits||/個別展示・公開条件/.test(r.exhibits))a.push("展示内容");if(!r.hours)a.push("開館時間");if(!r.closed)a.push("休館日");if(!r.fee)a.push("料金");}else{if(!r.history)a.push("個別歴史解説");else if(!r.historySource)a.push("歴史の出典");if(!r.timeline.length)a.push("個別年表");else if(!r.timelineSource)a.push("年表の出典");if(r.kind==="castle"&&!r.people.length)a.push("城主・関係人物");if(r.kind==="castle"&&!r.highlights)a.push("見どころ");if(!r.visit)a.push("訪問案内");}if(!r.sources.length)a.push("出典");if(r.lat===null)a.push("代表座標");return a;},[
 {
  "id": "method",
  "unit": 0,
  "period": "入門",
  "title": "歴史とは何を学ぶこと？",
  "overview": "歴史は昔の出来事を暗記するだけでなく、なぜ社会が変わったかを考える学問です。年表は出来事の順序や関係を理解するための道具です。",
  "change": "手紙・日記・法令などと、発掘された遺物・遺構を照らし合わせます。同時代の記録でも書き手の立場に注意が必要です。後世の軍記物や伝説は当時の記録と区別しましょう。",
  "visit": "城跡で現存する石垣、復元建物、後世の記念碑を区別してみよう。",
  "sites": [
   "国立歴史民俗博物館",
   "江戸城"
  ],
  "people": [],
  "terms": [
   [
    "史料",
    "過去を研究する根拠となる資料。"
   ],
   [
    "遺構",
    "過去の建物や堀などの痕跡。"
   ]
  ],
  "question": "後世の軍記物だけで史実を確定できる？",
  "choices": [
   "できる",
   "他の史料や遺物との照合が必要",
   "有名な話なら正しい"
  ],
  "answer": 1,
  "explain": "成立時期・目的を確認し、複数の根拠を比較します。",
  "sources": [
   0
  ]
 },
 {
  "id": "paleolithic",
  "unit": 1,
  "period": "旧石器時代",
  "title": "人々が日本列島に暮らし始める",
  "overview": "日本列島には数万年前から人が暮らしていました。石を打ち欠いた道具などを使い、狩猟や採集で食料を得ていました。氷期の気候や海岸線は現在と異なります。",
  "change": "人々は資源の分布に合わせて移動しました。文字記録のない時代なので、石器の形、出土した地層、石材の産地から行動を考えます。",
  "visit": "石器や地層を観察し、現在の国境・県境を当時の生活にそのまま当てはめないようにしよう。",
  "sites": [
   "岩宿遺跡",
   "岩宿博物館"
  ],
  "people": [],
  "terms": [
   [
    "打製石器",
    "石を打ち欠いて作った道具。"
   ],
   [
    "地層",
    "土や堆積物が重なった層。"
   ]
  ],
  "question": "旧石器時代を主に知る資料は？",
  "choices": [
   "新聞",
   "江戸時代の地図",
   "石器や発掘資料"
  ],
  "answer": 2,
  "explain": "文字資料のない時代には考古資料が重要です。",
  "sources": [
   1
  ]
 },
 {
  "id": "jomon",
  "unit": 1,
  "period": "縄文時代",
  "title": "土器と集落の時代",
  "overview": "土器が使われ、狩猟・漁労・採集などを組み合わせた生活が営まれました。住居跡、貝塚、大きな集落も残っています。",
  "change": "土器は食物の調理や保存に役立ちました。資源を交換する地域間の交流もありました。生活の形は時期や場所で異なり、全国一様ではありません。",
  "visit": "復元された竪穴建物と、実際の柱穴・出土土器を見比べよう。",
  "sites": [
   "三内丸山遺跡",
   "大森貝塚"
  ],
  "people": [],
  "terms": [
   [
    "貝塚",
    "貝殻などが積もった生活の痕跡。"
   ],
   [
    "土偶",
    "土で作った人などの形の造形物。用途には諸説がある。"
   ]
  ],
  "question": "縄文時代の暮らしは全国一様だった？",
  "choices": [
   "いいえ、地域や時期で異なる",
   "すべて稲作中心",
   "すべて同じ集落"
  ],
  "answer": 0,
  "explain": "環境と利用できる資源によって暮らしも異なりました。",
  "sources": [
   1
  ]
 },
 {
  "id": "yayoi",
  "unit": 1,
  "period": "弥生時代",
  "title": "稲作が社会を変える",
  "overview": "水田稲作や金属器が各地に広まりました。収穫物の蓄え、用水管理、集落間の関係が変化し、地域の政治的なまとまりも発展しました。",
  "change": "土地や水を共同で使うための調整が必要になりました。環濠には区画や防御など複数の機能が考えられます。中国の史書に記された邪馬台国の所在地には議論があります。",
  "visit": "環濠と高床倉庫は、後世の城郭との共通点・相違点を考える材料になる。",
  "sites": [
   "吉野ヶ里",
   "登呂遺跡",
   "板付遺跡"
  ],
  "people": [
   "卑弥呼"
  ],
  "terms": [
   [
    "水田稲作",
    "水を張った田で稲を育てる農業。"
   ],
   [
    "環濠集落",
    "周囲を溝で囲んだ集落。"
   ]
  ],
  "question": "稲作の普及で重要になったのは？",
  "choices": [
   "天守の建設",
   "土地・水・収穫物の管理",
   "鉄道の建設"
  ],
  "answer": 1,
  "explain": "農耕は資源の管理と社会の関係に影響しました。",
  "sources": [
   1
  ]
 },
 {
  "id": "kofun",
  "unit": 1,
  "period": "古墳時代",
  "title": "古墳とヤマト政権",
  "overview": "各地で古墳が築かれました。大型の前方後円墳や埴輪・鏡などの出土資料は、地域の有力者やその関係を考える手掛かりです。",
  "change": "大規模な墳墓の建設には人員・資材を組織する力が必要でした。ヤマト政権は各地の有力者との関係を通じて勢力を拡大し、朝鮮半島との交流もありました。",
  "visit": "古墳の大きさだけで被葬者の個人名は特定できない。年代・出土資料を確認しよう。",
  "sites": [
   "百舌鳥古墳群",
   "古市古墳群",
   "埼玉古墳群"
  ],
  "people": [],
  "terms": [
   [
    "古墳",
    "有力者などのために築かれた墳墓。"
   ],
   [
    "埴輪",
    "古墳の周囲などに並べられた焼き物。"
   ]
  ],
  "question": "大型古墳から何が考えられる？",
  "choices": [
   "氏名が必ず分かる",
   "天守があった",
   "人・資材を動員する組織力"
  ],
  "answer": 2,
  "explain": "個人名の特定には別の根拠が必要です。",
  "sources": [
   1
  ]
 },
 {
  "id": "asuka",
  "unit": 1,
  "period": "飛鳥時代",
  "title": "国家の仕組みを整える",
  "overview": "仏教が伝わり寺院が造営されました。豪族間の対立のなかで国家制度を整える動きが進み、645年の乙巳の変以後に改革が展開しました。",
  "change": "唐や朝鮮半島諸国との外交を背景に、税・土地・役人の制度が見直されました。663年の白村江の戦いの敗戦後、九州などで防衛施設が整備されました。",
  "visit": "大野城や水城の築造目的を、戦国大名の城との違いから考えよう。",
  "sites": [
   "飛鳥",
   "大野城",
   "水城",
   "大宰府"
  ],
  "people": [
   "中大兄皇子",
   "中臣鎌足"
  ],
  "terms": [
   [
    "豪族",
    "地域で力を持った有力な一族。"
   ],
   [
    "白村江の戦い",
    "663年、倭・百済復興勢力が唐・新羅側に敗れた戦い。"
   ]
  ],
  "question": "大野城や水城が整備された背景は？",
  "choices": [
   "対外防衛",
   "参勤交代",
   "鉄道開通"
  ],
  "answer": 0,
  "explain": "白村江の戦い後の防衛強化が重要な背景です。",
  "sources": [
   1
  ]
 },
 {
  "id": "nara",
  "unit": 1,
  "period": "710～794年",
  "title": "奈良の都と律令国家",
  "overview": "710年に平城京へ都が移りました。律令に基づく行政制度が整備され、役所・戸籍・税などを通じて人や物を把握しました。",
  "change": "地方の役所や道路が中央と地方を結び、国分寺などが造営されました。税や労役の負担は生活に影響し、土地制度も変化しました。",
  "visit": "多賀城などの城柵は軍事だけでなく行政にも関わった。天守のある近世城郭と混同しない。",
  "sites": [
   "平城宮跡",
   "多賀城",
   "大宰府",
   "国分寺"
  ],
  "people": [
   "聖武天皇"
  ],
  "terms": [
   [
    "律令",
    "刑罰や行政に関わる法体系。"
   ],
   [
    "国府",
    "地方の国を治める役所。"
   ]
  ],
  "question": "古代の城柵は軍事だけの施設？",
  "choices": [
   "はい",
   "いいえ、行政などの役割もあった",
   "観光施設だった"
  ],
  "answer": 1,
  "explain": "城柵には施設によって複数の機能がありました。",
  "sources": [
   1
  ]
 },
 {
  "id": "heian",
  "unit": 1,
  "period": "794～12世紀末",
  "title": "平安時代の貴族と武士",
  "overview": "794年に平安京へ都が移りました。藤原氏の摂関政治や院政が展開し、仮名文字による文学などの文化も発展しました。",
  "change": "荘園などの土地支配が複雑化し、地方の治安や領地をめぐる争いで武士の集団が成長しました。武士の台頭は一つの出来事で突然始まったものではありません。",
  "visit": "都の邸宅・寺社と、地方の武家館・城柵の跡を比較しよう。",
  "sites": [
   "平安京",
   "平泉",
   "志波城"
  ],
  "people": [
   "藤原道長",
   "紫式部",
   "平清盛"
  ],
  "terms": [
   [
    "荘園",
    "公的な土地制度と異なる形で支配された領地など。"
   ],
   [
    "院政",
    "退位した天皇が政治を行う仕組み。"
   ]
  ],
  "question": "武士の成長に関係したのは？",
  "choices": [
   "全国の城の廃止",
   "仮名文字だけ",
   "地方の土地支配と治安の変化"
  ],
  "answer": 2,
  "explain": "土地支配と武力・治安に関わる役割が重要でした。",
  "sources": [
   1,
   2
  ]
 },
 {
  "id": "kamakura",
  "unit": 2,
  "period": "12世紀末～1333年",
  "title": "鎌倉幕府と武士の政治",
  "overview": "源頼朝は東国を基盤に鎌倉の武家政権を形成しました。1185年以後の守護・地頭の設置や1192年の将軍就任など、成立は複数の段階を経ました。",
  "change": "御家人と幕府には奉仕と恩賞の関係があり、所領争いを裁く仕組みが整いました。朝廷や寺社などの権利も残りました。",
  "visit": "武家館の堀・土塁や鎌倉の地形から政治拠点の特徴を考えよう。",
  "sites": [
   "鎌倉",
   "足利氏館"
  ],
  "people": [
   "源頼朝",
   "北条政子",
   "北条泰時"
  ],
  "terms": [
   [
    "御家人",
    "鎌倉幕府と主従関係を結んだ武士。"
   ],
   [
    "守護・地頭",
    "軍事警察や土地管理などに関わる役職。"
   ]
  ],
  "question": "幕府成立で朝廷は消滅した？",
  "choices": [
   "いいえ",
   "はい",
   "全国が直ちに直轄領となった"
  ],
  "answer": 0,
  "explain": "複数の支配権が重なっていました。",
  "sources": [
   2
  ]
 },
 {
  "id": "mongol",
  "unit": 2,
  "period": "13世紀後半",
  "title": "元寇と鎌倉幕府の課題",
  "overview": "元などによる日本への侵攻が1274年と1281年に起こりました。九州北部を中心に防衛体制が整えられました。",
  "change": "防衛費や恩賞、所領問題が幕府の課題となりました。鎌倉幕府の滅亡は元寇だけでなく、政治対立や経済的な問題も関係します。",
  "visit": "元寇防塁の遺構から、当時の東アジアの情勢と防衛施設の関係を考えよう。",
  "sites": [
   "元寇防塁",
   "博多",
   "鷹島"
  ],
  "people": [
   "北条時宗"
  ],
  "terms": [
   [
    "元寇",
    "元などによる二度の日本への侵攻。"
   ],
   [
    "防塁",
    "侵入を防ぐため築いた防御施設。"
   ]
  ],
  "question": "幕府弱体化をどう説明する？",
  "choices": [
   "天守がなかったから",
   "複数の政治・経済的要因",
   "元寇だけが原因"
  ],
  "answer": 1,
  "explain": "歴史上の大きな変化には複数の要因があります。",
  "sources": [
   2
  ]
 },
 {
  "id": "nanbokucho",
  "unit": 2,
  "period": "1333～1392年",
  "title": "南北朝と武家政権の再編",
  "overview": "1333年に鎌倉幕府が滅亡し、後醍醐天皇による建武の新政が始まりました。足利尊氏が新たな武家政権を築き、南北二つの朝廷が並立しました。",
  "change": "各地の武士が所領や政治的立場をめぐって争い、守護の勢力も変わりました。1392年に南北朝は合一しました。",
  "visit": "山城、居館、吉野などの史跡をつなぎ、地域ごとの動きを見よう。",
  "sites": [
   "吉野",
   "千早城",
   "赤坂城",
   "足利氏館"
  ],
  "people": [
   "後醍醐天皇",
   "足利尊氏",
   "楠木正成"
  ],
  "terms": [
   [
    "建武の新政",
    "後醍醐天皇が進めた政治。"
   ],
   [
    "南北朝",
    "京都と吉野の朝廷が並立した時期。"
   ]
  ],
  "question": "南北朝時代の特徴は？",
  "choices": [
   "江戸幕府の成立",
   "朝廷が一つのまま",
   "二つの朝廷と武士の対立"
  ],
  "answer": 2,
  "explain": "朝廷の分裂と各地の武士の政治的選択が特徴です。",
  "sources": [
   2
  ]
 },
 {
  "id": "muromachi",
  "unit": 2,
  "period": "室町時代",
  "title": "守護大名と都市文化",
  "overview": "室町幕府は京都を中心に守護を通じて政治を行いました。明との勘合貿易が始まり、商業や都市文化も発展しました。",
  "change": "守護・守護代・地域の武士が勢力を伸ばし、村落では自治や共同の活動が発達しました。能や茶の湯なども政治・社会と関係します。",
  "visit": "守護の居館、町の遺跡、京都の文化財から戦い以外の中世社会も学ぼう。",
  "sites": [
   "花の御所",
   "一乗谷朝倉氏遺跡"
  ],
  "people": [
   "足利義満",
   "足利義政"
  ],
  "terms": [
   [
    "守護大名",
    "守護職を基盤に地域支配を強めた武士。"
   ],
   [
    "勘合貿易",
    "勘合という照合符を使った日明貿易。"
   ]
  ],
  "question": "室町時代を理解するには？",
  "choices": [
   "政治・商業・文化・地方社会を見る",
   "戦いだけ見る",
   "天守の数だけ調べる"
  ],
  "answer": 0,
  "explain": "さまざまな立場の人々が社会を形作りました。",
  "sources": [
   2
  ]
 },
 {
  "id": "onin",
  "unit": 3,
  "period": "1467～16世紀",
  "title": "応仁の乱から戦国へ",
  "overview": "1467年に応仁・文明の乱が始まりました。将軍家や有力大名の対立を背景に、京都を中心に戦乱が広がりました。",
  "change": "幕府は乱後も存続しましたが、地方の政治秩序は変わりました。戦国時代への移行の時期や経過は地域によって異なります。",
  "visit": "山城の曲輪や堀切・土塁に注目し、地域の勢力関係を考えよう。",
  "sites": [
   "金山城",
   "箕輪城",
   "小谷城"
  ],
  "people": [
   "細川勝元",
   "山名宗全"
  ],
  "terms": [
   [
    "国衆",
    "地域に領地と勢力を持つ武士など。"
   ],
   [
    "曲輪",
    "堀や土塁などで区画された城内の場所。"
   ]
  ],
  "question": "応仁の乱が終わると幕府は直ちに滅亡した？",
  "choices": [
   "はい",
   "いいえ",
   "江戸幕府が成立した"
  ],
  "answer": 1,
  "explain": "室町幕府は1573年まで存続しました。",
  "sources": [
   2
  ]
 },
 {
  "id": "sengoku",
  "unit": 3,
  "period": "15～16世紀",
  "title": "戦国大名と領国経営",
  "overview": "戦国大名は軍事だけでなく、領地の調査・法令・家臣の統制・市場や道路などを通じて地域を治めました。",
  "change": "城の強さは地形だけでなく水・交通・物資・家臣の協力にも左右されます。同盟や交渉も重要です。後世に描かれた武将像と実際の文書を区別します。",
  "visit": "山城の縄張り、山麓の館、街道や城下町を一体として見ると領国経営が分かる。",
  "sites": [
   "武田氏館",
   "春日山城",
   "小田原城",
   "一乗谷朝倉氏遺跡"
  ],
  "people": [
   "武田信玄",
   "上杉謙信",
   "北条氏康"
  ],
  "terms": [
   [
    "分国法",
    "大名が領国統治のために定めた法令。"
   ],
   [
    "検地",
    "土地の面積や収穫力などを調べること。"
   ]
  ],
  "question": "大名の強さは何に左右される？",
  "choices": [
   "城の高さだけ",
   "武将の伝説だけ",
   "軍事・財政・政治・交通など"
  ],
  "answer": 2,
  "explain": "領国経営や補給、交渉も欠かせません。",
  "sources": [
   2
  ]
 },
 {
  "id": "world_trade",
  "unit": 3,
  "period": "15～16世紀",
  "title": "世界との交流と鉄砲",
  "overview": "大航海時代には海上交易網が拡大し、日本にもヨーロッパの商人や宣教師が来ました。鉄砲伝来は一般に1543年とされますが、細部には検討すべき点もあります。",
  "change": "武器だけでなく交易品、人、知識、宗教も移動しました。日本国内で鉄砲の製造が行われ、港町や大名の外交が重要になりました。",
  "visit": "港町や交易資料から、海外との交流が政治と経済にどう影響したかを考えよう。",
  "sites": [
   "堺",
   "平戸城",
   "長崎",
   "種子島"
  ],
  "people": [
   "大友宗麟",
   "織田信長"
  ],
  "terms": [
   [
    "南蛮貿易",
    "主にポルトガル・スペイン方面との交易。"
   ],
   [
    "港町",
    "海上交通や交易によって発達する町。"
   ]
  ],
  "question": "海外交流で変わったのは武器だけ？",
  "choices": [
   "いいえ、経済・文化にも影響",
   "はい",
   "社会には無関係"
  ],
  "answer": 0,
  "explain": "人・物・知識の移動は社会全体に関わりました。",
  "sources": [
   2,
   3
  ]
 },
 {
  "id": "nobunaga",
  "unit": 3,
  "period": "1560～1582年",
  "title": "織田信長と統一への道",
  "overview": "織田信長は尾張を基盤に勢力を伸ばし、1568年に足利義昭を奉じて上洛しました。1573年に義昭を追放し、室町幕府の終焉につながりました。",
  "change": "大名や寺社などとの対立・交渉を通じて支配を広げ、安土城を築きました。1582年に本能寺の変で死去し、全国統一は完成しませんでした。",
  "visit": "清洲城・岐阜城・安土城を比較し、信長の政治拠点の変化を学ぼう。",
  "sites": [
   "清洲城",
   "岐阜城",
   "安土城",
   "本能寺"
  ],
  "people": [
   "織田信長",
   "足利義昭",
   "明智光秀"
  ],
  "terms": [
   [
    "上洛",
    "京都へ行くこと。"
   ],
   [
    "天守",
    "城郭の中心的な高層建築。"
   ]
  ],
  "question": "信長は生前に全国統一を完成させた？",
  "choices": [
   "はい",
   "いいえ",
   "江戸幕府を開いた"
  ],
  "answer": 1,
  "explain": "本能寺の変後、秀吉が統一事業を進めました。",
  "sources": [
   2
  ]
 },
 {
  "id": "hideyoshi",
  "unit": 3,
  "period": "1582～1598年",
  "title": "豊臣秀吉と全国統一",
  "overview": "本能寺の変後、秀吉は勢力を伸ばし、1585年に関白となりました。1590年に小田原の北条氏を降し、全国規模の統一を進めました。",
  "change": "太閤検地や刀狩などで土地・身分制度を変えました。城下町の整備も進みました。1592・1597年の朝鮮侵略は現地に大きな被害を与え、豊臣政権にも影響しました。",
  "visit": "大坂城・伏見城・名護屋城から政治と軍事の関係を考え、現存建物の年代も確認しよう。",
  "sites": [
   "大阪城",
   "小田原城",
   "伏見城",
   "名護屋城"
  ],
  "people": [
   "豊臣秀吉",
   "北条氏直"
  ],
  "terms": [
   [
    "太閤検地",
    "秀吉政権が進めた土地調査。"
   ],
   [
    "刀狩",
    "農民などから武器を取り上げる政策。"
   ]
  ],
  "question": "秀吉の統一を示す出来事は？",
  "choices": [
   "大政奉還",
   "廃藩置県",
   "1590年の小田原征伐"
  ],
  "answer": 2,
  "explain": "北条氏降伏と奥羽の仕置などで統一が進みました。",
  "sources": [
   2,
   3
  ]
 },
 {
  "id": "ieyasu",
  "unit": 3,
  "period": "1600～1615年",
  "title": "関ヶ原から江戸幕府へ",
  "overview": "秀吉死後の政権内対立から1600年に関ヶ原の戦いが起こり、家康側が勝利しました。1603年に家康が征夷大将軍となり、1614～1615年の大坂の陣で豊臣氏が滅亡しました。",
  "change": "大名の領地配置を組み替え、法令により大名・朝廷との関係を整えました。幕府の制度は後の将軍の時代にも整備されました。",
  "visit": "関ヶ原・江戸城・二条城・大坂城をつないで政治の中心の移り変わりを見よう。",
  "sites": [
   "関ヶ原",
   "江戸城",
   "二条城",
   "大阪城"
  ],
  "people": [
   "徳川家康",
   "石田三成",
   "徳川秀忠",
   "豊臣秀頼"
  ],
  "terms": [
   [
    "幕府",
    "将軍を中心とした武家政権。"
   ],
   [
    "大名配置",
    "大名の領地の配置を決める仕組み。"
   ]
  ],
  "question": "江戸幕府の成立年は？",
  "choices": [
   "1603年",
   "1590年",
   "1868年"
  ],
  "answer": 0,
  "explain": "1603年の家康の将軍就任を成立年と扱います。",
  "sources": [
   3,
   5
  ]
 },
 {
  "id": "bakuhan",
  "unit": 4,
  "period": "17世紀",
  "title": "幕藩体制と城下町",
  "overview": "幕府は将軍を中心とし、大名は領内の行政・財政を担いました。武家諸法度や参勤交代などが整備され、城の新築・修築には制約が設けられました。",
  "change": "1615年のいわゆる一国一城令には例外や運用の差があります。参勤交代は大名統制と同時に街道・宿場・物流の発達にも関係しました。",
  "visit": "城と武家屋敷、商家、寺町、堀の位置関係から城下町を理解しよう。",
  "sites": [
   "江戸城",
   "姫路城",
   "彦根城",
   "金沢城"
  ],
  "people": [
   "徳川家光"
  ],
  "terms": [
   [
    "幕藩体制",
    "幕府と大名の領国支配を組み合わせた仕組み。"
   ],
   [
    "参勤交代",
    "大名が規則に従い江戸と領国を往復する制度。"
   ]
  ],
  "question": "一国一城令の運用は？",
  "choices": [
   "例外は一切ない",
   "例外や地域差があった",
   "全城が同年に壊された"
  ],
  "answer": 1,
  "explain": "法令と各地域での運用は区別する必要があります。",
  "sources": [
   3,
   5
  ]
 },
 {
  "id": "edo_exchange",
  "unit": 4,
  "period": "17～19世紀",
  "title": "江戸時代の海外交流",
  "overview": "幕府は海外渡航や布教などを制限し、外交・貿易を管理しました。長崎・対馬・琉球・松前などを通じた対外関係は続きました。",
  "change": "いわゆる鎖国は完全な孤立ではありません。琉球王国やアイヌの人々には独自の歴史があり、支配・交易上の制約もありました。",
  "visit": "出島・対馬・松前・首里の資料から交流の多様性を考えよう。",
  "sites": [
   "出島",
   "金石城",
   "松前城",
   "首里城"
  ],
  "people": [],
  "terms": [
   [
    "出島",
    "長崎でオランダ商館などが置かれた人工島。"
   ],
   [
    "琉球王国",
    "琉球諸島を中心に外交・交易を行った王国。"
   ]
  ],
  "question": "江戸期の海外交流は完全に断絶した？",
  "choices": [
   "はい",
   "外国船は一切来ない",
   "いいえ、管理された交流が続いた"
  ],
  "answer": 2,
  "explain": "交流には制約があっても対外関係は継続しました。",
  "sources": [
   3
  ]
 },
 {
  "id": "edo_life",
  "unit": 4,
  "period": "17～19世紀",
  "title": "町人・農民の生活と文化",
  "overview": "都市が発展し、街道・海運で物資が流通しました。村の農業・手工業、都市の商人や職人の仕事が社会を支えました。",
  "change": "貨幣経済や商品作物の発達は武士の財政や農村にも影響しました。出版、浮世絵、歌舞伎などの文化に加え、災害・飢饉・格差にも注目します。",
  "visit": "城下町の街路、蔵、用水、古地図を見て人々の暮らしを想像しよう。",
  "sites": [
   "川越城",
   "高松城",
   "佐原",
   "江戸東京博物館"
  ],
  "people": [],
  "terms": [
   [
    "城下町",
    "城を拠点として発達した町。"
   ],
   [
    "浮世絵",
    "江戸期に発展した風俗画などの絵画・版画。"
   ]
  ],
  "question": "江戸時代を知る資料は武士の文書だけ？",
  "choices": [
   "いいえ、生活道具や町の資料も重要",
   "はい",
   "天守の写真だけでよい"
  ],
  "answer": 0,
  "explain": "庶民の暮らしもさまざまな資料から考えられます。",
  "sources": [
   3,
   4
  ]
 },
 {
  "id": "edo_reform",
  "unit": 4,
  "period": "18～19世紀前半",
  "title": "改革と社会の課題",
  "overview": "幕府や諸藩は財政問題や社会変化に対応しようとしました。享保・寛政・天保の改革は時期も政策も異なります。",
  "change": "物価・飢饉・財政難などを背景に倹約や行政、農政が見直されました。改革の成果と負担は異なり、百姓一揆や打ちこわしの背景も考えます。",
  "visit": "藩校や代官所・陣屋などは、領内の教育や行政を知る手掛かりになる。",
  "sites": [
   "弘道館",
   "日新館",
   "陣屋"
  ],
  "people": [
   "徳川吉宗",
   "松平定信",
   "水野忠邦"
  ],
  "terms": [
   [
    "藩校",
    "諸藩が設けた教育機関。"
   ],
   [
    "百姓一揆",
    "村の人々が要求などのために行った集団行動。"
   ]
  ],
  "question": "改革を学ぶとき大切なことは？",
  "choices": [
   "すべて同じ政策と考える",
   "背景・目的・影響を区別する",
   "年号だけを見る"
  ],
  "answer": 1,
  "explain": "改革ごとに背景・手段・社会への影響が異なります。",
  "sources": [
   3,
   4
  ]
 },
 {
  "id": "bakumatsu",
  "unit": 4,
  "period": "1853～1867年",
  "title": "開国と幕末",
  "overview": "1853年にペリーが来航し、1854年の日米和親条約、1858年の日米修好通商条約などで対外関係が変わりました。",
  "change": "通商、物価変動、防備、朝廷・幕府・諸藩の関係が政治対立を激しくしました。1867年の大政奉還へ至りました。",
  "visit": "品川台場や五稜郭から、対外情勢と築城技術の変化を理解しよう。",
  "sites": [
   "品川台場",
   "五稜郭",
   "下田",
   "韮山反射炉"
  ],
  "people": [
   "徳川慶喜",
   "井伊直弼",
   "坂本龍馬"
  ],
  "terms": [
   [
    "開国",
    "外交・通商制度が大きく変化した過程。"
   ],
   [
    "大政奉還",
    "1867年、徳川慶喜が政権を朝廷に返上したこと。"
   ]
  ],
  "question": "幕末に台場が築かれた主な背景は？",
  "choices": [
   "参勤交代",
   "古墳建設",
   "外国船への沿岸防備"
  ],
  "answer": 2,
  "explain": "対外関係の変化に伴う防備強化が背景でした。",
  "sources": [
   3,
   4
  ]
 },
 {
  "id": "restoration",
  "unit": 5,
  "period": "1867～1877年",
  "title": "明治維新と新政府",
  "overview": "大政奉還・王政復古の後、新政府側と旧幕府側などの対立が戊辰戦争に発展しました。1868年に明治と改元され、戦争は1869年まで続きました。",
  "change": "1869年の版籍奉還、1871年の廃藩置県などで政治の仕組みを再編しました。身分・税制・軍制の変化に抵抗も起こり、1877年には西南戦争が起きました。",
  "visit": "会津若松城、五稜郭、熊本城から近代への転換を考えよう。",
  "sites": [
   "会津若松城",
   "五稜郭",
   "熊本城",
   "鹿児島城"
  ],
  "people": [
   "徳川慶喜",
   "西郷隆盛",
   "大久保利通"
  ],
  "terms": [
   [
    "廃藩置県",
    "1871年、藩を廃止し府県を置いた改革。"
   ],
   [
    "戊辰戦争",
    "新政府側と旧幕府側などによる内戦。"
   ]
  ],
  "question": "廃藩置県は何を変えた？",
  "choices": [
   "藩を廃止し地方行政を再編",
   "鎌倉幕府を設置",
   "参勤交代を開始"
  ],
  "answer": 0,
  "explain": "中央政府の下で地方行政を再編しました。",
  "sources": [
   4,
   6,
   8
  ]
 },
 {
  "id": "meiji_state",
  "unit": 5,
  "period": "1870年代～1890年",
  "title": "近代国家と憲法",
  "overview": "明治政府は地租改正・徴兵制・学制などを導入しました。自由民権運動を経て1889年に大日本帝国憲法が公布され、1890年に帝国議会が開かれました。",
  "change": "制度整備は新しい負担も生み、政治参加には制限がありました。北海道の開拓や1879年の琉球処分も、アイヌ・琉球の人々の歴史と権利に関わります。",
  "visit": "旧役所や学校、議会関係資料から制度が社会を変えた過程を学ぼう。",
  "sites": [
   "旧道庁",
   "開拓の村",
   "首里城",
   "国会議事堂"
  ],
  "people": [
   "伊藤博文",
   "板垣退助",
   "福沢諭吉"
  ],
  "terms": [
   [
    "自由民権運動",
    "国会開設や政治参加などを求めた運動。"
   ],
   [
    "地租改正",
    "地価を基準とする金納の地租への改革。"
   ]
  ],
  "question": "帝国議会が開かれた年は？",
  "choices": [
   "1868年",
   "1890年",
   "1947年"
  ],
  "answer": 1,
  "explain": "憲法公布の翌年に開かれました。",
  "sources": [
   4,
   6,
   8
  ]
 },
 {
  "id": "industry",
  "unit": 5,
  "period": "19世紀後半～20世紀初頭",
  "title": "産業革命と暮らし",
  "overview": "鉄道・郵便・工場・電信などが整備され、製糸・紡績などの工業の発展が都市と働き方を変えました。",
  "change": "経済発展は生活を便利にする一方、長時間労働・公害・貧困などの問題を生みました。城跡が学校・公園・官公庁・軍用地などへ転用された例もあります。",
  "visit": "富岡製糸場や鉄道施設、城下町の古写真から近代化による変化を見よう。",
  "sites": [
   "富岡製糸場",
   "旧新橋停車場",
   "東京駅",
   "江戸城"
  ],
  "people": [
   "渋沢栄一"
  ],
  "terms": [
   [
    "産業革命",
    "機械化や工場制を通じた生産と社会の変化。"
   ],
   [
    "近代化",
    "制度・産業・社会が変化する過程。"
   ]
  ],
  "question": "工業化は何をもたらした？",
  "choices": [
   "良いことだけ",
   "工場の消滅",
   "経済発展と社会問題"
  ],
  "answer": 2,
  "explain": "変化には利益と負担の両面があります。",
  "sources": [
   4,
   6,
   8
  ]
 },
 {
  "id": "imperial",
  "unit": 5,
  "period": "1894～1910年代",
  "title": "戦争と帝国の拡大",
  "overview": "日本は日清戦争（1894～95年）、日露戦争（1904～05年）を経て東アジアでの勢力を拡大しました。日清戦争後に台湾を領有し、1910年に韓国を併合しました。",
  "change": "列強の帝国主義的競争が背景にあり、植民地支配は現地の政治・生活・権利を大きく変え、抵抗も生みました。国内にも戦争の負担と政治的対立がありました。",
  "visit": "条約・公文書、新聞、支配された地域の記録を複数の立場から読み比べよう。",
  "sites": [
   "日清戦争",
   "日露戦争",
   "近代史資料館"
  ],
  "people": [
   "陸奥宗光",
   "小村寿太郎"
  ],
  "terms": [
   [
    "帝国主義",
    "他地域への支配や影響を拡大する動き。"
   ],
   [
    "植民地支配",
    "他地域の政治・社会を支配する体制。"
   ]
  ],
  "question": "帝国拡大を理解するには？",
  "choices": [
   "支配された人々の経験も考える",
   "戦勝記録だけを見る",
   "地図だけで判断"
  ],
  "answer": 0,
  "explain": "立場の異なる資料を照合して社会への影響を考えます。",
  "sources": [
   4,
   6,
   8
  ]
 },
 {
  "id": "taisho",
  "unit": 5,
  "period": "1910～1920年代",
  "title": "大正期の政治と社会",
  "overview": "第一次世界大戦が1914年に始まり、日本も参戦しました。産業が成長する一方、1918年に米騒動が起きました。政党政治や権利を求める運動が発展しました。",
  "change": "1925年の普通選挙法で一定年齢以上の男子に選挙権が広がる一方、治安維持法も成立しました。1923年の関東大震災も都市社会に大きな影響を与えました。",
  "visit": "新聞・選挙資料・震災前後の地図で政治と社会の変化を考えよう。",
  "sites": [
   "関東大震災",
   "復興記念館",
   "国会議事堂"
  ],
  "people": [
   "原敬",
   "平塚らいてう"
  ],
  "terms": [
   [
    "普通選挙法",
    "1925年、男子の衆議院議員選挙権の財産資格を撤廃した法改正。"
   ],
   [
    "治安維持法",
    "思想や運動の取締りに用いられた1925年成立の法律。"
   ]
  ],
  "question": "1925年に女性にも選挙権が認められた？",
  "choices": [
   "はい",
   "いいえ、当時は男子に限定",
   "選挙制度が廃止された"
  ],
  "answer": 1,
  "explain": "女性の国政選挙権は第二次世界大戦後に認められました。",
  "sources": [
   4,
   6,
   8
  ]
 },
 {
  "id": "war",
  "unit": 5,
  "period": "1930～1945年",
  "title": "戦争への道と市民生活",
  "overview": "世界恐慌後の経済問題や国際関係の悪化のなかで1931年に満州事変が起き、1937年から日中戦争が全面化しました。1941年には米英などとの戦争に入りました。",
  "change": "軍事・政治の統制が強まり、人々の生活・物資が動員されました。日本の侵略・占領下の人々や国内の市民が甚大な被害を受け、空襲・疎開・原爆投下なども生活を変えました。",
  "visit": "戦争遺跡、生活資料、被害者の証言を成立時期や立場に注意して学ぼう。",
  "sites": [
   "広島平和記念資料館",
   "長崎原爆資料館",
   "昭和館"
  ],
  "people": [],
  "terms": [
   [
    "総力戦",
    "経済・労働・生活など社会全体を動員する戦争。"
   ],
   [
    "疎開",
    "戦災などを避けるため人や物を移すこと。"
   ]
  ],
  "question": "戦争の歴史は戦闘だけで理解できる？",
  "choices": [
   "できる",
   "軍人の記録だけで十分",
   "市民生活や被害、占領地の経験も重要"
  ],
  "answer": 2,
  "explain": "政治・経済・暮らし・被害を含む複数の側面を学びます。",
  "sources": [
   4,
   6,
   7
  ]
 },
 {
  "id": "postwar",
  "unit": 5,
  "period": "1945～1950年代",
  "title": "敗戦から戦後日本へ",
  "overview": "1945年に日本はポツダム宣言を受諾し、連合国の占領下に入りました。1946年11月3日に日本国憲法が公布され、1947年5月3日に施行されました。",
  "change": "国民主権・基本的人権・平和主義を柱とする憲法や農地・教育・労働制度の改革が社会を変えました。1952年に講和条約が発効しましたが、沖縄などの扱いは異なりました。",
  "visit": "占領期の公文書や復興写真から制度と暮らしの変化を学ぼう。",
  "sites": [
   "国立公文書館",
   "昭和館",
   "憲政記念館"
  ],
  "people": [
   "吉田茂"
  ],
  "terms": [
   [
    "公布",
    "法律などを公に知らせること。"
   ],
   [
    "施行",
    "法律などが実際に効力を持つこと。"
   ]
  ],
  "question": "日本国憲法の施行日は？",
  "choices": [
   "1947年5月3日",
   "1946年11月3日",
   "1952年4月28日"
  ],
  "answer": 0,
  "explain": "公布は1946年11月3日、施行は翌年5月3日です。",
  "sources": [
   7,
   9
  ]
 },
 {
  "id": "growth",
  "unit": 5,
  "period": "1950～1970年代",
  "title": "高度経済成長と環境",
  "overview": "戦後の復興を経て産業・都市が成長し、家電や交通網が広がりました。1964年の東海道新幹線開業や東京オリンピックは変化を象徴します。",
  "change": "生活水準の向上と同時に、過疎化・住宅不足・公害などの課題も生まれました。1972年には沖縄が日本に復帰し、1973年の石油危機は成長のあり方を変える契機となりました。",
  "visit": "昔と今の街並みや交通施設を比較し、都市開発と文化財保護の関係を考えよう。",
  "sites": [
   "東京駅",
   "沖縄県",
   "昭和館"
  ],
  "people": [],
  "terms": [
   [
    "高度経済成長",
    "戦後の一定期間に経済規模が急速に拡大したこと。"
   ],
   [
    "公害",
    "事業活動などによる環境汚染・健康被害。"
   ]
  ],
  "question": "高度成長の評価で大切なのは？",
  "choices": [
   "経済指標だけ",
   "生活の改善と環境・社会問題の双方",
   "公害は無関係"
  ],
  "answer": 1,
  "explain": "経済と環境・社会の両方を見ます。",
  "sources": [
   4,
   7
  ]
 },
 {
  "id": "today",
  "unit": 5,
  "period": "1970年代後半～現代",
  "title": "現代につながる歴史",
  "overview": "産業構造・情報通信・国際関係・人口構成が変化しました。1980年代後半の資産価格上昇とその後の低迷、災害からの復興、少子高齢化などは現在につながります。",
  "change": "文化財保護は開発・観光・地域生活とも関わります。過去の保存や復元の判断も歴史の一部です。近年の出来事には評価が定まっていないものもあります。",
  "visit": "現存・復元・模擬建築を区別し、古写真や発掘資料で歴史の変化を確かめよう。",
  "sites": [
   "資料館",
   "城跡",
   "国立歴史民俗博物館"
  ],
  "people": [],
  "terms": [
   [
    "文化財保護",
    "価値のある物や場所を保存し活用すること。"
   ],
   [
    "復元",
    "史料や遺構などを根拠に過去の姿を再現すること。"
   ]
  ],
  "question": "現在の写真だけで築城時の姿が確定する？",
  "choices": [
   "できる",
   "天守があれば当時のまま",
   "できない。改修・復元を調べる"
  ],
  "answer": 2,
  "explain": "今の姿は長い時間の変化の結果です。",
  "sources": [
   0,
   4
  ]
 }
]);
