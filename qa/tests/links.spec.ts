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
    for (const path of ['/', '/styles.css', '/script.js', '/assets/justin-cuenza.jpg', '/assets/Cuenza_Justin_Resume.pdf', '/assets/Cuenza_Justin_Cover_Letter.pdf']) {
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

  test('PF-LNK-005 resume button uses a base-relative download link without target="_blank" and serves a valid PDF', async ({ portfolio, request }) => {
    const href = await portfolio.resumeBtn.getAttribute('href');
    expect(href).toMatch(/^\/.*assets\/Cuenza_Justin_Resume\.pdf$/);
    await expect(portfolio.resumeBtn).toHaveAttribute('download', 'Cuenza_Justin_Resume.pdf');
    await expect(portfolio.resumeBtn).not.toHaveAttribute('target', /.*/);

    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/pdf');
    const body = await res.body();
    expect(body.subarray(0, 5).toString('ascii')).toBe('%PDF-');
  });

  test('PF-LNK-006 cover letter button uses a base-relative download link without target="_blank" and serves a valid PDF', async ({ portfolio, request }) => {
    const href = await portfolio.coverLetterBtn.getAttribute('href');
    expect(href).toMatch(/^\/.*assets\/Cuenza_Justin_Cover_Letter\.pdf$/);
    await expect(portfolio.coverLetterBtn).toHaveAttribute('download', 'Cuenza_Justin_Cover_Letter.pdf');
    await expect(portfolio.coverLetterBtn).not.toHaveAttribute('target', /.*/);

    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/pdf');
    const body = await res.body();
    expect(body.subarray(0, 5).toString('ascii')).toBe('%PDF-');
  });
});
