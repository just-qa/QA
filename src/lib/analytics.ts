import { LINKS } from '../data/content';

const BOT_RE =
  /bot|crawler|spider|slurp|facebookexternalhit|linkedinbot|whatsapp|telegrambot|slackbot|discordbot|twitterbot|preview|headless|lighthouse|pagespeed/i;

const VISIT_KEY = 'jc_visit_notified';
const RESUME_KEY = 'jc_resume_notified';
const COVER_LETTER_KEY = 'jc_cover_letter_notified';
const NOTRACK_KEY = 'jc_notrack';

interface GeoInfo {
  location: string;
  network: string;
}

let cachedGeo: Promise<GeoInfo> | null = null;

function isLocalOrAutomated(): boolean {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.endsWith('.local') ||
    window.location.protocol === 'file:'
  ) {
    return true;
  }
  if (navigator.webdriver) return true;
  if (BOT_RE.test(navigator.userAgent || '')) return true;
  return false;
}

function checkSelfOptOut(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('notrack') === '1') {
      localStorage.setItem(NOTRACK_KEY, '1');
      return true;
    }
    if (params.get('notrack') === '0') {
      localStorage.removeItem(NOTRACK_KEY);
      return false;
    }
    return localStorage.getItem(NOTRACK_KEY) === '1';
  } catch {
    return false;
  }
}

function shouldTrack(): boolean {
  if (isLocalOrAutomated()) return false;
  if (checkSelfOptOut()) return false;
  return true;
}

function parseDeviceSummary(): string {
  const ua = navigator.userAgent || '';
  let os = 'Unknown OS';
  if (/Windows/i.test(ua)) os = 'Windows';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Mac OS X/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let browser = 'Unknown Browser';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/OPR\//i.test(ua)) browser = 'Opera';
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';

  const screenSize = `${window.screen?.width ?? 0}x${window.screen?.height ?? 0}`;
  return `${os} · ${browser} (${screenSize})`;
}

function getTagFromUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('ref') || params.get('from') || params.get('utm_source') || '';
    return raw.trim().slice(0, 60);
  } catch {
    return '';
  }
}

function getManilaTimestamp(): string {
  try {
    return new Intl.DateTimeFormat('en-PH', {
      timeZone: 'Asia/Manila',
      dateStyle: 'medium',
      timeStyle: 'medium',
    }).format(new Date());
  } catch {
    return new Date().toISOString();
  }
}

function fetchGeoInfo(): Promise<GeoInfo> {
  if (cachedGeo) return cachedGeo;

  cachedGeo = (async () => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2500);
    try {
      const res = await fetch('https://ipapi.co/json/', {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error('Geo lookup failed');
      const data = (await res.json()) as {
        city?: string;
        region?: string;
        country_name?: string;
        org?: string;
      };
      const parts = [data.city, data.region, data.country_name].filter(Boolean);
      return {
        location: parts.length > 0 ? parts.join(', ') : 'Unknown',
        network: data.org || 'Unknown',
      };
    } catch {
      return { location: 'Unavailable (blocked or timed out)', network: 'Unavailable' };
    } finally {
      window.clearTimeout(timer);
    }
  })();

  return cachedGeo;
}

async function sendAlertEmail(eventName: 'Portfolio Opened' | 'Resume Downloaded' | 'Cover Letter Downloaded'): Promise<void> {
  const geo = await fetchGeoInfo();
  const tag = getTagFromUrl();
  const referrer = document.referrer || 'Direct / Bookmark';
  const page = `${window.location.pathname}${window.location.search}` || '/';
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';

  const subjectTag = tag ? ` [${tag}]` : '';
  const subject = `[Portfolio Alert] ${eventName}${subjectTag} — ${geo.location}`;

  const payload = {
    _subject: subject,
    _template: 'table',
    _captcha: 'false',
    event: eventName,
    source_tag: tag || 'None',
    page,
    referrer,
    location: geo.location,
    network_or_company: geo.network,
    device: parseDeviceSummary(),
    visitor_timezone: tz,
    time_pht: getManilaTimestamp(),
  };

  try {
    await fetch(`https://formsubmit.co/ajax/${LINKS.email}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // Silent failure so visitor UX is never impacted.
  }
}

export function initClarity(): void {
  const clarityId = (import.meta.env.VITE_CLARITY_ID as string | undefined)?.trim();
  if (!clarityId || !shouldTrack()) return;

  const w = window as unknown as Record<string, unknown>;
  if (w.clarity) return;

  ((c: Record<string, unknown>, l: Document, a: string, r: string, i: string) => {
    const queue = (...args: unknown[]) => {
      ((queue as unknown as { q: unknown[][] }).q = (queue as unknown as { q: unknown[][] }).q || []).push(args);
    };
    c[a] = c[a] || queue;
    const t = l.createElement(r) as HTMLScriptElement;
    t.async = true;
    t.src = `https://www.clarity.ms/tag/${i}`;
    const y = l.getElementsByTagName(r)[0];
    y?.parentNode?.insertBefore(t, y);
  })(w, document, 'clarity', 'script', clarityId);
}

export function initPortfolioTracking(): void {
  if (!shouldTrack()) return;

  initClarity();

  try {
    if (sessionStorage.getItem(VISIT_KEY) === '1') return;
    sessionStorage.setItem(VISIT_KEY, '1');
  } catch {
    // Continue even if sessionStorage is unavailable.
  }

  void sendAlertEmail('Portfolio Opened');
}

export function trackResumeDownload(): void {
  if (!shouldTrack()) return;

  try {
    if (sessionStorage.getItem(RESUME_KEY) === '1') return;
    sessionStorage.setItem(RESUME_KEY, '1');
  } catch {
    // Continue even if sessionStorage is unavailable.
  }

  void sendAlertEmail('Resume Downloaded');
}

export function trackCoverLetterDownload(): void {
  if (!shouldTrack()) return;

  try {
    if (sessionStorage.getItem(COVER_LETTER_KEY) === '1') return;
    sessionStorage.setItem(COVER_LETTER_KEY, '1');
  } catch {
    // Continue even if sessionStorage is unavailable.
  }

  void sendAlertEmail('Cover Letter Downloaded');
}
