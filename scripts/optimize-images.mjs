/**
 * Self-hosted image pipeline.
 *
 * Source photos live in ./sources and are never requested by the browser.
 * This script emits AVIF, WebP and progressive JPEG variants at each target
 * width into public/images. Run it with `npm run images` after adding a photo.
 */
import { mkdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const productWidths = [240, 480, 800];
const heroWidths = [640, 960, 1280];
const storyWidths = [480, 800, 1100];

// The supplied menu photography is 800×534 (3:2). Keep that native ratio so
// the pipeline never upscales the 534px short side and never crops the frame.
const productRatio = 800 / 534;

const productEncoding = { avif: 65, webp: 85, jpeg: 90 };
const sceneEncoding = { avif: 52, webp: 78, jpeg: 80 };

const menuMap = JSON.parse(
  await readFile(new URL('./menu-import.map.json', import.meta.url), 'utf8'),
);
const products = Object.fromEntries(
  menuMap.map(({ slug, sourceFile }) => [slug, sourceFile]),
);
if (Object.keys(products).length !== menuMap.length) {
  throw new Error('Duplicate product slug in scripts/menu-import.map.json');
}

const scenes = {
  'hero-croissants': {
    source: 'sources/croissant-b.jpg',
    widths: heroWidths,
    ratio: 4 / 5,
  },
  'story-cafe': {
    source: 'sources/latte.jpg',
    widths: storyWidths,
    ratio: 4 / 3,
  },
};

const outputDir = path.join(root, 'public/images');

async function emitVariants({ source, widths, ratio, destination, position = 'centre', encoding = sceneEncoding }) {
  const input = path.join(root, source);
  await stat(input); // Fail early if a source is missing.
  const rendered = sharp(input, { density: 220 }).rotate();
  const results = [];

  for (const format of ['avif', 'webp', 'jpg']) {
    for (const width of widths) {
      const height = Math.round(width / ratio);
      const file = path.join(outputDir, `${destination}-${width}.${format}`);
      let image = sharp(await rendered.clone().resize(width, height, {
        fit: 'cover',
        position,
        kernel: 'lanczos3',
      }).toBuffer());

      if (format === 'avif') {
        image = image.avif({ quality: encoding.avif, effort: 6, chromaSubsampling: '4:2:0' });
      } else if (format === 'webp') {
        image = image.webp({ quality: encoding.webp, effort: 6 });
      } else {
        image = image.jpeg({ quality: encoding.jpeg, mozjpeg: true, progressive: true });
      }

      await image.toFile(file);
      const { size } = await stat(file);
      results.push({ file: path.relative(root, file), size, format, width });
    }
  }

  return results;
}

async function main() {
  for (const folder of ['products', 'hero', 'story']) {
    await mkdir(path.join(outputDir, folder), { recursive: true });
  }

  const started = Date.now();
  const outputs = [];

  for (const [slug, source] of Object.entries(products)) {
    outputs.push(...await emitVariants({
      source,
      widths: productWidths,
      ratio: productRatio,
      destination: `products/${slug}`,
      encoding: productEncoding,
    }));
  }

  for (const [slug, scene] of Object.entries(scenes)) {
    outputs.push(...await emitVariants({
      source: scene.source,
      widths: scene.widths,
      ratio: scene.ratio,
      destination: `${slug.startsWith('hero') ? 'hero' : 'story'}/${slug}`,
      encoding: sceneEncoding,
    }));
  }

  const bytes = outputs.reduce((sum, output) => sum + output.size, 0);
  console.log(`Generated ${outputs.length} files (${(bytes / 1024 / 1024).toFixed(2)} MB) in ${((Date.now() - started) / 1000).toFixed(1)}s`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
