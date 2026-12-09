import { useEffect, useState } from 'react';

type TestSummary = {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  passRate: number;
  durationMs: number;
  status: string;
  lastRun: string;
};

const FALLBACK_SUMMARY: TestSummary = {
  total: 56,
  passed: 54,
  failed: 0,
  skipped: 2,
  passRate: 100,
  durationMs: 0,
  status: 'passed',
  lastRun: '',
};

type Repo = {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  html_url: string;
};

const SUITE_BREAKDOWN = [
  { label: 'Smoke & Critical Path (@smoke)', count: 6, pct: 100 },
  { label: 'Navigation & SPA Routing (@regression)', count: 14, pct: 100 },
  { label: 'Showcase, Matrix & Sandbox (@regression)', count: 8, pct: 100 },
  { label: 'Responsive & Overflow (@regression)', count: 8, pct: 100 },
  { label: 'WCAG 2.1 A/AA Accessibility (@a11y)', count: 5, pct: 100 },
  { label: 'Skills, Content & Link Integrity', count: 10, pct: 100 },
];

const FALLBACK_REPOS: Repo[] = [
  {
    id: 1,
    name: 'QA',
    description: 'React + Vite + TypeScript QA Engineer portfolio with Playwright POM suite, interactive terminal, and WCAG 2.1 gate.',
    language: 'TypeScript',
    stargazers_count: 1,
    updated_at: new Date().toISOString(),
    html_url: 'https://github.com/just-qa/QA',
  },
];

function timeAgo(iso: string) {
  const days = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
  if (days === 0) return 'updated today';
  if (days === 1) return 'updated 1d ago';
  if (days < 30) return `updated ${days}d ago`;
  return `updated ${Math.floor(days / 30)}mo ago`;
}

export function QualityDashboard() {
  const [summary, setSummary] = useState<TestSummary>(FALLBACK_SUMMARY);
  const [summaryLive, setSummaryLive] = useState(false);
  const [repos, setRepos] = useState<Repo[]>(FALLBACK_REPOS);
  const [source, setSource] = useState<'live' | 'cached'>('cached');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('./test-results/summary.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<TestSummary> | null) => {
        if (!active || !data || typeof data.total !== 'number') return;
        setSummary({ ...FALLBACK_SUMMARY, ...data });
        setSummaryLive(true);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const lastRunLabel = summary.lastRun
    ? new Date(summary.lastRun).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'local baseline';

  const syncGitHub = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch('https://api.github.com/users/just-qa/repos?sort=updated&per_page=4', {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) return;
      const data = (await res.json()) as Repo[];
      if (Array.isArray(data) && data.length > 0) {
        setRepos(data.slice(0, 4));
        setSource('live');
      }
    } catch {
      // Keep snapshot if offline or rate-limited.
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section section-bordered" id="quality">
      <div className="container">
        <div className="section-head reveal">
          <span className="section-kicker">Telemetry &amp; Live Data</span>
          <h2>Quality Engineering Dashboard</h2>
          <p className="lead">Real test-suite coverage paired with live repository telemetry from GitHub.</p>
        </div>

        <div className="qd-grid">
          {/* Left: Automated QA Suite Metrics */}
          <article className="card qd-panel reveal">
            <div className="qd-head">
              <div>
                <span className="mono qd-kicker">PLAYWRIGHT + AXE-CORE</span>
                <h3>Portfolio Automation Matrix</h3>
              </div>
              <span className="qd-status mono">{summary.failed === 0 ? 'PASSING' : `${summary.failed} FAILED`}</span>
            </div>

            <div className="qd-kpis">
              <div className="qd-kpi">
                <span className="qd-kpi-val mono">{summary.total}</span>
                <span className="qd-kpi-lbl">Total Specs</span>
              </div>
              <div className="qd-kpi">
                <span className="qd-kpi-val mono">{summary.passRate}%</span>
                <span className="qd-kpi-lbl">Pass Rate</span>
              </div>
              <div className="qd-kpi">
                <span className="qd-kpi-val mono">{summary.failed}</span>
                <span className="qd-kpi-lbl">Failures</span>
              </div>
            </div>

            <p className="gh-time mono">
              {summaryLive ? 'Live from test-results/summary.json' : 'Fallback metrics'} · {summary.passed} passed · {summary.skipped} skipped · last run {lastRunLabel}
            </p>

            <ul className="qd-bars" aria-label="Test coverage by category">
              {SUITE_BREAKDOWN.map((item) => (
                <li key={item.label}>
                  <div className="qd-bar-meta">
                    <span>{item.label}</span>
                    <span className="mono">{item.count} specs</span>
                  </div>
                  <div className="qd-track" aria-hidden="true">
                    <div className="qd-fill" style={{ width: `${item.pct}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </article>

          {/* Right: Live GitHub Repositories */}
          <article className="card qd-panel reveal">
            <div className="qd-head">
              <div>
                <span className="mono qd-kicker">GITHUB.COM/JUST-QA</span>
                <h3>Recent Repositories</h3>
              </div>
              <button
                type="button"
                className={`qd-badge mono${source === 'live' ? ' is-live' : ''}`}
                onClick={syncGitHub}
                disabled={loading}
                aria-label="Sync live repositories from GitHub API"
              >
                {loading ? 'SYNCING...' : source === 'live' ? 'LIVE API ✓' : 'SYNC LIVE'}
              </button>
            </div>

            <ul className="gh-list">
              {repos.map((r) => (
                <li key={r.id}>
                  <a href={r.html_url} target="_blank" rel="noopener noreferrer" className="gh-item">
                    <div className="gh-top">
                      <strong className="mono">{r.name}</strong>
                      <span className="gh-meta mono">
                        {r.language && <span>{r.language}</span>}
                        <span>★ {r.stargazers_count}</span>
                      </span>
                    </div>
                    <p>{r.description || 'Quality assurance, automation, and software engineering project.'}</p>
                    <span className="gh-time mono">{timeAgo(r.updated_at)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
