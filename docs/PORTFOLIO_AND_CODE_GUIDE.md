# Portfolio & Function Guide (For Interviews & Maintenance)

This document explains how your job-application portfolio works—every section, every JavaScript function, and how the Playwright QA automation framework tests it—so you can confidently walk recruiters and interviewers through your own code.

---

## 1. How the Two Parts Fit Together

Your repository has two layers:

1. **The Job-Application Website** (`index.html`, `styles.css`, `script.js`, `assets/justin-cuenza.jpg`)
   - This is the actual live site recruiters open when you apply for work.
   - Zero heavy frameworks required—loads fast, works offline, and deploys cleanly to GitHub Pages.
2. **The Built-In QA Automation Framework** (`qa/`, `docs/`, `playwright.config.ts`, `.github/workflows/`)
   - This does **not** clutter your live website; it lives alongside it in GitHub as proof that you practice what you preach as a QA Engineer.
   - When you push an update, GitHub Actions runs your automated Playwright suite first and only deploys the website (`index.html`, `styles.css`, `script.js`, `assets/`) if all tests pass.

---

## 2. Every JavaScript Function in `script.js` Explained

All site interactivity is organized into **20 clean, single-purpose functions** inside `script.js`:

| # | Function / Helper | What It Does | Why It Matters (Recruiter / UX Value) |
|---|---|---|---|
| 0 | `initOpeningSequence()` | Plays a minimalist ~1.3s geometric `"QA"` SVG stroke-draw preloader finishing with an emerald QA checkmark, cycles `running_checks...` → `all_tests_passed ✓` with a thin progress bar, and fades out smoothly into the Hero cascade (click to skip, `Ctrl+K` to replay, respects `prefers-reduced-motion`). | Sleek, unmistakable QA branding on page load without heavy assets or delay. |
| 1 | `$()` & `$$()` | Lightweight query helpers wrapping `querySelector` and `querySelectorAll` (returning a real Array). | Keeps the codebase readable and avoids repeating verbose DOM boilerplate. |
| 2 | `showToast(message)` | Displays a temporary notification bar (`#toast`) with `role="status"` and `aria-live="polite"` for 2.6 seconds. | Gives instant accessible feedback (e.g., `"Email copied to clipboard"`) without disruptive browser `alert()` popups. |
| 3 | `initLinks()` | Reads your `LINKS` config object (`github`, `linkedin`, `resume`) and wires them to the anchor tags. Also updates the footer copyright year automatically. | Prevents broken `#` placeholder links from jumping to the top of the page; lets you update all personal links in one spot. |
| 4 | `initNavigation()` | Adds the `.scrolled` border on scroll, swaps the navbar brand from `QA Portfolio` to `Justin Cuenza` once the hero heading scrolls out of view (preventing duplicate name/photo clutter at the top), toggles the mobile hamburger drawer (`aria-expanded`), and closes on link click or `Escape`. | Clean, non-redundant first impression + smooth mobile UX and ARIA state management. |
| 5 | `initScrollSpy()` | Uses `IntersectionObserver` to watch every `<section id="...">` and highlights the matching link in the top navigation bar. | Always shows recruiters where they are on the page as they skim. |
| 6 | `initScrollReveal()` | Uses `IntersectionObserver` to fade in `.reveal` elements as they enter view, plus a `requestAnimationFrame` scroll fallback sweep for elements skipped during fast scrolls or anchor jumps. | Ensures smooth visual polish while guaranteeing content is **never** stuck invisible—a real bug caught and fixed via Playwright! |
| 7 | `initExpandables()` | Controls all collapsible code/flow drawers (`[data-toggle]`): Case Study 1 Playwright POM script, Case Study 2 Batch execution flow, and Case Study 4 API + SQL sample. Keeps `aria-expanded` and button labels (`View...` / `Hide...`) synced. | Keeps cards scannable for HR recruiters while letting technical QA leads inspect real code on demand. |
| 8 | `initCopyButtons()` | Handles clipboard copying for both code snippets (`data-copy`) and your email address (`data-copy-text`) using the `navigator.clipboard` API, with graceful fallback (`Press Ctrl+C`) and temporary `"Copied!"` confirmation. | Lets recruiters copy your email in one click instead of launching an email client. |
| 9 | `initArtifactTabs()` | Powers the **Sample Test Case Matrix** / **Sample Bug Report** tabs using full WAI-ARIA tablist semantics (`aria-selected`, `tabIndex`, `hidden`) and keyboard navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`). | Demonstrates real accessibility awareness beyond basic click handlers. |
| 10 | `initCaseStudyFilters()` | Filters the 4 QA Showcase cards by category (`All`, `Automation`, `Tooling`, `QA Artifacts`, `API & DB`) and updates `aria-pressed`. | Lets hiring managers jump straight to Automation or API & DB samples. |
| 11 | `initMatrixStatusFilter()` | Filters rows in the Sample Test Case Matrix table by execution status (`All`, `Pass`, `Fail`, `Blocked`) via `data-status`. | Mimics a real Test Management / QA Dashboard (like TestRail or Jira) right inside your portfolio. |
| 12 | `initBackToTop()` | Shows a floating back-to-top button once scrolled past 500px and scrolls smoothly back to `top: 0`. | Improves navigation on long mobile and desktop views. |
| 13 | `initScrollProgress()` | Drives the 2px top reading progress bar under the navbar using GPU-accelerated `scaleX()`. | Gives tactile visual feedback as recruiters scroll down the page. |
| 14 | `initCardSpotlight()` | Tracks pointer coordinates (`--mx`, `--my`) over `.card` surfaces to render a subtle specular sheen (automatically skipped on touch/reduced-motion devices). | Adds high-craft Linear/Raycast-inspired depth without distracting neon clutter. |
| 15 | `initPortraitTilt()` | Applies a smooth, restrained `±3.5deg` 3D perspective tilt when hovering over the hero portrait card. | Makes the hero portrait feel interactive and refined while staying professional. |
| 16 | `initLiveQaRunner()` | Runs 5 real DOM/layout/accessibility smoke assertions live inside the browser when clicking **Run Live Check**, printing pass/fail rows and execution time in milliseconds. | Signature QA Engineer differentiator—recruiters can test the site live in one click. |
| 17 | `initQaXrayMode()` | Toggles live QA blueprint outlines on sections/cards plus a floating telemetry HUD displaying viewport dimensions, breakpoint, horizontal overflow (`0px OK`), and image load count in real time. | Turns the entire portfolio into a live responsive & landmark inspector during screen-share interviews. |
| 18 | `initCommandPalette()` | Powers the `Ctrl+K` / `Cmd+K` keyboard launcher with live search, arrow navigation, section jumps, and one-keystroke QA actions. | Linear/VS Code-level UX craft that immediately stands out to technical recruiters. |
| 19 | `initQaSandbox()` | Powers Tab 3 (**Live QA Sandbox**) in Case Study 3: evaluates valid, boundary, negative, and buggy-build (`BUG-0142`) leave/payroll inputs and generates Expected vs Actual results plus SQL checks live. | Lets hiring managers test your QA edge-case thinking interactively instead of only reading text. |

---

## 3. QA Automation Framework Functions (`qa/`)

| File | Key Functions / Methods | Purpose |
|---|---|---|
| `qa/pages/PortfolioPage.ts` | `goto()`, `section(id)`, `isMobileLayout()`, `navigateTo(label)`, `skillGroup(title)`, `projectCard(title)`, `openBugReport()` | **Page Object Model (POM)** — centralizes all selectors and reusable user actions so tests don't break every time HTML changes. |
| `qa/fixtures/index.ts` | `consoleErrors`, `portfolio` custom fixtures | Automatically listens for browser `console.error` and uncaught `pageerror` events during every test and navigates to `/` before each spec. |
| `qa/fixtures/test-data.ts` | `PROFILE`, `SECTIONS`, `SKILL_GROUPS`, `PROJECT_TITLES`, `TEST_CASE_IDS`, `VIEWPORTS` | Single source of truth for expected assertions—avoids hardcoded strings scattered across test files. |
| `qa/tests/smoke.spec.ts` | `PF-SMK-001` to `PF-SMK-005` | Fast `@smoke` gate: page load, zero console errors, portrait loaded, all sections, all 4 projects, contact links. |
| `qa/tests/navigation.spec.ts` | `PF-NAV-001` to `PF-NAV-005` | Anchor scrolling, CTA scroll, sticky navbar, mobile drawer open/Escape close, safe placeholder links. |
| `qa/tests/content.spec.ts` | `PF-SKL-001`, `PF-SHW-001` to `PF-SHW-006`, `PF-EXP-001`, `PF-EDU-001` | Verifies skills, code toggle, tabs + keyboard nav, category filters, status filters, experience & education. |
| `qa/tests/responsive.spec.ts` | `PF-RSP-001` to `PF-RSP-005` | Checks zero horizontal overflow (375px / 768px / 1440px), mobile touch target sizes, table scrollability, and desktop visual baseline. |
| `qa/tests/accessibility.spec.ts` | `PF-A11Y-001` to `PF-A11Y-005` | Automated **axe-core** WCAG 2.1 A/AA audit, heading structure, alt attributes, keyboard focus, ARIA attributes. |
| `qa/tests/links.spec.ts` | `PF-LNK-001` to `PF-LNK-004` | Verifies internal anchors, `rel="noopener"`, HTTP 200 for all assets (including your portrait photo), and scroll-reveal completeness. |

---

## 4. Quick Interview Talking Points (How to Explain This to Recruiters)

If an interviewer asks **"Tell me about your portfolio"**, you can say:

> *"I built my portfolio as a fast, dark-mode static site focused on what QA hiring managers care about: sanitized Playwright POM code, my Windows batch + Jenkins patching workflow, an interactive Test Case Matrix with live status filtering, a SQL-verified bug report, and my Postman/Swagger + MySQL validation process. On top of that, I wrote a real Playwright + TypeScript automation framework using the Page Object Model, axe-core accessibility checks, and a GitHub Actions CI quality gate—so any change I make to my portfolio has to pass automated tests across desktop and mobile browsers before it deploys live."*

If they ask **"Did your tests actually catch any real bugs?"**, you have 4 real examples ready:
1. Horizontal overflow on mobile/tablet caused by the wide test case matrix table (`minmax(0, 1fr)` fix).
2. Low WCAG color contrast on muted captions and code comments (caught by `axe-core`).
3. Scrollable table and code containers missing keyboard `tabindex` access (caught by `axe-core`).
4. Fast scrolling / anchor jumps skipping `IntersectionObserver` reveal events on WebKit (fixed with a `requestAnimationFrame` fallback sweep).
