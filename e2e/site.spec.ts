import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import snapshot from '../src/data/github-snapshot.json' with { type: 'json' };

const ROUTES = [
  '/',
  '/projects',
  '/projects/stackforge',
  '/projects/fossel',
  '/projects/skannr',
  '/projects/loop-engine',
  '/open-source',
  '/experience',
  '/hackathons',
];

const VIEWPORTS = [
  [320, 568],
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
] as const;

const OPENSRE_MERGED = snapshot.mergedPullRequests.filter((p) => p.repository === 'Tracer-Cloud/opensre').length;

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

test.describe('routes', () => {
  for (const route of ROUTES) {
    test(`${route} renders an h1 without runtime errors`, async ({ page }) => {
      const errors = collectErrors(page);
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
      await page.waitForLoadState('networkidle');
      expect(errors).toEqual([]);
    });
  }

  test('unknown route shows the terminal 404', async ({ page }) => {
    const res = await page.goto('/definitely-missing');
    expect(res?.status()).toBe(404);
    await expect(page.getByText('zsh: no such file or directory:')).toBeVisible();
  });

  test('sitemap lists project pages, including Loop Engine', async ({ request }) => {
    const body = await (await request.get('/sitemap.xml')).text();
    expect(body).toContain('/projects/stackforge');
    expect(body).toContain('/projects/loop-engine');
    expect(body).not.toContain('localhost');
  });

  test('resume PDF is served and is a real PDF', async ({ request }) => {
    const res = await request.get('/resume.pdf');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('pdf');
    const body = await res.body();
    expect(body.subarray(0, 5).toString()).toBe('%PDF-');
    expect(body.length).toBeGreaterThan(5_000);
  });
});

test.describe('navigation', () => {
  test('project card navigates to the detail page and back', async ({ page }) => {
    await page.goto('/projects');
    await page.getByRole('link', { name: /Fossel/ }).first().click();
    await expect(page).toHaveURL(/\/projects\/fossel$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fossel');
    await expect(page.getByRole('navigation', { name: 'Primary' })).toContainText('~/vignesh/projects/fossel');
    await page.getByRole('link', { name: /cd \.\.\/projects/ }).click();
    await expect(page).toHaveURL(/\/projects$/);
  });

  test('command palette opens with Ctrl+K and jumps to a project', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.keyboard.press('Control+k');
    const input = page.getByPlaceholder(/type a command/i);
    await expect(input).toBeFocused();
    await input.fill('skannr');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/projects\/skannr$/);
  });

  test('Ctrl+K pressed immediately after load (before the palette chunk) still opens it', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('heading', { level: 1 }).waitFor();
    await page.keyboard.press('Control+k');
    await expect(page.getByPlaceholder(/type a command/i)).toBeVisible();
  });

  test('open-source filter narrows the list', async ({ page }) => {
    await page.goto('/open-source');
    const chip = page.getByRole('button', { name: /^Tracer-Cloud \/ OpenSRE/ });
    await chip.click();
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText(new RegExp(`showing ${OPENSRE_MERGED} of`))).toBeVisible();
  });
});

test.describe('theme', () => {
  test('toggle switches theme and persists across reloads', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveClass(/dark/);
    await page.getByRole('button', { name: /switch to light theme/i }).click();
    await expect(html).toHaveClass(/light/);
    await page.reload();
    await expect(html).toHaveClass(/light/);
    await expect(page.getByRole('button', { name: /switch to dark theme/i })).toBeVisible();
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('all content is visible without scrolling or animation', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const hidden = await page.$$eval('[data-reveal]', (els) =>
      els.filter((el) => {
        const s = getComputedStyle(el);
        return s.opacity !== '1' || s.visibility === 'hidden';
      }).length,
    );
    expect(hidden).toBe(0);
    await expect(page.locator('[data-hero-name]')).toHaveText('vignesh');
    // Neither smooth scrolling nor the custom cursor should be active.
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
    await expect(page.getByTestId('custom-cursor')).toHaveCount(0);
  });
});

test.describe('accessibility (axe)', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const theme of ['dark', 'light'] as const) {
    for (const route of ROUTES) {
      test(`${route} has no axe violations in ${theme}`, async ({ page }) => {
        await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        await expect(page.locator('html')).toHaveClass(new RegExp(theme));
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
        const summary = results.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.slice(0, 3).map((n) => `${n.target.join(' ')} :: ${n.failureSummary?.split('\n')[1] ?? ''}`),
        }));
        expect(summary).toEqual([]);
      });
    }
  }
});

