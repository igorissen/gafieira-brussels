#!/usr/bin/env node
/*
 * Serves the static export in out/ with gzip compression, for Playwright's
 * webServer (#11: the browser gate runs against the export as served, never
 * next dev — the pre-paint script, hydration and images.unoptimized only
 * exist there). Mirrors the parts of Render's static serving the tests
 * depend on: directory index for trailing-slash URLs, real files, 404.html.
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { gzipSync } from "node:zlib";

const ROOT = new URL("../out/", import.meta.url).pathname;
const PORT = Number(process.env.PORT ?? 3000);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

const COMPRESSIBLE = new Set([
  ".html",
  ".css",
  ".js",
  ".mjs",
  ".json",
  ".xml",
  ".txt",
  ".svg",
]);

async function resolveFile(pathname) {
  // Strip query, decode, and refuse traversal outside out/.
  const clean = normalize(decodeURIComponent(pathname.split("?")[0])).replace(
    /^([/\\]*\.\.([/\\]|$))+/,
    "",
  );
  const base = join(ROOT, clean);
  for (const candidate of [base, join(base, "index.html"), `${base}.html`]) {
    try {
      if ((await stat(candidate)).isFile()) return candidate;
    } catch {
      // try the next shape
    }
  }
  return null;
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    let file = await resolveFile(url.pathname);
    let status = 200;
    if (!file) {
      file = join(ROOT, "404.html");
      status = 404;
    }

    const ext = extname(file);
    const type = TYPES[ext] ?? "application/octet-stream";
    let body = await readFile(file);

    const acceptsGzip = /\bgzip\b/.test(req.headers["accept-encoding"] ?? "");
    if (acceptsGzip && COMPRESSIBLE.has(ext)) {
      body = gzipSync(body);
      res.writeHead(status, {
        "content-type": type,
        "content-encoding": "gzip",
        vary: "accept-encoding",
      });
    } else {
      res.writeHead(status, { "content-type": type });
    }
    res.end(body);
  } catch (error) {
    res.writeHead(500, { "content-type": "text/plain" }).end(String(error));
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`serving out/ on http://127.0.0.1:${PORT}`);
});
