import { useEffect, useRef, useState } from 'react';
import {
  API_FLOW, BUG_STEPS, FILTERS, SANDBOX_PRESETS, TEST_CASES, evaluateSandbox,
  type FilterKey, type SandboxInput, type TestStatus,
} from '../data/content';
import { API4_HTML, CODE1_HTML, FLOW2_HTML, SQLVERIFY_HTML } from '../data/snippets';
import { pulseRouteLoader, useCopy, useEvent } from '../hooks';
import { Link } from '../router';

type TabKey = 'a' | 'b' | 'c';

export function CodeBlock({ id, file, html, label, inline }: { id: string; file: string; html: string; label: string; inline?: boolean }) {
  const [text, copy] = useCopy('Copy');
  const ref = useRef<HTMLPreElement>(null);
  return (
    <div className={`code-block${inline ? ' inline-code-wrap' : ''}`}>
      <div className="code-head">
        <span>{file}</span>
        <button type="button" className="copy" data-copy={id} onClick={() => copy(ref.current?.innerText ?? '', 'Snippet copied to clipboard')}>{text}</button>
      </div>
      {/* Trusted, repo-authored pre-highlighted markup */}
      <pre ref={ref} id={id} className={inline ? 'inline-code' : undefined} tabIndex={0} aria-label={label}>
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  );
}

function Toggle({ id, open, onToggle, openText, closedText }: { id: string; open: boolean; onToggle: () => void; openText: string; closedText: string }) {
  return (
    <div className="project-actions">
      <button className="toggle" type="button" aria-expanded={open} aria-controls={id} data-toggle={id} onClick={onToggle}>
        <span className="toggle-label">{open ? openText : closedText}</span>
        <svg className="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg>
      </button>
    </div>
  );
}

function CaseLink({ slug, navigate }: { slug: string; navigate: (to: string) => void }) {
  return (
    <Link to={`/case/${slug}`} navigate={navigate} className="case-link">
      Read full case study <span aria-hidden="true">→</span>
    </Link>
  );
}

const Collapsible = ({ id, open, children }: { id: string; open: boolean; children: React.ReactNode }) => (
  <div className={`collapsible${open ? ' open' : ''}`} id={id}>
    <div className="collapsible-inner">{children}</div>
  </div>
);

function Sandbox() {
  const [input, setInput] = useState<SandboxInput>(SANDBOX_PRESETS.valid.input);
  const [result, setResult] = useState(() => evaluateSandbox(SANDBOX_PRESETS.valid.input));
  const run = (value: SandboxInput) => setResult(evaluateSandbox(value));

  return (
    <div className="sandbox">
      <div className="sandbox-intro">
        <p className="panel-note">Interactive Leave &amp; Payroll Rule Simulator — test boundary, negative, and buggy-build scenarios live.</p>
        <div className="sandbox-presets" role="group" aria-label="Quick QA test presets">
          {Object.entries(SANDBOX_PRESETS).map(([key, p]) => (
            <button key={key} type="button" className="status-filter" data-preset={key} onClick={() => { setInput(p.input); run(p.input); }}>{p.label}</button>
          ))}
        </div>
      </div>

      <form className="sandbox-form" id="sandboxForm" noValidate onSubmit={(e) => { e.preventDefault(); run(input); }}>
        <div className="field">
          <label htmlFor="sbType">Leave Type</label>
          <select id="sbType" value={input.type} onChange={(e) => setInput({ ...input, type: e.target.value as SandboxInput['type'] })}>
            <option value="vacation">Vacation Leave (Paid)</option>
            <option value="unpaid">Unpaid Leave (Payroll Deduction)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="sbBalance">Available Balance (days)</label>
          <input type="number" id="sbBalance" value={input.balance} min={0} max={30} step={1} onChange={(e) => setInput({ ...input, balance: Number(e.target.value) })} />
        </div>
        <div className="field">
          <label htmlFor="sbDays">Days Requested</label>
          <input type="number" id="sbDays" value={input.days} min={-5} max={30} step={1} onChange={(e) => setInput({ ...input, days: Number(e.target.value) })} />
        </div>
        <div className="field field-toggle">
          <label className="checkbox-label" htmlFor="sbBuggy">
            <input type="checkbox" id="sbBuggy" checked={input.buggy} onChange={(e) => setInput({ ...input, buggy: e.target.checked })} />
            <span>Simulate Build 2.14.0-rc1 (BUG-0142 active)</span>
          </label>
        </div>
        <button type="submit" className="btn btn-primary sandbox-run">Run QA Assertion</button>
      </form>

      <div className="sandbox-output" id="sandboxOutput" aria-live="polite">
        <div className="sandbox-verdict">
          <span className={`status ${result.status}`}>{result.statusLabel}</span>
          <span className="mono bug-id">{result.tcId}</span>
          <strong>{result.title}</strong>
        </div>
        <div className="sandbox-details">
          <div><span>Expected Result</span>{result.expected}</div>
          <div><span>Actual Build Output</span>{result.actual}</div>
        </div>
        <pre className="sandbox-sql">{result.sql}</pre>
      </div>
    </div>
  );
}

