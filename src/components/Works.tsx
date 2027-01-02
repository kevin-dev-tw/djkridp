import { useState, useEffect, useRef } from 'react';
import SectionTitle from './SectionTitle';
import { useLang, type TranslationKey } from '../i18n';

const WORK_ROWS = [
  { num: '01', h: 'work1.h', p: 'work1.p' },
  { num: '02', h: 'work2.h', p: 'work2.p' },
  { num: '03', h: 'work3.h', p: 'work3.p' },
] as const;

const YOUTUBE_EMBEDS: readonly {
  id: string;
  titleKey: TranslationKey;
  iframeTitle: string;
  thumbnail: string;
  thumbWidth: number;
  thumbHeight: number;
  embedSrc: string;
}[] = [
  {
    id: 'interview',
    titleKey: 'yt.title',
    iframeTitle: 'YouTube: DJ Krid-P Interview (noz.de)',
    thumbnail: 'https://i.ytimg.com/vi/szBYnHvYUxY/maxresdefault.jpg',
    thumbWidth: 1280,
    thumbHeight: 720,
    embedSrc: 'https://www.youtube.com/embed/szBYnHvYUxY?autoplay=1',
  },
  {
    id: 'video-peter-wackel',
    titleKey: 'yt2.title',
    iframeTitle: 'YouTube: DJ Krid P – Peter Wackel',
    thumbnail: 'https://i.ytimg.com/vi/i0Gzhd-E_rs/hqdefault.jpg',
    thumbWidth: 480,
    thumbHeight: 360,
    embedSrc: 'https://www.youtube.com/embed/i0Gzhd-E_rs?start=34&autoplay=1',
  },
];

const TWITCH_CHANNEL = 'djkridp';

