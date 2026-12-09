import { useCallback, useEffect, useState } from 'react';
import { Preloader } from './components/Preloader';
import { Nav } from './components/Nav';
import { About, Contact, Education, Experience, Footer, Hero, Skills } from './components/Sections';
import { Showcase } from './components/Showcase';
import { CommandPalette } from './components/CommandPalette';
import { BackToTop, Toast, XrayHud } from './components/Overlays';
import { prefersReducedMotion, showToast, useCardSpotlight, useScrollReveal, useScrollState } from './hooks';

export default function App() {
  const reduced = prefersReducedMotion();
  const [introKey, setIntroKey] = useState(0);
  const [introVisible, setIntroVisible] = useState(!reduced);
  const [xray, setXray] = useState(false);
  const { showTop } = useScrollState();

  // Drive the html-level classes the stylesheet uses to sequence the hero entrance.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('intro-active', introVisible);
    root.classList.toggle('intro-ready', !introVisible);
  }, [introVisible]);

  useEffect(() => {
    document.body.classList.toggle('qa-xray', xray);
    if (xray) showToast('QA X-Ray Inspector enabled');
  }, [xray]);

  useScrollReveal();
  useCardSpotlight();

  /** Replays the QA boot animation in place — no browser reload. */
  const replay = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (prefersReducedMotion()) return;
    setIntroKey((k) => k + 1);
    setIntroVisible(true);
  }, []);

  const toggleXray = useCallback(() => setXray((v) => !v), []);

  return (
    <>
      {introVisible && <Preloader key={introKey} onFinish={() => setIntroVisible(false)} />}
      <a className="skip-link" href="#main">Skip to content</a>
      <Nav xray={xray} onToggleXray={toggleXray} onReplay={replay} />
      <main id="main">
        <Hero />
        <About />
        <Skills />
        <Showcase />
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
