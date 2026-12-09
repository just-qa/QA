import { test, expect } from '../fixtures';
import { PROFILE, SECTIONS, PROJECT_TITLES } from '../fixtures/test-data';

test.describe('Smoke @smoke', () => {
  test('PF-SMK-001 page loads with correct title and no console errors', async ({ portfolio, page, consoleErrors }) => {
    await expect(page).toHaveTitle(/Justin Cuenza/);
    await page.waitForLoadState('load');
    // Ignore third-party font loading failures in offline/CI-restricted networks.
    const relevant = consoleErrors.filter((e) => !/fonts\.(googleapis|gstatic)/.test(e) && !/ERR_(INTERNET|NAME|CONNECTION)/.test(e));
    expect(relevant, `Console errors: ${relevant.join('\n')}`).toEqual([]);
    await expect(portfolio.heroHeading).toContainText(PROFILE.name);
  });

  test('PF-SMK-002 hero shows title, location, honors badge, and portrait photo', async ({ portfolio, page }) => {
    await expect(page.locator('.logo')).toContainText(PROFILE.name);
    await expect(page.locator('.logo')).not.toContainText('justin.qa');
    await expect(page.locator('.hero-title')).toContainText(PROFILE.title);
    await expect(page.locator('.hero-location')).toContainText(PROFILE.location);
    await expect(page.locator('.badge')).toContainText(PROFILE.badge);
    const portrait = page.locator('.portrait-frame img');
    await expect(portrait).toBeVisible();
    const loaded = await portrait.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
    expect(loaded, 'hero portrait image loaded').toBe(true);
  });

  test('PF-SMK-003 all main sections are present', async ({ portfolio }) => {
    for (const s of SECTIONS) {
      await expect(portfolio.section(s.id), `section #${s.id}`).toBeAttached();
    }
  });

  test('PF-SMK-004 all four case studies render', async ({ portfolio }) => {
    for (const title of PROJECT_TITLES) {
      await expect(portfolio.projectCard(title)).toHaveCount(1);
    }
  });

  test('PF-SMK-005 contact details are correct', async ({ portfolio, page }) => {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${PROFILE.email}`;
    await expect(portfolio.contactBtn).toHaveAttribute('href', gmailUrl);
    const contact = portfolio.section('contact');
    await expect(contact.getByRole('link', { name: PROFILE.email })).toHaveAttribute('href', gmailUrl);
    await expect(contact.getByRole('link', { name: PROFILE.phone })).toHaveAttribute('href', PROFILE.phoneHref);
  });

  test('PF-SMK-006 opening QA curtain runs on load and dismisses cleanly', async ({ page }) => {
    await page.goto('/');
    const preloader = page.locator('#preloader');
    await expect(preloader).toBeHidden({ timeout: 5000 });
    await expect(page.locator('html')).toHaveClass(/intro-ready/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
