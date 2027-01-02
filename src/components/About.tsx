import SectionTitle from './SectionTitle';
import { useLang } from '../i18n';

const BIO_ROWS = [
  { era: '01', tag: 'ORIGINS / FUTURE BREEZE', h: 'bio1.h', p: 'bio1.p' },
  { era: '02', tag: 'SOLO EVOLUTION', h: 'bio2.h', p: 'bio2.p' },
  { era: '03', tag: 'TWITCH & COMMUNITY', h: 'bio3.h', p: 'bio3.p' },
  { era: '04', tag: 'THE SIGNATURE SOUND', h: 'bio4.h', p: 'bio4.p' },
] as const;

export default function About() {
  const { t } = useLang();
  return (
    <section id="about" className="section" aria-label={t('about.title')}>
      <div className="wrap">
        <SectionTitle i18nKey="about.title" />
        <div className="about-layout">
          {/* 左側：時代里程碑檔案卡片 */}
          <div className="bio-dossier-list">
            {BIO_ROWS.map(row => (
              <div className="bio-dossier-card" key={row.era}>
                <div className="bio-card-meta">
                  <span className="bio-era-badge">ERA // {row.era}</span>
                  <span className="bio-phase-tag">{row.tag}</span>
                </div>
                <div className="bio-text">
                  <h3>{t(row.h)}</h3>
                  <p>{t(row.p)}</p>
                </div>
              </div>
            ))}
          </div>

          {/* 右側：Festival 藝人官方專題檔案卡片 (Sticky Dossier) */}
          <div className="about-sticky-wrapper">
            <div className="artist-dossier-card">
              <div className="dossier-card-top">
                <span className="dossier-badge">OFFICIAL PROFILE</span>
                <span className="dossier-code">DE // OSN</span>
              </div>
              
              <div className="dossier-image-frame">
                <img src="images/Foto_539.jpg"
                     alt={t('about.imgAlt')}
                     className="about-image"
                     width="400"
                     height="460"
                     loading="lazy" />
                <div className="dossier-image-scanline" aria-hidden="true" />
              </div>

              <div className="dossier-specs">
                <div className="dossier-spec-row">
                  <span className="spec-label">ARTIST</span>
                  <span className="spec-val">DJKRIDP</span>
                </div>
                <div className="dossier-spec-row">
                  <span className="spec-label">LEGACY</span>
                  <span className="spec-val">EX-FUTURE BREEZE</span>
                </div>
                <div className="dossier-spec-row">
                  <span className="spec-label">GENRE</span>
                  <span className="spec-val">TECHNO / TRANCE / 90S / MELODIC / HOUSE</span>
                </div>
                <div className="dossier-spec-row">
                  <span className="spec-label">LOCATION</span>
                  <span className="spec-val">OSNABRÜCK, GERMANY</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
