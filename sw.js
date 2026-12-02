'use strict';
const PREFIX='shiro-archive:'+self.registration.scope+':';
const CACHE=PREFIX+'v4.0.0';
const ASSETS=['./','./index.html','./style.css','./app.js','./data.js','./coast.js','./extras.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const allowed=new Set(ASSETS.map(s=>new URL(s,self.location.href).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request;if(r.method!=='GET'||!allowed.has(r.url))return;event.respondWith(caches.open(CACHE).then(async c=>{const stored=await c.match(r);if(stored)return stored;return fetch(r)}));});
