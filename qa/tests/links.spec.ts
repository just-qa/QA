import { test, expect } from '../fixtures';

test.describe('Links & integrity @regression', () => {
  test('PF-LNK-001 every in-page anchor points to an existing element', async ({ portfolio, page }) => {
    const hrefs = await page.$$eval('a[href^="#"]', (as) => as.map((a) => a.getAttribute('href')!).filter((h) => h.length > 1));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of new Set(hrefs)) {
      await expect(page.locator(href), `anchor target ${href}`).toBeAttached();
    }
  });

  test('PF-LNK-002 external links open safely (rel noopener)', async ({ portfolio, page }) => {
    const blank = page.locator('a[target="_blank"]');
    for (const a of await blank.all()) {
      await expect(a).toHaveAttribute('rel', /noopener/);
    }
  });

  test('PF-LNK-003 required static assets return HTTP 200', async ({ request }) => {
    for (const path of ['/', '/styles.css', '/script.js', '/assets/justin-cuenza.jpg', '/assets/Cuenza_Justin_Resume.pdf']) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
    }
  });

  test('PF-LNK-004 reveal animation never leaves content permanently hidden', async ({ portfolio, page }) => {
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) {
        // 'instant' bypasses the page's CSS smooth-scroll so steps are deterministic under load.
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 80));
      }
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
    });
    await page.waitForTimeout(500);
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('.reveal:not(.visible)')].map((e) => `${e.className} top=${Math.round(e.getBoundingClientRect().top)} h=${Math.round(e.getBoundingClientRect().height)} y=${Math.round(scrollY)} ih=${innerHeight}`));
    expect(hidden).toEqual([]);
  });
});
