import { getDictionary } from "../content/dictionary";
import {
  CAMPAIGNS,
  SEASON_STORAGE_KEY,
  SUMMER_WINDOW,
  YEARLY_BOUND_LIMIT,
} from "../content/season";
import type { Campaign, Locale, SeasonalSlot } from "../content/types";

/*
 * The seasonal pre-paint script (#6, #25). A synchronous inline <script> at
 * the end of <body> — after every [data-seasonal] node, before Next's
 * hydration scripts — that swaps the five campaign strings before first
 * paint.
 *
 * The server renders regular copy only; the campaign strings exist solely
 * inside this script's payload, so a no-JS visitor never sees them. The
 * script:
 *
 *   1. Reads sessionStorage[SEASON_STORAGE_KEY]; 'regular' means opted out.
 *   2. Computes the Brussels YYYYMMDD via Intl (fail-closed to "regular")
 *      and picks the first discovery campaign whose window contains it.
 *   3. In a campaign and not opted out, swaps each [data-seasonal] node's
 *      text, and points each such link at the campaign's ctaHref.
 *   4. Sets html[data-season] to the campaign (or "regular") — the CSS that
 *      reveals the opt-out control keys off this attribute, never off React
 *      state.
 *   5. Delegates clicks on the opt-out button: writes sessionStorage,
 *      restores every node's regular text and href, sets
 *      data-season="regular", moves focus to the hero h1. No React
 *      re-render, no hydration mismatch.
 *
 * The windows and storage key are serialized from content/season.ts — the
 * same module the tests import — so they are never duplicated. The campaign
 * strings are serialized from the locale's dictionary; to stay inside the
 * 2 KB budget, a campaign carries only the strings that differ from the
 * first campaign's, and the script falls back to those.
 */

const SLOTS: readonly SeasonalSlot[] = [
  "cta.header",
  "hero.subhead",
  "cta.hero",
  "lieux.note",
  "contact.intro",
];

interface SeasonScriptProps {
  readonly locale: Locale;
}

export function SeasonScript({ locale }: SeasonScriptProps) {
  const dict = getDictionary(locale);
  const first = CAMPAIGNS[0].campaign;

  const strings = {} as Record<Campaign, Partial<Record<SeasonalSlot, string>>>;
  for (const { campaign } of CAMPAIGNS) {
    const own: Partial<Record<SeasonalSlot, string>> = {};
    for (const slot of SLOTS) {
      const text = dict.seasonal[slot][campaign];
      if (campaign === first || text !== dict.seasonal[slot][first]) {
        own[slot] = text;
      }
    }
    strings[campaign] = own;
  }
  // A campaign whose buttons keep the regular #contact target carries 0,
  // and the script leaves their href alone.
  const windows = CAMPAIGNS.map((w) => [
    w.start,
    w.end,
    w.campaign,
    w.ctaHref === "#contact" ? 0 : w.ctaHref,
  ]);

  // The inline script, kept small (2 KB raw budget, #11). No transpilation,
  // no imports — a single IIFE that runs synchronously during parsing.
  const script = `(function(){var Z=${JSON.stringify(SUMMER_WINDOW.timeZone)},K=${JSON.stringify(SEASON_STORAGE_KEY)},L=${YEARLY_BOUND_LIMIT},C=${JSON.stringify(windows)},S=${JSON.stringify(strings)},F=${JSON.stringify(first)},D=document,E=D.documentElement,s="regular",h,i,u="numeric";
try{if(sessionStorage.getItem(K)!==s){var p=new Intl.DateTimeFormat("en-US",{timeZone:Z,year:u,month:u,day:u}).formatToParts(new Date()),v={};for(i=0;i<p.length;i++)v[p[i].type]=+p[i].value;var n=v.year*L+v.month*100+v.day;for(i=0;i<C.length;i++){var w=C[i],x=w[0]<L?n%L:n;if(x>=w[0]&&x<=w[1]){s=w[2];h=w[3];break}}}}catch(e){s="regular"}
var N=D.querySelectorAll("[data-seasonal]"),R=[];
for(i=0;i<N.length;i++){var o=N[i],k=o.getAttribute("data-seasonal");R[i]=[o.textContent,o.getAttribute("href")];if(s!=="regular"){o.textContent=S[s][k]||S[F][k];if(h&&R[i][1])o.setAttribute("href",h)}}
E.setAttribute("data-season",s);
D.addEventListener("click",function(e){if(!(e.target.closest&&e.target.closest("[data-optout] button")))return;try{sessionStorage.setItem(K,"regular")}catch(r){}for(var j=0;j<N.length;j++){N[j].textContent=R[j][0];if(R[j][1])N[j].setAttribute("href",R[j][1])}E.setAttribute("data-season","regular");var t=D.querySelector("h1[tabindex='-1']");if(t)t.focus()})})();`;

  return (
    <script dangerouslySetInnerHTML={{ __html: script }} data-season-script />
  );
}
