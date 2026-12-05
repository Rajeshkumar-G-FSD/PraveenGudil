/**
 * Generates responsive WebP + AVIF versions of every photo in
 * public/images/original and writes src/data/imageManifest.json.
 *
 * Usage:  npm run images
 * Add new photos to public/images/original (png/jpg/jpeg/webp) and re-run.
 * Already-generated files are skipped, so re-runs are fast.
 */
import { readdir, mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'public/images/original');
const OUT = path.join(root, 'public/images/optimized');
const MANIFEST = path.join(root, 'src/data/imageManifest.json');
const WIDTHS = [480, 960, 1600];

const exists = (p) => access(p).then(() => true, () => false);

await mkdir(OUT, { recursive: true });
const files = (await readdir(SRC)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
const manifest = {};

for (const file of files) {
  const name = path.parse(file).name;
  const input = sharp(path.join(SRC, file));
  const { width, height } = await input.metadata();
  const widths = [...new Set(WIDTHS.map((w) => Math.min(w, width)))];

  for (const w of widths) {
    const base = path.join(OUT, `${name}-${w}`);
    if (!(await exists(`${base}.webp`)))
      await sharp(path.join(SRC, file)).resize(w).webp({ quality: 78 }).toFile(`${base}.webp`);
    if (!(await exists(`${base}.avif`)))
      await sharp(path.join(SRC, file)).resize(w).avif({ quality: 52, effort: 4 }).toFile(`${base}.avif`);
  }
  // Tiny blurred placeholder (base64) for progressive loading
  const lqip = await sharp(path.join(SRC, file)).resize(24).blur().webp({ quality: 40 }).toBuffer();
  manifest[name] = { width, height, widths, lqip: `data:image/webp;base64,${lqip.toString('base64')}` };
  console.log(`✓ ${name} (${widths.join(', ')})`);
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2));

/* ── Brand assets from public/images/original/brand/Praveen_Kudil_logo.png ── */
const LOGO = path.join(SRC, 'brand/Praveen_Kudil_logo.png');
const BRAND = path.join(root, 'public/images/brand');
if (await exists(LOGO)) {
  await mkdir(BRAND, { recursive: true });
  for (const w of [96, 192, 384]) {
    await sharp(LOGO).resize(w).webp({ quality: 90 }).toFile(path.join(BRAND, `logo-${w}.webp`));
    await sharp(LOGO).resize(w).png({ compressionLevel: 9 }).toFile(path.join(BRAND, `logo-${w}.png`));
  }
  await sharp(LOGO).resize(48).png().toFile(path.join(root, 'public/favicon-48.png'));
  await sharp(LOGO).resize(32).png().toFile(path.join(root, 'public/favicon-32.png'));
  // iOS home-screen icon: no transparency, so place on white
  await sharp(LOGO).resize(160).extend({ top: 10, bottom: 10, left: 10, right: 10, background: '#ffffff' })
    .flatten({ background: '#ffffff' }).png().toFile(path.join(root, 'public/apple-touch-icon.png'));
  // Social share image: logo centred on brand green
  await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#0f2a1d' } })
    .composite([{ input: await sharp(LOGO).resize(520).toBuffer(), gravity: 'center' }])
    .jpeg({ quality: 85 }).toFile(path.join(BRAND, 'og-logo.jpg'));
  console.log('✓ brand assets → public/images/brand');
}
console.log(`\nWrote ${files.length} images → ${path.relative(root, MANIFEST)}`);
