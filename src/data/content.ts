export const LINKS = {
  github: 'https://github.com/just-qa',
  linkedin: 'https://www.linkedin.com/in/justin-cuenza-9609a92b2',
  facebook: 'https://www.facebook.com/cuenza.justin',
  viber: 'https://viber.me/639384410508',
  telegram: 'https://t.me/erujs22',
  resume: `${import.meta.env.BASE_URL}assets/Cuenza_Justin_Resume.pdf`,
  coverLetter: `${import.meta.env.BASE_URL}assets/Cuenza_Justin_Cover_Letter.pdf`,
  email: 'cuenzajustin18@gmail.com',
  gmailCompose: 'https://mail.google.com/mail/?view=cm&fs=1&to=cuenzajustin18@gmail.com',
  phone: '+63 938 441 0508',
  phoneHref: 'tel:+639384410508',
};

export const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'QA Showcase' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
] as const;

export const METRICS = [
  { value: '6 Profiles', label: 'Cross-Browser CI Matrix', sub: 'Chrome, Edge, Firefox, Safari, Pixel 7 & iPhone 14' },
  { value: 'POM + TS', label: 'Standardized Framework', sub: 'Playwright Page Object Model & custom fixtures' },
  { value: 'WCAG 2.1', label: 'Automated A11y Gate', sub: 'axe-core A/AA audits & keyboard navigation tests' },
  { value: 'UI → SQL', label: 'Full-Stack Verification', sub: 'End-to-end UI, Swagger/Postman API & MySQL checks' },
];

export const STRENGTHS = [
  { num: '01', title: 'End-to-End & Regression QA', text: 'Web, Mobile, HRIS, Payroll, ERP — covering smoke runs, sprint regression, edge-case validation, and release sign-off.' },
  { num: '02', title: 'Test & Workflow Automation', text: 'Playwright, Jenkins CI/CD, Windows .bat tooling — reducing repetitive test cycles and speeding up QA environment patching.' },
  { num: '03', title: 'API & Database Validation', text: 'Postman, Swagger, MySQL — verifying payload contracts, status codes, and backend data integrity beyond the user interface.' },
];

export const SKILL_GROUPS = [
  {
    title: 'QA & Testing',
    accent: false,
    items: ['Manual & Exploratory Testing', 'Test Automation', 'Smoke & Regression Testing', 'UI/UX & Cross-Browser Testing', 'REST API Testing', 'Test Plan & Case Design', 'Defect Lifecycle Tracking', 'Agile / Scrum QA'],
  },
  {
    title: 'Automation & CI/CD',
    accent: true,
    items: ['Playwright (POM)', 'TypeScript', 'axe-core (WCAG 2.1)', 'GitHub Actions (CI/CD)', 'Jenkins (CI/CD)', 'Windows Batch (.bat)'],
  },
  {
    title: 'API & Databases',
    accent: false,
    items: ['Postman', 'Swagger / OpenAPI', 'MySQL', 'SQL Data Integrity Checks'],
  },
  {
    title: 'Dev & Tools',
    accent: true,
    items: ['JavaScript (ES6+)', 'Java', 'HTML5 / CSS3', 'Git & GitHub', 'Sourcetree', 'Firebase Hosting', 'VS Code', 'Trello', 'Microsoft Excel'],
  },
];

export const PIPELINE = [
  { layer: 'LAYER 01', title: 'Static & Contract', text: 'Strict TypeScript checks & Swagger / OpenAPI schema validation' },
  { layer: 'LAYER 02', title: 'API & Database', text: 'Postman assertion suites paired with MySQL ledger & row queries' },
  { layer: 'LAYER 03', title: 'E2E Cross-Browser', text: 'Playwright POM suites across desktop & mobile browser matrices' },
  { layer: 'LAYER 04', title: 'A11y & CI Gate', text: 'axe-core WCAG 2.1 AA checks blocking Jenkins / GitHub Actions deploys' },
];

