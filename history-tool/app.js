'use strict';
(function(){
const REPO='azutaku202/castle-map-300',BRANCH='research/school-history-stories-20261209';
const API='https://api.github.com/repos/'+REPO,RAW='https://raw.githubusercontent.com/'+REPO+'/';
const STATUS={unattempted:'調査記録なし',licensed_candidate:'利用可能な資料候補あり',source_found:'参照資料あり',no_registered_individual_source:'個別出典の登録なし',no_usable_description:'個別解説を取得できず',retry:'取得失敗・再試行対象',access_restricted:'アクセス制限',bulk_lookup_only:'一括検索の記録あり',no_new_source:'追加資料なし',draft_ready:'必要項目のある原稿',partial_draft:'不足のある原稿',reference_draft:'参考原稿',structural_pass:'既存解説の構造検査通過'};
const GAPS={individual_history:'個別の歴史解説',source:'出典の確認',school_context:'教科書との関連',site_specific_observation:'現地の見どころ',historical_time:'年代・時期',narrative_detail:'解説の具体性',site_observation:'遺構・展示の説明',school_connection:'教科書との関連',independent_official_source:'独立した公的出典',duplicate_text_review:'他地点と同文の確認',conflicting_dates:'異なる年代の照合'};
const ERRORS={access_restricted:'アクセス制限',unavailable:'資料取得失敗',reference_found:'参考資料あり',identity_mismatch:'名称・地域が一致しない',redirect_identity_mismatch:'移転先と登録地点が一致しない',licensed_candidate:'再利用できる資料候補',directory_only:'一覧ページのみ',no_individual_description:'個別の説明なし',metadata_only:'台帳情報のみ',non_html_manual:'HTML以外の資料',discovery_only:'検索候補',discovery_unavailable:'検索取得失敗'};
const fmt=n=>Number(n||0).toLocaleString('ja-JP');
const norm=s=>String(s??'').normalize('NFKC').toLocaleLowerCase('ja').replace(/\s+/g,'');
const uniq=a=>[...new Set(a.filter(Boolean))];
const gapNames=r=>uniq([...(r.structuralGaps||[]),...(r.draftGaps||[])].map(x=>GAPS[x]||x));
const allGaps=r=>uniq([...(r.structuralGaps||[]),...(r.draftGaps||[])]);
const statusOf=r=>r.structuralPass?'structural_pass':r.draftStatus||r.researchStatus||'unattempted';
const priority=r=>r.structuralPass?6:r.draftStatus==='draft_ready'?0:r.draftStatus==='partial_draft'?1:r.draftStatus==='reference_draft'?2:['retry','access_restricted'].includes(r.researchStatus)?3:r.researchStatus==='unattempted'?5:4;
const isAccess=r=>['retry','access_restricted'].includes(r.researchStatus);
const isNoSource=r=>['no_registered_individual_source','no_usable_description','no_new_source'].includes(r.researchStatus);
function selectRows(rows,filters,memos={}){
 const words=String(filters.query||'').normalize('NFKC').trim().split(/\s+/).filter(Boolean).map(norm);
 const f=rows.filter(r=>{
  if(filters.area&&r.area!==filters.area)return false;
  if(filters.type&&!String(r.id).startsWith(filters.type+':'))return false;
  if(filters.gap&&!allGaps(r).includes(filters.gap))return false;
  if(words.length){const haystack=norm(r.name+' '+r.area+' '+r.id);if(!words.every(q=>haystack.includes(q)))return false;}
  switch(filters.status){
   case 'needs_draft':return !r.structuralPass&&!r.draftStatus;
   case 'access':return isAccess(r);
   case 'no_source':return isNoSource(r);
   case 'memo':return Object.prototype.hasOwnProperty.call(memos,r.id);
   case 'unattempted':return !r.structuralPass&&r.researchStatus==='unattempted';
   case 'structural_pass':return r.structuralPass;
   case '':case undefined:return true;
   default:return r.draftStatus===filters.status;
  }
 });
 const ja=new Intl.Collator('ja',{numeric:true});
 f.sort((a,b)=>(filters.sort==='name'?ja.compare(a.name,b.name):filters.sort==='area'?ja.compare(a.area,b.area):priority(a)-priority(b))||ja.compare(a.area,b.area)||ja.compare(a.name,b.name)||ja.compare(a.id,b.id));
 return f;
}
function csvCell(x){let s=String(x??'');if(/^[\s]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function toCsv(rows,memos={}){return '\ufeff'+[['ID','名称','地域','調査状態','原稿状態','構造検査','不足項目','出典','個人メモ状態','個人メモ'],...rows.map(r=>[r.id,r.name,r.area,STATUS[r.researchStatus]||r.researchStatus,STATUS[r.draftStatus]||'',r.structuralPass?'通過':'未達',gapNames(r).join('／'),uniq(r.draftSources||[]).join(' '),memos[r.id]?.status||'',memos[r.id]?.text||''])].map(a=>a.map(csvCell).join(',')).join('\r\n')+'\r\n'}
function parseDrafts(s){const marker='window.CASTLE_STORY_DRAFTS=';let i=s.indexOf(marker);if(i<0)throw Error('原稿データの形式が異なります');const body=s.slice(i+marker.length).trim();if(!body.endsWith(';'))throw Error('原稿データが途中で切れています');const obj=JSON.parse(body.slice(0,-1));if(!obj||Array.isArray(obj)||typeof obj!=='object')throw Error('原稿形式不正');return obj}
function validateSnapshot(s){
 if(!s||!s.ledger||!s.progress||!Array.isArray(s.ledger.rows)||s.ledger.rows.length<1||s.ledger.rows.length>100000)throw Error('台帳の形式が異なります');
 const ids=new Set();for(const r of s.ledger.rows){if(!r||typeof r.id!=='string'||typeof r.name!=='string'||typeof r.area!=='string'||ids.has(r.id)||!Array.isArray(r.structuralGaps)||!Array.isArray(r.draftGaps)||!Array.isArray(r.draftSources))throw Error('台帳内の地点データが不正です');ids.add(r.id)}
 if(s.ledger.scope!==ids.size||s.progress.scope!==ids.size)throw Error('集計と地点台帳の対象件数が一致しません');
 if(s.revision&&!/^[a-f0-9]{40}$/.test(s.revision))throw Error('版の識別子が不正です');return s
}
function totals(rows){const t={scope:rows.length,attempted:0,evidence:0,drafts:0,ready:0,partial:0,reference:0,structural:0,reviewed:0,access:0,noDraft:0,sourceFound:0,noSource:0};for(const r of rows){if(r.researchStatus&&r.researchStatus!=='unattempted')t.attempted++;if(r.researchStatus==='licensed_candidate')t.evidence++;if(r.researchStatus==='source_found')t.sourceFound++;if(r.draftStatus)t.drafts++;if(r.draftStatus==='draft_ready')t.ready++;if(r.draftStatus==='partial_draft')t.partial++;if(r.draftStatus==='reference_draft')t.reference++;if(r.structuralPass)t.structural++;if(r.reviewed===true)t.reviewed++;if(isAccess(r))t.access++;if(isNoSource(r))t.noSource++;if(!r.structuralPass&&!r.draftStatus)t.noDraft++}return t}
if(typeof module!=='undefined'&&module.exports){module.exports={selectRows,toCsv,csvCell,parseDrafts,validateSnapshot,totals,gapNames};return}
const $=id=>document.getElementById(id),el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=String(text);if(cls)x.className=cls;return x};
let snapshot=null,rows=[],filtered=[],page=0,loading=false,activeId=null,detailSeq=0,refreshTimer=null,imported=false;
let memos=Object.create(null);
const memoKey='castle-history-review-memos-v1';
const loadMemos=()=>{try{return normalizeMemos(JSON.parse(localStorage.getItem(memoKey)||'{}'))}catch{return Object.create(null)}};
function normalizeMemos(obj){const out=Object.create(null);if(!obj||typeof obj!=='object'||Array.isArray(obj))return out;for(const [id,v] of Object.entries(obj).slice(0,100000)){if(!/^(castle|facility):.{1,180}$/.test(id)||!v||typeof v!=='object'||!['todo','checking','checked','correction'].includes(v.status))continue;out[id]={status:v.status,text:String(v.text||'').slice(0,20000),updated:String(v.updated||'').slice(0,40)}}return out}
memos=loadMemos();
const storeMemos=()=>{try{localStorage.setItem(memoKey,JSON.stringify(memos));return true}catch{return false}};
const detailCache=new Map();
const cacheKey='history-snapshot';
function dbOpen(){return new Promise((resolve,reject)=>{if(!window.indexedDB){reject(Error('IndexedDB unavailable'));return}const r=indexedDB.open('castle-history-tool',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('snapshots'))r.result.createObjectStore('snapshots')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function cachedSnapshot(value){const db=await dbOpen();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('snapshots',value?'readwrite':'readonly'),store=tx.objectStore('snapshots'),request=value?store.put(value,cacheKey):store.get(cacheKey);let result;request.onsuccess=()=>{result=request.result};tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}finally{db.close()}}
function safeLink(url,label){try{const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password)return null;const a=el('a',label||u.hostname);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a}catch{return null}}
function addLink(parent,url,label){const a=safeLink(url,label);if(a)parent.append(a)}
function badge(parent,text,kind){parent.append(el('span',text,'tag'+(kind?' '+kind:'')))}
function dtString(s){if(!s)return '不明';const d=new Date(s);return Number.isNaN(d.getTime())?'不明':d.toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'})+' JST'}
async function request(url,type='json',timeout=30000){const c=new AbortController(),timer=setTimeout(()=>c.abort(),timeout);try{const r=await fetch(url,{signal:c.signal,cache:'no-cache',credentials:'omit'});if(!r.ok)throw Error('HTTP '+r.status);return type==='text'?await r.text():await r.json()}finally{clearTimeout(timer)}}
function raw(path,revision=snapshot?.revision){if(!/^[a-f0-9]{40}$/.test(revision||''))throw Error('固定版を取得できません');return RAW+revision+'/'+path}
function loadDetailFile(path,type='json'){const rev=snapshot?.revision;const key=rev+'/'+path;if(!detailCache.has(key)){let p=Promise.resolve().then(()=>request(raw(path,rev),type)).catch(e=>{detailCache.delete(key);throw e});detailCache.set(key,p)}return detailCache.get(key)}
function statusMessage(text){$('load-status').textContent=text}
function setSnapshot(value,label,fromFile=false){snapshot=validateSnapshot(value);rows=snapshot.ledger.rows;imported=fromFile;detailCache.clear();$('updated').textContent='保存時刻：'+dtString(snapshot.progress.updated);$('revision').href=snapshot.revision?'https://github.com/'+REPO+'/tree/'+snapshot.revision:'https://github.com/'+REPO+'/tree/'+BRANCH;$('revision').textContent=snapshot.revision?'固定版 '+snapshot.revision.slice(0,8)+' ↗':'調査ブランチ ↗';statusMessage(label);setOptions();renderSummary();renderRegions();renderRows(true);$('save-snapshot').disabled=false;$('save-compiled').disabled=!Number.isInteger(snapshot.progress.compiledContentCount)}
async function refresh(manual=false){
 if(loading)return;loading=true;$('refresh').disabled=true;statusMessage('最新の保存結果を確認中…');
 try{
  const ref=await request(API+'/git/ref/heads/'+BRANCH);
  const revision=ref.object?.sha;if(!/^[a-f0-9]{40}$/.test(revision||''))throw Error('版を確定できません');
  if(snapshot?.revision!==revision||imported){const [progress,ledger]=await Promise.all([request(raw('history-research-progress.json',revision)),request(raw('history-quality-ledger.json',revision))]);const s={revision,progress,ledger};setSnapshot(s,'最新の保存結果',false);cachedSnapshot(s).catch(()=>{})}else statusMessage('最新の保存結果（更新なし）');
  const run=await request(API+'/actions/workflows/history-research.yml/runs?per_page=1', 'json', 12000).catch(()=>null);
  const r=run?.workflow_runs?.[0];$('run-status').textContent=r?'Actions：'+({in_progress:'実行中',queued:'待機中',pending:'待機中',completed:({success:'前回成功',failure:'前回失敗',cancelled:'中止'}[r.conclusion]||'終了')}[r.status]||r.status):'実行状況はActionsで確認';
 }catch(e){
  if(!snapshot){try{const cached=await cachedSnapshot();if(cached)setSnapshot(cached,'端末に保存された前回結果（オフライン・古い可能性）',false)}catch{}}
  statusMessage(snapshot?'最新結果を取得できません。表示中の保存結果は保持しています。':'読み込みに失敗しました。再取得または保存した台帳を開いてください。');
  $('run-status').textContent=String(e.message||e).slice(0,150);
 }finally{loading=false;$('refresh').disabled=false}
}
function setOptions(){const a=$('area'),old=a.value,g=$('gap'),oldGap=g.value;a.replaceChildren(new Option('すべての地域',''));for(const x of uniq(rows.map(r=>r.area)).sort((x,y)=>x.localeCompare(y,'ja')))a.append(new Option(x,x));if([...a.options].some(x=>x.value===old))a.value=old;g.replaceChildren(new Option('すべて',''));for(const x of uniq(rows.flatMap(allGaps)).sort((x,y)=>(GAPS[x]||x).localeCompare(GAPS[y]||y,'ja')))g.append(new Option(GAPS[x]||x,x));if([...g.options].some(x=>x.value===oldGap))g.value=oldGap}
function renderSummary(){
 const t=totals(rows),container=$('summary');container.replaceChildren();
 for(const [label,value,sub] of [['全登録地点',t.scope,'調査対象'],['処理記録あり',t.attempted,'取得失敗も含む'],['資料候補あり',t.evidence,'再利用候補'],['解説原稿',t.drafts,'最終確認前'],['必要項目のある原稿',t.ready,'自動編集・未承認'],['既存解説の構造検査通過',t.structural,'内容確認とは別'],['原稿未作成・構造未達',t.noDraft,'優先調査対象'],['取得失敗・アクセス制限',t.access,'別経路が必要'],...(Number.isInteger(snapshot.progress.compiledContentCount)?[['個別資料の収録データ',snapshot.progress.compiledContentCount,'部分原稿を含む'],['出典再現検査通過',snapshot.progress.sourceFidelityPass||0,'史実の独立確認とは別']]:[])]){const b=el('div',null,'metric');b.append(el('span',label),el('strong',fmt(value)),el('span',sub));container.append(b)}
 const p=$('progress');p.replaceChildren();for(const [label,n] of [['調査記録',t.attempted],['再利用できる資料候補',t.evidence],['解説原稿',t.drafts],['既存解説の構造検査通過',t.structural],['台帳に記録された最終確認',t.reviewed]]){const line=el('div',null,'progress-line'),bar=el('progress');bar.max=t.scope||1;bar.value=n;bar.setAttribute('aria-label',label);line.append(el('span',label),el('strong',fmt(n)+' / '+fmt(t.scope)+'（'+(t.scope?(100*n/t.scope).toFixed(1):'0.0')+'%）'),bar);p.append(line)}
}
function renderRegions(){const g=$('regions'),groups=new Map();for(const r of rows){if(!groups.has(r.area))groups.set(r.area,[]);groups.get(r.area).push(r)}g.replaceChildren();for(const [area,list] of [...groups.entries()].sort((a,b)=>a[0].localeCompare(b[0],'ja'))){const t=totals(list),b=el('button',null,'region'),bar=el('progress');b.type='button';bar.max=t.scope||1;bar.value=t.attempted;b.append(el('span',area||'地域未設定'),el('small','記録 '+fmt(t.attempted)+' / '+fmt(t.scope)+'・原稿 '+fmt(t.drafts)),bar);bar.setAttribute('aria-label',area+'の処理記録率');b.addEventListener('click',()=>{$('area').value=area;renderRows(true);$('query').focus()});g.append(b)}}
function getFilters(){const f={};for(const id of ['query','area','status','gap','type','sort'])f[id]=$(id).value;return f}
function renderRows(reset=false){
 if(reset)page=0;filtered=selectRows(rows,getFilters(),memos);const size=Number($('page-size').value)||30,max=Math.max(1,Math.ceil(filtered.length/size));page=Math.max(0,Math.min(page,max-1));const tbody=$('results'),frag=document.createDocumentFragment();
 for(const r of filtered.slice(page*size,(page+1)*size)){const tr=el('tr'),name=el('td'),b=el('button',r.name,'place');b.type='button';b.addEventListener('click',()=>openDetail(r.id));name.append(b,el('small',r.area+' · '+r.id,'small'));const st=el('td'),s=statusOf(r);badge(st,STATUS[s]||s,r.structuralPass?'good':r.draftStatus==='draft_ready'?'warn':isAccess(r)?'bad':'');if(r.draftStatus&&r.researchStatus!=='unattempted'&&!r.structuralPass)st.append(el('small',STATUS[r.researchStatus]||r.researchStatus,'small'));if(memos[r.id])badge(st,'個人メモあり');const gaps=el('td');for(const x of gapNames(r))badge(gaps,x);if(!gapNames(r).length)gaps.append(el('span','構造上の不足なし','muted'));const sources=el('td'),urls=uniq(r.draftSources||[]);if(urls.length){addLink(sources,urls[0],'原稿出典 ↗');if(urls.length>1)sources.append(el('small','ほか '+(urls.length-1)+'件','small'))}else sources.append(el('span','詳細で確認','muted'));tr.append(name,st,gaps,sources);frag.append(tr)}
 if(!filtered.length){const tr=el('tr'),td=el('td',rows.length?'該当する地点がありません。条件を変更してください。':'台帳がまだ読み込まれていません。');td.colSpan=4;tr.append(td);frag.append(tr)}
 tbody.replaceChildren(frag);$('result-count').textContent=fmt(filtered.length)+'件 / 全'+fmt(rows.length)+'件';$('page-info').textContent=filtered.length?(page+1)+' / '+max+' ページ':'0 / 0 ページ';$('prev').disabled=page===0;$('next').disabled=page>=max-1;$('export').disabled=!filtered.length;
}
function section(parent,title){const box=el('section');box.append(el('h3',title));parent.append(box);return box}
function lines(parent,array){for(const s of array||[])if(typeof s==='string')parent.append(el('p',s))}
function sourceBlock(parent,label,url){const b=el('div',null,'source');b.append(el('small',label,'small'));if(!safeLink(url)){b.append(el('p','出典URLなし'));parent.append(b);return}addLink(b,url,url);parent.append(b)}
function renderDraft(parent,d){
 if(!d)return;const box=section(parent,'歴史解説の原稿');badge(box,STATUS[d.status]||d.status,'warn');box.append(el('p',d.note||'自動編集された参考原稿。','notice'));lines(box,d.paragraphs);if(d.chronology?.length)lines(section(box,'年代・出来事'),d.chronology);if(d.school?.length)lines(section(box,'教科書との関連候補'),d.school);if(d.observations?.length)lines(section(box,'資料に記された遺構・建物'),d.observations);if(d.glossary?.length){const dl=el('dl');for(const g of d.glossary){if(Array.isArray(g)){dl.append(el('dt',g[0]),el('dd',g[1]))}}section(box,'用語の説明').append(dl)}const src=section(box,'原稿の出典');for(const v of d.sources||[]){sourceBlock(src,v.credit||'出典',v.url);if(v.policy)addLink(src,v.policy,'利用条件 ↗');if(v.dataset){src.append(el('span',' ／ '));addLink(src,v.dataset,'加工元データ ↗')}}}
async function shardFor(id){const bytes=new TextEncoder().encode(id),hash=await crypto.subtle.digest('SHA-256',bytes);return new Uint8Array(hash)[0].toString(16).padStart(2,'0')}
async function openDetail(id){
 const r=rows.find(x=>x.id===id);if(!r)return;activeId=id;const seq=++detailSeq,dlg=$('detail'),body=$('detail-content');$('detail-title').textContent=r.name;$('detail-area').textContent=r.area+' · '+r.id;body.replaceChildren();const b=section(body,'現在の状態');badge(b,STATUS[statusOf(r)]||statusOf(r));b.append(el('p','調査：'+(STATUS[r.researchStatus]||r.researchStatus)));if(!r.reviewed)b.append(el('p','史実の最終確認は台帳に記録されていません。','notice'));for(const x of gapNames(r))badge(b,x,'warn');if(r.draftSources?.length){const sources=section(body,'台帳の原稿出典');for(const u of uniq(r.draftSources))sourceBlock(sources,'登録済み出典',u)}
 const placeholder=el('p','詳細資料を読み込んでいます…','muted');body.append(placeholder);$('memo-status').value=memos[id]?.status||'todo';$('memo-text').value=memos[id]?.text||'';$('memo-feedback').textContent='';if(!dlg.open)dlg.showModal();
 const jobs=[loadDetailFile('story-draft-data.js','text').then(parseDrafts),loadDetailFile('story-coverage.json'),shardFor(id).then(shard=>loadDetailFile('history-research-data/'+shard+'.json'))];
 const [drafts,audit,checkpoint]=await Promise.allSettled(jobs);if(seq!==detailSeq||activeId!==id||!dlg.open)return;placeholder.remove();
 if(drafts.status==='fulfilled')renderDraft(body,drafts.value[id]);else if(r.draftStatus)body.append(el('p','原稿本文を取得できませんでした。台帳の情報は表示しています。','notice'));
 if(audit.status==='fulfilled'){const row=audit.value.rows?.find(v=>v.id===id);if(row?.sourceUrls?.length){const s=section(body,'登録済みの調査先');for(const u of uniq(row.sourceUrls))sourceBlock(s,'資料・調査先',u)}}
 if(checkpoint.status==='fulfilled'){const c=checkpoint.value[id];if(c){const s=section(body,'取得記録');s.append(el('p','確認日時：'+dtString(c.lastChecked)+' ／ 次回確認：'+dtString(c.nextCheck),'muted'));for(const o of c.observations||[]){const q=el('div',null,'source');badge(q,ERRORS[o.status]||STATUS[o.status]||o.status,o.status==='unavailable'||o.status==='access_restricted'?'bad':'');if(o.title)q.append(el('p',o.title));addLink(q,o.url,'取得先 ↗');if(o.reason)q.append(el('p',o.reason,'muted'));for(const u of uniq(o.discovered||[])){q.append(el('p','候補資料'));addLink(q,u,u)}if(o.historyEvidence?.length){const d=el('details');d.append(el('summary','取得した根拠文'));lines(d,o.historyEvidence);q.append(d)}if(o.structuredEvents?.length)lines(q,o.structuredEvents.map(x=>String(x.date||'')+' '+String(x.event||'')));s.append(q)}}}
 if(checkpoint.status!=='fulfilled')body.append(el('p','取得記録は未保存、または現在取得できません。','muted'));
}
function download(name,body,mime){const a=el('a');a.href=URL.createObjectURL(new Blob([body],{type:mime}));a.download=name;document.body.append(a);a.click();const url=a.href;a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function readFile(input,max){const f=input.files?.[0];input.value='';if(!f)return Promise.resolve(null);if(f.size>max)return Promise.reject(Error('ファイルが大きすぎます'));return f.text().then(JSON.parse)}
$('refresh').addEventListener('click',()=>refresh(true));
$('query').addEventListener('input',()=>renderRows(true));for(const id of ['area','status','gap','type','sort','page-size'])$(id).addEventListener('change',()=>renderRows(true));
$('reset').addEventListener('click',()=>{for(const id of ['query','area','status','gap','type'])$(id).value='';$('sort').value='priority';renderRows(true)});
$('prev').addEventListener('click',()=>{page--;renderRows()});$('next').addEventListener('click',()=>{page++;renderRows()});
$('export').addEventListener('click',()=>download('history-filtered.csv',toCsv(filtered,memos),'text/csv;charset=utf-8'));
$('save-compiled').addEventListener('click',async()=>{const b=$('save-compiled');b.disabled=true;try{const data=await loadDetailFile('history-compiled.json');if(data.schema!==1||data.summary?.scope!==snapshot.ledger.scope||Object.keys(data.records||{}).length+(data.missing?.length||0)!==data.summary.scope)throw Error('収録データの対象件数が一致しません');download('castle-history-compiled.json',JSON.stringify(data),'application/json');statusMessage('出典付き収録データを保存しました（部分原稿・未確認を含む）')}catch(e){statusMessage('収録データを保存できません：'+e.message)}finally{b.disabled=!Number.isInteger(snapshot?.progress?.compiledContentCount)}});
$('save-snapshot').addEventListener('click',()=>{if(snapshot)download('history-snapshot.json',JSON.stringify(snapshot),'application/json')});
$('open-snapshot').addEventListener('change',async e=>{try{const v=await readFile(e.target,32*1024*1024);if(v){setSnapshot(v,'読み込んだ保存台帳（現在のGitHub結果ではありません）',true);$('auto-refresh').checked=false;resetTimer()}}catch(err){statusMessage('台帳を開けません：'+err.message)}});
$('export-memos').addEventListener('click',()=>download('history-review-memos.json',JSON.stringify({schema:1,memos},null,2),'application/json'));
$('import-memos').addEventListener('change',async e=>{try{const v=await readFile(e.target,8*1024*1024);if(!v)return;if(v.schema!==1||!v.memos||typeof v.memos!=='object')throw Error('メモ形式が異なります');const incoming=normalizeMemos(v.memos);for(const [id,m] of Object.entries(incoming)){if(!memos[id]||m.updated>memos[id].updated)memos[id]=m}const ok=storeMemos();renderRows();statusMessage(ok?'確認メモを読み込みました（端末内のみ）':'メモを読み込みましたが、端末への保存に失敗しました。JSON保存してください。')}catch(err){statusMessage('メモを開けません：'+err.message)}});
$('close-detail').addEventListener('click',()=>$('detail').close());$('detail').addEventListener('close',()=>{activeId=null;detailSeq++});
$('save-memo').addEventListener('click',()=>{if(!activeId)return;memos[activeId]={status:$('memo-status').value,text:$('memo-text').value.slice(0,20000),updated:new Date().toISOString()};$('memo-feedback').textContent=storeMemos()?'端末に保存しました':'端末に保存できません。確認メモをJSON保存してください。';renderRows()});
$('delete-memo').addEventListener('click',()=>{if(!activeId)return;delete memos[activeId];$('memo-status').value='todo';$('memo-text').value='';$('memo-feedback').textContent=storeMemos()?'メモを削除しました':'端末への保存に失敗しました';renderRows()});
function resetTimer(){if(refreshTimer)clearInterval(refreshTimer);refreshTimer=$('auto-refresh').checked?setInterval(()=>{if(!document.hidden&&!$('detail').open&&!imported)refresh()},180000):null}
$('auto-refresh').addEventListener('change',resetTimer);
(async()=>{try{const old=await cachedSnapshot();if(old)setSnapshot(old,'前回の保存結果を表示中',false)}catch{}refresh();resetTimer()})();
})();
