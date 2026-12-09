import fs from 'node:fs';
import path from 'node:path';
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';

class SummaryReporter implements Reporter {
  private total = 0;
  private passed = 0;
  private failed = 0;
  private skipped = 0;

  onTestEnd(_test: TestCase, result: TestResult) {
    // Only count final attempt so retried tests aren't double-counted.
    if (result.status === 'skipped') {
      this.skipped += 1;
      this.total += 1;
      return;
    }
    if (result.retry > 0 && result.status === 'passed') {
      this.failed = Math.max(0, this.failed - 1);
      this.passed += 1;
      return;
    }
    if (result.retry === 0) this.total += 1;
    if (result.status === 'passed') this.passed += 1;
    else if (result.retry === 0) this.failed += 1;
  }

  onEnd(result: FullResult) {
    const executed = this.passed + this.failed;
    const passRate = executed > 0 ? Math.round((this.passed / executed) * 1000) / 10 : 0;
    const summary = {
      total: this.total,
      passed: this.passed,
      failed: this.failed,
      skipped: this.skipped,
      passRate,
      durationMs: Math.round(result.duration),
      status: result.status,
      lastRun: new Date().toISOString(),
    };

    const payload = `${JSON.stringify(summary, null, 2)}\n`;
    for (const rel of ['test-results/summary.json', 'public/test-results/summary.json']) {
      const outPath = path.resolve(process.cwd(), rel);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, payload);
    }
  }
}

export default SummaryReporter;
