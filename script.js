(() => {
  'use strict';
  document.documentElement.classList.add('js');

  /* =========================================================
   * 0. MINIMALIST QA MONOGRAM PRELOADER
   * Draws a geometric QA SVG monogram + emerald QA checkmark,
   * cycles running_checks... → all_tests_passed ✓ (~1.3s), then
   * fades out smoothly into the Hero cascade.
   * ========================================================= */
  let replayIntroFn = () => {};
  function initOpeningSequence() {
    const preloader = $('#preloader');
    const statusEl = $('#preloaderStatus');
    if (!preloader) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      preloader.hidden = true;
      document.documentElement.classList.add('intro-ready');
      return;
    }

    let timers = [];
    const clearTimers = () => {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    };

    const finish = () => {
      clearTimers();
      preloader.classList.add('is-done');
      document.documentElement.classList.remove('intro-active');
      document.documentElement.classList.add('intro-ready');
      timers.push(
        setTimeout(() => {
          preloader.hidden = true;
          preloader.classList.remove('is-playing');
        }, 440),
      );
    };

    const runSequence = () => {
      clearTimers();
      document.documentElement.classList.remove('intro-ready');
      document.documentElement.classList.add('intro-active');
      preloader.hidden = false;
      preloader.classList.remove('is-done', 'is-playing');
      if (statusEl) {
        statusEl.textContent = 'running_checks...';
        statusEl.classList.remove('passed');
      }

      // Force reflow so SVG stroke animations replay cleanly on demand
      void preloader.offsetWidth;
      preloader.classList.add('is-playing');

      timers.push(
        setTimeout(() => {
          if (statusEl) {
            statusEl.textContent = 'all_tests_passed ✓';
            statusEl.classList.add('passed');
          }
        }, 760),
      );

      timers.push(setTimeout(finish, 1280));
    };

    // Click anywhere on the preloader to skip immediately
    preloader.addEventListener('click', finish);

    replayIntroFn = () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      runSequence();
    };

    runSequence();
  }

  /* =========================================================
   * 1. EASY-TO-EDIT PERSONAL LINKS
   * Replace '#' with your real URLs or resume file path.
   * ========================================================= */
  const LINKS = {
    github: 'https://github.com/CSF-ui',        // GitHub profile
    linkedin: '#',                              // e.g. 'https://www.linkedin.com/in/justincuenza'
    resume: 'assets/Cuenza_Justin_Resume.pdf',  // ATS-formatted PDF resume
  };

  /* Small DOM query helpers */
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

  /* =========================================================
   * 2. TOAST NOTIFICATION
   * Shows temporary non-intrusive feedback (e.g. "Email copied").
   * ========================================================= */
  let toastTimer;
  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  /* =========================================================
   * 3. EXTERNAL & RESUME LINK HANDLER
   * Applies your real URLs from LINKS; keeps placeholder '#'
   * links safe so they don't jump the page or open blank tabs.
   * ========================================================= */
  function initLinks() {
    const map = [
      { el: $('#githubLink'), url: LINKS.github, label: 'GitHub' },
      { el: $('#linkedinLink'), url: LINKS.linkedin, label: 'LinkedIn' },
      { el: $('#resumeBtn'), url: LINKS.resume, label: 'Resume' },
    ];

    map.forEach(({ el, url, label }) => {
      if (!el) return;
      el.href = url;
      if (url === '#') {
        el.removeAttribute('target');
        el.removeAttribute('download');
        el.title = `${label} — placeholder link (update LINKS in script.js)`;
        el.addEventListener('click', (event) => {
          event.preventDefault();
          showToast(`${label} link not set yet — update LINKS in script.js`);
        });
      }
    });

    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* =========================================================
   * 4. STICKY NAVIGATION & MOBILE MENU
   * Adds border on scroll, toggles mobile drawer, closes on
   * link click or Escape key.
   * ========================================================= */
  function initNavigation() {
    const nav = $('#nav');
    const toggle = $('#navToggle');
    const links = $('#navLinks');
    const heroHeading = $('.hero h1');

    const updateNavState = () => {
      nav.classList.toggle('scrolled', window.scrollY > 8);
      // Show "Justin Cuenza" in the navbar only after the hero heading scrolls past,
      // avoiding duplicate name display at the top of the page.
      if (heroHeading) {
        const heroOutOfView = heroHeading.getBoundingClientRect().bottom < 72;
        nav.classList.toggle('show-brand', heroOutOfView);
      }
    };
    updateNavState();
    window.addEventListener('scroll', updateNavState, { passive: true });

    const closeMenu = () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const isOpen = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    $$('a', links).forEach((anchor) => anchor.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  /* =========================================================
   * 5. SCROLL SPY (ACTIVE SECTION HIGHLIGHT)
   * Highlights the matching nav link as the user scrolls.
   * ========================================================= */
  function initScrollSpy() {
    const sections = $$('main section[id]');
    const navAnchors = $$('#navLinks a');
    if (!('IntersectionObserver' in window)) return;

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const targetHref = '#' + entry.target.id;
            navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === targetHref));
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );

    sections.forEach((section) => spy.observe(section));
  }

  /* =========================================================
   * 6. SCROLL REVEAL WITH FAST-SCROLL FALLBACK
   * Smoothly reveals sections entering the viewport, and sweeps
   * anything skipped during fast scrolls or anchor jumps.
   * ========================================================= */
  function initScrollReveal() {
    const reveals = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          const scrolledPast = entry.boundingClientRect.bottom < 0;
          if (entry.isIntersecting || scrolledPast) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 },
    );

    reveals.forEach((el, index) => {
      el.style.transitionDelay = (index % 3) * 55 + 'ms';
      observer.observe(el);
    });

    let sweepQueued = false;
    window.addEventListener(
      'scroll',
      () => {
        if (sweepQueued) return;
        sweepQueued = true;
        requestAnimationFrame(() => {
          sweepQueued = false;
          reveals.forEach((el) => {
            if (!el.classList.contains('visible') && el.getBoundingClientRect().bottom < 0) {
              el.classList.add('visible');
              observer.unobserve(el);
            }
          });
        });
      },
      { passive: true },
    );
  }

  /* =========================================================
   * 7. EXPANDABLE PANELS (SAMPLE CODE & FLOWS)
   * Toggles Playwright code, Batch flow, and API sample panels
   * while keeping aria-expanded and button text in sync.
   * ========================================================= */
  function initExpandables() {
    $$('[data-toggle]').forEach((button) => {
      const panel = document.getElementById(button.dataset.toggle);
      const label = $('.toggle-label', button);
      const openText = button.dataset.labelOpen || 'Hide Sample Script';
      const closedText = button.dataset.labelClosed || 'View Sample Script';
      if (!panel) return;

      button.addEventListener('click', () => {
        const isOpen = panel.classList.toggle('open');
        button.setAttribute('aria-expanded', String(isOpen));
        if (label) label.textContent = isOpen ? openText : closedText;
      });
    });
  }

  /* =========================================================
   * 8. CLIPBOARD COPY BUTTONS (CODE SNIPPETS & EMAIL)
   * Copies either an element's text (data-copy) or a literal
   * string (data-copy-text) and displays confirmation feedback.
   * ========================================================= */
  function initCopyButtons() {
    async function copyToClipboard(text, button, defaultLabel, toastMsg) {
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = 'Copied!';
        if (toastMsg) showToast(toastMsg);
      } catch {
        button.textContent = 'Press Ctrl+C';
      }
      setTimeout(() => {
        button.textContent = defaultLabel;
      }, 1800);
    }

    $$('[data-copy]').forEach((button) => {
      const defaultLabel = button.textContent.trim();
      button.addEventListener('click', () => {
        const target = document.getElementById(button.dataset.copy);
        if (!target) return;
        copyToClipboard(target.innerText, button, defaultLabel, 'Snippet copied to clipboard');
      });
    });

    $$('[data-copy-text]').forEach((button) => {
      const defaultLabel = button.textContent.trim();
      button.addEventListener('click', () => {
        copyToClipboard(button.dataset.copyText, button, defaultLabel, 'Email copied to clipboard');
      });
    });
  }

  /* =========================================================
   * 9. ACCESSIBLE QA ARTIFACT TABS
   * Switches between Test Case Matrix and Bug Report with click
   * and full WAI-ARIA keyboard support (Left/Right/Home/End).
   * ========================================================= */
  function initArtifactTabs() {
    const tabs = $$('.tab');
    const activateTab = (activeTab) => {
      tabs.forEach((tab) => {
        const isSelected = tab === activeTab;
        tab.classList.toggle('active', isSelected);
        tab.setAttribute('aria-selected', String(isSelected));
        tab.tabIndex = isSelected ? 0 : -1;

        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        if (panel) {
          panel.hidden = !isSelected;
          panel.classList.toggle('active', isSelected);
        }
      });
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activateTab(tab));
      tab.addEventListener('keydown', (event) => {
        let nextTab;
        if (event.key === 'ArrowRight') nextTab = tabs[(index + 1) % tabs.length];
        else if (event.key === 'ArrowLeft') nextTab = tabs[(index - 1 + tabs.length) % tabs.length];
        else if (event.key === 'Home') nextTab = tabs[0];
        else if (event.key === 'End') nextTab = tabs[tabs.length - 1];

        if (nextTab) {
          event.preventDefault();
          activateTab(nextTab);
          nextTab.focus();
        }
      });
    });
  }

  /* =========================================================
   * 10. CASE STUDY CATEGORY FILTER
   * Filters QA showcase cards by All / Automation / Tooling /
   * QA Artifacts / API & DB.
   * ========================================================= */
  function initCaseStudyFilters() {
    const buttons = $$('[data-filter]');
    const cards = $$('#projectsGrid .project');
    if (!buttons.length) return;

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const selected = button.dataset.filter;
        buttons.forEach((btn) => {
          const isActive = btn === button;
          btn.classList.toggle('active', isActive);
          btn.setAttribute('aria-pressed', String(isActive));
        });

        cards.forEach((card) => {
          const matches = selected === 'all' || card.dataset.category === selected;
          card.hidden = !matches;
          if (matches) card.classList.add('visible');
        });
      });
    });
  }

  /* =========================================================
   * 11. TEST CASE MATRIX STATUS FILTER
   * Lets recruiters filter the sample Test Case Matrix rows
   * by Pass, Fail, Blocked, or All.
   * ========================================================= */
  function initMatrixStatusFilter() {
    const buttons = $$('[data-status-filter]');
    const rows = $$('#panel-a tbody tr');
    if (!buttons.length) return;

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const status = button.dataset.statusFilter;
        buttons.forEach((btn) => {
          const isActive = btn === button;
          btn.classList.toggle('active', isActive);
          btn.setAttribute('aria-pressed', String(isActive));
        });

        rows.forEach((row) => {
          row.hidden = status !== 'all' && row.dataset.status !== status;
        });
      });
    });
  }

  /* =========================================================
   * 12. BACK-TO-TOP BUTTON
   * Reveals a shortcut button after scrolling down the page.
   * ========================================================= */
  function initBackToTop() {
    const btn = $('#backToTop');
    if (!btn) return;

    const toggleVisibility = () => {
      btn.hidden = window.scrollY < 500;
    };
    toggleVisibility();
    window.addEventListener('scroll', toggleVisibility, { passive: true });
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* =========================================================
   * 13. SCROLL PROGRESS BAR
   * Updates the 2px top reading progress bar via transform:scaleX.
   * ========================================================= */
  function initScrollProgress() {
    const bar = $('#scrollProgress');
    if (!bar) return;

    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
  }

  /* =========================================================
   * 14. INTERACTIVE CARD SPOTLIGHT
   * Tracks pointer coordinates (--mx, --my) on cards for a
   * subtle specular sheen on hover (disabled on touch devices).
   * ========================================================= */
  function initCardSpotlight() {
    if (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    $$('.card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });
    });
  }

  /* =========================================================
   * 15. SUBTLE 3D PORTRAIT TILT
   * Applies a restrained ±3.5deg perspective tilt when hovering
   * over the hero portrait card (desktop + motion-enabled only).
   * ========================================================= */
  function initPortraitTilt() {
    const card = $('#portraitCard');
    if (!card || window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  }

  /* =========================================================
   * 16. LIVE IN-BROWSER QA SELF-CHECK RUNNER
   * Lets recruiters run real DOM smoke assertions directly
   * inside the page and inspect pass/fail timing live.
   * ========================================================= */
  function initLiveQaRunner() {
    const btn = $('#runLiveQaBtn');
    const log = $('#liveQaLog');
    if (!btn || !log) return;

    const checks = [
      {
        name: 'Hero portrait & image assets loaded',
        run: () => {
          const img = $('.portrait-frame img');
          return Boolean(img && img.complete && img.naturalWidth > 0);
        },
      },
      {
        name: 'All 6 navigation anchors resolve to live sections',
        run: () =>
          $$('#navLinks a[href^="#"]').every((a) => Boolean(document.querySelector(a.getAttribute('href')))),
      },
      {
        name: 'All 4 QA case studies & artifact tabs mounted',
        run: () => $$('#projectsGrid .project').length === 4 && $$('.tab').length >= 3,
      },
      {
        name: 'Zero horizontal overflow on current viewport',
        run: () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      },
      {
        name: 'Accessibility essentials (lang, 1x h1, skip link, alt attrs)',
        run: () =>
          document.documentElement.lang === 'en' &&
          $$('h1').length === 1 &&
          Boolean($('.skip-link')) &&
          $$('img:not([alt])').length === 0,
      },
    ];

    btn.addEventListener('click', async () => {
      btn.disabled = true;
      btn.setAttribute('aria-expanded', 'true');
      log.hidden = false;
      log.replaceChildren();

      const start = performance.now();
      let passed = 0;

      for (const check of checks) {
        await new Promise((resolve) => setTimeout(resolve, 110));
        const ok = check.run();
        if (ok) passed += 1;

        const row = document.createElement('div');
        row.className = 'qa-line';
        const badge = document.createElement('span');
        badge.className = ok ? 'qa-pass' : 'qa-fail';
        badge.textContent = ok ? 'PASS' : 'FAIL';
        const text = document.createElement('span');
        text.textContent = check.name;
        row.append(badge, text);
        log.append(row);
      }

      const elapsed = Math.round(performance.now() - start);
      const summary = document.createElement('div');
      summary.className = 'qa-summary';
      summary.textContent = `Summary: ${passed}/${checks.length} live checks passed in ${elapsed}ms (${window.innerWidth}×${window.innerHeight})`;
      log.append(summary);

      btn.disabled = false;
      btn.querySelector('span').textContent = 'Re-run Check';
    });
  }

  /* =========================================================
   * 17. QA X-RAY INSPECTOR MODE
   * Outlines page landmarks/cards and opens a live telemetry HUD
   * reporting viewport, breakpoint, overflow, and image status.
   * ========================================================= */
  let toggleXrayFn = () => {};
  function initQaXrayMode() {
    const trigger = $('#xrayTrigger');
    const hud = $('#xrayHud');
    const closeBtn = $('#xrayClose');
    if (!trigger || !hud) return;

    const updateTelemetry = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const bp = w <= 760 ? 'Mobile' : w <= 980 ? 'Tablet' : 'Desktop';
      const overflow = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const imgs = $$('img');
      const loaded = imgs.filter((img) => img.complete && img.naturalWidth > 0).length;

      $('#xrayViewport').textContent = `${w}×${h}`;
      $('#xrayBp').textContent = bp;
      $('#xrayOverflow').textContent = overflow === 0 ? '0px (OK)' : `${overflow}px (WARN)`;
      $('#xrayImages').textContent = `${loaded}/${imgs.length} OK`;
    };

    const setXray = (enabled) => {
      document.body.classList.toggle('qa-xray', enabled);
      trigger.setAttribute('aria-pressed', String(enabled));
      hud.hidden = !enabled;
      if (enabled) {
        updateTelemetry();
        showToast('QA X-Ray Inspector enabled');
      }
    };

    toggleXrayFn = () => setXray(!document.body.classList.contains('qa-xray'));
    trigger.addEventListener('click', toggleXrayFn);
    if (closeBtn) closeBtn.addEventListener('click', () => setXray(false));
    window.addEventListener('resize', () => {
      if (!hud.hidden) updateTelemetry();
    }, { passive: true });
  }

  /* =========================================================
   * 18. COMMAND PALETTE (Ctrl+K / Cmd+K)
   * Quick keyboard launcher for sections and interactive QA tools.
   * ========================================================= */
  function initCommandPalette() {
    const trigger = $('#cmdTrigger');
    const modal = $('#cmdModal');
    const input = $('#cmdInput');
    const list = $('#cmdList');
    if (!trigger || !modal || !input || !list) return;

    // Show ⌘ K on macOS and Ctrl K on Windows/Linux
    const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
    const kbd = $('kbd', trigger);
    if (kbd && isMac) kbd.textContent = '⌘ K';

    const commands = [
      {
        label: 'Replay Opening QA Animation',
        tag: 'QA Action',
        keywords: 'intro opening preloader boot animation replay',
        run: () => replayIntroFn(),
      },
      {
        label: 'Run Live QA Smoke Check',
        tag: 'QA Action',
        keywords: 'test smoke check playwright verify',
        run: () => {
          const btn = $('#runLiveQaBtn');
          if (btn) {
            btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
            btn.click();
          }
        },
      },
      {
        label: 'Toggle QA X-Ray Inspector',
        tag: 'QA Action',
        keywords: 'xray layout blueprint telemetry debug overflow',
        run: () => toggleXrayFn(),
      },
      {
        label: 'Open Live QA Sandbox (Payroll Simulator)',
        tag: 'QA Action',
        keywords: 'sandbox playground leave simulator bug 0142',
        run: () => {
          const tab = $('#tab-c');
          if (tab) {
            tab.click();
            $('#projects').scrollIntoView({ behavior: 'smooth' });
          }
        },
      },
      {
        label: 'Open Sample Bug Report (BUG-0142)',
        tag: 'QA Action',
        keywords: 'bug defect sql report unpaid leave',
        run: () => {
          const tab = $('#tab-b');
          if (tab) {
            tab.click();
            $('#projects').scrollIntoView({ behavior: 'smooth' });
          }
        },
      },
      {
        label: 'View Playwright Sample Script',
        tag: 'QA Action',
        keywords: 'code script playwright pom typescript login',
        run: () => {
          const btn = $('[data-toggle="code1"]');
          if (btn) {
            if (btn.getAttribute('aria-expanded') !== 'true') btn.click();
            $('#projects').scrollIntoView({ behavior: 'smooth' });
          }
        },
      },
      {
        label: 'Download Resume (PDF)',
        tag: 'Resume',
        keywords: 'resume cv pdf download ats',
        run: () => {
          const btn = $('#resumeBtn');
          if (btn) btn.click();
        },
      },
      {
        label: 'Copy Email Address (cuenzajustin18@gmail.com)',
        tag: 'Contact',
        keywords: 'email copy hire contact recruiter',
        run: () => {
          const btn = $('#copyEmailBtn');
          if (btn) btn.click();
        },
      },
      { label: 'Go to About & Strengths', tag: 'Section', nav: true, keywords: 'about bio summary', run: () => $('#about').scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Go to Technical Skills', tag: 'Section', nav: true, keywords: 'skills stack tools', run: () => $('#skills').scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Go to QA Showcase', tag: 'Section', nav: true, keywords: 'projects showcase case studies', run: () => $('#projects').scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Go to Work Experience', tag: 'Section', nav: true, keywords: 'experience work history nbs lto', run: () => $('#experience').scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Go to Education', tag: 'Section', nav: true, keywords: 'education sti cum laude degree', run: () => $('#education').scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Go to Contact', tag: 'Section', nav: true, keywords: 'contact phone email', run: () => $('#contact').scrollIntoView({ behavior: 'smooth' }) },
    ];

    let filtered = commands;
    let activeIndex = 0;

    const render = () => {
      const q = input.value.trim().toLowerCase();
      filtered = commands.filter(
        (c) => c.label.toLowerCase().includes(q) || c.keywords.includes(q) || c.tag.toLowerCase().includes(q),
      );
      activeIndex = 0;
      list.replaceChildren();

      if (!filtered.length) {
        const empty = document.createElement('li');
        empty.className = 'cmd-empty';
        empty.textContent = 'No matching commands.';
        list.append(empty);
        return;
      }

      filtered.forEach((cmd, idx) => {
        const li = document.createElement('li');
        li.className = 'cmd-item' + (idx === activeIndex ? ' selected' : '');
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(idx === activeIndex));

        const label = document.createElement('span');
        label.textContent = cmd.label;
        const tag = document.createElement('span');
        tag.className = 'cmd-item-tag' + (cmd.nav ? ' nav-tag' : '');
        tag.textContent = cmd.tag;
        li.append(label, tag);

        li.addEventListener('click', () => execute(idx));
        list.append(li);
      });
    };

    const highlight = (nextIdx) => {
      const items = $$('.cmd-item', list);
      if (!items.length) return;
      activeIndex = (nextIdx + items.length) % items.length;
      items.forEach((el, i) => {
        el.classList.toggle('selected', i === activeIndex);
        el.setAttribute('aria-selected', String(i === activeIndex));
      });
      items[activeIndex].scrollIntoView({ block: 'nearest' });
    };

    const open = () => {
      modal.hidden = false;
      input.value = '';
      render();
      input.focus();
    };

    const close = () => {
      if (modal.hidden) return;
      modal.hidden = true;
      trigger.focus();
    };

    const execute = (idx) => {
      const cmd = filtered[idx];
      close();
      if (cmd) cmd.run();
    };

    trigger.addEventListener('click', open);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) close();
    });
    input.addEventListener('input', render);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') { event.preventDefault(); highlight(activeIndex + 1); }
      else if (event.key === 'ArrowUp') { event.preventDefault(); highlight(activeIndex - 1); }
      else if (event.key === 'Enter' && filtered.length) { event.preventDefault(); execute(activeIndex); }
      else if (event.key === 'Escape') { event.preventDefault(); close(); }
    });

    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (modal.hidden) open();
        else close();
      } else if (event.key === 'Escape' && !modal.hidden) {
        close();
      }
    });
  }

  /* =========================================================
   * 19. INTERACTIVE LEAVE & PAYROLL QA SANDBOX (Tab 3)
   * Evaluates valid, boundary, negative, and buggy-build inputs
   * and outputs Expected vs Actual results plus SQL verification.
   * ========================================================= */
  function initQaSandbox() {
    const form = $('#sandboxForm');
    const output = $('#sandboxOutput');
    if (!form || !output) return;

    const typeEl = $('#sbType');
    const balEl = $('#sbBalance');
    const daysEl = $('#sbDays');
    const buggyEl = $('#sbBuggy');

    const evaluate = () => {
      const type = typeEl.value;
      const balance = Number(balEl.value);
      const days = Number(daysEl.value);
      const buggy = buggyEl.checked;

      let status = 'pass';
      let statusLabel = 'PASS';
      let tcId = 'TC-LV-001';
      let title = 'Valid vacation leave request accepted as Pending';
      let expected = `Create PENDING request for ${days} day(s); keep balance at ${balance} until approved.`;
      let actual = `HTTP 201 Created · status = PENDING · balance unchanged (${balance} days).`;
      let sql = `SELECT status, days, remaining_days FROM leave_requests WHERE employee_id = 1042; -- PENDING, ${days}d`;

      if (!Number.isFinite(days) || days <= 0) {
        status = 'pass';
        statusLabel = 'PASS (GUARDED)';
        tcId = 'TC-LV-NEG';
        title = 'Boundary / negative day input rejected cleanly';
        expected = 'Block submission with HTTP 400 ("Days requested must be at least 1").';
        actual = `Validation caught days = ${days}; no database row inserted.`;
        sql = `SELECT COUNT(*) FROM leave_requests WHERE employee_id = 1042 AND days <= 0; -- Result: 0`;
      } else if (type === 'vacation' && days > balance) {
        status = 'pass';
        statusLabel = 'PASS (GUARDED)';
        tcId = 'TC-LV-004';
        title = 'Insufficient leave balance correctly prevented';
        expected = `Reject request (${days} requested > ${balance} available) with validation error.`;
        actual = 'HTTP 422 Unprocessable Entity · "Insufficient leave balance".';
        sql = `SELECT remaining_days FROM employee_leave_balances WHERE employee_id = 1042; -- Still ${balance}`;
      } else if (type === 'unpaid' && buggy) {
        status = 'fail';
        statusLabel = 'FAIL · BUG-0142';
        tcId = 'TC-LV-003';
        title = 'Defect reproduced: unpaid leave missing from payroll deduction';
        expected = `Deduct ${days} × daily_rate on cutoff payslip; paid balance remains ${balance}.`;
        actual = 'Build 2.14.0-rc1 skipped approved unpaid leave; deduction_amount = NULL (Severity: High).';
        sql = `SELECT l.status, l.days, p.deduction_amount FROM leave_requests l LEFT JOIN payroll_items p ON p.leave_id = l.leave_id WHERE l.employee_id = 1042; -- APPROVED, ${days}d, NULL`;
      } else if (type === 'unpaid') {
        status = 'pass';
        statusLabel = 'PASS';
        tcId = 'TC-LV-003';
        title = 'Approved unpaid leave deducted accurately on payroll run';
        expected = `Payslip deducts ${days} × daily_rate; paid leave balance stays ${balance}.`;
        actual = `Payroll item generated for ${days} unpaid day(s); paid balance untouched (${balance}).`;
        sql = `SELECT l.days, p.deduction_amount FROM leave_requests l JOIN payroll_items p ON p.leave_id = l.leave_id WHERE l.employee_id = 1042; -- ${days}d, MATCHED`;
      }

      output.replaceChildren();

      const verdict = document.createElement('div');
      verdict.className = 'sandbox-verdict';
      const badge = document.createElement('span');
      badge.className = `status ${status}`;
      badge.textContent = statusLabel;
      const idChip = document.createElement('span');
      idChip.className = 'mono bug-id';
      idChip.textContent = tcId;
      const heading = document.createElement('strong');
      heading.textContent = title;
      verdict.append(badge, idChip, heading);

      const details = document.createElement('div');
      details.className = 'sandbox-details';
      const expBox = document.createElement('div');
      expBox.innerHTML = '<span>Expected Result</span>';
      expBox.append(document.createTextNode(expected));
      const actBox = document.createElement('div');
      actBox.innerHTML = '<span>Actual Build Output</span>';
      actBox.append(document.createTextNode(actual));
      details.append(expBox, actBox);

      const sqlEl = document.createElement('pre');
      sqlEl.className = 'sandbox-sql';
      sqlEl.textContent = sql;

      output.append(verdict, details, sqlEl);
    };

    const presets = {
      valid: { type: 'vacation', balance: 10, days: 2, buggy: false },
      exceed: { type: 'vacation', balance: 1, days: 3, buggy: false },
      negative: { type: 'vacation', balance: 10, days: -1, buggy: false },
      bug: { type: 'unpaid', balance: 10, days: 3, buggy: true },
    };

    $$('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        typeEl.value = p.type;
        balEl.value = String(p.balance);
        daysEl.value = String(p.days);
        buggyEl.checked = p.buggy;
        evaluate();
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      evaluate();
    });

    evaluate();
  }

  /* Boot all modules */
  initOpeningSequence();
  initLinks();
  initNavigation();
  initScrollSpy();
  initScrollReveal();
  initExpandables();
  initCopyButtons();
  initArtifactTabs();
  initCaseStudyFilters();
  initMatrixStatusFilter();
  initBackToTop();
  initScrollProgress();
  initCardSpotlight();
  initPortraitTilt();
  initLiveQaRunner();
  initQaXrayMode();
  initCommandPalette();
  initQaSandbox();
})();
