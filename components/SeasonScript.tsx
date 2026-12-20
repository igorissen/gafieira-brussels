import { getDictionary } from "../content/dictionary";
import { SEASON_STORAGE_KEY, SUMMER_WINDOW } from "../content/season";
import type { Locale, SeasonalSlot } from "../content/types";

/*
 * The seasonal pre-paint script (#6, #25). A synchronous inline <script> at
 * the end of <body> — after every [data-seasonal] node, before Next's
 * hydration scripts — that swaps the five summer strings before first paint.
 *
 * The server renders regular copy only; the summer strings exist solely
 * inside this script's payload, so a no-JS visitor never sees them. The
 * script:
 *
 *   1. Reads sessionStorage[SEASON_STORAGE_KEY]; 'regular' means opted out.
 *   2. Computes Brussels MMDD via Intl (fail-closed to "regular").
 *   3. If summer and not opted out, swaps each [data-seasonal] node's text.
 *   4. Sets html[data-season] — the CSS that reveals the opt-out control
 *      keys off this attribute, never off React state.
 *   5. Delegates clicks on the opt-out button: writes sessionStorage,
 *      restores every node's regular text, sets data-season="regular",
 *      moves focus to the hero h1. No React re-render, no hydration mismatch.
 *
 * The window and storage key are serialized from content/season.ts — the
 * same module the tests import — so they are never duplicated. The summer
 * strings are serialized from the locale's dictionary.
 */

interface SeasonScriptProps {
  readonly locale: Locale;
}

export function SeasonScript({ locale }: SeasonScriptProps) {
  const dict = getDictionary(locale);

  const summer: Record<SeasonalSlot, string> = {
    "cta.header": dict.seasonal["cta.header"].summer,
    "hero.subhead": dict.seasonal["hero.subhead"].summer,
    "cta.hero": dict.seasonal["cta.hero"].summer,
    "lieux.note": dict.seasonal["lieux.note"].summer,
    "contact.intro": dict.seasonal["contact.intro"].summer,
  };

  // The inline script, kept small (2 KB gzip budget, #11). No transpilation,
  // no imports — a single IIFE that runs synchronously during parsing.
  const script = `(function(){
"use strict";
var W=${JSON.stringify(SUMMER_WINDOW)};
var K=${JSON.stringify(SEASON_STORAGE_KEY)};
var S=${JSON.stringify(summer)};
var season="regular";
try{
var optedOut=sessionStorage.getItem(K)==="regular";
var parts=new Intl.DateTimeFormat("en-US",{timeZone:W.timeZone,month:"numeric",day:"numeric"}).formatToParts(new Date());
var m=0,d=0;
for(var i=0;i<parts.length;i++){var t=parts[i].type;if(t==="month")m=+parts[i].value;else if(t==="day")d=+parts[i].value;}
var mmdd=m*100+d;
if(!optedOut&&mmdd>=W.start&&mmdd<=W.end)season="summer";
}catch(e){season="regular";}
var nodes=document.querySelectorAll("[data-seasonal]");
var regular={};
for(var i=0;i<nodes.length;i++){
var key=nodes[i].getAttribute("data-seasonal");
if(!(key in regular))regular[key]=nodes[i].textContent;
if(season==="summer"&&S[key])nodes[i].textContent=S[key];
}
document.documentElement.setAttribute("data-season",season);
document.addEventListener("click",function(e){
var btn=e.target.closest?e.target.closest("[data-optout] button"):null;
if(!btn)return;
try{sessionStorage.setItem(K,"regular");}catch(err){}
for(var i=0;i<nodes.length;i++){
var key=nodes[i].getAttribute("data-seasonal");
if(key in regular)nodes[i].textContent=regular[key];
}
document.documentElement.setAttribute("data-season","regular");
var h=document.querySelector("h1[tabindex='-1']");
if(h)h.focus();
});
})();`;

  return (
    <script dangerouslySetInnerHTML={{ __html: script }} data-season-script />
  );
}
