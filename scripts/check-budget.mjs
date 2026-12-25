#!/usr/bin/env node
/*
 * The performance budget gate (#11). Sums the gzip bytes of the scripts and
 * stylesheets each route's exported HTML actually references, and compares
 * them with the committed budgets.json — no hand-counted estimates.
 *
 *   node scripts/check-budget.mjs           # verify against budgets.json
 *   node scripts/check-budget.mjs --update  # re-write the measured values
 *
 * Re-baselined in the app-shell slice (#18): the JS fail line is the measured
 * value + 20 KB and the warn line sits at the measured value, so any growth
 * warns and 20 KB of growth fails the PR. CSS keeps #11's fixed 30 KiB gzip
 * ceiling. The inline seasonal script's raw-byte rule (#6, #25; raised from
 * 2048 to 2560 for the seasonal themes, #30) is checked separately below —
 * it is inline, so gzip is irrelevant.
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const ROOT = new URL("../", import.meta.url).pathname;
const OUT = join(ROOT, "out");
const BUDGETS_FILE = join(ROOT, "budgets.json");

const JS_SLACK = 20 * 1024; // measured + 20 KB fails (#11, re-baselined in #18)
const CSS_CEILING = 30 * 1024; // fixed 30 KiB gzip (#11)
// Raw-byte ceiling for the inline seasonal script. Raised from 2048 (#6, #25)
// to 2560 for the seasonal themes (#30): the theme axis (windows, the
// wrap-around comparison, data-theme, and a second opt-out with its own
// storage key) costs ~500 bytes.
const INLINE_SEASON_CEILING = 2560;

const ROUTES = {
  "/": "index.html",
  "/en/": join("en", "index.html"),
};

function scriptSources(html) {
  const sources = [];
  for (const match of html.matchAll(/<script\b[^>]*>/g)) {
    const tag = match[0];
    // `noModule` chunks load only in legacy browsers; the audience is modern
    // phones, so they are not part of what a visitor actually downloads.
    // (Interpretation of #11's "scripts the HTML actually references" —
    // flagged in the app-shell slice's resolution for the dev to veto.)
    if (/\bnomodule\b/i.test(tag)) continue;
    const src = /\ssrc="([^"]+)"/.exec(tag);
    if (src) sources.push(src[1]);
  }
  return sources;
}

function stylesheetHrefs(html) {
  const hrefs = [];
  for (const match of html.matchAll(/<link\b[^>]*>/g)) {
    const tag = match[0];
    if (/\brel="stylesheet"/.test(tag)) {
      const href = /\bhref="([^"]+)"/.exec(tag);
      if (href) hrefs.push(href[1]);
    }
  }
  return hrefs;
}

/** Extract the raw byte length of the inline seasonal script (#6, #25). */
function inlineSeasonBytes(html) {
  const match =
    /<script\b[^>]*\bdata-season-script\b[^>]*>([\s\S]*?)<\/script>/i.exec(
      html,
    );
  if (!match) return 0;
  return new TextEncoder().encode(match[1]).length;
}

async function gzipBytesOf(urls) {
  let total = 0;
  const seen = new Set();
  for (const url of urls) {
    const pathname = new URL(url, "http://local").pathname;
    if (seen.has(pathname)) continue;
    seen.add(pathname);
    total += gzipSync(await readFile(join(OUT, pathname))).length;
  }
  return total;
}

const update = process.argv.includes("--update");

let budgets = { routes: {} };
try {
  budgets = JSON.parse(await readFile(BUDGETS_FILE, "utf8"));
} catch {
  // first run: --update creates the file
}

const measured = {};
for (const [route, file] of Object.entries(ROUTES)) {
  const html = await readFile(join(OUT, file), "utf8");
  measured[route] = {
    jsGzipBytes: await gzipBytesOf(scriptSources(html)),
    cssGzipBytes: await gzipBytesOf(stylesheetHrefs(html)),
    inlineSeasonBytes: inlineSeasonBytes(html),
  };
}

if (update) {
  const next = {
    // Keep the hand-written history in budgets.json: it records why each
    // number moved, which this generic text cannot.
    _comment:
      budgets._comment ??
      "Performance budget (#11), re-baselined in the app-shell slice (#18). " +
        "JS per route, gzip, summed from the scripts the exported HTML references: " +
        "warn above the measured value, fail above measured + 20 KB. " +
        "CSS per route, gzip: fail above the fixed 30 KiB ceiling. " +
        "Raise a number only in a PR that states why in this file's history. " +
        "The inline seasonal script (#6, #25) has a fixed 2560 raw-byte ceiling " +
        "(raised from 2048 for the seasonal themes, #30).",
    routes: {},
  };
  for (const [route, values] of Object.entries(measured)) {
    next.routes[route] = {
      jsGzipBytes: {
        measured: values.jsGzipBytes,
        warn: values.jsGzipBytes,
        fail: values.jsGzipBytes + JS_SLACK,
      },
      cssGzipBytes: {
        measured: values.cssGzipBytes,
        fail: CSS_CEILING,
      },
      inlineSeasonBytes: {
        measured: values.inlineSeasonBytes,
        fail: INLINE_SEASON_CEILING,
      },
    };
  }
  await writeFile(BUDGETS_FILE, `${JSON.stringify(next, null, 2)}\n`);
  console.log("budgets.json written with the measured values");
  budgets = next;
}

let failed = false;
for (const [route, values] of Object.entries(measured)) {
  const entry = budgets.routes?.[route];
  if (!entry) {
    console.error(`✗ ${route}: no budget entry — run with --update`);
    failed = true;
    continue;
  }
  for (const [kind, limits] of Object.entries(entry)) {
    const actual = values[kind];
    if (actual === undefined) continue;
    const status =
      actual > limits.fail
        ? "FAIL"
        : actual > (limits.warn ?? Infinity)
          ? "warn"
          : "ok";
    if (status === "FAIL") failed = true;
    const mark = status === "FAIL" ? "✗" : status === "warn" ? "!" : "✓";
    console.log(
      `${mark} ${route} ${kind}: ${actual} B ${kind === "inlineSeasonBytes" ? "raw" : "gzip"} (measured ${limits.measured}, warn ${limits.warn ?? "-"}, fail ${limits.fail})`,
    );
  }
}

if (failed) process.exitCode = 1;
