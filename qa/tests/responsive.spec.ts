import { test, expect } from '../fixtures';
import { VIEWPORTS } from '../fixtures/test-data';

test.describe('Responsive layout @regression', () => {
  for (const [name, size] of Object.entries(VIEWPORTS)) {
    test(`PF-RSP-001 no horizontal overflow at ${name} (${size.width}px)`, async ({ portfolio, page }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, 'horizontal scroll overflow in px').toBeLessThanOrEqual(0);
    });
  }

  test('PF-RSP-002 hamburger is shown on mobile and hidden on desktop', async ({ portfolio, page }) => {
    await page.setViewportSize(VIEWPORTS.mobile);
    await expect(portfolio.navToggle).toBeVisible();
    await expect(portfolio.navLinks).toBeHidden();
    await page.setViewportSize(VIEWPORTS.desktop);
    await expect(portfolio.navToggle).toBeHidden();
    await expect(portfolio.navLinks).toBeVisible();
  });

  test('PF-RSP-003 hero buttons are fully visible and tappable on mobile', async ({ portfolio, page }) => {
    await page.setViewportSize(VIEWPORTS.mobile);
    for (const btn of [portfolio.viewShowcaseBtn, portfolio.resumeBtn, portfolio.coverLetterBtn, portfolio.contactBtn]) {
      await btn.scrollIntoViewIfNeeded();
      const box = await btn.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(40);
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width);
    }
  });

  test('PF-RSP-004 test case table remains reachable on mobile (scrollable wrapper)', async ({ portfolio, page }) => {
    await page.setViewportSize(VIEWPORTS.mobile);
    const wrap = portfolio.testCasePanel.locator('.table-wrap');
    await wrap.scrollIntoViewIfNeeded();
    const scrollable = await wrap.evaluate((el) => el.scrollWidth > el.clientWidth);
    expect(scrollable).toBe(true);
  });

  test('PF-RSP-005 visual baseline of hero (desktop)', async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'chromium-desktop' || (!!process.env.CI && process.platform !== 'win32'),
      'Windows visual baseline kept to local Chromium desktop to avoid cross-OS font rasterization noise',
    );
    await page.setViewportSize(VIEWPORTS.desktop);
    await page.goto('/');
    await expect(page.locator('#preloader')).toBeHidden({ timeout: 5000 });
    await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}.reveal{opacity:1!important;transform:none!important;filter:none!important}' });
    await expect(page.locator('.hero-inner')).toHaveScreenshot('hero-desktop.png', { maxDiffPixelRatio: 0.03 });
  });

  test('PF-RSP-006 back-to-top button never overlaps footer social icons', async ({ portfolio, page }) => {
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    const backBtn = page.locator('#backToTop');
    const socials = page.locator('.footer .socials');
    await expect(backBtn).toBeVisible();
    const b = (await backBtn.boundingBox())!;
    const s = (await socials.boundingBox())!;
    const overlaps = !(b.x + b.width <= s.x || s.x + s.width <= b.x || b.y + b.height <= s.y || s.y + s.height <= b.y);
    expect(overlaps, 'back-to-top overlaps footer social icons').toBe(false);
  });

  for (const [name, size] of Object.entries(VIEWPORTS)) {
    test(`PF-RSP-007 case study page has no horizontal overflow at ${name} (${size.width}px)`, async ({ portfolio, page }) => {
      await page.setViewportSize(size);
      await page.locator('a[href="/case/hris-regression"]').click();
      await expect(page.getByRole('heading', { level: 1, name: 'Automated HRIS Regression Suite' })).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, 'case study horizontal overflow in px').toBeLessThanOrEqual(0);
    });
  }
});
