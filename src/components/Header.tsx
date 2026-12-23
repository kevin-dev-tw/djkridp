import { useState, useEffect, useRef, useCallback, type ReactNode, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { useLang, type Lang, type TranslationKey } from '../i18n';
import { isXmasSeason } from '../lib/season';
import SnowflakeIcon from './SnowflakeIcon';

type Theme = 'dark' | 'light';

const NAV_ITEMS: { id: string; key: TranslationKey }[] = [
  { id: 'home', key: 'nav.home' },
  { id: 'about', key: 'nav.about' },
  { id: 'tours', key: 'nav.tours' },
  { id: 'streams', key: 'nav.streams' },
  { id: 'works', key: 'nav.works' },
  { id: 'contact', key: 'nav.contact' },
];

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

const NAV_ICON_INNER: Record<string, ReactNode> = {
  home: (<><path d="M4 11l8-7 8 7" /><path d="M6.5 9.8V20h11V9.8" /><path d="M10 20v-4.5h4V20" /></>),
  about: (<><circle cx="12" cy="8.2" r="3.6" /><path d="M4.8 20c.6-3.6 3.6-5.7 7.2-5.7s6.6 2.1 7.2 5.7" /></>),
  tours: (<><path d="M12 21s-6.5-5.3-6.5-10.3a6.5 6.5 0 0 1 13 0C18.5 15.7 12 21 12 21z" /><circle cx="12" cy="10.5" r="2.3" /></>),
  streams: (<><rect x="3.5" y="5" width="17" height="14" rx="3" /><path d="M10.5 9.8v4.4l3.8-2.2z" /></>),
  works: (<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="2.6" /><circle cx="12" cy="12" r="0.8" fill="currentColor" stroke="none" /></>),
  contact: (<><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="M4 7.5l8 6 8-6" /></>),
};

const NAV_ICONS: Record<string, ReactNode> = Object.fromEntries(
  Object.entries(NAV_ICON_INNER).map(([id, inner]) => [id, <svg {...iconProps}>{inner}</svg>])
);

const THEME_KEY = 'djkridp_theme';

function getCurrentTheme(): Theme {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'light' || attr === 'dark') return attr;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export default function Header() {
  const { lang, t, setLang } = useLang();
  const headerRef = useRef<HTMLElement>(null);
  const headerBottom = useRef(0);

  // sibling-index() Fallback: stagger-Index per JS setzen
  useEffect(() => {
    if (!CSS.supports('transition-delay: calc(sibling-index() * 0.05s)')) {
      document.querySelectorAll<HTMLElement>('.nav-list > li').forEach((el, i) =>
        el.style.setProperty('--sibling-index', String(i + 1)));
    }
  }, []);

  useEffect(() => {
    const measure = () => {
      if (headerRef.current) {
        headerBottom.current = headerRef.current.getBoundingClientRect().bottom;
      }
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, []);

  const smoothScrollTo = useCallback((targetId: string) => {
    const el = document.querySelector(targetId);
    if (!el) return;
    if (window.smoother) {
      window.smoother.scrollTo(el, true, `top ${headerBottom.current}px`);
    } else {
      window.scrollTo({
        top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerBottom.current),
        behavior: 'smooth'
      });
    }
  }, []);

  // Sky-Toggle: checked = Nacht/Dark, unchecked = Tag/Light
  const [theme, setThemeState] = useState(getCurrentTheme);
  const [activeIndex, setActiveIndex] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Bottom-Sheet: html-Klasse für Scroll-Lock, Esc schliesst
  useEffect(() => {
    document.documentElement.classList.toggle('sheet-open', sheetOpen);
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheetOpen]);

  // Bottom-Sheet: Ziehen an Griff/Titel schliesst das Sheet (.follow-finger + threshold)
  const sheetRef = useRef<HTMLDivElement>(null);
  const sheetDrag = useRef({ pid: -1, startY: 0, dy: 0, active: false });

  const onSheetPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    sheetDrag.current = { pid: e.pointerId, startY: e.clientY, dy: 0, active: false };
  };
  const onSheetPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = sheetDrag.current;
    const sheet = sheetRef.current;
    if (e.pointerId !== d.pid || !sheet) return;
    const dy = e.clientY - d.startY;
    if (!d.active) {
      if (dy < 8) return;
      d.active = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      sheet.style.transition = 'none';
      const overlay = sheet.parentElement;
      if (overlay) overlay.style.transition = 'none';
    }
    d.dy = Math.max(0, dy);
    sheet.style.transform = `translateY(${d.dy}px)`;
    const overlay = sheet.parentElement;
    if (overlay) overlay.style.opacity = String(Math.max(0, 1 - d.dy / 320));
  };
  const onSheetPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = sheetDrag.current;
    const sheet = sheetRef.current;
    if (e.pointerId !== d.pid || !sheet) return;
    d.pid = -1;
    sheet.style.transition = '';
    sheet.style.transform = '';
    const overlay = sheet.parentElement;
    if (overlay) {
      overlay.style.transition = '';
      overlay.style.opacity = '';
    }
    if (d.active && d.dy > 90) setSheetOpen(false);
    d.active = false;
    d.dy = 0;
  };
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onScheme = (e: MediaQueryListEvent) => {
      let saved = null;
      try { saved = localStorage.getItem(THEME_KEY); } catch {}
      if (!saved) setThemeState(e.matches ? 'light' : 'dark');
    };
    mq.addEventListener('change', onScheme);
    return () => mq.removeEventListener('change', onScheme);
  }, []);

  const applyTheme = (next: Theme) => {
    setThemeState(next);
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: next } }));
  };

  const onNavClick = (e: ReactMouseEvent, id: string) => {
    e.preventDefault();
    const idx = NAV_ITEMS.findIndex(item => item.id === id);
    if (idx >= 0) setActiveIndex(idx);
    smoothScrollTo('#' + id);
  };

  // Scrollspy — aktiver Nav-Link folgt dem Abschnitt an der 40%-Viewport-Linie.
  // Intervall statt scroll-Event: funktioniert auch unter GSAP ScrollSmoother (transform-basiert).
  useEffect(() => {
    const links = Array.from(headerRef.current?.querySelectorAll<HTMLElement>('.nav-link') ?? []);
    const pairs = NAV_ITEMS
      .map(item => ({
        id: item.id,
        link: links.find(l => l.getAttribute('href') === '#' + item.id),
        el: document.getElementById(item.id)
      }))
      .filter((p): p is { id: string; link: HTMLElement; el: HTMLElement } => !!p.link && !!p.el);
    if (!pairs.length) return;

    const update = () => {
      const line = window.innerHeight * 0.4;
      let active = pairs[0].id;
      for (const p of pairs) {
        const r = p.el.getBoundingClientRect();
        if (r.height === 0) continue; // z. B. #streams ohne API-Daten hidden
        if (r.top <= line) active = p.id; else break;
      }
      pairs.forEach(p => {
        const on = p.id === active;
        p.link.classList.toggle('is-active', on);
        if (on) p.link.setAttribute('aria-current', 'location');
        else p.link.removeAttribute('aria-current');
      });
      const idx = NAV_ITEMS.findIndex(item => item.id === active);
      if (idx >= 0) setActiveIndex(idx);
    };

    update();
    const id = window.setInterval(update, 120);
    window.addEventListener('resize', update);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('resize', update);
    };
  }, [lang]);

  const renderSkyToggle = (suffix: string) => (
    <label className="sky-toggle" id={`theme-toggle-label-${suffix}`} htmlFor={`theme-toggle-checkbox-${suffix}`}
           aria-label={t('theme.toggle')}
           title={theme === 'light' ? t('theme.modeLight') : t('theme.modeDark')}>
      <input type="checkbox" id={`theme-toggle-checkbox-${suffix}`} className="sky-toggle__checkbox"
             checked={theme === 'dark'}
             onChange={e => applyTheme(e.target.checked ? 'dark' : 'light')} />
      <div className="sky-toggle__container">
        <div className="sky-toggle__clouds"></div>
        <div className="sky-toggle__stars-container">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 55" fill="none">
            <path fillRule="evenodd" clipRule="evenodd" d="M135.831 3.00688C135.055 3.85027 134.111 4.29946 133 4.35447C134.111 4.40947 135.055 4.85867 135.831 5.71123C136.607 6.55462 136.996 7.56303 136.996 8.72727C136.996 7.95722 137.172 7.25134 137.525 6.59129C137.886 5.93124 138.372 5.39954 138.98 5.00535C139.598 4.60199 140.268 4.39114 141 4.35447C139.88 4.2903 138.936 3.85027 138.16 3.00688C137.384 2.16348 136.996 1.16425 136.996 0C136.996 1.16425 136.607 2.16348 135.831 3.00688ZM31 23.3545C32.1114 23.2995 33.0551 22.8503 33.8313 22.0069C34.6075 21.1635 34.9956 20.1642 34.9956 19C34.9956 20.1642 35.3837 21.1635 36.1599 22.0069C36.9361 22.8503 37.8798 23.2903 39 23.3545C38.2679 23.3911 37.5976 23.602 36.9802 24.0053C36.3716 24.3995 35.8864 24.9312 35.5248 25.5913C35.172 26.2513 34.9956 26.9572 34.9956 27.7273C34.9956 26.563 34.6075 25.5546 33.8313 24.7112C33.0551 23.8587 32.1114 23.4095 31 23.3545ZM0 36.3545C1.11136 36.2995 2.05513 35.8503 2.83131 35.0069C3.6075 34.1635 3.99559 33.1642 3.99559 32C3.99559 33.1642 4.38368 34.1635 5.15987 35.0069C5.93605 35.8503 6.87982 36.2903 8 36.3545C7.26792 36.3911 6.59757 36.602 5.98015 37.0053C5.37155 37.3995 4.88644 37.9312 4.52481 38.5913C4.172 39.2513 3.99559 39.9572 3.99559 40.7273C3.99559 39.563 3.6075 38.5546 2.83131 37.7112C2.05513 36.8587 1.11136 36.4095 0 36.3545ZM56.8313 24.0069C56.0551 24.8503 55.1114 25.2995 54 25.3545C55.1114 25.4095 56.0551 25.8587 56.8313 26.7112C57.6075 27.5546 57.9956 28.563 57.9956 29.7273C57.9956 28.9572 58.172 28.2513 58.5248 27.5913C58.8864 26.9312 59.3716 26.3995 59.9802 26.0053C60.5976 25.602 61.2679 25.3911 62 25.3545C60.8798 25.2903 59.9361 24.8503 59.1599 24.0069C58.3837 23.1635 57.9956 22.1642 57.9956 21C57.9956 22.1642 57.6075 23.1635 56.8313 24.0069ZM81 25.3545C82.1114 25.2995 83.0551 24.8503 83.8313 24.0069C84.6075 23.1635 84.9956 22.1642 84.9956 21C84.9956 22.1642 85.3837 23.1635 86.1599 24.0069C86.9361 24.8503 87.8798 25.2903 89 25.3545C88.2679 25.3911 87.5976 25.602 86.9802 26.0053C86.3716 26.3995 85.8864 26.9312 85.5248 27.5913C85.172 28.2513 84.9956 28.9572 84.9956 29.7273C84.9956 28.563 84.6075 27.5546 83.8313 26.7112C83.0551 25.8587 82.1114 25.4095 81 25.3545ZM136 36.3545C137.111 36.2995 138.055 35.8503 138.831 35.0069C139.607 34.1635 139.996 33.1642 139.996 32C139.996 33.1642 140.384 34.1635 141.16 35.0069C141.936 35.8503 142.88 36.2903 144 36.3545C143.268 36.3911 142.598 36.602 141.98 37.0053C141.372 37.3995 140.886 37.9312 140.525 38.5913C140.172 39.2513 139.996 39.9572 139.996 40.7273C139.996 39.563 139.607 38.5546 138.831 37.7112C138.055 36.8587 137.111 36.4095 136 36.3545ZM101.831 49.0069C101.055 49.8503 100.111 50.2995 99 50.3545C100.111 50.4095 101.055 50.8587 101.831 51.7112C102.607 52.5546 102.996 53.563 102.996 54.7273C102.996 53.9572 103.172 53.2513 103.525 52.5913C103.886 51.9312 104.372 51.3995 104.98 51.0053C105.598 50.602 106.268 50.3911 107 50.3545C105.88 50.2903 104.936 49.8503 104.16 49.0069C103.384 48.1635 102.996 47.1642 102.996 46C102.996 47.1642 102.607 48.1635 101.831 49.0069Z" fill="currentColor" />
          </svg>
        </div>
        <div className="sky-toggle__circle-container">
          <div className="sky-toggle__sun-moon-container">
            <div className="sky-toggle__moon">
              <div className="sky-toggle__spot"></div>
              <div className="sky-toggle__spot"></div>
              <div className="sky-toggle__spot"></div>
            </div>
          </div>
        </div>
      </div>
    </label>
  );

  const xmas = isXmasSeason();

  const sheetIconProps = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  return (
    <header className="header" ref={headerRef}>
      <div className="header-content">
        <button className="logo" onClick={() => smoothScrollTo('#home')}>
          <span>DJKridP</span>
          {xmas && <SnowflakeIcon className="logo-xmas-mark" size={14} />}
        </button>
        <nav className="nav" id="site-nav">
          <ul className="nav-list">
            {NAV_ITEMS.map(item => (
              <li key={item.id}>
                <a href={'#' + item.id} className="nav-link" aria-label={t(item.key)}
                   title={t(item.key)}
                   onClick={e => onNavClick(e, item.id)}>
                  {NAV_ICONS[item.id]}
                  <span>{t(item.key)}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="header-actions">
          {renderSkyToggle('header')}
          <div className={`nav-lang lang-${lang}`} role="group" aria-label={t('nav.langLabel')}>
            <span className="nav-lang-indicator" aria-hidden="true" />
            <button className={`nav-lang-btn${lang === 'de' ? ' active' : ''}`} type="button"
                    onClick={() => setLang('de')}>DE</button>
            <button className={`nav-lang-btn${lang === 'en' ? ' active' : ''}`} type="button"
                    onClick={() => setLang('en')}>EN</button>
          </div>
        </div>
      </div>

      {/* Mobiler Bottom-Sheet (nur <=768px sichtbar) */}
      <button type="button" className="nav-sheet-trigger" aria-expanded={sheetOpen}
              aria-controls="nav-sheet" aria-label={sheetOpen ? t('nav.close') : t('nav.menu')}
              onClick={() => setSheetOpen(v => !v)}>
        {sheetOpen ? (
          <svg {...sheetIconProps}><path d="M6 6l12 12M18 6L6 18" /></svg>
        ) : (
          <svg {...sheetIconProps}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        )}
      </button>

      <div className={`nav-sheet-overlay${sheetOpen ? ' open' : ''}`}
           onClick={() => setSheetOpen(false)}>
        <div className="nav-sheet" id="nav-sheet" role="dialog" aria-modal="true"
             aria-label={t('nav.sections')} ref={sheetRef}
             onClick={e => e.stopPropagation()}>
          <div className="nav-sheet-head"
               onPointerDown={onSheetPointerDown}
               onPointerMove={onSheetPointerMove}
               onPointerUp={onSheetPointerUp}
               onPointerCancel={onSheetPointerUp}>
            <span className="nav-sheet-handle" aria-hidden="true" />
            <div className="nav-sheet-title">
              <span>{t('nav.menu')}</span>
              <button type="button" className="nav-sheet-close"
                      aria-label={t('nav.close')}
                      onClick={() => setSheetOpen(false)}>
                <svg {...sheetIconProps}><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
          </div>
          <nav className="nav-sheet-grid">
            {NAV_ITEMS.map((item, i) => (
              <a key={item.id} href={'#' + item.id}
                 className={`nav-sheet-link${i === activeIndex ? ' is-active' : ''}`}
                 onClick={e => {
                   onNavClick(e, item.id);
                   setSheetOpen(false);
                 }}>
                {NAV_ICONS[item.id]}
                <span>{t(item.key)}</span>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
