import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getDictionary } from "../content/dictionary";
import { CALENDAR_URL } from "../content/links";
import { Calendar } from "./Calendar";

/*
 * Render tests for the Calendar island (#23). The island is a client
 * component; the server renderer captures its initial state — the default
 * venue (maalbeek), before the localStorage hydration effect runs.
 * Interactive behaviour (venue switch, persistence) is Playwright's.
 *
 * React's server renderer escapes apostrophes as &#x27;, so copy assertions
 * use apostrophe-free substrings.
 */

const fr = getDictionary("fr");
const en = getDictionary("en");

function renderCalendar(locale: "fr" | "en") {
  const dict = getDictionary(locale);
  return renderToStaticMarkup(
    <Calendar
      copy={dict.dates}
      downloadUrl={CALENDAR_URL}
      switchAriaLabel={locale === "fr" ? "Lieu" : "Venue"}
    />,
  );
}

describe("Calendar", () => {
  const html = renderCalendar("fr");

  it("renders the venue switch with maalbeek pressed by default", () => {
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Lieu"');
    expect(html).toContain(fr.dates.switch.maalbeek);
    expect(html).toContain(fr.dates.switch.sister);
    // Default venue is maalbeek: its button is pressed, sister's is not.
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('aria-pressed="false"');
  });

  it("renders the calendar-download link with the shared iCloud URL", () => {
    expect(html).toContain(`href="${CALENDAR_URL}"`);
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener"');
    expect(html).toContain(fr.dates.download);
  });

  it("renders the lead", () => {
    expect(html).toContain(fr.dates.lead);
  });

  it("derives the maalbeek legend from PROGRAMME (two slots, weekday detail)", () => {
    // Maalbeek classDay: debutant 19:30–20:30, intermediaire 20:30–21:30.
    // The legend shows each slot with Monday and Thursday columns.
    expect(html).toContain(fr.dates.legend.debutant);
    expect(html).toContain(fr.dates.legend.intermediaire);
    expect(html).toContain("19:30–20:30");
    expect(html).toContain("20:30–21:30");
    // Weekday abbreviations from the dictionary (Monday and Thursday).
    expect(html).toContain(fr.dates.weekdays[0]); // lun.
    expect(html).toContain(fr.dates.weekdays[3]); // jeu.
  });

  it("renders the full maalbeek season as month cards (Sep 2026 → Jun 2027)", () => {
    // 10 months: Sep/Oct/Nov/Dec 2026 + Jan/Feb/Mar/Apr/May/Jun 2027.
    const monthArticles = html.match(/<article/g);
    expect(monthArticles).toHaveLength(10);
    // Month names from the dictionary.
    expect(html).toContain(fr.dates.months[8]); // septembre
    expect(html).toContain(fr.dates.months[0]); // janvier
    expect(html).toContain(fr.dates.months[5]); // juin
    expect(html).toContain("2026");
    expect(html).toContain("2027");
  });

  it("renders weekday headers from the dictionary (Monday-first)", () => {
    for (const day of fr.dates.weekdays) {
      expect(html).toContain(day);
    }
  });

  it("marks maalbeek session days with the GC dot styling", () => {
    // 36 maalbeek session days in the schedule; each gets the dayGc class.
    // The CSS module hashes class names, so we count title attributes instead
    // (only session days carry a tooltip).
    const tooltips = html.match(/title="[^"]*19:30/g);
    expect(tooltips?.length).toBeGreaterThan(0);
  });

  it("does not render the Sister note for the default maalbeek venue", () => {
    // copy.note.maalbeek is null; copy.note.sister has the partial-season text.
    expect(html).not.toContain(fr.dates.note.sister ?? "");
  });

  it("renders no current-month highlight in the server markup", () => {
    // The static export cannot know "today" at build time; the highlight is
    // computed once on mount (Playwright covers the runtime behaviour).
    // Fail-closed SSR: no aria-current anywhere in the initial HTML, so a
    // no-JS visitor never sees a stale or misleading mark.
    expect(html).not.toContain("aria-current");
  });

  it("renders the English copy from the English dictionary", () => {
    const english = renderCalendar("en");
    expect(english).toContain('aria-label="Venue"');
    expect(english).toContain(en.dates.switch.maalbeek);
    expect(english).toContain(en.dates.switch.sister);
    expect(english).toContain(en.dates.download);
    // Apostrophe in "season's" is escaped as &#x27;; use a safe substring.
    expect(english).toContain("Here are all the season");
    expect(english).toContain(en.dates.legend.debutant);
    expect(english).toContain(en.dates.legend.intermediaire);
    expect(english).toContain(en.dates.months[8]); // September
    expect(english).toContain(en.dates.weekdays[0]); // Mon
  });

  it("adds a discovery initiation legend item for maalbeek (19:30–21:30)", () => {
    const html = renderCalendar("fr");
    expect(html).toContain(fr.dates.legend.decouverte);
    expect(html).toContain("19:30–21:30");
    const english = renderCalendar("en");
    expect(english).toContain(en.dates.legend.decouverte);
  });

  it("titles a discovery day with the single discovery slot", () => {
    const html = renderCalendar("en");
    const title = `${en.dates.legend.decouverte} 19:30–21:30`;
    // 4 and 7 January, nowhere else.
    expect(html.split(`title="${title}"`).length - 1).toBe(2);
  });

  it("keeps 18 and 21 January as beginner + intermediate class days", () => {
    const html = renderCalendar("en");
    const classTitle = `${en.dates.legend.debutant} 19:30–20:30 · ${en.dates.legend.intermediaire} 20:30–21:30`;
    // 36 Maalbeek dates, two of them discovery days.
    expect(html.split(`title="${classTitle}"`).length - 1).toBe(34);
  });

  it("does not render the discovery note before the Brussels clock is read", () => {
    // Fail-closed: the server render has no "today", so no note.
    const html = renderCalendar("en");
    expect(html).not.toContain("data-discovery-note");
  });
});
