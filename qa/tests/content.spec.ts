import { test, expect } from '../fixtures';
import { SKILL_GROUPS, TEST_CASE_IDS } from '../fixtures/test-data';

test.describe('Skills @regression', () => {
  for (const [group, skills] of Object.entries(SKILL_GROUPS)) {
    test(`PF-SKL-001 "${group}" lists all expected skills`, async ({ portfolio }) => {
      const pills = portfolio.skillGroup(group).locator('.pills li');
      await expect(pills).toHaveText(skills);
    });
  }
});

test.describe('QA Showcase @regression', () => {
  test('PF-SHW-001 sample script is collapsed by default and toggles open/closed', async ({ portfolio }) => {
    const { sampleScriptToggle: toggle, sampleScriptPanel: panel } = portfolio;
    await portfolio.section('projects').scrollIntoViewIfNeeded();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(panel.locator('pre')).not.toBeInViewport();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toContainText('Hide Sample Script');
    await expect(panel.locator('pre')).toBeVisible();
    await expect(panel).toContainText('expect');
    await expect(panel).toContainText('toHaveURL');

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toContainText('View Sample Script');
  });

  test('PF-SHW-002 test case matrix shows 4 rows with expected IDs and statuses', async ({ portfolio }) => {
    await expect(portfolio.testCaseTab).toHaveAttribute('aria-selected', 'true');
    const rows = portfolio.testCasePanel.locator('tbody tr');
    await expect(rows).toHaveCount(4);
    await expect(rows.locator('td:first-child')).toHaveText(TEST_CASE_IDS);
    await expect(portfolio.testCasePanel.locator('th')).toHaveText(['ID', 'Module', 'Steps', 'Expected Result', 'Status']);
    await expect(portfolio.testCasePanel.locator('.status')).toHaveText(['Pass', 'Pass', 'Fail', 'Blocked']);
  });

  test('PF-SHW-003 switching tabs shows bug report and hides matrix', async ({ portfolio }) => {
    await portfolio.openBugReport();
    await expect(portfolio.testCasePanel).toBeHidden();
    await expect(portfolio.bugReportTab).toHaveAttribute('aria-selected', 'true');
    await expect(portfolio.testCaseTab).toHaveAttribute('aria-selected', 'false');
    for (const label of ['Environment', 'Steps to Reproduce', 'Expected Result', 'Actual Result', 'SQL Verification']) {
      await expect(portfolio.bugReportPanel.locator('dt', { hasText: label })).toBeVisible();
    }
    await expect(portfolio.bugReportPanel.locator('.severity')).toContainText('High');
    await expect(portfolio.bugReportPanel.locator('pre')).toContainText('SELECT');
  });

  test('PF-SHW-004 tabs are keyboard accessible (arrow keys)', async ({ portfolio, page }) => {
    await portfolio.testCaseTab.focus();
    await page.keyboard.press('ArrowRight');
    await expect(portfolio.bugReportTab).toBeFocused();
    await expect(portfolio.bugReportPanel).toBeVisible();
    await page.keyboard.press('ArrowLeft');
    await expect(portfolio.testCaseTab).toBeFocused();
    await expect(portfolio.testCasePanel).toBeVisible();
  });

  test('PF-SHW-005 case study category filter shows only matching cards', async ({ portfolio, page }) => {
    const automationBtn = page.locator('[data-filter="automation"]');
    await automationBtn.scrollIntoViewIfNeeded();
    await expect(page.locator('.showcase-header')).toHaveClass(/visible/);
    await automationBtn.click();
    await expect(automationBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#projectsGrid .project:visible')).toHaveCount(1);
    await expect(page.locator('#projectsGrid .project:visible')).toContainText('Automated HRIS Regression Suite');

    await page.locator('[data-filter="all"]').click();
    await expect(page.locator('#projectsGrid .project:visible')).toHaveCount(4);
  });

  test('PF-SHW-006 test case matrix status filter narrows rows by Pass/Fail/Blocked', async ({ portfolio, page }) => {
    const failBtn = page.locator('[data-status-filter="fail"]');
    await failBtn.scrollIntoViewIfNeeded();
    await failBtn.click();
    await expect(failBtn).toHaveAttribute('aria-pressed', 'true');
    const visibleRows = portfolio.testCasePanel.locator('tbody tr:visible');
    await expect(visibleRows).toHaveCount(1);
    await expect(visibleRows.first()).toContainText('TC-LV-003');

    await page.locator('[data-status-filter="all"]').click();
    await expect(portfolio.testCasePanel.locator('tbody tr:visible')).toHaveCount(4);
  });

  test('PF-SHW-007 live in-browser QA check runs all 5 assertions and reports pass summary', async ({ portfolio, page }) => {
    const runBtn = page.locator('#runLiveQaBtn');
    const log = page.locator('#liveQaLog');
    await runBtn.scrollIntoViewIfNeeded();
    await runBtn.click();
    await expect(log).toBeVisible();
    await expect(log.locator('.qa-pass')).toHaveCount(5, { timeout: 5000 });
    await expect(log.locator('.qa-summary')).toContainText('5/5 live checks passed');
  });

  test('PF-SHW-008 live QA sandbox evaluates presets and reproduces BUG-0142', async ({ portfolio, page }) => {
    const sandboxTab = page.getByRole('tab', { name: 'Live QA Sandbox' });
    await sandboxTab.scrollIntoViewIfNeeded();
    await sandboxTab.click();
    await expect(page.locator('#panel-c')).toBeVisible();
    await page.locator('[data-preset="bug"]').click();
    await expect(page.locator('#sandboxOutput')).toContainText('FAIL · BUG-0142');
    await expect(page.locator('#sandboxOutput')).toContainText('deduction_amount');
  });
});

test.describe('Experience & Education @regression', () => {
  test('PF-EXP-001 timeline lists both roles with correct dates', async ({ portfolio }) => {
    const items = portfolio.section('experience').locator('.timeline-item');
    await expect(items).toHaveCount(2);
    await expect(items.nth(0)).toContainText('Quality Assurance Associate');
    await expect(items.nth(0)).toContainText('July 2025 – Present');
    await expect(items.nth(0).locator('.bullets li')).toHaveCount(3);
    await expect(items.nth(1)).toContainText('IT Helpdesk');
    await expect(items.nth(1)).toContainText('July 2024 – June 2025');
    await expect(items.nth(1).locator('.bullets li')).toHaveCount(2);
  });

  test('PF-EDU-001 education entries are correct', async ({ portfolio }) => {
    const edu = portfolio.section('education');
    await expect(edu.locator('.edu')).toHaveCount(2);
    await expect(edu).toContainText('Systems Technology Institute');
    await expect(edu).toContainText('GPA: 1.4');
    await expect(edu).toContainText('Ebenezer Christian Academy');
  });
});
