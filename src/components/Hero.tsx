import { useEffect, useRef } from 'react';
import CharSplit from './CharSplit';
import HeroSnow from './HeroSnow';
import FairyLights from './FairyLights';
import SnowflakeIcon from './SnowflakeIcon';
import { useLang } from '../i18n';
import { isXmasSeason } from '../lib/season';

export default function Hero() {
  const { t } = useLang();
  const xmas = isXmasSeason();
  const sectionRef = useRef<HTMLElement>(null);

  // Scroll-Hinweis ausblenden, sobald die Hero zur Haelfte aus dem Viewport scrollt
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const update = () => {
      section.classList.toggle('is-hidden',
        section.getBoundingClientRect().bottom < window.innerHeight * 0.6);
    };
    update();
    const id = window.setInterval(update, 120);
    window.addEventListener('resize', update);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <section id="home" className="hero" ref={sectionRef}>
      {xmas && <HeroSnow />}
      {xmas && <FairyLights />}
      <div className="wrap">
        {xmas && (
          <p className="hero-xmas-badge">
            <SnowflakeIcon className="hero-xmas-icon" size={14} />
            <span>{t('hero.xmasBadge')}</span>
          </p>
        )}
        <h1 className="hero-title"><CharSplit text="DJKridP" /></h1>
        <p className="hero-subtitle">{t('hero.subtitle')}</p>
        <p className="hero-credit">
          Made by{' '}
          <a
            href="https://www.twitch.tv/kevin04092314"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg className="hero-credit-icon" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
            </svg>
            kevin04092314
          </a>
        </p>
      </div>
      <div className="hero-scroll-hint" aria-hidden="true">
        <span className="hero-scroll-hint-text">{t('hero.scrollHint')}</span>
        <span className="hero-scroll-hint-line" />
      </div>
    </section>
  );
}
