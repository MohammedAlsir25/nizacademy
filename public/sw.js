/* NiZ academy service worker — Phase 0 (live 2026-12-31).
   Offline shell only. NEVER caches: auth, checkout/payment, /api/, admin,
   CV documents or any non-GET / cross-origin / query-string request.
   HTML is network-first and never stored (prices, gating, account state
   stay fresh); offline navigations get /offline.html.
   No push handler, no background sync (deliberate — no half-built push). */
"use strict";
var CACHE="niz-academy-shell-v1";
var PRECACHE=["/offline.html","/icon-192.png","/icon-512.png","/icon-maskable-512.png","/apple-icon"];
var NEVER=/^\/(api|auth|admin|signin|signup|checkout|forgot-password|reset-password|verify)(\/|$)/;
var STATIC=/\.(?:css|js|png|jpg|jpeg|svg|webp|ico|woff2)$/;
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.add("/offline.html").then(function(){
      return Promise.all(PRECACHE.filter(function(u){return u!=="/offline.html";})
        .map(function(u){return c.add(u).catch(function(){});}));
    });
  }).then(function(){return self.skipWaiting();}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k.indexOf("niz-academy-")===0&&k!==CACHE;})
      .map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
function cacheable(response){
  return response&&response.status===200&&response.type==="basic"&&!response.headers.get("set-cookie");
}
function cacheFirst(request){
  return caches.open(CACHE).then(function(cache){
    return cache.match(request).then(function(hit){
      if(hit)return hit;
      return fetch(request).then(function(res){
        if(cacheable(res))cache.put(request,res.clone());
        return res;
      });
    });
  });
}
function staleWhileRevalidate(request){
  return caches.open(CACHE).then(function(cache){
    return cache.match(request).then(function(hit){
      var network=fetch(request).then(function(res){
        if(cacheable(res))cache.put(request,res.clone());
        return res;
      }).catch(function(){return hit;});
      return hit||network;
    });
  });
}
self.addEventListener("fetch",function(e){
  var request=e.request;
  if(request.method!=="GET")return;
  var url;
  try{url=new URL(request.url);}catch(err){return;}
  if(url.origin!==self.location.origin)return;      /* GA, fonts, CDNs, Ziina: untouched */
  if(NEVER.test(url.pathname))return;                /* auth/payment/api/admin: network only */
  if(url.pathname==="/checkout.js"||url.pathname==="/sw.js")return;
  if(request.mode==="navigate"){
    e.respondWith(fetch(request).catch(function(){
      return caches.match("/offline.html");
    }));
    return;
  }
  if(url.search)return;                              /* query strings: never stored */
  if(url.pathname.indexOf("/_next/static/")===0)return cacheFirst(request);
  if(STATIC.test(url.pathname))e.respondWith(staleWhileRevalidate(request));
});
