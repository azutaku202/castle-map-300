'use strict';
/* Terrain: GSI PNG elevation tiles (DEM5A/B/C, DEM10B, DEMGM).
 * https://maps.gsi.go.jp/development/demtile.html
 * https://maps.gsi.go.jp/development/ichiran.html
 * Personal, explicit downloads only; no inferred heights or automatic bulk downloads.
 * Source elevations are sampled, not surveyed by this app. Derived color/shading/contours
 * are for interpreting terrain, not navigation, construction or hazard decisions. */
(()=>{
const NS='http://www.w3.org/2000/svg',N=256,NA=-2147483648,MAX=96,PER_SAVE=16,ROOT='https://cyberjapandata.gsi.go.jp/xyz/';
const SRC={dem5a_png:'DEM5A',dem5b_png:'DEM5B',dem5c_png:'DEM5C',dem_png:'DEM10B',demgm_png:'DEMGM'};
const PALETTE=[[50, '#cbe4ae'],[200,'#a4cb83'],[500,'#d5d59a'],[1000,'#e2bc83'],[2000,'#b38c68'],[Infinity,'#e9dfd1']];
const rgb=PALETTE.map(([h,c])=>[h,[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))]);
const $=id=>document.getElementById(id);
const el=(tag,t,attrs={})=>{const n=document.createElement(tag);if(t!=null)n.textContent=t;for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n};
const svg=(tag,attrs={})=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n};
const merc=lat=>180/Math.PI*Math.log(Math.tan(Math.PI/4+Math.max(-85.05112878,Math.min(85.05112878,lat))*Math.PI/360));
const lat=y=>180/Math.PI*(2*Math.atan(Math.exp(y*Math.PI/180))-Math.PI/2);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const key=t=>[t.region,t.z,t.x,t.y].join('/');
const span=z=>360/2**z;
function pointTile(region,z,lon,y){
 const n=2**z,d=span(z);return {region,z,x:clamp(Math.floor((lon+180)/d),0,n-1),y:clamp(Math.floor((180-y)/d),0,n-1)};
}
function rect(t){const d=span(t.z);return [-180+t.x*d,180-(t.y+1)*d,-180+(t.x+1)*d,180-t.y*d];}
function viewRect(v){return [v.center[0]-v.width/(2*v.scale),v.center[1]-v.height/(2*v.scale),v.center[0]+v.width/(2*v.scale),v.center[1]+v.height/(2*v.scale)];}
function intersects(a,b){return a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];}
function layout(v){
 if(!v||!['jp','eu'].includes(v.region)||!Number.isFinite(v.scale)||v.scale<=0||!v.center?.every(Number.isFinite)||v.width<=0||v.height<=0)return [];
 const b=viewRect(v),max=v.region==='jp'?14:8;
 const w=clamp(b[0],-180,180),s=clamp(b[1],-180,180),e=clamp(b[2],-180,180),n=clamp(b[3],-180,180);
 if(w>=e||s>=n)return [];
 for(let z=clamp(Math.round(Math.log2(v.scale*360/N)),1,max);z>=1;z--){
  const d=span(z),m=2**z-1,x0=clamp(Math.floor((w+180)/d),0,m),x1=clamp(Math.ceil((e+180)/d)-1,0,m),y0=clamp(Math.floor((180-n)/d),0,m),y1=clamp(Math.ceil((180-s)/d)-1,0,m);
  if((x1-x0+1)*(y1-y0+1)>PER_SAVE)continue;
  const out=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)out.push({region:v.region,z,x,y});return out;
 }return [];
}
function castleTiles(region,lon,latitude){
 if(!['jp','eu'].includes(region)||![lon,latitude].every(Number.isFinite)||Math.abs(lon)>=180||Math.abs(latitude)>=85)return [];
 const z=region==='jp'?15:8,t=pointTile(region,z,lon,merc(latitude)),m=2**z-1,out=[];
 for(let y=Math.max(0,t.y-1);y<=Math.min(m,t.y+1);y++)for(let x=Math.max(0,t.x-1);x<=Math.min(m,t.x+1);x++)out.push({region,z,x,y});
 return out;
}
function decodeRGB(r,g,b,a=255){
 if(a!==255)return NA;const x=r*65536+g*256+b;
 if(x===8388608)return NA;const h=x>8388608?x-16777216:x;
 // Guard against corrupt data; terrestrial heights outside this generous range are invalid.
 return h< -1200000||h>1000000?NA:h;
}
function paeth(a,b,c){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;}
function unfilter(raw,channels,width=N,height=N){
 const stride=width*channels;
 if(raw.length!==(stride+1)*height)throw Error('PNG展開サイズ不正');
 const out=new Uint8Array(stride*height);
 for(let y=0;y<height;y++){
  const f=raw[y*(stride+1)];if(f>4)throw Error('PNGフィルター不正');
  for(let x=0;x<stride;x++){
   const i=y*stride+x,a=x>=channels?out[i-channels]:0,b=y?out[i-stride]:0,c=y&&x>=channels?out[i-stride-channels]:0;
   out[i]=(raw[y*(stride+1)+1+x]+(f===0?0:f===1?a:f===2?b:f===3?Math.floor((a+b)/2):paeth(a,b,c)))&255;
  }
 }return out;
}
function rgbToElev(raw,channels){
 const h=new Int32Array(N*N);let valid=0,lo=Infinity,hi=-Infinity;
 for(let i=0;i<h.length;i++){
  const p=i*channels,v=decodeRGB(raw[p],raw[p+1],raw[p+2],channels===4?raw[p+3]:255);h[i]=v;
  if(v!==NA){valid++;lo=Math.min(lo,v);hi=Math.max(hi,v);}
 }
 return {cm:h,valid,min:valid?lo:null,max:valid?hi:null};
}
function pngParts(buf){
 const a=new Uint8Array(buf),d=new DataView(buf),sig=[137,80,78,71,13,10,26,10];
 if(a.length<33||!sig.every((v,i)=>a[i]===v))throw Error('標高データがPNGではありません');
 let channels=0,idat=[],end=false,header=false;
 for(let i=8;i+12<=a.length;){
  const len=d.getUint32(i);if(len>a.length-i-12)throw Error('PNGチャンク不正');
  const k=String.fromCharCode(...a.subarray(i+4,i+8)),p=i+8;
  if(k==='IHDR'){
   if(header||i!==8||len!==13||d.getUint32(p)!==N||d.getUint32(p+4)!==N||a[p+8]!==8||![2,6].includes(a[p+9])||a[p+10]||a[p+11]||a[p+12])throw Error('未対応の標高PNG形式');
   channels=a[p+9]===2?3:4;header=true;
  }else if(k==='IDAT'){if(!header)throw Error('PNGヘッダー不正');idat.push(a.slice(p,p+len));}
  else if(k==='IEND'){end=true;break;}
  i=p+len+4;
 }
 if(!end||!channels||!idat.length)throw Error('不完全な標高PNG');
 return {channels,idat};
}
async function parsePNG(buf){
 const {channels,idat}=pngParts(buf);
 // Lossless decoding avoids RGB color-space conversion changing centimeter values.
 if(typeof DecompressionStream==='function'){
  const rd=new Blob(idat).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  const expected=(N*channels+1)*N,raw=new Uint8Array(expected);let offset=0;
  try{for(;;){const r=await rd.read();if(r.done)break;if(offset+r.value.length>expected){await rd.cancel();throw Error('PNG展開サイズ超過');}raw.set(r.value,offset);offset+=r.value.length;}}finally{rd.releaseLock();}
  if(offset!==expected)throw Error('PNG展開サイズ不正');
  return rgbToElev(unfilter(raw,channels),channels);
 }
 // Legacy iOS uses the same canvas method as the GSI elevation sample.
 const blob=new Blob([buf],{type:'image/png'}),url=URL.createObjectURL(blob);
 try{
  const image=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('標高PNGを展開できません'));i.src=url;});
  if(image.naturalWidth!==N||image.naturalHeight!==N)throw Error('PNGサイズ不正');
  const canvas=document.createElement('canvas');canvas.width=canvas.height=N;const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx)throw Error('標高画像に非対応');ctx.drawImage(image,0,0);
  return rgbToElev(ctx.getImageData(0,0,N,N).data,4);
 }finally{URL.revokeObjectURL(url);}
}
const sources=t=>t.region==='eu'?['demgm_png']:t.z===15?['dem5a_png','dem5b_png','dem5c_png']:['dem_png'];
async function retrieve(t,signal){
 for(const source of sources(t)){
  if(signal.aborted)throw Error('中止');
  const url=ROOT+source+'/'+t.z+'/'+t.x+'/'+t.y+'.png',r=await fetch(url,{credentials:'omit',signal,cache:'default'});
  if(r.status===404||r.status===410)continue;
  if(!r.ok)throw Error('国土地理院から取得できません（HTTP '+r.status+'）');
  if(Number(r.headers.get('content-length'))>1024*1024)throw Error('標高タイルが大きすぎます');
  const b=await r.arrayBuffer();if(b.byteLength>1024*1024)throw Error('標高タイルが大きすぎます');
  const h=await parsePNG(b);if(h.valid)return {...t,...h,id:key(t),source,savedAt:Date.now()};
 }return null;
}
function validTile(t){
 return t&&['jp','eu'].includes(t.region)&&Number.isInteger(t.z)&&t.z>=1&&t.z<=(t.region==='jp'?15:8)&&[t.x,t.y].every(x=>Number.isInteger(x)&&x>=0&&x<2**t.z)&&t.id===key(t)&&sources(t).includes(t.source)&&t.cm instanceof Int32Array&&t.cm.length===N*N&&Number.isInteger(t.valid)&&t.valid>0&&t.valid<=N*N;
}
const dbName=()=> 'castle-terrain-v1:'+new URL('./',location.href).pathname;
let dbPromise=null,tiles=new Map(),ready=false,enabled=false,contour=true,layer=null,panel=null,view=null,hooks=null,abort=null,revision=0,signature='',nodes=new Map(),images=new Map(),lastRequest=0;
try{enabled=localStorage.getItem('castle.terrain.enabled')==='1';contour=localStorage.getItem('castle.terrain.contour')!=='0';}catch{}
function openDB(){
 if(dbPromise)return dbPromise;
 dbPromise=new Promise((resolve,reject)=>{
  if(!window.indexedDB)return reject(Error('端末が保存に対応していません'));
  const r=indexedDB.open(dbName(),1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('tiles'))r.result.createObjectStore('tiles',{keyPath:'id'});};
  r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();dbPromise=null;};resolve(d);};r.onerror=()=>reject(r.error||Error('保存領域にアクセスできません'));r.onblocked=()=>reject(Error('ほかの画面を閉じてください'));
 }).catch(e=>{dbPromise=null;throw e;});return dbPromise;
}
async function tx(mode,fn){
 const db=await openDB();return new Promise((resolve,reject)=>{const t=db.transaction('tiles',mode);let r;try{r=fn(t.objectStore('tiles'));}catch(e){t.abort();reject(e);return;}t.oncomplete=()=>resolve(r?.result);t.onabort=t.onerror=()=>reject(t.error||r?.error||Error('保存失敗'));});
}
const say=s=>{const n=$('terrain-status');if(n&&n.textContent!==s)n.textContent=s};
function controls(){
 if(!panel)return;const selected=hooks?.selected?.(),option=$('terrain-castle-option');
 const has=!!(selected&&view&&Number.isFinite(selected.lon)&&Number.isFinite(selected.lat)&&(selected.group===3?'eu':'jp')===view.region);
 option.disabled=!has;option.textContent=has?'城の周辺：'+selected.name:'選択中の城（未選択）';
 const req=targetTiles();
 $('terrain-save').disabled=!ready||!!abort||!navigator.onLine||!req.length;
 $('terrain-cancel').hidden=!abort;$('terrain-clear').disabled=!!abort||!tiles.size;
 $('terrain-count').textContent=tiles.size+' / '+MAX+' 枚保存済み（標高配列 約 '+(tiles.size/4).toFixed(1)+' MB）';
}
function targetTiles(){
 if(!view)return [];
 if($('terrain-target')?.value==='castle'){
  const c=hooks?.selected?.();return c&&(c.group===3?'eu':'jp')===view.region?castleTiles(view.region,c.lon,c.lat):[];
 }
 return layout(view);
}
function setEnabled(v){enabled=!!v;try{localStorage.setItem('castle.terrain.enabled',enabled?'1':'0')}catch{}signature='';hooks?.redraw();}
async function load(){
 try{const a=await tx('readonly',s=>s.getAll());tiles=new Map(a.filter(validTile).slice(0,MAX).map(t=>[t.id,t]));ready=true;revision++;controls();say(tiles.size?'保存済み地形を利用できます。':'まだ地形データがありません。通信可能な場所で保存してください。');hooks?.redraw();}
 catch{ready=false;controls();say('地形の端末保存領域を開けません。通常の地図は利用できます。');}
}
async function save(){
 if(!ready||abort||!navigator.onLine)return;
 if(Date.now()-lastRequest<30000)return say('連続取得を避けるため、前回の要求から30秒以上空けてください。');
 const req=targetTiles();if(!req.length)return say('保存する範囲を選択してください。');
 const missing=req.filter(t=>!tiles.has(key(t)));
 if(!missing.length){setEnabled(true);return say('この縮尺の標高タイルは保存済みです。');}
 if(tiles.size+missing.length>MAX)return say('保存上限です。地形保存を整理してください。');
 const conn=navigator.connection||navigator.webkitConnection||navigator.mozConnection;
 if(conn?.type==='cellular')return say('Wi-Fiに接続して保存してください。');
 if(!confirm('国土地理院からこの範囲の標高データ（最大'+req.length+'枚、5mデータ欠測時は10mデータも）を取得し、端末内に保存します。Wi-Fi接続を確認しましたか？'))return;
 const ac=new AbortController();abort=ac;lastRequest=Date.now();const timer=setTimeout(()=>ac.abort(),120000),attempted=new Set();let saved=0,unavailable=0,limited=false;
 controls();
 async function obtain(t){
  const id=key(t);if(tiles.has(id))return tiles.get(id);if(attempted.has(id))return null;attempted.add(id);
  if(tiles.size>=MAX){limited=true;return null;}
  const a=await retrieve(t,ac.signal);if(!a)return null;
  if(ac.signal.aborted)throw Error('中止');
  await tx('readwrite',s=>s.put(a));tiles.set(id,a);saved++;revision++;hooks?.redraw();return a;
 }
 try{
  for(let i=0;i<req.length;i++){
   if(ac.signal.aborted)throw Error('中止');
   const t=req[i];say('標高データ取得中 '+(i+1)+' / '+req.length+'（新規 '+saved+' 枚）');
   const a=await obtain(t);
   // At z15 never call the coarser source with an unsupported z. Retain its native parent tile.
   if(t.region==='jp'&&t.z===15&&(!a||a.valid<N*N)){
    const p={region:'jp',z:14,x:Math.floor(t.x/2),y:Math.floor(t.y/2)},b=await obtain(p);if(!a&&!b)unavailable++;
   }else if(!a)unavailable++;
   await new Promise(r=>setTimeout(r,80));
  }
  setEnabled(true);
  say('保存完了：新規 '+saved+' 枚。'+(unavailable?' '+unavailable+' 枚分は標高取得不可。':'')+(limited?' 保存上限に達しました。':'')+' 欠測値は表示しません。');
 }catch(e){if(saved)setEnabled(true);say((ac.signal.aborted?'取得を中止しました。':(e.message||'取得に失敗しました。'))+' 保存済み '+saved+' 枚は維持しました。');}
 finally{clearTimeout(timer);abort=null;controls();hooks?.redraw();}
}
function color(h){return rgb.find(p=>h<p[0])[1];}
function spacing(t,y){return 40075016.68557849/(N*2**t.z)*Math.cos(lat(180-(t.y+(y+.5)/N)*span(t.z))*Math.PI/180);}
function gradient(t,x,y){
 if(x<1||x>=N-1||y<1||y>=N-1)return null;
 const i=y*N+x,a=t.cm[i-1],b=t.cm[i+1],c=t.cm[i-N],d=t.cm[i+N];
 if([a,b,c,d,t.cm[i]].includes(NA))return null;
 const m=spacing(t,y);if(!(m>0))return null;
 return [(b-a)/200/m,(c-d)/200/m];
}
function contourStep(t){return t.region==='eu'||t.z<12?0:t.z>=15?10:t.z===14?20:50;}
function segments(v,level){
 // Corner order NW, NE, SE, SW. Intersections use linear interpolation; no data => no line.
 if(v.some(x=>!Number.isFinite(x)||x===NA))return [];
 const pts=[[0,0],[1,0],[1,1],[0,1]],cross=[];
 for(let i=0;i<4;i++){const j=(i+1)%4;if((v[i]<level)===(v[j]<level))continue;const k=(level-v[i])/(v[j]-v[i]);cross.push([i,[pts[i][0]+k*(pts[j][0]-pts[i][0]),pts[i][1]+k*(pts[j][1]-pts[i][1])]]);}
 if(cross.length===2)return [[cross[0][1],cross[1][1]]];
 if(cross.length!==4)return [];
 const center=v.reduce((s,x)=>s+x,0)/4;
 return (center>=level)===(v[0]>=level)?[[cross[0][1],cross[1][1]],[cross[2][1],cross[3][1]]]:[[cross[0][1],cross[3][1]],[cross[1][1],cross[2][1]]];
}
function terrainImage(t,lines){
 const k=t.id+'|'+lines;
 if(images.has(k)){const v=images.get(k);images.delete(k);images.set(k,v);return v;}
 const canvas=document.createElement('canvas');canvas.width=canvas.height=N;const ctx=canvas.getContext('2d');
 if(!ctx)throw Error('地形描画に非対応');
 const data=ctx.createImageData(N,N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=y*N+x,h=t.cm[i];if(h===NA)continue;
  const p=gradient(t,x,y),s=p?.length?clamp(.68+.43*Math.max(0,(.5*p[0]-.5*p[1]+.7071)/Math.hypot(p[0],p[1],1)),.65,1.13):.985;
  const c=color(h/100);for(let j=0;j<3;j++)data.data[i*4+j]=Math.round(clamp(c[j]*s,0,255));data.data[i*4+3]=255;
 }
 ctx.putImageData(data,0,0);
 const step=lines?contourStep(t)*100:0;
 if(step){
  ctx.beginPath();ctx.lineWidth=.65;ctx.strokeStyle='rgba(71,54,38,.62)';
  for(let y=0;y<N-1;y++)for(let x=0;x<N-1;x++){
   const i=y*N+x,v=[t.cm[i],t.cm[i+1],t.cm[i+N+1],t.cm[i+N]];
   if(v.includes(NA))continue;const min=Math.min(...v),max=Math.max(...v);
   for(let l=Math.floor(min/step+1)*step;l<=max;l+=step)for(const [a,b] of segments(v,l)){ctx.moveTo(x+.5+a[0],y+.5+a[1]);ctx.lineTo(x+.5+b[0],y+.5+b[1]);}
  }ctx.stroke();
 }
 const url=canvas.toDataURL('image/png');images.set(k,url);while(images.size>28)images.delete(images.keys().next().value);return url;
}
function sample(available,lon,y){
 const list=[...available].sort((a,b)=>b.z-a.z);
 for(const t of list){
  const r=rect(t);if(lon<r[0]||lon>=r[2]||y>r[3]||y<=r[1])continue;
  const x=clamp(Math.floor((lon-r[0])/span(t.z)*N),0,N-1),row=clamp(Math.floor((r[3]-y)/span(t.z)*N),0,N-1),h=t.cm[row*N+x];if(h===NA)continue;
  const g=gradient(t,x,row);return {h:h/100,source:SRC[t.source],z:t.z,res:spacing(t,row),slope:g?Math.atan(Math.hypot(...g))*180/Math.PI:null};
 }return null;
}
function draw(v){
 view={...v,center:[...v.center]};if(!layer)return;
 if($('options')?.open)controls();
 const info=$('terrain-info'),toggle=$('terrain-toggle'),quick=$('terrain-quick');
 toggle.setAttribute('aria-pressed',String(enabled));quick.setAttribute('aria-pressed',String(enabled));info.hidden=!enabled;
 $('atlas').classList.toggle('terrain-on',enabled);
 if(!enabled){if(nodes.size){layer.replaceChildren();nodes.clear();signature='';}return;}
 const live=$('atlas').classList.contains('online-map-active')||$('atlas').classList.contains('eu-vector-active'),anchor=live?$('pref-fill'):$('offline-vector-layer');
 if(layer.nextElementSibling!==anchor)$('atlas').insertBefore(layer,anchor);
 layer.setAttribute('opacity',live?'.78':'1');
 const box=viewRect(v),all=[...tiles.values()].filter(t=>t.region===v.region&&intersects(rect(t),box)&&span(t.z)*v.scale>=3);
 const nearby=all.sort((a,b)=>a.z-b.z||Math.hypot((rect(a)[0]+rect(a)[2])/2-v.center[0],(rect(a)[1]+rect(a)[3])/2-v.center[1])-Math.hypot((rect(b)[0]+rect(b)[2])/2-v.center[0],(rect(b)[1]+rect(b)[3])/2-v.center[1]));
 const visible=nearby.slice(0,24),sig=revision+'|'+contour+'|'+visible.map(t=>t.id).join(',');
 if(sig!==signature){
  signature=sig;layer.replaceChildren();nodes.clear();
  for(const t of visible){
   try{const image=svg('image',{href:terrainImage(t,contour),'preserveAspectRatio':'none','pointer-events':'none'});layer.append(image);nodes.set(t.id,image);}
   catch{/* Failed raster creation stays absent, never rendered as zero. */}
  }
 }
 for(const t of visible){const n=nodes.get(t.id);if(!n)continue;const r=rect(t);for(const [k,val] of Object.entries({x:v.width/2+(r[0]-v.center[0])*v.scale,y:v.height/2-(r[3]-v.center[1])*v.scale,width:span(t.z)*v.scale,height:span(t.z)*v.scale}))n.setAttribute(k,String(val));}
 const displayed=visible.filter(t=>nodes.has(t.id)),s=sample(displayed,v.center[0],v.center[1]),c=hooks?.selected?.(),cs=c&&(c.group===3?'eu':'jp')===v.region?sample([...tiles.values()].filter(t=>t.region===v.region),c.lon,merc(c.lat)):null;
 const note=$('terrain-readout');
 const fmt=s=>Math.round(s.h).toLocaleString('ja-JP')+' m（'+s.source+'・画素間隔 約'+Math.max(1,Math.round(s.res)).toLocaleString('ja-JP')+' m）';
 let line=displayed.length?(s?'中心標高 約 '+fmt(s):'中心標高：未収録・欠測'):'この範囲の地形は未保存';
 if(cs)line+=' ／ '+c.name+' 約 '+fmt(cs);
 if(s?.slope!=null&&s.z>=12)line+=' ／ 中心付近の推定傾斜 '+Math.round(s.slope)+'°';
 if(s&&span(s.z)*v.scale/N>3)line+=' ／ データ解像度以上に拡大中';
 if(note.textContent!==line)note.textContent=line;
 const coverage=$('terrain-coverage');
 const kinds=[...new Set(displayed.map(t=>SRC[t.source]))],steps=[...new Set(displayed.map(contourStep).filter(Boolean))].sort((a,b)=>a-b);
 const label=displayed.length?('表示：'+kinds.join(' / ')+'。'+(contour&&steps.length?'等高線 '+steps.join(' / ')+' m。':'')+(displayed.some(t=>t.region==='eu')?'全球版の概観用。':'')+(all.length>24?'一部タイルは表示上限で省略。':'')+' 無色部分は地形未収録・欠測の場合があります。'):'地形を表示するには事前保存が必要です。';
 if(coverage.textContent!==label)coverage.textContent=label;
}
function init(b){
 hooks=b;layer=svg('g',{id:'terrain-layer','pointer-events':'none','aria-hidden':'true'});$('atlas').insertBefore(layer,$('offline-vector-layer'));
 const toggle=el('button','地形',{type:'button',id:'terrain-toggle','aria-pressed':'false'}),quick=el('button','地形表示',{type:'button',id:'terrain-quick','aria-pressed':'false'});
 const toggleAction=()=>setEnabled(!enabled);toggle.onclick=quick.onclick=toggleAction;$('quick-filters').append(quick);
 $('map-footer').insertBefore(toggle,$('scale'));
 const info=el('section',null,{id:'terrain-info','aria-label':'地形凡例'});info.hidden=true;
 const row=el('div',null,{class:'terrain-top'}),legend=el('div',null,{class:'terrain-legend','aria-label':'標高の色分け'});
 const labels=['50m未満','50–200','200–500','500–1000','1000–2000','2000m以上'];
 for(let i=0;i<PALETTE.length;i++){const item=el('span',null,{class:'terrain-band'});item.append(el('i',null,{class:'terrain-swatch terrain-band-'+i,'aria-hidden':'true'}),el('span',labels[i]));legend.append(item);}
 const settings=el('button','地形を保存',{type:'button',id:'terrain-open'});settings.onclick=()=>{$('settings').click();const c=hooks?.selected?.();$('terrain-target').value=c&&(c.group===3?'eu':'jp')===view?.region?'castle':'view';controls();panel.scrollIntoView({block:'start'});};
 row.append(el('strong','標高・陰影起伏'),settings);
 info.append(row,legend,el('p','',{id:'terrain-readout'}),el('p','',{id:'terrain-coverage'}),el('a','出典：国土地理院の標高タイルを加工',{href:'https://maps.gsi.go.jp/development/ichiran.html',target:'_blank',rel:'noopener noreferrer'}));
 $('map-footer').after(info);
 panel=el('section',null,{id:'terrain-panel',class:'v5-settings'});
 panel.append(el('h3','地形のオフライン保存'),el('p','国土地理院の実際の標高データから段彩・陰影・等高線を計算します。日本は通常DEM10B、城の周辺はDEM5A/B/Cを優先し、未整備時はDEM10Bを使用。欧州は全球版DEMGMの概観用です。海や欠測を0mとみなしません。拡大しても元の精度は上がりません。'));
 const select=el('select',null,{id:'terrain-target','aria-label':'地形を保存する範囲'});select.append(el('option','現在の地図範囲（表示縮尺に合わせる）',{value:'view'}),el('option','選択中の城の周辺（高解像度優先）',{id:'terrain-castle-option',value:'castle'}));select.onchange=controls;
 const check=el('input',null,{type:'checkbox',id:'terrain-contours'});check.checked=contour;check.onchange=()=>{contour=check.checked;try{localStorage.setItem('castle.terrain.contour',contour?'1':'0')}catch{}signature='';hooks?.redraw();};
 const label=el('label',' 等高線を表示（詳細データのみ）');label.prepend(check);
 const download=el('button','地形を取得・保存',{type:'button',id:'terrain-save',class:'primary'}),cancel=el('button','中止',{type:'button',id:'terrain-cancel'}),clear=el('button','保存した地形を全削除',{type:'button',id:'terrain-clear'});download.onclick=save;cancel.onclick=()=>abort?.abort();
 clear.onclick=async()=>{if(abort||!confirm('保存した標高データだけを削除しますか？ 城・訪問記録・道路等の保存地図は削除されません。'))return;try{await tx('readwrite',s=>s.clear());tiles.clear();images.clear();revision++;controls();say('標高データを削除しました。');hooks?.redraw();}catch{say('地形を削除できませんでした。');}};
 const actions=el('div',null,{class:'actions'});actions.append(download,cancel,clear);
 panel.append(select,label,actions,el('p','',{id:'terrain-count'}),el('p','保存領域を確認中…',{id:'terrain-status',role:'status','aria-live':'polite'}),el('p','※標高・傾斜・等高線は数値モデルの近似値です。登城路の安全性や歩行経路は判定しません。データ取得は明示操作のみ。'),el('a','国土地理院：PNG標高タイルの仕様',{href:'https://maps.gsi.go.jp/development/demtile.html',target:'_blank',rel:'noopener noreferrer'}));
 document.querySelector('.online-map-settings').append(panel);
 window.addEventListener('online',controls);window.addEventListener('offline',()=>{abort?.abort();controls();});window.addEventListener('pagehide',()=>abort?.abort());
 controls();load();
}
window.CASTLE_TERRAIN={init,draw,decodeRGB,unfilter,pngParts,rgbToElev,layout,castleTiles,rect,pointTile,merc,lat,spacing,gradient,sample,segments,contourStep,validTile,NA};
})();
