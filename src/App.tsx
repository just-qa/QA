import { useCallback, useEffect, useState } from 'react';
import { Preloader } from './components/Preloader';
import { Nav } from './components/Nav';
import { About, Contact, Education, Experience, Footer, Hero, Skills } from './components/Sections';
import { LiveQaPipeline } from './components/LiveQaPipeline';
import { Showcase } from './components/Showcase';
import { Terminal } from './components/Terminal';
import { QualityDashboard } from './components/QualityDashboard';
import { CaseStudyPage } from './components/CaseStudyPage';
import { CommandPalette } from './components/CommandPalette';
import { BackToTop, Toast, XrayHud } from './components/Overlays';
import { prefersReducedMotion, showToast, useCardSpotlight, useEvent, useScrollReveal, useScrollState } from './hooks';
import { usePath } from './router';
import { initPortfolioTracking } from './lib/analytics';

const ACCENTS = ['cobalt', 'emerald', 'violet', 'amber'] as const;
type Accent = (typeof ACCENTS)[number];

export default function App() {
  const { path, navigate } = usePath();
  const caseMatch = path.match(/^\/case\/([^/]+)\/?$/);
  const reduced = prefersReducedMotion();
  const [introKey, setIntroKey] = useState(0);
  const [introVisible, setIntroVisible] = useState(!reduced && !caseMatch);
  const [xray, setXray] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (localStorage.getItem('jc_theme') === 'light' ? 'light' : 'dark'));
  const [accent, setAccent] = useState<Accent>(() => {
    const saved = localStorage.getItem('jc_accent') as Accent | null;
    return saved && ACCENTS.includes(saved) ? saved : 'cobalt';
  });
  const { showTop } = useScrollState();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('intro-active', introVisible);
    root.classList.toggle('intro-ready', !introVisible);
  }, [introVisible]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('jc_theme', theme);
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'light' ? '#f6f8fc' : '#0b0d11';
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.accent = accent;
    localStorage.setItem('jc_accent', accent);
  }, [accent]);

  useEffect(() => {
    document.body.classList.toggle('qa-xray', xray);
    if (xray) showToast('QA X-Ray Inspector enabled');
  }, [xray]);

  useScrollReveal(path);
  useCardSpotlight(path);

  useEffect(() => {
    initPortfolioTracking();
  }, []);

  const replay = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (prefersReducedMotion()) return;
    setIntroKey((k) => k + 1);
    setIntroVisible(true);
  }, []);

  const toggleXray = useCallback(() => setXray((v) => !v), []);
  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    root.classList.add('theme-transition');
    window.setTimeout(() => root.classList.remove('theme-transition'), 380);
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      showToast(next === 'light' ? 'Light mode enabled' : 'Dark mode enabled');
      return next;
    });
  }, []);
  const cycleAccent = useCallback(() => {
    setAccent((a) => {
      const next = ACCENTS[(ACCENTS.indexOf(a) + 1) % ACCENTS.length];
      showToast(`Accent: ${next}`);
      return next;
    });
  }, []);

  useEvent('app:cycle-accent', cycleAccent);
  useEvent('app:toggle-theme', toggleTheme);

  if (caseMatch) {
    return (
      <>
        <a className="skip-link" href="#main">Skip to content</a>
        <CaseStudyPage slug={caseMatch[1]} navigate={navigate} />
        <Toast />
      </>
    );
  }

  return (
    <>
      {introVisible && <Preloader key={introKey} onFinish={() => setIntroVisible(false)} />}
      <a className="skip-link" href="#main">Skip to content</a>
      <Nav
        xray={xray}
        onToggleXray={toggleXray}
        onReplay={replay}
        theme={theme}
        onToggleTheme={toggleTheme}
        accent={accent}
        onCycleAccent={cycleAccent}
      />
      <main id="main">
        <Hero />
        <LiveQaPipeline />
        <About />
        <Skills />
        <Showcase navigate={navigate} />
        <Terminal />
        <QualityDashboard />
        <Experience />
        <Education />
        <Contact />
      </main>
      <Footer />
      <BackToTop show={showTop} />
      <XrayHud enabled={xray} onClose={() => setXray(false)} />
      <CommandPalette onReplay={replay} onToggleXray={toggleXray} />
      <Toast />
    </>
  );
}
