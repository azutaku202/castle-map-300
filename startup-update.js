'use strict';
(()=>{
const $=id=>document.getElementById(id),KEY='castle.startup-update.auto.v2';let version='',dismissed='',busy=false,lastCheck=-Infinity,latest='',lastOK=0,enabled=true,ready=false,retry=30000,activeController=null;
const valid=v=>typeof v==='string'&&/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(v);
function newer(a,b){if(!valid(a)||!valid(b))return false;const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false;}
// The release manifest is small. Information packs retain their separate Wi-Fi preference.
function autoAllowed(nav=navigator,on=enabled){return on!==false&&nav.onLine!==false}
function status(t){const x=$('startup-update-status');if(x)x.textContent=t+(lastOK?' ／ 最終成功：'+new Date(lastOK).toLocaleString('ja-JP'):'')}
function display(){const root=$('startup-update');if(!root)return;const show=newer(latest,version)&&dismissed!==latest;root.hidden=!show;if(show){$('startup-update-title').textContent='アップデートがあります';$('startup-update-message').textContent='Ver.'+version+' → Ver.'+latest+'（アプリ・写真・資料・案内図を一括更新）'}}
async function check(force=false,manual=false){
 if(busy){if(manual){dismissed='';display();status('公開バージョンを確認中…');}return false;}
 if(!isSecureContext||location.protocol==='file:'){status('公開HTTPS版で確認できます。');return false}
 if(navigator.onLine===false){status('オフライン：通信回復時に再確認');return false}
 if(!manual&&(!autoAllowed()||document.hidden)){if(!enabled)status('自動確認はオフ');return false}
 if(!force&&Date.now()-lastCheck<retry)return false;
 lastCheck=Date.now();busy=true;status('公開バージョンを確認中…');
 const ctrl=new AbortController();activeController=ctrl;const timer=setTimeout(()=>ctrl.abort(),8000);
 try{
  const u=new URL('version.json',location.href);u.searchParams.set('check',String(Date.now()));
  const r=await fetch(u,{cache:'no-store',credentials:'same-origin',redirect:'error',signal:ctrl.signal});
  if(!r.ok)throw Error('manifest');const j=await r.json();
  if(!valid(j.version)||!Array.isArray(j.files)||!j.files.includes('./index.html')||!j.assets||!j.assets['index.html']?.sha256)throw Error('invalid manifest');
  latest=j.version;lastOK=Date.now();retry=60000;
  if(manual)dismissed='';
  display();
  status(newer(latest,version)?'新版 Ver.'+latest+' があります':latest===version?'最新バージョンです（Ver.'+version+'）':'公開版の反映状況を確認してください');
  return true;
 }catch(e){retry=30000;status('更新を確認できませんでした。保存済みの版を継続します。');return false}
 finally{busy=false;clearTimeout(timer);if(activeController===ctrl)activeController=null}
}
function init(v){if(ready)return;ready=true;version=v;try{enabled=localStorage.getItem(KEY)!=='off'}catch{}
 const toggle=$('startup-update-auto');if(toggle){toggle.checked=enabled;toggle.onchange=()=>{enabled=toggle.checked;try{localStorage.setItem(KEY,enabled?'on':'off')}catch{}if(enabled)check(true);else status('自動確認はオフ')}}
 const local=$('version-display');if(local)local.textContent='Ver.'+version;
 $('startup-update-go').onclick=()=>{if(!newer(latest,version))return;if(window.CASTLE_WIKI_LIVE?.startUnifiedUpdate){window.CASTLE_WIKI_LIVE.startUnifiedUpdate();return;}if(confirm('未保存の編集がないことを確認して、更新を開始しますか？ 保存済みの記録は維持します。'))location.assign('./update.html?start=1')};
 $('startup-update-later').onclick=()=>{dismissed=latest;display();status('Ver.'+latest+' はあとで更新できます。')};
 const manual=$('startup-update-recheck');if(manual)manual.onclick=()=>check(true,true);
 window.addEventListener('online',()=>check(true));window.addEventListener('pageshow',()=>check());window.addEventListener('focus',()=>check());document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 window.addEventListener('offline',()=>{activeController?.abort();status('オフライン：通信回復時に再確認')});
 // No polling while backgrounded; resume/focus and online events cover returning users.
 check(true);window.setInterval(()=>check(),180000);
 if(!enabled)status('自動確認はオフ');
}
window.CASTLE_STARTUP_UPDATE={init,check,newer,autoAllowed};
})();