test.describe('content', () => {
  test('hero states the new positioning, availability and actions', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Full-Stack Engineer, AI Infrastructure & Developer Tools');
    await expect(page.getByText('Open to software engineering opportunities · Bangalore, India')).toBeVisible();
    await expect(page.getByRole('link', { name: 'view projects' })).toHaveAttribute('href', '/projects');
    await expect(page.locator('#home').getByRole('link', { name: 'open source', exact: true })).toHaveAttribute(
      'href',
      '/open-source',
    );
    await expect(page.getByRole('link', { name: /^resume/ }).first()).toHaveAttribute('href', '/resume.pdf');
    const body = await page.locator('body').innerText();
    expect(body).not.toMatch(/10x/i);
  });

  test('homepage features the six projects in order', async ({ page }) => {
    await page.goto('/');
    const rows = page.locator('#projects ol > li');
    await expect(rows).toHaveCount(6);
    const hrefs = await rows.locator('a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(['fossel', 'skannr', 'loop-engine', 'stackforge', 'pgpulse', 'folio'].map((s) => `/projects/${s}`));
    const names = await rows.locator('a > span:nth-child(2) > span:first-child').allTextContents();
    expect(names.map((n) => n.trim())).toEqual(['Fossel', 'Skannr', 'Loop Engine', 'StackForge', 'PgPulse', 'Folio']);
  });

  test('open-source statistics match the committed snapshot', async ({ page }) => {
    await page.goto('/open-source');
    const merged = snapshot.mergedPullRequests.length;
    const repos = new Set(snapshot.mergedPullRequests.map((p) => p.repository)).size;
    await expect(page.getByText(`showing ${merged} of ${merged}`)).toBeVisible();
    await expect(page.locator('dl').first()).toContainText('merged external pull requests');
    const stat = (label: string) => page.locator('dl > div', { hasText: label }).first();
    await expect(stat('external repositories')).toContainText(String(repos));
    await page.locator('[data-testid="oss-pr"]').first().waitFor();
    expect(await page.locator('[data-testid="oss-pr"] a[href*="/7vignesh/"]').count()).toBe(0);
  });

  test('stale claims are gone from every page', async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route);
      const text = await page.locator('body').innerText();
      for (const stale of ['96.5%', 'Contributer', '10x speed', 'v1.0.6', 'in review at Supabase', 'code-analyzer']) {
        expect(text, `${route} contains "${stale}"`).not.toContain(stale);
      }
    }
  });

  test('Fossel case study shows verified metrics and the release split', async ({ page }) => {
    await page.goto('/projects/fossel');
    for (const text of ['93.9%', '0.76 ms', '2.98 ms', '697', 'merged to main, not yet released']) {
      await expect(page.getByText(text, { exact: false }).first()).toBeVisible();
    }
    await expect(page.getByRole('link', { name: 'npm package' })).toHaveAttribute('href', 'https://www.npmjs.com/package/fossel');
  });

  test('metadata points at the production origin, never localhost', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Vignesh Gopikrishnan | Full-Stack Engineer & AI Developer Tools');
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    const ogUrl = await page.locator('meta[property="og:url"]').getAttribute('content');
    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    for (const url of [canonical, ogUrl, ogImage]) expect(url).toMatch(/^https:\/\/www\.vignxsh\.dev/);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).not.toMatch(/\d+\+? merged/);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}');
    expect(ld['@type']).toBe('Person');
    expect(JSON.stringify(ld)).not.toContain('localhost');
  });
});

test.describe('responsive layout', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const [width, height] of VIEWPORTS) {
    test(`no horizontal overflow at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const errors = collectErrors(page);
      for (const route of ['/', '/projects', '/projects/fossel', '/projects/loop-engine', '/open-source', '/experience', '/hackathons']) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        const overflow = await page.evaluate(() => {
          const doc = document.documentElement;
          const wide = [...document.querySelectorAll<HTMLElement>('body *')]
            .filter((el) => {
              if (el.closest('[aria-hidden="true"], [inert]')) return false;
              const r = el.getBoundingClientRect();
              return r.width > 0 && r.right > doc.clientWidth + 1 && getComputedStyle(el).position !== 'fixed';
            })
            .slice(0, 3)
            .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)}`);
          return { scroll: doc.scrollWidth, client: doc.clientWidth, wide };
        });
        expect(overflow.scroll, `${route} @${width}: ${overflow.wide.join(' | ')}`).toBeLessThanOrEqual(overflow.client);
      }
      expect(errors).toEqual([]);
    });
  }

  test('mobile menu button opens the command palette and it can be dismissed from the keyboard', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    await page.getByRole('button', { name: /open command menu/i }).click();
    const input = page.getByPlaceholder(/type a command/i);
    await expect(input).toBeFocused();
    await input.fill('hackathons');
    await expect(page.getByRole('option', { name: /hackathons/ }).first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(input).toBeHidden();
  });
});