export type FilterKey = 'all' | 'automation' | 'tooling' | 'artifacts' | 'api';

export const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All (4)' },
  { key: 'automation', label: 'Automation' },
  { key: 'tooling', label: 'Tooling' },
  { key: 'artifacts', label: 'QA Artifacts' },
  { key: 'api', label: 'API & DB' },
];

export type TestStatus = 'pass' | 'fail' | 'blocked';

export const TEST_CASES: { id: string; module: string; steps: string[]; expected: string; status: TestStatus; label: string }[] = [
  { id: 'TC-LV-001', module: 'Leave Filing', steps: ['1. Log in as employee with 10 vacation-leave days.', '2. File 2 days of vacation leave.', '3. Submit for approval.'], expected: 'Request is created as “Pending”; balance remains 10 until approved.', status: 'pass', label: 'Pass' },
  { id: 'TC-LV-002', module: 'Leave Approval', steps: ['1. Log in as manager.', '2. Approve the pending 2-day request.', '3. Open the employee leave ledger.'], expected: 'Balance is deducted to 8; ledger shows a single entry for the request.', status: 'pass', label: 'Pass' },
  { id: 'TC-LV-003', module: 'Payroll Computation', steps: ['1. File 3 days of unpaid leave.', '2. Approve the request.', '3. Run payroll for the cutoff.'], expected: 'Payslip deducts 3 days of daily rate; paid-leave balance is unchanged.', status: 'fail', label: 'Fail' },
  { id: 'TC-LV-004', module: 'Leave Filing', steps: ['1. Log in with 1 remaining leave day.', '2. Attempt to file 2 days of leave.'], expected: 'System blocks submission with an “Insufficient leave balance” message.', status: 'blocked', label: 'Blocked' },
];

export const BUG_STEPS = [
  'Log in as an employee and file 3 days of Unpaid Leave within the current cutoff.',
  'Log in as the manager and approve the request.',
  'As HR/Payroll, run payroll for the cutoff and open the generated payslip.',
];

export const API_FLOW = [
  { title: 'Review Swagger contract', text: 'Inspect required fields, auth headers, schema types, and expected status codes.' },
  { title: 'Run Postman collections', text: 'Test positive payloads, invalid tokens, boundary values, and duplicate requests.' },
  { title: 'Assert HTTP responses', text: 'Validate status codes, JSON structure, error messages, and response latency.' },
  { title: 'Cross-check MySQL tables', text: 'Query affected tables to confirm rows were inserted, updated, or rolled back cleanly.' },
];

export const EXPERIENCE = [
  {
    role: 'Quality Assurance Associate',
    company: 'Northeast Business Solutions',
    date: 'July 2025 – Present',
    current: true,
    bullets: [
      'Executed manual, functional, smoke, and regression testing across web, mobile, payroll, HRIS, and ERP systems in Agile sprints.',
      'Built Playwright automation scripts and Windows batch (.bat) utilities to accelerate test execution and release readiness.',
      'Validated APIs with Postman and Swagger, tracked commits via Sourcetree, and managed QA workflows in Trello.',
    ],
  },
  {
    role: 'IT Helpdesk',
    company: 'Land Transportation Office – Central Office',
    date: 'July 2024 – June 2025',
    current: false,
    bullets: [
      'Delivered remote technical support across hardware, software, and network issues.',
      'Managed enterprise account access, password resets, and VPN troubleshooting.',
    ],
  },
];

export const EDUCATION = [
  { date: '2020 – 2024', title: 'Bachelor of Science in Computer Engineering', school: 'Systems Technology Institute', honor: 'GPA: 1.4 · Cum Laude' },
  { date: '2018 – 2020', title: 'Senior High School (STEM)', school: 'Ebenezer Christian Academy', honor: '' },
];

export type SandboxInput = { type: 'vacation' | 'unpaid'; balance: number; days: number; buggy: boolean };

