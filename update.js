"use strict";
(()=>{
 const $=id=>document.getElementById(id),button=$('update-check'),status=$('update-status'),bar=$('update-progress');
 const base=new URL('./',location.href),prefix='shiro-archive:'+base.href+':v',policyName='shiro-archive:'+base.href+':update-policy-v1',delay=ms=>new Promise(r=>setTimeout(r,ms));
 const say=s=>status.textContent=s;
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 $('display-mode').textContent=standalone?'ホーム画面版':'ブラウザ版';
 const validVersion=v=>typeof v==='string'&&/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(v);
 function workerVersion(){return new Promise(resolve=>{const w=navigator.serviceWorker?.controller;if(!w)return resolve(null);const ch=new MessageChannel();let done=false;const finish=v=>{if(done)return;done=true;clearTimeout(t);ch.port1.close();resolve(validVersion(v)?v:null)};const t=setTimeout(()=>finish(null),900);ch.port1.onmessage=e=>finish(e.data?.version);try{w.postMessage({type:'CASTLE_VERSION'},[ch.port2])}catch{finish(null)}})}
 function newer(a,b){if(!validVersion(a)||!validVersion(b))return false;const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false;}
 function verifyActiveRelease(version,signal){
 return new Promise(resolve=>{const worker=navigator.serviceWorker?.controller;if(!worker||signal?.aborted)return resolve({ok:false});const ch=new MessageChannel();let done=false;const finish=value=>{if(done)return;done=true;clearTimeout(timer);ch.port1.close();signal?.removeEventListener('abort',abort);resolve(value?.version===version&&value.ok===true?value:{ok:false});};const abort=()=>finish(null),timer=setTimeout(abort,90000);signal?.addEventListener('abort',abort,{once:true});ch.port1.onmessage=e=>finish(e.data);try{worker.postMessage({type:'CASTLE_REPAIR_RELEASE'},[ch.port2]);}catch{finish(null);}});
}

 function parseRelease(j){if(!j||!validVersion(j.version)||!Array.isArray(j.files)||j.files.length<5||j.files.length>256||new Set(j.files).size!==j.files.length||!j.files.includes('./')||!j.files.includes('./index.html')||!j.files.includes('./version.json')||!j.files.every(f=>typeof f==='string'&&(f==='./'||/^\.\/[A-Za-z0-9][A-Za-z0-9_.-]{0,80}$/.test(f))))throw Error('公開版の更新情報が不正です。');return j;}
 async function countFiles(j){const name=prefix+j.version;if(!await caches.has(name))return 0;const cache=await caches.open(name),keys=new Set((await cache.keys()).map(r=>r.url));return j.files.filter(f=>keys.has(new URL(f,base).href)).length;}
 async function cleanupStatus(version,policy){try{const r=await policy.match(new URL('__castle_cleanup_receipt__',base).href),x=r?await r.json():null;if(x?.version!==version)return '';if(!x.verified)return ' 旧版の整理は保留しました。';if(x.failed)return ' 旧版の整理は一部失敗しました。';return ' 旧版 '+x.oldVersions+'世代・余分なファイル '+x.obsoleteFiles+'件を整理しました。';}catch{return '';}}
 async function current(){const v=await workerVersion();$('current-version').textContent='現在の稼働版：'+(v?'v'+v:'旧版、または未保存');return v;}
 async function check(){if(button.disabled)return;button.disabled=true;bar.value=0;let failure=null,approval=null,policy=null;try{
  if(!navigator.onLine)throw Error('通信できる場所で開いてください。');
  if(!isSecureContext||!('serviceWorker'in navigator)||!('caches'in window))throw Error('この環境では更新できません。公開版を開いてください。');
  say('最新の公開バージョンを確認中…');const url=new URL('version.json',base);url.searchParams.set('t',String(Date.now()));
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);let j;try{const r=await fetch(url,{cache:'no-store',credentials:'same-origin',redirect:'error',signal:ctrl.signal});if(!r.ok)throw Error('公開版を取得できません（'+r.status+'）。');j=parseRelease(await r.json());}finally{clearTimeout(timer);}$('latest-version').textContent='公開版：v'+j.version;bar.max=j.files.length;
  const activeVersion=await current();if(activeVersion&&newer(activeVersion,j.version))throw Error('公開版が稼働版より古いため更新しません。');
  policy=await caches.open(policyName);if(activeVersion===j.version){say('現行版の全ファイルを再検証中…');const result=await verifyActiveRelease(j.version);if(!result.ok)throw Error('現行版の再検証・修復に失敗しました。');bar.value=bar.max;say('v'+j.version+' 全ファイル検証済み・修復 '+result.repaired+'件。');button.textContent='更新確認済み';try{await policy.put(new URL('__castle_info_update__',base).href,new Response(JSON.stringify({version:j.version,until:Date.now()+600000})));}catch{}if(new URLSearchParams(location.search).get('start')==='1')location.replace(base.href);return;}
  approval={version:j.version,until:Date.now()+600000,nonce:Math.random().toString(36).slice(2)};await policy.put(new URL('__castle_update_approval__',base).href,new Response(JSON.stringify(approval)));
  const reg=await navigator.serviceWorker.register(new URL('sw.js',base),{scope:base.href,updateViaCache:'none'});
  const begin=Date.now();reg.update().catch(e=>{failure=e});
  while(Date.now()-begin<120000){const active=await current(),n=await countFiles(j);bar.value=n;say('v'+j.version+' を保存・検証中：'+n+' / '+j.files.length+' ファイル');
   if(active===j.version&&n===j.files.length){try{await policy.put(new URL('__castle_info_update__',base).href,new Response(JSON.stringify({version:j.version,until:Date.now()+600000})));}catch{}say('v'+j.version+' 更新完了。'+(await cleanupStatus(j.version,policy))+' アプリに戻ると城・資料館・代表画像の情報も更新します。');bar.value=bar.max;button.textContent='更新確認済み';$('current-version').textContent='現在の稼働版：v'+active;if(new URLSearchParams(location.search).get('start')==='1')location.replace(base.href);return;}
   if(failure&&!reg.installing&&!reg.waiting)throw Error('新版の取得に失敗しました。公開設定・通信状態を確認してください。');
   await delay(700);
  }throw Error('更新完了を確認できませんでした。再試行してください。');
 }catch(e){say('更新確認：'+(e.message||String(e))+' 保存済みの訪問記録は削除していません。');}finally{if(approval&&policy)try{const key=new URL('__castle_update_approval__',base).href,r=await policy.match(key),x=r&&await r.json();if(x?.nonce===approval.nonce&&x.version===approval.version)await policy.delete(key);}catch{}button.disabled=false;}}
 button.addEventListener('click',check);current();if(new URLSearchParams(location.search).get('start')==='1')check();
})();
