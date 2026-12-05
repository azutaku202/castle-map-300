'use strict';
(()=>{
const $=id=>document.getElementById(id);let version='',dismissed='',busy=false,lastCheck=0,latest='';
const valid=v=>typeof v==='string'&&/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(v);
function newer(a,b){if(!valid(a)||!valid(b))return false;const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]>y[i];}return false;}
function display(){const root=$('startup-update');const show=newer(latest,version)&&dismissed!==latest;root.hidden=!show;if(show){$('startup-update-title').textContent='アップデートしますか？';$('startup-update-message').textContent=`Ver.${version} → Ver.${latest}（記録は維持）`;}}
function autoAllowed(nav=navigator,mode=$('info-sync-mode')?.value){const c=nav.connection||nav.mozConnection||nav.webkitConnection;return mode==='wifi'&&nav.onLine===true&&!c?.saveData&&['wifi','ethernet'].includes(c?.type);}
async function check(force=false){if(busy||!autoAllowed()||document.hidden||!isSecureContext||location.protocol==='file:')return;if(!force&&Date.now()-lastCheck<30000)return;lastCheck=Date.now();busy=true;const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),6000);try{const u=new URL('version.json',location.href);u.searchParams.set('check',String(Date.now()));const r=await fetch(u,{cache:'no-store',credentials:'same-origin',redirect:'error',signal:ctrl.signal});if(!r.ok)throw Error('manifest unavailable');const j=await r.json();if(!valid(j.version))throw Error('invalid manifest');latest=j.version;display();}catch{/* Existing notice stays visible; failure is not a claim of current version. */}finally{busy=false;clearTimeout(t)}}
function init(v){version=v;$('startup-update-go').onclick=()=>{if(!newer(latest,version))return;location.assign('./update.html?start=1');};$('startup-update-later').onclick=()=>{dismissed=latest;display();};$('info-sync-mode')?.addEventListener('change',()=>{if(autoAllowed())check(true);});window.addEventListener('online',()=>check(true));window.addEventListener('pageshow',()=>check());document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});check(true);}
window.CASTLE_STARTUP_UPDATE={init,check,newer,autoAllowed};
})();