function TestMatrix() {
  const [filter, setFilter] = useState<'all' | TestStatus>('all');
  const count = (s: TestStatus) => TEST_CASES.filter((t) => t.status === s).length;
  const filters: { key: 'all' | TestStatus; label: string }[] = [
    { key: 'all', label: `All (${TEST_CASES.length})` },
    { key: 'pass', label: `Pass (${count('pass')})` },
    { key: 'fail', label: `Fail (${count('fail')})` },
    { key: 'blocked', label: `Blocked (${count('blocked')})` },
  ];
  return (
    <>
      <div className="matrix-toolbar">
        <p className="panel-note">Scenario: Payroll — Leave Balance Deduction</p>
        <div className="status-filters" role="group" aria-label="Filter test cases by status">
          {filters.map((f) => (
            <button key={f.key} type="button" className={`status-filter${filter === f.key ? ' active' : ''}`} data-status-filter={f.key} aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>{f.label}</button>
          ))}
        </div>
      </div>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Sample test case matrix (scrollable)">
        <table className="matrix">
          <thead><tr><th>ID</th><th>Module</th><th>Steps</th><th>Expected Result</th><th>Status</th></tr></thead>
          <tbody>
            {TEST_CASES.map((t) => (
              <tr key={t.id} data-status={t.status} hidden={filter !== 'all' && t.status !== filter}>
                <td data-label="ID" className="mono">{t.id}</td>
                <td data-label="Module">{t.module}</td>
                <td data-label="Steps">{t.steps.map((s, i) => <span key={s}>{i > 0 && <br />}{s}</span>)}</td>
                <td data-label="Expected Result">{t.expected}</td>
                <td data-label="Status"><span className={`status ${t.status}`}>{t.label}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function BugReport() {
  return (
    <div className="bug">
      <div className="bug-head">
        <span className="mono bug-id">BUG-0142</span>
        <h4>Approved unpaid leave is not deducted from payslip for the cutoff period</h4>
        <span className="severity">Severity: High</span>
      </div>
      <dl className="bug-grid">
        <div className="full"><dt>Environment</dt><dd>QA / Staging · Chrome (latest) · Windows 11 · Build 2.14.0-rc1 · MySQL 8.0</dd></div>
        <div className="full"><dt>Steps to Reproduce</dt><dd><ol>{BUG_STEPS.map((s) => <li key={s}>{s}</li>)}</ol></dd></div>
        <div className="compare-box compare-expected"><dt>Expected Result</dt><dd>Payslip shows an “Unpaid Leave” deduction equal to 3 × daily rate.</dd></div>
        <div className="compare-box compare-actual"><dt>Actual Result</dt><dd>No deduction line is shown; net pay equals the full-cutoff amount.</dd></div>
        <div className="full">
          <dt>SQL Verification</dt>
          <dd>
            <p>Confirmed the approved leave record exists in MySQL but was not picked up by the payroll run:</p>
            <CodeBlock id="sql-verify-pre" file="mysql · verification query" html={SQLVERIFY_HTML} label="SQL verification query" inline />
          </dd>
        </div>
      </dl>
    </div>
  );
}

function LiveQaRunner() {
  const [rows, setRows] = useState<{ ok: boolean; name: string; ms: number }[]>([]);
  const [summary, setSummary] = useState('');
  const [shown, setShown] = useState(false);
  const [running, setRunning] = useState(false);
  const [ranOnce, setRanOnce] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  const checks = [
    { name: 'Hero portrait & image assets loaded', run: () => { const img = document.querySelector<HTMLImageElement>('.portrait-frame img'); return Boolean(img && img.complete && img.naturalWidth > 0); } },
    { name: 'All 6 navigation anchors resolve to live sections', run: () => [...document.querySelectorAll('#navLinks a[href^="#"]')].every((a) => Boolean(document.querySelector(a.getAttribute('href')!))) },
    { name: 'All 4 QA case studies & artifact tabs mounted', run: () => document.querySelectorAll('#projectsGrid .project').length === 4 && document.querySelectorAll('.tab').length >= 3 },
    { name: 'Zero horizontal overflow on current viewport', run: () => document.documentElement.scrollWidth <= document.documentElement.clientWidth },
    { name: 'Accessibility essentials (lang, 1x h1, skip link, alt attrs)', run: () => document.documentElement.lang === 'en' && document.querySelectorAll('h1').length === 1 && Boolean(document.querySelector('.skip-link')) && document.querySelectorAll('img:not([alt])').length === 0 },
  ];

  const run = async () => {
    if (running) return;
    setRunning(true);
    setShown(true);
    setRows([]);
    setSummary('');
    const start = performance.now();
    let passed = 0;
    for (const check of checks) {
      const t0 = performance.now();
      await new Promise((r) => setTimeout(r, 95));
      const ok = check.run();
      if (ok) passed += 1;
      const ms = Math.max(1, Math.round(performance.now() - t0 - 95));
      setRows((prev) => [...prev, { ok, name: check.name, ms }]);
    }
    setSummary(`Summary: ${passed}/${checks.length} live checks passed in ${Math.round(performance.now() - start)}ms (${window.innerWidth}×${window.innerHeight})`);
    setRunning(false);
    setRanOnce(true);
  };

  useEvent('app:run-live-check', () => {
    btnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(run, 320);
  });

  return (
    <div className="qa-proof card reveal">
      <div className="qa-proof-main">
        <div className="qa-proof-text">
          <div className="qa-proof-badge mono">SELF-TESTED PORTFOLIO</div>
          <p>This site ships with its own standardized <strong>Playwright + TypeScript (POM)</strong> automation suite covering smoke, navigation, responsive layouts, and WCAG 2.1 accessibility across <strong>6 desktop &amp; mobile browser profiles</strong>.</p>
        </div>
        <button ref={btnRef} type="button" className="btn-run-qa" id="runLiveQaBtn" aria-expanded={shown} aria-controls="liveQaLog" disabled={running} onClick={run}>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4" /></svg>
          <span>{ranOnce ? 'Re-run Check' : 'Run Live Check'}</span>
        </button>
      </div>
      <div className="qa-console" id="liveQaLog" role="region" aria-label="Live QA check output" aria-live="polite" hidden={!shown}>
        <div className="qa-console-head">&gt; playwright-lite · live-dom-smoke-runner</div>
        {rows.map((r) => (
          <div className="qa-line" key={r.name}>
            <span className={r.ok ? 'qa-pass' : 'qa-fail'}>{r.ok ? 'PASS' : 'FAIL'}</span>
            <span className="qa-check-name">{r.name}</span>
            <span className="qa-timing">{r.ms}ms</span>
          </div>
        ))}
        {summary && <div className="qa-summary">{summary}</div>}
      </div>
    </div>
  );
}

export function Showcase({ navigate }: { navigate: (to: string) => void }) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [tab, setTab] = useState<TabKey>('a');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const tabRefs = useRef<Record<TabKey, HTMLButtonElement | null>>({ a: null, b: null, c: null });
  const tabs: { key: TabKey; label: string }[] = [
    { key: 'a', label: 'Sample Test Case Matrix' },
    { key: 'b', label: 'Sample Bug Report' },
    { key: 'c', label: 'Live QA Sandbox' },
  ];

  const toggle = (id: string) => setOpen((o) => ({ ...o, [id]: !o[id] }));
  const show = (cat: string) => filter === 'all' || filter === cat;

  useEvent<TabKey>('app:open-tab', (k) => {
    setFilter('all');
    setTab(k);
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  });
  useEvent('app:open-code1', () => {
    setFilter('all');
    setOpen((o) => ({ ...o, code1: true }));
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  });

  const didMount = useRef(false);
  useEffect(() => {
    // Only animate card re-entry when the user actively switches filter (not on initial mount)
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    let order = 0;
    const els = [...document.querySelectorAll<HTMLElement>('#projectsGrid .project')];
    els.forEach((c) => {
      c.classList.remove('filter-enter');
      if (c.hidden) return;
      c.classList.add('visible');
      c.style.setProperty('--stagger', `${order * 40}ms`);
      void c.offsetWidth;
      c.classList.add('filter-enter');
      order += 1;
    });
    const cleanup = window.setTimeout(() => {
      els.forEach((c) => c.classList.remove('filter-enter'));
    }, 500);
    return () => clearTimeout(cleanup);
  }, [filter]);

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    e.preventDefault();
    setTab(tabs[next].key);
    tabRefs.current[tabs[next].key]?.focus();
  };

  return (
    <section className="section section-bordered" id="projects">
      <div className="container">
        <div className="showcase-header reveal">
          <div className="section-head">
            <span className="section-kicker">QA Showcase</span>
            <h2>Selected Case Studies &amp; Artifacts</h2>
            <p className="lead">Sanitized examples of my test automation, deployment tooling, defect reporting, and backend validation work. No confidential or client data is shown.</p>
          </div>
          <div className="filter-bar" role="group" aria-label="Filter case studies by category">
            {FILTERS.map((f) => (
              <button key={f.key} type="button" className={`filter-btn${filter === f.key ? ' active' : ''}`} data-filter={f.key} aria-pressed={filter === f.key} onClick={() => { pulseRouteLoader(); setFilter(f.key); }}>{f.label}</button>
            ))}
          </div>
        </div>

        <div className="projects" id="projectsGrid">
          <article className="card project reveal" data-category="automation" hidden={!show('automation')}>
            <div className="project-top">
              <span className="project-num mono">CASE 01 · AUTOMATION</span>
              <ul className="tags"><li>Playwright</li><li>TypeScript</li><li>VS Code</li><li>Git</li></ul>
            </div>
            <h3>Automated HRIS Regression Suite <span className="muted">(Playwright + TypeScript)</span></h3>
            <dl className="ps">
              <div><dt>Problem</dt><dd>Repetitive manual regression checks before urgent payroll and HRIS releases.</dd></div>
              <div><dt>Solution</dt><dd>Built modular Page Object Model (POM) Playwright scripts covering login, leave filing, and core user flows.</dd></div>
            </dl>
            <Toggle id="code1" open={!!open.code1} onToggle={() => toggle('code1')} openText="Hide Sample Script" closedText="View Sample Script" />
            <CaseLink slug="hris-regression" navigate={navigate} />
            <Collapsible id="code1" open={!!open.code1}>
              <CodeBlock id="code1-pre" file="tests/login.spec.ts" html={CODE1_HTML} label="Sample Playwright script" />
            </Collapsible>
          </article>

          <article className="card project reveal" data-category="tooling" hidden={!show('tooling')}>
            <div className="project-top">
              <span className="project-num mono">CASE 02 · WORKFLOW TOOLING</span>
              <ul className="tags"><li>Windows Batch (.bat)</li><li>Jenkins</li><li>MySQL</li></ul>
            </div>
            <h3>Automated Patch &amp; DB Deployment Utility <span className="muted">(Windows .bat + Jenkins)</span></h3>
            <dl className="ps">
              <div><dt>Problem</dt><dd>Manual database credential lookups and slow patch applications delayed QA environment setup.</dd></div>
              <div><dt>Solution</dt><dd>Developed an on-demand Windows Batch (.bat) utility that reads server configs dynamically, applies fixes to target paths via Jenkins workflows, and scans MySQL logs for deployment errors.</dd></div>
            </dl>
            <Toggle id="flow2" open={!!open.flow2} onToggle={() => toggle('flow2')} openText="Hide Execution Flow" closedText="View Execution Flow" />
            <CaseLink slug="patch-deployment" navigate={navigate} />
            <Collapsible id="flow2" open={!!open.flow2}>
              <CodeBlock id="flow2-pre" file="deploy-qa-patch.bat (sanitized flow)" html={FLOW2_HTML} label="Sanitized batch deployment execution flow" />
            </Collapsible>
          </article>

          <article className="card project project-wide reveal" data-category="artifacts" hidden={!show('artifacts')}>
            <div className="project-top">
              <span className="project-num mono">CASE 03 · QA DOCUMENTATION</span>
              <ul className="tags"><li>Test Case Design</li><li>Defect Tracking</li><li>MySQL</li></ul>
            </div>
            <h3>Interactive QA Artifacts <span className="muted">(Sample Test Case &amp; Bug Report)</span></h3>
            <p className="project-desc">Sanitized, fictional payroll scenario showing how I structure test coverage, execute status tracking, and write developer-ready defect reports backed by SQL checks.</p>

            <div className="workspace-shell">
              <div className="workspace-bar">
                <div className="tabs" role="tablist" aria-label="QA artifacts">
                  {tabs.map((t, i) => (
                    <button
                      key={t.key}
                      ref={(el) => { tabRefs.current[t.key] = el; }}
                      className={`tab${tab === t.key ? ' active' : ''}`}
                      role="tab"
                      id={`tab-${t.key}`}
                      aria-selected={tab === t.key}
                      aria-controls={`panel-${t.key}`}
                      tabIndex={tab === t.key ? 0 : -1}
                      type="button"
                      onClick={() => setTab(t.key)}
                      onKeyDown={(e) => onTabKey(e, i)}
                    >{t.label}</button>
                  ))}
                </div>
                <span className="workspace-tag mono">sanitized · payroll-leave-suite</span>
              </div>
              <div className={`tab-panel${tab === 'a' ? ' active' : ''}`} id="panel-a" role="tabpanel" aria-labelledby="tab-a" hidden={tab !== 'a'}><TestMatrix /></div>
              <div className={`tab-panel${tab === 'b' ? ' active' : ''}`} id="panel-b" role="tabpanel" aria-labelledby="tab-b" hidden={tab !== 'b'}><BugReport /></div>
              <div className={`tab-panel${tab === 'c' ? ' active' : ''}`} id="panel-c" role="tabpanel" aria-labelledby="tab-c" hidden={tab !== 'c'}><Sandbox /></div>
            </div>
            <CaseLink slug="qa-artifacts" navigate={navigate} />
          </article>

          <article className="card project project-wide reveal" data-category="api" hidden={!show('api')}>
            <div className="project-top">
              <span className="project-num mono">CASE 04 · API &amp; DATABASE QA</span>
              <ul className="tags"><li>Postman</li><li>Swagger</li><li>MySQL</li></ul>
            </div>
            <h3>API &amp; Backend Validation Workflow</h3>
            <p className="project-desc">Validating REST endpoints with Postman and Swagger, then verifying data integrity directly against MySQL tables to catch silent backend bugs before UI integration.</p>
            <ol className="flow">
              {API_FLOW.map((s) => <li key={s.title}><strong>{s.title}</strong><span>{s.text}</span></li>)}
            </ol>
            <Toggle id="api4" open={!!open.api4} onToggle={() => toggle('api4')} openText="Hide Sample API Check" closedText="View Sample API Check" />
            <CaseLink slug="api-validation" navigate={navigate} />
            <Collapsible id="api4" open={!!open.api4}>
              <CodeBlock id="api4-pre" file="postman test script + mysql assertion" html={API4_HTML} label="Sample Postman assertion and SQL check" />
            </Collapsible>
          </article>
        </div>

        <LiveQaRunner />
      </div>
    </section>
  );
}
