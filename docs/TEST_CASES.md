# Test Cases & Release Checklist

Automated test IDs (`PF-…`) live in `qa/tests/`. The cases below are the **manual** complement.

## Manual Test Cases

| ID | Area | Steps | Expected Result | Status |
|---|---|---|---|---|
| MT-001 | Visual design | Open site on desktop in dark mode OS setting | Dark theme, readable text, consistent spacing, no overlapping elements | ☐ |
| MT-002 | Mobile UX | Open on a real phone, scroll top to bottom | No horizontal scroll; tap targets comfortable; hamburger menu works | ☐ |
| MT-003 | Screen reader | Navigate with NVDA/VoiceOver headings (H key) | Headings read in logical order; tabs and toggle announce state | ☐ |
| MT-004 | Keyboard only | Tab through entire page | Visible focus on every control; no keyboard traps; skip link works | ☐ |
| MT-005 | Zoom | Browser zoom to 200% | Content reflows; nothing clipped | ☐ |
| MT-006 | Print / share | Check link preview & `<title>`/meta description | Title and description are meaningful | ☐ |
| MT-007 | Exploratory | 30-minute session: rapid tab switching, toggle spam, resize while menu open | No JS errors, no broken layout | ☐ |
| MT-008 | Copy button | Expand sample script, click **Copy**, paste in editor | Full snippet copied, button shows "Copied!" | ☐ |
| MT-009 | Spelling & grammar | Read all copy | No typos; dates and names match resume | ☐ |
| MT-010 | Confidentiality | Review all showcase content | No real company data, credentials, or client info | ☐ |

## Pre-Release Checklist

| ID | Check | Done |
|---|---|---|
| RC-01 | Replace `LINKS.github`, `LINKS.linkedin`, `LINKS.resume` in `script.js` | ☐ |
| RC-02 | Add resume PDF to the project and verify download works | ☐ |
| RC-03 | `npm run test:smoke` passes on all projects | ☐ |
| RC-04 | `npm test` full regression passes; report reviewed | ☐ |
| RC-05 | `npm run test:a11y` has no serious/critical violations | ☐ |
| RC-06 | Run against deployed URL: `BASE_URL=https://your-site npm test` | ☐ |
| RC-07 | Add Open Graph image / favicon (optional polish) | ☐ |
| RC-08 | Lighthouse (Chrome DevTools) Performance/Accessibility/SEO ≥ 90 | ☐ |
| RC-09 | Open defects reviewed; none Critical/High | ☐ |
