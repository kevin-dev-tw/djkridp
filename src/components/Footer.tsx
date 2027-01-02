const MARQUEE_TEXT = 'Come On And Play The Music Loud DJKridP live On Twitch';

const arrowIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
       strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
       style={{ width: '0.9em', height: '0.9em' }}>
    <path d="M12 19V5" /><path d="M5 12l7-7 7 7" />
  </svg>
);

export default function Footer() {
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
        aria-label="Back to top"
      >
        {arrowIcon}
        Back To Top
      </button>
      <div className="footer-marquee" aria-hidden="true">
        <span className="footer-marquee-content">
          <span className="footer-marquee-text">{MARQUEE_TEXT}</span>
          <span className="footer-marquee-text">{MARQUEE_TEXT}</span>
        </span>
      </div>
      <div className="footer-wordmark-wrap" aria-hidden="true">
        <svg className="footer-wordmark" viewBox="0 0 1200 215">
          <text x="600" y="178" textAnchor="middle" className="footer-wordmark-text"
                textLength="1120" lengthAdjust="spacingAndGlyphs">DJKRIDP</text>
        </svg>
      </div>
    </footer>
  );
}
