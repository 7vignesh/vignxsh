import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES = ['/', '/projects', '/projects/stackforge', '/open-source', '/experience', '/hackathons'];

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

  test('sitemap lists project pages', async ({ request }) => {
    const body = await (await request.get('/sitemap.xml')).text();
    expect(body).toContain('/projects/stackforge');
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
    await expect(page.getByText(/showing 12 of/)).toBeVisible();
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
