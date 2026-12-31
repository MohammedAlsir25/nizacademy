/* NiZ PWA Phase 0 — install prompt at value moments only. Live 2026-12-31.
   Config: <script src="/pwa.js" data-site="academy|jobs|cv" defer></script>
   Value moment: window.nizPwaValueMoment("lesson1_complete"|"alert_preview"|"ats_result")
   or document.dispatchEvent(new CustomEvent("niz:value-moment",{detail:{moment:"..."}}))
   No push, no background sync. Dismiss = 30-day cooldown. GA via existing
   consent-gated trackers only (Jobs window.nizGa.track, CV window.NiZTrack,
   Academy window.nizPwaTrack set by PwaInstall.tsx). */
(function(){
"use strict";
var script=document.currentScript;
var SITE=(script&&script.dataset.site)||"academy";
var COPY={
 academy:{en:{h:"Add NiZ Academy to your home screen",b:"Pick up Lessons 1–3 in one tap. No app store, no extra download."},
          ar:{h:"أضف NiZ Academy إلى شاشتك الرئيسية",b:"تابع الدروس 1–3 بنقرة واحدة. بلا متجر تطبيقات وبلا تنزيل إضافي."}},
 jobs:{en:{h:"Add NiZ Jobs to your home screen",b:"Check new Gulf & remote roles in one tap. No app store, no extra download."},
       ar:{h:"أضف NiZ Jobs إلى شاشتك الرئيسية",b:"تابع الوظائف الجديدة في الخليج وعن بُعد بنقرة واحدة. بلا متجر تطبيقات وبلا تنزيل إضافي."}},
 cv:{en:{h:"Add NiZ CV to your home screen",b:"Keep your ATS check one tap away for the next application. No app store, no extra download."},
     ar:{h:"أضف NiZ CV إلى شاشتك الرئيسية",b:"اجعل فحص ATS على بعد نقرة واحدة لطلبك التالي. بلا متجر تطبيقات وبلا تنزيل إضافي."}}
};
var UI={en:{install:"Add to home screen",later:"Not now",close:"Dismiss",
  ios:"Tap Share, then “Add to Home Screen”."},
 ar:{install:"أضف إلى الشاشة الرئيسية",later:"ليس الآن",close:"إغلاق",
  ios:"اضغط «مشاركة» ثم «إضافة إلى الشاشة الرئيسية»."}};
var DISMISS_KEY="niz-pwa-dismissed-"+SITE, COOLDOWN=30*24*60*60*1000;
var deferred=null, shown=false, pendingMoment=null;
function lang(){return document.documentElement.lang==="ar"?"ar":"en";}
function standalone(){return window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;}
function track(name,params){
  try{
    if(typeof window.nizPwaTrack==="function")return window.nizPwaTrack(name,params||{});
    if(window.nizGa&&typeof window.nizGa.track==="function")return window.nizGa.track(name,params||{});
    if(typeof window.NiZTrack==="function")return window.NiZTrack(name,params||{});
  }catch(e){}
  return false;
}
function dismissedRecently(){
  try{var t=Number(localStorage.getItem(DISMISS_KEY)||0);return t&&Date.now()-t<COOLDOWN;}catch(e){return false;}
}
function rememberDismiss(){try{localStorage.setItem(DISMISS_KEY,String(Date.now()));}catch(e){}}
function isIosSafari(){
  var ua=navigator.userAgent;
  var ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  var safari=/Safari/.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return ios&&safari;
}
function dismiss(moment,promptType,via){
  rememberDismiss();hide();
  track("pwa_install_dismissed",{prompt_type:promptType,moment:moment,method:via});
}
function hide(){var el=document.getElementById("niz-pwa-card");if(el)el.remove();shown=false;}
function show(moment){
  if(shown||standalone()||dismissedRecently())return;
  /* Never stack on the cookie-consent banner: wait for the decision. */
  var bannerVisible=function(){var b=document.querySelector(".niz-ga-banner,[data-testid='ga-consent-banner']");
    if(!b||b.hidden)return false;
    var cs=getComputedStyle(b);return cs.display!=="none"&&cs.visibility!=="hidden"&&b.getClientRects().length>0;};
  if(bannerVisible()){
    pendingMoment=moment;
    var wait=setInterval(function(){
      if(!bannerVisible()){
        clearInterval(wait);
        if(pendingMoment){var m=pendingMoment;pendingMoment=null;show(m);}
      }
    },600);
    setTimeout(function(){clearInterval(wait);},120000);
    return;
  }
  var promptType=deferred?"native":(isIosSafari()?"ios_instructions":null);
  if(!promptType){pendingMoment=moment;return;} /* wait for beforeinstallprompt */
  shown=true;
  var l=lang(),c=(COPY[SITE]||COPY.academy)[l],u=UI[l];
  var card=document.createElement("section");
  card.id="niz-pwa-card";card.setAttribute("role","dialog");
  card.setAttribute("aria-label",c.h);
  card.style.cssText="position:fixed;inset-inline:16px;bottom:16px;z-index:9998;max-width:520px;margin:0 auto;background:#fff;color:#0B0F14;border:1px solid #dbe4f2;border-radius:20px;box-shadow:0 18px 50px rgba(11,15,20,.28);padding:18px 20px;font:inherit";
  var iosHtml=promptType==="ios_instructions"
    ?'<p style="margin:10px 0 0;color:#3d4a63;font-size:15px;line-height:1.5"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-2px" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg> '+u.ios+'</p>':"";
  card.innerHTML='<button type="button" data-pwa-close aria-label="'+u.close+'" style="position:absolute;inset-inline-end:10px;top:8px;border:0;background:none;font-size:22px;line-height:1;cursor:pointer;color:#3d4a63;padding:8px">×</button>'
    +'<h2 style="margin:0 28px 6px 0;font-size:19px;line-height:1.3">'+c.h+'</h2>'
    +'<p style="margin:0;color:#3d4a63;font-size:15px;line-height:1.55">'+c.b+'</p>'+iosHtml
    +'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">'
    +(promptType==="native"?'<button type="button" data-pwa-install style="border:0;border-radius:999px;background:#D4F53C;color:#0B1A5C;font-weight:800;padding:12px 20px;cursor:pointer;font:inherit">'+u.install+'</button>':"")
    +'<button type="button" data-pwa-later style="border:1px solid #c9d4ea;border-radius:999px;background:#fff;color:#0B1A5C;font-weight:700;padding:12px 20px;cursor:pointer;font:inherit">'+u.later+'</button></div>';
  document.body.appendChild(card);
  track("pwa_install_prompt_shown",{prompt_type:promptType,moment:moment});
  card.querySelector("[data-pwa-close]").addEventListener("click",function(){dismiss(moment,promptType,"close");});
  card.querySelector("[data-pwa-later]").addEventListener("click",function(){dismiss(moment,promptType,"not_now");});
  var installBtn=card.querySelector("[data-pwa-install]");
  if(installBtn)installBtn.addEventListener("click",function(){
    if(!deferred)return;
    deferred.prompt();
    deferred.userChoice.then(function(choice){
      track(choice&&choice.outcome==="accepted"?"pwa_install_accepted":"pwa_install_dismissed",
        {prompt_type:"native",moment:moment,method:"native_prompt"});
      if(!choice||choice.outcome!=="accepted")rememberDismiss();
      deferred=null;hide();
    });
  });
}
window.addEventListener("beforeinstallprompt",function(e){
  e.preventDefault();deferred=e;
  if(pendingMoment){var m=pendingMoment;pendingMoment=null;show(m);}
});
window.addEventListener("appinstalled",function(){
  deferred=null;hide();track("pwa_installed",{prompt_type:"native"});
});
window.nizPwaValueMoment=function(moment){show(String(moment||"value_moment"));};
var onValueMoment=function(e){
  show(e&&e.detail&&e.detail.moment?String(e.detail.moment):"value_moment");
};
document.addEventListener("niz:value-moment",onValueMoment);
window.addEventListener("niz:value-moment",onValueMoment);
if(standalone()){
  try{
    if(!sessionStorage.getItem("niz-pwa-launch-sent")){
      sessionStorage.setItem("niz-pwa-launch-sent","1");
      track("pwa_launch_standalone",{prompt_type:"standalone"});
    }
  }catch(e){}
}
if("serviceWorker" in navigator&&(location.protocol==="https:"||/^(localhost|127\.0\.0\.1)$/.test(location.hostname))){
  var register=function(){navigator.serviceWorker.register("/sw.js",{scope:"/"}).catch(function(){});};
  if(document.readyState==="complete")register();
  else window.addEventListener("load",register);
}
})();
