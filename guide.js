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
 hero.append(cards);root.append(hero);
 if(a.visitStatus){const warning=el('section',null,'guide-alert');warning.append(el('strong','見学・交通上の注意'),el('p',a.visitStatus));if(a.checked)warning.append(el('small','確認：'+a.checked));sourceList(warning,[['公式の注意案内',a.visitStatusSource]]);root.append(warning);}
 routeLinks(root,c);
 const info=el('dl',null,'guide-facts');field(info,'所在地',a.address||d.address||c.address||h.heritage?.address||c.area);field(info,'城の種類',a.kind||c.kind);field(info,'主な城主・勢力',h.owners||h.catalog?.founder,c);field(info,'築城・改修年代',h.catalog?.years||a.timeline?.[0]?.[0]);root.append(info);if(a.ownersEvidence){note(root,a.ownersEvidence);sourceList(root,[['城主・関係勢力の出典',a.ownersSource]]);}
 const body=a.highlights||h.items.find(x=>x.confirmed)?.body||h.items[0]?.body;
 if(body){const card=el('section',null,'guide-highlight');card.append(el('h3',a.highlights?'見学のポイント':'歴史概要'),el('p',body));const b=button('歴史・年表を見る',()=>select('hist'));b.className='guide-text-button';card.append(b);root.append(card);}
 sourceList(root,[['公式交通案内',a.accessSource||d.accessSource],['城の公式案内',d.official],['史跡資料',h.heritage?.url],['既存の城別資料',c.source],['参考位置・資料索引',c.positionSource||(/^Q\d+$/.test(String(c.id))?'https://www.wikidata.org/wiki/'+c.id+'?uselang=ja':null)]]);
 discoveryPanel(root,c);
}
function traffic(root,c){const d=data(c),a=A[c.id]||{},r=access(c);const main=el('div',null,'guide-rating guide-rating-'+r.grade);main.append(el('strong',r.label),el('p',r.detail));root.append(main);routeLinks(root,c);if(a.visitStatus){note(root,'見学・交通上の注意（確認日 '+(a.checked||'未確認')+'）：'+a.visitStatus);sourceList(root,[['注意情報の出典',a.visitStatusSource]]);}if(r.kind==='walk')note(root,'総合難易度は未判定です。暫定評価は最短ルート・運行本数・実際の安全性を保証しません。');const facts=el('dl',null,'guide-facts');field(facts,'主な行き方',r.route||'公式の公共交通案内は未収録');if(a.routeScope)field(facts,'確認できた経路の範囲',({recorded_route:'記録済みの公共交通・徒歩経路',trailhead_only:'登山口付近まで。登城区間は別',taxi_only:'タクシー案内のみ',car_only:'自動車案内のみ',entry_only:'進入口のみ',museum_origin:'資料館からの経路のみ',museum_only:'資料館まで。城跡への経路は未照合',booking_only:'予約制・催行条件あり',car_trailhead:'駐車場起点の登山経路のみ'})[a.routeScope]||a.routeScope);if(a.walkDistance)field(facts,'出典に掲載された距離',a.walkDistance.segment+'：'+a.walkDistance.text);if(a.walkQualitative)field(facts,'徒歩案内の原表記',a.walkQualitative);field(facts,'登城・地形',a.terrain||d.terrain||((c.kind==='山城'||c.kind==='平山城')?'城の種別上、坂・階段の可能性があります。実際の経路は要確認。':'個別の歩行条件は未確認'));if(d.stationCandidate){const s=d.stationCandidate;field(facts,'駅との地理的な距離',s.name+'（直線約'+Number(s.km).toFixed(1)+'km）'+(s.notSuggested||s.km>10?'／推奨経路ではない':'／旧座標に基づく参考値'));}else if(!r.source){link(root,'公式の交通案内を探す ↗',officialSearch(c,c.group===3?'official public transport directions':'公共交通 アクセス 公式'));}field(facts,'開城・見学時間',period(d,'hours')||a.hours);field(facts,'休城・定休日',period(d,'closed')||a.closed);field(facts,'料金',period(d,'fee')||a.fee);root.append(facts);const fold=el('details',null,'guide-source-fold');fold.append(el('summary','評価の基準'),el('p','徒歩のみの暫定指標：10分以内＝良好、20分以内＝普通、40分以内＝悪い、40分超＝かなり悪い。総合評価は往復時刻表・運行間隔・乗換・季節制限まで確認できた場合に限る。直線距離だけでは評価しない。'));root.append(fold);if(r.kind==='verified')note(root,'総合評価の根拠となる時刻表の確認月：'+a.ratingMonth+'。ダイヤ改正・運休・臨時便は出発前に再確認してください。');else if(a.ratingMonth)note(root,'過去に照合した時刻表：'+a.ratingMonth+'。現在月の確認がないため評価を保留しています。');if(r.kind!=='verified'){const f=el('details',null,'guide-source-fold');f.append(el('summary','最新の往復時刻表を確認する'),el('p','以下は確認先です。平日・土休日の往路と帰路、運行間隔・季節制限の照合前は総合評価を確定しません。'));for(const u of a.timetableCandidates||[])link(f,'交通事業者の確認先（照合未完了） ↗',u);link(f,'公式時刻表を検索 ↗',officialSearch(c,c.group===3?'official public transport timetable':'公共交通 時刻表 平日 土休日 公式'));root.append(f);}sourceList(root,[['公式交通案内',r.source],['追加交通案内',a.accessSource],['距離の出典',a.walkDistance?.source],['徒歩案内の出典',a.walkQualitativeSource],...(a.extraSources||[]).filter(u=>u!==a.historySource).map((u,i)=>['関連案内 '+(i+1),u]),['地形・見学上の注意',a.terrainSource||a.historySource||d.official],['国土数値情報・駅参考データ（2024年）',d.stationCandidate?stationSource:null],...([...(d.ratingSources||[]),...(a.ratingSources||[])].map((u,i)=>['交通事業者の時刻表 '+(i+1),u]))]);}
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
  head.append(el('h4',m.name));if(m.relation)head.append(el('p',m.relation,'guide-note'));card.append(head);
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
function hist(root,c){const h=history(c),a=h.addition;const f=el('dl',null,'guide-facts');field(f,'主な城主・関係勢力',h.owners||h.catalog?.founder,c);field(f,'築城・改修年代',h.catalog?.years||a.timeline?.[0]?.[0]);field(f,'史跡・文化財',h.heritage?[h.heritage.name,h.heritage.type,h.heritage.date?'指定 '+h.heritage.date:''].filter(Boolean).join(' ／ '):h.catalog?.status);root.append(f);if(a.ownersEvidence){note(root,a.ownersEvidence);sourceList(root,[['城主・関係勢力の出典',a.ownersSource]]);}if(a.timeline?.length){root.append(el('h3','歴史年表'));const tl=el('ol',null,'guide-timeline');for(const [date,body] of a.timeline){const li=el('li');li.append(el('strong',date),el('p',body));tl.append(li);}root.append(tl);sourceList(root,[['年表の出典',a.timelineSource||a.historySource]]);}if(!a.timeline?.length&&h.heritage?.date){root.append(el('h3','文化財指定の記録'));const f=el('dl',null,'guide-facts');field(f,'指定日',h.heritage.date);if(h.heritage.special)field(f,'特別指定日',h.heritage.special);root.append(f);sourceList(root,[['文化財指定の出典',h.heritage.url]]);}root.append(el('h3','歴史解説'));if(!h.items.length)note(root,'個別の歴史解説は未収録です。事実を推測で補わず、資料を確認してください。');const sorted=[...h.items].sort((x,y)=>Number(y.confirmed)-Number(x.confirmed));for(let i=0;i<sorted.length;i++){const x=sorted[i];const card=i===0?el('article',null,'guide-history'):el('details',null,'guide-history');card.append(el(i===0?'h4':'summary',x.title+(x.confirmed?'':'（参考・一次資料未照合）')),el('p',x.body));sourceList(card,[['この解説の出典',x.source],...(x.source===a.historySource?(a.extraSources||[]).map((u,i)=>['関連史料 '+(i+1),u]):[])]);root.append(card);}if(a.highlights){const card=el('div',null,'guide-highlight');card.append(el('h3','遺構を見る視点'),el('p',a.highlights));root.append(card);}const links=el('div',null,'guide-sources');root.append(el('h3','さらに調べる'));for(const m of window.CASTLE_EXTRAS?.[c.id]?.materials||[])link(links,m.name+' ↗',m.url);if(c.group!==3){link(links,'城名で発掘報告書を探す ↗',officialSearch(c,'site:sitereports.nabunken.go.jp 発掘調査報告書'));link(links,'城名で文化財を探す ↗',officialSearch(c,'site:bunka.nii.ac.jp OR site:kunishitei.bunka.go.jp'));link(links,'全国遺跡報告総覧（発掘報告書検索） ↗','https://sitereports.nabunken.go.jp/ja');link(links,'文化遺産オンライン ↗','https://bunka.nii.ac.jp/');link(links,'国立公文書館デジタルアーカイブ ↗','https://www.digital.archives.go.jp/');}else {link(links,'城名で公式歴史資料を探す ↗',officialSearch(c,'castle official history'));link(links,'Europeana（欧州歴史資料） ↗','https://www.europeana.eu/');}const wiki=new URL('https://ja.wikipedia.org/w/index.php');wiki.searchParams.set('search',c.name);link(links,'Wikipediaで城名を検索（参考） ↗',wiki.href);root.append(links);}
const renderers={overview,traffic,museum,hist};
const guideStates=new WeakMap();
const guideTabs=[['overview','概要'],['hist','歴史'],['traffic','アクセス'],['museum','資料館'],['photos','写真'],['record','記録']];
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
   if(key!=='overview')optionalWiki(state,c,key);
   const fold=el('details',null,'guide-source-fold guide-observation-fold'),target=el('div');
   if(window.CASTLE_SOURCE_REFRESH?.render){fold.append(el('summary','出典の更新・追加調査候補'),target);panel.append(fold);window.CASTLE_SOURCE_REFRESH.render(target,c,key);}
  }
  scroll.scrollTop=restore;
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
 function searchNorm(x){return String(x??'').normalize('NFKC').toLowerCase();}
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

window.CASTLE_GUIDE={access,facilities,history,mount,selectTab,mergeResearch,matchesAccess,audit,facilityKey,discover,setOpenCastle,distanceKm,fullTextSearch,resetSearch};
})();
