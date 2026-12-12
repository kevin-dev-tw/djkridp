import { isXmasSeason } from '../lib/season';

const MARQUEE_TEXT = 'Come On And Play The Music Loud DJKridP live On Twitch';
const XMAS_MARQUEE_TEXT = 'Frohe Weihnachten · Happy Holidays · Come On And Play The Music Loud · DJKridP live On Twitch';

export default function Footer() {
  const marqueeText = isXmasSeason() ? XMAS_MARQUEE_TEXT : MARQUEE_TEXT;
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
        Back To Top
      </button>
      <div className="footer-marquee" aria-hidden="true">
        <span className="footer-marquee-content">
          <span className="footer-marquee-text">{marqueeText}</span>
          <span className="footer-marquee-text">{marqueeText}</span>
        </span>
      </div>
      <div className="footer-wordmark-wrap" aria-hidden="true">
        <span className="footer-wordmark">DJKridP</span>
      </div>
    </footer>
  );
}
