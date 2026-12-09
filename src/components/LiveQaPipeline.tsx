import { useEffect, useState } from 'react';
import { useCopy } from '../hooks';

type Summary = {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  passRate: number;
  lastRun: string;
};

const FALLBACK: Summary = {
  total: 56,
  passed: 54,
  failed: 0,
  skipped: 2,
  passRate: 100,
  lastRun: '',
};

const REPO = 'https://github.com/just-qa/QA';

type ToolTab = {
  id: string;
  label: string;
  file: string;
  href: string;
  linkLabel: string;
  code: string;
};

const TOOLS: ToolTab[] = [
  {
    id: 'api',
    label: 'Python API (pytest)',
    file: 'api-tests/test_portfolio_endpoints.py',
    href: `${REPO}/tree/main/api-tests`,
    linkLabel: 'View api-tests/ on GitHub',
    code: `$ pytest -v api-tests/
test_portfolio_routes_return_200[/]                  PASSED
test_summary_json_schema                             PASSED
test_security_and_cache_headers                      PASSED
test_response_latency_under_sla (< 3.0s)             PASSED
test_external_links_reachable[github.com/just-qa]    PASSED`,
  },
  {
    id: 'sql',
    label: 'SQL Integrity',
    file: 'sql/hris_data_integrity_checks.sql',
    href: `${REPO}/tree/main/sql`,
    linkLabel: 'View sql/ on GitHub',
    code: `-- Zero-row check: approved unpaid leave missing payroll deduction (BUG-0142)
SELECT l.leave_id, l.employee_id, l.days, p.deduction_amount
FROM leave_requests l
LEFT JOIN payroll_items p ON p.leave_id = l.leave_id
WHERE l.leave_type = 'UNPAID' AND l.status = 'APPROVED'
  AND (p.deduction_amount IS NULL OR p.deduction_amount <= 0);`,
  },
  {
    id: 'cli',
    label: 'CLI Runner',
    file: 'scripts/run-tests.sh',
    href: `${REPO}/blob/main/scripts/run-tests.sh`,
    linkLabel: 'View scripts/ on GitHub',
    code: `# Run UI (TypeScript + Playwright), API (pytest), or both from one entry point
./scripts/run-tests.sh --ui
./scripts/run-tests.sh --api
./scripts/run-tests.sh --all`,
  },
  {
    id: 'docker',
    label: 'Docker & CI',
    file: 'Dockerfile · .github/workflows/qa-regression.yml',
    href: `${REPO}/blob/main/Dockerfile`,
    linkLabel: 'View Dockerfile on GitHub',
    code: `# Headless Playwright container (mcr.microsoft.com/playwright:v1.49.0-noble)
docker build -t qa-portfolio .
docker run --rm qa-portfolio

# Scheduled weekly in GitHub Actions (cron: '0 2 * * 1') — UI + API reports uploaded`,
  },
];

function formatTimestamp(iso: string) {
  if (!iso) return 'local snapshot';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function LiveQaPipeline() {
  const [summary, setSummary] = useState<Summary>(FALLBACK);
  const [live, setLive] = useState(false);
  const [activeId, setActiveId] = useState<string>('api');
  const [copyLabel, copy] = useCopy('Copy');

  useEffect(() => {
    let mounted = true;
    fetch('./test-results/summary.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<Summary> | null) => {
        if (!mounted || !data || typeof data.total !== 'number') return;
        setSummary({ ...FALLBACK, ...data });
        setLive(true);
      })
      .catch(() => undefined);
    return () => { mounted = false; };
  }, []);

  const current = TOOLS.find((t) => t.id === activeId) ?? TOOLS[0];

  return (
    <section className="section section-bordered live-pipeline-section" id="pipeline">
      <div className="container">
        <div className="card lp-shell reveal">
          <div className="lp-head">
            <div>
              <span className="section-kicker">Live Automation &amp; QA Pipeline</span>
              <h2 className="lp-title">Real test telemetry &amp; repository tooling</h2>
            </div>
            <div className="lp-status-wrap">
              <span className={`lp-live-pill mono${live ? ' is-live' : ''}`}>
                <span className="lp-dot" aria-hidden="true" />
                {live ? 'Live · test-results/summary.json' : 'Fallback · local snapshot'}
              </span>
              <a href={`${REPO}/tree/main/qa`} target="_blank" rel="noopener noreferrer" className="lp-repo-link mono">
                just-qa/QA ↗
              </a>
            </div>
          </div>

          <div className="lp-metrics" aria-label="Live Playwright run metrics">
            <div className="lp-stat">
              <span className="lp-stat-label mono">Pass Rate</span>
              <strong className="lp-stat-val mono">{summary.passRate}%</strong>
            </div>
            <div className="lp-stat">
              <span className="lp-stat-label mono">Passed / Total</span>
              <strong className="lp-stat-val mono">{summary.passed} / {summary.total}</strong>
            </div>
            <div className="lp-stat">
              <span className="lp-stat-label mono">Failed / Skipped</span>
              <strong className="lp-stat-val mono">{summary.failed} / {summary.skipped}</strong>
            </div>
            <div className="lp-stat">
              <span className="lp-stat-label mono">Last Run</span>
              <strong className="lp-stat-val lp-stat-date mono">{formatTimestamp(summary.lastRun)}</strong>
            </div>
          </div>

          <div className="lp-tools">
            <div className="lp-tab-bar" role="tablist" aria-label="Repository QA tools">
              {TOOLS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={t.id === current.id}
                  className={`lp-tab${t.id === current.id ? ' active' : ''}`}
                  onClick={() => setActiveId(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="code-block lp-code" role="tabpanel">
              <div className="code-head">
                <span>{current.file}</span>
                <div className="lp-code-actions">
                  <a href={current.href} target="_blank" rel="noopener noreferrer" className="lp-gh-link">
                    {current.linkLabel} ↗
                  </a>
                  <button
                    type="button"
                    className="copy"
                    onClick={() => copy(current.code, `${current.label} snippet copied`)}
                  >
                    {copyLabel}
                  </button>
                </div>
              </div>
              <pre tabIndex={0} aria-label={`${current.label} preview`}><code>{current.code}</code></pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
