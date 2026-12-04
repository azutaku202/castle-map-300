'use strict';
/* OSM standard raster layer: visible viewport only. No offline tile packs or prefetch. */
(()=>{
const TILE_URL='https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const MAX_ZOOM=19, MIN_ZOOM=2, MAX_TILES=64;
const NS='http://www.w3.org/2000/svg';
const tileURL=t=>TILE_URL.replace('{z}',t.z).replace('{x}',t.x).replace('{y}',t.y);
// World units are degrees of longitude and the Web Mercator ordinate in degrees.
// This is exactly the projection used by the offline SVG and by every castle pin.
function layout(view){
 const {width:w,height:h,scale:s,center:c}=view;
 if(!Number.isFinite(w)||!Number.isFinite(h)||!Number.isFinite(s)||w<=0||h<=0||s<=0||!c?.every(Number.isFinite))return [];
 let z=Math.max(MIN_ZOOM,Math.min(MAX_ZOOM,Math.round(Math.log2(s*360/256))));
 let out=[];
 for(;z>=MIN_ZOOM;z--){
  const n=2**z,deg=360/n;
  const left=c[0]-w/(2*s),right=c[0]+w/(2*s),top=c[1]+h/(2*s),bottom=c[1]-h/(2*s);
  const minX=Math.floor((left+180)/deg),maxX=Math.ceil((right+180)/deg)-1;
  const minY=Math.max(0,Math.floor((180-top)/deg)),maxY=Math.min(n-1,Math.ceil((180-bottom)/deg)-1);
  if(maxY<minY||maxX<minX)return [];
  if((maxX-minX+1)*(maxY-minY+1)>MAX_TILES)continue;
  for(let iy=minY;iy<=maxY;iy++)for(let ix=minX;ix<=maxX;ix++){
   const x=((ix%n)+n)%n,y=iy;
   const px=w/2+(-180+ix*deg-c[0])*s,py=h/2-(180-y*deg-c[1])*s;
   out.push({key:`${z}/${ix}/${y}`,z,x,y,px,py,size:deg*s});
  }
  return out;
 }
 return [];
}
let active=false,view=null,layer=null,bridge=null,timer=0,signature='',nodes=new Map(),message='';
const $=id=>document.getElementById(id);
function clearNode(entry){clearTimeout(entry.timeout);entry.node.removeEventListener('load',entry.loaded);entry.node.removeEventListener('error',entry.failed);entry.node.removeAttribute('href');entry.node.remove();}
function clear(){clearTimeout(timer);timer=0;signature='';for(const e of nodes.values())clearNode(e);nodes.clear();}
function reflect(){
 if(!layer)return;
 $('atlas').classList.toggle('online-map-active',active);
 $('online-map-credit').hidden=!active;
 $('map-mode').textContent=active?'簡易地図に戻す':'詳細地図（通信）';$('map-mode').setAttribute('aria-pressed',String(active));
 $('online-map-switch').textContent=active?'オフライン地図に戻す':'オンライン詳細地図を使う';
 $('online-map-status').textContent=message||(active?'オンライン地図：表示中の範囲のみ取得します。':'オフライン地図：外部地図への通信なし。');
}
function stop(reason='',notify=false){const was=active;active=false;clear();message=reason;reflect();if(notify&&was&&reason)bridge?.notify(reason);if(was)bridge?.redraw();}
function toggle(){
 if(active){stop();return;}
 if(!navigator.onLine){message='通信できません。オフライン地図を使用します。';reflect();bridge?.notify(message);return;}
 if(location.protocol!=='https:'){message='詳細地図は公開HTTPS版で利用できます。';reflect();bridge?.notify(message);return;}
 active=true;message='詳細地図を取得しています。';reflect();bridge?.redraw();
}
function place(node,t){for(const [k,v] of Object.entries({x:t.px,y:t.py,width:t.size,height:t.size}))node.setAttribute(k,String(v));}
function fetchVisible(){
 timer=0;if(!active||!view||document.hidden)return;
 if(!navigator.onLine){stop('通信が切れたため、オフライン地図に戻しました。',true);return;}
 const desired=layout(view);
 if(!desired.length){stop('詳細地図を取得できない表示範囲です。',true);return;}
 for(const t of desired){if(nodes.has(t.key))continue;
  const node=document.createElementNS(NS,'image');node.setAttribute('preserveAspectRatio','none');node.setAttribute('pointer-events','none');place(node,t);
  const entry={node,timeout:0,ready:false};
  entry.loaded=()=>{if(!active||nodes.get(t.key)!==entry)return;clearTimeout(entry.timeout);entry.ready=true;if([...nodes.values()].every(e=>e.ready)){message='オンライン地図：表示中の範囲のみ取得します。';reflect();}};
  entry.failed=()=>{if(active&&nodes.get(t.key)===entry)stop('詳細地図の取得に失敗したため、オフライン地図に戻しました。',true);};
  nodes.set(t.key,entry);node.addEventListener('load',entry.loaded);node.addEventListener('error',entry.failed);entry.timeout=setTimeout(entry.failed,12000);
  // Normal browser HTTP caching is intentional. Do not add cache-busting parameters.
  layer.append(node);node.setAttribute('href',tileURL(t));
 }
}
function draw(v){view={...v,center:[...v.center]};if(!active)return;if(!navigator.onLine){stop('通信が切れたため、オフライン地図に戻しました。',true);return;}if(document.hidden)return;
 const desired=layout(view),keep=new Map(desired.map(t=>[t.key,t]));
 for(const [key,e] of nodes){const t=keep.get(key);if(!t){clearNode(e);nodes.delete(key);}else place(e.node,t);}
 const sig=desired.map(t=>t.key).join('|');
 if(sig!==signature||(!timer&&desired.some(t=>!nodes.has(t.key)))){signature=sig;clearTimeout(timer);timer=setTimeout(fetchVisible,200);}
}
function init(b){bridge=b;layer=$('online-tiles');$('map-mode').onclick=toggle;$('online-map-switch').onclick=toggle;
 window.addEventListener('offline',()=>stop('通信が切れたため、オフライン地図に戻しました。',true));
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);timer=0;}else if(active){signature='';bridge.redraw();}});
 window.addEventListener('pagehide',()=>{active=false;clear();reflect();});reflect();}
window.CASTLE_ONLINE={init,draw,isActive:()=>active,layout,tileURL};
})();
