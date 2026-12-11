'use strict';
(()=>{
 const $=id=>document.getElementById(id),base=new URL('./',location.href),prefix='shiro-archive:'+base.href+':',policyName=prefix+'update-policy-v1',approval=new URL('__castle_update_approval__',base).href,infoMarker=new URL('__castle_info_update__',base).href;
 const delay=ms=>new Promise(r=>setTimeout(r,ms)),valid=v=>typeof v==='string'&&/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(v);
 const say=s=>$('status').textContent=s;
 const timeout=(p,ms,label)=>new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error(label+'：応答がありません')),ms);Promise.resolve(p).then(v=>{clearTimeout(t);resolve(v);},e=>{clearTimeout(t);reject(e);});});
 function workerVersion(w=navigator.serviceWorker?.controller){return new Promise(resolve=>{if(!w)return resolve(null);const ch=new MessageChannel();let done=false;const finish=v=>{if(done)return;done=true;clearTimeout(timer);ch.port1.close();resolve(valid(v)?v:null);};const timer=setTimeout(()=>finish(null),1000);ch.port1.onmessage=e=>finish(e.data?.version);try{w.postMessage({type:'CASTLE_VERSION'},[ch.port2]);}catch{finish(null);}});}
 function parse(j){if(!j||!valid(j.version)||!Array.isArray(j.files)||j.files.length<5||j.files.length>256||new Set(j.files).size!==j.files.length||!j.files.includes('./')||!j.files.includes('./index.html')||!j.files.includes('./version.json')||!j.files.every(f=>typeof f==='string'&&f.length<=256&&(f==='./'||/^\.\/(?:[A-Za-z0-9][A-Za-z0-9_.-]{0,80}\/)*[A-Za-z0-9][A-Za-z0-9_.-]{0,80}$/.test(f)))||!j.assets||typeof j.assets!=='object'||Array.isArray(j.assets))throw Error('公開版の更新情報が不正です');const names=j.files.filter(f=>f!=='./'&&f!=='./version.json').map(f=>f.slice(2));if(Object.keys(j.assets).length!==names.length||!names.every(n=>{const a=j.assets[n];return Object.prototype.hasOwnProperty.call(j.assets,n)&&a&&Number.isSafeInteger(a.bytes)&&a.bytes>=1&&a.bytes<=20000000&&typeof a.sha256==='string'&&/^[a-f0-9]{64}$/.test(a.sha256)}))throw Error('公開版の更新情報が不正です');return j;}
 async function latest(){const u=new URL('version.json',base);u.searchParams.set('recovery',String(Date.now()));const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),12000);try{const r=await fetch(u,{cache:'no-store',credentials:'same-origin',redirect:'error',signal:ctrl.signal});if(!r.ok)throw Error('公開情報 HTTP '+r.status);return parse(await r.json());}finally{clearTimeout(t);}}
 async function count(j){const name=prefix+'v'+j.version;if(!await caches.has(name))return 0;const c=await caches.open(name),keys=new Set((await c.keys()).map(r=>r.url));return j.files.filter(f=>keys.has(new URL(f,base).href)).length;}
 let running=false;
 async function check(){
  if(running)return;running=true;$('recover').disabled=true;$('open').hidden=true;let policy=null,approved=false,j=null;
  try{
   if(!isSecureContext||!navigator.serviceWorker||!window.caches)throw Error('この環境はオフライン更新に対応していません');
   if(navigator.onLine===false)throw Error('インターネットに接続してください');
   say('公開版と端末の保存済み版を照合中…');j=await latest();$('latest').textContent='公開版：Ver.'+j.version;$('progress').max=j.files.length;
   let active=await workerVersion();$('current').textContent='稼働版：'+(active?'Ver.'+active:'未確認');
   let n=await timeout(count(j),10000,'保存済みファイルの確認');$('progress').value=n;
   policy=await timeout(caches.open(policyName),10000,'更新設定を開く');
   if(active!==j.version||n!==j.files.length){
    say('アプリ本体を保存・検証中。写真の取得は行いません。');
    await timeout(policy.put(approval,new Response(JSON.stringify({version:j.version,until:Date.now()+600000}))),10000,'更新を承認');approved=true;
    const reg=await timeout(navigator.serviceWorker.register(new URL('sw.js',base),{scope:base.href,updateViaCache:'none'}),20000,'更新プログラムの登録');
    let err=null;const observe=w=>{if(w)w.addEventListener('statechange',()=>{if(w.state==='redundant')err=Error('新版の検証に失敗しました');});};observe(reg.installing);reg.addEventListener('updatefound',()=>observe(reg.installing),{once:true});if(!reg.installing&&!reg.waiting)reg.update().catch(e=>{err=e;});
    const until=Date.now()+125000;
    while(Date.now()<until){active=await workerVersion();n=await timeout(count(j),10000,'保存状態の確認');$('current').textContent='稼働版：'+(active?'Ver.'+active:'切り替え中');$('progress').value=n;say('Ver.'+j.version+'：'+n+' / '+j.files.length+' ファイル。'+(n===j.files.length?'稼働版の切り替えを確認中…':'保存・検証中…'));if(active===j.version&&n===j.files.length)break;if(err&&!reg.installing&&!reg.waiting)throw err;await delay(600);}
    if(active!==j.version||n!==j.files.length)throw Error('更新の完了を確認できませんでした。通信状態と公開版を確認して再試行してください');
   }
   // Recovery is app-only. Do not launch the 6505-site downloader automatically.
   try{await policy.delete(infoMarker);}catch{}
   try{sessionStorage.removeItem('castle-unified-sync-return');}catch{}
   $('progress').value=$('progress').max;say('Ver.'+j.version+' の保存・稼働確認が完了しました。記録はそのままです。');$('open').hidden=false;$('recover').textContent='再確認';
  }catch(e){say('更新できません：'+String(e?.message||e).slice(0,220)+'。訪問記録・地図は削除していません。');$('recover').textContent='再試行';}
  finally{if(approved&&policy)try{const r=await policy.match(approval),x=r&&await r.json();if(x?.version===j?.version)await policy.delete(approval);}catch{}running=false;$('recover').disabled=false;}
 }
 $('recover').addEventListener('click',check);
 workerVersion().then(v=>$('current').textContent='稼働版：'+(v?'Ver.'+v:'未確認'));
 latest().then(j=>$('latest').textContent='公開版：Ver.'+j.version).catch(e=>$('latest').textContent='公開版：'+String(e?.message||e).slice(0,100));
 if(new URLSearchParams(location.search).get('start')==='1')check();
})();
