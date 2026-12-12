import { useLang } from '../i18n';

const MARQUEE_TEXT = 'Come On And Play The Music Loud DJKridP live On Twitch';

export default function Footer() {
  const { t } = useLang();

  const scrollToTop = () => {
    if (window.smoother) {
      window.smoother.scrollTo('#home', true, 'top 0px');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="footer">
      <button
        className="footer-back-to-top"
        onClick={scrollToTop}
        aria-label={t('footer.backToTop')}
      >
        {t('footer.backToTop')}
      </button>
      <div className="footer-marquee" aria-hidden="true">
        <span className="footer-marquee-content">
          <span className="footer-marquee-text">{MARQUEE_TEXT}</span>
          <span className="footer-marquee-text">{MARQUEE_TEXT}</span>
        </span>
      </div>
      <div className="footer-wordmark-wrap" aria-hidden="true">
        <span className="footer-wordmark">DJKridP</span>
      </div>
    </footer>
  );
}
