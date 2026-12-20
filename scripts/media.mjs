#!/usr/bin/env node
// Build-time media pipeline. Runs from `prebuild` and `predev`.
//
// Sources (committed)   media/src/<class>/<kebab-slug>.<ext>
// Outputs (gitignored)  public/media/<class>/<slug>-<emitted-width>.<avif|webp|jpg>
// Manifest (committed) media/manifest.json — intrinsic dims, LQIP, per-variant
//                       width/height/path/bytes, plus top-level `video` and `og`.
//
// Classes (locked in the migration map, ticket "Media pipeline: widths, formats,
// file names and what ships"):
//   hero      rotate only, no crop;            widths 960/1280/1920/2560
//   action    rotate, centre cover-crop 3:4;   widths 750/1024/1600/2048
//   portrait  rotate, centre cover-crop 4:5;   widths 600/800/1200/1600
//   video     <slug>.mp4 copied byte-identical; <slug>-poster.<png|jpg|jpeg> is
//             the poster source, emitted at 720x1280 q80. The committed poster
//             source was extracted once from the mp4 at the 2.0 s frame with
//             ffmpeg (`ffmpeg -i in.mp4 -ss 2.0 -frames:v 1 out.png`); ffmpeg is
//             NOT part of the build, so the frame ships as a source.
//   og        no sources: og-default.jpg is centre-cropped 1200x630 q82 from
//             hero/floor.
//
// The top width step clamps to the post-crop source width (withoutEnlargement);
// outputs are named by the EMITTED width and the manifest records actual dims.
//
// Incremental: a cache in node_modules/.cache keyed on source mtimes + a
// settings hash exits in well under a second when nothing changed. --force
// rebuilds clean. The build fails on: an unknown directory or file under
// media/src/, a non-kebab slug, a duplicate slug within a class, an
// unsupported extension, a poster source without its mp4 (or vice versa), or
// a source whose post-crop width is narrower than its class's smallest width.

import { createHash } from "node:crypto";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(root, "media", "src");
const OUT = path.join(root, "public", "media");
const MANIFEST = path.join(root, "media", "manifest.json");
const CACHE = path.join(root, "node_modules", ".cache", "gafieira-media.json");

const SETTINGS = {
  classes: {
    hero: { widths: [960, 1280, 1920, 2560], crop: null },
    action: { widths: [750, 1024, 1600, 2048], crop: [3, 4] },
    portrait: { widths: [600, 800, 1200, 1600], crop: [4, 5] },
  },
  formats: [
    {
      format: "avif",
      method: "avif",
      ext: "avif",
      options: { quality: 60, effort: 4 },
    },
    {
      format: "webp",
      method: "webp",
      ext: "webp",
      options: { quality: 78, effort: 4 },
    },
    {
      format: "jpg",
      method: "jpeg",
      ext: "jpg",
      options: { quality: 78, mozjpeg: true },
    },
  ],
  lqip: { width: 16, quality: 40 },
  poster: { width: 720, height: 1280, quality: 80 },
  og: { source: "hero/floor", width: 1200, height: 630, quality: 82 },
};

const IMAGE_EXT = new Set([".jpeg", ".jpg", ".png", ".webp"]);
const POSTER_EXT = new Set([".png", ".jpg", ".jpeg"]);
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FORCE = process.argv.includes("--force");

function fail(message) {
  console.error(`media: error: ${message}`);
  process.exit(1);
}

