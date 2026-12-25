import { getDictionary } from "../content/dictionary";
import {
  CAMPAIGNS,
  SEASON_STORAGE_KEY,
  SUMMER_WINDOW,
  THEME_STORAGE_KEY,
  THEME_WINDOWS,
  YEARLY_BOUND_LIMIT,
} from "../content/season";
import type { Campaign, Locale, SeasonalSlot } from "../content/types";

/*
 * The seasonal pre-paint script (#6, #25). A synchronous inline <script> at
 * the end of <body> — after every [data-seasonal] node, before Next's
 * hydration scripts — that swaps the five campaign strings before first
 * paint and sets the seasonal axes on <html>.
 *
 * The server renders regular copy only; the campaign strings exist solely
 * inside this script's payload, so a no-JS visitor never sees them. The
 * script:
 *
 *   1. Computes the Brussels YYYYMMDD via Intl (fail-closed to "regular").
 *   2. Unless sessionStorage[SEASON_STORAGE_KEY] is 'regular' (the campaign
 *      opt-out), picks the first discovery campaign whose window contains it.
 *   3. Unless sessionStorage[THEME_STORAGE_KEY] is 'regular' (the theme
 *      opt-out, #30), picks the first seasonal theme whose window contains
 *      the Brussels MMDD — theme windows may wrap the year boundary
 *      (New Year: start 1231 > end 102). Campaigns and themes are two
 *      axes; both can be active on the same day, each with its own opt-out.
 *   4. In a campaign and not opted out, swaps each [data-seasonal] node's
 *      text, and points each such link at the campaign's ctaHref.
 *   5. Sets html[data-season] to the campaign (or "regular") and
 *      html[data-theme] to the theme (or "regular") — the CSS that reveals
 *      the opt-out control and dresses the themes keys off these
 *      attributes, never off React state.
 *   6. Delegates clicks on the two opt-out buttons, each of which writes
 *      its own sessionStorage key, sets only its own attribute to
 *      "regular" and moves focus to the hero h1:
 *      - [data-optout] (campaign): restores every node's regular text and
 *        href, sets data-season="regular". The theme stays.
 *      - [data-theme-optout] (theme, #30): sets data-theme="regular". The
 *        campaign copy stays; the seasonal-effects component observes
 *        data-theme, so the snow and fireworks stop at once.
 *      No React re-render, no hydration mismatch.
 *
 * The windows and storage key are serialized from content/season.ts — the
 * same module the tests import — so they are never duplicated. The campaign
 * strings are serialized from the locale's dictionary; to stay inside the
 * inline byte budget, a campaign carries only the strings that differ from
 * the first campaign's, and the script falls back to those.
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
  // Theme windows are yearly MMDD bounds; a start above the end wraps the
  // year boundary (New Year: 1231 → 102).
  const themeWindows = THEME_WINDOWS.map((w) => [w.start, w.end, w.theme]);

  // The inline script, kept small (raw-byte budget, #11). No transpilation,
  // no imports — a single IIFE that runs synchronously during parsing.
  const script = `(function(){var Z=${JSON.stringify(SUMMER_WINDOW.timeZone)},K=${JSON.stringify(SEASON_STORAGE_KEY)},Q=${JSON.stringify(THEME_STORAGE_KEY)},L=${YEARLY_BOUND_LIMIT},C=${JSON.stringify(windows)},T=${JSON.stringify(themeWindows)},S=${JSON.stringify(strings)},F=${JSON.stringify(first)},D=document,E=D.documentElement,s="regular",t=s,h,i,w,u="numeric";
try{var p=new Intl.DateTimeFormat("en-US",{timeZone:Z,year:u,month:u,day:u}).formatToParts(new Date()),v={};for(i=0;i<p.length;i++)v[p[i].type]=+p[i].value;var n=v.year*L+v.month*100+v.day,m=n%L;if(sessionStorage.getItem(K)!==s)for(i=0;i<C.length;i++){w=C[i];var x=w[0]<L?m:n;if(x>=w[0]&&x<=w[1]){s=w[2];h=w[3];break}}if(sessionStorage.getItem(Q)!==t)for(i=0;i<T.length;i++){w=T[i];if(w[0]<=w[1]?m>=w[0]&&m<=w[1]:m>=w[0]||m<=w[1]){t=w[2];break}}}catch(e){s=t="regular"}
var N=D.querySelectorAll("[data-seasonal]"),R=[];
for(i=0;i<N.length;i++){var o=N[i],k=o.getAttribute("data-seasonal");R[i]=[o.textContent,o.getAttribute("href")];if(s!=="regular"){o.textContent=S[s][k]||S[F][k];if(h&&R[i][1])o.setAttribute("href",h)}}
E.setAttribute("data-season",s);E.setAttribute("data-theme",t);
function O(y,a){try{sessionStorage.setItem(y,"regular")}catch(r){}E.setAttribute(a,"regular");var f=D.querySelector("h1[tabindex='-1']");if(f)f.focus()}
D.addEventListener("click",function(e){var g=e.target;if(!g.closest)return;if(g.closest("[data-optout] button")){for(var j=0;j<N.length;j++){N[j].textContent=R[j][0];if(R[j][1])N[j].setAttribute("href",R[j][1])}O(K,"data-season")}else if(g.closest("[data-theme-optout] button"))O(Q,"data-theme")})})();`;

  return (
    <script dangerouslySetInnerHTML={{ __html: script }} data-season-script />
  );
}
