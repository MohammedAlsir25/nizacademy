/* NiZ GA4 Academy — local preview, approval before live.
 One property/one stream G-NYKLR1QKDP, basic consent: tag not loaded until Accept.
 Host guard prod or ?niz_ga_debug=1 (internal). Allowlist only, no PII, no purchase. */
export const GA_ID="G-NYKLR1QKDP";
const PROD="nizacademy.vercel.app";
const DOMAINS=["nizacademy.vercel.app","nizjobs.vercel.app","nizcv.vercel.app"];
const ALLOW=new Set(["site","ui_language","theme","page_type","content_id","lesson_number","is_free_lesson","plan_id","currency","value","payment_mode","destination_site","link_location","traffic_type","debug_mode","method","items","prompt_type","moment"]);
const SLUG=/^[a-z0-9][a-z0-9_\-]{0,63}$/;
type P=Record<string,unknown>;
declare global{interface Window{dataLayer?:unknown[];gtag?:(...a:unknown[])=>void}}
let loaded=false, consent:string|null=null, defaults=false;
export function gaDebug(){if(typeof window==="undefined")return false;try{if(new URLSearchParams(location.search).get("niz_ga_debug")==="1"){sessionStorage.setItem("niz-ga-debug","1");return true}return sessionStorage.getItem("niz-ga-debug")==="1"}catch{return false}}
function hostOk(){return typeof window!=="undefined"&&(location.hostname===PROD||gaDebug())}
function lang(){return document.documentElement.lang==="ar"?"ar":"en"}
function theme(){return document.documentElement.getAttribute("data-theme")==="dark"?"dark":"light"}
function clean(p:P={}):P{const o:P={site:"academy",ui_language:lang(),theme:theme()};if(gaDebug()){o.debug_mode=true;o.traffic_type="internal"}for(const[k,v]of Object.entries(p)){if(!ALLOW.has(k))continue;if(k==="items"&&Array.isArray(v)){o.items=v.slice(0,20).filter((i:any)=>i&&SLUG.test(i.item_id||"")).map((i:any,idx:number)=>({item_id:i.item_id,index:idx,...(typeof i.price==="number"?{price:i.price}:{})}));continue}if(typeof v==="string"&&(SLUG.test(v)||v==="AED"||v==="USD"))o[k]=v;else if(typeof v==="number"&&isFinite(v))o[k]=v;else if(typeof v==="boolean")o[k]=v}return o}
function gtag(..._a:unknown[]){window.dataLayer=window.dataLayer||[];window.dataLayer.push(arguments)}
export function gaConsentState(){if(consent)return consent;try{consent=localStorage.getItem("niz-consent")}catch{}return consent}
export function gaDefaults(){if(defaults||typeof window==="undefined")return;defaults=true;gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",wait_for_update:500})}
export function loadGaTag(){gaDefaults();if(loaded||gaConsentState()!=="granted"||!hostOk())return false;loaded=true;gtag("consent","update",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});const s=document.createElement("script");s.async=true;s.dataset.nizGa="1";s.src="https://www.googletagmanager.com/gtag/js?id="+GA_ID;document.head.appendChild(s);gtag("js",new Date());gtag("set",clean());gtag("config",GA_ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,linker:{domains:DOMAINS,accept_incoming:true},...(gaDebug()?{debug_mode:true,traffic_type:"internal"}:{})});return true}
export function trackGa(name:string,p:P={}){if(gaConsentState()!=="granted"||!hostOk())return false;loadGaTag();if(!loaded)return false;gtag("event",name,clean(p));return true}
export function chooseGaConsent(v:"granted"|"denied"){consent=v;try{localStorage.setItem("niz-consent",v)}catch{}gaDefaults();if(v==="granted"){loadGaTag()}else{gtag("consent","update",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});document.cookie.split(";").forEach(c=>{const n=c.split("=")[0].trim();if(n==="_ga"||n.startsWith("_ga_")){document.cookie=n+"=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";document.cookie=n+"=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=."+location.hostname}})}window.dispatchEvent(new CustomEvent("niz-consent-change",{detail:v}))}
export function openCookieSettings(){window.dispatchEvent(new CustomEvent("niz-cookie-settings"))}
