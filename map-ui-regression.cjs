'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{pathToFileURL}=require('node:url'),{spawnSync}=require('node:child_process');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'castle-map-ui-'));
async function checkMap(){
 const $=id=>document.getElementById(id),check=(x,msg)=>{if(!x)throw Error(msg)},pause=ms=>new Promise(r=>setTimeout(r,ms));
 const zoom=()=>Number($('atlas').dataset.zoom);
 async function settle(){await pause(80);await new Promise(requestAnimationFrame);await pause(40);}
 const near=(a,b)=>Math.abs(a-b)<=Math.max(1e-7,a*1e-6);
 function change(id,v){const n=$(id);n.value=v;n.dispatchEvent(new Event('change',{bubbles:true}));}
 function hex(s){const m=s.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);if(!m)throw Error('Unexpected color '+s);return '#'+m.slice(1,4).map(v=>Number(v).toString(16).padStart(2,'0')).join('');}
 function bg(el){while(el){const c=getComputedStyle(el).backgroundColor;if(c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')return hex(c);el=el.parentElement;}return '#ffffff';}
 function contrast(el,name){check(!!el,name+' missing');const fg=hex(getComputedStyle(el).color),b=bg(el),ratio=CASTLE_PREMIUM.contrast(fg,b);check(ratio>=4.49,name+' unreadable: '+fg+' / '+b+' ratio '+ratio);}
 try{
  for(let i=0;i<50&&!zoom();i++)await pause(100);
  check(zoom()>0,'actual app initialized');
  $('reset').click();await settle();const initial=zoom();
  const z=$('zoom-out'),r=z.getBoundingClientRect();
  check(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===z,'zoom-out hit target is covered');
  z.click();await settle();check(zoom()<initial,'zoom out decreases scale');
  const first=zoom();z.click();await settle();check(zoom()<first,'second zoom out');
  for(let i=0;i<12;i++){z.click();await settle();}
  check(z.disabled,'minimum zoom indicated');const min=zoom();$('zoom-in').click();await settle();check(zoom()>min,'zoom in from minimum');
  $('reset').click();await settle();const normal=zoom();
  const pin=document.querySelector('#pins .pin');check(!!pin,'pin exists');pin.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:0}));await settle();
  check(near(normal,zoom()),'pin selection changed zoom '+normal+' -> '+zoom());
  $('detail-open').click();await settle();check($('detail').open,'detail opens');$('detail').close();await settle();check(near(normal,zoom()),'detail close changed zoom');
  $('premium-extra-toggle').click();await settle();const extraZoom=zoom();CASTLE_PREMIUM.detail(CASTLE_PREMIUM_DATA[0]);await settle();check(near(extraZoom,zoom()),'additional castle selection changed zoom');$('premium-castle-detail').close();
  $('clear').click();await settle();$('reset').click();await settle();
  const atlas=$('atlas'),rect=atlas.getBoundingClientRect(),x=rect.left+rect.width*.45,y=rect.top+rect.height*.6;
  const pointer=(type,id,px,primary)=>atlas.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:id,pointerType:'touch',isPrimary:primary,clientX:px,clientY:y,buttons:type==='pointerup'?0:1,button:0}));
  const pre=zoom();pointer('pointerdown',31,x-60,true);pointer('pointerdown',32,x+60,false);pointer('pointermove',31,x-30,true);pointer('pointermove',32,x+30,false);await settle();check(zoom()<pre*.8,'pinch in failed to shrink');
  const shrunk=zoom();pointer('pointermove',32,x+50,false);await settle();check(zoom()>shrunk,'reverse pinch failed');pointer('pointerup',31,x-30,true);pointer('pointerup',32,x+50,false);
  $('full-map').click();await settle();const full=$('zoom-out').getBoundingClientRect();check(document.elementFromPoint(full.left+full.width/2,full.top+full.height/2)===$('zoom-out'),'full map zoom target covered');$('full-map').click();await settle();
  for(const theme of ['default','scroll','ink','night','forest','sakura'])for(const custom of [null,'#111111','#ffffff','#777777','#edc4c9','#253f95']){
   const p=CASTLE_PREMIUM.palette(theme,custom);
   for(const base of [p.paper,p.surface])for(const fg of [p.ink,p.muted,p.accent,p.warning])check(CASTLE_PREMIUM.contrast(fg,base)>=4.49,'palette '+theme+' '+custom);
   check(CASTLE_PREMIUM.contrast(p.onAccent,p.accent)>=4.49,'accent text '+theme);
  }
  for(const theme of ['default','night','scroll','ink','forest','sakura']){
   change('theme-mode','dark');change('premium-theme',theme);await settle();
   contrast($('zoom-in'),theme+' zoom');contrast(document.querySelector('.regions button[aria-pressed=true]'),theme+' region');contrast($('query'),theme+' search');
   const c=CASTLES[1];CASTLE_GUIDE.mount(c);$('detail').showModal();
   CASTLE_GUIDE.selectTab('museum');await settle();
   contrast(document.querySelector('#detail .guide-nav button[aria-selected=true]'),theme+' selected tab');
   const card=document.querySelector('#detail .guide-museum h4');if(card)contrast(card,theme+' facility name');$('detail').close();
   CASTLE_PEOPLE.open('アイヌの人々');await settle();contrast($('people-title'),theme+' dictionary');$('people-dialog').close();
  }
  change('premium-background','custom');change('premium-background-color','#101010');await settle();contrast($('zoom-in'),'custom dark zoom');contrast(document.querySelector('.regions button[aria-pressed=false]'),'custom dark inactive region');
  change('premium-background-color','#f5efb0');await settle();contrast($('query'),'custom light search');
  parent.postMessage({ok:true,width:innerWidth},'*');
 }catch(e){parent.postMessage({ok:false,width:innerWidth,error:String(e.stack||e)},'*');}
}
try{
 const base=pathToFileURL(__dirname+path.sep).href,html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
 const pre='<base href="'+base+'"><script>try{localStorage.clear()}catch{};Object.defineProperty(navigator,"onLine",{configurable:true,value:false});window.confirm=()=>true;</script>';
 fs.writeFileSync(path.join(dir,'frame.html'),html.replace('<head>','<head>'+pre).replace('</body>','<script>addEventListener("load",()=>('+checkMap.toString()+')())</script></body>'));
 fs.writeFileSync(path.join(dir,'index.html'),'<!doctype html><meta charset="utf-8"><pre id="result">WAIT</pre><script>const rows=[];addEventListener("message",e=>{if(!e.data||typeof e.data.ok!=="boolean")return;rows.push(e.data);if(rows.length===1)document.getElementById("result").textContent=rows.every(r=>r.ok)?"PASS: "+rows[0].width:JSON.stringify(rows)});</script><iframe width="390" height="740" src="frame.html"></iframe>');
 const chrome=process.env.CHROME_BIN||['google-chrome','chromium','chromium-browser'].find(c=>spawnSync(c,['--version'],{stdio:'ignore'}).status===0);if(!chrome)throw Error('Chromium not installed');
 const r=spawnSync(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--allow-file-access-from-files','--disable-background-timer-throttling','--run-all-compositor-stages-before-draw','--window-size=800,900','--virtual-time-budget=25000','--dump-dom',pathToFileURL(path.join(dir,'index.html')).href],{encoding:'utf8',timeout:65000,maxBuffer:8*1024*1024});
 const result=r.stdout?.match(/<pre id="result">([\s\S]*?)<\/pre>/)?.[1]||r.stderr||String(r.error);if(r.status!==0||!result.includes('PASS: 390'))throw Error('Map UI: '+result);
 console.log('PASS: actual app at 390px: zoom buttons, lower bound, normal and extra selection, pinch and reverse, full map controls, six themes and custom background contrast');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