export const SANDBOX_PRESETS: Record<string, { label: string; input: SandboxInput }> = {
  valid: { label: 'Valid Paid Leave', input: { type: 'vacation', balance: 10, days: 2, buggy: false } },
  exceed: { label: 'Exceed Balance', input: { type: 'vacation', balance: 1, days: 3, buggy: false } },
  negative: { label: 'Negative Input', input: { type: 'vacation', balance: 10, days: -1, buggy: false } },
  bug: { label: 'Reproduce BUG-0142', input: { type: 'unpaid', balance: 10, days: 3, buggy: true } },
};

export type SandboxResult = { status: 'pass' | 'fail'; statusLabel: string; tcId: string; title: string; expected: string; actual: string; sql: string };

/** Pure rule engine for the Leave & Payroll QA sandbox. */
export function evaluateSandbox({ type, balance, days, buggy }: SandboxInput): SandboxResult {
  if (!Number.isFinite(days) || days <= 0) {
    return {
      status: 'pass', statusLabel: 'PASS (GUARDED)', tcId: 'TC-LV-NEG',
      title: 'Boundary / negative day input rejected cleanly',
      expected: 'Block submission with HTTP 400 ("Days requested must be at least 1").',
      actual: `Validation caught days = ${days}; no database row inserted.`,
      sql: 'SELECT COUNT(*) FROM leave_requests WHERE employee_id = 1042 AND days <= 0; -- Result: 0',
    };
  }
  if (type === 'vacation' && days > balance) {
    return {
      status: 'pass', statusLabel: 'PASS (GUARDED)', tcId: 'TC-LV-004',
      title: 'Insufficient leave balance correctly prevented',
      expected: `Reject request (${days} requested > ${balance} available) with validation error.`,
      actual: 'HTTP 422 Unprocessable Entity · "Insufficient leave balance".',
      sql: `SELECT remaining_days FROM employee_leave_balances WHERE employee_id = 1042; -- Still ${balance}`,
    };
  }
  if (type === 'unpaid' && buggy) {
    return {
      status: 'fail', statusLabel: 'FAIL · BUG-0142', tcId: 'TC-LV-003',
      title: 'Defect reproduced: unpaid leave missing from payroll deduction',
      expected: `Deduct ${days} × daily_rate on cutoff payslip; paid balance remains ${balance}.`,
      actual: 'Build 2.14.0-rc1 skipped approved unpaid leave; deduction_amount = NULL (Severity: High).',
      sql: `SELECT l.status, l.days, p.deduction_amount FROM leave_requests l LEFT JOIN payroll_items p ON p.leave_id = l.leave_id WHERE l.employee_id = 1042; -- APPROVED, ${days}d, NULL`,
    };
  }
  if (type === 'unpaid') {
    return {
      status: 'pass', statusLabel: 'PASS', tcId: 'TC-LV-003',
      title: 'Approved unpaid leave deducted accurately on payroll run',
      expected: `Payslip deducts ${days} × daily_rate; paid leave balance stays ${balance}.`,
      actual: `Payroll item generated for ${days} unpaid day(s); paid balance untouched (${balance}).`,
      sql: `SELECT l.days, p.deduction_amount FROM leave_requests l JOIN payroll_items p ON p.leave_id = l.leave_id WHERE l.employee_id = 1042; -- ${days}d, MATCHED`,
    };
  }
  return {
    status: 'pass', statusLabel: 'PASS', tcId: 'TC-LV-001',
    title: 'Valid vacation leave request accepted as Pending',
    expected: `Create PENDING request for ${days} day(s); keep balance at ${balance} until approved.`,
    actual: `HTTP 201 Created · status = PENDING · balance unchanged (${balance} days).`,
    sql: `SELECT status, days, remaining_days FROM leave_requests WHERE employee_id = 1042; -- PENDING, ${days}d`,
  };
}
