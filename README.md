# Justin Cuenza — Software QA Portfolio & Playwright Automation Suite

[![Deploy to GitHub Pages](https://github.com/CSF-ui/QA/actions/workflows/deploy.yml/badge.svg)](https://github.com/CSF-ui/QA/actions/workflows/deploy.yml)

Dark-mode-first **React + Vite + TypeScript Software QA Engineer portfolio** paired with its own **Playwright + TypeScript Page Object Model (POM) automation framework**, WCAG 2.1 accessibility checks (`axe-core`), interactive QA tooling, and a QA-gated GitHub Actions → GitHub Pages deployment pipeline.

- **Live Portfolio (Firebase Hosting):** https://justin-cuenza-qa.web.app
- **Live Portfolio (GitHub Pages):** https://csf-ui.github.io/QA/
- **Function & Interview Guide:** [docs/PORTFOLIO_AND_CODE_GUIDE.md](docs/PORTFOLIO_AND_CODE_GUIDE.md)
- **QA Documentation:** [Test Plan](docs/TEST_PLAN.md) · [Manual Test Cases & Release Checklist](docs/TEST_CASES.md) · [Bug Report Template](docs/BUG_REPORT_TEMPLATE.md)

## Highlights
- **QA Preloader & Interactive Features:** Minimalist SVG `"QA"` stroke-draw preloader, `Ctrl+K` / `⌘ K` Command Palette, live **QA X-Ray Inspector** telemetry HUD, **Live In-Browser QA Runner**, and an interactive **Leave & Payroll QA Sandbox** that reproduces `BUG-0142` with dynamic SQL verification.
- **Automated Cross-Browser Matrix:** Tested across **Chromium, Microsoft Edge, Firefox, Safari (WebKit), Pixel 7, and iPhone 14**.
- **CI Quality Gate:** Production GitHub Pages deployments are blocked unless TypeScript typechecking and the full Playwright suite pass.

## Project structure

```
Portfolio/
├── index.html · vite.config.ts              # Vite entry + build config
├── src/
│   ├── main.tsx · App.tsx · hooks.ts        # React app shell & shared hooks
│   ├── components/                          # Nav, Hero, Sections, Showcase, Palette, Overlays
│   ├── data/content.ts · snippets.ts        # Typed content (edit LINKS & copy here)
│   └── styles.css                           # Design system
├── public/assets/                           # Portrait + resume PDF
├── playwright.config.ts                     # Browsers, devices, reporters, auto-start server
├── qa/
│   ├── fixtures/
│   │   ├── index.ts                         # Custom fixtures (page object + console error capture)
│   │   └── test-data.ts                     # Expected content (single source of truth)
│   ├── pages/PortfolioPage.ts               # Page Object Model
│   ├── tests/
│   │   ├── smoke.spec.ts                    # @smoke       critical-path checks
│   │   ├── navigation.spec.ts               # @regression  nav, scroll, mobile menu
│   │   ├── content.spec.ts                  # @regression  skills, showcase, timeline, education
│   │   ├── responsive.spec.ts               # @regression  viewports, overflow, visual baseline
│   │   ├── accessibility.spec.ts            # @a11y        axe-core + keyboard/ARIA checks
│   │   └── links.spec.ts                    # @regression  anchors, assets, rel=noopener
│   └── reports/                             # HTML + JUnit output (git-ignored)
├── docs/
│   ├── TEST_PLAN.md                         # Scope, strategy, criteria, risks, traceability
│   ├── TEST_CASES.md                        # Manual cases + pre-release checklist
│   └── BUG_REPORT_TEMPLATE.md               # Defect template
└── .github/workflows/qa.yml                 # CI: typecheck → smoke → full run → upload report
```

## Getting started

```bash
npm install
npm run install:browsers     # one-time
npm run test:smoke           # fast critical checks
npm test                     # full suite across 5 browser/device projects
npm run report               # open the HTML report
```

Useful variants: `npm run test:ui` (interactive), `npm run test:a11y`, `npx playwright test --project=chromium-desktop`,
and `BASE_URL=https://your-site.com npm test` to test a deployed site (PowerShell: `$env:BASE_URL="https://..."; npm test`).

If the visual baseline is missing, generate it once with `npx playwright test responsive --project=chromium-desktop --update-snapshots`.

## QA workflow

1. **Plan** — `docs/TEST_PLAN.md`
2. **Design** — add cases to `docs/TEST_CASES.md`, mirror them as automated tests with `PF-<AREA>-NNN` IDs
3. **Execute** — smoke first, then regression, then manual/exploratory
4. **Report** — log defects with `docs/BUG_REPORT_TEMPLATE.md`
5. **Verify & release** — complete the pre-release checklist

## Conventions
- Tag every `describe` with `@smoke`, `@regression` or `@a11y`.
- Locators go in page objects, expected data in `test-data.ts`; prefer role/label locators over CSS.
- Tests must be independent and safe to run in parallel.
