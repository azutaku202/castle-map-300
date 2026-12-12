/* Local collection engine. No network, server identity, or external assets. */
(function(root){
'use strict';
const validId=id=>typeof id==='string'&&/^[a-z0-9-]{1,80}$/.test(id);
const integer=v=>Number.isSafeInteger(v)&&v>=0;
const tiers=['bronze','silver','gold','crystal','legend'];
const tierName={bronze:'銅',silver:'銀',gold:'金',crystal:'水晶',legend:'伝説'};
const dateText=t=>new Date(t).toLocaleDateString('ja-JP');
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function create(storage,namespace,defs,clock=Date.now){
 if(!Array.isArray(defs)||defs.some(d=>!validId(d.id)||!integer(d.target)||d.target===0||!tiers.includes(d.tier)||typeof d.metric!=='string')||new Set(defs.map(d=>d.id)).size!==defs.length)throw Error('invalid trophy catalogue');
 const ids=new Set(defs.map(d=>d.id)),prefix=namespace+':',key=id=>prefix+'earned:'+id,showKey=prefix+'display';
 function get(k){try{return storage.getItem(k)}catch{return null}}
 function set(k,v){try{storage.setItem(k,v);return storage.getItem(k)===v}catch{return false}}
 function readDate(id){try{const v=JSON.parse(get(key(id)));return v&&integer(v.at)&&v.at<=8640000000000000?v.at:null}catch{return null}}
 function saveDate(id){const previous=readDate(id);if(previous!==null)return {ok:true,fresh:false,at:previous};const at=clock();if(!integer(at)||at>8640000000000000)return {ok:false};return {ok:set(key(id),JSON.stringify({at})),fresh:true,at}}
 function display(){try{const v=JSON.parse(get(showKey));return Array.isArray(v)?[...new Set(v.filter(id=>ids.has(id)))].slice(0,3):[]}catch{return []}}
 function rows(metrics={},options={}){
  return defs.map(d=>{const raw=metrics[d.metric],value=integer(raw)?Math.min(raw,d.target):0,at=readDate(d.id),earned=d.derived?value>=d.target:at!==null;return {...d,value:d.derived?value:earned?d.target:value,earned,at:earned?at:null,featured:earned&&display().includes(d.id)}})
 }
 function evaluate(metrics,{derived=false,quiet=false}={}){
  const fresh=[];let failed=false;
  for(const d of defs){if(!!d.derived!==derived||!integer(metrics[d.metric])||metrics[d.metric]<d.target)continue;const a=saveDate(d.id);if(!a.ok){failed=true;continue}if(a.fresh&&!quiet)fresh.push({...d,at:a.at})}
  return {fresh,failed};
 }
 function toggle(id,metrics={}){
  if(!rows(metrics).some(d=>d.id===id&&d.earned))return {ok:false,reason:'未獲得の記念品は飾れません。'};
  const old=display().filter(i=>rows(metrics).some(d=>d.id===i&&d.earned));
  if(!old.includes(id)&&old.length>=3)return {ok:false,reason:'展示は3個までです。'};
  const next=old.includes(id)?old.filter(i=>i!==id):[...old,id];
  return set(showKey,JSON.stringify(next))?{ok:true}:{ok:false,reason:'端末に保存できません。'};
 }
 return {rows,evaluate,display,toggle,defs};
}
function local(namespace,defs){let storage=null;try{storage=root.localStorage}catch{}return create(storage,namespace,defs)}
const shapes={
 crown:'M18 34L31 47L50 22L69 47L82 34L75 70H25Z M25 76H75V84H25Z',
 castle:'M14 80H86V88H14Z M24 76V61H18L50 42L82 61H76V76H57V64H43V76Z M28 43V35H21L50 14L79 35H72V43L50 30Z',
 crystal:'M50 8L81 40L65 88H35L19 40Z M50 8L50 88 M19 40H81',
 stone:'M12 50A38 38 0 1 0 88 50A38 38 0 1 0 12 50Z M24 48A26 17 0 1 0 76 48A26 17 0 1 0 24 48Z',
 rook:'M30 12H70L85 30L77 86H23L15 30Z M35 40H65 M50 29V70 M32 57H68',
 blocks:'M12 18H45V51H12Z M50 18H83V51H50Z M12 56H45V89H12Z M50 56H83V89H50Z',
 bomb:'M26 39A33 33 0 1 0 82 64A33 33 0 1 0 26 39Z M50 30L54 14L70 13L74 4 M72 17L86 14 M76 8L87 3',
 flask:'M39 9H61V42L81 76Q85 87 71 89H29Q15 87 19 76L39 42Z M31 67H69 M34 21H66',
 ball:'M15 50A35 35 0 1 0 85 50A35 35 0 1 0 15 50Z M31 33Q43 20 57 29',
 paddle:'M16 19H84V33H16Z M34 60A16 16 0 1 0 66 60A16 16 0 1 0 34 60Z M16 84H84V94H16Z',
 book:'M12 20H42L50 27L58 20H88V78H58L50 85L42 78H12Z M50 28V85 M22 35H39 M22 47H39 M61 35H78 M61 47H78',
 seal:'M50 9L63 21L80 19L83 36L94 50L83 64L80 81L63 79L50 91L37 79L20 81L17 64L6 50L17 36L20 19L37 21Z M26 50H74 M50 27V73',
 cup:'M27 16H73V38Q73 58 55 65V75H72V84H28V75H45V65Q27 58 27 38Z M27 24H13V38Q13 49 30 50 M73 24H87V38Q87 49 70 50'
};
// Original engraved motifs inspired by historical heraldry; not official family crest reproductions.
const motifs={
 mokko:'M50 14C37 4 24 14 25 29C9 28 5 44 18 50C5 58 12 72 26 71C24 87 40 95 50 84C61 95 77 87 74 71C89 72 96 58 82 50C96 43 91 28 75 29C76 14 63 4 50 14Z M50 28C30 28 30 70 50 72C70 70 70 28 50 28Z M50 36V64M36 50H64',
 aoi:'M50 51C17 39 17 17 42 16Q61 20 50 51Z M50 51C65 19 89 28 86 48Q82 69 50 51Z M50 51C72 80 47 94 30 80Q16 64 50 51Z M50 51L39 29M50 51L73 45M50 51L40 73',
 bamboo:'M18 75L75 22M22 83L82 31M33 61L27 40L9 35Q13 51 33 61M48 48L42 28L24 18Q27 36 48 48M53 56L74 60L88 48Q70 45 53 56M67 42L86 42L94 29Q80 29 67 42M18 27Q28 10 39 18M61 81Q75 89 85 73',
 diamond:'M50 10L70 30L50 50L30 30Z M10 50L30 30L50 50L30 70Z M50 50L70 70L50 90L30 70Z M70 30L90 50L70 70L50 50Z',
 moon:'M57 14A36 36 0 1 0 84 73A31 31 0 0 1 57 14Z M69 19L74 31L87 32L77 40L80 53L69 46L58 53L61 40L51 32L64 31Z',
 scales:'M50 15L66 42H34Z M27 49L43 76H11Z M73 49L89 76H57Z',
 coins:'M16 22h18v18H16zM41 22h18v18H41zM66 22h18v18H66zM16 54h18v18H16zM41 54h18v18H41zM66 54h18v18H66z',
 paulownia:'M50 83V39M50 65Q20 62 17 43Q37 37 50 61M50 65Q80 62 83 43Q63 37 50 61M50 77Q24 84 15 67Q33 61 50 77M50 77Q76 84 85 67Q67 61 50 77M50 39V17M32 40L29 23M68 40L71 23M25 22H34M44 16H56M66 22H75',
 flower:'M50 17C65 3 78 20 67 37C90 28 98 52 77 61C91 78 73 93 58 77C53 98 28 91 30 72C10 74 5 49 27 43C13 25 33 9 50 17Z M50 39A13 13 0 1 0 50 65A13 13 0 1 0 50 39Z',
 stars:'M50 15A8 8 0 1 0 50 31A8 8 0 1 0 50 15Z M27 47A8 8 0 1 0 27 63A8 8 0 1 0 27 47Z M73 47A8 8 0 1 0 73 63A8 8 0 1 0 73 47Z M50 45A10 10 0 1 0 50 65A10 10 0 1 0 50 45Z M50 76V87',
 wave:'M9 64Q24 46 41 64T73 64T91 64M9 78Q24 60 41 78T73 78T91 78M24 48Q32 23 50 19Q68 23 76 48M37 42V29M63 42V29',
 fan:'M12 26Q50 4 88 26L50 83Z M50 83L29 19M50 83V14M50 83L71 19M45 83H55',
 cross:'M50 13A37 37 0 1 0 50 87A37 37 0 1 0 50 13Z M50 21V79M21 50H79',
 banner:'M23 88V12H77V62L51 54L23 62M36 26H64M36 38H64',
 'east-banner':'M24 88V12H76V66L50 56L24 66M50 20V51M36 35H64',
 'west-banner':'M24 88V12H76V66L50 56L24 66M36 24L64 49M64 24L36 49',
 crossed:'M19 81L81 19M19 19L81 81M14 39L39 14L45 35L24 54ZM61 14L86 39L76 54L55 35Z',
 mountain:'M9 77L36 33L48 53L67 17L91 77Z M28 46L36 33L43 47M57 35L67 17L76 36',
 sun:'M50 29A21 21 0 1 0 50 71A21 21 0 1 0 50 29Z M50 9V20M50 80V91M9 50H20M80 50H91M21 21L29 29M71 71L79 79M21 79L29 71M71 29L79 21',
 tower:'M16 83H84V90H16Z M27 80V60H17L50 42L83 60H73V80M32 42V32H23L50 14L77 32H68V42M41 80V65H59V80',
 crane:'M15 32Q31 20 47 48Q49 29 61 23L74 25L66 32Q65 48 53 59L84 78L57 69L50 87L43 69L16 78L46 59Q28 48 15 32Z'
};
function art(d,doc){
 const el=doc.createElement('span');el.className='tc-art';el.dataset.tier=d.tier;el.dataset.motif=d.shape||'castle';
 const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('aria-hidden','true');
 const add=(tag,attrs)=>{const node=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));svg.append(node);return node;};
 add('circle',{cx:50,cy:50,r:47,fill:'none',stroke:'currentColor','stroke-width':1.4,opacity:.85});
 add('circle',{cx:50,cy:50,r:40,fill:'none',stroke:'currentColor','stroke-width':.7,opacity:.55});
 for(let i=0;i<16;i++){const a=i*Math.PI/8;add('circle',{cx:50+43.5*Math.sin(a),cy:50+43.5*Math.cos(a),r:i%4===0?1.7:.85,fill:'currentColor',opacity:.8});}
 const path=motifs[d.shape]||shapes[d.shape]||shapes.cup;
 add('path',{d:path,transform:'translate(16 16) scale(.68)',fill:'none',stroke:'currentColor','stroke-width':motifs[d.shape]?5:5.5,'stroke-linejoin':'round','stroke-linecap':'round'});
 el.append(svg);return el;
}
function mount(parent,book,options={}){
 const doc=parent.ownerDocument,make=(tag,txt,cls)=>{const e=doc.createElement(tag);if(txt!==null&&txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e},button=(txt,fn,cls)=>{const e=make('button',txt,cls);e.type='button';e.onclick=fn;return e};
 const section=make('section',null,'tc-shelf'),heading=make('h2',options.title||'トロフィー展示室'),caption=make('p',options.caption||'この端末のプレイ実績です。全国ランキング・公式大会実績ではありません。','tc-muted'),total=make('strong',null,'tc-count'),controls=make('div',null,'tc-filters'),grid=make('div',null,'tc-grid'),notice=make('p','','tc-note');notice.setAttribute('role','status');
 const display=make('div',null,'tc-feature'),detail=make('section',null,'tc-detail');detail.hidden=true;detail.setAttribute('aria-label','記念品の詳細');
 let current='all',category='all',chosen=null,query='',page=72;
 function data(){try{return options.metrics?.()||{}}catch{return {}}}
 const filters=[['all','すべて'],['earned','獲得済み'],['locked','未獲得']];
 for(const [id,label] of filters){const b=button(label,()=>{current=id;page=72;render()});b.dataset.filter=id;controls.append(b)}
 const cats=make('select');cats.setAttribute('aria-label','種類');for(const value of ['all',...new Set(book.defs.map(d=>d.category))]){const o=make('option',value==='all'?'全種類':value);o.value=value;cats.append(o)}cats.onchange=()=>{category=cats.value;page=72;render()};controls.append(cats);const search=make('input');search.type='search';search.placeholder='記念章・武将名を検索';search.setAttribute('aria-label','記念章検索');search.oninput=()=>{query=search.value.normalize('NFKC').trim().toLowerCase();page=72;render(false)};controls.append(search);
 const paging=make('div',null,'tc-paging');section.append(heading,caption,total,display,controls,notice,grid,paging,detail);parent.append(section);
 function show(id,focus=true){const metrics=data(),d=book.rows(metrics).find(d=>d.id===id);if(!d)return;chosen=id;detail.hidden=false;detail.replaceChildren();const title=make('h3',d.hidden&&!d.earned?'？？？':d.name);const back=button('詳細を閉じる',()=>{detail.hidden=true;chosen=null;grid.querySelector('[data-id="'+id+'"]')?.focus()});detail.append(title,back);
 if(d.earned){const preview=make('div',null,'tc-preview'),figure=art(d,doc);preview.append(figure);const label=make('label','鑑賞角度 '),range=make('input');range.type='range';range.min='0';range.max='360';range.step='5';range.value='0';range.oninput=()=>{figure.style.transform='rotateY('+Number(range.value)+'deg)'};label.append(range);detail.append(preview,label,make('p','認定日：'+(d.at===null?'未保存':dateText(d.at))+' ／ 端末内記念品'));
 }else{const preview=make('div',null,'tc-preview tc-preview-locked');preview.append(art(d,doc));if(!d.hidden)detail.append(preview);detail.append(make('p','未獲得'));}
 detail.append(make('p',d.hidden&&!d.earned?'条件は獲得するまで非公開です。':d.description),make('p',d.hidden&&!d.earned?'':d.value+' / '+d.target));
 if(!(d.hidden&&!d.earned)){const meter=make('progress');meter.max=d.target;meter.value=d.value;meter.setAttribute('aria-label','達成状況');detail.append(meter);if(d.members&&options.members){const pool=new Map(options.members().map(c=>[String(c.id),c])),list=make('details',null,'tc-members'),summary=make('summary','対象地点 '+d.value+' / '+d.target+'件'),body=make('div'),only=make('button','未訪問のみ'),rows=make('div',null,'tc-member-rows');let missing=false,limit=50;only.type='button';function draw(){const items=d.members.map(id=>pool.get(String(id))).filter(Boolean).filter(c=>!missing||!options.memberVisited?.(c));rows.replaceChildren();for(const c of items.slice(0,limit)){const b=button((options.memberVisited?.(c)?'✓ ':'○ ')+c.name+' ／ '+c.area,()=>options.openMember?.(c),'tc-member');rows.append(b);}if(items.length>limit)rows.append(button('さらに50件（残り'+(items.length-limit)+'件）',()=>{limit+=50;draw()}));if(!items.length)rows.append(make('p','該当地点はありません。','tc-muted'));}only.onclick=()=>{missing=!missing;limit=50;only.textContent=missing?'すべて表示':'未訪問のみ';draw()};body.append(only,rows);list.append(summary,body);list.addEventListener('toggle',()=>{if(list.open)draw()});detail.append(list);}if(d.sources?.length){const sources=make('details',null,'tc-members');sources.append(make('summary','分類の参考資料'));for(const [i,url] of d.sources.entries())if(/^https:\/\//.test(url)){const a=make('a','参考資料 '+(i+1));a.href=url;a.target='_blank';a.rel='noopener noreferrer';sources.append(a);}detail.append(sources);}}
 if(d.earned)detail.append(button(d.featured?'展示から外す':'プロフィール・棚に飾る',()=>{const r=book.toggle(id,data());notice.textContent=r.ok?'展示を更新しました。':r.reason;render(false);show(id,false)}));
 if(focus){detail.scrollIntoView?.({block:'nearest',behavior:'auto'});back.focus()}
 }
 function tile(d){const tile=button('',()=>show(d.id),'tc-tile');tile.dataset.id=d.id;tile.dataset.locked=String(!d.earned);tile.append(art(d,doc),make('strong',d.hidden&&!d.earned?'？？？':d.name),make('small',d.earned?tierName[d.tier]+'・獲得済み':d.hidden?'条件非公開':d.value+' / '+d.target));return tile}
 function render(restore=true){
 const rows=book.rows(data()),earned=rows.filter(d=>d.earned);total.textContent=earned.length+' / '+rows.length+' 種類';display.replaceChildren(make('h3','展示中（最大3個）'));const featured=earned.filter(d=>d.featured);if(featured.length){const row=make('div',null,'tc-feature-row');for(const d of featured)row.append(tile(d));display.append(row)}else display.append(make('p','獲得済みの記念品を選んで飾れます。','tc-muted'));for(const b of controls.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.filter===current));
 const shown=rows.filter(d=>(category==='all'||category===d.category)&&(current==='all'||(current==='earned')===d.earned)&&(!query||(!d.hidden||d.earned)&&[d.name,d.category,d.description].join(' ').normalize('NFKC').toLowerCase().includes(query)));grid.replaceChildren(...shown.slice(0,page).map(tile));paging.replaceChildren(make('p',Math.min(page,shown.length)+' / '+shown.length+'件表示','tc-muted'));if(shown.length>page)paging.append(button('さらに72章表示',()=>{page+=72;render(false)}));if(!shown.length)grid.append(make('p','該当する記念品はありません。','tc-muted'));if(restore&&chosen)show(chosen,false)
 }
 render();return {render,section,notice,show};
}
function announce(target,result,motion=true){if(!target||!result)return;target.hidden=!result.fresh.length&&!result.failed;target.textContent=result.fresh.length?'新しい記念品：'+result.fresh.map(d=>d.name).join('・')+(result.failed?'（一部保存失敗）':''):result.failed?'記念品を保存できません。':'';target.classList.toggle('tc-unlock',!!motion&&result.fresh.length>0)}
// Acknowledgement is explicit. The original award dates remain the sole source of truth.
let celebration=null;
function celebrate(result,{motion=true,sound}={}){
 const awards=(result?.fresh||[]).filter(d=>validId(d.id)&&tiers.includes(d.tier)&&typeof d.name==='string');
 if(!awards.length||typeof root.document==='undefined')return false;
 const doc=root.document,make=(tag,text,cls)=>{const n=doc.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
 if(!celebration||!celebration.dialog.isConnected){
  const dialog=make('dialog',null,'tc-celebration');dialog.setAttribute('aria-labelledby','tc-celebration-title');
  const panel=make('section',null,'tc-celebration-panel'),eyebrow=make('p','城巡り記念章','tc-celebration-kicker'),heading=make('h2','記念章獲得！');heading.id='tc-celebration-title';
  const body=make('div',null,'tc-celebration-awards'),progress=make('p','','tc-celebration-count'),done=make('button','受け取る','tc-celebration-done');
  done.type='button';done.onclick=()=>dialog.close();
  panel.append(eyebrow,heading,body,progress,done);dialog.append(panel);doc.body.append(dialog);
  celebration={dialog,body,progress,done,items:new Map()};
  dialog.addEventListener('close',()=>{celebration.items.clear();body.replaceChildren();});
 }
 const c=celebration;
 for(const d of awards)c.items.set(d.id,d);
 c.dialog.dataset.motion=String(!!motion);c.body.replaceChildren();
 for(const d of c.items.values()){
  const row=make('article',null,'tc-celebration-award');row.dataset.tier=d.tier;
  const stage=make('div',null,'tc-celebration-stage'),rays=make('div',null,'tc-celebration-rays');rays.setAttribute('aria-hidden','true');
  for(let i=0;i<12;i++){const ray=make('i');ray.style.setProperty('--angle',(i*30)+'deg');rays.append(ray);}
  stage.append(rays,art(d,doc));row.append(stage,make('small',tierName[d.tier]+'の記念章','tc-celebration-tier'),make('h3',d.name),make('p',d.description||''));c.body.append(row);
 }
 c.progress.textContent=c.items.size+'個の記念章を獲得しました。展示室に保存済みです。';
 try{if(!c.dialog.open){c.dialog.showModal();c.done.focus({preventScroll:true});}sound?.();return true;}catch{return false;}
}
root.TrophyCollection=Object.freeze({create,local,mount,announce,celebrate});
})(typeof window==='undefined'?globalThis:window);
