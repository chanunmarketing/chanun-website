import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import { readdir, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import site from './src/data/site.json' with { type: 'json' };
import { widthsFor, variantPath } from './src/lib/imgsizes.mjs';

// After the build, write WebP copies of every upload in the sizes the Img
// component lists in its srcset (see src/lib/imgsizes.mjs).
function webpVariants() {
  return {
    name: 'chanun-webp-variants',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const root = path.join(out, 'uploads');
        const files = [];
        const walk = async (d) => {
          for (const e of await readdir(d, { withFileTypes: true })) {
            const p = path.join(d, e.name);
            if (e.isDirectory()) await walk(p);
            else if (/\.(jpe?g|png)$/i.test(e.name)) files.push(p);
          }
        };
        try { await walk(root); } catch { return; }
        sharp.concurrency(2);
        let made = 0;
        const queue = [...files];
        const worker = async () => {
          while (queue.length) {
            const f = queue.shift();
            const src = '/uploads/' + path.relative(root, f).split(path.sep).join('/');
            const { width } = await sharp(f).metadata();
            for (const w of widthsFor(width)) {
              const target = path.join(out, variantPath(src, w));
              await mkdir(path.dirname(target), { recursive: true });
              await sharp(f).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toFile(target);
              made++;
            }
          }
        };
        await Promise.all([worker(), worker()]);
        logger.info(`wrote ${made} WebP variants for ${files.length} images`);
      },
    },
  };
}

export default defineConfig({
  site: site.site_url || 'https://example.com',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [webpVariants()],
});
