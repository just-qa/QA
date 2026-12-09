import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../fixtures';

test.describe('Accessibility & Quality @a11y @regression', () => {
  test('PF-A11Y-001 no serious/critical axe violations (WCAG 2.1 A/AA)', async ({ portfolio, page }) => {
    test.slow();
    await page.addStyleTag({ content: '.reveal{opacity:1!important;transform:none!important;filter:none!important;transition:none!important}' });
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(
      serious.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')} — ${v.help}`),
    ).toEqual([]);
  });

  test('PF-A11Y-002 page has one h1, a lang attribute and a skip link', async ({ portfolio, page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.skip-link')).toHaveAttribute('href', '#main');
  });

  test('PF-A11Y-003 all images have alt text and icon-only links have accessible names', async ({ portfolio, page }) => {
    const imgsMissingAlt = await page.locator('img:not([alt])').count();
    expect(imgsMissingAlt).toBe(0);
    for (const link of await page.locator('.socials a').all()) {
      await expect(link).toHaveAttribute('aria-label', /.+/);
    }
  });

  test('PF-A11Y-004 interactive elements are reachable by keyboard and show focus', async ({ portfolio, page, browserName, isMobile }) => {
    // Safari/WebKit does not Tab to links by default (needs Option+Tab) and touch devices have no Tab key.
    test.skip(browserName === 'webkit' || isMobile, 'Tab-to-link is not default behaviour in WebKit / on touch devices');
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip-link')).toBeFocused();
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    expect(focused).toBe('A');
  });

  test('PF-A11Y-005 expandable controls expose aria-expanded state', async ({ portfolio }) => {
    await expect(portfolio.sampleScriptToggle).toHaveAttribute('aria-expanded', /^(true|false)$/);
    await expect(portfolio.navToggle).toHaveAttribute('aria-controls', 'navLinks');
  });

  test('PF-A11Y-006 light mode passes WCAG 2.1 A/AA with zero serious/critical axe violations', async ({ portfolio, page }) => {
    test.slow();
    await page.locator('#themeToggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('html')).not.toHaveClass(/theme-transition/);
    await page.addStyleTag({ content: '*{transition:none!important;animation:none!important}.reveal{opacity:1!important;transform:none!important;filter:none!important}' });
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(
      serious.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')} — ${v.help}`),
    ).toEqual([]);
  });

  test('PF-A11Y-007 case study detail page passes WCAG 2.1 A/AA', async ({ portfolio, page }) => {
    test.slow();
    await page.locator('a[href="/case/hris-regression"]').click();
    await expect(page.getByRole('heading', { level: 1, name: 'Automated HRIS Regression Suite' })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(
      serious.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')} — ${v.help}`),
    ).toEqual([]);
  });
});