async function listSources() {
  let entries;
  try {
    entries = await fsp.readdir(SRC, { withFileTypes: true });
  } catch {
    fail(`missing source directory ${path.relative(root, SRC)}`);
  }
  const known = new Set([...Object.keys(SETTINGS.classes), "video"]);
  const images = [];
  const videos = new Map();
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const dir = path.join(SRC, entry.name);
    if (!entry.isDirectory()) {
      fail(
        `unexpected file ${path.relative(root, dir)} directly under media/src/`,
      );
    }
    if (!known.has(entry.name)) {
      fail(`unknown directory media/src/${entry.name}/`);
    }
    const files = (await fsp.readdir(dir, { withFileTypes: true })).filter(
      (f) => !f.name.startsWith("."),
    );
    for (const file of files) {
      const full = path.join(dir, file.name);
      if (!file.isFile()) {
        fail(
          `unexpected entry ${path.relative(root, full)} (files only, no nesting)`,
        );
      }
      const ext = path.extname(file.name).toLowerCase();
      const slug = path.basename(file.name, ext);
      if (!KEBAB.test(slug)) {
        fail(`non-kebab slug "${slug}" in ${path.relative(root, full)}`);
      }
      if (entry.name === "video") {
        if (ext === ".mp4") {
          const existing = videos.get(slug);
          if (existing?.file)
            fail(`duplicate slug "video/${slug}" in media/src/`);
          videos.set(slug, {
            slug,
            file: full,
            poster: existing?.poster ?? null,
          });
        } else if (POSTER_EXT.has(ext) && slug.endsWith("-poster")) {
          const videoSlug = slug.slice(0, -"-poster".length);
          if (!KEBAB.test(videoSlug)) {
            fail(`non-kebab video slug in ${path.relative(root, full)}`);
          }
          const existing = videos.get(videoSlug);
          if (existing?.poster) {
            fail(`duplicate poster source for "video/${videoSlug}"`);
          }
          videos.set(videoSlug, {
            slug: videoSlug,
            file: existing?.file ?? null,
            poster: full,
          });
        } else {
          fail(
            `unsupported extension "${ext}" in ${path.relative(root, full)}`,
          );
        }
      } else {
        if (!IMAGE_EXT.has(ext)) {
          fail(
            `unsupported extension "${ext}" in ${path.relative(root, full)}`,
          );
        }
        images.push({ className: entry.name, slug, file: full });
      }
    }
  }
  const sources = { images, videos: [...videos.values()] };
  // Duplicate slugs within a class, and video/poster pairing.
  const seen = new Set();
  for (const img of sources.images) {
    const key = `${img.className}/${img.slug}`;
    if (seen.has(key)) fail(`duplicate slug "${key}" in media/src/`);
    seen.add(key);
  }
  for (const video of sources.videos) {
    if (!video.file)
      fail(`poster source for "${video.slug}" has no matching .mp4`);
    if (!video.poster)
      fail(`video "${video.slug}" has no <slug>-poster source`);
  }
  return sources;
}

// Post-rotate dimensions: EXIF orientations 5-8 swap width and height.
async function rotatedDimensions(file) {
  const meta = await sharp(file).metadata();
  const swapped = (meta.orientation ?? 1) >= 5;
  return swapped
    ? { width: meta.height, height: meta.width }
    : { width: meta.width, height: meta.height };
}

// Target dims of the centre cover-crop for a class (identity for hero).
function cropDimensions(className, width, height) {
  const crop = SETTINGS.classes[className].crop;
  if (!crop) return { width, height };
  const ratio = crop[0] / crop[1];
  return width / height > ratio
    ? { width: Math.round(height * ratio), height }
    : { width, height: Math.round(width / ratio) };
}

// All source validation happens before anything on disk is touched, so a bad
// source fails the build without disturbing the previous outputs.
async function validateSources(sources) {
  for (const img of sources.images) {
    const settings = SETTINGS.classes[img.className];
    const rotated = await rotatedDimensions(img.file);
    const cropped = cropDimensions(
      img.className,
      rotated.width,
      rotated.height,
    );
    const minWidth = Math.min(...settings.widths);
    if (cropped.width < minWidth) {
      fail(
        `media/src/${img.className}/${img.slug} is ${cropped.width}px wide after ` +
          `rotation/crop, narrower than the class's smallest width (${minWidth})`,
      );
    }
  }
}