export default function Works() {
  const { t } = useLang();
  const [isLive, setIsLive] = useState(false);
  const [playerLoaded, setPlayerLoaded] = useState(false);
  const [loadedVideos, setLoadedVideos] = useState<Record<string, boolean>>({});
  const spotifyRef = useRef<HTMLIFrameElement>(null);
  const soundcloudRef = useRef<HTMLIFrameElement>(null);
  const liveIframeRef = useRef<HTMLIFrameElement>(null);

  // Lazy-Embeds: erst bei Annäherung an den Viewport laden
  useEffect(() => {
    const iframes = [spotifyRef.current, soundcloudRef.current].filter((f): f is HTMLIFrameElement => !!f);
    if (!('IntersectionObserver' in window)) {
      iframes.forEach(f => { if (f.dataset.src) f.src = f.dataset.src; });
      return;
    }
    const obs = new IntersectionObserver((entries, o) => {
      entries.forEach(entry => {
        const target = entry.target as HTMLIFrameElement;
        if (entry.isIntersecting && target.dataset.src) {
          target.src = target.dataset.src;
          o.unobserve(target);
        }
      });
    }, { rootMargin: '300px' });
    iframes.forEach(f => obs.observe(f));
    return () => obs.disconnect();
  }, []);

  // Twitch-Live-Status via DecAPI (30s Intervall)
  useEffect(() => {
    let alive = true;
    const check = async () => {
      try {
        const res = await fetch(`https://decapi.me/twitch/uptime/${TWITCH_CHANNEL}`);
        const text = await res.text();
        if (!alive) return;
        setIsLive(!(text.includes('offline') || text.includes('not found')));
      } catch {
        if (alive) setIsLive(false);
      }
    };
    check();
    const interval = setInterval(check, 30000);
    return () => { alive = false; clearInterval(interval); };
  }, []);

  // Orb-Energie + Player-Lazyload synchronisieren
  useEffect(() => {
    window.twitchIsLive = isLive;
    const orbEl = document.getElementById('twitch-live-orb');
    if (orbEl) orbEl.classList.toggle('is-live', isLive);
    const orb = window.strandsLiveInstance;
    if (orb) {
      if (isLive) { orb.setEnergy?.(0.95, 1.6); orb.pulse?.(); }
      else orb.setEnergy?.(0.3, 0.6);
    }
    if (isLive) setPlayerLoaded(true);
  }, [isLive]);

  useEffect(() => {
    if (playerLoaded && liveIframeRef.current && !liveIframeRef.current.src && liveIframeRef.current.dataset.src) {
      liveIframeRef.current.src = liveIframeRef.current.dataset.src;
    }
  }, [playerLoaded]);

  return (
    <section id="works" className="section" aria-label={t('works.title')}>
      <div className="wrap">
        <SectionTitle i18nKey="works.title" />

        <div className="works-magazine-layout">
          {/* 左欄：音樂作品卡片陣列 + 串流播放器 */}
          <div className="works-col-primary">
            <div className="works-cards-grid">
              {WORK_ROWS.map(row => (
                <div className="work-card" key={row.num}>
                  <div className="work-card-header">
                    <span className="work-num">RELEASE // {row.num}</span>
                    <span className="work-badge">TRACK / SET</span>
                  </div>
                  <div className="work-text">
                    <h3>{t(row.h)}</h3>
                    <p>{t(row.p)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="spotify-embed-container">
              <h2>{t('sp.title')}</h2>
              <iframe ref={spotifyRef} className="lazy-embed rounded-sm" title="Spotify Artist Player" width="100%" height="352" frameBorder="0" allowFullScreen allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" data-src="https://open.spotify.com/embed/artist/22Mjn2JlrMAPgUEqozf4Re?utm_source=generator&theme=0&si=f6f49d952a134f84" />
            </div>

            <div className="soundcloud-embed-container" id="release">
              <h2 className="soundcloud-title"><a href="https://hypeddit.com/u1shci" target="_blank" rel="noopener noreferrer" className="soundcloud-album-link">{t('sc.title')}</a></h2>
              <iframe ref={soundcloudRef} id="soundcloud-iframe" className="lazy-embed" title="SoundCloud Mind & Soul Album Player" width="100%" height="450" scrolling="no" frameBorder="no" allow="autoplay; encrypted-media" loading="lazy" data-src="https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/soundcloud%253Aplaylists%253A2079462015&color=%238B5CF6&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true" />
              <div className="soundcloud-credits">
                <a href="https://soundcloud.com/wlt-records" title="We Love Trance Records" target="_blank" rel="noopener noreferrer">We Love Trance Records</a> · <a href="https://soundcloud.com/wlt-records/sets/mind-soul-417101974" title="Mind & Soul" target="_blank" rel="noopener noreferrer">Mind &amp; Soul</a>
              </div>
            </div>
          </div>

          {/* 右欄：Live 實況舞台 + 影片網格 */}
          <div className="works-col-secondary">
            <div className="twitch-embed-container" id="live">
              <h2 className="twitch-embed-head">
                <span className="twitch-live-orb" id="twitch-live-orb" aria-hidden="true"></span>
                <span className="twitch-embed-title" dangerouslySetInnerHTML={{ __html: t('twitch.title') }}></span>
                <span className={`twitch-live-status${isLive ? ' is-live' : ''}`} id="twitch-live-status">{isLive ? t('twitch.live') : t('twitch.offline')}</span>
              </h2>

              <div id="twitch-offline-view" style={{ display: isLive ? 'none' : 'block' }}>
                <img src="images/offline.jpg"
                     alt={t('twitch.imgAlt')}
                     width="1000"
                     height="562"
                     style={{ width: '100%', height: 'auto', aspectRatio: '16/9', objectFit: 'cover', display: 'block' }} />
              </div>

              <div id="twitch-live-view" style={{ display: isLive ? 'flex' : 'none' }}>
                <iframe
                  ref={liveIframeRef}
                  title="Twitch Live Stream Player"
                  style={{ width: '100%', height: 'auto', aspectRatio: '16/9' }}
                  data-src="https://player.twitch.tv/?channel=djkridp&parent=djkridp.vercel.app&parent=localhost&parent=127.0.0.1"
                  width="100%"
                  height="450"
                  frameBorder="0"
                  allowFullScreen
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy">
                </iframe>
              </div>
            </div>

            <div className="youtube-featured-layout">
              {YOUTUBE_EMBEDS.map((video, idx) => (
                <div className={`youtube-embed-container${idx === 0 ? ' is-featured' : ' is-secondary'}`} id={video.id} key={video.id}>
                  <div className="youtube-header-row">
                    <h2>{t(video.titleKey)}</h2>
                    <span className="youtube-type-tag font-mono text-[10px] tracking-widest text-acid uppercase">
                      {idx === 0 ? 'PRESS / FEATURED' : 'LIVE CLIP'}
                    </span>
                  </div>
                  {loadedVideos[video.id] ? (
                    <iframe
                      title={video.iframeTitle}
                      style={{ width: '100%', height: 'auto', aspectRatio: '16/9' }}
                      width="100%"
                      height="450"
                      frameBorder="0"
                      allowFullScreen
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      src={video.embedSrc}
                    />
                  ) : (
                    <button
                      type="button"
                      className="yt-facade"
                      aria-label={`${t('yt.play')}: ${t(video.titleKey)}`}
                      onClick={() => setLoadedVideos(prev => ({ ...prev, [video.id]: true }))}
                    >
                      <img
                        src={video.thumbnail}
                        alt={video.iframeTitle}
                        width={video.thumbWidth}
                        height={video.thumbHeight}
                        loading="lazy"
                        className="yt-facade-thumb"
                      />
                      <span className="yt-facade-play" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
