// Captures above-the-fold screenshots of every project with a liveUrl into
// public/projects/<slug>.jpg. Re-run whenever a live site changes:
//   node scripts/capture-screenshots.mjs
import { chromium } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';

// Read slugs + live URLs straight from the data file to avoid a TS build step.
const source = await readFile(new URL('../src/data/portfolio.ts', import.meta.url), 'utf8');
const entries = [...source.matchAll(/slug: '([^']+)'[\s\S]*?liveUrl: '([^']+)'|slug: '([^']+)'/g)]
  .filter((m) => m[1] && m[2])
  .map((m) => ({ slug: m[1], url: m[2] }));

// Guard against a regex match spanning two projects (a project without liveUrl).
const blocks = source.split(/\n\s*\{\s*\n\s*id:/);
const valid = entries.filter(({ slug, url }) => blocks.some((b) => b.includes(`slug: '${slug}'`) && b.includes(url)));

await mkdir(new URL('../public/projects/', import.meta.url), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });

for (const { slug, url } of valid) {
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45_000 });
    await page.waitForTimeout(2500); // let intro animations settle
    const path = new URL(`../public/projects/${slug}.jpg`, import.meta.url);
    await page.screenshot({ path: path.pathname.replace(/^\/([A-Za-z]:)/, '$1'), type: 'jpeg', quality: 82 });
    console.log(`ok   ${slug}  ${url}`);
  } catch (err) {
    console.warn(`fail ${slug}  ${url}  ${err.message.split('\n')[0]}`);
  }
}
await browser.close();
