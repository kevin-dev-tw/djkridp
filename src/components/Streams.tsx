import { useState, useEffect, useMemo } from 'react';
import SectionTitle from './SectionTitle';
import { useLang } from '../i18n';

interface ScheduleSegment {
  id: string;
  start: string;
  end: string;
  title?: string;
  category?: string;
  canceled?: boolean;
}

interface Schedule {
  segments?: ScheduleSegment[];
  vacation?: { end: string } | null;
}

export default function Streams() {
  const { lang, t } = useLang();
  const [schedule, setSchedule] = useState<Schedule | null>(null);

  useEffect(() => {
    let alive = true;
    fetch('/api/twitch-schedule')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (alive) {
          if (data) {
            setSchedule(data as Schedule);
          } else {
            // 本地 fallback 預覽資料（避免 API 未啟動時看不到新卡片排版）
            setSchedule({
              segments: [
                {
                  id: 'mock-1',
                  start: new Date(Date.now() + 86400000).toISOString(),
                  end: new Date(Date.now() + 100800000).toISOString(),
                  title: 'Raumstörung (PEAKTIME TECHNO & MÄÄÄHSTAGE SOUND)',
                  category: 'DJs',
                  canceled: false
                },
                {
                  id: 'mock-2',
                  start: new Date(Date.now() + 172800000).toISOString(),
                  end: new Date(Date.now() + 187200000).toISOString(),
                  title: 'Raumstörung (DANCE2TRANCE Live Set)',
                  category: 'DJs',
                  canceled: false
                },
                {
                  id: 'mock-3',
                  start: new Date(Date.now() + 259200000).toISOString(),
                  end: new Date(Date.now() + 273600000).toISOString(),
                  title: 'Club Night Specials / Resident Set',
                  category: 'Music',
                  canceled: false
                }
              ]
            });
          }
        }
      })
      .catch(() => {
        if (alive) {
          setSchedule({
            segments: [
              {
                id: 'mock-1',
                start: new Date(Date.now() + 86400000).toISOString(),
                end: new Date(Date.now() + 100800000).toISOString(),
                title: 'Raumstörung (PEAKTIME TECHNO & MÄÄÄHSTAGE SOUND)',
                category: 'DJs',
                canceled: false
              },
              {
                id: 'mock-2',
                start: new Date(Date.now() + 172800000).toISOString(),
                end: new Date(Date.now() + 187200000).toISOString(),
                title: 'Raumstörung (DANCE2TRANCE Live Set)',
                category: 'DJs',
                canceled: false
              }
            ]
          });
        }
      });
    return () => { alive = false; };
  }, []);

  const locale = lang === 'en' ? 'en-US' : 'de-DE';
  const fmtDate = (d: Date) => new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(d);
  const fmtTime = (d: Date) => new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(d);

  const { items, vacationText } = useMemo(() => {
    if (!schedule) return { items: [], vacationText: null };
    const { segments, vacation } = schedule;
    const nextId = (segments || []).find(s => !s.canceled)?.id;
    return {
      vacationText: vacation
        ? t('twitch.scheduleVacation').replace('{date}', fmtDate(new Date(vacation.end)))
        : null,
      items: (segments || []).slice(0, 8).map(s => ({
        id: s.id,
        canceled: !!s.canceled,
        isNext: s.id === nextId,
        date: fmtDate(new Date(s.start)),
        time: `${fmtTime(new Date(s.start))}–${fmtTime(new Date(s.end))}`,
        title: s.title || t('twitch.scheduleUntitled'),
        category: s.category || null
      }))
    };
  }, [schedule, lang]);

  const empty = !schedule || (!items.length && !vacationText);

  // Sektion war beim Setup versteckt → ScrollTrigger-Positionen neu messen
  useEffect(() => {
    if (!empty && typeof ScrollTrigger !== 'undefined' && ScrollTrigger.refresh) {
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(raf);
    }
  }, [empty]);

  const featuredItem = items.find(i => i.isNext) || items[0];
  const remainingItems = items.filter(i => i.id !== featuredItem?.id).slice(0, 3);

  return (
    <section id="streams" className="section" aria-label={t('streams.title')} hidden={empty}>
      <div className="wrap" id="twitch-schedule">
        <SectionTitle i18nKey="streams.title" />
        
        <div className="twitch-bento-layout">
          {vacationText && <div className="twitch-schedule-vacation">{vacationText}</div>}

          {/* 1. 上方大焦點卡 (Featured Next Up Card) */}
          {featuredItem && (
            <div className={`twitch-featured-card${featuredItem.canceled ? ' is-canceled' : ''}`}>
              <div className="twitch-featured-glow" aria-hidden="true" />
              <div className="twitch-featured-content">
                <div className="twitch-featured-header">
                  <div className="flex items-center gap-2">
                    <span className="twitch-live-pill">NEXT BROADCAST</span>
                    <span className="twitch-pulse-orb" aria-hidden="true" />
                  </div>
                  <span className="twitch-featured-date">{featuredItem.date} // {featuredItem.time}</span>
                </div>
                <h3 className="twitch-featured-title">{featuredItem.title}</h3>
                <div className="twitch-featured-footer">
                  {featuredItem.category && (
                    <span className="twitch-featured-cat">
                      CATEGORY // <strong className="text-onsurface">{featuredItem.category}</strong>
                    </span>
                  )}
                  <a href="https://www.twitch.tv/djkridp"
                     target="_blank"
                     rel="noopener noreferrer"
                     className="twitch-featured-btn">
                    <span>WATCH ON TWITCH</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* 2. 下方三欄網格卡片 (3-Column Bento Grid) */}
          {remainingItems.length > 0 && (
            <div className="twitch-grid-upcoming">
              {remainingItems.map(item => (
                <div key={item.id}
                     className={`twitch-upcoming-card${item.canceled ? ' is-canceled' : ''}`}>
                  <div className="twitch-card-top">
                    <span className="twitch-schedule-date">{item.date}</span>
                    <span className="twitch-upcoming-badge">UPCOMING</span>
                  </div>
                  <div className="twitch-card-middle">
                    <h4 className="twitch-schedule-title">{item.title}</h4>
                    {item.category && <span className="twitch-schedule-cat">{item.category}</span>}
                  </div>
                  <div className="twitch-card-bottom">
                    <span className="twitch-schedule-time">{item.time}</span>
                    <span className="twitch-card-live-dot" aria-hidden="true" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