async function encode(pipeline, format, outFile) {
  await fsp.mkdir(path.dirname(outFile), { recursive: true });
  const info = await pipeline[format.method](format.options).toFile(outFile);
  return { width: info.width, height: info.height, bytes: info.size };
}

async function processImage(img) {
  const settings = SETTINGS.classes[img.className];
  const rotated = await rotatedDimensions(img.file);
  const cropped = cropDimensions(img.className, rotated.width, rotated.height);
  // One lossless master per source: auto-rotated, centre cover-cropped.
  const master = await sharp(img.file)
    .rotate()
    .resize({
      width: cropped.width,
      height: cropped.height,
      fit: "cover",
      position: "centre",
      withoutEnlargement: true,
    })
    .png()
    .toBuffer();
  const masterMeta = await sharp(master).metadata();
  if (
    masterMeta.width !== cropped.width ||
    masterMeta.height !== cropped.height
  ) {
    fail(
      `internal: master for ${img.className}/${img.slug} is not the expected crop`,
    );
  }

  // Emitted widths: ladder clamped to the post-crop width, deduplicated.
  const emitted = [
    ...new Set(settings.widths.map((w) => Math.min(w, cropped.width))),
  ];
  const variants = [];
  for (const width of emitted) {
    for (const format of SETTINGS.formats) {
      const outFile = path.join(
        OUT,
        img.className,
        `${img.slug}-${width}.${format.ext}`,
      );
      const dims = await encode(
        sharp(master).resize({ width, withoutEnlargement: true }),
        format,
        outFile,
      );
      variants.push({
        format: format.format,
        width: dims.width,
        height: dims.height,
        path: `/media/${img.className}/${img.slug}-${dims.width}.${format.ext}`,
        bytes: dims.bytes,
      });
    }
  }
  const lqipBuffer = await sharp(master)
    .resize({ width: SETTINGS.lqip.width })
    .webp({ quality: SETTINGS.lqip.quality })
    .toBuffer();
  return {
    key: `${img.className}/${img.slug}`,
    entry: {
      width: cropped.width,
      height: cropped.height,
      lqip: `data:image/webp;base64,${lqipBuffer.toString("base64")}`,
      variants,
    },
  };
}

async function processVideo(video) {
  const outFile = path.join(OUT, "video", `${video.slug}.mp4`);
  await fsp.mkdir(path.dirname(outFile), { recursive: true });
  await fsp.copyFile(video.file, outFile);
  const { size } = await fsp.stat(outFile);

  const posterFile = path.join(OUT, "video", `${video.slug}-poster.jpg`);
  const poster = await encode(
    sharp(video.poster).resize({
      width: SETTINGS.poster.width,
      height: SETTINGS.poster.height,
      fit: "cover",
      position: "centre",
      withoutEnlargement: true,
    }),
    {
      format: "jpg",
      method: "jpeg",
      options: { quality: SETTINGS.poster.quality, mozjpeg: true },
    },
    posterFile,
  );
  return {
    slug: video.slug,
    entry: {
      path: `/media/video/${video.slug}.mp4`,
      bytes: size,
      poster: {
        path: `/media/video/${video.slug}-poster.jpg`,
        width: poster.width,
        height: poster.height,
        bytes: poster.bytes,
      },
    },
  };
}

async function processOg(sources) {
  const [className, slug] = SETTINGS.og.source.split("/");
  const source = sources.images.find(
    (i) => i.className === className && i.slug === slug,
  );
  if (!source)
    fail(`OG source "${SETTINGS.og.source}" has no file in media/src/`);
  const outFile = path.join(OUT, "og", "og-default.jpg");
  const dims = await encode(
    sharp(source.file).rotate().resize({
      width: SETTINGS.og.width,
      height: SETTINGS.og.height,
      fit: "cover",
      position: "centre",
    }),
    {
      format: "jpg",
      method: "jpeg",
      options: { quality: SETTINGS.og.quality, mozjpeg: true },
    },
    outFile,
  );
  return {
    path: "/media/og/og-default.jpg",
    width: dims.width,
    height: dims.height,
    bytes: dims.bytes,
  };
}

