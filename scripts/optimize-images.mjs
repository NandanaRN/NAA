/**
 * Optimises every photo under public/ in place:
 *   - backs the untouched original up to _original-images/ (first run only)
 *   - downscales to MAX_EDGE px on the longest side
 *   - re-encodes as JPEG (quality 82, mozjpeg) without EXIF/GPS metadata
 *   - keeps the exact file name, so no source code has to change
 *
 * Usage:  npm run optimize:images   (requires: npm i -D sharp)
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import sharp from "sharp";

const PUBLIC_DIR = path.resolve(process.cwd(), "public");
const BACKUP_DIR = path.resolve(process.cwd(), "_original-images");
const MAX_EDGE = 2000;
const JPEG_QUALITY = 82;
const SKIP_EXT = new Set([".ico", ".svg", ".txt", ".webmanifest"]);
const SKIP_FILES = new Set(["og-image.png"]);
const MIN_BYTES = 250 * 1024; // leave anything already small alone

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });

const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;

let before = 0;
let after = 0;
let done = 0;

for (const file of walk(PUBLIC_DIR)) {
  const ext = path.extname(file).toLowerCase();
  const rel = path.relative(PUBLIC_DIR, file);
  if (SKIP_EXT.has(ext) || SKIP_FILES.has(path.basename(file))) continue;

  const stat = fs.statSync(file);
  const meta = await sharp(file).metadata();
  const oversized =
    stat.size > MIN_BYTES ||
    (meta.width ?? 0) > MAX_EDGE ||
    (meta.height ?? 0) > MAX_EDGE;
  if (!oversized) continue;

  // preserve the untouched original once
  const backup = path.join(BACKUP_DIR, rel);
  if (!fs.existsSync(backup)) {
    fs.mkdirSync(path.dirname(backup), { recursive: true });
    fs.copyFileSync(file, backup);
  }

  const tmp = `${file}.tmp`;
  if (ext === ".png") {
    await sharp(file)
      .resize(MAX_EDGE, MAX_EDGE, { fit: "inside", withoutEnlargement: true })
      .png({ compressionLevel: 9, palette: true })
      .toFile(tmp);
  } else {
    await sharp(file)
      .resize(MAX_EDGE, MAX_EDGE, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: JPEG_QUALITY, mozjpeg: true, progressive: true })
      .toFile(tmp);
  }

  const newSize = fs.statSync(tmp).size;
  fs.renameSync(tmp, file);

  before += stat.size;
  after += newSize;
  done += 1;
  console.log(
    `${rel.padEnd(46)} ${meta.width}x${meta.height}  ${kb(stat.size)} -> ${kb(newSize)}`,
  );
}

console.log(
  `\n${done} images optimised: ${kb(before)} -> ${kb(after)} (saved ${kb(
    before - after,
  )})`,
);
console.log(`Originals kept in ${path.relative(process.cwd(), BACKUP_DIR)}/`);
