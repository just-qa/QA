# Test Plan — Justin Cuenza Portfolio

| Field | Value |
|---|---|
| Document ID | QA-TP-001 |
| Version | 1.0 |
| Author | Justin Cuenza |
| Application under test | Portfolio website (static HTML/CSS/JS) |

## 1. Objective
Verify that the portfolio is functional, accurate, accessible, responsive and release-ready, using a repeatable mix of manual and automated checks.

## 2. Scope
**In scope**
- Content accuracy (name, contact info, experience, education, skills)
- Navigation, scrolling, mobile menu
- Interactive components: expandable code sample, tabbed QA artifacts
- Responsive layout (mobile, tablet, desktop)
- Accessibility (WCAG 2.1 A/AA)
- Link and asset integrity

**Out of scope**
- Server/hosting performance and load testing
- Penetration testing
- Third-party font CDN availability

## 3. Test Approach
| Level | Type | Method | Tag |
|---|---|---|---|
| 1 | Smoke | Automated (Playwright) | `@smoke` |
| 2 | Functional / Regression | Automated (Playwright) | `@regression` |
| 3 | Accessibility | Automated (axe-core) + manual keyboard/screen-reader pass | `@a11y` |
| 4 | Visual | Playwright screenshot baseline (Chromium) | `@regression` |
| 5 | Exploratory | Manual session-based testing | — |
| 6 | Cross-browser / device | Playwright projects + real device spot check | — |

## 4. Test Environment
| Item | Detail |
|---|---|
| Local | `http-server` on `http://localhost:4173` (auto-started by Playwright) |
| Browsers | Chromium, Firefox, WebKit |
| Devices (emulated) | Pixel 7, iPhone 14 |
| Viewports | 375×667, 768×1024, 1440×900 |
| Tooling | Playwright, TypeScript, axe-core, Git, GitHub Actions |

## 5. Entry & Exit Criteria
**Entry:** build is deployed/serving locally; `npm ci` succeeds; all pages load.

**Exit (release-ready):**
- 100% of `@smoke` tests pass
- ≥ 95% of `@regression` tests pass, and no open Critical/High defects
- No serious/critical axe violations
- All manual checklist items in `docs/TEST_CASES.md` executed

## 6. Defect Management
- Defects are logged with `docs/BUG_REPORT_TEMPLATE.md`.
- Severity: **Critical** (site unusable / wrong contact info) · **High** (major feature broken) · **Medium** (minor feature/visual defect with workaround) · **Low** (cosmetic).
- Priority is set by release impact: P1 fix before release, P2 next release, P3 backlog.

## 7. Risks & Mitigations
| Risk | Mitigation |
|---|---|
| Placeholder links (resume, GitHub, LinkedIn) shipped unchanged | Pre-release checklist item RC-01; PF-NAV-005 documents current behaviour |
| Cross-browser CSS differences (Safari) | WebKit + iPhone projects in the automated matrix |
| Visual baseline flakiness | Animations disabled in screenshot tests; Chromium-only baseline |
| Content drift between HTML and test data | Single test-data file (`qa/fixtures/test-data.ts`) |

## 8. Deliverables
Test plan · Test cases · Automation suite · HTML/JUnit reports · Bug reports · Release checklist.

## 9. Traceability
| Requirement | Automated tests |
|---|---|
| Hero content & CTAs | PF-SMK-001/002/005, PF-NAV-002, PF-RSP-003 |
| About / Skills | PF-SKL-001 |
| QA Showcase (interactive) | PF-SHW-001…004 |
| Experience / Education | PF-EXP-001, PF-EDU-001 |
| Navigation | PF-NAV-001…005 |
| Responsiveness | PF-RSP-001…005 |
| Accessibility | PF-A11Y-001…005 |
| Link/asset integrity | PF-LNK-001…004 |