async function fingerprint(sources) {
  const hash = createHash("sha256");
  hash.update(JSON.stringify(SETTINGS));
  hash.update(JSON.stringify(sharp.versions));
  hash.update(process.version);
  const files = [
    ...sources.images.map((i) => i.file),
    ...sources.videos.flatMap((v) => [v.file, v.poster]),
  ].sort();
  for (const file of files) {
    const stat = await fsp.stat(file);
    hash.update(`${path.relative(root, file)}:${stat.mtimeMs}:${stat.size}\n`);
  }
  return hash.digest("hex");
}

// Every output the manifest points at must exist on disk with the recorded
// byte count, and the committed manifest must be untouched.
async function outputsMatch(manifest) {
  let committed;
  try {
    committed = JSON.parse(await fsp.readFile(MANIFEST, "utf8"));
  } catch {
    return false;
  }
  if (JSON.stringify(committed) !== JSON.stringify(manifest)) return false;
  const paths = [];
  for (const entry of Object.values(manifest.images)) {
    for (const variant of entry.variants)
      paths.push([variant.path, variant.bytes]);
  }
  for (const entry of Object.values(manifest.video)) {
    paths.push([entry.path, entry.bytes]);
    paths.push([entry.poster.path, entry.poster.bytes]);
  }
  paths.push([manifest.og.path, manifest.og.bytes]);
  for (const [urlPath, bytes] of paths) {
    try {
      const stat = await fsp.stat(path.join(root, "public", urlPath));
      if (stat.size !== bytes) return false;
    } catch {
      return false;
    }
  }
  return true;
}

async function main() {
  const started = Date.now();
  const sources = await listSources();
  await validateSources(sources);
  const print = await fingerprint(sources);

  if (!FORCE) {
    try {
      const cache = JSON.parse(await fsp.readFile(CACHE, "utf8"));
      if (cache.fingerprint === print && (await outputsMatch(cache.manifest))) {
        console.log("media: unchanged, skipping (use --force to rebuild)");
        return;
      }
    } catch {
      // No cache yet: full rebuild below.
    }
  }

  // Clean only the directories this script owns; .gitkeep and anything else
  // under public/media survives.
  for (const dir of [...Object.keys(SETTINGS.classes), "video", "og"]) {
    await fsp.rm(path.join(OUT, dir), { recursive: true, force: true });
  }

  const manifest = { images: {}, video: {}, og: null };
  for (const img of sources.images.sort((a, b) =>
    `${a.className}/${a.slug}`.localeCompare(`${b.className}/${b.slug}`),
  )) {
    const { key, entry } = await processImage(img);
    manifest.images[key] = entry;
  }
  for (const video of sources.videos.sort((a, b) =>
    a.slug.localeCompare(b.slug),
  )) {
    const { slug, entry } = await processVideo(video);
    manifest.video[slug] = entry;
  }
  manifest.og = await processOg(sources);

  await fsp.mkdir(path.dirname(MANIFEST), { recursive: true });
  await fsp.writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  await fsp.mkdir(path.dirname(CACHE), { recursive: true });
  await fsp.writeFile(CACHE, JSON.stringify({ fingerprint: print, manifest }));

  const variants = Object.values(manifest.images).reduce(
    (n, entry) => n + entry.variants.length,
    0,
  );
  const bytes = Object.values(manifest.images)
    .flatMap((entry) => entry.variants)
    .reduce((n, v) => n + v.bytes, 0);
  console.log(
    `media: emitted ${variants} variants (${(bytes / 1024 / 1024).toFixed(1)} MB)` +
      ` + ${Object.keys(manifest.video).length} video(s) + poster + og` +
      ` in ${((Date.now() - started) / 1000).toFixed(1)}s`,
  );
}

await main();
