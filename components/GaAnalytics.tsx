"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import {useLang} from "@/lib/i18n";
import {chooseGaConsent,gaConsentState,gaDefaults,loadGaTag,trackGa} from "@/lib/ga4";
const sent=new Set<string>();
function pageType(p:string){if(p==="/")return"home";if(p==="/pricing")return"pricing";if(p==="/courses")return"courses";if(/lesson\/1$/.test(p))return"lesson";if(p.startsWith("/courses/"))return"course";return p.replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")||"page"}
export function GaAnalytics(){const pathname=usePathname()||"/";const{lang,t}=useLang();const[show,setShow]=useState(false);
 useEffect(()=>{gaDefaults();const c=gaConsentState();if(c==="granted")loadGaTag();else if(c===null)setShow(true);
  const open=()=>setShow(true);window.addEventListener("niz-cookie-settings",open);
  const cross=(e:MouseEvent)=>{const a=(e.target as HTMLElement).closest?.("a") as HTMLAnchorElement|null;if(!a)return;const h=a.hostname;if(h==="nizjobs.vercel.app"||h==="nizcv.vercel.app")trackGa("cross_site_click",{destination_site:h.startsWith("nizjobs")?"jobs":"cv",link_location:a.closest("header")?"header":a.closest("footer")?"footer":"body"})};
  document.addEventListener("click",cross);return()=>{window.removeEventListener("niz-cookie-settings",open);document.removeEventListener("click",cross)}},[]);
 useEffect(()=>{const key=pathname;if(sent.has(key))return;if(trackGa("page_view",{page_type:pageType(pathname)}))sent.add(key)},[pathname,show]);
 const choose=(v:"granted"|"denied")=>{chooseGaConsent(v);setShow(false);if(v==="granted"&&!sent.has(pathname)){if(trackGa("page_view",{page_type:pageType(pathname)}))sent.add(pathname)}};
 if(!show)return null;
 return(<div data-testid="ga-consent-banner" role="region" aria-label={t("cookieTitle")} className="fixed bottom-4 inset-x-4 z-[90] mx-auto max-w-[720px] rounded-2xl border border-black/10 bg-white p-4 shadow-2xl dark:bg-[#0B1A5C] sm:p-5" style={{forcedColorAdjust:"none"}}>
  <strong className="block text-base font-extrabold text-[#0B0F14] dark:text-white">{t("cookieTitle")}</strong>
  <p className="mt-1 text-sm leading-relaxed text-[#3d4a63] dark:text-white/85">{t("cookieBody")}</p>
  <div className="mt-3 flex flex-wrap gap-2">
   <button type="button" data-testid="ga-consent-accept" onClick={()=>choose("granted")} className="min-h-[44px] rounded-full bg-[#D4F53C] px-5 font-bold text-[#2246DD]">{t("cookieAccept")}</button>
   <button type="button" data-testid="ga-consent-reject" onClick={()=>choose("denied")} className="min-h-[44px] rounded-full border border-black/20 px-5 font-bold text-[#0B0F14] dark:border-white/40 dark:text-white">{t("cookieReject")}</button>
  </div></div>)}
