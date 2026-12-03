'use strict';
const VERSION='5.0.0';
const PREFIX='shiro-archive:'+self.registration.scope+':';
const CACHE=PREFIX+'v'+VERSION;
const ASSETS=['./','./index.html','./style.css','./app.js','./data.js','./coast.js','./borders.js','./extras.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const allowed=new Set(ASSETS.map(s=>new URL(s,self.location.href).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 try{
  await c.addAll(ASSETS.map(a=>new Request(new URL(a,self.location.href),{cache:'reload'})));
  // Guard against publishing a mixed version of the HTML and program.
  const a=await c.match(new URL('./index.html',self.location.href).href),b=await c.match(new URL('./app.js',self.location.href).href),home=await c.match(new URL('./',self.location.href).href);
  if(!a||!b||!home||!(await a.text()).includes('name="castle-version" content="'+VERSION+'"')||!(await home.text()).includes('name="castle-version" content="'+VERSION+'"')||!(await b.text()).includes("const VERSION='"+VERSION+"'"))throw Error('Mixed deployment');
 }catch(e){await caches.delete(CACHE);throw e;}
})()));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE_UPDATE'&&typeof event.source?.url==='string'&&event.source.url.startsWith(self.registration.scope))event.waitUntil(self.skipWaiting());});
self.addEventListener('fetch',event=>{const r=event.request;if(r.method!=='GET'||!allowed.has(r.url))return;event.respondWith(caches.open(CACHE).then(async c=>{const stored=await c.match(r);if(stored)return stored;return fetch(r)}));});
