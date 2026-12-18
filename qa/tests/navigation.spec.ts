import { test, expect } from '../fixtures';
import { SECTIONS } from '../fixtures/test-data';

test.describe('Navigation @regression', () => {
  for (const s of SECTIONS) {
    test(`PF-NAV-001 nav link "${s.nav}" scrolls to #${s.id}`, async ({ portfolio, page }) => {
      await portfolio.navigateTo(s.nav);
      await expect(page).toHaveURL(new RegExp(`#${s.id}$`));
      await expect(portfolio.section(s.id)).toBeInViewport({ ratio: 0.05 });
    });
  }

  test('PF-NAV-002 "View QA Showcase" button scrolls to projects', async ({ portfolio, page }) => {
    await portfolio.viewShowcaseBtn.click();
    await expect(page).toHaveURL(/#projects$/);
    await expect(portfolio.section('projects')).toBeInViewport({ ratio: 0.05 });
  });

  test('PF-NAV-003 navbar stays fixed, gains border, and reveals name after scrolling past hero', async ({ portfolio, page }) => {
    await expect(portfolio.nav).not.toHaveClass(/scrolled/);
    await expect(portfolio.nav).not.toHaveClass(/show-brand/);
    await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }));
    await expect(portfolio.nav).toHaveClass(/scrolled/);
    await expect(portfolio.nav).toHaveClass(/show-brand/);
    await expect(portfolio.nav.locator('.logo-name')).toHaveText('Justin Cuenza');
    await expect(portfolio.nav).toBeInViewport();
  });

  test('PF-NAV-004 mobile menu opens, closes on link click and on Escape', async ({ portfolio, page }) => {
    test.skip(!(await portfolio.isMobileLayout()), 'Hamburger only exists on mobile viewports');
    await portfolio.navToggle.click();
    await expect(portfolio.navLinks).toHaveClass(/open/);
    await page.keyboard.press('Escape');
    await expect(portfolio.navLinks).not.toHaveClass(/open/);
    await portfolio.navToggle.click();
    await portfolio.navLinks.getByRole('link', { name: 'About' }).click();
    await expect(portfolio.navLinks).not.toHaveClass(/open/);
  });

  test('PF-NAV-005 resume, GitHub, and LinkedIn links resolve safely', async ({ portfolio, page }) => {
    await expect(portfolio.resumeBtn).toHaveAttribute('href', /^\/.*assets\/Cuenza_Justin_Resume\.pdf$/);
    await expect(portfolio.resumeBtn).toHaveAttribute('download', /Cuenza_Justin_Resume\.pdf/);
    await expect(page.locator('#githubLink')).toHaveAttribute('href', 'https://github.com/just-qa');
    await expect(page.locator('#githubLink')).toHaveAttribute('rel', /noopener/);
    await expect(page.locator('#linkedinLink')).toHaveAttribute('href', 'https://www.linkedin.com/in/justin-cuenza-9609a92b2');
    await expect(page.locator('#linkedinLink')).toHaveAttribute('rel', /noopener/);
  });

  test('PF-NAV-006 command palette opens, filters commands, and closes via Close button or Escape', async ({ portfolio, page }) => {
    const modal = page.locator('#cmdModal');
    await page.locator('#cmdTrigger').click();
    await expect(modal).toBeVisible();
    await page.locator('#cmdInput').fill('BUG-0142');
    await expect(page.locator('#cmdList .cmd-item')).toHaveCount(1);
    await page.locator('#cmdClose').click();
    await expect(modal).toBeHidden();

    await page.locator('#cmdTrigger').click();
    await expect(modal).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });

  test('PF-NAV-007 QA X-Ray Inspector toggles blueprint outlines and live HUD', async ({ portfolio, page }) => {
    const trigger = page.locator('#xrayTrigger');
    test.skip(!(await trigger.isVisible()), 'X-Ray button in navbar is desktop-only (accessible via Ctrl+K on mobile)');
    const hud = page.locator('#xrayHud');
    await trigger.click();
    await expect(hud).toBeVisible();
    await expect(page.locator('#xrayOverflow')).toContainText('0px (OK)');
    await page.locator('#xrayClose').click();
    await expect(hud).toBeHidden();
  });

  test('PF-NAV-008 clicking navbar logo replays QA loader in-place without reloading the page', async ({ portfolio, page }) => {
    await page.evaluate(() => {
      (window as unknown as { __spaToken: string }).__spaToken = 'no-reload';
      window.scrollTo({ top: 900, behavior: 'instant' });
    });

    await portfolio.logo.click();
    await expect(portfolio.preloader).toBeVisible();
    await expect(portfolio.preloader).toBeHidden({ timeout: 5000 });

    const token = await page.evaluate(() => (window as unknown as { __spaToken?: string }).__spaToken);
    expect(token, 'page must not trigger a full reload').toBe('no-reload');
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBe(0);
  });

  test('PF-NAV-009 case study detail route opens and navigates back without reload', async ({ portfolio, page }) => {
    await page.locator('a[href="/case/hris-regression"]').click();
    await expect(page).toHaveURL(/\/case\/hris-regression$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Automated HRIS Regression Suite' })).toBeVisible();
    await page.locator('#caseBack').click();
    await expect(page).toHaveURL(/\/#projects$/);
  });
});
