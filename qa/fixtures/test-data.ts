/** Single source of truth for expected portfolio content (test data). */
export const PROFILE = {
  name: 'Justin Cuenza',
  title: 'Quality Assurance Associate',
  email: 'cuenzajustin18@gmail.com',
  phone: '+63 938 441 0508',
  phoneHref: 'tel:+639384410508',
  location: 'Norzagaray, Bulacan, Philippines',
  badge: 'BS Computer Engineering — Cum Laude (GPA 1.4)',
};

export const SECTIONS = [
  { id: 'about', nav: 'About' },
  { id: 'skills', nav: 'Skills' },
  { id: 'projects', nav: 'QA Showcase' },
  { id: 'experience', nav: 'Experience' },
  { id: 'education', nav: 'Education' },
  { id: 'contact', nav: 'Contact' },
] as const;

export const SKILL_GROUPS: Record<string, string[]> = {
  'QA & Testing': [
    'Manual & Exploratory Testing', 'Test Automation', 'Smoke & Regression Testing', 'UI/UX & Cross-Browser Testing',
    'REST API Testing', 'Test Plan & Case Design', 'Defect Lifecycle Tracking', 'Agile / Scrum QA',
  ],
  'Automation & CI/CD': [
    'Playwright (POM)', 'TypeScript', 'axe-core (WCAG 2.1)', 'GitHub Actions (CI/CD)', 'Jenkins (CI/CD)', 'Windows Batch (.bat)',
  ],
  'API & Databases': ['Postman', 'Swagger / OpenAPI', 'MySQL', 'SQL Data Integrity Checks'],
  'Dev & Tools': [
    'JavaScript (ES6+)', 'Java', 'HTML5 / CSS3', 'Git & GitHub', 'Sourcetree', 'Firebase Hosting', 'VS Code', 'Trello', 'Microsoft Excel',
  ],
};

export const PROJECT_TITLES = [
  'Automated HRIS Regression Suite',
  'Automated Patch & DB Deployment Utility',
  'Interactive QA Artifacts',
  'API & Backend Validation Workflow',
];

export const TEST_CASE_IDS = ['TC-LV-001', 'TC-LV-002', 'TC-LV-003', 'TC-LV-004'];

export const VIEWPORTS = {
  mobile: { width: 375, height: 667 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1440, height: 900 },
};
