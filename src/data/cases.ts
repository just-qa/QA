export type CaseStudy = {
  slug: string;
  num: string;
  title: string;
  stack: string;
  category: string;
  tags: string[];
  summary: string;
  problem: string;
  solution: string;
  approach: { title: string; text: string }[];
  outcomes: string[];
  learnings: string[];
  snippet?: 'code1' | 'flow2' | 'api4';
  snippetFile?: string;
};

// Content is sanitized and fictional where it touches employer systems. Edit freely.
export const CASES: CaseStudy[] = [
  {
    slug: 'hris-regression',
    num: 'CASE 01',
    title: 'Automated HRIS Regression Suite',
    stack: 'Playwright + TypeScript',
    category: 'Automation',
    tags: ['Playwright', 'TypeScript', 'POM', 'Git'],
    summary: 'Page Object Model suites that replaced repetitive manual regression before urgent payroll and HRIS releases.',
    problem: 'Before urgent payroll and HRIS releases, the same login, leave-filing and core user flows were re-checked by hand every sprint. It was slow, easy to skip under deadline pressure, and different testers covered different paths.',
    solution: 'Built modular Page Object Model (POM) Playwright scripts in TypeScript covering login, leave filing and the core flows, so the regression pass became one repeatable command instead of a manual checklist.',
    approach: [
      { title: 'Map the critical paths', text: 'Listed the flows that block a release if they break: authentication, leave filing, approval and payroll-facing screens.' },
      { title: 'Model pages as objects', text: 'One class per page owns its locators and actions, so a UI change is fixed in one file rather than in every test.' },
      { title: 'Prefer role and label locators', text: 'Used getByRole and getByLabel so tests describe what users see and survive markup refactors.' },
      { title: 'Keep secrets out of code', text: 'Credentials come from environment variables, never from the repository.' },
    ],
    outcomes: [
      'Regression coverage became repeatable and the same for every tester.',
      'Selector maintenance is isolated to page objects.',
      'Tests double as living documentation of the critical flows.',
    ],
    learnings: [
      'Stable locators matter more than clever assertions.',
      'A small smoke tag run first gives the fastest signal before the full suite.',
    ],
    snippet: 'code1',
    snippetFile: 'tests/login.spec.ts',
  },
  {
    slug: 'patch-deployment',
    num: 'CASE 02',
    title: 'Automated Patch & DB Deployment Utility',
    stack: 'Windows .bat + Jenkins',
    category: 'Tooling',
    tags: ['Windows Batch', 'Jenkins', 'MySQL'],
    summary: 'An on-demand utility that reads server configs, applies patches through Jenkins and scans MySQL logs for errors.',
    problem: 'Looking up database credentials by hand and applying patches slowly delayed QA environment setup, so testers waited on environments instead of testing.',
    solution: 'Developed a Windows Batch utility that reads the target environment config dynamically, applies fixes to target paths through Jenkins workflows, and scans MySQL output for deployment errors before QA sign-off.',
    approach: [
      { title: 'Load config dynamically', text: 'The target profile and server path are read at run time, so one script serves every QA environment.' },
      { title: 'Trigger the Jenkins build', text: 'Pulls the latest patch package through the existing pipeline instead of copying files manually.' },
      { title: 'Apply SQL migrations', text: 'Runs pending schema and data scripts against the QA database in order.' },
      { title: 'Verify before sign-off', text: 'Parses the MySQL output log and only reports the environment ready when zero error entries are found.' },
    ],
    outcomes: [
      'QA environment setup became on-demand rather than a manual hand-off.',
      'Deployment errors are caught by the log scan, not by testers hitting broken screens.',
    ],
    learnings: [
      'Automating the boring environment steps frees more testing time than most test scripts do.',
      'A verification step at the end of any deploy script is worth more than the deploy itself.',
    ],
    snippet: 'flow2',
    snippetFile: 'deploy-qa-patch.bat (sanitized flow)',
  },
  {
    slug: 'qa-artifacts',
    num: 'CASE 03',
    title: 'Interactive QA Artifacts',
    stack: 'Test cases, bug reports, SQL checks',
    category: 'QA Artifacts',
    tags: ['Test Case Design', 'Defect Tracking', 'MySQL'],
    summary: 'A fictional payroll scenario showing how test coverage is structured and how developer-ready defects are written.',
    problem: 'Vague bug reports cost developers time. They need exact steps, expected versus actual behaviour, the environment, and proof from the data layer.',
    solution: 'Documented a leave-and-payroll scenario with a traceable test case matrix and a defect report (BUG-0142) that includes severity, reproduction steps and a SQL query proving the data was never picked up by the payroll run.',
    approach: [
      { title: 'Design for coverage', text: 'Cases span the happy path, approvals, payroll computation and the insufficient-balance boundary.' },
      { title: 'Track status honestly', text: 'Pass, fail and blocked are kept distinct so release risk is visible, not hidden.' },
      { title: 'Write defects for developers', text: 'Environment, steps, expected, actual and severity are all in the report.' },
      { title: 'Prove it in the database', text: 'A SQL check shows the approved leave exists but has no payroll deduction.' },
    ],
    outcomes: [
      'Developers can reproduce the defect from the report alone.',
      'The same scenario is playable live in the portfolio sandbox.',
    ],
    learnings: [
      'The SQL evidence turns an opinion into a fact.',
      'Boundary and negative inputs find more defects than the happy path.',
    ],
  },
  {
    slug: 'api-validation',
    num: 'CASE 04',
    title: 'API & Backend Validation Workflow',
    stack: 'Postman + Swagger + MySQL',
    category: 'API & DB',
    tags: ['Postman', 'Swagger', 'MySQL'],
    summary: 'REST endpoints validated with Postman and Swagger, then cross-checked against MySQL to catch silent backend bugs.',
    problem: 'A UI can look correct while the backend stores the wrong data. Bugs that only appear in the database are found late, after UI integration.',
    solution: 'Validated endpoints against the Swagger contract, ran Postman collections for positive, invalid-token, boundary and duplicate requests, then queried the affected MySQL tables to confirm rows were inserted, updated or rolled back cleanly.',
    approach: [
      { title: 'Review the contract', text: 'Check required fields, auth headers, schema types and expected status codes in Swagger.' },
      { title: 'Run the collections', text: 'Cover valid payloads, invalid tokens, boundary values and duplicate requests.' },
      { title: 'Assert the response', text: 'Validate status codes, JSON structure, error messages and latency.' },
      { title: 'Cross-check the data', text: 'Query MySQL to confirm the write actually happened as the API claimed.' },
    ],
    outcomes: [
      'Backend defects are found before the UI depends on them.',
      'Each API check is paired with a data assertion, not just a status code.',
    ],
    learnings: [
      'A 201 response proves the API answered, not that the data is right.',
      'Duplicate-request tests expose idempotency bugs cheaply.',
    ],
    snippet: 'api4',
    snippetFile: 'postman test script + mysql assertion',
  },
];

export const findCase = (slug: string) => CASES.find((c) => c.slug === slug);
